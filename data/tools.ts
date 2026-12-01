import type { Tool } from './types';
export type { Tool } from './types';
import { trafficComputeTools } from './tools-traffic-compute';
import { databaseTools } from './tools-database';
import { storageCacheStreamTools } from './tools-storage-cache-stream';
import { governanceObservabilityTools } from './tools-governance-observability';
import { cloudAITools } from './tools-cloud-ai';
import { securityProductivityTools } from './tools-security-productivity';

const all = [
  ...trafficComputeTools,
  ...databaseTools,
  ...storageCacheStreamTools,
  ...governanceObservabilityTools,
  ...cloudAITools,
  ...securityProductivityTools,
];

// 同一个工具会出现在多个问题域（如 etcd / Envoy），按 id 去重
export const tools: Tool[] = Array.from(new Map(all.map(t => [t.id, t])).values());
export const toolById: Record<string, Tool> = Object.fromEntries(tools.map(t => [t.id, t]));

export const licenseRiskLabel: Record<Tool['licenseRisk'], string> = {
  safe: '开源友好',
  caution: '需确认',
  danger: '商用受限',
};

export const healthLabel: Record<Tool['health'], string> = {
  active: '活跃',
  watch: '谨慎评估',
  deprecated: '不推荐新项目',
};
