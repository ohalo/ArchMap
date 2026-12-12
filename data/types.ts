// ArchMap 内容模型：所有页面的数据契约

export type LicenseRisk = 'safe' | 'caution' | 'danger';
export type Health = 'active' | 'watch' | 'deprecated';

export interface Tool {
  /** 全局唯一标识，同时作为详情页路由 /tools/<id> */
  id: string;
  name: string;
  /** 所属一级域 id */
  domain: string;
  /** 所属二级问题域名称 */
  subgroup: string;
  /** ≤20 字定位，不抄官网 slogan */
  tagline: string;
  /** 2–3 条：解决什么问题 */
  problems: string[];
  /** 具体场景 + 量级 + 团队规模 */
  goodWhen: string;
  /** 反向约束，建立信任感的关键栏 */
  badWhen: string;
  /** 关键指标：[维度, 值]，如 ['许可证风险','Apache-2.0'] */
  specs: [string, string][];
  license: string;
  licenseRisk: LicenseRisk;
  /** 成熟度信号，stars 为约数并标注复核月份 */
  maturity: { since: number; stars: string; latest: string; activity: string };
  /** 谁在用、什么规模 */
  production: string;
  /** 可替代工具的 id；站点自动链接到已存在的对比页 */
  alternatives: string[];
  url: string;
  github?: string;
  /** 主题标签（自动收录条目填写，取值须在白名单内；人工条目可缺省） */
  tags?: string[];
  /** 半年未复核自动提示过期 */
  lastVerified: string;
  health: Health;
}

export interface Subgroup {
  name: string;
  /** 100 字左右的选型指南 */
  guide: string;
  /** 该问题域下的工具 id */
  tools: string[];
}

export interface Domain {
  id: string;
  name: string;
  /** lucide 图标名（见 components/Icon.tsx 映射） */
  icon: string;
  /** 一句话说明这个分层解决什么 */
  description: string;
  subgroups: Subgroup[];
}

export interface Comparison {
  slug: string;
  a: string;
  b: string;
  /** 一句话结论，放在页面最上面 */
  verdict: string;
  rows: { dimension: string; a: string; b: string }[];
  chooseA: string[];
  chooseB: string[];
  /** 关联的一级域 */
  domain: string;
}

export interface LearningItem {
  name: string;
  type: '书' | '课程' | '演讲' | '博客' | '论文' | '动手';
  level: '入门' | '进阶' | '源码';
  url?: string;
  note: string;
}

export interface LearningStage {
  title: string;
  goal: string;
  items: LearningItem[];
}

export interface LearningPath {
  id: string;
  name: string;
  kind: '角色' | '能力';
  description: string;
  stages: LearningStage[];
}

export interface Paper {
  name: string;
  year: number;
  system: string;
  /** 三句话：解决什么 / 怎么做 / 影响了什么 */
  solved: string;
  approach: string;
  legacy: string;
  url: string;
}

export interface Architecture {
  id: string;
  name: string;
  scale: string;
  description: string;
  when: string;
  mermaid: string;
  notes: string[];
}

export interface ScenarioRule {
  id: string;
  label: string;
  match: (input: ScenarioInput) => boolean;
  title: string;
  stack: string[];
  rationale: string;
  watchout: string;
}

export interface ScenarioInput {
  dataScale: string;
  qps: string;
  consistency: string;
  teamSize: string;
}
