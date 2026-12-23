#!/usr/bin/env python3
"""
ArchMap 新项目自动发现。

按站点覆盖的领域在 GitHub 搜索高星、近期活跃、尚未收录的开源项目，
结果写入 data/daily/discovered.json；build_daily.py 会把这些候选纳入
每日版本信号监控，无需手工逐个添加。

候选池只增不减、动态增长：每轮把新发现的项目追加到现有候选之后，
不再按固定上限淘汰老候选；未入选本轮配额的仓库也不写入 seen，下一轮仍可进入。
另支持 data/daily/manual-candidates.json 手工追加指定仓库（同样走 verify pass）。

用法：
  python3 scripts/discover_tools.py             # 单独运行
  python3 scripts/build_daily.py                # 默认先自动发现，再抓版本
  python3 scripts/build_daily.py --no-discover  # 跳过发现，只抓版本

GitHub Search API 未认证限流 10 次/分钟，脚本会在查询间自动等待。
"""
import glob
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT = os.path.join(ROOT, 'data', 'daily', 'discovered.json')
CN_TZ = timezone(timedelta(hours=8))

# 站点一级域 → GitHub topic 查询池。
# 每天轮转起始顺序，但覆盖全部 topic，避免固定顺序导致候选池长期不更新。
TOPIC_POOL = [
    ('database', 'database'),
    ('observability', 'observability'),
    ('stream-processing', 'stream'),
    ('vector-database', 'data-ai'),
    ('llm-inference', 'data-ai'),
    ('cloud-native', 'cloud'),
    ('devops', 'cloud'),
    ('security', 'security'),
    ('message-queue', 'stream'),
    ('distributed-database', 'database'),
    ('monitoring', 'observability'),
    ('key-value-store', 'database'),
    ('containers', 'cloud'),
    ('data-pipeline', 'stream'),
    ('search-engine', 'database'),
    ('kubernetes', 'cloud'),
    ('etl', 'stream'),
    ('tracing', 'observability'),
    # 扩展 topic：覆盖站点全部 12 个 domain 的细分角落，持续供给新候选
    ('service-mesh', 'governance'),
    ('api-gateway', 'traffic'),
    ('load-balancer', 'traffic'),
    ('dns', 'traffic'),
    ('cdn', 'traffic'),
    ('ingress-controller', 'traffic'),
    ('proxy', 'traffic'),
    ('message-broker', 'stream'),
    ('mqtt', 'stream'),
    ('log-management', 'observability'),
    ('logging', 'observability'),
    ('time-series-database', 'database'),
    ('graph-database', 'database'),
    ('distributed-cache', 'cache'),
    ('key-value', 'cache'),
    ('object-storage', 'storage'),
    ('distributed-filesystem', 'storage'),
    ('secrets-management', 'security'),
    ('vulnerability-scanner', 'security'),
    ('ci-cd', 'cloud'),
    ('gitops', 'cloud'),
    ('infrastructure-as-code', 'cloud'),
    ('container-registry', 'cloud'),
    ('workflow-engine', 'data-ai'),
    ('data-orchestration', 'data-ai'),
    ('service-discovery', 'governance'),
    ('configuration-management', 'governance'),
    ('web-framework', 'compute'),
]
# 每轮覆盖全部 topic（未认证 Search API 限流 10 次/分钟，间隔 6.5 秒）
QUERIES_PER_RUN = len(TOPIC_POOL)


def topic_queries_for_today():
    """按日期轮转 topic，保证每天覆盖不同角落。"""
    offset = datetime.now(CN_TZ).timetuple().tm_yday % len(TOPIC_POOL)
    return [TOPIC_POOL[(offset + i) % len(TOPIC_POOL)]
            for i in range(QUERIES_PER_RUN)]

# 明显不是可选型基础设施的仓库，直接过滤
JUNK_WORDS = (
    'awesome', 'tutorial', 'example', 'course', 'learning', 'interview',
    'notes', 'cheatsheet', 'roadmap', 'book', 'sample', 'demo', 'template',
    'sdk', 'client', 'starter', 'boilerplate', '30-days', 'challenge',
    'payloads', 'curated list', 'agent harness', 'agent skills',
    # 规则集 / 代理绕过 / 加速脚本等非架构基础设施
    'blocklist', 'blocklists', 'ruleset', 'rule-set', 'rules', 'adblock',
    'speedtest', 'gfw', 'bypass network', 'clash', 'v2ray', 'xray-core',
    'shadowsocks', 'github520', 'hosts', 'accelerat', 'firmware',
    'nvr', 'ip cameras', 'object detection', 'esp8266', 'esp32',
    '规则', '加速', '翻墙', '科学上网', '优选 ip', '图裂',
)
# AI agent / 提示词类项目不属于架构基础设施，且近期大量刷星仓库混迹其中
AGENT_WORDS = ('agent', 'skills', 'prompt', 'chatbot', 'assistant', 'harness',
               'copilot', 'code generation', 'claude-code')

