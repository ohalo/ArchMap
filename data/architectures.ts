import type { Architecture } from './types';

/** 可直接改造的参考架构，Mermaid 渲染 + 明确标注适用规模 */
export const architectures: Architecture[] = [
  {
    id: 'small-web', name: '中小 Web 单体', scale: '日活 < 10 万 · 团队 < 10 人',
    description: '一台（组）应用服务器 + 单机数据库 + 缓存，先把业务跑起来。',
    when: '业务早期、需求变化快、团队没有专职运维。别急着上微服务和 K8s。',
    mermaid: `flowchart LR
    U[用户] --> DNS[DNS / CDN]
    DNS --> LB[Nginx 反向代理]
    LB --> APP[单体应用<br/>Spring Boot / FastAPI]
    APP --> C[(Redis 缓存)]
    APP --> DB[(PostgreSQL 主从)]
    DB --> BAK[(定期备份 → 对象存储)]`,
    notes: [
      '数据库主从 + 每日备份，比任何"高大上"架构都实在。',
      '缓存只挡热点数据，TTL 加随机抖动防雪崩。',
      '监控先用 Prometheus + Grafana 打底，出事能看日志就行。',
      '日活到 10 万之前，瓶颈通常写在代码和 SQL 里，不在架构图上。',
    ],
  },
  {
    id: 'microservices', name: '千万级微服务', scale: '日活 100 万–1000 万 · 多团队',
    description: '按业务域拆分服务，网关统一入口，服务网格治理内部流量。',
    when: '团队超过 3 个、服务需要独立发布、故障隔离成为硬需求。',
    mermaid: `flowchart TB
    U[用户] --> CDN[CDN + WAF]
    CDN --> GW[API 网关<br/>APISIX / Kong]
    GW --> S1[用户服务]
    GW --> S2[订单服务]
    GW --> S3[搜索服务]
    subgraph MESH[服务网格 Istio / Linkerd]
      S1 <--> S2
      S2 <--> S3
    end
    S1 --> R[(Redis Cluster)]
    S2 --> DB[(PostgreSQL / TiDB)]
    S3 --> ES[(Elasticsearch)]
    S2 --> MQ[Kafka]
    MQ --> F[Flink 实时计算]
    F --> OLAP[(ClickHouse / Doris)]`,
    notes: [
      '服务边界按业务域划，不按技术层划；否则只是分布式单体。',
      '每个服务有自己的数据存储，跨服务不共享库表。',
      '网关负责鉴权与限流，网格负责服务间 mTLS 与重试策略。',
      '先有可观测性，再拆服务——否则故障定位会变成灾难。',
    ],
  },
  {
    id: 'cache-aside', name: '读写分离 + 多级缓存', scale: '读多写少 · QPS 1 万–10 万',
    description: '本地缓存挡热点、Redis 挡数据库、读写分离扩展查询能力。',
    when: '热点集中、读远大于写、数据库 CPU 被查询打满。',
    mermaid: `flowchart LR
    REQ[请求] --> L1[本地缓存 Caffeine]
    L1 -- miss --> L2[(Redis Cluster)]
    L2 -- miss --> RW[写库 Primary]
    L2 -- miss --> RO[(只读副本 RO)]
    WR[写入] --> RW
    RW -->|binlog CDC| INV[Debezium → Kafka]
    INV -->|失效消息| L2
    INV -->|更新| RO`,
    notes: [
      '本地缓存 TTL 要短（秒级），Redis TTL 要加随机抖动。',
      '缓存三兄弟必防：穿透用空值/布隆，击穿用单飞，雪崩用抖动。',
      'CDC 做缓存失效时，要处理消息乱序导致的旧值覆盖新值。',
      '先确认业务能接受多久脏读，再决定 Cache-Aside 还是 Write-Through。',
    ],
  },
  {
    id: 'event-driven', name: '事件驱动架构', scale: '跨系统集成 · 异步链路复杂',
    description: '以日志型消息总线为中心，服务通过事件协作，下游可独立扩展。',
    when: '多个系统需要响应同一业务事实，且允许秒级最终一致。',
    mermaid: `flowchart LR
    API[订单 API] --> DB[(订单库)]
    API -->|事务消息| MQ[Kafka / RocketMQ]
    MQ --> PAY[支付服务]
    MQ --> INV[库存服务]
    MQ --> NOTIFY[通知服务]
    MQ --> CDC[Debezium CDC]
    CDC --> DW[(Doris / 湖仓)]
    PAY --> MQ
    INV --> MQ`,
    notes: [
      '事件是"已发生的事实"，用过去时命名（OrderCreated）。',
      '事务消息或本地消息表保证"库改了消息也必须发"。',
      '消费者必须幂等——至少一次投递是默认语义。',
      '别把所有同步调用都改成事件，链路可追踪性会急剧下降。',
    ],
  },
  {
    id: 'lakehouse', name: '湖仓一体数据平台', scale: '日增 TB 级 · 批流一体',
    description: '对象存储 + 开放表格式做统一底座，批流计算共享同一份数据。',
    when: '报表、实时看板、AI 特征都来自同一批数据，需要统一治理。',
    mermaid: `flowchart TB
    APP[业务库] -->|CDC| K[Kafka]
    LOG[日志] --> K
    K --> FLINK[Flink 实时处理]
    K --> BATCH[Airflow 批处理]
    FLINK --> ICE[(Iceberg / Delta 表<br/>对象存储)]
    BATCH --> ICE
    ICE --> OLAP[(Doris / ClickHouse)]
    ICE --> ML[特征 / AI 训练]
    OLAP --> BI[BI 看板]`,
    notes: [
      '开放表格式（Iceberg/Delta/Hudi）避免被单一引擎锁定。',
      'Parquet + ZSTD 是性价比最高的存储组合。',
      '实时链路和离线链路要在同一张表上汇合，否则口径永远对不齐。',
      '血缘与数据质量比"跑得更快"更重要。',
    ],
  },
  {
    id: 'multi-region', name: '多活容灾', scale: '金融级 · RPO≈0 / RTO 分钟级',
    description: '同城双活 + 异地灾备，DNS 层切流，数据层多副本强一致。',
    when: '业务中断代价极高，且有专职 SRE 与数据库团队。',
    mermaid: `flowchart TB
    U[用户] --> GSLB[全局流量调度<br/>Route53 / Cloudflare]
    GSLB --> AZ1[可用区 A 集群]
    GSLB --> AZ2[可用区 B 集群]
    AZ1 --> DB1[(TiDB / OceanBase<br/>跨区副本)]
    AZ2 --> DB1
    DB1 --> DR[(异地灾备集群)]
    AZ1 --> MQ[跨区消息复制]
    AZ2 --> MQ
    OBS[Prometheus + 告警] -.监控.-> AZ1
    OBS -.监控.-> AZ2`,
    notes: [
      '先定义 RPO/RTO，再决定同步复制还是异步复制。',
      '多活意味着应用必须无状态，会话外置。',
      '切流演练要常态化——没演练过的预案在故障时等于不存在。',
      '成本会显著上升：跨区流量、多套集群、更多人力。',
    ],
  },
];

export const architectureById = Object.fromEntries(architectures.map(a => [a.id, a]));
