# Merchivra · 现行 Agent 与开发守则

> **CURRENT · 2026-11-24 / DOC-196。唯一生效的 Agent 指令入口。** 实际进度看 [当前事实](docs/current-status.md)，下一步只看 [现行 P0](docs/roadmap/current-plan.md)，工程实践见 [ENG-001](docs/governance/engineering-standards.md)。Vxxx 专项文档是历史证据，不是第二套开发指令。

## 工程基线

- Java 25 / Spring Boot 4.1.2 / Gradle Wrapper / PostgreSQL 18 / Flyway。只追加前向迁移，禁止改删已应用迁移；不使用 Maven。
- React 19 / Next.js 16.4.5 App Router / TypeScript 6 / Node 24 / pnpm 12.23.0。唯一 JS 锁文件为 `apps/web/pnpm-lock.yaml`。Next 是唯一认证 ERP 前端；Vite 只供公开虚构 Pages 构建（及 Vitest 工具链），不再有旧 ERP 回退入口。默认 tsconfig.json 为 Next，tsconfig.base.json 共享严格编译选项，tsconfig.pages.json 独立保留 Pages/Vitest 与全部原 src 类型检查；next-env.d.ts 只自动生成，禁止重新引入全局 vite/client 声明或关闭类型检查。
- 复用 Session/CSRF/Owner/tenant/Marketplace、Springdoc/OpenAPI + Orval、Zod、TanStack、Base UI。Redis 按已批准运行边界使用，不另造事实库、鉴权、通用客户端。
- 普通变更直接提交 `main`，不新建例行分支/PR；写入前校验 HEAD，禁止 force push。代码、测试、文档须保持一致。

## 维护者长期范围（2026-12-02）

- 2026-12-02 维护者确认：个人自用（self-hosted）、美国站单店铺、FBA+FBM、SKU 不超过100、日订单不超过100，本机只使用现有 `merchivra` 数据库（2026-12-03 更新；真实接入前须审计/备份）。规模是维护者给出的规划范围，不是硬编码业务上限、实测 SLO 或生产许可。 采用现有单体 Spring Boot + Next.js + PostgreSQL、Redis 仅按需（正式 SP-API 限流必需），优先真实业务闭环、易用性与低维护成本。不新增 SaaS 计费、跨客户运营平台、微服务、Kubernetes、消息队列、分库分表或其他未证必要的基础设施；保留现有 tenant/Owner/CSRF/站点隔离、审计、会计及双人独立复核门禁，不因自用缩减安全边界。FBA 与 FBM 分开验证履约、费用、库存归属及退款/退货 COGS；不得以 FBA 口径覆盖 FBM 物流及本地出库成本。
- 2026-12-03 维护者最新决定：本机仅使用现有 `merchivra` PostgreSQL 库及同名低权限角色（5432），唯一日常本机 Profile 为 dev（local/r1 已退役），不再要求 `merchivra_us_r1`。统一使用现有库密码 `DB_PASSWORD`（dev 未设置时为空），旧 R1_DB_PASSWORD 不再读取，旧 r1 私有 YAML 不再选择；人工核对后仅迁移必要秘密至 dev 私有配置，不删原文件。已有库/角色/数据不删除、不迁移、不合并。真实接入前须先只读审计现有库及凭证、验证安全备份和无合成污染；实际数据进入后禁止在持久库跑合成/破坏性测试，CI/测试使用 disposable 库。未核验保持真实开关 OFF、R0 BLOCKED、R1 NOT_RUN。 具体见 [开发指南](docs/development.md) 与 [INT-005](docs/integrations/private-seller-import.md)。IDEA 原生8081/3001，Compose/CI 8080/3000 不变。

- 维护者业务需求回执（2026-12-02）：中国供应商、采购原币 CNY/USD、FBA 海运头程、FBM 美国第三方海外仓、USD/CNY 双币报表、库存计价方法尚未决定、Amazon Ads 正在使用、PingPong 收款、全部合法可获取历史订单、每30分钟自动增量同步、中英双语切换。既有个人自用、US单店、FBA+FBM、100 SKU/日100单以内及单库本机方案（2026-12-03 更新）。此为产品需求确认，不是财务政策、第三方接口授权、真实测试或生产批准。 权威需求及缺口见 [PRD](docs/requirements/mvp.md)、[FR](docs/requirements/functional.md)、[财务口径](docs/product/finance-rulebook.md) 和 [现行计划](docs/roadmap/current-plan.md)。禁止未签署自行选择库存计价/汇率/分摊、默认取得全部历史或以30分钟分页轮询冒充周期增量同步。

- 维护者确认共享 PostgreSQL 实例、每项目独立数据库（本机 Merchivra 只用现有一库，合成测试另用 disposable 库）、同名低权限角色与独立强密码；root 仅管理员使用，应用不使用 root，不共享真实密码；角色无 superuser/createdb/createrole/replication/bypassrls 或额外角色成员关系，按实际使用者核对 CONNECT/PUBLIC 授权。不得将历史双库检查当作当前单库或整个集群安全证明，不改变其他项目 ACL。 只读检查入口见[部署指南](docs/deployment/local-spark-db.md)。

