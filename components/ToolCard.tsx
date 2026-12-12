import Link from 'next/link';
import type { Tool } from '@/data/tools';
import { toolById } from '@/data/tools';
import { comparisons } from '@/data/comparisons';
import { domainById } from '@/data/domains';
import { Icon } from './Icon';
import { HealthBadge, LicenseBadge } from './Badges';

function compareSlug(a: string, b: string) {
  return comparisons.find(c => (c.a === a && c.b === b) || (c.a === b && c.b === a))?.slug;
}

function fmtId(id: string) {
  return id.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
}

export function ToolCard({ tool, compact = false }: { tool: Tool; compact?: boolean }) {
  const domain = domainById[tool.domain];
  const altLinks = tool.alternatives.slice(0, 2).map(id => ({
    id,
    name: toolById[id]?.name ?? fmtId(id),
    slug: compareSlug(tool.id, id),
  }));

  return (
    <article className="card group flex flex-col p-4 transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
      <div className="mb-2.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Link href={`/tools/${tool.id}/`} className="truncate text-[15px] font-semibold tracking-tight text-ink-900 hover:text-brand-600">
              {tool.name}
            </Link>
            <HealthBadge health={tool.health} />
          </div>
          <p className="mt-1 truncate text-xs text-ink-500">{tool.tagline}</p>
        </div>
        <a href={tool.url} target="_blank" rel="noreferrer" aria-label={`访问 ${tool.name} 官网`}
          className="shrink-0 rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-brand-50 hover:text-brand-600">
          <Icon name="ArrowUpRight" className="h-4 w-4" />
        </a>
      </div>

      {!compact && (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <span className="tag">{domain?.name ?? tool.domain}</span>
            <span className="tag">{tool.subgroup}</span>
            {tool.tags?.map(t => <span key={t} className="tag">{t}</span>)}
            <LicenseBadge tool={tool} />
          </div>
          <ul className="mb-3 space-y-1">
            {tool.problems.slice(0, 2).map((p, i) => (
              <li key={i} className="flex gap-1.5 text-xs leading-5 text-ink-600">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-400" />{p}
              </li>
            ))}
          </ul>
          <div className="mb-3 grid gap-1.5 rounded-lg bg-ink-50/70 p-2.5 text-[11px] leading-5">
            <p><span className="font-semibold text-emerald-700">✓ 选它：</span><span className="text-ink-600">{tool.goodWhen}</span></p>
            <p><span className="font-semibold text-rose-700">✕ 别选：</span><span className="text-ink-600">{tool.badWhen}</span></p>
          </div>
        </>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-[11px] text-ink-500">
        <Link href={`/tools/${tool.id}/`} className="font-medium text-brand-600 hover:text-brand-700">查看决策卡 →</Link>
        {altLinks.filter(a => a.slug).slice(0, 1).map(a => (
          <Link key={a.id} href={`/compare/${a.slug}/`} className="hover:text-brand-600">vs {a.name}</Link>
        ))}
        <span className="ml-auto font-mono text-ink-400">★ {tool.maturity.stars}</span>
      </div>
    </article>
  );
}
