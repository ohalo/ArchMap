import Link from 'next/link';
import { Icon } from './Icon';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-ink-200 bg-ink-50/60">
      <div className="container-page grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white"><Icon name="Waypoints" className="h-4 w-4" /></span>
            <span className="font-bold tracking-tight">Arch<span className="text-brand-600">Map</span></span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-6 text-ink-500">
            不是链接墙，是架构选型决策工具。给场景，给结论，也给反向约束。
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-ink-800"> browse</h4>
          <ul className="space-y-2 text-sm text-ink-500">
            <li><Link className="hover:text-brand-600" href="/domains">12 个技术域</Link></li>
            <li><Link className="hover:text-brand-600" href="/scenarios">场景选择器</Link></li>
            <li><Link className="hover:text-brand-600" href="/compare">工具对决</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-ink-800">深度内容</h4>
          <ul className="space-y-2 text-sm text-ink-500">
            <li><Link className="hover:text-brand-600" href="/learn">学习路径与论文</Link></li>
            <li><Link className="hover:text-brand-600" href="/architectures">参考架构模板</Link></li>
            <li><Link className="hover:text-brand-600" href="/adr">ADR 模板库</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-ink-800">关于</h4>
          <ul className="space-y-2 text-sm text-ink-500">
            <li><a className="hover:text-brand-600" href="https://github.com/ohalo/ArchMap" target="_blank" rel="noreferrer">开源仓库 · Apache-2.0</a></li>
            <li><span>内容复核周期：6 个月</span></li>
            <li><span>最后更新：2026-12</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-200/70 py-5 text-center text-xs text-ink-400">
        ArchMap · 用决策信息对抗链接墙 · 建于 2026
      </div>
    </footer>
  );
}
