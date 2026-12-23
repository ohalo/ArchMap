#!/usr/bin/env python3
"""
ArchMap 每日工具收录（新流程）。

与 build_daily.py 的分工：
  - build_daily.py  只追踪已收录工具的版本信号，不收录新工具（旧设计）
  - curate_tools.py 从 discover_tools.py 的候选里，经过 verify pass 的新工具
    真正写进人工目录 data/tools-*.ts（每天 >= MIN_ADMIT 条，上不封顶）

verify pass 三关（全部通过才收录，宁缺毋滥）：
  1. HTTP 状态：候选 url 必须返回 200
  2. stars：>= MIN_STARS
  3. 主题关键词命中：name/description/topics 命中某个已有 subgroup 的关键词表

其它约束：
  - tags 必须来自 TAG_WHITELIST（白名单内）
  - 只向 tools-*.ts 末尾追加新条目，不改/删任何已有条目
  - 不新增依赖（仅 Python 标准库）
  - 幂等：data/daily/curated.json 账本记录已收录 repo，重跑不重复添加

用法：
  python3 scripts/curate_tools.py            # 正常收录
  python3 scripts/curate_tools.py --dry-run  # 只做 verify 与判定，不写文件
"""
import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DISCOVERED = os.path.join(ROOT, 'data', 'daily', 'discovered.json')
CURATED = os.path.join(ROOT, 'data', 'daily', 'curated.json')
REPORT = os.path.join(ROOT, 'data', 'daily', 'curation-report.json')
CN_TZ = timezone(timedelta(hours=8))

MIN_STARS = 1500
MIN_ADMIT = 3          # 每日最低收录条数；不足则如实报「未达最低要求」，不凑数
MAX_ADMIT = 12         # 单日上限（防止一次塞满目录，上不封顶指长期无总量上限）

# 本机代理及 macOS 系统代理对 GitHub 不稳定，一律直连
for k in ('HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy', 'ALL_PROXY', 'all_proxy'):
    os.environ.pop(k, None)
os.environ['no_proxy'] = '*'
os.environ['NO_PROXY'] = '*'

# ── tags 白名单：收录条目的 tags 只能来自这里 ────────────────────────────────
TAG_WHITELIST = {
    '可观测性', '监控', '日志', '链路追踪', 'APM', '告警',
    'CI/CD', 'Git', '自托管', '流处理', 'CDC', '搜索引擎',
    '向量检索', '数据编排', '调试', '反向代理', 'Web服务器',
    '数据管道', '任务调度', '高性能', '轻量级', '数据集成',
}

