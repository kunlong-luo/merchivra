# Merchivra · 当前事实与验收状态

**CURRENT · 2026-12-02 · Next-only A3 已完成；V291 R0 真实库认证及外部材料阻塞。** 这是当前快照，不是版本流水账。每次开工先核对实际 main HEAD 与 Actions；本页可能滞后于正在运行的 CI。任务顺序仅看 [current-plan.md](roadmap/current-plan.md)。

## 当前任务交接

- Task: V291
- State: BLOCKED
- Basis: V290 已 VERIFIED (synthetic)，精确候选 `f5c42fa4669cf8089363ddcb6c7d884c414d0aae`，完整 A3 7/7；仅属于该候选。后续本地配置与前端退役维护见下。
- 精确基线 [`d66e9942074184e15930fb86ae9dac73643b4652`](https://github.com/kunlong-luo/merchivra/commit/d66e9942074184e15930fb86ae9dac73643b4652) [快 CI #46005594115](https://github.com/kunlong-luo/merchivra/actions/runs/46005594115) SUCCESS：Next #140527812894、Compose #140527813341、Java #140527813459 成功；PG18 #140527815372、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。
- 完整 A3 精确候选 `efe94b5841b05dfa14de6fea0167a0bb3badebd2` [#46004710175](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175) SUCCESS（run_attempt=1，7/7）。本轮核查真实 job 原始日志：[Compose #140524895041](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524895041) 实际 PASS V144/V122（11 路由、真实 Spring Session/CSRF、退出失效）、V146（合成 CA 验证、双 Next 同一 Cookie 切换及返回、拒绝伪造 Host、Secure Session）；[PG18 #140524895440](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524895440) 实际 PG18.7、PASS V250/V254/V255–V269/V278/V280 对应非跳过 JUnit marker（成本、退款证据、并发及分类审核）；[Chromium #140524894832](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524894832) 实际 PASS V254/V285/V286/V289。此为隔离合成工程验收，不证明真实旧版本镜像回滚、目标 TLS、真实 Amazon 或银行认证。
- 真实本机：维护者提供 2026-11-27 20:47 (+08:00) 启动日志，Java25.0.4、Spring Boot 4.1.2、Hikari 连接 PG18.7、122 项 Flyway 校验成功、schema V125、8081 启动、初始 OWNER 创建成功；此为维护者日志证据，非当前 SHA 自动化验收。维护者本地验收回执（2026-11-27，执行人：维护者；精确本地 SHA、用例输入、逐项日志/截图未提供）：管理员登录/退出、左侧菜单滚动及视觉、商品与 SKU、供应商与采购、仓库及库存、订单与退款、FBA 货件、财务报表及利润页面、Redis 本机认证，9/9 报告通过，无报告缺陷。记录为维护者功能级验收，不声称逐操作覆盖、独立重算或当前 SHA 自动化验证；Redis 认证不等于本机启用 Redis Session/限流。
- 财务与上线：核对该基线 CostProfitReadinessService 第308–313行仍 false/false/false/null，application.yml 中 SPAPI/OAuth/写入默认 false，V143 gate 始终拒绝批准/部署，[#104](https://github.com/kunlong-luo/merchivra/issues/104) OPEN。E1–E5、DEC-06/07/08、G1 未证；78/100 不变，realizedNetProfit=null，OAuth OFF，NO-GO。
- 2026-11-28 维护者回执：本人私有应用，US/NA（ATVPDKIKX0DER）；LWA Client ID/Secret/Refresh Token 已备；Product Listing、Amazon Fulfillment、Finance and Accounting、Inventory and Order Tracking 报告已获批。未提交真实值、审批原件或 Seller ID；实际 Seller ID、独立环境、Redis 配额、受控出站批准及真实核验仍待确认。
- 2026-12-02 维护者确认：个人自用（self-hosted）、美国站单店铺、FBA+FBM、SKU 不超过100、日订单不超过100，长期保留两套独立数据库：`merchivra` 日常测试、`merchivra_us_r1` 真实只读联调。规模是维护者给出的规划范围，不是硬编码业务上限、实测 SLO 或生产许可。
- 维护者报告 `merchivra_us_r1` 已建且 psql 登录成功；后续本机 bootRun 失败（2026-11-28 14:45 +08:00 日志 SQLSTATE 28P01，用户 merchivra_us_r1），没有证据表明原 merchivra 认证失败。专用 Redis PONG/noeviction/SET NX PX/Lua TIME 报告通过；6381 宿主映射最新已确认，完整应用限流及密码轮换未证。无真实调用或数据迁移。
- 唯一下一动作：按 [INT-005](integrations/private-seller-import.md) 第2节 A 在现有 `merchivra_us_r1` 上诊断并修复 SQLSTATE 28P01（密码认证），确认该库及角色、跨库 CONNECT 隔离、新 OWNER 安全初始化、专用 Redis 已披露密码轮换、IDEA `Merchivra Init R1 Config` 创建缺失配置、填写项目内 `apps/server/config/private/r1.yml` 并用 `Merchivra Real (R1)` 安全启动；原 `merchivra` 保留日常测试，不清理、不搬数据、不重建。宿主6381映射已确认，应用限流未验；R0 BLOCKED、R1 NOT_RUN，未获受控审批不得实际出站。
- 维护者最新本机快照（用户回执，非代理直连）：Pop!_OS 24.04 LTS/x86_64，Intel Core i5-13500H/16逻辑CPU，31GiB内存（当时可用13GiB）、31GiB swap；根分区98G/已用73G/可用21G/79%。Temurin Java25.0.4（SDKMAN 25.0.4-tem）、Node24.20.0、pnpm12.23.0、Git2.56.1、Docker29.10.1、Compose5.8.1。spark-postgres PG18/PostGIS3.6 镜像、127.0.0.1:5432 healthy；spark-redis Redis8.10.1-alpine 127.0.0.1:6379 healthy；专用 merchivra-redis-us-r1 同镜像，127.0.0.1:6381→6379，运行中（非容器健康检查）。spark-iot 前后端 3000/8080 healthy。本轮将仓库 pnpm 从12.20.0升级到12.23.0，与宿主对齐；仅更新 lockfile 的 package manager 引导文档，业务依赖文档字节不变。
- 本地用户快照 main `afe0ca692c4594c0bd826d38ec1852797d6d1d00`，next-env.d.ts 修改、.serena/ 未跟踪；不清除、不覆盖。更新后的本地 SHA 待核。
- 精确基线 [`73041d6172134459a8677f12f7b1ec3ab7b6a91a`](https://github.com/kunlong-luo/merchivra/commit/73041d6172134459a8677f12f7b1ec3ab7b6a91a) [快 CI #46838308918](https://github.com/kunlong-luo/merchivra/actions/runs/46838308918) SUCCESS：Next #143312151879、Java #143312152453、Compose #143312152625；PG18 #143312154389、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 本轮仅更新双库决策与环境快照，新的文档提交 CI 待核。
- 精确基线 [`afe0ca692c4594c0bd826d38ec1852797d6d1d00`](https://github.com/kunlong-luo/merchivra/commit/afe0ca692c4594c0bd826d38ec1852797d6d1d00) [快 CI #46102271154](https://github.com/kunlong-luo/merchivra/actions/runs/46102271154) SUCCESS：Next #140847142211、Java #140847142517、Compose #140847142592；PG18 #140847143594、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 本轮更新长期范围与本机文档，未改代码/数据库/秘密/门禁。新提交 `docs: align self-hosted single-store scope and stable local database` 快 CI 待核。
- 精确基线 [`ffc599896a55f08a6461d8ac7543b32dd5118c5b`](https://github.com/kunlong-luo/merchivra/commit/ffc599896a55f08a6461d8ac7543b32dd5118c5b) [快 CI #46101466457](https://github.com/kunlong-luo/merchivra/actions/runs/46101466457) SUCCESS：Java #140844637319、Next #140844637491、Compose #140844637545 成功；PG18 #140844638203、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 本轮仅更新文档，未更改应用默认开关/权限或真实调用；新提交 `docs(v291): prepare US private seller R0 and R1` 快 CI 待核。
- 精确基线 [`7dd29280438be1d53d3788b400e5cfc4b523ec0c`](https://github.com/kunlong-luo/merchivra/commit/7dd29280438be1d53d3788b400e5cfc4b523ec0c) [快 CI #46005938792](https://github.com/kunlong-luo/merchivra/actions/runs/46005938792) SUCCESS：Next #140528987913、Java #140528988203、Compose #140528988268；PG18 #140528990185、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。完整 A3 仍对应 efe94b5841b05dfa14de6fea0167a0bb3badebd2，7/7。 实际源码核查发现真实 SP-API 强制 Redis 限流；私有导入已实现，Marketplace 核验支持私有模式，站点预设仅 US/DE/JP，Orders/Listing/FBA 与 Finances 需独立角色审核。新提交 `docs(v291): prepare private seller read-only integration` 仅更新文档，未开启真实授权、未调用 Amazon、无业务/迁移变更，新 SHA 快 CI 待核。

- 精确基线 [`3f8cf832f0d530a543125cc81c90d7f296feb7bc`](https://github.com/kunlong-luo/merchivra/commit/3f8cf832f0d530a543125cc81c90d7f296feb7bc) [快 CI #46839222098](https://github.com/kunlong-luo/merchivra/actions/runs/46839222098) SUCCESS：Compose #143315240803、Java #143315241252、Next #143315241313；PG18 #143315242994、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 维护者确认项目内配置：local 可选导入 config/private/local.yml，R1 必需 config/private/r1.yml，模板无秘密，Git/Docker 排除私有目录，新增 R1 IDEA 配置和 ConfigData 回归测试。新提交 `feat(config): keep native profiles and private overrides inside project` CI 待核；未改本机数据库或真实授权。

- 精确基线 [`da317d1c54d1fcea70b23f5c731ffcf1b4f4c179`](https://github.com/kunlong-luo/merchivra/commit/da317d1c54d1fcea70b23f5c731ffcf1b4f4c179) [快 CI #46840093536](https://github.com/kunlong-luo/merchivra/actions/runs/46840093536) SUCCESS：Java #143318201319、Compose #143318201478、Next #143318201652；PG18 #143318202818、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 项目内 Profile 配置测试随该 SHA Java 快 CI 通过。此次 pnpm pin 升级同时对齐前端检查脚本、引导锁及现行文档；引导锁使用 vercel/next.js 的同版本已生成记录并与 watergis/maplibre-gl-export 对照全部17项完整性哈希，不声称本机已重新生成或执行冻结安装。新提交快 CI 待核，不变更真实联调及财务门禁。

- 维护者业务需求回执（2026-12-02）：中国供应商、采购原币 CNY/USD、FBA 海运头程、FBM 美国第三方海外仓、USD/CNY 双币报表、库存计价方法尚未决定、Amazon Ads 正在使用、PingPong 收款、全部合法可获取历史订单、每30分钟自动增量同步、中英双语切换。既有个人自用、US单店、FBA+FBM、100 SKU/日100单以内及双库隔离不变。此为产品需求确认，不是财务政策、第三方接口授权、真实测试或生产批准。 源码抽样缺口审计见 [PRD](requirements/mvp.md)，需求与验收新增见 [FR](requirements/functional.md)；未实现业务功能、未改变授权和会计口径。
- 精确基线 [`ee3f2a5111fe96fd165e10933e1904bd5273ac2e`](https://github.com/kunlong-luo/merchivra/commit/ee3f2a5111fe96fd165e10933e1904bd5273ac2e) [快 CI #46840810163](https://github.com/kunlong-luo/merchivra/actions/runs/46840810163) FAILURE：Next #143320648762、Java #143320662560 SUCCESS；Compose #143320649224 在 V109 文档守卫失败（三处仍硬编码 pnpm12.20.0：packageManager/AGENTS/engineering），PG18 #143320651403 SKIPPED；[Pages #46840810266](https://github.com/kunlong-luo/merchivra/actions/runs/46840810266) SUCCESS。此次修正 scripts/check_docs_consistency_v109.py 的旧版本断言，不降低其他门禁；新 SHA CI 待核。

- 2026-12-02 维护者补充回执：美国3PL服务商暂未确定；Ads独立API授权 UNKNOWN；PingPong 数据获取方式 UNKNOWN（文件/API 均未确认）；库存计价候选 UNKNOWN；汇率政策候选 UNKNOWN；独立审核安排 UNKNOWN。六项均明确未决定，不等于拒绝、不适用、已获授权或0费用；原已确认经营目标不变。 已复核 PrivateSellerGrantService、SellerConnectionVerificationService、Orders/FinancesRoleReviewService、AdsReportService、BankPayoutManualReviewService、OrderCostEngine、ReceiptCostCompositionServiceV249 与 application-r1.yml；六项未决的依赖及关闭证据见[决策登记](governance/decision-register.md)。R0 不依赖这些决定，R1 未执行；不改真实门禁、不新增 V 任务或声称新业务实现。
- 精确基线 [`ad29fde97a3f2530d961467a6442bd4a361b0b35`](https://github.com/kunlong-luo/merchivra/commit/ad29fde97a3f2530d961467a6442bd4a361b0b35) [快 CI #46841621855](https://github.com/kunlong-luo/merchivra/actions/runs/46841621855) SUCCESS：Next #143323428713、Compose/文档守卫 #143323429137、Java #143323429155 成功；PG18 #143323431254、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。上一轮 pnpm12.23.0 文档守卫故障已修复；不继承此绿灯到新 SHA。 本轮仅更新决策、需求与联调边界，提交标题 `docs: record unresolved operating decisions and safe continuation` 新 SHA CI 待核。

- 精确基线 [`bd4b648c0342f0318fe576b0675672ea1d1cb190`](https://github.com/kunlong-luo/merchivra/commit/bd4b648c0342f0318fe576b0675672ea1d1cb190) [快 CI #46844613936](https://github.com/kunlong-luo/merchivra/actions/runs/46844613936) SUCCESS：Compose #143333592364、Next #143333592770、Java #143333592922；PG18 #143333596100、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 维护者要求免手工复制配置；新增独立 Gradle initR1Config/initLocalConfig、IDEA 初始化入口，按 POSIX 700/600 创建且不覆盖，不读取/打印秘密，不触发启动；快 CI 增加合成创建、独立性与重跑保护检查。新提交 `feat(local): initialize private profiles from IDEA` CI 待核；实际 R0 认证仍阻塞，未修改本机或真实授权。

## V291 本地配置与前端维护

- 已完成旧认证 Vite 退役、Next 唯一认证入口、左侧滚动条视觉修复，以及维护者本机9/9功能回执与 Next-only 完整 A3。详细配置维护、历史失败、修复、早期 CI 与回执原文见 [精确历史快照](https://github.com/kunlong-luo/merchivra/blob/d66e9942074184e15930fb86ae9dac73643b4652/docs/current-status.md)，不重复运行。
- 本轮新增的是独立原始 A3 日志核验并消除权威文档中旧的 IN_PROGRESS/6/7 矛盾记录，没有新材料或报告缺陷，无业务代码改动。E1–E5 仍未证，唯一下一动作见 [现行回执](roadmap/current-plan.md)。没有新的真实材料/缺陷时停止重复 CI、评分与文档提交；本轮新文档 SHA 快 CI 尚待核验（提交标题 `docs(v291): reconcile completed A3 evidence and stop duplicate handoffs`）。

## 最近已关闭任务：V290 · VERIFIED (synthetic)

- V290 候选精确 SHA [`f5c42fa4669cf8089363ddcb6c7d884c414d0aae`](https://github.com/kunlong-luo/merchivra/commit/f5c42fa4669cf8089363ddcb6c7d884c414d0aae)，run_attempt=1；[快 CI #45812139153](https://github.com/kunlong-luo/merchivra/actions/runs/45812139153) SUCCESS，Java25/Gradle、Next/Vite/Orval/TypeScript/Vitest、Compose 与 cadence/文档守卫成功；PG18 job、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。[完整 A3 #45812139166](https://github.com/kunlong-luo/merchivra/actions/runs/45812139166) SUCCESS 7/7：基线 #139882418732、Compose/mock-chain #139882455787、Chromium #139882456008、Next/React #139882456066、Compose 静态 #139882456115、Java/JaCoCo #139882456169、实际 PG18/Flyway #139882456626 均成功；仅失败诊断步骤跳过，无失败 job。
- 原始日志：基线 MILESTONE=V290-A3-release-candidate；[HTTP/Compose job](https://github.com/kunlong-luo/merchivra/actions/runs/45812139166/job/139882455787) PASS V144（11 routes、真实 Spring Session/CSRF、匿名隔离、退出失效）、V122、V146；[Chromium job](https://github.com/kunlong-luo/merchivra/actions/runs/45812139166/job/139882456008) PASS V286 committed route, persistent session root, history back/forward, no retained category selection or replay；PASS V289 finance reconciliation and full category browser journey, including unique history re-entry。[PG18 job](https://github.com/kunlong-luo/merchivra/actions/runs/45812139166/job/139882456626) PostgreSQL 18.7、PASS V144、实际 PITR/Alertmanager、非跳过 PG18 JUnit marker；[Next job](https://github.com/kunlong-luo/merchivra/actions/runs/45812139166/job/139882456066) PASS unknown-route 404。精确源码 scripts/smoke_next_session_csrf_v101.py 确认 no-store、11 路由 SSR 无私密数据、独立匿名客户端、非法路由404及退出后401断言。全部为隔离合成证据。
- 候选相对于领取时 Basis `7a2471e1fe4d2982d4a3e45bfaa9f10ee5cdb1f3` 仅改变 milestone 默认标签/可选项/日志及三个权威文档；没有业务实现、测试逻辑或触发范围变更。无需重复修复 V289。RC 工程范围已验收，不是生产批准；评分仍 78/100，真实利润 10/25。
- [候选提交时待验证事实（不可变快照）](https://github.com/kunlong-luo/merchivra/blob/f5c42fa4669cf8089363ddcb6c7d884c414d0aae/docs/current-status.md)。

## 最近已关闭任务：V289 · VERIFIED (synthetic)

V289 精确代码 [`6583c63e57cfc0c7279e2f64dd1989719d23696b`](https://github.com/kunlong-luo/merchivra/commit/6583c63e57cfc0c7279e2f64dd1989719d23696b)；以下均为 run_attempt=1：

- [快 CI #45809305462](https://github.com/kunlong-luo/merchivra/actions/runs/45809305462) SUCCESS：Java25/Gradle、Compose（含文档与 cadence 守卫）、Orval、TypeScript、Vitest 97 个测试文件（含 [AST 专项 job #139872701718](https://github.com/kunlong-luo/merchivra/actions/runs/45809305462/job/139872701718) 1 项）、Next/Vite 构建通过；PG18 job、JaCoCo、完整 Next HTTP smoke 跳过。
- [独立 Chromium #45809305581](https://github.com/kunlong-luo/merchivra/actions/runs/45809305581) SUCCESS：[job #139872673779](https://github.com/kunlong-luo/merchivra/actions/runs/45809305581/job/139872673779) Vite 与 Next 实际 Chromium 合成场景通过；原始日志确认 `PASS V286 committed route, persistent session root, history back/forward, no retained category selection or replay` 与 `PASS V289 finance reconciliation and full category browser journey, including unique history re-entry`。不再重复 V289 修复。
- [Pages #45809305362](https://github.com/kunlong-luo/merchivra/actions/runs/45809305362) SUCCESS：只读静态构建、无 live OAuth 检查与公开演示部署成功，不等于生产 ERP。
- 实际差异仅 AST `?raw` 导入、浏览器断言/marker 与任务文档；无依赖、运行时权限、金额/租户契约变更。V289 无新增失败；后续 V290 精确候选已完整 A3 验收。原 V286/V287 失败和修复前交接见 [V289 旧事实快照](https://github.com/kunlong-luo/merchivra/blob/6583c63e57cfc0c7279e2f64dd1989719d23696b/docs/current-status.md)。

## 核心项目状态

| 项目 | 当前可独立证实的状态 |
| --- | --- |
| 技术栈 | main 直接开发；Java 25 / Spring Boot 4.1.2 / Gradle / PostgreSQL 18 / Flyway；React 19 / Next.js 16.4.5 / Node 24 / pnpm 12.23.0；Vite 仅虚构 Pages 与测试工具链；认证 ERP 仅 Next |
| 独立成熟度 | [78/100（V290 已验收复评）](governance/project-scorecard-v231-2026-11-24.md)；真实利润10/25，非生产就绪比例 |
| 历史完整 A3 | V280 r2 `07fccfb4be98cdaee4d46f592c804dd8c5826d75` [#45742981332](https://github.com/kunlong-luo/merchivra/actions/runs/45742981332) 7/7；含实际 PG18 101行全量类型发现及双人审核 |
| 独立 Redis | V281 `cb9bb88eea150384fa87a121c60e2a11d4bf42cf` [#45743425032](https://github.com/kunlong-luo/merchivra/actions/runs/45743425032) SUCCESS：Redis8、真实登录/CSRF、重启身份、断连拒绝、GCRA |
| 最新主线发布候选 | V290 精确候选完整 A3 7/7；Next-only 基线快 CI 成功，新的完整 A3 7/7 SUCCESS，已核实原始日志；本机9/9维护者报告通过；新文档 SHA 快 CI 另核 |
| 财务及授权 | `realizedNetProfit=null`、`bankReconciled=false`、`externallyVerified=false`；Seller/Ads OAuth OFF；真实 E1–E5/DEC/G1 未证 |
| 生产 | pre-alpha；[#104](https://github.com/kunlong-luo/merchivra/issues/104) NO-GO；目标 G2/G3 TLS/KMS/备份恢复/告警及正式签署缺失 |

## 已实际实现与能够使用的范围

- **核心经营链路**：租户、Seller 账户/Marketplace、Catalog/Listing 与内部 SKU、采购/供应商、FBA 货件/在途和库存批次、退款和异常工作台；本地读写经 Spring Boot Session/CSRF/Owner 与 PostgreSQL 18 事务及关键数量约束保护。真实 Seller/Ads OAuth 仍须由维护者在合法环境中本地授权。
- **财务事实与报告**：V64 仅限已知范围贡献、版本化捕获与读时独立重算；V162/V183/V188 按整期显示成本覆盖缺失与原币只读敏感度，而非伪造实际净利润。费用的非零原币/单据身份、V91 本地元数据审计、V94/V102 结算行关联与跨源防重、采购批次/发货与退货 COGS 门禁均为内部证据链，不代表真实平台已签发账单。
- **V226–V228C**：正式 Next 财务页允许 Owner 粘贴 1–20 条原币费用 TSV，Orval/Zod 预览/整批事务暂存、原 UUID 幂等回放、错误整批回滚、Reviewer 不可自审；所有来源保持 `MANUAL_UNVERIFIED`。详情 [V228](finance/v228-manual-cost-orval-batch-ux.md)。
- **V229**：`GET /cost-sources/{sourceId}/audit-integrity` 在单一 REPEATABLE_READ 中重新核对 V91 审计：初始 1 条完整、缺失 0 条/重复 2 条阻断；并核对后续独立 reviewer 的一条决策记录。详见 [V229](finance/v229-source-review-audit-integrity-and-external-proof-hold.md)。
- **V230B**：从 V228 暂存或重放来源点击“查看缺口”；单个 RR 快照复用 V229 和 V182/V165/V94/V102 的审计/结算/重复候选，按八类来源列出哪些**真正独立第三方原始文件、签发主体、原币收费与成本守恒**尚未证明。Next/Orval/Zod 一律拒绝伪造的 `VERIFIED`、跨 Marketplace、错误原币、非 null 真实利润等响应；报告没有外部真实过账行为。详见 [V230](finance/v230-external-source-proof-dossier-and-owner-workflow.md)。
- **V231 已验收（代码 SHA `9ff02147de17`、完整 A3 7/7）**：新增浏览器本地 SHA-256 按字节重算，最多读取 8 MiB 用户合法持有的文件，与 V91 **用户自述**摘要比较；不上传/保存文件或文件名，MATCH 仅称 `LOCAL_BYTES_MATCH_USER_CLAIM_ONLY`，不变更 V91/V182 审计、外部真实性或 `realizedNetProfit`。另外删去重复 `Agent.md` 和过时 V120 草稿，重建根中英文 README 目录用途、文档索引与自动目录守卫。详见 [V231 交付与清理](finance/v231-local-byte-claim-check-and-repository-pruning.md)。

- **后续已实现**：V249–V269 本地批次/退款成本候选、证据与双人复核（无实际回转），见 [退款成本契约](finance/v212-refund-original-sale-lot-quantity-envelope.md)；V270 本地报告/银行样本只读比较，见 [V60/V270](finance/manual-bank-payout-v60.md)；V271–V280 结算来源分组、末级分类、不可变映射、独立审核 HTTP、Next 工作台与全量类型发现，见 [结算契约](finance/v198-settlement-source-claim-integrity.md)。V285/V286 单根布局与路由调整、V287 key 修复及 V289 类型修复已通过快 CI 与独立 Chromium；完整 A3 已由 V290 精确候选通过。

## 生产阻塞与本地运行

- 真实第三方原件、签发主体、全部费用、采购/运输/关税及退货 COGS、银行归属、整期利润复算和 DEC/G1 未证；目标 G2/G3 未签。详见 [生产准入](operations/v143-production-release-preflight.md) 与 [现行 E1–E5](roadmap/current-plan.md)。
- 本地仅用受控合成环境，Next 3000、Spring 8080、PG18；见 [开发指南](development.md)。禁止上传凭据/真实财务原件，禁止对生产库运行合成破坏性脚本。

## 历史证据索引

- [V287 之前完整状态原文（不可变 Git 快照）](https://github.com/kunlong-luo/merchivra/blob/ca11f7a93d2b0b7bcff7bb5447e5b45436b51ba5/docs/current-status.md)：保留 V194/V195（#45016097852）、所有后续成功、失败、跳过及原始链接。不是现行计划。
- [领域证据导航](README.md) · [历史计划](roadmap.md) · [Git 提交历史](https://github.com/kunlong-luo/merchivra/commits/main/) · [文档控制](governance/document-control.md)。
