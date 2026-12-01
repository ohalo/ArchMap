import type { LearningPath, Paper } from './types';

/** 学习资料做成有顺序的"路径"，不是链接堆 */
export const learningPaths: LearningPath[] = [
  {
    id: 'backend-architect', name: '后端架构师', kind: '角色',
    description: '从写业务代码到能对一套系统的边界、容量和演进负责。',
    stages: [
      { title: '第一阶段 · 打牢地基', goal: '能说清楚一次请求从网卡到数据库经历了什么',
        items: [
          { name: '《Designing Data-Intensive Applications》', type: '书', level: '入门', note: '数据系统之 bible，先读第 1–3 章', url: 'https://dataintensive.net/' },
          { name: 'HTTP/2 与 TCP 拥塞控制', type: '博客', level: '入门', note: '理解延迟和吞吐的底层来源' },
          { name: '一门主力语言深入到底', type: '动手', level: '源码', note: 'JDK / Go runtime / CPython 任选其一，读源码' },
          { name: 'SQL 与执行计划', type: '动手', level: '入门', note: 'EXPLAIN 看懂索引、Join、排序成本' },
        ] },
      { title: '第二阶段 · 分布式核心', goal: '能判断什么时候需要分布式、什么时候不需要',
        items: [
          { name: 'CAP / BASE 与一致性模型', type: '课程', level: '进阶', note: '别背定义，要能用它解释具体系统的取舍', url: 'https://pdos.csail.mit.edu/6.824/' },
          { name: 'MIT 6.824 Lab（Raft 实现）', type: '动手', level: '源码', note: '手写一遍 Raft 才知道共识有多难', url: 'https://pdos.csail.mit.edu/6.824/labs.html' },
          { name: '缓存三兄弟：穿透 / 击穿 / 雪崩', type: '博客', level: '入门', note: '对应到布隆过滤器、单飞、TTL 抖动' },
          { name: '幂等与分布式事务', type: '博客', level: '进阶', note: 'TCC / Saga / 本地消息表的适用边界' },
        ] },
      { title: '第三阶段 · 架构设计', goal: '能从需求推导出组件选型和容量估算',
        items: [
          { name: 'System Design Primer', type: '课程', level: '入门', note: '从短链、Feed、即时通讯这类经典题练起', url: 'https://github.com/donnemartin/system-design-primer' },
          { name: '容量规划与估算方法', type: '博客', level: '进阶', note: 'QPS、存储、带宽、连接数的量级估算' },
          { name: 'DDIA 第 5–9 章：复制、分区、事务、共识', type: '书', level: '进阶', note: '重读，这次带着设计问题读', url: 'https://dataintensive.net/' },
          { name: '大厂架构演进复盘', type: '博客', level: '进阶', note: '看微博、淘宝、Airbnb 的扩容历史，别只看终态图' },
        ] },
      { title: '第四阶段 · 工程落地', goal: '让架构决策能落地、可验证、可复盘',
        items: [
          { name: 'ADR 决策记录写作', type: '动手', level: '入门', note: '每个重大选型留一份，三个月后回看', url: '/adr/' },
          { name: '可观测性三支柱实践', type: '动手', level: '进阶', note: 'Metrics / Logging / Tracing 用 traceId 串起来' },
          { name: '故障复盘（Postmortem）', type: '博客', level: '进阶', note: '学习 Google SRE 的无责复盘方法', url: 'https://sre.google/sre-book/postmortems/' },
        ] },
    ],
  },
  {
    id: 'cloud-architect', name: '云原生架构师', kind: '角色',
    description: '把交付、运行和治理做成平台能力，而不是一堆脚本。',
    stages: [
      { title: '第一阶段 · 容器基础', goal: '理解镜像、命名空间与资源隔离',
        items: [
          { name: 'Docker 多阶段构建与 distroless', type: '动手', level: '入门', note: '镜像体积和安全面直接相关' },
          { name: 'Linux Namespace / Cgroups', type: '博客', level: '源码', note: '容器的本质，不理解就调不好资源限制' },
          { name: 'OCI 镜像规范', type: '论文', level: '进阶', note: '理解分层、manifest 与签名的基础', url: 'https://opencontainers.org/' },
        ] },
      { title: '第二阶段 · Kubernetes 核心', goal: '能独立排障 Pod 调度、网络与存储问题',
        items: [
          { name: 'Kubernetes 官方文档 Concepts', type: '课程', level: '入门', note: 'Pod / Service / Deployment / Operator 按序读', url: 'https://kubernetes.io/docs/concepts/' },
          { name: '《Kubernetes in Action》', type: '书', level: '进阶', note: '理解控制器模式与服务发现' },
          { name: '手写一个小 Operator', type: '动手', level: '源码', note: '理解 CRD + Reconcile 循环', url: 'https://book.kubebuilder.io/' },
        ] },
      { title: '第三阶段 · 平台工程', goal: '把部署、配置、安全建成自助服务',
        items: [
          { name: 'Terraform 模块与 State 治理', type: '动手', level: '进阶', note: '远端 state + 锁 + 版本约束', url: 'https://developer.hashicorp.com/terraform' },
          { name: 'GitOps：Argo CD 实践', type: '动手', level: '进阶', note: '让 Git 成为唯一期望状态来源', url: 'https://argo-cd.readthedocs.io/' },
          { name: '服务网格选型：Istio vs Linkerd', type: '课程', level: '进阶', note: '对照本站对比页做取舍', url: '/compare/istio-vs-linkerd/' },
        ] },
      { title: '第四阶段 · 稳定性', goal: '平台故障时知道先看什么',
        items: [
          { name: 'K8s 排障：调度、网络、存储', type: '动手', level: '源码', note: 'kubectl describe/events/logs 三板斧' },
          { name: '混沌工程与容灾演练', type: '动手', level: '进阶', note: '先预发，再生产；先小爆炸半径' },
        ] },
    ],
  },
  {
    id: 'data-architect', name: '数据架构师', kind: '角色',
    description: '从报表ETL到湖仓一体，把数据当资产管理而不是当副产品。',
    stages: [
      { title: '第一阶段 · 数据建模', goal: '能设计可演进、可理解的数据模型',
        items: [
          { name: '维度建模（星型/雪花）', type: '书', level: '入门', note: 'The Data Warehouse Toolkit，先读前几章' },
          { name: 'SQL 进阶：窗口函数与 CTE', type: '动手', level: '入门', note: '大多数分析需求不需要新框架' },
          { name: '数据表设计规范与 schema 演进', type: '博客', level: '进阶', note: '向后兼容比"设计完美"更重要' },
        ] },
      { title: '第二阶段 · 离线与湖仓', goal: '能搭建可追溯、可回溯的批处理链路',
        items: [
          { name: 'Airflow DAG 与补数据', type: '动手', level: '进阶', note: '幂等、重试、血缘是三个关键词', url: 'https://airflow.apache.org/docs/' },
          { name: 'Iceberg / Delta / Hudi 对比', type: '博客', level: '进阶', note: '对照本站对比页，理解开放表格式的差异' },
          { name: 'Parquet 与列式存储原理', type: '论文', level: '源码', note: '理解列裁剪、谓词下推、压缩', url: 'https://parquet.apache.org/docs/' },
        ] },
      { title: '第三阶段 · 实时与治理', goal: '能支撑实时看板与数据质量体系',
        items: [
          { name: 'Flink 状态与事件时间', type: '课程', level: '进阶', note: '水印、迟到数据、Exactly-Once', url: 'https://nightlies.apache.org/flink/flink-docs-stable/' },
          { name: 'CDC 与数据一致性', type: '动手', level: '进阶', note: 'Debezium + Kafka 的行级变更链路' },
          { name: '数据质量与血缘', type: '博客', level: '进阶', note: '没有血缘的数据平台无法治理' },
        ] },
    ],
  },
  {
    id: 'sre', name: 'SRE', kind: '角色',
    description: '用工程手段管理可靠性，把救火变成可度量的日常。',
    stages: [
      { title: '第一阶段 · 系统与网络', goal: '能从系统指标定位到具体瓶颈',
        items: [
          { name: '《Site Reliability Engineering》', type: '书', level: '入门', note: '免费在线版，先读 SLO 与消除苦工', url: 'https://sre.google/sre-book/table-of-contents/' },
          { name: 'Linux 性能工具：USE 方法', type: '博客', level: '入门', note: 'cpu/memory/disk/network 四层排查' },
          { name: 'pprof / Arthas 实战', type: '动手', level: '源码', note: '至少做一次真实的火焰图分析' },
        ] },
      { title: '第二阶段 · 可观测性', goal: '告警按症状触发，排障能跨服务串联',
        items: [
          { name: 'Prometheus + Grafana 实践', type: '动手', level: '入门', note: 'RED / USE 方法设计指标', url: 'https://prometheus.io/docs/introduction/overview/' },
          { name: 'OpenTelemetry 埋点', type: '动手', level: '进阶', note: 'traceId 贯穿日志、指标与追踪', url: 'https://opentelemetry.io/docs/' },
          { name: '告警治理：去重、分组、抑制', type: '博客', level: '进阶', note: '告警太多等于没有告警' },
        ] },
      { title: '第三阶段 · 事件响应', goal: '故障中能稳住节奏，故障后有改进',
        items: [
          { name: 'The Site Reliability Workbook', type: '书', level: '进阶', note: '含大量演练与事故处理模板', url: 'https://sre.google/workbook/table-of-contents/' },
          { name: '无责故障复盘（Postmortem）', type: '博客', level: '进阶', note: '聚焦系统改进而非追责', url: 'https://sre.google/sre-book/postmortems/' },
          { name: '混沌工程演练', type: '动手', level: '进阶', note: '用 ChaosBlade / Litmus 主动验证容错' },
        ] },
    ],
  },
  {
    id: 'tech-lead', name: '技术负责人', kind: '角色',
    description: '选对方向、留下决策依据、让团队能持续交付。',
    stages: [
      { title: '第一阶段 · 决策方法', goal: '选型有依据、有边界、可回溯',
        items: [
          { name: 'ADR（Architecture Decision Record）', type: '动手', level: '入门', note: '模板与示例见本站 ADR 库', url: '/adr/' },
          { name: '选型矩阵与反向约束', type: '博客', level: '进阶', note: '"什么时候别用"比"优点"更有价值' },
          { name: '技术债的量化管理', type: '博客', level: '进阶', note: '把债务变成可排期的事项' },
        ] },
      { title: '第二阶段 · 规模与成本', goal: '能算清楚技术决策的账',
        items: [
          { name: '容量规划与成本模型', type: '课程', level: '进阶', note: '云账单结构与资源水位的关系' },
          { name: '团队规模与康威定律', type: '博客', level: '进阶', note: '组织架构会投影到系统边界' },
          { name: '演进式架构与可逆决策', type: '书', level: '进阶', note: '优先选择可回头的方案' },
        ] },
      { title: '第三阶段 · 复盘与沉淀', goal: '让经验变成组织资产',
        items: [
          { name: '故障复盘与改进追踪', type: '动手', level: '进阶', note: '改进项要有负责人和截止日期' },
          { name: '技术雷达维护', type: '博客', level: '进阶', note: '定期更新 Adopt/Trial/Assess/Hold' },
        ] },
    ],
  },

  // ── 能力路径 ──────────────────────────────────────────────
  {
    id: 'system-design', name: '系统设计', kind: '能力',
    description: '从需求约束推导出架构，而不是背模板。',
    stages: [
      { title: '1 · 明确约束', goal: '先问数据量、QPS、一致性、团队规模',
        items: [
          { name: '功能性需求 vs 非功能性需求', type: '课程', level: '入门', note: '大多数错误来自没问清约束' },
          { name: '量级估算速查表', type: '博客', level: '入门', note: 'QPS × 平均大小 × 副本数 = 存储量级' },
        ] },
      { title: '2 · 画出边界与数据流', goal: '先画数据流，再选组件',
        items: [
          { name: 'C4 模型与 Mermaid 绘图', type: '动手', level: '入门', note: '上下文 → 容器 → 组件', url: 'https://mermaid.js.org/' },
          { name: '参考架构模板', type: '动手', level: '进阶', note: '对照本站 6 套模板进行改造', url: '/architectures/' },
        ] },
      { title: '3 · 选组件并说明取舍', goal: '每个组件都要能回答"为什么不是另一个"',
        items: [
          { name: '场景选择器', type: '动手', level: '入门', note: '用本站场景选型练手', url: '/scenarios/' },
          { name: '高频对比题 18 组', type: '课程', level: '进阶', note: '看结构化的对比维度而非结论', url: '/compare/' },
        ] },
      { title: '4 · 压测与复盘', goal: '用数据验证设计假设',
        items: [
          { name: 'k6 性能回归', type: '动手', level: '进阶', note: '把性能指标写进 CI 阈值', url: 'https://k6.io/' },
          { name: '公开系统设计题解', type: '课程', level: '进阶', note: '对比自己的方案找盲区', url: 'https://github.com/donnemartin/system-design-primer' },
        ] },
    ],
  },
  {
    id: 'distributed-theory', name: '分布式理论', kind: '能力',
    description: '理解一致性与共识的代价，才能做对取舍。',
    stages: [
      { title: '1 · 基础模型', goal: '理解故障模型与一致性级别',
        items: [
          { name: 'CAP 定理与 PACELC', type: '课程', level: '入门', note: '别把 CAP 当成"三选二"的口号' },
          { name: 'BASE / 线性一致 / 最终一致', type: '博客', level: '入门', note: '用具体读写场景举例说明' },
          { name: 'DDIA 第 7–9 章', type: '书', level: '进阶', note: '事务、复制、共识', url: 'https://dataintensive.net/' },
        ] },
      { title: '2 · 共识算法', goal: '能说清 Raft 为什么比 Paxos 好懂',
        items: [
          { name: 'Raft 论文与可视化演示', type: '论文', level: '进阶', note: '先看动画再看论文', url: 'https://raft.github.io/' },
          { name: 'MIT 6.824 Raft Lab', type: '动手', level: '源码', note: '写完才算真懂', url: 'https://pdos.csail.mit.edu/6.824/labs.html' },
        ] },
      { title: '3 · 工程化议题', goal: '把理论映射到真实系统',
        items: [
          { name: '分布式事务：2PC / TCC / Saga', type: '博客', level: '进阶', note: '没有银弹，只有业务可接受的补偿' },
          { name: '幂等设计与去重', type: '动手', level: '进阶', note: '至少实现一次 requestId 幂等中间件' },
          { name: '时钟与事件顺序', type: '论文', level: '源码', note: 'Lamport 时钟、HLC、Spanner TrueTime' },
        ] },
    ],
  },
  {
    id: 'capacity-planning', name: '容量规划', kind: '能力',
    description: '回答"这台机器能扛多少"和"什么时候该扩容"。',
    stages: [
      { title: '1 · 估算', goal: '能在白板上算出量级',
        items: [
          { name: 'QPS / 峰值系数 / 读写比估算', type: '课程', level: '入门', note: '日活 × 人均请求数 ÷ 86400 × 峰值系数' },
          { name: '存储与带宽估算', type: '博客', level: '入门', note: '别忘了副本数与保留周期' },
        ] },
      { title: '2 · 压测', goal: '用真实数据验证估算',
        items: [
          { name: 'k6 / wrk 压测', type: '动手', level: '进阶', note: '记录 P99 而不是只看平均', url: 'https://k6.io/' },
          { name: '确定系统水位线', type: '博客', level: '进阶', note: 'CPU 60%、连接池 70% 这类扩容触发线' },
        ] },
      { title: '3 · 扩容策略', goal: '知道该加机器还是改架构',
        items: [
          { name: '垂直 vs 水平扩展边界', type: '博客', level: '进阶', note: '有状态组件的水平扩展成本最高' },
          { name: '限流与降级预案', type: '动手', level: '进阶', note: '扩容之前先能挡住异常流量' },
        ] },
    ],
  },
  {
    id: 'performance-tuning', name: '性能调优', kind: '能力',
    description: '先测量，再优化；不做没有数据的猜测。',
    stages: [
      { title: '1 · 建立基线', goal: '知道优化前的 P50/P99 与资源水位',
        items: [
          { name: 'RED / USE 方法', type: '课程', level: '入门', note: 'Rate / Errors / Duration；Utilization / Saturation / Errors' },
          { name: '压测基线记录模板', type: '动手', level: '入门', note: '环境、参数、结果必须一起存档' },
        ] },
      { title: '2 · 定位热点', goal: '用剖析工具找到真正的瓶颈',
        items: [
          { name: 'pprof 火焰图', type: '动手', level: '源码', note: 'Go 服务必备', url: 'https://go.dev/blog/pprof' },
          { name: 'Arthas trace / watch', type: '动手', level: '源码', note: 'Java 生产排障', url: 'https://arthas.aliyun.com/' },
          { name: '数据库 EXPLAIN 与慢查询', type: '动手', level: '进阶', note: '索引失效是最常见的性能问题' },
        ] },
      { title: '3 · 验证收益', goal: '证明改动真的有效',
        items: [
          { name: '性能回归进 CI', type: '动手', level: '进阶', note: '防止后续改动吃掉优化成果' },
          { name: '缓存与批量化策略', type: '博客', level: '进阶', note: '注意引入的一致性成本' },
        ] },
    ],
  },
  {
    id: 'high-availability', name: '高可用设计', kind: '能力',
    description: '接受故障必然发生，设计能优雅降级的系统。',
    stages: [
      { title: '1 · 消除单点', goal: '识别并消灭关键路径上的单点',
        items: [
          { name: '冗余与故障域划分', type: '课程', level: '入门', note: '副本在不同可用区才有意义' },
          { name: '健康检查与自动故障转移', type: '动手', level: '进阶', note: '警惕误判导致的雪崩式切换' },
        ] },
      { title: '2 · 控制爆炸半径', goal: '一个组件挂掉不能拖垮全站',
        items: [
          { name: '限流 / 熔断 / 降级', type: '动手', level: '进阶', note: '对照本站 Sentinel vs Resilience4j' },
          { name: '舱壁隔离与队列治理', type: '博客', level: '进阶', note: '资源池隔离是低成本高收益手段' },
        ] },
      { title: '3 · 验证', goal: '用演练而不是信心保证可用性',
        items: [
          { name: '混沌工程演练', type: '动手', level: '进阶', note: '控制爆炸半径，先预发后生产' },
          { name: '容灾切换演练与 RTO/RPO 验收', type: '动手', level: '进阶', note: '没演练过的容灾等于没有' },
        ] },
    ],
  },
];