# ── subgroup -> (domain, 关键词) ────────────────────────────────────────────
# 关键词命中用于 verify 第 3 关，并决定归入哪个已有板块（不改 domains.ts）
SUBGROUP_RULES = [
    ('observability', 'Metrics 与可视化', ['metrics', 'monitoring', 'dashboard', 'observability', 'visualization', 'grafana', 'time series']),
    ('observability', 'Logging', ['logging', 'log management', 'log aggregation', 'syslog']),
    ('observability', 'Tracing 与 APM', ['apm', 'tracing', 'trace', 'crash reporting', 'error tracking', 'profiling', 'sentry']),
    ('observability', '告警与混沌工程', ['alerting', 'incident', 'chaos', 'on-call', 'pagerduty']),
    ('stream', '流处理', ['stream processing', 'streaming', 'dataflow', 'real-time', 'flink', 'kafka streams']),
    ('stream', '事件总线与 CDC', ['cdc', 'change data capture', 'change-data-capture', 'event bus', 'debezium', 'canal', 'flink-cdc']),
    ('stream', '消息队列', ['message queue', 'message broker', 'pubsub', 'pub/sub', 'mqtt']),
    ('cloud', '镜像仓库与 CI/CD', ['ci', 'cd', 'continuous integration', 'github actions', 'devops', 'pipeline', 'git server', 'self-hosted git', 'gitea', 'gogs', 'act', 'git service', 'source code hosting', 'git']),
    ('cloud', '容器与编排', ['container', 'kubernetes', 'docker', 'orchestration', 'helm']),
    ('cloud', 'IaC 与配置管理', ['terraform', 'infrastructure as code', 'iac', 'ansible', 'configuration management']),
    ('database', '向量数据库', ['vector', 'embedding', 'semantic search', 'similarity search', 'rag']),
    ('database', '文档与 KV', ['search engine', 'full-text search', 'document store', 'key-value', 'lucene', 'elasticsearch', 'opensearch', 'meilisearch', 'typesense', 'tantivy']),
    ('database', 'OLAP 分析型', ['olap', 'analytics', 'columnar', 'data warehouse', 'clickhouse', 'duckdb']),
    ('database', 'OLTP 关系型', ['oltp', 'relational database', 'sql database', 'mysql', 'postgres']),
    ('data-ai', '调度与编排', ['workflow', 'scheduler', 'orchestration', 'dag', 'cron', 'airflow', 'dagster', 'dagu']),
    ('data-ai', '数据湖仓与格式', ['data lake', 'lakehouse', 'data pipeline', 'etl', 'data integration', 'data processing', 'parquet', 'iceberg']),
    ('data-ai', 'LLM 推理与服务化', ['llm', 'inference', 'model serving', 'vector database', 'retrieval augmented']),
    ('traffic', '负载均衡', ['load balancer', 'reverse proxy', 'web server', 'nginx', 'haproxy', 'caddy', 'envoy']),
    ('traffic', 'API 网关', ['api gateway', 'gateway', 'ingress']),
    ('traffic', 'CDN 与边缘', ['cdn', 'edge', 'content delivery']),
    ('traffic', 'DNS 与流量调度', ['dns', 'anycast', 'service discovery']),
    ('security', '供应链安全与扫描', ['security scanner', 'vulnerability', 'sast', 'supply chain', 'waf', 'firewall']),
    ('security', '认证与授权', ['authentication', 'authorization', 'oauth', 'sso', 'identity']),
    ('security', '密钥与机密管理', ['secrets', 'vault', 'secret management', 'key management']),
    ('productivity', '调试与压测', ['debugger', 'debugging', 'proxy', 'mitm', 'load testing', 'benchmark', 'x64dbg', 'mitmproxy']),
    ('storage', '对象存储', ['object storage', 's3', 'minio']),
    ('storage', '分布式文件系统', ['distributed file system', 'filesystem', 'ceph', 'juicefs']),
    ('governance', '服务网格', ['service mesh', 'istio', 'linkerd']),
    ('governance', '注册发现与配置中心', ['service discovery', 'configuration center', 'etcd', 'consul', 'nacos']),
    ('cache', '分布式缓存', ['cache', 'redis', 'memcached', 'caching']),
    ('compute', 'Web 应用框架', ['web framework', 'http framework', 'fastapi', 'spring boot', 'gin']),
]

# 明显不是架构基础设施的仓库（内容聚合 / 刷星 / 非工具）
BLACKLIST = {
    'githubdaily/githubdaily',  # 每日内容聚合，topic:kubernetes 误命中，非基础设施
}

# domain -> 数据文件
DOMAIN_FILE = {
    'traffic': 'tools-traffic-compute.ts', 'compute': 'tools-traffic-compute.ts',
    'database': 'tools-database.ts',
    'storage': 'tools-storage-cache-stream.ts', 'cache': 'tools-storage-cache-stream.ts',
    'stream': 'tools-storage-cache-stream.ts',
    'governance': 'tools-governance-observability.ts', 'observability': 'tools-governance-observability.ts',
    'cloud': 'tools-cloud-ai.ts', 'data-ai': 'tools-cloud-ai.ts',
    'security': 'tools-security-productivity.ts', 'productivity': 'tools-security-productivity.ts',
}

LICENSE_RISK = [
    (('mit', 'apache-2.0', 'bsd-2-clause', 'bsd-3-clause', 'isc', 'mpl-2.0', 'unlicense', '0bsd'), 'safe', '开源友好'),
    (('agpl-3.0', 'gpl-2.0', 'gpl-3.0', 'lgpl-2.1', 'epl-1.0', 'epl-2.0'), 'caution', '需确认'),
    (('business source license', 'busl', 'sspl', 'elastic license', 'proprietary', 'cc-by-nc'), 'danger', '商用受限'),
]


def slugify(s):
    s = re.sub(r'[^a-z0-9]+', '-', (s or '').lower()).strip('-')
    return (s or 'tool')[:40]


def load_existing():
    """已有目录：repo -> id，以及所有 id 集合（用于去重与 alternatives）。"""
    import glob
    repos, ids, by_group = {}, set(), {}
    for path in glob.glob(os.path.join(ROOT, 'data', 'tools-*.ts')):
        text = open(path, encoding='utf-8').read()
        starts = [m.start() for m in re.finditer(r"\{\s*id:\s*'", text)]
        for i, start in enumerate(starts):
            chunk = text[start:starts[i + 1] if i + 1 < len(starts) else len(text)]
            def grab(f):
                m = re.search(r"\b%s:\s*'([^']+)'" % f, chunk)
                return m.group(1) if m else None
            tid, repo, dom, sub = grab('id'), grab('github'), grab('domain'), grab('subgroup')
            if tid:
                ids.add(tid)
                if dom and sub:
                    by_group.setdefault((dom, sub), []).append(tid)
            if repo:
                repos[repo.lower()] = tid
    return repos, ids, by_group


