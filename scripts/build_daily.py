#!/usr/bin/env python3
"""
ArchMap 每日信号生成器。

抓取全部已收录工具的 GitHub releases.atom，与上次快照对比，
把新增 release 写成当天的版本信号。无需 GitHub token，不受 API 限速。

用法:
  python3 scripts/build_daily.py            # 正常增量更新
  python3 scripts/build_daily.py --baseline # 首次运行：只建基线，不产出当日信号

幂等：同一天可重复运行，结果一致（按 id+tag 去重）。
"""
import argparse
import concurrent.futures
import glob
import json
import os
import re
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, 'data', 'daily')
SNAPSHOT = os.path.join(DATA_DIR, 'snapshot.json')
OUTPUT = os.path.join(DATA_DIR, 'signals.json')
STATE = os.path.join(DATA_DIR, 'state.json')
FEED = os.path.join(ROOT, 'public', 'daily', 'feed.xml')
DISCOVERED = os.path.join(ROOT, 'data', 'daily', 'discovered.json')
SITE = 'https://archmap.halo26812.eu.org'

ATOM_NS = {'a': 'http://www.w3.org/2005/Atom'}
MAX_PER_REPO = 15
WORKERS = 8
CN_TZ = timezone(timedelta(hours=8))

# 这些仓库不提供 releases.atom（upstream 在自有平台），跳过以免每天报错
SKIP_REPOS = {'gitlab-org/gitlab'}

# 这些仓库的 releases.atom 在本机直连会超时，改用 GitHub Releases API
API_ONLY_REPOS = {'graalvm/graalvm-ce-builds'}

# 本机 HTTP 代理及 macOS 系统代理对 GitHub 不稳定，脚本一律直连
for k in ('HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy', 'ALL_PROXY', 'all_proxy'):
    os.environ.pop(k, None)
os.environ['no_proxy'] = '*'
os.environ['NO_PROXY'] = '*'


def today_cn():
    return datetime.now(CN_TZ).strftime('%Y-%m-%d')


def load_tools():
    """从 TS 数据模块解析工具索引（id -> {name, domain, github}）。"""
    tools = {}
    for path in glob.glob(os.path.join(ROOT, 'data', 'tools-*.ts')):
        text = open(path, encoding='utf-8').read()
        # 每个工具对象以 { id:'...' 开始，到下一个相同模式或文件末结束
        starts = [m.start() for m in re.finditer(r"\{\s*id:\s*'", text)]
        for i, start in enumerate(starts):
            chunk = text[start:starts[i + 1] if i + 1 < len(starts) else len(text)]
            def grab(field):
                m = re.search(r"\b%s:\s*'([^']+)'" % field, chunk)
                return m.group(1) if m else None
            tid, repo = grab('id'), grab('github')
            if not tid or not repo:
                continue
            tools[repo] = {
                'id': tid,
                'name': grab('name') or repo.split('/')[-1],
                'domain': grab('domain') or '',
            }
    return tools


def repo_key(s):
    """规范化仓库名，忽略大小写与 .git 后缀。"""
    return s.strip().lower().removesuffix('.git')


def load_auto_tools():
    """读取自动发现的新项目，纳入版本信号监控（不写进人工精选目录）。"""
    if not os.path.exists(DISCOVERED):
        return {}
    try:
        data = json.load(open(DISCOVERED, encoding='utf-8'))
    except Exception:
        return {}
    out = {}
    for c in data.get('candidates', []):
        repo = c.get('repo')
        if not repo:
            continue
        out[repo_key(repo)] = {
            'id': c.get('id') or 'auto-' + slugify(repo.split('/')[-1]),
            'name': c.get('name') or repo.split('/')[-1],
            'domain': c.get('domain') or '',
            'auto': True,
        }
    return out


def slugify(s):
    s = re.sub(r'[^a-z0-9]+', '-', (s or '').lower()).strip('-')
    return (s or 'project')[:40]


def fetch_releases_api(repo):
    """从 GitHub Releases API 读取发布列表（无需 token，未认证限流 60 次/小时）。"""
    url = 'https://api.github.com/repos/%s/releases?per_page=%d' % (repo, MAX_PER_REPO)
    req = urllib.request.Request(url, headers={
        'User-Agent': 'Mozilla/5.0 ArchMap-Daily/1.0',
        'Accept': 'application/vnd.github+json',
    })
    with urllib.request.urlopen(req, timeout=25) as resp:
        items = json.load(resp)
    out = []
    for item in items:
        # 用 tag_name 而非 release name，保证版本号干净（GraalVM 的 name 是一长串描述）
        tag = (item.get('tag_name') or item.get('name') or '').strip()
        if not tag:
            continue
        out.append({
            'tag': tag,
            'published': (item.get('published_at') or '').strip(),
            'url': item.get('html_url') or 'https://github.com/%s/releases' % repo,
        })
    return repo, out, None


