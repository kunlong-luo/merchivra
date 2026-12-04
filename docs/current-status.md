# Merchivra · 当前事实与验收状态

**CURRENT · 2026-12-02 · Next-only A3 已完成；V291 R0 真实库认证及外部材料阻塞。** 这是当前快照，不是版本流水账。每次开工先核对实际 main HEAD 与 Actions；本页可能滞后于正在运行的 CI。任务顺序仅看 [current-plan.md](roadmap/current-plan.md)。

## 配置维护交接

- REPO-HYGIENE-01 IMPLEMENTED_PENDING_VERIFICATION：维护者要求全仓整理及忽略规则，基线 `68cb965834b7a89f1f997bf5b32d4664f68909c6` [CI #47254724825](https://github.com/kunlong-luo/merchivra/actions/runs/47254724825) SUCCESS；全Git树1500跟踪路径、docs285、无常见跟踪垃圾/相同blob重复；本轮整理Git/Docker忽略、README目录与只读CI守卫，未删移已跟踪文件，语义引用及本机未跟踪内容未全审，见[GOV-001](governance/document-control.md)。精确提交以本次唯一标题 `chore: govern tracked files and local repository hygiene` 定位，新CI待核。下一动作：核新精确CI、守卫及差异，再恢复PRODUCT-DESIGN-01采购物流设计；候选重复独立审查。76/100、R0 BLOCKED/R1 NOT_RUN/#104 NO-GO不变。

- PRODUCT-DESIGN-01 IMPLEMENTED_PENDING_VERIFICATION（仅文档）：第二十三轮最终 `93ec897d34f31ba920ca24d97b294b47dabeb69b` [CI #47249947858](https://github.com/kunlong-luo/merchivra/actions/runs/47249947858) SUCCESS（中间提交CI CANCELLED）。第二十四轮[页面合同](design/navigation-and-page-states.md) `10208cafaea2fbb55ba303716126dd56c74b4619`：20/71既有页面详细候选（商品5/订单2/库存8/利润5），20唯一PD24验收组，静态核实际DTO、筛选及代表性逐动作API/权限，纠正FBA ZERO非筛选枚举、物理FIFO非会计计价、预警settings.configure、报表UTC边界。逐字段SQL/子组件/专项证据写入/真实浏览器和运行验收未完成，51页待深化；第二十四轮最终 `68cb965834b7a89f1f997bf5b32d4664f68909c6` [CI #47254724825](https://github.com/kunlong-luo/merchivra/actions/runs/47254724825) SUCCESS。唯一下一动作：核精确CI后继续采购及物流页面详细合同。设计复评76/100不变，R0 BLOCKED/R1 NOT_RUN/#104 NO-GO。
- UI-QUALITY-01 IMPLEMENTED_PENDING_VERIFICATION（暂缓）：[前序快照](https://github.com/kunlong-luo/merchivra/blob/d4ac0323cef7620b82dad543602a95a6b95ed017/docs/current-status.md)；精确代码 bb59da1104e839d52db9cb76f39daf68df72d27e [Chromium #47212496705](https://github.com/kunlong-luo/merchivra/actions/runs/47212496705) SUCCESS，[快CI #47212497269](https://github.com/kunlong-luo/merchivra/actions/runs/47212497269) CANCELLED，本机未签收；SEC-PASSWORD-01与财务主任务原状态。
- SEC-PASSWORD-01 自动化验收已通过，完整证据见[前序精确快照](https://github.com/kunlong-luo/merchivra/blob/1a8460ca62c2f907dffe547338f7d0cff235a837/docs/current-status.md)。维护者已实际报告 CLI 识别 dev/现有库/管理员及登录成功；拒绝测试得到 mismatch/invalid，未取得完整备份、改密/恢复成功、旧会话、审计回执，仍 IMPLEMENTED_PENDING_VERIFICATION。dev 默认值调整 `1a8460ca62c2f907dffe547338f7d0cff235a837` [快 CI #47092444313](https://github.com/kunlong-luo/merchivra/actions/runs/47092444313) SUCCESS、完整 PG18 SKIPPED，不继承旧 SHA 的完整验收。CFG-06 未领取。
- 基线 [771fb18a](https://github.com/kunlong-luo/merchivra/commit/771fb18a31895050131b4799fcf5c59e91c646e6) [快 CI #47078854013](https://github.com/kunlong-luo/merchivra/actions/runs/47078854013) FAILURE：Java/Next PASS，PG18 SKIPPED，Compose 文档守卫超24000字节；原始日志已核。压缩历史流水账，原文见[精确快照](https://github.com/kunlong-luo/merchivra/blob/771fb18a31895050131b4799fcf5c59e91c646e6/docs/current-status.md)，不降低守卫。78/100，NO-GO 不变。

- CFG-01/02/Profile/04/03 VERIFIED (synthetic)，精确前期证据见[现行计划](roadmap/current-plan.md)。CFG-05 VERIFIED (synthetic)：精确修复 SHA `669927661a19be5a5bffc589ee8edba91e9bcbf0`，[快 CI #47066295852](https://github.com/kunlong-luo/merchivra/actions/runs/47066295852) SUCCESS（完整 PG18/HTTP 在快 CI SKIPPED），[Redis #47066295800](https://github.com/kunlong-luo/merchivra/actions/runs/47066295800) SUCCESS，[完整 A3 #47066295816](https://github.com/kunlong-luo/merchivra/actions/runs/47066295816) SUCCESS（均 attempt=1）；首轮失败见[历史快照](https://github.com/kunlong-luo/merchivra/blob/669927661a19be5a5bffc589ee8edba91e9bcbf0/docs/current-status.md)。 LOG-01 基础日志修复精确 SHA `63f9663433206814027aad947f3d461a50104a97` [快 CI #47074391710](https://github.com/kunlong-luo/merchivra/actions/runs/47074391710) SUCCESS（完整 PG18/HTTP SKIPPED）、[Redis #47074391737](https://github.com/kunlong-luo/merchivra/actions/runs/47074391737) SUCCESS；首轮 YAML OFF 失败见[历史快照](https://github.com/kunlong-luo/merchivra/blob/63f9663433206814027aad947f3d461a50104a97/docs/current-status.md)。维护者反馈 IDEA 颜色丢失，原自定义 console 未保留 %clr。LOG-01 颜色修复 VERIFIED (synthetic)：精确 SHA `8780f8ef841804fe157c34276d25f9039ec5aed0`，[快 CI #47075339110](https://github.com/kunlong-luo/merchivra/actions/runs/47075339110) SUCCESS（Java/Next/Compose PASS，完整 PG18/HTTP、JaCoCo SKIPPED），[Redis #47075338986](https://github.com/kunlong-luo/merchivra/actions/runs/47075338986) SUCCESS（当前镜像、隔离 PG18/Redis、认证/CSRF、重启、故障拒绝）。公共 ANSI ALWAYS 与 %clr 恢复，test/prod NEVER、文件纯文本、标准环境变量可覆盖；不改日志级别/文件滚动/秘密/业务。三 Profile console encoder 测试随快 CI 通过，本机 IDEA 未实测。维护者批准新增 SEC-PASSWORD-01，SEC-PASSWORD-01 已领取，VERIFIED 后再领取 CFG-06。V291/R0 BLOCKED，78/100，NO-GO。
- CFG-01 已 VERIFIED (synthetic)，精确 SHA `380f44d97d4aa9e7535a54dff9e0acc7f6cd6d7f`，完整证据见 [现行计划](roadmap/current-plan.md)。

## 当前任务交接

- Task: V291
- State: BLOCKED
- Basis: V290 已 VERIFIED (synthetic)，精确候选 `f5c42fa4669cf8089363ddcb6c7d884c414d0aae`，完整 A3 7/7；仅属于该候选。后续本地配置与前端退役维护见下。
- 完整 A3 精确候选 `efe94b5841b05dfa14de6fea0167a0bb3badebd2` [#46004710175](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175) SUCCESS（run_attempt=1，7/7）。本轮核查真实 job 原始日志：[Compose #140524895041](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524895041) 实际 PASS V144/V122（11 路由、真实 Spring Session/CSRF、退出失效）、V146（合成 CA 验证、双 Next 同一 Cookie 切换及返回、拒绝伪造 Host、Secure Session）；[PG18 #140524895440](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524895440) 实际 PG18.7、PASS V250/V254/V255–V269/V278/V280 对应非跳过 JUnit marker（成本、退款证据、并发及分类审核）；[Chromium #140524894832](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524894832) 实际 PASS V254/V285/V286/V289。此为隔离合成工程验收，不证明真实旧版本镜像回滚、目标 TLS、真实 Amazon 或银行认证。
- 真实本机：维护者提供 2026-11-27 20:47 (+08:00) 启动日志，Java25.0.4、Spring Boot 4.1.2、Hikari 连接 PG18.7、122 项 Flyway 校验成功、schema V125、8081 启动、初始 OWNER 创建成功；此为维护者日志证据，非当前 SHA 自动化验收。维护者本地验收回执（2026-11-27，执行人：维护者；精确本地 SHA、用例输入、逐项日志/截图未提供）：管理员登录/退出、左侧菜单滚动及视觉、商品与 SKU、供应商与采购、仓库及库存、订单与退款、FBA 货件、财务报表及利润页面、Redis 本机认证，9/9 报告通过，无报告缺陷。记录为维护者功能级验收，不声称逐操作覆盖、独立重算或当前 SHA 自动化验证；Redis 认证不等于本机启用 Redis Session/限流。
- 财务与上线：核对该基线 CostProfitReadinessService 第308–313行仍 false/false/false/null，application.yml 中 SPAPI/OAuth/写入默认 false，V143 gate 始终拒绝批准/部署，[#104](https://github.com/kunlong-luo/merchivra/issues/104) OPEN。E1–E5、DEC-06/07/08、G1 未证；78/100 不变，realizedNetProfit=null，OAuth OFF，NO-GO。
- 2026-11-28 维护者回执：本人私有应用，US/NA（ATVPDKIKX0DER）；LWA Client ID/Secret/Refresh Token 已备；Product Listing、Amazon Fulfillment、Finance and Accounting、Inventory and Order Tracking 报告已获批。未提交真实值、审批原件或 Seller ID；实际 Seller ID、独立环境、Redis 配额、受控出站批准及真实核验仍待确认。
- 2026-12-02 维护者确认：个人自用（self-hosted）、美国站单店铺、FBA+FBM、SKU 不超过100、日订单不超过100，本机只使用现有 `merchivra` 数据库（2026-12-03 更新；真实接入前须审计/备份）。规模是维护者给出的规划范围，不是硬编码业务上限、实测 SLO 或生产许可。
- 2026-12-03 维护者批准 dev/test/prod：dev 为本机默认（8081/3001，现有 merchivra PostgreSQL 5432、Redis6379）；test 隔离合成测试必须显式 TEST_DB_URL（否则127.0.0.1:1/merchivra_test），TEST_REDIS_HOST/PORT 默认不可用端口1；prod 为正式运行候选（8080/3000，私有凭据、Secure Cookie、非 Demo、AV 必需、写入关闭）。内置合成 Compose test、共享 spark-db Compose dev（8080）、生产覆盖 prod。V222 用 test+显式开关及原精确 CI 身份核验。Profile 不新增服务、不代表生产许可；真实授权默认 OFF，R0/R1 为业务验收阶段。2026-12-03 维护者确认：dev 的 DB_PASSWORD、REDIS_PASSWORD、BOOTSTRAP_USERNAME/PASSWORD 默认空，REDIS_DATABASE 默认0；取消 LOCAL_ 兼容变量，不修改服务认证或提交真实密码。已有密码仍须显式注入。test 保留隔离地址及合成默认值，prod 保留无默认密码及安全门禁。 真实接入前审计/备份、确认无合成污染；不删除/迁移库、角色或私有文件。
- 唯一下一动作：按 INT-005 第2节使用现有 merchivra 库及6379 Redis 做无真实数据/出站 R0 启动检查；先审计/备份既存数据，核验宿主 JDBC、Flyway、Redis health、安全 OWNER 登录。真实材料/出站须另获批准并证明无合成污染；R0 BLOCKED、R1 NOT_RUN。
- 本机资源/工具/端口详细快照以[开发指南](development.md)为准，pnpm12.23.0 已统一；单库、低权限账号和私有密码规范见[部署指南](deployment/local-spark-db.md)。
- 本地用户快照 main `afe0ca692c4594c0bd826d38ec1852797d6d1d00`，next-env.d.ts 修改、.serena/ 未跟踪；不清除、不覆盖。更新后的本地 SHA 待核。



- 维护者业务需求回执（2026-12-02）：中国供应商、采购原币 CNY/USD、FBA 海运头程、FBM 美国第三方海外仓、USD/CNY 双币报表、库存计价方法尚未决定、Amazon Ads 正在使用、PingPong 收款、全部合法可获取历史订单、每30分钟自动增量同步、中英双语切换。既有个人自用、US单店、FBA+FBM、100 SKU/日100单以内及单库本机方案（2026-12-03 更新）。此为产品需求确认，不是财务政策、第三方接口授权、真实测试或生产批准。 源码抽样缺口审计见 [PRD](requirements/mvp.md)，需求与验收新增见 [FR](requirements/functional.md)；未实现业务功能、未改变授权和会计口径。

- 2026-12-02 维护者补充回执：美国3PL服务商暂未确定；Ads独立API授权 UNKNOWN；PingPong 数据获取方式 UNKNOWN（文件/API 均未确认）；库存计价候选 UNKNOWN；汇率政策候选 UNKNOWN；独立审核安排 UNKNOWN。六项均明确未决定，不等于拒绝、不适用、已获授权或0费用；原已确认经营目标不变。 已复核 PrivateSellerGrantService、SellerConnectionVerificationService、Orders/FinancesRoleReviewService、AdsReportService、BankPayoutManualReviewService、OrderCostEngine、ReceiptCostCompositionServiceV249 与 application-r1.yml；六项未决的依赖及关闭证据见[决策登记](governance/decision-register.md)。R0 不依赖这些决定，R1 未执行；不改真实门禁、不新增 V 任务或声称新业务实现。


- 历史配置修复与旧 CI 记录见[迁移前事实快照](https://github.com/kunlong-luo/merchivra/blob/ef28c3fd9301c52c2e9e40a4e2e18a3aa4525907/docs/current-status.md)。

- 历史双库权限/容器认证回执保留在[上轮快照](https://github.com/kunlong-luo/merchivra/blob/25d7c8742f892b555aba36fd283e0f2dd6cd60fd/docs/current-status.md)，不证明当前单库 R0。


- 2026-12-03 维护者纠正：本机只有一个 spark-redis（127.0.0.1:6379），不新增 Redis 容器；dev 默认 Redis DB0（需确认索引未被其他项目使用，可用 REDIS_DATABASE 覆盖），共用现有密码（REDIS_PASSWORD）。PostgreSQL 仅使用现有 merchivra 库/角色/密码。Redis 逻辑库不等于安全隔离，仅允许无真实材料、无出站 R0 检查，Session/限流默认 OFF，不清空或修改共享服务。真实 R1 仍须原有独立安全凭据、隔离、noeviction、实际应用限流与受控出站批准；共享实例是否满足真实门禁须独立审查，未批准不得开启。此前披露密码视为已暴露，暂不轮换不等于通过安全验收。


- 2026-12-02 维护者报告 ConfigData 缺失错误（启动目录为仓库根）；本轮按确认切换原生 active r1，取消强制私有导入与初始化任务，隔离 local/R1 秘密输入，新增 ConfigData 回归；保留旧私有文件和显式原生外部 YAML。前序精确 main `f60ec1502bd208435f62a961444a47b87b905a22` [快 CI](https://github.com/kunlong-luo/merchivra/actions/runs/46852616983) 与 [Redis CI](https://github.com/kunlong-luo/merchivra/actions/runs/46852616869) SUCCESS；本次新提交 CI 待核，未执行本机启动，R0 BLOCKED、R1 NOT_RUN、评分78/100、NO-GO 不变。

## V291 本地配置与前端维护

- 已完成旧认证 Vite 退役、Next 唯一认证入口、左侧滚动条视觉修复，以及维护者本机9/9功能回执与 Next-only 完整 A3。详细配置维护、历史失败、修复、早期 CI 与回执原文见 [精确历史快照](https://github.com/kunlong-luo/merchivra/blob/d66e9942074184e15930fb86ae9dac73643b4652/docs/current-status.md)，不重复运行。
- 历史配置、完整 CI 逐次记录和旧文档原文统一见下方精确历史快照；不反复回填自身 CI。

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

- [本轮压缩前完整 V291 状态与各次 CI 原文](https://github.com/kunlong-luo/merchivra/blob/c9ec3d3feb46689f4707625f5d6180818cc2d509/docs/current-status.md)：旧成功/失败/跳过与本机环境回执均保留，不删除历史证据。

- [V287 之前完整状态原文（不可变 Git 快照）](https://github.com/kunlong-luo/merchivra/blob/ca11f7a93d2b0b7bcff7bb5447e5b45436b51ba5/docs/current-status.md)：保留 V194/V195（#45016097852）、所有后续成功、失败、跳过及原始链接。不是现行计划。
- [领域证据导航](README.md) · [历史计划](roadmap.md) · [Git 提交历史](https://github.com/kunlong-luo/merchivra/commits/main/) · [文档控制](governance/document-control.md)。
