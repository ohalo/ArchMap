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

# 站点一级域 → GitHub topic 查询（8 个，避开未认证 10 次/分钟限流）
TOPIC_QUERIES = [
    ('database', 'database'),
    ('observability', 'observability'),
    ('stream-processing', 'stream'),
    ('vector-database', 'data-ai'),
    ('llm-inference', 'data-ai'),
    ('cloud-native', 'cloud'),
    ('devops', 'cloud'),
    ('security', 'security'),
]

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
MAX_PER_QUERY = 8
MAX_CANDIDATES = 12


def load_tracked_repos():
    """读取已收录（含人工目录与已发现候选）的仓库，避免重复发现。"""
    repos = set()
    for path in glob.glob(os.path.join(ROOT, 'data', 'tools-*.ts')):
        text = open(path, encoding='utf-8').read()
        for m in re.finditer(r"\bgithub:\s*'([^']+)'", text):
            repos.add(m.group(1).strip().lower())
    if os.path.exists(OUTPUT):
        try:
            data = json.load(open(OUTPUT, encoding='utf-8'))
            for c in data.get('candidates', []):
                if c.get('repo'):
                    repos.add(c['repo'].strip().lower())
        except Exception:
            pass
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
    tracked = load_tracked_repos()
    found = {}
    errors = []
    for i, (topic, domain) in enumerate(TOPIC_QUERIES):
        if i:
            time.sleep(6.5)  # Search API 未认证限流 10 次/分钟
        try:
            for item in search_repos(topic, domain):
                key = item['repo'].lower()
                if key in tracked or key in found:
                    continue
                item['id'] = 'auto-' + slugify(item['name'])
                found[key] = item
        except Exception as e:
            errors.append({'query': topic, 'error': str(e)[:120]})

    # 合并已有候选：限流或网络失败时不丢掉上一次的发现结果
    existing = {}
    if os.path.exists(OUTPUT):
        try:
            old = json.load(open(OUTPUT, encoding='utf-8'))
            for c in old.get('candidates', []):
                if c.get('repo'):
                    existing[c['repo'].lower()] = c
        except Exception:
            pass
    for c in found.values():
        existing.setdefault(c['repo'].lower(), c)
    ranked = sorted(existing.values(), key=lambda x: (x.get('stars', 0), x.get('pushedAt', '')), reverse=True)
    candidates = ranked[:MAX_CANDIDATES]
    payload = {
        'generatedAt': datetime.now(CN_TZ).isoformat(timespec='seconds'),
        'queries': len(TOPIC_QUERIES),
        'errors': errors,
        'candidates': candidates,
    }
    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
    json.dump(payload, open(OUTPUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

    if verbose:
        print('[ArchMap] 自动发现：查询 %d 个 topic，候选 %d 个，失败 %d' %
              (len(TOPIC_QUERIES), len(candidates), len(errors)))
        for c in candidates[:5]:
            print('  + %s (%d★, %s)' % (c['repo'], c['stars'], c['domain']))
        if errors:
            print('[ArchMap] 发现失败样例：', errors[:2])
    return candidates


if __name__ == '__main__':
    run_discovery()
