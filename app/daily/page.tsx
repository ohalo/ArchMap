import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import {
  dailyEditions, dailyState, formatDailyDate, formatSignalTime,
} from '@/data/daily';
import { domains } from '@/data/domains';

export const metadata: Metadata = {
  title: '每日信号',
  description: 'ArchMap 每天追踪已收录工具的 GitHub 版本发布，按日期归档，支持 RSS 订阅。',
};

const domainName: Record<string, string> = Object.fromEntries(
  domains.map(d => [d.id, d.name]),
);

export default function DailyPage() {
  const editions = dailyEditions;
  const total = editions.reduce((n, e) => n + e.count, 0);
  const latest = editions[0];

  return (
    <div className="container-page py-12">
      <div className="mb-10">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-brand-600">
          <Icon name="Radio" className="h-4 w-4" />每日信号 · Daily Signals
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">工具在变，选型依据也要跟着变</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-ink-600">
          每天自动追踪 {dailyState.reposTotal} 个已收录工具的 GitHub 版本发布，按日期归档。
          这不是新闻流——只记录会影响你选型判断的版本信号。
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a href="/daily/feed.xml" className="btn bg-brand-600 text-white hover:bg-brand-700">
            <Icon name="Rss" className="h-4 w-4" />订阅 RSS
          </a>
          <span className="text-xs text-ink-500">
            最近更新：{latest ? formatDailyDate(latest.date).label : '暂无'} · 累计 {total} 条信号
          </span>
        </div>
      </div>

      {editions.length === 0 ? (
        <div className="card p-10 text-center">
          <Icon name="Radio" className="mx-auto mb-3 h-8 w-8 text-ink-300" />
          <p className="text-sm text-ink-500">还没有信号。每日任务跑起来后这里会自动填充。</p>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute bottom-0 left-[7px] top-2 w-px bg-ink-200 sm:left-[123px]" />
          <div className="space-y-12">
            {editions.map(edition => {
              const { label, weekday } = formatDailyDate(edition.date);
              return (
                <section key={edition.date} id={`day-${edition.date}`} className="relative">
                  <div className="flex items-start gap-4 sm:gap-8">
                    <div className="w-[100px] shrink-0 pt-0.5 text-right sm:text-left">
                      <div className="text-sm font-bold text-ink-900">{label}</div>
                      <div className="mt-0.5 text-xs text-ink-400">{weekday}</div>
                    </div>
                    <span className="relative z-10 mt-2 h-3 w-3 shrink-0 rounded-full border-2 border-brand-500 bg-white" />
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex items-center gap-2 text-xs text-ink-500">
                        <span className="font-semibold text-ink-700">{edition.count} 条版本信号</span>
                        <span className="text-ink-300">·</span>
                        <span>{new Set(edition.signals.map(s => s.domain)).size} 个技术域</span>
                      </div>
                      {edition.count === 0 ? (
                        <p className="text-sm text-ink-400">当日无可解析的版本信号。</p>
                      ) : (
                        <div className="space-y-2">
                          {edition.signals.map(s => (
                            <div key={s.id} className="card flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 transition-colors hover:border-brand-200">
                              <Link href={`/tools/${s.toolId}/`} className="text-sm font-semibold text-ink-900 hover:text-brand-700">
                                {s.toolName}
                              </Link>
                              {s.domain && domainName[s.domain] && (
                                <span className="tag">{domainName[s.domain]}</span>
                              )}
                              <a href={s.url} target="_blank" rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2 py-0.5 font-mono text-xs font-medium text-brand-700 hover:bg-brand-100">
                                {s.version}
                              </a>
                              <span className="ml-auto text-[11px] text-ink-400">{formatSignalTime(s.published)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-14 rounded-xl border border-ink-200 bg-ink-50/60 p-5 text-xs leading-6 text-ink-500">
        <div className="mb-1 flex items-center gap-2 font-semibold text-ink-700">
          <Icon name="Info" className="h-4 w-4" />数据说明
        </div>
        信号来自各工具的 GitHub Releases Atom Feed，每天北京时间 09:00 抓取一次并与上次快照对比。
        仅收录可解析的版本发布，跳过无版本号的条目。收录日期按北京时间归档，可能与上游 UTC 日期相差一天。
        {' '}上次运行：{new Date(dailyState.lastRun).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}。
      </div>
    </div>
  );
}