def fetch_releases(repo):
    if repo_key(repo) in API_ONLY_REPOS:
        try:
            return fetch_releases_api(repo)
        except Exception as e:
            return repo, [], str(e)[:120]

    url = 'https://github.com/%s/releases.atom' % repo
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 ArchMap-Daily/1.0'})
    last_err = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                root = ET.fromstring(resp.read())
            out = []
            for entry in root.findall('a:entry', ATOM_NS)[:MAX_PER_REPO]:
                title = entry.find('a:title', ATOM_NS)
                updated = entry.find('a:updated', ATOM_NS)
                link = entry.find('a:link', ATOM_NS)
                if title is None or not (title.text or '').strip():
                    continue
                out.append({
                    'tag': (title.text or '').strip(),
                    'published': (updated.text or '').strip() if updated is not None else '',
                    'url': link.get('href') if link is not None else 'https://github.com/%s/releases' % repo,
                })
            if out:
                return repo, out, None
            last_err = 'releases.atom 为空'
        except Exception as e:
            # 不要对所有仓库无差别回退 API：atom 的 release 标题与 API 的 tag_name
            # 往往不是同一个字符串（如 "13.3.2" vs "v13.3.2"），混用会把历史版本误报为新版本
            last_err = str(e)[:120]
        if attempt < 2:
            time.sleep(1 + attempt)
    return repo, [], last_err


def read_json(path, default):
    if not os.path.exists(path):
        return default
    try:
        return json.load(open(path, encoding='utf-8'))
    except Exception:
        return default


def xml_escape(s):
    return (str(s).replace('&', '&amp;').replace('<', '&lt;')
            .replace('>', '&gt;').replace('"', '&quot;').replace("'", '&apos;'))


def rfc2822_date(date_str):
    d = datetime.strptime(date_str, '%Y-%m-%d').replace(tzinfo=CN_TZ)
    return d.strftime('%a, %d %b %Y 00:00:00 +0800')


def write_feed(history):
    os.makedirs(os.path.dirname(FEED), exist_ok=True)
    items = []
    for ed in history[:20]:
        lines = ['    <item>',
                 '      <title>每日信号 · %s（%d 条）</title>' %
                 (xml_escape(ed['date']), ed['count']),
                 '      <link>%s/daily/#day-%s</link>' % (SITE, ed['date']),
                 '      <guid isPermaLink="true">%s/daily/#day-%s</guid>' % (SITE, ed['date']),
                 '      <pubDate>%s</pubDate>' % rfc2822_date(ed['date'])]
        desc = '\n'.join(
            '%s %s — %s' % (s['toolName'], s['version'], s['url'])
            for s in ed['signals'][:50])
        lines.append('      <description>%s</description>' % xml_escape(desc))
        lines.append('      <category>架构选型</category>')
        lines.append('    </item>')
        items.extend(lines)
    xml = '\n'.join([
        "<?xml version='1.0' encoding='utf-8'?>",
        '<rss version="2.0">',
        '  <channel>',
        '    <title>ArchMap · 每日信号</title>',
        '    <link>%s/daily/</link>' % SITE,
        '    <description>ArchMap 每日追踪已收录架构工具的版本发布，按日期归档。</description>',
        '    <language>zh-CN</language>',
        '    <generator>archmap/scripts/build_daily.py</generator>',
        '    <lastBuildDate>%s</lastBuildDate>' % datetime.now(CN_TZ).strftime('%a, %d %b %Y %H:%M:%S +0800'),
        '    <ttl>1440</ttl>',
    ] + items + ['  </channel>', '</rss>', ''])
    open(FEED, 'w', encoding='utf-8').write(xml)
    print('[ArchMap] RSS 已写入 %s' % FEED)


def clean_tag(tag):
    """去掉常见的 release 前缀噪音，保留可读版本名。"""
    s = tag.strip()
    s = re.sub(r'^Release\s+', '', s, flags=re.I)
    return s[:80]


