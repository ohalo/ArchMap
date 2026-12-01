import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { comparisons } from '@/data/comparisons';
import { toolById } from '@/data/tools';
import { domainById } from '@/data/domains';

export const metadata: Metadata = {
  title: '工具对决',
  description: `${comparisons.length} 组高频技术选型对决：结构化维度对比 + 一句话结论 + 选择条件。`,
};

export default function ComparePage() {
  return (
    <div className="container-page py-12">
      <div className="mb-10 max-w-2xl">
        <div className="mb-2 text-xs font-semibold text-brand-600">A vs B</div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-900">工具对决</h1>
        <p className="mt-3 text-sm leading-7 text-ink-600">
          不是列完参数让你自己猜，而是给出对比维度、一句话结论，以及"什么条件下该选另一个"。
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {comparisons.map(c => (
          <Link key={c.slug} href={`/compare/${c.slug}/`} className="card group p-5 transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[15px] font-semibold text-ink-900">{toolById[c.a]?.name ?? c.a}</span>
              <span className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-500">VS</span>
              <span className="text-[15px] font-semibold text-ink-900">{toolById[c.b]?.name ?? c.b}</span>
              <span className="tag ml-auto">{domainById[c.domain]?.name ?? c.domain}</span>
            </div>
            <p className="mt-3 line-clamp-2 text-xs leading-6 text-ink-500">{c.verdict}</p>
            <div className="mt-3 flex items-center gap-3 border-t border-ink-100 pt-3 text-[11px] text-ink-400">
              <span>{c.rows.length} 个对比维度</span>
              <span className="ml-auto text-brand-600 opacity-0 transition-opacity group-hover:opacity-100">查看完整对比 →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
