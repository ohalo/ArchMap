import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { comparisons, comparisonBySlug } from '@/data/comparisons';
import { toolById } from '@/data/tools';
import { domainById } from '@/data/domains';

export function generateStaticParams() {
  return comparisons.map(c => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = comparisonBySlug[slug];
  return c ? { title: `${c.a} vs ${c.b}`, description: c.verdict } : { title: '未找到对比' };
}

export default async function ComparisonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = comparisonBySlug[slug];
  if (!c) notFound();

  const A = toolById[c.a];
  const B = toolById[c.b];
  const nameA = A?.name ?? c.a;
  const nameB = B?.name ?? c.b;
  const other = comparisons.filter(x => x.slug !== c.slug && x.domain === c.domain).slice(0, 4);

  return (
    <div className="container-page py-10">
      <nav className="mb-6 flex items-center gap-2 text-xs text-ink-400">
        <Link href="/compare" className="hover:text-brand-600">工具对决</Link>
        <Icon name="ChevronRight" className="h-3 w-3" />
        <span className="text-ink-600">{nameA} vs {nameB}</span>
      </nav>

      <div className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="tag">{domainById[c.domain]?.name ?? c.domain}</span>
          <span className="tag">{c.rows.length} 个对比维度</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
          {nameA} <span className="text-ink-300">vs</span> {nameB}
        </h1>
        <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/70 p-4 sm:p-5">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-brand-700"><Icon name="Lightbulb" className="h-4 w-4" />一句话结论</div>
          <p className="text-sm leading-7 text-ink-800">{c.verdict}</p>
        </div>
      </div>

      {/* 对比表 */}
      <div className="card overflow-hidden">
        <div className="grid grid-cols-[110px_1fr_1fr] border-b border-ink-200 bg-ink-50/80 sm:grid-cols-[180px_1fr_1fr]">
          <div className="px-3 py-3 text-xs font-semibold text-ink-500 sm:px-5">维度</div>
          <div className="border-l border-ink-200 px-3 py-3 text-sm font-semibold text-brand-700 sm:px-5">{nameA}</div>
          <div className="border-l border-ink-200 px-3 py-3 text-sm font-semibold text-ink-800 sm:px-5">{nameB}</div>
        </div>
        {c.rows.map((r, i) => (
          <div key={i} className={`grid grid-cols-[110px_1fr_1fr] sm:grid-cols-[180px_1fr_1fr] ${i > 0 ? 'border-t border-ink-100' : ''}`}>
            <div className="bg-ink-50/40 px-3 py-3 text-xs font-medium text-ink-500 sm:px-5">{r.dimension}</div>
            <div className="border-l border-ink-100 px-3 py-3 text-xs leading-6 text-ink-700 sm:px-5 sm:text-sm">{r.a}</div>
            <div className="border-l border-ink-100 px-3 py-3 text-xs leading-6 text-ink-700 sm:px-5 sm:text-sm">{r.b}</div>
          </div>
        ))}
      </div>

      {/* 选择条件 */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-brand-200 bg-brand-50/60 p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white"><Icon name="Check" className="h-4 w-4" /></span>
            <h2 className="text-sm font-semibold text-brand-800">选 {nameA}</h2>
          </div>
          <ul className="space-y-2">
            {c.chooseA.map((x, i) => <li key={i} className="flex gap-2 text-sm leading-6 text-ink-700"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand-500" />{x}</li>)}
          </ul>
          {A && <Link href={`/tools/${A.id}/`} className="link-arrow mt-4">查看 {nameA} 决策卡 →</Link>}
        </section>
        <section className="rounded-2xl border border-ink-200 bg-ink-50/60 p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-700 text-white"><Icon name="Check" className="h-4 w-4" /></span>
            <h2 className="text-sm font-semibold text-ink-800">选 {nameB}</h2>
          </div>
          <ul className="space-y-2">
            {c.chooseB.map((x, i) => <li key={i} className="flex gap-2 text-sm leading-6 text-ink-700"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-400" />{x}</li>)}
          </ul>
          {B && <Link href={`/tools/${B.id}/`} className="link-arrow mt-4">查看 {nameB} 决策卡 →</Link>}
        </section>
      </div>

      {other.length > 0 && (
        <div className="mt-12 border-t border-ink-100 pt-6">
          <h2 className="mb-3 text-sm font-semibold text-ink-800">同域其他对决</h2>
          <div className="flex flex-wrap gap-2">
            {other.map(o => (
              <Link key={o.slug} href={`/compare/${o.slug}/`} className="tag hover:border-brand-300 hover:text-brand-600">
                {toolById[o.a]?.name ?? o.a} vs {toolById[o.b]?.name ?? o.b} →
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
