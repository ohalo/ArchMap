import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { DomainBrowser } from '@/components/DomainBrowser';
import { RiskLegend } from '@/components/Badges';
import { domains, domainById } from '@/data/domains';
import { tools } from '@/data/tools';

export function generateStaticParams() {
  return domains.map(d => ({ slug: d.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = domainById[slug];
  return d ? { title: d.name, description: d.description } : { title: '未找到技术域' };
}

export default async function DomainPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = domainById[slug];
  if (!d) notFound();

  const domainTools = tools.filter(t => t.domain === d.id);
  const others = domains.filter(x => x.id !== d.id).slice(0, 5);

  return (
    <div className="container-page py-10">
      <nav className="mb-6 flex items-center gap-2 text-xs text-ink-400">
        <Link href="/domains" className="hover:text-brand-600">技术域</Link>
        <Icon name="ChevronRight" className="h-3 w-3" />
        <span className="text-ink-600">{d.name}</span>
      </nav>

      <div className="mb-8 flex flex-wrap items-start gap-5">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm">
          <Icon name={d.icon} className="h-7 w-7" />
        </span>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink-900">{d.name}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-ink-600">{d.description}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-ink-500">
            <span>{d.subgroups.length} 类问题域</span>
            <span>·</span>
            <span>{domainTools.length} 张决策卡</span>
          </div>
        </div>
      </div>

      <DomainBrowser domain={d} tools={domainTools} />
      <div className="mt-5"><RiskLegend /></div>

      <div className="mt-12 border-t border-ink-100 pt-6">
        <h2 className="mb-3 text-sm font-semibold text-ink-800">换个技术域</h2>
        <div className="flex flex-wrap gap-2">
          {others.map(o => (
            <Link key={o.id} href={`/domains/${o.id}/`} className="tag hover:border-brand-300 hover:text-brand-600">
              {o.name} →
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