MIN_STARS = 1500
MAX_STARS = 120000
MAX_PER_QUERY = 30        # 每个 topic 取前 30 个高星仓库
# 候选池只增不减：每轮最多新增 MAX_NEW_PER_RUN 个候选，避免版本监控规模单日暴涨；
# 超出配额的本轮新发现不记入 seen，下一轮继续排队进入（池子按日动态增长）
MAX_NEW_PER_RUN = 40
MANUAL_CANDIDATES = os.path.join(ROOT, 'data', 'daily', 'manual-candidates.json')

# 本机 macOS 系统代理有时配置但未启动，urllib 会读系统代理导致 Connection refused；
# 与清除环境变量代理配套，强制绕过失效的系统代理直连
for k in ('HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy', 'ALL_PROXY', 'all_proxy'):
    os.environ.pop(k, None)
os.environ['no_proxy'] = '*'
os.environ['NO_PROXY'] = '*'


def load_saved_state():
    """读取上次发现结果：候选 + 历史见过仓库。"""
    candidates, seen = {}, set()
    if os.path.exists(OUTPUT):
        try:
            data = json.load(open(OUTPUT, encoding='utf-8'))
            for c in data.get('candidates', []):
                if c.get('repo'):
                    candidates[c['repo'].strip().lower()] = c
            for repo in data.get('seen', []):
                seen.add(str(repo).strip().lower())
        except Exception:
            pass
    return candidates, seen


def load_tracked_repos():
    """读取人工目录、当前候选与历史候选，避免重复发现。"""
    repos = set()
    for path in glob.glob(os.path.join(ROOT, 'data', 'tools-*.ts')):
        text = open(path, encoding='utf-8').read()
        for m in re.finditer(r"\bgithub:\s*'([^']+)'", text):
            repos.add(m.group(1).strip().lower())
    candidates, seen = load_saved_state()
    repos.update(candidates)
    repos.update(seen)
    return repos


def slugify(s):
    s = re.sub(r'[^a-z0-9]+', '-', (s or '').lower()).strip('-')
    return (s or 'project')[:40]


def search_repos(topic, domain):
    q = ('topic:%s stars:%d..%d pushed:>2025-06-01 created:<2025-01-01'
         % (topic, MIN_STARS, MAX_STARS))
    url = ('https://api.github.com/search/repositories?q=%s&sort=stars&order=desc&per_page=%d'
           % (urllib.parse.quote(q), MAX_PER_QUERY))
    req = urllib.request.Request(url, headers={
        'User-Agent': 'Mozilla/5.0 ArchMap-Discover/1.0',
        'Accept': 'application/vnd.github+json',
    })
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=25) as resp:
                data = json.load(resp)
            break
        except urllib.error.HTTPError as e:
            if e.code != 403 or attempt == 2:
                raise
            reset = int(e.headers.get('X-RateLimit-Reset') or 0)
            wait = min(90, max(0, reset - int(time.time())) + 2)
            if wait <= 0:
                wait = 20
            time.sleep(wait)
    out = []
    for item in data.get('items', []):
        full_name = item.get('full_name') or ''
        name = item.get('name') or ''
        desc = item.get('description') or ''
        haystack = (full_name + ' ' + desc).lower()
        if item.get('archived') or item.get('fork'):
            continue
        if not (MIN_STARS <= (item.get('stargazers_count') or 0) <= MAX_STARS):
            continue
        if len(desc) < 12:
            continue
        if any(w in haystack for w in JUNK_WORDS):
            continue
        if any(w in haystack for w in AGENT_WORDS):
            continue
        out.append({
            'repo': full_name,
            'name': name,
            'domain': domain,
            'description': desc[:220],
            'url': item.get('html_url') or 'https://github.com/' + full_name,
            'stars': item.get('stargazers_count') or 0,
            'language': item.get('language') or '',
            'topics': (item.get('topics') or [])[:8],
            'pushedAt': item.get('pushed_at') or '',
            'reason': 'topic:' + topic,
        })
    return out


