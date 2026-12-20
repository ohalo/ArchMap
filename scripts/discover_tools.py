#!/usr/bin/env python3
"""
ArchMap 新项目自动发现。

按站点覆盖的领域在 GitHub 搜索高星、近期活跃、尚未收录的开源项目，
结果写入 data/daily/discovered.json；build_daily.py 会把这些候选纳入
每日版本信号监控，无需手工逐个添加。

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
# 每天轮转一部分查询，避免每次都返回同一批高星仓库、候选池长期不更新。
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
]
# 每轮实际查询数（未认证 Search API 限流 10 次/分钟，间隔 6.5 秒）
# 12→18：覆盖全部 topic 池，不再因轮转遗漏角落；18×6.5s≈117s，仍在限流内
QUERIES_PER_RUN = 18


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
)
# AI agent / 提示词类项目不属于架构基础设施，且近期大量刷星仓库混迹其中
AGENT_WORDS = ('agent', 'skills', 'prompt', 'chatbot', 'assistant', 'harness',
               'copilot', 'code generation', 'claude-code')

MIN_STARS = 1500
MAX_STARS = 120000
MAX_PER_QUERY = 20        # 10→20：每个 topic 多看一页，捞到未被 seen 记录的项目
MAX_CANDIDATES = 48       # 候选池上限（原 24，长期饱和导致收录连续多日为 0）
RETAIN_PREVIOUS = 24      # 每轮保留多少个老候选，其余名额留给新发现的项目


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
    for attempt in range(2):
        try:
            with urllib.request.urlopen(req, timeout=25) as resp:
                data = json.load(resp)
            break
        except urllib.error.HTTPError as e:
            if e.code != 403 or attempt:
                raise
            reset = int(e.headers.get('X-RateLimit-Reset') or 0)
            wait = min(90, max(0, reset - int(time.time())) + 2)
            if wait <= 0:
                raise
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

    # 本次搜到的仓库全部记为「见过」，即使没入选也不再重复引入
    seen = set(seen_before)
    seen.update(found)

    # 新候选按星数取前 N，其余老候选保留，池子始终维持在 MAX_CANDIDATES 以内
    fresh = sorted(found.values(),
                   key=lambda x: (x.get('stars', 0), x.get('pushedAt', '')),
                   reverse=True)[:max(0, MAX_CANDIDATES - RETAIN_PREVIOUS)]
    for c in fresh:
        c['poolSince'] = now_iso

    for c in existing.values():
        c.setdefault('firstSeen', now_iso)
        c.setdefault('poolSince', now_iso)
    keep = max(0, MAX_CANDIDATES - len(fresh))
    retained = sorted(existing.values(),
                      key=lambda x: (x.get('poolSince', ''), x.get('firstSeen', ''), x.get('stars', 0)),
                      reverse=True)[:keep]

    merged = {c['repo'].lower(): c for c in fresh + retained}
    candidates = sorted(merged.values(),
                        key=lambda x: (x.get('stars', 0), x.get('pushedAt', '')),
                        reverse=True)
    payload = {
        'generatedAt': now_iso,
        'queries': len(queries),
        'queryTopics': [t for t, _ in queries],
        'errors': errors,
        'seen': sorted(seen),
        'candidates': candidates,
    }
    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
    json.dump(payload, open(OUTPUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

    if verbose:
        print('[ArchMap] 自动发现：查询 %d 个 topic，候选 %d 个（新增 %d），失败 %d' %
              (len(queries), len(candidates), len(fresh), len(errors)))
        for c in candidates[:5]:
            print('  + %s (%d★, %s)' % (c['repo'], c['stars'], c['domain']))
        if errors:
            print('[ArchMap] 发现失败样例：', errors[:2])
    return candidates


if __name__ == '__main__':
    run_discovery()
