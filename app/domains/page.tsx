import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { domains } from '@/data/domains';
import { tools } from '@/data/tools';

export const metadata: Metadata = {
  title: '12 个技术域',
  description: '按数据流经的架构层次组织的 12 个技术域，每个问题域附选型指南与工具决策卡。',
};

export default function DomainsPage() {
  return (
    <div className="container-page py-12">
      <div className="mb-10 max-w-2xl">
        <div className="mb-2 text-xs font-semibold text-brand-600">按架构分层</div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-900">12 个技术域</h1>
        <p className="mt-3 text-sm leading-7 text-ink-600">
          不按语言分，也不按前后端分。架构师的心智模型是数据流经的层次：
          请求从 DNS 进来，经过网关、计算、缓存、数据库、消息，最后落到可观测性与安全治理。
        </p>
      </div>

      <div className="space-y-5">
        {domains.map((d, i) => {
          const count = tools.filter(t => t.domain === d.id).length;
          return (
            <div key={d.id} className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon name={d.icon} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs text-ink-400">{String(i + 1).padStart(2, '0')}</span>
                    <h2 className="text-lg font-semibold tracking-tight text-ink-900">{d.name}</h2>
                    <span className="tag">{count} 个工具</span>
                  </div>
                  <p className="mt-1.5 text-sm text-ink-500">{d.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {d.subgroups.map(s => <span key={s.name} className="tag">{s.name}</span>)}
                  </div>
                </div>
                <Link href={`/domains/${d.id}/`} className="btn shrink-0 border border-ink-200 bg-white text-ink-700 hover:border-brand-300 hover:text-brand-700">
                  进入 <Icon name="ArrowRight" className="h-4 w-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