def load_manual_candidates():
    """读取手工追加清单 data/daily/manual-candidates.json。

    支持两种格式：
      {"repos": ["owner/repo", ...]}
      {"repos": [{"repo": "owner/repo", "name": "...", "domain": "...",
                  "description": "...", "stars": 1234, "topics": [...], "url": "..."}, ...]}
    字符串形式会尝试从 GitHub API 补全元数据；core 限流时可用对象形式自带元数据。
    """
    if not os.path.exists(MANUAL_CANDIDATES):
        return []
    try:
        data = json.load(open(MANUAL_CANDIDATES, encoding='utf-8'))
    except Exception as e:
        print('[ArchMap] 手工候选清单读取失败：%s' % e)
        return []
    raw = data.get('repos', []) if isinstance(data, dict) else data
    out = []
    for entry in raw:
        if isinstance(entry, str):
            c = {'repo': entry.strip()}
            try:
                req = urllib.request.Request(
                    'https://api.github.com/repos/%s' % c['repo'],
                    headers={'User-Agent': 'Mozilla/5.0 ArchMap-Discover/1.0',
                             'Accept': 'application/vnd.github+json'})
                with urllib.request.urlopen(req, timeout=15) as resp:
                    d = json.load(resp)
                c.update({
                    'name': d.get('name') or c['repo'].split('/')[-1],
                    'description': (d.get('description') or '')[:220],
                    'url': d.get('html_url') or 'https://github.com/' + c['repo'],
                    'stars': d.get('stargazers_count') or 0,
                    'language': d.get('language') or '',
                    'topics': (d.get('topics') or [])[:8],
                    'pushedAt': d.get('pushed_at') or '',
                })
            except Exception:
                c.setdefault('name', c['repo'].split('/')[-1])
                c.setdefault('description', '')
                c.setdefault('url', 'https://github.com/' + c['repo'])
                c.setdefault('stars', 0)
                c.setdefault('topics', [])
                c.setdefault('pushedAt', '')
            c['reason'] = 'manual'
        elif isinstance(entry, dict) and entry.get('repo'):
            c = dict(entry)
            c.setdefault('name', c['repo'].split('/')[-1])
            c.setdefault('description', '')
            c.setdefault('url', 'https://github.com/' + c['repo'])
            c.setdefault('stars', 0)
            c.setdefault('topics', [])
            c.setdefault('pushedAt', '')
            c.setdefault('reason', 'manual')
        else:
            continue
        c['repo'] = c['repo'].strip()
        if '/' in c['repo']:
            out.append(c)
    return out


def run_discovery(verbose=True):
    queries = topic_queries_for_today()
    tracked = load_tracked_repos()
    existing, seen_before = load_saved_state()
    found = {}
    errors = []
    now_iso = datetime.now(CN_TZ).isoformat(timespec='seconds')

    for i, (topic, domain) in enumerate(queries):
        if i:
            time.sleep(6.5)  # Search API 未认证限流 10 次/分钟
        try:
            for item in search_repos(topic, domain):
                key = item['repo'].lower()
                if key in tracked or key in found:
                    continue
                item['id'] = 'auto-' + slugify(item['name'])
                item['firstSeen'] = now_iso
                found[key] = item
        except Exception as e:
            errors.append({'query': topic, 'error': str(e)[:120]})

    # 手工候选优先占位（不受当轮配额外的自动发现挤压）
    manual = {}
    for c in load_manual_candidates():
        key = c['repo'].lower()
        if key in tracked or key in found or key in manual:
            continue
        c['id'] = c.get('id') or ('auto-' + slugify(c['name']))
        c['firstSeen'] = now_iso
        manual[key] = c
    pool = dict(manual)
    pool.update(found)

    # 动态增长：新候选按星数取前 MAX_NEW_PER_RUN，老候选全部保留、不再淘汰
    fresh = sorted(pool.values(),
                   key=lambda x: (x.get('reason') == 'manual', x.get('stars', 0), x.get('pushedAt', '')),
                   reverse=True)[:MAX_NEW_PER_RUN]
    for c in fresh:
        c['poolSince'] = now_iso

    for c in existing.values():
        c.setdefault('firstSeen', now_iso)
        c.setdefault('poolSince', now_iso)

    # 只有真正进入候选池的仓库才记为 seen；未入选配额的留在队列里，下轮可继续引入
    seen = set(seen_before)
    seen.update(c['repo'].lower() for c in fresh)

    merged = {c['repo'].lower(): c for c in existing.values()}
    merged.update({c['repo'].lower(): c for c in fresh})
    candidates = sorted(merged.values(),
                        key=lambda x: (x.get('stars', 0), x.get('pushedAt', '')),
                        reverse=True)
    payload = {
        'generatedAt': now_iso,
        'queries': len(queries),
        'queryTopics': [t for t, _ in queries],
        'errors': errors,
        'poolMode': 'growing',
        'newPerRunLimit': MAX_NEW_PER_RUN,
        'manualCount': len(manual),
        'seen': sorted(seen),
        'candidates': candidates,
    }
    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
    json.dump(payload, open(OUTPUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

    if verbose:
        print('[ArchMap] 自动发现：查询 %d 个 topic，候选 %d 个（新增 %d，其中手工 %d），失败 %d' %
              (len(queries), len(candidates), len(fresh),
               sum(1 for c in fresh if c.get('reason') == 'manual'), len(errors)))
        for c in candidates[:5]:
            print('  + %s (%d★, %s)' % (c['repo'], c['stars'], c['domain']))
        if errors:
            print('[ArchMap] 发现失败样例：', errors[:2])
    return candidates


if __name__ == '__main__':
    run_discovery()
