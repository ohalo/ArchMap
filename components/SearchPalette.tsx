'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon';
import { tools } from '@/data/tools';
import { domains } from '@/data/domains';
import { comparisons } from '@/data/comparisons';
import { learningPaths, papers } from '@/data/learning';

type Result = { href: string; title: string; desc: string; group: string; icon: string };

const ALL: Result[] = [
  ...tools.map(t => ({ href: `/tools/${t.id}/`, title: t.name, desc: t.tagline, group: '工具', icon: 'CircleDot' })),
  ...domains.map(d => ({ href: `/domains/${d.id}/`, title: d.name, desc: d.description, group: '技术域', icon: d.icon })),
  ...comparisons.map(c => ({ href: `/compare/${c.slug}/`, title: `${c.a} vs ${c.b}`, desc: c.verdict, group: '对比', icon: 'Scale' })),
  ...learningPaths.map(p => ({ href: `/learn/#${p.id}`, title: p.name, desc: p.description, group: '学习', icon: 'BookOpen' })),
  ...papers.map(p => ({ href: `/learn/#papers`, title: `${p.name} (${p.year})`, desc: p.solved, group: '论文', icon: 'FileText' })),
];

export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return ALL.slice(0, 8);
    const scored = ALL.map(r => {
      const title = r.title.toLowerCase();
      const desc = r.desc.toLowerCase();
      let score = 0;
      if (title.startsWith(term)) score = 100;
      else if (title.includes(term)) score = 60;
      else if (desc.includes(term)) score = 30;
      return { r, score };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
    return scored.slice(0, 12).map(x => x.r);
  }, [q]);

  if (!open) return null;

  const go = (href: string) => { onClose(); window.location.assign(href); };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]" onMouseDown={onClose}>
      <div className="absolute inset-0 bg-ink-950/35 backdrop-blur-[2px]" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-lift" onMouseDown={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-ink-100 px-4">
          <Icon name="Search" className="h-5 w-5 text-ink-400" />
          <input ref={inputRef} value={q} onChange={e => { setQ(e.target.value); setActive(0); }}
            onKeyDown={e => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => Math.min(i + 1, results.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => Math.max(i - 1, 0)); }
              if (e.key === 'Enter' && results[active]) go(results[active].href);
            }}
            placeholder="搜索工具、技术域、对比、论文…"
            className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-400" />
          <kbd className="rounded border border-ink-200 bg-ink-50 px-1.5 py-0.5 font-mono text-[10px] text-ink-400">ESC</kbd>
        </div>
        <div className="max-h-[56vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <div className="px-4 py-10 text-center text-sm text-ink-400">没有命中，换个关键词试试</div>
          )}
          {results.map((r, i) => (
            <button key={r.href + r.title} onMouseEnter={() => setActive(i)} onClick={() => go(r.href)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${i === active ? 'bg-brand-50' : 'hover:bg-ink-50'}`}>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${i === active ? 'bg-brand-100 text-brand-700' : 'bg-ink-100 text-ink-500'}`}>
                <Icon name={r.icon} className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink-800">{r.title}</span>
                <span className="block truncate text-xs text-ink-500">{r.desc}</span>
              </span>
              <span className="tag shrink-0">{r.group}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 border-t border-ink-100 bg-ink-50/60 px-4 py-2.5 text-[11px] text-ink-400">
          <span>↑↓ 选择</span><span>↵ 打开</span><span>ESC 关闭</span>
          <span className="ml-auto">{results.length} 条结果</span>
        </div>
      </div>
    </div>
  );
}
