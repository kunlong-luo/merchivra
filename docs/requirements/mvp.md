# PRD-001 · Merchivra ERP MVP 产品需求

**状态：Proposed**｜版本：v0.1｜日期：2026-10-30｜依赖：[待决策问题](decision-questions.md)

## 2026-12-02 · 当前经营范围与实现差距（维护者需求已确认）

维护者业务需求回执（2026-12-02）：中国供应商、采购原币 CNY/USD、FBA 海运头程、FBM 美国第三方海外仓、USD/CNY 双币报表、库存计价方法尚未决定、Amazon Ads 正在使用、PingPong 收款、全部合法可获取历史订单、每30分钟自动增量同步、中英双语切换。既有个人自用、US单店、FBA+FBM、100 SKU/日100单以内及单库本机方案（2026-12-03 更新）。此为产品需求确认，不是财务政策、第三方接口授权、真实测试或生产批准。

2026-12-02 维护者补充回执：美国3PL服务商暂未确定；Ads独立API授权 UNKNOWN；PingPong 数据获取方式 UNKNOWN（文件/API 均未确认）；库存计价候选 UNKNOWN；汇率政策候选 UNKNOWN；独立审核安排 UNKNOWN。六项均明确未决定，不等于拒绝、不适用、已获授权或0费用；原已确认经营目标不变。 具体关闭条件以 [DEC-001](../governance/decision-register.md) 的六项未决表为准。采用已有通用能力，不虚构海外仓/Ads/PingPong接口或默认会计政策。当前仍先 R0 与经批准的 R1；不因未决项停止无网络的本机环境修复。后续真实同步/财务确认按具体门禁阻塞。

下表是基于当前 main 源码及接口文档的抽样核查，不是全量功能验收。详细任务仅由 [现行 P0 计划](../roadmap/current-plan.md) 排序；不得提前领取 V292 或新增平行任务。

| 能力 | 现有实现证据 | 必须调整 / 验收边界 |
| --- | --- | --- |
| 中国供应商、CNY/USD采购 | PurchaseDeliveryService 保留采购 currency；已有供应商、采购单、收货、质检、批次及库存 | 复用原单原币；以采购行/实收批次关联付款、发票及付款币种；分币种合计，缺汇率不混加。海运拼箱/整柜、分批发/收货、关税与附加费实际原件另验 |
| FBA 海运 | FbaPurchaseLinkService、FbaPurchaseReconciliationService、ReceiptCostCompositionServiceV249、既有 V214–V255 候选及证据门禁 | 船次/提单/货代账单、海运、保险、报关、关税、港杂、派送与入仓；按已批准重量/体积/件数等分摊，费用守恒、不重复归属；未证不成为 landed COGS |
| FBM 美国3PL | WarehouseInventoryService 只证明本地台账；已有销售批次及退款候选；订单保存履约渠道 | 先通用3PL只读 CSV/对账，外部仓库/SKU映射、出入库、库存快照、尾程/拣包/仓储/退货质检账单与原批次；3PL品牌及API权限未知，不开发虚构厂商接口，不自动推送发货或回传运单 |
| 双币利润与库存成本 | V33/V61/V64已知贡献、V185原币期间预览、V188瀑布、V249批次成本候选；实际净利润仍null | 原币事实不可改；USD/CNY双栏需获批汇率源、日期、方向、精度、舍入、实际汇兑差额及成本策略；FIFO/移动平均/可识别实际批次待决，不默认选择 |
| 广告 | AdsReportService/V66 仅 MOCK/MANUAL_UNVERIFIED，独立复核；AdSpendAttributionEngine/Service 现有归因基础 | 已使用广告不等于 Ads API 获批；先官方报表/收费单核对，后独立授权、Profile/Vault/报表只读、归因窗口、ACOS/TACOS与 Finances 同费用去重；不自动竞价/扣账 |
| PingPong | BankPayoutCsv V60固定7列、最多50条；BankPayoutComparisonService 原币金额对照，跨币人工声明汇率仅线索；V270单条正向同币样本 | 先合法导出的脱敏派生 CSV 适配，不认定可用 API；Amazon 结算 → PingPong入账 → 换汇/手续费 → 提现 → 终端银行到账，按真实 ID/时间/币种、拆并、冲正、余额及来源核验，避免把提现再计为收入；不自动汇款 |
| 全部可获取订单 | OrdersSyncService FIRST_WINDOW=24h、OVERLAP=5min、2min延迟、持久分页/租约/水位；现有 TypedOrdersSdkReader | 独立历史回补任务，核对 API 实际可访问日期/权限，按小窗口断点/重放/去重/覆盖与缺口记录，不倒退增量水位，不承诺超过平台保留期的订单；官方合法历史文件作为经审查补源 |
| 30分钟自动同步 | OrdersSyncScheduler 30秒、CatalogSyncScheduler 10秒、FinancesSyncScheduler 60秒为已创建任务续页轮询，默认OFF | 独立30分钟启动/增量刷新周期，续页/退避保持独立；既有租约、限流、授权失效、错过周期/重启恢复、禁止并发重复任务，数据时间/迟到告警；不把Ads/银行/3PL不可用数据称实时 |
| 中英双语 | App.tsx 有中文硬编码、zh-CN 时间格式，package.json 未见独立 i18n 库；抽查财务/仓库面板为中文 | 复用Next结构评估成熟i18n；先导航/登录/连接/财务核心，再全部界面、错误码、空/加载/权限状态与导出列；语言记忆、不改变金额或原始业务标识，格式与财务币种独立；不翻译来源原始ID |

