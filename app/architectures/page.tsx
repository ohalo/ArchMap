import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { MermaidChart } from '@/components/MermaidChart';
import { architectures } from '@/data/architectures';

export const metadata: Metadata = {
  title: '参考架构模板',
  description: '六套可直接改造的参考架构：中小 Web、微服务、多级缓存、事件驱动、湖仓一体、多活容灾，每张标注适用规模。',
};

export default function ArchitecturesPage() {
  return (
    <div className="container-page py-12">
      <div className="mb-10 max-w-2xl">
        <div className="mb-2 text-xs font-semibold text-brand-600">参考架构</div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-900">可直接抄的架构模板</h1>
        <p className="mt-3 text-sm leading-7 text-ink-600">
          每张图都标注了适用规模和边界。架构图的价值不在画得多复杂，而在于说清数据怎么流、边界在哪里。
        </p>
      </div>

      <nav className="mb-8 flex flex-wrap gap-2">
        {architectures.map(a => <a key={a.id} href={`#${a.id}`} className="tag hover:border-brand-300 hover:text-brand-600">{a.name}</a>)}
      </nav>

      <div className="space-y-14">
        {architectures.map((a, i) => (
          <section key={a.id} id={a.id} className="scroll-mt-24">
            <div className="mb-4 flex flex-wrap items-start gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight text-ink-900">{a.name}</h2>
                  <span className="tag border-brand-200 bg-brand-50 text-brand-700">{a.scale}</span>
                </div>
                <p className="mt-1.5 text-sm text-ink-600">{a.description}</p>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
              <MermaidChart chart={a.mermaid} title={a.id} />
              <div className="space-y-3">
                <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4">
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-800"><Icon name="Lightbulb" className="h-3.5 w-3.5" />什么时候用</div>
                  <p className="text-xs leading-6 text-ink-700">{a.when}</p>
                </div>
                <div className="card p-4">
                  <div className="mb-2 text-xs font-semibold text-ink-800">落地要点</div>
                  <ul className="space-y-2">
                    {a.notes.map((n, ni) => (
                      <li key={ni} className="flex gap-2 text-xs leading-6 text-ink-600"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand-500" />{n}</li>
                    ))}
                  </ul>
                </div>
                <Link href="/scenarios" className="link-arrow">用场景选择器找组件 →</Link>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
