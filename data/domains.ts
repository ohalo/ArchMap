import type { Domain } from './types';

/**
 * 一级分类按「数据流经的架构层次」组织，而不是按语言或前后端。
 * 每个二级分类是一类「问题域」，附一段选型指南 —— 这是本站的核心内容资产。
 */
export const domains: Domain[] = [
  {
    id: 'traffic',
    name: '接入与流量',
    icon: 'Network',
    description: '请求进入系统的第一公里：域名解析、边缘加速、四七层负载、网关与边界防护。',
    subgroups: [
      {
        name: 'DNS 与流量调度',
        guide: 'DNS 不是"配个解析"就完事。需要就近接入和故障时切流，选支持 Anycast 与健康检查的 Cloudflare / Route 53；自建内网服务发现用 CoreDNS 接 etcd。注意 TTL 直接决定故障切换速度，把 TTL 设成 3600 却指望秒级容灾是自欺欺人。多活场景还要考虑 GS LB 的会话保持与权重灰度。',
        tools: ['cloudflare-dns', 'route53', 'coredns'],
      },
      {
        name: 'CDN 与边缘',
        guide: '静态资源、大文件下载、直播分发是 CDN 的主场。以国内为主且要备案域名，用国内厂商；全球业务用 Cloudflare / Fastly。动态内容回源收益有限，别为"用了 CDN"而硬套。边缘计算（Worker / Edge Function）适合做鉴权前置、A/B 分流和图片裁切，但冷启动与运行时限制要先压测。',
        tools: ['cloudflare-cdn', 'fastly', 'cloudfront'],
      },
      {
        name: '负载均衡',
        guide: '四层要吞吐用 LVS / DPVS，七层要路由和改写用 Nginx / HAProxy / Envoy。中小规模 Nginx 足够，别上 F5 式的复杂配置。Envoy 的价值在于 xDS 动态配置和可观测性，是服务网格数据面的默认选择。UDP / gRPC 场景要确认长连接和 keepalive 支持，很多"性能问题"其实是连接复用没打开。',
        tools: ['nginx', 'haproxy', 'envoy', 'lvs'],
      },
      {
        name: 'API 网关',
        guide: '网关承担鉴权、限流、路由、协议转换和可观测性入口。Kong 生态成熟、插件多；APISIX 在动态路由和中文社区上更顺手，性能也更好；Traefik 与 Kubernetes 集成最轻。如果只是内部服务间调用，gRPC + 服务网格可能比再加一层网关更简单。网关一旦成为单点，务必做多副本和无状态化。',
        tools: ['kong', 'apisix', 'traefik', 'spring-cloud-gateway'],
      },
      {
        name: 'WAF 与边界防护',
        guide: 'WAF 拦不住逻辑漏洞，但可以挡住 OWASP Top 10 里的自动化扫描。云厂商 WAF 开箱即用、规则更新快；自建用 ModSecurity + OWASP CRS，代价是误报调优的人力。CC 防护要看频率限制的维度是否覆盖 URI + IP + Cookie。别把 WAF 当性能无损组件，规则全开时延迟会明显上升。',
        tools: ['cloudflare-waf', 'modsecurity', 'naxsi'],
      },
    ],
  },
  {
    id: 'compute',
    name: '计算与框架',
    icon: 'Cpu',
    description: '业务逻辑的承载层：Web 框架、RPC、应用服务器与 Serverless 运行时。',
    subgroups: [
      {
        name: 'Web 应用框架',
        guide: '框架选择的第一问是团队熟悉度，第二问是生态里的中间件是否齐全。Spring Boot 在复杂企业系统里仍是默认解；FastAPI / NestJS 在中小服务上迭代更快；Go 的 Gin 适合高并发低延迟接口。别为了"性能"从 Java 迁到 Go，却丢掉了事务与 ORM 的积累。看长期维护成本，而不是 benchmark 的 QPS。',
        tools: ['spring-boot', 'fastapi', 'gin', 'nestjs', 'django'],
      },
      {
        name: 'RPC 与通信',
        guide: '内部服务通信优先 gRPC（HTTP/2 + Protobuf，跨语言契约清晰）；同语言同生态可用 Dubbo 获得更细的服务治理。Thrift 在跨语言 + 强 schema 的老系统里仍有位置。选 RPC 一定要配套代码生成与版本兼容规范，否则接口演进会变成灾难。网关对外用 REST/JSON，内部用 RPC 是目前主流分层。',
        tools: ['grpc', 'dubbo', 'thrift', 'graphql'],
      },
      {
        name: '应用服务器与运行时',
        guide: 'Java 系看 JDK 发行版与 GC 调优能力：Temurin / GraalVM 各有场景，虚拟线程改变了线程模型的选择。Node.js 适合 I/O 密集与前后端同语言团队；Go / Rust 适合资源敏感型服务。Serverless 适合流量波动大、冷启动可接受的场景，长连接与低延迟要求高的服务别硬塞进 FaaS。',
        tools: ['temurin', 'graalvm', 'nodejs', 'openfaas'],
      },
    ],
  },
  {
    id: 'database',
    name: '数据库',
    icon: 'Database',
    description: '数据的持久化主场：从 OLTP 到 NewSQL、从 OLAP 到向量与嵌入式。',
    subgroups: [
      {
        name: 'OLTP 关系型',
        guide: '默认选 PostgreSQL：功能完整、扩展性强、许可友好。MySQL 在生态、运维经验和云托管成熟度上仍有优势，尤其是分库分表方案丰富。事务强度高、需要复杂查询就 PostgreSQL；读多写少、以互联网业务为主且团队熟 MySQL 就 MySQL。别在关系库里做全文检索和向量检索的重活，交给专用系统。',
        tools: ['postgresql', 'mysql', 'mariadb', 'sqlite'],
      },
      {
        name: '分布式 NewSQL',
        guide: '当单机写不下、分库分表又让你疲于应付跨片事务时，才考虑 NewSQL。TiDB 兼容 MySQL 协议、HTAP 能力突出；CockroachDB 用类 Spanner 的架构做全球一致性；OceanBase 在金融级强一致和大促场景有大量实践。代价是运维复杂度和资源占用显著上升——10 人以下团队、日活百万以内，先把单机库用到极致。',
        tools: ['tidb', 'cockroachdb', 'oceanbase', 'yugabytedb'],
      },
      {
        name: 'OLAP 分析型',
        guide: '需要扫亿级行做未知模式的即席聚合，ClickHouse 单表查询速度极快；要求高并发点查 + 实时写入 + 多表 Join，Doris / StarRocks 更平衡。Druid 擅长时间序列上的亚秒级聚合查询。共同前提是把分析流量从 OLTP 剥离。别用 OLAP 做需要强一致事务的写入，它们不是为这事儿设计的。',
        tools: ['clickhouse', 'apache-doris', 'starrocks', 'druid'],
      },
      {
        name: '文档与 KV',
        guide: ' schema 变化频繁、数据结构嵌套深，MongoDB 的文档模型开发体验好；需要极简的高性能 KV 与丰富数据结构，Redis 是默认解（但它是内存优先，别当主库用）。DynamoDB 在 AWS 生态里免运维、扩展性极强，代价是查询模式必须提前设计好。这类数据库通常牺牲了多表事务来换灵活性。',
        tools: ['mongodb', 'dynamodb', 'etcd'],
      },
      {
        name: '宽列与时序',
        guide: '写多读少、数据量 PB 级、按主键和列族查询，Cassandra / HBase 能线性扩展。监控指标、IoT 上报这类时间戳主导的负载用 InfluxDB / TDengine / QuestDB，压缩比和时间窗口查询是核心差异。时序库普遍不擅长更新历史点和跨实体 Join，把".bean 维度表"留在关系库里。',
        tools: ['cassandra', 'hbase', 'influxdb', 'tdengine', 'questdb'],
      },
      {
        name: '图数据库',
        guide: '当查询的主语是"关系"而不是"记录"——比如推荐、风控图谱、依赖分析——图库比多表 JOIN 快几个数量级。Neo4j 开发体验最好但社区版有规模限制；NebulaGraph 面向千亿边的大规模分布式场景；ArangoDB 兼顾文档与图，适合混合模型。别因为"数据有点关联"就上图库，关系型在 90% 的场景里更省心。',
        tools: ['neo4j', 'nebula-graph', 'arangodb'],
      },
      {
        name: '向量数据库',
        guide: 'RAG / 语义检索的标配。已有 PostgreSQL 且向量规模在千万以内，pgvector 最省事；独立部署、追求大规模 ANN 与过滤能力，Milvus / Qdrant / Weaviate 更合适。关键考量是：索引类型（HNSW vs IVF）、是否支持元数据过滤、以及重建索引的代价。别忽略 embedding 模型本身的选型——它比向量库更决定召回质量。',
        tools: ['milvus', 'qdrant', 'weaviate', 'pgvector'],
      },
      {
        name: '嵌入式与本地分析',
        guide: 'SQLite 是"自带服务器"的进程内关系库，适合桌面应用、边缘设备和小型服务；DuckDB 是分析型 SQLite，直接查 Parquet/CSV，数据科学和本地 ETL 神器；RocksDB 是嵌入式 KV 引擎，常被用作存储底层而非业务直连。注意嵌入式库没有网络层，多进程并发写是常见坑。',
        tools: ['sqlite', 'duckdb', 'rocksdb', 'h2'],
      },
    ],
  },
  {
    id: 'storage',
    name: '存储',
    icon: 'HardDrive',
    description: '非结构化数据与块设备：对象存储、文件系统、备份与容灾。',
    subgroups: [
      {
        name: '对象存储',
        guide: '图片、视频、备份文件、数据湖底层的默认选择。MinIO 兼容 S3 API、可自建；Ceph RGW 在大规模统一存储上有优势；公有云选 S3 / OSS / COS 省运维。关键是先按 S3 语义设计应用，你就能在自建和云之间自由迁移。注意对象存储不是文件系统：没有真正的目录、不支持随机写、列表操作有性能上限。',
        tools: ['minio', 'ceph', 'amazon-s3'],
      },
      {
        name: '分布式文件系统',
        guide: '需要 POSIX 语义、共享挂载和多客户端并发写时用 CephFS / JuiceFS / HDFS。JuiceFS 把元数据放数据库、数据放对象存储，兼顾性能与弹性；HDFS 仍是大数据生态的事实标准。这些系统对延迟敏感，别放在跨地域链路上。日志和临时文件通常不需要分布式文件系统，本地盘 + 定期清理更划算。',
        tools: ['cephfs', 'juicefs', 'hdfs'],
      },
      {
        name: '备份与容灾',
        guide: '备份的黄金法则：3-2-1（三份、两种介质、一份异地）。Restic / Borg 做去重加密备份，配合对象存储做异地副本。Velero 负责 Kubernetes 集群资源与 PV 快照。真正决定成败的是"恢复演练"——没验证过的备份等于没有备份。RPO/RTO 要先定清楚，再选快照频率与同步方式。',
        tools: ['restic', 'borg', 'velero'],
      },
    ],
  },
  {
    id: 'cache',
    name: '缓存',
    icon: 'Zap',
    description: '用空间换时间的艺术：分布式缓存、本地缓存、多级缓存与缓存一致性。',
    subgroups: [
      {
        name: '分布式缓存',
        guide: 'Redis 是默认解——数据结构丰富、生态成熟、云托管选择多。Valkey 是 Redis 改 BSD 许可后的社区分叉，商用友好的替代方案。KeyDB 主打多线程。选择前先确认许可与托管商支持。缓存容量按热点数据估算而非全量数据，给 30% 余量应对突增。大 key 和热 key 是生产事故的两大来源，上线前就要有监控。',
        tools: ['redis', 'valkey', 'keydb', 'memcached'],
      },
      {
        name: '本地缓存',
        guide: '进程内缓存没有网络开销，适合高频只读的小数据。Caffeine（Java）命中率和并发表现优于 Guava Cache；BigCache / Ristretto 面向 Go 的高吞吐场景。本地缓存的代价是"每个实例一份"——数据变更时要广播失效或用极短 TTL。它不能替代分布式缓存，只能挡在前面减少远程调用。',
        tools: ['caffeine', 'bigcache', 'ristretto'],
      },
      {
        name: '多级缓存与模式',
        guide: '典型链路：浏览器/CDN → 网关 → 本地缓存 → Redis → DB。越靠前命中，收益越大，但一致性越难保证。缓存三兄弟必须防：穿透（空值缓存 / 布隆过滤器）、击穿（单飞 / 逻辑过期）、雪崩（TTL 加随机抖动）。先明确业务能接受多久的脏读，再决定用 Cache-Aside 还是 Write-Through。',
        tools: ['caffeine', 'redis', 'hazelcast'],
      },
    ],
  },
  {
    id: 'stream',
    name: '消息与流',
    icon: 'Radio',
    description: '解耦与异步的主干：消息队列、流处理、事件总线与变更捕获。',
    subgroups: [
      {
        name: '消息队列',
        guide: 'Kafka 是日志型事实标准，吞吐高、生态强，适合事件流与大数据管道；RocketMQ 在低延迟、事务消息和国内金融场景有优势；RabbitMQ 路由灵活、运维轻，适合传统业务解耦。Pulsar 存算分离、多租户强，但复杂度也最高。先明确"队列"还是"流"：要严格顺序和回放选流，只要异步解耦别上重型流平台。',
        tools: ['kafka', 'pulsar', 'rocketmq', 'rabbitmq', 'nats'],
      },
      {
        name: '流处理',
        guide: 'Flink 在状态管理、事件时间语义和 Exactly-Once 上最完整，是有状态计算的默认解；Spark Streaming 适合已有 Spark 批处理的团队，微批模型更简单；Kafka Streams 是轻量库，不需要独立集群。评估时重点看状态后端和迟到数据策略，而不是只看延迟数字。流处理 80% 的复杂度在状态与回溯。',
        tools: ['flink', 'spark-streaming', 'kafka-streams'],
      },
      {
        name: '事件总线与 CDC',
        guide: 'Debezium 捕获数据库 binlog，把变更变成事件流，是数据同步与缓存失效的基础设施。事件总线适合跨服务编排，但事件契约治理比技术本身更难——先定命名规范和版本策略。慎用"事件驱动"解决所有耦合问题，同步调用该用还得用。CDC 对数据库 binlog 格式和 DDL 变更敏感，要有变更审批流程。',
        tools: ['debezium', 'canal', 'kafka-connect'],
      },
    ],
  },
  {
    id: 'governance',
    name: '协调与治理',
    icon: 'GitBranch',
    description: '让多个服务协同工作：注册发现、配置中心、服务网格与弹性治理。',
    subgroups: [
      {
        name: '注册发现与配置中心',
        guide: 'Kubernetes 里 Service + DNS 已解决大部分服务发现问题，别急着加注册中心。需要独立治理时：Nacos 兼具注册与配置、中文生态好；Consul 服务发现与健康检查成熟；etcd 是底层 KV，ZooKeeper 在新项目里已不推荐。配置中心要支持灰度发布与回滚，否则改配置比发版还危险。',
        tools: ['nacos', 'consul', 'etcd', 'zookeeper'],
      },
      {
        name: '服务网格',
        guide: 'Istio 功能最全但运维成本最高，适合多语言、大规模微服务；Linkerd 轻量、默认安全，资源占用小；Envoy 单独用则是可编程的数据面。网格的价值在流量治理和可观测性，不是"看起来先进"。服务数量少于 20 个时，用 SDK + 网关通常更划算。Sidecar 带来的延迟与资源开销要实测。',
        tools: ['istio', 'linkerd', 'envoy'],
      },
      {
        name: '熔断限流与弹性',
        guide: 'Sentinel 在 Java 生态里规则配置和控制台体验好；Resilience4j 轻量、函数式；Hystrix 已停止维护，新项目别用。限流算法选择：固定窗口简单但边界有突刺，滑动窗口更平滑，令牌桶允许一定突发。熔断要基于错误率而非单次超时，并配置半开探测恢复。这些策略必须配合压测验证。',
        tools: ['sentinel', 'resilience4j', 'hystrix'],
      },
    ],
  },
  {
    id: 'observability',
    name: '可观测性',
    icon: 'Activity',
    description: '知道系统正在发生什么：指标、日志、链路追踪、告警与混沌工程。',
    subgroups: [
      {
        name: 'Metrics 与可视化',
        guide: 'Prometheus 是云原生指标事实标准，Pull 模型 + PromQL 表达力强；VictoriaMetrics / Thanos 解决长期存储与全局查询；Grafana 是看板统一入口。指标命名规范（如 RED / USE 方法）比工具本身更影响排障效率。别把所有维度都做成 label，高基数标签会让时间序列爆炸。',
        tools: ['prometheus', 'grafana', 'victoriametrics', 'thanos'],
      },
      {
        name: 'Logging',
        guide: 'ELK 功能全但资源消耗大；Loki 只索引标签、成本低，与 Grafana 联动顺滑；ClickHouse 适合超大日志量的低成本存储与聚合查询。日志治理的核心是结构化（JSON）和采样策略：全量采集 debug 日志是在烧钱。要能按 traceId 把日志和链路串起来，否则排查跨服务问题依然靠猜。',
        tools: ['elasticsearch', 'loki', 'fluentbit', 'clickhouse'],
      },
      {
        name: 'Tracing 与 APM',
        guide: 'OpenTelemetry 已成事实标准，先定 SDK 与 Collector 架构，后端可替换。Jaeger / Tempo 适合自建开源方案；SkyWalking 对 Java 应用无侵入接入友好；Datadog 是成熟 SaaS 但成本高。追踪的关键是采样策略：全量采样在高峰时是巨大开销，按错误和慢请求提高采样率更实际。',
        tools: ['opentelemetry', 'jaeger', 'skywalking', 'tempo'],
      },
      {
        name: '告警与混沌工程',
        guide: 'Alertmanager 负责去重、分组和路由，但规则设计是人的问题：按症状（错误率、延迟）告警，别按原因（CPU 高）告警。PagerDuty / 钉钉 / 飞书做通知通道分级。混沌工程用 ChaosBlade / Litmus 主动注入故障，验证容错是否真的生效。先在预发做，别一上来就在生产炸。',
        tools: ['alertmanager', 'pagerduty', 'chaosblade', 'litmus'],
      },
    ],
  },
  {
    id: 'cloud',
    name: '云原生与基建',
    icon: 'Boxes',
    description: '交付与运行的基础设施：容器、编排、IaC、镜像与 CI/CD。',
    subgroups: [
      {
        name: '容器与编排',
        guide: 'Docker 仍是构建与本地运行的主流；Kubernetes 是编排事实标准，但不要为了"云原生"把简单单体塞进 K8s。小规模可用 Docker Compose 或 Nomad。镜像要小（多阶段构建、distroless）、非 root 运行、只读根文件系统。K8s 的复杂度主要在资源管理、网络插件和存储编排上，先评估团队是否有精力维护。',
        tools: ['docker', 'kubernetes', 'podman', 'nomad'],
      },
      {
        name: 'IaC 与配置管理',
        guide: 'Terraform 是跨云 IaC 事实标准，State 文件务必远端存储并加锁；Pulumi 用编程语言写基础设施，适合工程化能力强的团队。Ansible 适合配置管理与一次性编排。避免"部分手工、部分 IaC"的混合状态——它会让状态漂移无法追踪。先在非生产环境把模块和命名规范立起来。',
        tools: ['terraform', 'pulumi', 'ansible'],
      },
      {
        name: '镜像仓库与 CI/CD',
        guide: 'Harbor 自建镜像仓库支持漏洞扫描与复制策略；GitHub Actions 适合开源与轻量项目；GitLab CI 内置完整 DevOps 链路；Argo CD 做 GitOps 持续交付，声明式、可审计。流水线要把测试、安全扫描和制品签名串起来，而不是只做"编译完就部署"。部署策略（蓝绿/金丝雀）要和回滚能力一起设计。',
        tools: ['harbor', 'github-actions', 'gitlab-ci', 'argocd', 'jenkins'],
      },
    ],
  },
  {
    id: 'data-ai',
    name: '数据与 AI',
    icon: 'BrainCircuit',
    description: '从数据湖仓到 LLM 推理：分析工程与 AI 应用的基础设施。',
    subgroups: [
      {
        name: '数据湖仓与格式',
        guide: '湖仓的核心是把开放表格式（Iceberg / Delta Lake / Hudi）放在对象存储上，同时获得 ACID 与 schema 演进。Iceberg 在引擎中立性和分区演进上口碑好；Delta 与 Spark/Databricks 绑定紧；Hudi 擅长增量更新。列式格式选 Parquet，搭配压缩（ZSTD）。别把湖仓当实时数据库用，分钟级延迟是它的舒适区。',
        tools: ['iceberg', 'delta-lake', 'hudi', 'parquet'],
      },
      {
        name: '调度与编排',
        guide: 'Airflow 是数据编排事实标准，DAG 表达清晰、生态广；DolphinScheduler 在中文环境和可视化调度上更友好；Prefect / Dagster 用 Python 原生定义，开发体验好。选型看任务规模、是否需要补数据回溯、以及团队是否愿意写 Python。调度器本身的高可用往往被忽略——它挂了，整条数据链就停了。',
        tools: ['airflow', 'dolphinscheduler', 'dagster'],
      },
      {
        name: 'LLM 推理与服务化',
        guide: 'vLLM 用 PagedAttention 提升吞吐，是高并发在线推理的首选；Ollama 让本地跑模型变得简单，适合原型与离线场景；LMDeploy 在国产模型和量化上支持好。关键指标是 TTFT（首 token 延迟）与吞吐的权衡，以及显存占用。别忽略量化对效果的影响，业务场景要先做质量评估再决定精度。',
        tools: ['vllm', 'ollama', 'lmdeploy', 'llama-cpp'],
      },
    ],
  },
  {
    id: 'security',
    name: '安全',
    icon: 'Shield',
    description: '身份、密钥、供应链与审计：把安全做成工程能力而非流程负担。',
    subgroups: [
      {
        name: '认证与授权',
        guide: 'OIDC + OAuth2 已是现代认证的事实标准，别自己造 session 轮子。Keycloak 开源、功能全，但运维不轻；Auth0 / Clerk 省事但有成本；CAS / Ory 适合特定生态。授权模型先定 RBAC 还是 ABAC，再选工具。JWT 的无状态带来便利也带来吊销难题，短过期 + refresh token 是常见折中。',
        tools: ['keycloak', 'auth0', 'ory', 'cas'],
      },
      {
        name: '密钥与机密管理',
        guide: '密钥绝不能进 Git。Vault 是功能最全的开源方案（动态密钥、租约、审计）；云厂商 KMS / Secrets Manager 省运维；SOPS + Git 适合小规模基础设施密钥加密。先明确密钥轮换流程再选工具——能自动轮换的方案才真正降低风险。开发环境的"临时明文"往往是最大泄露源。',
        tools: ['vault', 'sops', 'aws-kms'],
      },
      {
        name: '供应链安全与扫描',
        guide: 'Trivy 覆盖镜像、依赖和 IaC 扫描，快且易集成；Snyk / Dependabot 做依赖漏洞与自动 PR；Cosign 做制品签名与验证。SBOM 正成为企业采购的硬性要求，提前生成 CycloneDX/SPDX 清单。扫描结果要有基线和处理时限，否则告警疲劳会让所有人都视而不见。',
        tools: ['trivy', 'snyk', 'cosign', 'dependabot'],
      },
    ],
  },
  {
    id: 'productivity',
    name: '效能工具',
    icon: 'Wrench',
    description: '架构师的日常装备：IDE、CLI、调试、压测、绘图与在线工具。',
    subgroups: [
      {
        name: 'IDE 与编辑器',
        guide: 'IDE 选择本质是生态选择：IntelliJ 系在 Java/Kotlin 上无可替代，VS Code 靠插件覆盖几乎所有语言，Neovim 适合极致键盘流。远程开发（SSH / Dev Container）能统一环境，值得投入。别在工具配置上无限打磨——它不产生业务价值，够用即可。',
        tools: ['vscode', 'intellij-idea', 'neovim'],
      },
      {
        name: '调试与压测',
        guide: 'wrk / k6 做 HTTP 压测，k6 脚本化更强；Arthas 在线诊断 Java 问题不用重启；pprof 是 Go 性能剖析标配。压测前先明确基线环境与指标（P99、错误率、资源水位），否则数字没有可比性。生产压测必须做流量隔离和熔断预案。',
        tools: ['k6', 'wrk', 'arthas', 'pprof'],
      },
      {
        name: '绘图与文档',
        guide: '架构图推荐 Mermaid（版本可控、可评审）或 Excalidraw（快速表达）；Draw.io 适合正式交付物。文档用 Markdown 存 Git，让架构决策跟代码一起演进。图要标注规模与边界，否则看的人不知道它适用于什么场景。',
        tools: ['mermaid', 'excalidraw', 'drawio', 'mkdocs'],
      },
    ],
  },
];

export const domainById = Object.fromEntries(domains.map(d => [d.id, d]));