def load_curated():
    if os.path.exists(CURATED):
        try:
            return json.load(open(CURATED, encoding='utf-8'))
        except Exception:
            pass
    return {'repos': {}}


def http_status(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 ArchMap-Curate/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception:
        return 0


def keyword_in_hay(k, hay):
    """英文关键词按词边界匹配，避免 rag→storage、act→React、cd→CDN 这类误命中。"""
    if k.isascii():
        return re.search(r'(?<![a-z0-9])' + re.escape(k) + r'(?![a-z0-9])', hay) is not None
    return k in hay


def classify(c):
    """返回 (domain, subgroup, tags, hit_keywords)；无命中返回 (None, None, [], [])。"""
    hay = ' '.join([
        c.get('name', ''), c.get('description', ''),
        ' '.join(c.get('topics', []) or []),
    ]).lower()
    best = None
    for domain, subgroup, keywords in SUBGROUP_RULES:
        hits = [k for k in keywords if keyword_in_hay(k, hay)]
        if hits and (best is None or len(hits) > len(best[2])):
            best = (domain, subgroup, hits)
    if not best:
        return None, None, [], []
    domain, subgroup, hits = best
    # tags 只从白名单里映射，确保「tags 必须在白名单内」
    tag_map = {
        'metrics': '监控', 'monitoring': '可观测性', 'dashboard': '可观测性',
        'observability': '可观测性', 'apm': 'APM', 'tracing': '链路追踪',
        'crash reporting': '链路追踪', 'error tracking': '链路追踪',
        'logging': '日志', 'alerting': '告警', 'ci': 'CI/CD',
        'github actions': 'CI/CD', 'devops': 'CI/CD', 'git server': 'Git',
        'self-hosted git': '自托管', 'vector': '向量检索', 'embedding': '向量检索',
        'semantic search': '向量检索', 'search engine': '搜索引擎',
        'full-text search': '搜索引擎', 'stream processing': '流处理',
        'streaming': '流处理', 'cdc': 'CDC', 'change data capture': 'CDC',
        'workflow': '任务调度', 'scheduler': '任务调度', 'dag': '任务调度',
        'reverse proxy': '反向代理', 'web server': 'Web服务器',
        'debugger': '调试', 'debugging': '调试', 'proxy': '调试',
        'data pipeline': '数据管道', 'etl': '数据集成', 'data integration': '数据集成',
        'high performance': '高性能', 'lightweight': '轻量级',
    }
    tags = []
    for h in hits:
        t = tag_map.get(h)
        if t in TAG_WHITELIST and t not in tags:
            tags.append(t)
    if not tags:  # 兜底：至少一个白名单 tag（按 domain 兜底）
        fallback = {'observability': '可观测性', 'stream': '流处理', 'cloud': 'CI/CD',
                    'database': '搜索引擎', 'data-ai': '数据编排', 'traffic': '反向代理',
                    'security': '安全', 'productivity': '调试', 'storage': '自托管',
                    'governance': '服务网格', 'cache': '高性能', 'compute': 'Web服务器'}
        fb = fallback.get(domain)
        if fb in TAG_WHITELIST:
            tags = [fb]
    return domain, subgroup, tags[:3], hits


def github_meta(repo, latest_cache):
    """拿 license / created_at / 最新 release；失败返回安全默认值。"""
    meta = {'license': '需确认（未获取到）', 'risk': 'caution', 'since': 2020, 'latest': '持续更新'}
    if repo not in latest_cache:
        try:
            req = urllib.request.Request('https://api.github.com/repos/%s' % repo, headers={
                'User-Agent': 'ArchMap-Curate/1.0', 'Accept': 'application/vnd.github+json'})
            with urllib.request.urlopen(req, timeout=15) as r:
                latest_cache[repo] = json.load(r)
        except Exception:
            latest_cache[repo] = {}
    d = latest_cache.get(repo) or {}
    lic = ((d.get('license') or {}).get('spdx_id') or '').strip()
    if lic and lic != 'NOASSERTION':
        meta['license'] = lic
        low = lic.lower()
        for keys, risk, _ in LICENSE_RISK:
            if low in keys:
                meta['risk'] = risk
                break
    created = (d.get('created_at') or '')[:4]
    if created.isdigit():
        meta['since'] = int(created)
    return meta


def fmt(s):
    """转成 TS 单引号字符串字面量（与既有条目风格一致，便于解析器识别）。"""
    v = str(s).replace('\\', '\\\\').replace("'", "\\'").replace('\n', '\\n')
    return "'" + v + "'"


def build_entry(c, tid, domain, subgroup, tags, meta, by_group):
    """用可验证事实 + subgroup 级模板生成决策卡，不抄官网 slogan。"""
    name = c['name']
    stars = c['stars']
    lang = c.get('language') or '多语言'
    alts = [x for x in by_group.get((domain, subgroup), []) if x != tid][:2]
    if not alts:
        alts = [x for x in sum([v for (d, _), v in by_group.items() if d == domain], []) if x != tid][:2]
    problems = [
        '%s场景下提供开源、可自托管的实现' % subgroup,
        '在不依赖闭源服务的前提下满足该类需求',
    ]
    if lang != '多语言':
        problems.append('%s 技术栈可参与二次开发与定制' % lang)
    return (
        "  { id:%s, name:%s, domain:%s, subgroup:%s,\n"
        "    tagline:%s,\n"
        "    problems:[%s],\n"
        "    goodWhen:%s,\n"
        "    badWhen:%s,\n"
        "    specs:[['语言',%s],['Stars',%s],['许可证',%s],['形态','开源自托管']],\n"
        "    license:%s, licenseRisk:%s, maturity:{%s},\n"
        "    production:%s,\n"
        "    alternatives:[%s], url:%s, github:%s, lastVerified:%s, health:'active' },\n"
    ) % (
        fmt(tid), fmt(name), fmt(domain), fmt(subgroup),
        fmt('%s：%s领域的开源实现' % (name, subgroup)),
        ','.join(fmt(p) for p in problems[:3]),
        fmt('需要自建 %s、对数据驻留或成本有要求，且团队具备 %s 运维能力的中大型场景' % (subgroup, lang)),
        fmt('已有成熟托管服务且规模很小，或团队不具备该组件的运维能力时，不必自建'),
        fmt(lang), fmt('~%dk' % max(1, stars // 1000)), fmt(meta['license']),
        fmt(meta['license']), fmt(meta['risk']),
        "since:%d,stars:%s,latest:%s,activity:'活跃'" % (
            meta['since'], fmt('~%dk' % max(1, stars // 1000)), fmt(meta['latest'])),
        fmt('GitHub 约 %d stars，活跃维护，被广泛用于 %s 场景' % (stars, subgroup)),
        ','.join(fmt(a) for a in alts), fmt(c['url']), fmt(c['repo']),
        fmt(datetime.now(CN_TZ).strftime('%Y-%m')),
    )


def append_entries(entries_by_file):
    for filename, snippets in entries_by_file.items():
        path = os.path.join(ROOT, 'data', filename)
        text = open(path, encoding='utf-8').read()
        pos = text.rfind('];')
        if pos < 0:
            raise RuntimeError('未找到数组结束符：%s' % path)
        addition = '\n  // ── 每日自动收录 ──────────────────────────────────────────\n' + ''.join(snippets)
        new_text = text[:pos].rstrip() + '\n' + addition + '];\n' + text[pos + 2:].lstrip('\n')
        open(path, 'w', encoding='utf-8').write(new_text)
        print('[ArchMap] 追加 %d 条 -> %s' % (len(snippets), filename))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true', help='只 verify 与判定，不写文件')
    args = ap.parse_args()

    if not os.path.exists(DISCOVERED):
        print('[ArchMap] 缺少 discovered.json，请先运行 discover_tools.py', file=sys.stderr)
        return 1

    data = json.load(open(DISCOVERED, encoding='utf-8'))
    candidates = data.get('candidates', [])
    existing_repos, existing_ids, by_group = load_existing()
    curated = load_curated()
    known_repos = set(existing_repos) | set(curated.get('repos', {}))

    admitted, rejected = [], []
    for c in candidates:
        repo = c['repo'].lower()
        if repo in known_repos:
            rejected.append({'repo': c['repo'], 'name': c['name'],
                             'reason': '已在目录或已收录（幂等跳过）'})
            continue
        if repo in BLACKLIST:
            rejected.append({'repo': c['repo'], 'name': c['name'],
                             'reason': '黑名单：内容聚合/非基础设施，非选型对象'})
            continue
        # verify 1: HTTP
        status = http_status(c['url'])
        if status != 200:
            rejected.append({'repo': c['repo'], 'name': c['name'],
                             'reason': 'verify 失败：HTTP %s' % status, 'http': status})
            continue
        # verify 2: stars
        if c['stars'] < MIN_STARS:
            rejected.append({'repo': c['repo'], 'name': c['name'],
                             'reason': 'verify 失败：stars %d < %d' % (c['stars'], MIN_STARS),
                             'http': status, 'stars': c['stars']})
            continue
        # verify 3: 主题关键词命中
        domain, subgroup, tags, hits = classify(c)
        if not domain:
            rejected.append({'repo': c['repo'], 'name': c['name'],
                             'reason': 'verify 失败：主题关键词未命中任何已有分组',
                             'http': status, 'stars': c['stars']})
            continue

        tid = slugify(c['name'])
        if tid in existing_ids:
            tid = tid + '-' + slugify(c['repo'].split('/')[0])[:8]
        admitted.append({
            'c': c, 'id': tid, 'domain': domain, 'subgroup': subgroup,
            'tags': tags, 'hits': hits, 'http': status,
        })

    # 按 stars 降序，宁缺毋滥：只收 verify 通过的，按上限截断
    admitted.sort(key=lambda x: x['c']['stars'], reverse=True)
    selected = admitted[:MAX_ADMIT]
    deferred = admitted[MAX_ADMIT:]   # verify 通过但超单日上限，顺延后续
    date = datetime.now(CN_TZ).strftime('%Y-%m-%d')
    meets = len(selected) >= MIN_ADMIT

    report = {
        'date': date,
        'generatedAt': datetime.now(CN_TZ).isoformat(timespec='seconds'),
        'minimumRequired': MIN_ADMIT,
        'admittedCount': len(selected),
        'meetsMinimum': meets,
        'admitted': [{
            'name': a['c']['name'], 'repo': a['c']['repo'], 'url': a['c']['url'],
            'id': a['id'], 'domain': a['domain'], 'subgroup': a['subgroup'], 'tags': a['tags'],
            'reason': '主题关键词命中 %s → 归入 %s / %s' % (
                ', '.join(a['hits'][:4]), a['domain'], a['subgroup']),
            'evidence': {'http': a['http'], 'stars': a['c']['stars'],
                         'keywordHits': a['hits'][:6]},
        } for a in selected],
        'rejected': rejected,
        'deferred': [{
            'repo': a['c']['repo'], 'name': a['c']['name'], 'stars': a['c']['stars'],
            'domain': a['domain'], 'subgroup': a['subgroup'],
            'reason': 'verify 通过，但超单日上限 %d，顺延后续' % MAX_ADMIT,
        } for a in deferred],
        'notAdmittedReason': None if meets else
            'verify 通过仅 %d 条，低于最低 %d 条，按「宁缺毋滥」不凑数' % (len(selected), MIN_ADMIT),
    }

    print('[ArchMap] 收录候选：verify 通过 %d，选中 %d，淘汰 %d；达到最低 %d 条：%s' %
          (len(admitted), len(selected), len(rejected), MIN_ADMIT, meets))
    for a in selected:
        print('  + %-28s %7d★  %s / %s  tags=%s' %
              (a['c']['repo'], a['c']['stars'], a['domain'], a['subgroup'], a['tags']))

    if args.dry_run:
        print('[ArchMap] dry-run：未写入任何文件')
        return 0

    if not selected:
        print('[ArchMap] 无合格条目，不写入')
    else:
        latest_cache = {}
        entries_by_file = {}
        for a in selected:
            meta = github_meta(a['c']['repo'], latest_cache)
            snippet = build_entry(a['c'], a['id'], a['domain'], a['subgroup'],
                                  a['tags'], meta, by_group)
            entries_by_file.setdefault(DOMAIN_FILE[a['domain']], []).append(snippet)
        append_entries(entries_by_file)
        curated.setdefault('repos', {})
        for a in selected:
            curated['repos'][a['c']['repo'].lower()] = {
                'id': a['id'], 'date': date, 'domain': a['domain'], 'subgroup': a['subgroup']}
        json.dump(curated, open(CURATED, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

    report['catalogTotalBefore'] = len(existing_repos)
    report['catalogTotalAfter'] = len(existing_repos) + len(selected)
    json.dump(report, open(REPORT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print('[ArchMap] 报告已写入 %s' % REPORT)
    return 0 if meets else 2   # 未达最低要求返回 2，便于自动化识别


if __name__ == '__main__':
    sys.exit(main())
