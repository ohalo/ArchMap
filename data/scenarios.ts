import type { ScenarioInput, ScenarioRule } from './types';

export const scenarioOptions = {
  dataScale: [
    { value: 'small', label: '百万行以内', hint: '单机数据库舒适区' },
    { value: 'medium', label: '千万–亿行', hint: '需要索引与分区设计' },
    { value: 'large', label: '十亿级', hint: '单机写入通常撑不住' },
    { value: 'huge', label: '百亿以上 / PB', hint: '必须分布式或专用系统' },
  ],
  qps: [
    { value: 'low', label: '< 1k QPS', hint: '单机轻松' },
    { value: 'medium', label: '1k–1万', hint: '需要缓存与连接池' },
    { value: 'high', label: '1万–10万', hint: '需要集群与多级缓存' },
    { value: 'extreme', label: '> 10万', hint: '需要极致优化与多活' },
  ],
  consistency: [
    { value: 'eventual', label: '最终一致即可', hint: '缓存、CDN 类场景' },
    { value: 'read-own', label: '读己之写', hint: '用户自己的操作要立刻可见' },
    { value: 'strong', label: '强一致 / 事务', hint: '金融、库存类场景' },
  ],
  teamSize: [
    { value: 'small', label: '< 10 人', hint: '运维能力有限' },
    { value: 'medium', label: '10–50 人', hint: '可有专职 DBA/SRE' },
    { value: 'large', label: '> 50 人', hint: '具备平台团队' },
  ],
};

export const defaultScenario: ScenarioInput = {
  dataScale: 'medium', qps: 'medium', consistency: 'read-own', teamSize: 'small',
};

/** 按 specificity 从高到低排列，命中第一条即输出。最后一条是通用兜底。 */
export const scenarioRules: ScenarioRule[] = [
  {
    id: 'huge-strong-bigteam', label: '超大规模 + 强一致 + 大团队',
    match: i => i.dataScale === 'huge' && i.consistency === 'strong',
    title: '分布式 HTAP + 事件骨干',
    stack: ['tidb', 'kafka', 'caffeine', 'clickhouse'],
    rationale: '百亿级数据还要强一致事务，单机和分库分表都已失效。TiDB 提供分布式 ACID，Kafka 承载事件流削峰，Caffeine 挡热点读，ClickHouse 承接分析流量。',
    watchout: '这套组合需要专职 DBA 与平台团队；团队不足 10 人时不要硬上。',
  },
  {
    id: 'huge-analytics', label: '超大规模 + 分析为主',
    match: i => i.dataScale === 'huge' && i.consistency === 'eventual',
    title: '日志型分析栈',
    stack: ['kafka', 'clickhouse', 'iceberg', 'grafana'],
    rationale: '数据量大且以查询聚合为主，ClickHouse 承担即席查询，Iceberg 在对象存储上做低成本长期保留，Kafka 做统一摄入管道。',
    watchout: 'ClickHouse 不适合高并发点查与事务更新，用户侧查询请另配 Doris。',
  },
  {
    id: 'high-write-zookeeper', label: '高写入 + 最终一致',
    match: i => (i.qps === 'high' || i.qps === 'extreme') && i.consistency === 'eventual',
    title: '高吞吐写入 + 多级缓存',
    stack: ['redis', 'caffeine', 'kafka', 'apache-doris'],
    rationale: '高 QPS 且能接受最终一致：Redis + Caffeine 两级缓存挡住绝大部分读，Kafka 异步削峰，Doris 承接实时报表查询。',
    watchout: '缓存一致性靠 CDC 或短 TTL 兜底；务必防击穿与雪崩。',
  },
  {
    id: 'strong-smallteam', label: '强一致 + 小团队',
    match: i => i.consistency === 'strong' && i.teamSize === 'small',
    title: '单机强一致 + 读写分离',
    stack: ['postgresql', 'redis', 'caffeine'],
    rationale: '强一致优先且团队小，PostgreSQL 单机事务是最可靠的选择。读写副本扩展查询，Redis/Caffeine 只做缓存，不碰主数据。',
    watchout: '写性能到瓶颈前先优化 SQL 和索引，别急着分库分表。',
  },
  {
    id: 'ai-rag', label: 'AI / RAG 场景',
    match: i => i.dataScale === 'large' || i.dataScale === 'huge',
    title: '向量检索 + 推理服务',
    stack: ['pgvector', 'vllm', 'redis', 'kafka'],
    rationale: '已有 PostgreSQL 时 pgvector 最省事；vLLM 提供高吞吐 OpenAI 兼容推理；Redis 缓存问答热点，Kafka 做文档入库管道。',
    watchout: '召回质量主要由 embedding 模型和切分策略决定，不是向量库。',
  },
  {
    id: 'medium-microservices', label: '中等规模 + 多团队',
    match: i => i.teamSize === 'large' && (i.qps === 'high' || i.qps === 'extreme'),
    title: '微服务 + 网格治理',
    stack: ['apisix', 'istio', 'kubernetes', 'prometheus'],
    rationale: '团队规模大且流量高，APISIX 做网关入口，Istio 统一服务间流量与安全策略，Kubernetes 标准化交付，Prometheus 打底可观测性。',
    watchout: '服务数量少于 20 个时，网格的复杂度收益不成正比。',
  },
  {
    id: 'small-simple', label: '小规模 / MVP',
    match: i => i.dataScale === 'small' && i.qps === 'low',
    title: '最小可行架构',
    stack: ['postgresql', 'nginx', 'restic'],
    rationale: '数据量小、流量低，单机 PostgreSQL + Nginx 足够。把时间花在业务验证上，Restic 做备份保命。',
    watchout: '别在这个阶段引入微服务、K8s 或分布式数据库。',
  },
  {
    id: 'default', label: '通用推荐',
    match: () => true,
    title: '稳健通用栈',
    stack: ['postgresql', 'redis', 'kafka', 'prometheus'],
    rationale: '中等规模通用组合：PostgreSQL 承载事务，Redis 缓存热点，Kafka 异步解耦，Prometheus + Grafana 提供可观测性。这些都是生态成熟、可平滑演进的选择。',
    watchout: '按实际瓶颈逐层加组件，不要一次上齐；每加一层就多一处故障点。',
  },
];

export function recommendScenario(input: ScenarioInput): ScenarioRule {
  return scenarioRules.find(r => r.match(input)) ?? scenarioRules[scenarioRules.length - 1];
}
