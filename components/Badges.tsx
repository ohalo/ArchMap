import { licenseRiskLabel, healthLabel, type Tool } from '@/data/tools';
import { Icon } from './Icon';

export function LicenseBadge({ tool }: { tool: Tool }) {
  const style = {
    safe: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    caution: 'border-amber-200 bg-amber-50 text-amber-700',
    danger: 'border-rose-200 bg-rose-50 text-rose-700',
  }[tool.licenseRisk];
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${style}`} title={tool.license}>
      <Icon name={tool.licenseRisk === 'safe' ? 'Check' : tool.licenseRisk === 'danger' ? 'Lock' : 'AlertTriangle'} className="h-3 w-3" />
      {tool.license}
    </span>
  );
}

export function HealthBadge({ health }: { health: Tool['health'] }) {
  const style = {
    active: 'text-emerald-700',
    watch: 'text-amber-700',
    deprecated: 'text-rose-700',
  }[health];
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-medium ${style}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${health === 'active' ? 'bg-emerald-500' : health === 'watch' ? 'bg-amber-500' : 'bg-rose-500'}`} />
      {healthLabel[health]}
    </span>
  );
}

export function RiskLegend() {
  return (
    <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-500">
      <span className="font-medium">许可证标记：</span>
      <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" />开源友好</span>
      <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500" />需确认条款</span>
      <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-rose-500" />商用受限</span>
      <span className="text-ink-400">Stars 为约数，以仓库实时数据为准</span>
    </div>
  );
}
