import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { CopyButton } from '@/components/CopyButton';
import { adrTemplates } from '@/data/adr';

export const metadata: Metadata = {
  title: 'ADR 决策记录模板库',
  description: '架构决策记录模板与填好的示例，让选型结论能沉淀、能复核。',
};

export default function AdrPage() {
  return (
    <div className="container-page py-12">
      <div className="mb-10 max-w-2xl">
        <div className="mb-2 text-xs font-semibold text-brand-600">决策沉淀</div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-900">ADR 决策记录模板库</h1>
        <p className="mt-3 text-sm leading-7 text-ink-600">
          选型结论不写下来，三个月后没人记得为什么。复制模板，填清楚背景、备选方案、反向约束和复核条件。
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {adrTemplates.map(t => (
          <section key={t.id} className="card overflow-hidden">
            <div className="border-b border-ink-100 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-ink-900">{t.name}</h2>
                  <p className="mt-1.5 text-xs leading-6 text-ink-500">{t.description}</p>
                </div>
                <CopyButton text={t.markdown} />
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-400">
                <Icon name="Lightbulb" className="h-3.5 w-3.5" />适用：{t.when}
              </div>
            </div>
            <pre className="max-h-[420px] overflow-auto bg-ink-950 p-4 font-mono text-[11px] leading-[1.7] text-ink-100">{t.markdown}</pre>
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-brand-100 bg-brand-50/60 p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-brand-800">为什么 ADR 比"会议纪要"有用</h2>
        <div className="mt-3 grid gap-3 text-sm leading-7 text-ink-700 sm:grid-cols-3">
          <p><strong className="text-ink-900">可回溯：</strong>三个月后能回答"当时为什么没选另一个"。</p>
          <p><strong className="text-ink-900">可复核：</strong>写明触发条件，环境变了就知道该重新评估。</p>
          <p><strong className="text-ink-900">可交接：</strong>新成员不用靠口耳相传来理解系统边界。</p>
        </div>
        <Link href="/tools/redis/" className="link-arrow mt-4">看一份填好的选型决策卡 →</Link>
      </div>
    </div>
  );
}
