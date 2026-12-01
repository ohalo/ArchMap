'use client';

import { useMemo, useState } from 'react';
import { Icon } from './Icon';
import { ToolCard } from './ToolCard';
import type { Domain, Tool } from '@/data/types';
import { licenseRiskLabel } from '@/data/tools';

export function DomainBrowser({ domain, tools }: { domain: Domain; tools: Tool[] }) {
  const [subgroup, setSubgroup] = useState('all');
  const [risk, setRisk] = useState('all');
  const [q, setQ] = useState('');

  const activeGuide = domain.subgroups.find(s => s.name === subgroup)?.guide;

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return tools.filter(t => {
      if (subgroup !== 'all' && t.subgroup !== subgroup) return false;
      if (risk !== 'all' && t.licenseRisk !== risk) return false;
      if (term && !(`${t.name} ${t.tagline} ${t.problems.join(' ')}`.toLowerCase().includes(term))) return false;
      return true;
    });
  }, [tools, subgroup, risk, q]);

  return (
    <div>
      {/* 二级分类 tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        <button onClick={() => setSubgroup('all')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${subgroup === 'all' ? 'border-brand-600 bg-brand-600 text-white' : 'border-ink-200 bg-white text-ink-600 hover:border-brand-300'}`}>
          全部 <span className="ml-1 opacity-70">{tools.length}</span>
        </button>
        {domain.subgroups.map(s => (
          <button key={s.name} onClick={() => setSubgroup(s.name)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${subgroup === s.name ? 'border-brand-600 bg-brand-600 text-white' : 'border-ink-200 bg-white text-ink-600 hover:border-brand-300'}`}>
            {s.name} <span className="ml-1 opacity-70">{s.tools.length}</span>
          </button>
        ))}
      </div>

      {/* 选型指南 */}
      {activeGuide && (
        <div className="mb-5 rounded-xl border border-brand-100 bg-brand-50/60 p-4 sm:p-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-brand-700">
            <Icon name="Lightbulb" className="h-4 w-4" />{subgroup} · 选型指南
          </div>
          <p className="text-sm leading-7 text-ink-700">{activeGuide}</p>
        </div>
      )}

      {/* 筛选条 */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs text-ink-500"><Icon name="ListFilter" className="h-4 w-4" />许可证</div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'safe', 'caution', 'danger'] as const).map(r => (
            <button key={r} onClick={() => setRisk(r)}
              className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${risk === r ? 'border-ink-800 bg-ink-800 text-white' : 'border-ink-200 bg-white text-ink-600 hover:border-ink-400'}`}>
              {r === 'all' ? '全部' : licenseRiskLabel[r]}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-56">
          <Icon name="Search" className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="在当前域内搜索"
            className="w-full rounded-lg border border-ink-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-brand-400" />
        </div>
      </div>

      <div className="mb-3 text-xs text-ink-400">显示 {filtered.length} / {tools.length} 张决策卡</div>

      {filtered.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map(t => <ToolCard key={t.id} tool={t} />)}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-ink-300 py-16 text-center text-sm text-ink-400">
          没有符合条件的工具，放宽筛选试试
        </div>
      )}
    </div>
  );
}