- 2026-12-03 维护者纠正：本机只有一个 spark-redis（127.0.0.1:6379），不新增 Redis 容器；dev 默认 Redis DB0（需确认索引未被其他项目使用，可用 REDIS_DATABASE 覆盖），共用现有密码（REDIS_PASSWORD）。PostgreSQL 仅使用现有 merchivra 库/角色/密码。Redis 逻辑库不等于安全隔离，仅允许无真实材料、无出站 R0 检查，Session/限流默认 OFF，不清空或修改共享服务。真实 R1 仍须原有独立安全凭据、隔离、noeviction、实际应用限流与受控出站批准；共享实例是否满足真实门禁须独立审查，未批准不得开启。此前披露密码视为已暴露，暂不轮换不等于通过安全验收。 具体关闭条件见 [INT-005](docs/integrations/private-seller-import.md) 第2节。

- 2026-12-03 维护者批准 dev/test/prod：dev 为本机默认（8081/3001，现有 merchivra PostgreSQL 5432、Redis6379）；test 隔离合成测试必须显式 TEST_DB_URL（否则127.0.0.1:1/merchivra_test），TEST_REDIS_HOST/PORT 默认不可用端口1；prod 为正式运行候选（8080/3000，私有凭据、Secure Cookie、非 Demo、AV 必需、写入关闭）。内置合成 Compose test、共享 spark-db Compose dev（8080）、生产覆盖 prod。V222 用 test+显式开关及原精确 CI 身份核验。Profile 不新增服务、不代表生产许可；真实授权默认 OFF，R0/R1 为业务验收阶段。 不提交真实密码。2026-12-03 维护者确认：dev 的 DB_PASSWORD、REDIS_PASSWORD、BOOTSTRAP_USERNAME/PASSWORD 默认空，REDIS_DATABASE 默认0；取消 LOCAL_ 兼容变量，不修改服务认证或提交真实密码。已有密码仍须显式注入。test 保留隔离地址及合成默认值，prod 保留无默认密码及安全门禁。

- 2026-12-03 维护者要求按官方配置建议整理，先后端 CFG-04、再前端 CFG-03；先完成当前 Profile 验收。公共 YAML 不放公开测试密码或默认管理员，不默认连接业务数据库；保留短名输入、现有 dev 端口与业务安全门禁。官方选项按实际适用性采纳，禁止盲目升级或重构，详见现行计划。Gradle 依赖仓库集中在 settings.gradle，默认 Maven Central；地区镜像仅 -PuseAliyunMirror=true 显式启用，CI/Docker 不自动切换。prod 在普通 Bean 初始化前核验实际 DB 非空密码及启用 Redis 时的非空密码（不使用 URL 覆盖），不得混用 dev/test；现有扫描器组使用 Spring Boot 类型安全绑定/校验，不批量重构授权逻辑。前后端使用标准 Dockerfile，BuildKit 下载缓存不进入 runtime；非 root，Java 私有 Actuator 200、Next 共用同源身份及私有 Actuator UP 健康脚本，Compose 初始依赖 service_healthy。Compose 保持 MERCHIVRA_* 输入契约，Spring 使用短名；模板全覆盖、显式标注模式差异，shared dev 不映射固定关闭的开关，one-shot import 不进入普通 Compose；实际 Compose JSON 与 ConfigData 双层测试，不输出秘密。

- 2026-12-03 维护者最新明确要求：公开 application-dev.yml 的四项本机开发默认值采用维护者指定配置（覆盖先前 dev 空默认值决定）。仅限 dev，仍支持短名环境覆盖；这些公开值不属于安全凭据，真实接入前必须改用独立私有凭据并完成安全审查。bootstrap 仅空库生效，不覆盖已有账号；test/prod、真实授权及上线门禁不变。本决定不授权公开其他秘密。

## 产品设计优先（2026-12-04 维护者决定）

- 正式目标支持多租户、多用户、多店铺/站点及细粒度权限；前述个人US单店是首个试点，不是架构上限。保留模块化单体、单应用数据库和不新增SaaS计费；实例管理员无默认业务权限，同一授权匹配动作与资源范围；原有独立复核与真实门禁不降级。
- 2026-12-04 维护者已明确签收产品范围及统一设计系统、高保真原型准入，见 [DEC-PD-02](docs/governance/decision-register.md)。按[现行计划](docs/roadmap/current-plan.md)先完成PRODUCT-DESIGN-01签收文档的精确CI，再领取UI-PROTOTYPE-01；[FR](docs/requirements/functional.md)、[页面总纲](docs/design/navigation-and-page-states.md)、[架构](docs/architecture/overview.md)、[IAM](docs/architecture/tenant-bootstrap.md)为输入。仅批准设计原型，不批准真实业务或正式Next重构；维护者另行原型签收后才实施。优先P0、后P1、P2会计总账暂不实施；不重复无目的设计轮次或新增平行规格。未签财务、安全及外部门禁不变，未验收任务保留。

## 不可突破的财务及安全规则

