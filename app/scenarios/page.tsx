import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { ScenarioPicker } from '@/components/ScenarioPicker';
import { scenarioRules } from '@/data/scenarios';

export const metadata: Metadata = {
  title: '场景选择器',
  description: '输入数据量、QPS、一致性要求和团队规模，直接得到带理由和边界的工具组合推荐。',
};

export default function ScenariosPage() {
  return (
    <div className="container-page py-12">
      <div className="mb-8 max-w-2xl">
        <div className="mb-2 text-xs font-semibold text-brand-600">场景选择器</div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-900">别问"哪个最好"，先说你的场景</h1>
        <p className="mt-3 text-sm leading-7 text-ink-600">
          技术选型的真实输入是约束条件。选四个条件，我们给出组合、理由，以及这套组合的边界。
        </p>
      </div>

      <ScenarioPicker />

      <div className="mt-12">
        <h2 className="mb-4 text-lg font-semibold text-ink-900">内置场景规则</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {scenarioRules.filter(r => r.id !== 'default').map(r => (
            <div key={r.id} className="card p-4">
              <div className="flex items-start gap-2">
                <Icon name="CircleDot" className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <div>
                  <h3 className="text-sm font-semibold text-ink-900">{r.label}</h3>
                  <p className="mt-1 text-xs text-ink-500">{r.title}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {r.stack.map(s => <span key={s} className="tag">{s}</span>)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs leading-6 text-ink-400">
          规则是起点不是终点。推荐组合需要结合业务实际验证 ——
          <Link href="/adr" className="mx-1 text-brand-600 hover:underline">把最终决策写进 ADR</Link>，方便日后复核。
        </p>
      </div>
    </div>
  );
}