/** 经典论文：每条配三句"解决什么 / 怎么做 / 影响了什么" */
export const papers: Paper[] = [
  { name: 'The Google File System', year: 2003, system: 'GFS',
    solved: '解决廉价机器集群上大文件存储的可靠性与吞吐问题。',
    approach: '单 Master 管元数据 + chunkserver 存数据，64MB 大块、追加写为主、副本容错。',
    legacy: '奠定了分布式文件系统的工程范式，直接启发 HDFS 与后来的对象存储设计。',
    url: 'https://research.google/pubs/the-google-file-system/' },
  { name: 'Bigtable: A Distributed Storage System for Structured Data', year: 2006, system: 'Bigtable',
    solved: '解决海量半结构化数据在数千台机器上的可扩展存储。',
    approach: '稀疏、分布式、多维排序 Map，用行键/列族/时间戳定位，底层依赖 GFS 与 Chubby。',
    legacy: '催生了整个 NoSQL 宽列数据库家族（HBase、Cassandra 等）。',
    url: 'https://research.google/pubs/bigtable-a-distributed-storage-system-for-structured-data/' },
  { name: 'Dynamo: Amazon’s Highly Available Key-value Store', year: 2007, system: 'Dynamo',
    solved: '解决 Amazon 购物车在高峰期"永远可写"的需求。',
    approach: '无主架构、一致性哈希、向量时钟与 Quorum 读写，用最终一致性换可用性。',
    legacy: 'AP 系统的经典范本，直接影响了 Cassandra、Riak 与 NoSQL 的运动方向。',
    url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf' },
  { name: 'The Chubby Lock Service', year: 2006, system: 'Chubby',
    solved: '解决松耦合分布式系统中的粗粒度锁与可靠配置存储。',
    approach: '基于 Paxos 的锁服务，提供文件系统式命名空间与会话租约。',
    legacy: '证明了"共识算法可以藏在易用的服务后面"，是 ZooKeeper、etcd 的思想源头。',
    url: 'https://research.google/pubs/the-chubby-lock-service-for-loosely-coupled-distributed-systems/' },
  { name: 'Spanner: Google’s Globally-Distributed Database', year: 2012, system: 'Spanner',
    solved: '解决跨地域数据的强一致事务与外部一致性读。',
    approach: 'TrueTime API + Paxos 副本组 + 两阶段提交，用时钟不确定性窗口保证外部一致性。',
    legacy: '重新定义了全球分布式数据库的上限，直接启发 CockroachDB、YugabyteDB 等 NewSQL。',
    url: 'https://research.google/pubs/spanner-googles-globally-distributed-database/' },
  { name: 'Dapper, a Large-Scale Distributed Systems Tracing Infrastructure', year: 2010, system: 'Dapper',
    solved: '解决大型分布式系统中跨服务调用难以定位延迟来源的问题。',
    approach: '低开销的注解式埋点、采样收集、Trace Tree 聚合与可视化。',
    legacy: '所有现代 APM 与 OpenTelemetry、Jaeger 的鼻祖。',
    url: 'https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/' },
  { name: 'Kafka: a Distributed Messaging System for Log Processing', year: 2011, system: 'Kafka',
    solved: '解决传统消息系统在高吞吐日志收集场景下的瓶颈。',
    approach: '把消息建模为可分区、可回放的提交日志，消费者自己维护 offset。',
    legacy: '确立了日志即数据流的架构范式，成为事件驱动与流处理的事实基础。',
    url: 'https://notes.stephenholiday.com/Kafka.pdf' },
  { name: 'In Search of an Understandable Consensus Algorithm (Raft)', year: 2014, system: 'Raft',
    solved: '解决 Paxos 难以理解、难以工程实现的问题。',
    approach: '强 Leader + 任期 + 日志复制 + 安全性约束，把共识问题拆解为可理解的子问题。',
    legacy: 'etcd、Consul、TiKV 等新一代分布式系统的共识基石。',
    url: 'https://raft.github.io/raft.pdf' },
];

export const paperById = Object.fromEntries(papers.map(p => [p.system, p]));