1. 项目 pre-alpha；真实 Seller/Ads OAuth、实际出站/写入和银行核证关闭。生产 [#104](https://github.com/kunlong-luo/merchivra/issues/104) **NO-GO**；真实材料只能在合法本地/受控环境取得。不得提交原件、凭据、密钥、银行和客户隐私。
2. UNKNOWN ≠ 0；金额用 BigDecimal/NUMERIC、保留原币，跨币折算须正式批准。原始报告/行/批次身份不可覆盖；更正追加并保留来源、归属和复核记录。内部 Maker/Checker、用户 SHA 或本地签名不等于独立外部签发。
3. V64/V188 仅已知贡献/敏感度，V194 捕获指纹不认证来源。原销售批次数量、实际采购/头程/关税、真实退货处置和 COGS 回转必须可独立验证；缺失则保持 NULL。退款收入不得重复扣除；V91/V92/V112 单来源归属、V94/V95/V102/V165 重复行门禁不可绕过。库存签名不自动证明物理实收。
4. 保持 V113 事务有序租户 epoch、V114/V115 无变化更新边界；证据读取的 ABA、跨站点、数量守恒、审计缺失/重复、超限或漂移必须失败封闭。历史未捕获证据不得事后补造。合成性能或 HTTP 强制交错不等于生产 SLO。
5. 原始 Reports 在途 scope 必须比较 Seller/tenant/Marketplace/区域/刷新凭证/角色及已实现的授权版本，原请求不能改归新授权；复用租约及数据库权限检查，不记录秘密，不将报告 staging 当作过账或真实认证。V208/V209 的内部签名、PKIX/CRL 只能按实际证明边界使用。
6. G1/DEC-06/07/08 正式签署、真实费用、资金归属及退款 COGS 完成前，`realizedNetProfit=null`。禁止用合成测试或展示页解锁财务状态。独立生产 G2/G3 签署另行验收。

## 执行与验收

- 先核对当前代码/迁移/API/测试与 [当前事实](docs/current-status.md)，只实现真正缺口，复用已有链路。
- 每次明确输入、原币、租户、未知/冲突、兼容性和正反例。财务、权限、库存、数据库和跨进程变更按 [CI/A3 分层规范](docs/testing/ci-policy.md) 验收；仅 disposable PG18 可执行破坏性合成脚本。
- 每次记录精确 SHA、实际通过/失败/跳过的任务，不能继承旧 SHA 的绿灯。评分只引用 [当前评分记录](docs/governance/project-scorecard-v231-2026-11-24.md) 的最新复评，不在本规则硬编码当前分数；不因版本数、重复 UI、内部自述或文档数量自动加分。V232/E1 及后续真实关卡以当前计划为准。
- 更新权威入口，不重复创建规则文件：事实进 current-status、计划进 current-plan、规范进 ENG-001，历史版本与精确 CI 进专项证据。具体删留遵循 [文档控制](docs/governance/document-control.md)，目录作用见[根 README](README.zh-CN.md)。禁止重建旧 `Agent.md`。
- Compose/CI 为 Next 3000 + Spring 8080 + PG18；本机无显式 Profile 默认 dev，8081/3001；单独前端启动不会启动后端。401 未登录、403 权限不足、5xx/连接异常服务未准备；不得禁用鉴权或暴露 Actuator。UI 需验证移动/桌面、键盘、加载/空/错误/权限状态，见 [DESIGN.md](DESIGN.md) 与 [开发指南](docs/development.md)。

## 单任务会话（强制）

- 新会话先读本文件、[当前任务](docs/roadmap/current-plan.md)、[当前事实](docs/current-status.md)，核对 main HEAD 与该代码 SHA 的 Actions，禁止依赖旧聊天或直接递增 V 编号。
- 优先续办未 VERIFIED 的当前任务；同一会话只处理一个任务。按目标、范围、验收和依赖执行，未经维护者批准不越界。提交前核对 HEAD，不 force push。
- 会话退出前更新任务状态及交接：准确代码 SHA/可定位提交、变更边界、CI 成败及跳过、阻塞、唯一下一动作；没有完成验收写 IMPLEMENTED_PENDING_VERIFICATION 或 FAILED/BLOCKED，不称 VERIFIED。只在 VERIFIED 后领取下一编号。CI 可跨会话完成；新会话必须复核，不重做已经证明的工作。
- 历史验收只在领域文档、精确 Git 快照及 Actions 保留，入口不复制流水账。详细状态定义和关闭规则见 [GOV-001](docs/governance/document-control.md)。

## 查阅顺序

[文档导航](docs/README.md) → [当前事实](docs/current-status.md) → [现行计划](docs/roadmap/current-plan.md) → [工程规范](docs/governance/engineering-standards.md) → [文档控制](docs/governance/document-control.md)。详细版本历史可查领域文档及 [V232 清理前 AGENTS 原文](https://github.com/kunlong-luo/merchivra/blob/96e6d97509930c88c85e31f013eb7bd483d90ce9/AGENTS.md)；历史 Proposed 不等于 Accepted。
