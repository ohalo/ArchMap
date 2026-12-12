import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { HealthBadge, LicenseBadge } from '@/components/Badges';
import { ToolCard } from '@/components/ToolCard';
import { tools, toolById } from '@/data/tools';
import { domainById } from '@/data/domains';
import { comparisons } from '@/data/comparisons';
import { dailyEditions, formatSignalTime } from '@/data/daily';

export function generateStaticParams() {
  return tools.map(t => ({ id: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const t = toolById[id];
  return t ? { title: `${t.name} · 选型决策卡`, description: t.tagline } : { title: '未找到工具' };
}

function fmtId(id: string) {
  return id.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
}

export default async function ToolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = toolById[id];
  if (!t) notFound();

  const domain = domainById[t.domain];
  const related = tools.filter(x => x.domain === t.domain && x.id !== t.id).slice(0, 3);
  const recentSignals = dailyEditions
    .flatMap(ed => ed.signals.filter(s => s.toolId === t.id).map(s => ({ ...s, date: ed.date })))
    .slice(0, 5);
  const cmpLinks = t.alternatives.map(altId => {
    const cmp = comparisons.find(c => (c.a === t.id && c.b === altId) || (c.b === t.id && c.a === altId));
    return { id: altId, name: toolById[altId]?.name ?? fmtId(altId), slug: cmp?.slug };
  });

  return (
    <div className="container-page py-10">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-ink-400">
        <Link href="/domains" className="hover:text-brand-600">技术域</Link>
        <Icon name="ChevronRight" className="h-3 w-3" />
        <Link href={`/domains/${t.domain}/`} className="hover:text-brand-600">{domain?.name ?? t.domain}</Link>
        <Icon name="ChevronRight" className="h-3 w-3" />
        <span className="text-ink-600">{t.name}</span>
      </nav>

      {/* 标题区 */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-5">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="tag">{domain?.name}</span>
            <span className="tag">{t.subgroup}</span>
            {t.tags?.map(tag => <span key={tag} className="tag">{tag}</span>)}
            <LicenseBadge tool={t} />
            <HealthBadge health={t.health} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-ink-900">{t.name}</h1>
          <p className="mt-2 text-base text-ink-600">{t.tagline}</p>
        </div>
        <div className="flex gap-2">
          <a href={t.url} target="_blank" rel="noreferrer" className="btn bg-brand-600 text-white hover:bg-brand-700">
            访问官网 <Icon name="ArrowUpRight" className="h-4 w-4" />
          </a>
          {t.github && (
            <a href={`https://github.com/${t.github}`} target="_blank" rel="noreferrer" className="btn border border-ink-200 bg-white text-ink-700 hover:border-brand-300">
              <Icon name="Github" className="h-4 w-4" /> GitHub
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* 主内容 */}
        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-900"><Icon name="CircleDot" className="h-4 w-4 text-brand-600" />解决什么问题</h2>
            <ul className="space-y-2">
              {t.problems.map((p, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-7 text-ink-600">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />{p}
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-800"><Icon name="Check" className="h-4 w-4" />什么时候选它</h2>
              <p className="text-sm leading-7 text-ink-700">{t.goodWhen}</p>
            </section>
            <section className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-rose-800"><Icon name="ShieldAlert" className="h-4 w-4" />什么时候别选</h2>
              <p className="text-sm leading-7 text-ink-700">{t.badWhen}</p>
            </section>
          </div>

          <section className="card p-5 sm:p-6">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-900"><Icon name="ListFilter" className="h-4 w-4 text-brand-600" />关键指标</h2>
            <dl className="grid gap-x-8 gap-y-0 sm:grid-cols-2">
              {t.specs.map(([k, v], i) => (
                <div key={i} className="flex justify-between gap-4 border-b border-ink-100 py-2.5 text-sm">
                  <dt className="text-ink-500">{k}</dt>
                  <dd className="text-right font-medium text-ink-800">{v}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 border-b border-ink-100 py-2.5 text-sm">
                <dt className="text-ink-500">许可证</dt>
                <dd className="text-right font-medium text-ink-800">{t.license}</dd>
              </div>
            </dl>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-900"><Icon name="Compass" className="h-4 w-4 text-brand-600" />生产案例</h2>
            <p className="text-sm leading-7 text-ink-600">{t.production}</p>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-900"><Icon name="Scale" className="h-4 w-4 text-brand-600" />对比与替代</h2>
            {cmpLinks.length ? (
              <div className="flex flex-wrap gap-2">
                {cmpLinks.map(c => c.slug ? (
                  <Link key={c.id} href={`/compare/${c.slug}/`} className="btn border border-ink-200 bg-white text-ink-700 hover:border-brand-300 hover:text-brand-700">
                    {t.name} vs {c.name} <Icon name="ArrowRight" className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <Link key={c.id} href={toolById[c.id] ? `/tools/${c.id}/` : '/compare'} className="btn border border-ink-200 bg-white text-ink-600 hover:border-brand-300">
                    {c.name}
                  </Link>
                ))}
              </div>
            ) : <p className="text-sm text-ink-500">暂无预置对比，可在搜索框中查找相关工具。</p>}
          </section>
        </div>

        {/* 侧栏：成熟度 */}
        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-900"><Icon name="Activity" className="h-4 w-4 text-brand-600" />成熟度信号</h2>
            <dl className="space-y-3 text-sm">
              <div><dt className="text-xs text-ink-500">首版年份</dt><dd className="mt-0.5 font-medium text-ink-800">{t.maturity.since}</dd></div>
              <div><dt className="text-xs text-ink-500">GitHub Stars（约）</dt><dd className="mt-0.5 font-medium text-ink-800">{t.maturity.stars}</dd></div>
              <div><dt className="text-xs text-ink-500">最新版本</dt><dd className="mt-0.5 font-medium text-ink-800">{t.maturity.latest}</dd></div>
              <div><dt className="text-xs text-ink-500">维护活跃度</dt><dd className="mt-0.5 font-medium text-ink-800">{t.maturity.activity}</dd></div>
            </dl>
            <div className="mt-4 flex items-center gap-1.5 border-t border-ink-100 pt-3 text-[11px] text-ink-400">
              <Icon name="Calendar" className="h-3.5 w-3.5" />信息复核于 {t.lastVerified}
            </div>
          </div>

          <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-5">
            <h3 className="text-sm font-semibold text-brand-800">把结论带进决策文档</h3>
            <p className="mt-1.5 text-xs leading-6 text-ink-600">用 ADR 记录"为什么选它"和"什么时候改选别的"。</p>
            <Link href="/adr" className="link-arrow mt-3">查看 ADR 模板 →</Link>
          </div>

          {recentSignals.length > 0 && (
            <div className="card p-5">
              <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-ink-900">
                <Icon name="Radio" className="h-4 w-4 text-brand-600" />最近版本信号
              </h3>
              <div className="space-y-2">
                {recentSignals.map(s => (
                  <a key={s.id} href={s.url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 text-xs text-ink-600 hover:text-brand-600">
                    <span className="rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[11px] text-brand-700">{s.version}</span>
                    <span className="ml-auto text-[10px] text-ink-400">{s.date} · {formatSignalTime(s.published)}</span>
                  </a>
                ))}
              </div>
              <Link href="/daily" className="link-arrow mt-3">查看全部信号 →</Link>
            </div>
          )}

          <div className="card p-5">
            <h3 className="mb-2 text-sm font-semibold text-ink-900">同类工具</h3>
            <div className="space-y-2">
              {related.map(r => (
                <Link key={r.id} href={`/tools/${r.id}/`} className="flex items-center justify-between gap-2 text-xs text-ink-600 hover:text-brand-600">
                  <span>{r.name}</span><span className="truncate text-ink-400">{r.tagline}</span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <div className="mt-12 border-t border-ink-100 pt-8">
          <h2 className="mb-4 text-lg font-semibold text-ink-900">同域其他工具</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map(r => <ToolCard key={r.id} tool={r} />)}
          </div>
        </div>
      )}
    </div>
  );
}
