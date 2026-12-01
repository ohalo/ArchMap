import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { learningPaths, papers } from '@/data/learning';

export const metadata: Metadata = {
  title: '学习路径与经典论文',
  description: '角色路径、能力路径、经典论文索引：给顺序，不给链接堆。',
};

const typeColor: Record<string, string> = {
  '书': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  '课程': 'bg-sky-50 text-sky-700 border-sky-200',
  '演讲': 'bg-violet-50 text-violet-700 border-violet-200',
  '博客': 'bg-slate-50 text-slate-600 border-slate-200',
  '论文': 'bg-amber-50 text-amber-700 border-amber-200',
  '动手': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function LearnPage() {
  return (
    <div className="container-page py-12">
      <div className="mb-10 max-w-2xl">
        <div className="mb-2 text-xs font-semibold text-brand-600">学习路径</div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-900">给顺序，不给链接堆</h1>
        <p className="mt-3 text-sm leading-7 text-ink-600">
          5 条角色路径 + 5 条能力路径，每项标注难度与作用。别收藏 200 篇博文，按顺序走完一条路径。
        </p>
        <nav className="mt-5 flex flex-wrap gap-2">
          {learningPaths.map(p => (
            <a key={p.id} href={`#${p.id}`} className="tag hover:border-brand-300 hover:text-brand-600">{p.name}</a>
          ))}
          <a href="#papers" className="tag hover:border-brand-300 hover:text-brand-600">经典论文 ↓</a>
        </nav>
      </div>

      <div className="space-y-12">
        {learningPaths.map(path => (
          <section key={path.id} id={path.id} className="scroll-mt-24">
            <div className="mb-5 flex flex-wrap items-end gap-3 border-b border-ink-200 pb-4">
              <span className={`tag ${path.kind === '角色' ? 'border-brand-200 bg-brand-50 text-brand-700' : ''}`}>{path.kind}路径</span>
              <h2 className="text-xl font-bold tracking-tight text-ink-900">{path.name}</h2>
              <p className="w-full text-sm text-ink-500 sm:ml-auto sm:w-auto">{path.description}</p>
            </div>

            <div className="space-y-4">
              {path.stages.map((stage, si) => (
                <div key={si} className="grid gap-4 md:grid-cols-[200px_1fr]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">{si + 1}</span>
                      <h3 className="text-sm font-semibold text-ink-800">{stage.title}</h3>
                    </div>
                    <p className="mt-2 pl-8 text-xs leading-6 text-ink-500">{stage.goal}</p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {stage.items.map((item, ii) => {
                      const inner = (
                        <>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${typeColor[item.type]}`}>{item.type}</span>
                            <span className="text-[10px] text-ink-400">{item.level}</span>
                          </div>
                          <p className="mt-2 text-sm font-medium leading-6 text-ink-800">{item.name}</p>
                          <p className="mt-1 text-xs leading-5 text-ink-500">{item.note}</p>
                          {item.url && <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-brand-600">打开资源 <Icon name="ArrowUpRight" className="h-3 w-3" /></span>}
                        </>
                      );
                      return item.url?.startsWith('http') ? (
                        <a key={ii} href={item.url} target="_blank" rel="noreferrer" className="card block p-3.5 transition-colors hover:border-brand-200 hover:shadow-card">{inner}</a>
                      ) : item.url ? (
                        <Link key={ii} href={item.url} className="card block p-3.5 transition-colors hover:border-brand-200 hover:shadow-card">{inner}</Link>
                      ) : (
                        <div key={ii} className="card p-3.5">{inner}</div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* 论文索引 */}
        <section id="papers" className="scroll-mt-24 border-t border-ink-200 pt-10">
          <div className="mb-6 flex flex-wrap items-end gap-3">
            <span className="tag border-amber-200 bg-amber-50 text-amber-700">必读</span>
            <h2 className="text-xl font-bold tracking-tight text-ink-900">经典论文索引</h2>
            <p className="w-full text-sm text-ink-500 sm:ml-auto sm:w-auto">每条三句：解决什么 / 怎么做 / 影响了什么。</p>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {papers.map(p => (
              <article key={p.system} className="card p-5">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-ink-900">{p.name}</h3>
                  <span className="tag ml-auto">{p.year}</span>
                </div>
                <div className="space-y-2 text-xs leading-6 text-ink-600">
                  <p><span className="font-semibold text-brand-700">解决：</span>{p.solved}</p>
                  <p><span className="font-semibold text-brand-700">做法：</span>{p.approach}</p>
                  <p><span className="font-semibold text-brand-700">影响：</span>{p.legacy}</p>
                </div>
                <a href={p.url} target="_blank" rel="noreferrer" className="link-arrow mt-3">阅读论文 <Icon name="ArrowUpRight" className="h-3.5 w-3.5" /></a>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