外部参考（只确认接口体系，不代表本账户权限或可获取范围）：[Orders migration](https://developer-docs.amazon.com/sp-api/lang-zh/docs/orders-api-migration-guide)、[Ads authorization](https://advertising.amazon.com/API/docs/en-us/guides/account-management/authorization/authorization-grants)、[PingPong 服务协议](https://b2b-cdn.pingpongx.com/b2b/protocol/latest/index.html)。没有真实样本、完整3PL接口说明或 Ads/PingPong API授权，不能声称接入完成。原始记录、账号、密钥及私有业务数据不得提交公开仓库。

## 2026-11-14 / V161 利润优先方向修订（P0 提案，真实口径 G1 待批准）

**北极星**：以**全成本归集、可解释利润核算、多维报表与可回钻证据**为首要产品价值，而不是只做订单/库存展示。P0 增强顺序为收入与 COGS 追踪、Amazon/广告/FBA/FBM/物流/仓储/退款/期间费用归属、多币种/跨期/分摊审核、全成本经营利润瀑布、SKU/订单/站点/店铺/整期报表及缺项与可核对性。

**已实现≠已完成**：现有 V33/V61/V64 是已知费用范围的**贡献估算**；广告、头程、仓储、退货退款成本回转、费用分摊、税费/汇率和到账对账未完整完成前，不能写“真实净利润已实现”。未知成本不能视为零，财务/税务/结算口径需要 G1/DEC 审批。全部细化于 [V161 利润优先 P0 规划](../product/profit-first-next-primary-v161.md)。

**UI 最终技术方向**：React 19 + Next.js 16 App Router 作为**唯一正式 ERP 前端**；旧认证 Vite/Nginx 入口已退役，Vite仅公开虚构 Pages 与测试工具链；目标环境独立生产验收仍待完成。生产 #104 依旧 NO-GO，真实 Amazon OAuth 未开启。

---

## 1. 产品目标

构建开源、可自部署的 Amazon Seller ERP：当前维护者优先自有 US 单店（保留既有租户/站点隔离能力），统一展示的商品、Listing、订单、FBA 库存和**可解释的**利润估算，并提供可靠同步与审计线索。

产品价值：让卖家掌握自己的经营数据、减少报表拼接、清楚知道数据新鲜度与计算局限。

**MVP 非目标**：成熟通用财务总账、税务报税系统、FBA 发货计划自动生成、广告自动竞价、自动调价、SaaS 计费、多平台接入、Vendor Central。

## 2. 目标用户

- 核心用户：1–多店铺的 Amazon Seller 运营人员/店主，需跨站点查看商品、订单和库存。
- 财务用户：核对销售、费用、退款和商品历史成本；关注「估算 vs 入账 vs 结算」差异。
- 管理用户：配置店铺、角色、同步计划与异常处理。
- 见 [用户与权限角色](../product/personas.md)。

## G1 首发试点候选（第三轮评审补充）

**当前业务需求**：美国 Marketplace/NA、自有私有应用单店，FBA 海运及 FBM 美国3PL 均纳入目标；3PL库存、费用与退货先按只读证据核对，远程发货/运单回传仍不在首次只读验收范围。具体授权、会计政策和真实验收另行批准。

- 不得将 FBA 观测值当作 FBM 仓库库存。
- 未取得 Finance 权限和费用/成本时，显示相应数据不可用，不构造“完整净利润”。
- 首版关键经营指标建议命名 **预估订单贡献额（已知费用范围）**，与商品毛利、平台已入账与结算分开；等待 DEC-07 财务确认。
- US/USD 只是试点默认；不意味着永久只支持美元，也不代表已拥有 API 授权。

阅读：[G1 评审包](../product/g1-review-package.md) · [FBA/FBM 边界](../product/fulfillment-scope.md) · [SKU 策略](../product/sku-listing-policy.md) · [财务规则](../product/finance-rulebook.md) · [手工业务验收](g1-business-acceptance.md)。

## 3. 首发范围

| Epic | P0 功能 | 可演示场景 |
|---|---|---|
| SYS | 组织/用户/角色/审计 | 用户在所属租户内查询且不可越权 |
| SHOP | 店铺配置、站点映射、私有应用授权状态 | 连接成功或有可定位失败原因 |
| CAT | 内部 SKU / Seller SKU / ASIN 映射，Listing 浏览 | 同一内部 SKU 对应多个站点 |
| ORD | 订单增量同步、订单项、状态更新、退款关联 | 不重复订单、可按店铺与日期筛选 |
| INV | FBA 可售/预留/在途等状态与快照 | 同步时间可见、不会被重复累加 |
| COST | 商品成本有效期、币种 | 历史订单可选定生效成本 |
| FIN | 平台财务事件、历史成本与全成本费用归属、可解释贡献/利润层级 | 缺失来源/未知费用/未分摊余额不能作为 0 或完整净利润 |
| SYNC | 调度、检查点、重试、限流、告警 | 429 / 中断后可恢复、不漏不重 |
| DASH | 利润优先：订单、SKU、站点、店铺和期间的成本瀑布/覆盖率/报表 | 仅来源达到要求时显示对应利润层级，回钻真实证据 |
| DEPLOY | Docker 自托管、Mock 示例数据 | 无 Amazon 账号也可演示基本流程 |

## 3.1 第二轮评审确定的设计约束（候选，尚待签署）

- 一笔订单有独立的履约、退款、财务状态；退款不能改写订单历史发货事实。
- Orders 预计金额、Finances 已入账金额与平台结算金额必须分列，不能合并双计。
- 未关联内部 SKU 的平台订单行和库存仍要保留；未知、过期、观测为零三种数据状态必须区分。
- 同步检查点属于长期存在的 Stream，而不是每次独立 Job；可追溯 run/attempt/pageCommit。
- 初次安装不存在默认管理员账户，必须有一次性受保护的自举流程。
- 前后端用明确 API 契约和错误码沟通，UI 数据卡必须呈现来源时间/币种/完整度。

设计详见 [状态规则](../architecture/domain-state-model.md)、[来源对账](../architecture/source-reconciliation.md)、[Stream](../architecture/sync-stream-contract.md)、[首次认证](../architecture/tenant-bootstrap.md)。以上为审查提案，G1/G2 未批准前不作为用户实际业务口径。

## 4. 核心业务规则

1. `product_sku` 是 ERP 自有标识；`seller_sku`、`asin`、`fnsku` 是不同维度，映射不能假定一对一。
2. 所有业务主数据必须有租户归属，外部 ID 唯一键应包含租户及账号/站点作用域。
3. 订单金额不等于实收；退款/平台费用/结算有独立发生与入账时间。
4. FBA 库存是有时间戳的外部快照；内部仓库台账（P1）用不可变出入库流水。
5. 金额采用十进制数值及 ISO 货币代码；换汇显示来源、日期与舍入策略。
6. 数据同步具有幂等性、补偿机制与运行日志；API 限额按操作与账号作用域治理。
7. PII 最小采集：MVP 默认不请求买家身份或收货地址；仅当合法业务确需时走另行审查。
8. MVP 的利润名称必须明确是「预估」，缺失广告费、头程或税费不能宣称为净利润。

## 5. MVP 用户旅程

- 第一次使用：本地安装 → 创建组织/管理员 → 连接自有 Seller 账户（或选择 Mock）→ 站点映射 → 首次同步。
- 日常使用：查看总览 → 发现库存/同步告警 → 按店铺筛选订单和 Listing → 查看 SKU 经营指标。
- 月末核对：录入成本 → 获取财务交易 → 按币种/费用分类汇总 → 导出差异报告。

## 6. 成功标准（建议目标，非既成结果）

- 端到端完成至少 1 个自有卖家账户和 1 个站点的 P0 同步。
- 同一批次重放 3 次后订单、财务事件与库存当前值正确且无重复记账。
- 对一次手工选定样本可追踪：订单行 → 成本生效记录 → 财务事件 → 估算利润。
- 认证和租户隔离负向用例通过；敏感令牌不出现在日志/响应。
- 全新克隆可通过 Docker Compose 启动 Mock 演示环境。
- 同步失败可被发现、定位并从检查点恢复。

## 7. 依赖与风险

SP-API 授权和角色审批、不同区域数据完整度、财务入账延迟、成本与汇率数据来源、卖家对经营指标的定义。详见 [外部接口](../integrations/amazon-sp-api.md) 与 [未决清单](decision-questions.md)。

## 8. 版本后续

- P1：供应商/采购、国内仓、FBA 头程入仓、广告报表、补货建议。
- P2：多平台适配、自动化规则、AI 预测、SaaS 能力。

需求编号与测试追踪见 [功能矩阵](functional.md) 与 [验收标准](acceptance.md)。
