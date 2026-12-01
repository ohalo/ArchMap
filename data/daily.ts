// 每日信号数据（由 scripts/build_daily.py 自动生成，请勿手动编辑）
import signalsJson from './daily/signals.json';
import stateJson from './daily/state.json';

export interface DailySignal {
  id: string;
  toolId: string;
  toolName: string;
  domain: string;
  version: string;
  published: string;
  url: string;
  repo: string;
}

export interface DailyEdition {
  date: string;
  count: number;
  signals: DailySignal[];
  errors: number;
}

export interface DailyState {
  lastRun: string;
  reposTotal: number;
  reposFetched: number;
  errors: unknown[];
  baseline: boolean;
}

export const dailyEditions: DailyEdition[] = signalsJson as DailyEdition[];
export const dailyState: DailyState = stateJson as DailyState;

export function formatDailyDate(date: string): { label: string; weekday: string } {
  // 直接用字符串解析，避免浏览器本地时区把 +08:00 的零点回退成前一天
  const [year, month, day] = date.split('-').map(Number);
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const weekday = weekdays[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return { label: `${year} 年 ${month} 月 ${day} 日`, weekday };
}

export function formatSignalTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    timeZone: 'Asia/Shanghai',
  }).format(d);
}