def is_version_like(tag):
    return bool(re.search(r'\d', tag))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--baseline', action='store_true', help='只建立基线快照，不产出信号')
    ap.add_argument('--seed', type=int, default=0, metavar='DAYS',
                    help='首次播种：把近 DAYS 天的 release 按日期分桶写入历史')
    ap.add_argument('--date', default=None, help='指定日期 YYYY-MM-DD（默认今天北京时间）')
    ap.add_argument('--no-discover', action='store_true', help='跳过新项目自动发现')
    args = ap.parse_args()

    if not args.no_discover:
        try:
            from discover_tools import run_discovery
            run_discovery()
        except Exception as e:
            print('[ArchMap] 自动发现失败，沿用已有候选：%s' % str(e)[:120])

    date = args.date or today_cn()
    # 人工目录优先；自动发现的项目只进入版本监控，不写进站点精选目录
    tools = load_auto_tools()
    for repo, meta in load_tools().items():
        if repo.lower() not in SKIP_REPOS:
            tools[repo_key(repo)] = meta
    auto_count = sum(1 for v in tools.values() if v.get('auto'))
    print('[ArchMap] 工具映射 %d 个仓库（自动发现 %d，跳过 %d 个无 atom 源）' %
          (len(tools), auto_count, len(SKIP_REPOS)))

    prev = read_json(SNAPSHOT, {})
    errors = []
    fetched = {}

    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        for repo, releases, err in pool.map(fetch_releases, sorted(tools)):
            if err:
                errors.append({'repo': repo, 'error': err})
                continue
            fetched[repo_key(repo)] = releases

    print('[ArchMap] 抓取成功 %d / %d，失败 %d' % (len(fetched), len(tools), len(errors)))

    # 新收录的仓库第一次抓取只建基线，不把历史 release 误报成当天新版本
    new_repos = set() if args.seed or args.baseline else set(fetched) - set(prev)
    if new_repos:
        print('[ArchMap] 新收录仓库建基线 %d 个：%s' %
              (len(new_repos), ', '.join(sorted(new_repos))))

    signals = []
    for repo, releases in fetched.items():
        if repo in new_repos:
            continue
        meta = tools.get(repo) or next(
            (v for k, v in tools.items() if repo_key(k) == repo), None)
        if not meta:
            continue
        old = [x['tag'] for x in prev.get(repo, [])]
        new = [r for r in releases if r['tag'] not in old]
        for r in new:
            tag = clean_tag(r['tag'])
            if not is_version_like(tag):
                continue  # 跳过非版本条目，避免噪音
            signals.append({
                'id': '%s-%s' % (meta['id'], r['tag']),
                'toolId': meta['id'],
                'toolName': meta['name'],
                'domain': meta['domain'],
                'version': tag,
                'published': r['published'],
                'url': r['url'],
                'repo': repo,
            })

    # 同一 id 去重；按发布时间倒序
    seen = set()
    deduped = []
    for s in signals:
        if s['id'] in seen:
            continue
        seen.add(s['id'])
        deduped.append(s)
    deduped.sort(key=lambda x: x['published'], reverse=True)

    if args.seed > 0:
        # 首次播种：把已抓取的 release 按发布日期分桶，生成近 N 天归档
        cutoff = (datetime.strptime(date, '%Y-%m-%d') - timedelta(days=args.seed - 1)).strftime('%Y-%m-%d')
        buckets = {}
        for s in deduped:
            try:
                d = datetime.fromisoformat(s['published'].replace('Z', '+00:00')).astimezone(CN_TZ).strftime('%Y-%m-%d')
            except Exception:
                d = date
            if d < cutoff or d > date:
                continue
            buckets.setdefault(d, []).append(s)
        history = []
        for d in sorted(buckets, reverse=True):
            items = buckets[d]
            items.sort(key=lambda x: x['published'], reverse=True)
            history.append({'date': d, 'count': len(items), 'signals': items, 'errors': len(errors)})
        json.dump(history, open(OUTPUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
        write_feed(history)
        print('[ArchMap] 播种完成：%d 天归档，共 %d 条信号' %
              (len(history), sum(h['count'] for h in history)))
    elif not args.baseline:
        # 保留最近 30 天历史，避免文件无限增长
        history = read_json(OUTPUT, [])
        history = [h for h in history if h.get('date', '') >=
                   (datetime.strptime(date, '%Y-%m-%d') - timedelta(days=30)).strftime('%Y-%m-%d')]
        old_today = next((h for h in history if h.get('date') == date), None)
        if old_today and old_today.get('count', 0) > len(deduped):
            # 当天已有播种/历史数据，增量抓不到新内容时不要覆盖（幂等保护）
            write_feed(history)
            print('[ArchMap] 当天已有 %d 条信号，增量 %d 条不覆盖' %
                  (old_today['count'], len(deduped)))
        else:
            history = [h for h in history if h.get('date') != date]
            history.insert(0, {
                'date': date,
                'count': len(deduped),
                'signals': deduped,
                'errors': len(errors),
            })
            json.dump(history, open(OUTPUT, 'w', encoding='utf-8'),
                      ensure_ascii=False, indent=2)
            write_feed(history)
            print('[ArchMap] 写入 %s：%d 条信号' % (OUTPUT, len(deduped)))
    else:
        print('[ArchMap] 基线模式：跳过信号写入')

    # 抓取失败的仓库保留上一次基线，避免一次网络抖动把它的历史版本清空
    snapshot_out = dict(prev)
    snapshot_out.update(fetched)
    json.dump(snapshot_out, open(SNAPSHOT, 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
    meta = {
        'lastRun': datetime.now(timezone.utc).isoformat(),
        'reposTotal': len(tools),
        'reposFetched': len(fetched),
        'errors': errors[:20],
        'baseline': args.baseline,
    }
    json.dump(meta, open(STATE, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print('[ArchMap] 快照与状态已更新')
    if errors:
        print('[ArchMap] 失败样例：', errors[:3])
    return 0


if __name__ == '__main__':
    sys.exit(main())
