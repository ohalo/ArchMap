'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Icon } from './Icon';
import { defaultScenario, recommendScenario, scenarioOptions } from '@/data/scenarios';
import { toolById } from '@/data/tools';
import type { ScenarioInput } from '@/data/types';

type Key = keyof ScenarioInput;

export function ScenarioPicker() {
  const [input, setInput] = useState<ScenarioInput>(defaultScenario);
  const result = useMemo(() => recommendScenario(input), [input]);

  const set = (key: Key, value: string) => setInput(prev => ({ ...prev, [key]: value }));

  return (
    <div className="card overflow-hidden">
      <div className="grid gap-5 border-b border-ink-100 p-5 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(scenarioOptions) as Key[]).map(key => (
          <label key={key} className="block">
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-ink-500">
              {{ dataScale: '数据量', qps: '峰值 QPS', consistency: '一致性要求', teamSize: '团队规模' }[key]}
            </span>
            <select value={input[key]} onChange={e => set(key, e.target.value)}
              className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-800 outline-none transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-100">
              {scenarioOptions[key].map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <span className="mt-1 block text-[10px] text-ink-400">
              {scenarioOptions[key].find(o => o.value === input[key])?.hint}
            </span>
          </label>
        ))}
      </div>

      <div className="bg-gradient-to-br from-brand-50/80 to-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-brand-600 px-2 py-1 text-[11px] font-semibold text-white">推荐组合</span>
          <h3 className="text-base font-semibold text-ink-900">{result.title}</h3>
          <span className="tag">{result.label}</span>
        </div>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {result.stack.map((id, i) => {
            const t = toolById[id];
            return (
              <span key={id} className="flex items-center gap-2">
                {i > 0 && <Icon name="ArrowRight" className="h-3.5 w-3.5 text-ink-300" />}
                <Link href={`/tools/${id}/`} className="rounded-lg border border-brand-200 bg-white px-3 py-1.5 text-sm font-medium text-brand-700 shadow-sm hover:border-brand-400">
                  {t?.name ?? id}
                </Link>
              </span>
            );
          })}
        </div>
        <div className="grid gap-3 text-sm leading-6 md:grid-cols-2">
          <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3">
            <p className="mb-1 font-semibold text-emerald-800">为什么这么选</p>
            <p className="text-ink-600">{result.rationale}</p>
          </div>
          <div className="rounded-lg border border-amber-100 bg-amber-50/60 p-3">
            <p className="mb-1 font-semibold text-amber-800">注意边界</p>
            <p className="text-ink-600">{result.watchout}</p>
          </div>
        </div>
        <Link href="/domains" className="link-arrow mt-4">查看完整技术域 →</Link>
      </div>
    </div>
  );
}
