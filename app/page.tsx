import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { ScenarioPicker } from '@/components/ScenarioPicker';
import { ToolCard } from '@/components/ToolCard';
import { RiskLegend } from '@/components/Badges';
import { domains } from '@/data/domains';
import { tools, toolById } from '@/data/tools';
import { comparisons } from '@/data/comparisons';
import { learningPaths, papers } from '@/data/learning';
import { dailyEditions } from '@/data/daily';

const stats = [
  { n: domains.length, label: '技术域' },
  { n: tools.length, label: '工具决策卡' },
  { n: comparisons.length, label: '结构化对比' },
  { n: learningPaths.length + papers.length, label: '学习路径与论文' },
];

export default function HomePage() {
  const deprecated = tools.filter(t => t.health === 'deprecated');
  const rising = ['vllm', 'valkey', 'apisix', 'duckdb'].map(id => toolById[id]).filter(Boolean);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ink-100 bg-gradient-to-b from-brand-50/70 to-white">
        <div className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{ backgroundImage: 'radial-gradient(#bdd2ff 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <div className="container-page relative py-16 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-brand-700 shadow-sm">
              <Icon name="Sparkles" className="h-3.5 w-3.5" />
              不是链接墙，是架构师的选型决策工具
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-ink-900 sm:text-5xl">
              架构选型，<span className="text-brand-600">别靠直觉</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-7 text-ink-600 sm:text-base">
              12 个技术域、{tools.length} 张带「什么时候选 / 什么时候别选」的决策卡。
              给场景，给结论，也给反向约束——包括许可证风险和维护状态。
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link href="/domains" className="btn bg-brand-600 text-white shadow-sm hover:bg-brand-700">
                浏览技术域 <Icon name="ArrowRight" className="h-4 w-4" />
              </Link>
              <Link href="/compare" className="btn border border-ink-200 bg-white text-ink-700 hover:border-brand-300 hover:text-brand-700">
                看工具对决
              </Link>
            </div>
          </div>

          {dailyEditions.length > 0 && (
            <div className="mx-auto mt-9 max-w-3xl">
              <Link href="/daily" className="group flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-brand-200 bg-white/90 px-4 py-3 text-left shadow-sm transition-colors hover:border-brand-400 hover:bg-white">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                  <Icon name="Radio" className="h-3.5 w-3.5" />每日信号
                </span>
                <span className="text-sm font-medium text-ink-800">
                  {dailyEditions[0].date} · {dailyEditions[0].count} 条版本发布
                </span>
                <span className="hidden text-xs text-ink-500 sm:inline">
                  {dailyEditions[0].signals.slice(0, 3).map(s => s.toolName).join('、')}
                </span>
                <Icon name="ArrowRight" className="ml-auto h-4 w-4 text-brand-500 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          )}

          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map(s => (
              <div key={s.label} className="rounded-xl border border-ink-200/80 bg-white/80 px-4 py-3 text-center shadow-sm">
                <div className="text-2xl font-bold tracking-tight text-brand-600">{s.n}</div>
                <div className="mt-0.5 text-xs text-ink-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 场景选择器 */}
      <section className="container-page py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-brand-600">
              <Icon name="SlidersHorizontal" className="h-4 w-4" /> 场景选择器
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-ink-900">四个条件，直接给推荐组合</h2>
            <p className="mt-2 text-sm text-ink-500">数据量、QPS、一致性、团队规模——这才是选型的真实输入。</p>
          </div>
          <Link href="/scenarios" className="link-arrow">打开完整版 →</Link>
        </div>
        <ScenarioPicker />
      </section>

      {/* 技术域 */}
      <section className="border-y border-ink-100 bg-ink-50/50 py-14">
        <div className="container-page">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-brand-600">
                <Icon name="Layers" className="h-4 w-4" /> 按架构分层组织
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-ink-900">12 个技术域，按数据流经的层次</h2>
              <p className="mt-2 text-sm text-ink-500">不按语言分，不按前后端分——架构师的心智模型是数据流。</p>
            </div>
            <Link href="/domains" className="link-arrow">全部技术域 →</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {domains.map((d, i) => (
              <Link key={d.id} href={`/domains/${d.id}/`}
                className="card group p-4 transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                    <Icon name={d.icon} className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-ink-400">{String(i + 1).padStart(2, '0')}</span>
                      <h3 className="truncate text-sm font-semibold text-ink-900">{d.name}</h3>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-ink-500">{d.description}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-ink-100 pt-2.5 text-[11px] text-ink-400">
                  <span>{d.subgroups.length} 类问题域</span>
                  <span className="text-brand-600 opacity-0 transition-opacity group-hover:opacity-100">进入 →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 为什么不同 */}
      <section className="container-page py-14">
        <h2 className="text-2xl font-bold tracking-tight text-ink-900">和链接墙的四个区别</h2>
        <p className="mt-2 text-sm text-ink-500">每个字段都是为了回答"我该不该用它"。</p>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: 'ShieldAlert', title: '反向约束', desc: '每张卡都有「什么时候别选」。能说清边界的结论才值得信。' },
            { icon: 'Scale', title: '许可证醒目标红', desc: 'SSPL / BSL / AGPL 单独标色。Redis→Valkey 之后，这是选型第一问。' },
            { icon: 'BookOpen', title: '每类都有选型指南', desc: '二级分类配 100 字指南，讲清什么时候用它、什么时候绕开它。' },
            { icon: 'Clock', title: '维护状态可见', desc: 'Hystrix 已归档、ZooKeeper 新项目慎用——烂在更新上是导航站的死法。' },
          ].map(f => (
            <div key={f.title} className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Icon name={f.icon} className="h-[18px] w-[18px]" /></span>
              <h3 className="mt-3 text-sm font-semibold text-ink-900">{f.title}</h3>
              <p className="mt-1.5 text-xs leading-6 text-ink-500">{f.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-5"><RiskLegend /></div>
      </section>

      {/* 热门对比 */}
      <section className="border-y border-ink-100 bg-ink-50/50 py-14">
        <div className="container-page">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-brand-600"><Icon name="Scale" className="h-4 w-4" />高频对决</div>
              <h2 className="text-2xl font-bold tracking-tight text-ink-900">A vs B，按维度拆开看</h2>
            </div>
            <Link href="/compare" className="link-arrow">全部 {comparisons.length} 组 →</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {comparisons.slice(0, 6).map(c => (
              <Link key={c.slug} href={`/compare/${c.slug}/`} className="card group p-4 transition-all hover:border-brand-200 hover:shadow-lift">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                  {toolById[c.a]?.name ?? c.a}
                  <span className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-500">VS</span>
                  {toolById[c.b]?.name ?? c.b}
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-ink-500">{c.verdict}</p>
                <span className="mt-2 inline-block text-[11px] font-medium text-brand-600 opacity-0 transition-opacity group-hover:opacity-100">查看对比 →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 动态信号 */}
      <section className="container-page py-14">
        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-brand-600"><Icon name="TrendingUp" className="h-4 w-4" />活跃度上升</div>
            <div className="space-y-2">
              {rising.map(t => (
                <Link key={t.id} href={`/tools/${t.id}/`} className="card flex items-center gap-3 p-3 transition-colors hover:border-brand-200">
                  <Icon name="ArrowUpRight" className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm font-medium text-ink-800">{t.name}</span>
                  <span className="ml-auto text-xs text-ink-500">{t.tagline}</span>
                </Link>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-rose-600"><Icon name="ShieldAlert" className="h-4 w-4" />已停维护 / 新项目慎用</div>
            <div className="space-y-2">
              {deprecated.concat(tools.filter(t => t.health === 'watch').slice(0, 2)).map(t => (
                <Link key={t.id} href={`/tools/${t.id}/`} className="card flex items-center gap-3 p-3 transition-colors hover:border-rose-200">
                  <Icon name="AlertTriangle" className="h-4 w-4 text-amber-600" />
                  <span className="text-sm font-medium text-ink-800">{t.name}</span>
                  <span className="ml-auto text-xs text-ink-500">{t.maturity.activity}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 本期推荐工具卡 */}
      <section className="border-t border-ink-100 bg-ink-50/50 py-14">
        <div className="container-page">
          <div className="mb-6">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-brand-600"><Icon name="CircleDot" className="h-4 w-4" />决策卡样例</div>
            <h2 className="text-2xl font-bold tracking-tight text-ink-900">看看一张卡长什么样</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {['tidb', 'redis', 'clickhouse'].map(id => <ToolCard key={id} tool={toolById[id]} />)}
          </div>
          <div className="mt-6 text-center">
            <Link href="/domains/database/" className="btn border border-ink-200 bg-white text-ink-700 hover:border-brand-300 hover:text-brand-700">
              进入数据库域 <Icon name="ArrowRight" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
