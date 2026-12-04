# DEC-001 · 设计决策与开放问题登记

**状态：开放**。暂定项并非用户已认可的实际业务规则；没有对应负责人确认的决策不得标为 Accepted。

| 决策号 | 议题 | 建议默认/候选 | 当前状态 | 影响文件 | 关闭证据 |
|---|---|---|---|---|---|
| DEC-PD-01 | 产品范围修订 | 多租户、多用户、多店铺、细粒度权限为正式能力；US单店仅首个试点 | 维护者确认范围；具体角色、隔离及容量评审待批准 | PRD、FR、IAM、ARCH | 2026-12-04要求；不解除G1/G2/G3或真实授权 |
| DEC-01 | 产品用户范围 | 多租户/多用户/多店铺自托管；个人单店100 SKU/日100单以内为首个试点 | 维护者确认范围；见DEC-PD-01；非G1签署 | PRD, IAM | 产品负责人确认 |
| DEC-02 | 首发 Marketplace/Region | US/NA 单店试点；产品支持多店多站点 | 维护者已确认目标；真实站点待核 | SP-API, UI, 数据模型 | 实际试点站点清单 |
| DEC-03 | FBA/FBM | FBA海运 + FBM美国3PL；首次只读 | 业务需求已确认；3PL能力/实际验收待核 | 业务流程, 库存 | 卖家运营确认 |
| DEC-04 | 租户角色与组织模型 | tenant + account scope + RBAC | 待确认 | IAM, ERD, API | 技术/产品评审 |
| DEC-05 | 商品 SKU 映射 | 内部 SKU 独立，映射允许版本化和待处理 | 待确认 | SKU、订单、库存 | 脱敏映射示例 |
| DEC-06 | 商品成本口径 | CNY/USD采购原币 + 实际批次证据；FIFO/移动平均/实际批次待选 | 未决定、未签署 | 财务、ERD | 财务确认 |
| DEC-07 | 经营利润与费用 | 全成本利润目标，Ads/海运/3PL/PingPong费用分列，贡献与到账隔离 | 需求确认；费用公式、独立财务签署待定 | FIN、DATA、UI | 公式例子验算 |
| DEC-08 | 汇率 | USD/CNY双币展示；保留原币，汇率来源/日期/精度/舍入待选择 | 展示需求确认；政策未签署 | FIN、报表 | 财务确认 |
| DEC-09 | Auth/自举 | 早期本地实现采用环境变量首次 Owner 初始化 + Session/CSRF；正式 OIDC/MFA/RBAC 待确认 | 实施中，**未正式签署** | IAM、安全、API | 安全 ADR + 集成验证 |
| DEC-10 | 技术架构 | **已实施工程基线**：模块化单体、Java 25 / Spring Boot 4.1.2 / Gradle、React 19、PostgreSQL 18，Redis 8 可选（不用 Vue/Maven） | 工程已实施，**ADR 仍待正式签署** | ARCH、部署 | 技术负责人 Accept + 生产评审 |
| DEC-11 | 共享 Schema 租户隔离 | 租户字段 + 强制查询作用域 | Proposed ADR-0002 | ERD、安全 | 隔离威胁评审 |
| DEC-12 | 财务事实不可变 | 追加更正事件，利润投影可重算 | Proposed ADR-0003 | FIN、DATA | 财务/技术签署 |
| DEC-13 | 授权类型与操作权限 | 私有Seller US；4项角色报告已获批；Ads独立授权、3PL/PingPong权限未知 | 外部证明与受控批准待核 | INT | 注册/角色状态证明（不得贴密钥） |
| DEC-14 | 容量和备份 | 个人自托管、全部合法历史、30分钟增量目标；RPO/RTO待确认 | 待确认 | NFR、OPS | 运行需求确认 |
| DEC-15 | 开源协议与文档语言 | Apache-2.0、中英文入口及UI双语切换 | UI需求确认；正式许可/签署边界不变 | README、治理 | Maintainer 确认 |

## 第三轮 G1 选项和评审建议（并非批准）

| DEC | 默认候选 A（推荐评审） | 可选 B | 必须记录的业务证据 |
|---|---|---|---|
| DEC-01 | 自托管开源，自有卖家先试点 | 一开始提供他人 OAuth 公共服务 | 使用对象与授权责任 |
| DEC-02 | 首发 US/NA，一账号一站试点 | US+EU/JP 或多账号同时验收 | 目标站点与量级 |
| DEC-03 | FBA 订单/库存 + FBM 订单只读 | FBA-only 或 FBM 履约全流程 | 实际 FBA/FBM 业务比例 |
| DEC-05 | 内部 SKU 独立，冲突需确认 | 直接沿用 Seller SKU 主键 | 5 条虚构 SKU / 变体映射示例 |
| DEC-06 | 历史有效期成本（按订单时期） | 仅当前成本 | 历史成本修正/退货原则 |
| DEC-07 | “预估订单贡献额”，含明确已知交易/履约费用 | 仅“商品毛利”；或完整净利润（不建议首版） | [虚构账例](../product/business-scenarios.md) S-01/S-02 的财务审阅 |
| DEC-08 | 原币种并列，跨币合并暂禁用 | 交易日/月底换汇 | 汇率来源、日期和舍入策略 |
| DEC-15 | Apache-2.0，UI 中文优先 | 其他协议/全双语首发 | 维护者批准 |

正式选择需将选项 A/B/自定义、理由、审阅者、时间记录在 Issue #15；本表是待办，不是默认同意。参见 [G1 评审结果](g1-review-2026-10-30.md)。

## 第四轮 G2 关键待批准选型

| DEC | 需要签署的技术选择 | 推荐候选（尚未批准） | 影响 |
|---|---|---|---|
| DEC-04 | tenant + account 细粒度授权 | Tenant Membership + Role Binding + Account Scope | [SEC-002](../security/tenant-enforcement.md) |
| DEC-09 | API 身份认证 | 同源 Web 采用 HttpOnly Session + CSRF 防护，OIDC 后续可选；机器可读 OpenAPI 当前 bearerAuth 仅占位 | [ADR-0005](../architecture/adrs/0005-api-authentication-tradeoffs.md) |
| DEC-11 | PostgreSQL 租户隔离 | 复合 FK + service 强制过滤，RLS 作为可选纵深防御 | [DATA-003](../architecture/physical-data-design.md) |
| DEC-12 | 财务事实一致性 | 不变财务事实 + 版本化投影 + 事件关联证据 | [ARCH-003](../architecture/consistency-boundaries.md) |
| DEC-13 | SP-API 真实字段、角色和来源唯一键 | 仅 Mock 模式通过设计；取得权限后逐操作验证 | [INT-003](../integrations/amazon-data-contract.md) |
| DEC-14 | 历史数据留存/备份/吞吐 | 在试点负载明确后定 RPO/RTO/归档策略 | [NFR](../requirements/nonfunctional.md) |

注意：本地登录（SEC-003）已作为开发期最小实施，但不代表 DEC-09 获得生产安全签署。G1 仍未批准的 SKU/成本/税费口径决定表结构，因此 G2 的物理字段与 OpenAPI 不能直接转为 Accepted。

## 优先级与顺序

1. **G1 业务冻结**：DEC-01/02/03/05/06/07/08/15。
2. **G2 架构冻结**：DEC-04/09/10/11/12/13/14。
3. **G3 开发就绪**：正式 OpenAPI、物理 ERD 与 AC 测试计划必须落实，不依赖全部 P1 决策。

## 如何提交决定

每个决定在 GitHub Issue 留下：决定编号、所选方案、业务动机、拒绝的备选、影响文件、负责人、日期和审查状态。设计文档里提到的默认方案**不能替代签字**。如果业务事实改变，创建新 ADR/决策版本而不是静默覆盖。

## 维护者 2026-12-02 业务回执与未决项

维护者业务需求回执（2026-12-02）：中国供应商、采购原币 CNY/USD、FBA 海运头程、FBM 美国第三方海外仓、USD/CNY 双币报表、库存计价方法尚未决定、Amazon Ads 正在使用、PingPong 收款、全部合法可获取历史订单、每30分钟自动增量同步、中英双语切换。既有个人自用、US单店、FBA+FBM、100 SKU/日100单以内及单库本机方案（2026-12-03 更新）。此为产品需求确认，不是财务政策、第三方接口授权、真实测试或生产批准。 旧 G1 候选表保留为历史评审，不再视为现行未确认的业务偏好；上述需求回执不是 Issue #15 正式 G1/G2 关账。DEC-06/07/08 仍需选择、样例复算与独立批准。另待确认：3PL供应商及合法文件/API字段、Ads独立授权状态/广告类型、PingPong可获取的流水/提现/FX文件字段（不含账户/真实值）、可获取历史最早日期、备份RPO/RTO及独立审核安排。不得将未确定项自动设为默认。

### 六项未决回执与关闭条件（当前有效）

2026-12-02 维护者补充回执：美国3PL服务商暂未确定；Ads独立API授权 UNKNOWN；PingPong 数据获取方式 UNKNOWN（文件/API 均未确认）；库存计价候选 UNKNOWN；汇率政策候选 UNKNOWN；独立审核安排 UNKNOWN。六项均明确未决定，不等于拒绝、不适用、已获授权或0费用；原已确认经营目标不变。

| 未决 | 已核实现有边界 / 可继续 | 关闭条件与禁止事项 |
| --- | --- | --- |
| DEC-03 · 3PL | WarehouseInventoryService 本地台账；先保留供应商/仓库/SKU/批次/数量原始事实，已有合成验收可复用 | 实际3PL服务商及授权、合法导出字段、物理出库/库存/退货/账单来源；不预设接口或真实仓库状态 |
| DEC-13 · Ads | AdsReportService.capability 固定 DISABLED_PENDING_LOCAL_OWNER_AUTHORIZATION；现有 V66 仅 MOCK/MANUAL_UNVERIFIED | 独立 Ads API 授权与 Profile/报告能力核实；若仅合法报表，按原件复核；不以 Seller 授权替代、不假设广告费用为0 |
| DEC-13/07 · PingPong | V60 BankPayoutCsv 与人工比较、V270有限同币样本；可准备合法标准化文件的合成测试 | 用户实际可获取的入账/FX/费用/提现/银行字段、稳定关联键、拆并冲正及外部源核证；不假设支持导出/API、不模拟到账 |
| DEC-06 · 库存计价 | OrderCostEngine 对币种不匹配保持 CURRENCY_MISMATCH；ReceiptCostCompositionServiceV249 候选与原批次证据，不是已签署 FIFO | 财务选择计价方法、适用成本对象与历史/退货/报废规则；独立复算混合批次及跨币费用；不设默认计价 |
| DEC-08 · FX | 保留原币；V185 期间原币预览；V60 人工申报汇率仅比较 | 正式报告币种、来源、时间轴/日期、方向、精度、舍入、实际换汇及差额处理；不得用当前市场汇率替代实际换汇或历史成本 |
| DEC-04/13/G1 · 独立审核 | R0无第三方读取；R1 Marketplace 核验不证明角色；OrdersRoleReviewService/FinancesRoleReviewService requireReviewer 要求另一位有效 OWNER + SECURITY_REVIEWER，禁止自审；BankPayoutManualReviewService 拒绝申请人或导入人审自己 | 明确实际独立人员及权限、审批外部记录和会计规则；若最终仅一人，先另行评审合规流程，不伪造第二账户、直接写审批表或降低门禁 |

仅在对应阶段确有证据时再请维护者补充，不阻塞 R0、本机测试、合法原件的离线准备；不得因为 UNKNOWN 重复询问或派生新的版本任务。当前不作任何正式签署。


DEC-PD-01 覆盖旧DEC-01/02单店产品上限解释；仍US单店先验收、低维护自托管。DEC-04/11的角色模板、委派、共享资源、撤权并发及物理隔离待评审。3PL、Ads、PingPong、库存计价、FX、独立审核六项未决不变。

## 第四十七轮 · 产品设计签收清单（历史OPEN；产品范围与原型准入见后续DEC-PD-02）

以下为签收前检查清单，具体财务、安全及实施边界仍OPEN。当前候选合同[导航总纲](../design/navigation-and-page-states.md)、[RTM PD47](../requirements/traceability.md)及[QA](../requirements/acceptance.md)供维护者签收。此前已确认产品目标（多租户、多用户、多店铺、细粒度授权、自托管、US单店试点）不重问。下面只记录具体方案仍待决定的边界，不新增权限、不将默认建议当接受。

| 签收项 | 候选处理 | 待确认 / 独立证据 |
|---|---|---|
| 产品首发范围（DEC-PD-01/01/02/03/15） | 64 P0 FR、9 P1、1 P2；62 P0直接页面、8仅P1页、FIN-L P2隐藏；中文四字菜单、中英双语；保留现行安全边界 | 确认范围与P1实施顺序；混合P0/P1不升格；确认是否允许进入统一设计系统与原型 |
| 身份权限（DEC-04/09/11） | 90码/10角色模板均候选、同grant/独审、实例与租户隔离；instance.tenant_read缺码默认拒绝，旧Owner/单店grant不自动扩权 | 实例目录独立权限/首Owner、共享SKU/仓/多店scope未来资源、角色/授权版本、会话撤权、安全审批；G2另签 |
| 商品与库存（DEC-05/06） | 内部SKU、版本映射、采购实收/批次/在途/退款守恒；未核实实物不确认COGS | 映射有效期/历史冲突、计价FIFO/移动平均/实际批次及仓储和补货承诺；独立财务/仓储证明 |
| 成本利润资金（DEC-06/07/08/12） | 全成本利润目标、已知贡献分列、原币、不默认汇率；无证实际净利润NULL，不重复扣退款/费用 | 计价、费用分摊、期间/舍入、退款成本、汇率来源和签署、第三方费用/银行归属、G1财务签署；未签政策只能展示阻断/未知 |
| 真实外部（DEC-03/13） | Seller/Ads授权/出站/写入OFF；3PL/PingPong实际能力未知；先候选流程 | 3PL选择、PingPong文件/API合法授权、Ads独立资格、真实材料在受控本机；R0/R1另验 |
| 调度/运维/文件（DEC-14/10/11） | 30分钟增量是目标，轮询非计划；独立历史回补、Demo物理隔离、AV、日志脱敏；实例健康私有 | 持久调度补偿、历史合法范围、RPO/RTO、备份/恢复/留存、通知渠道、数据保留；G2/G3与实际部署独立评审 |
| 原型与实施准入 | 仅签收功能候选/待决策处理后制作设计系统与高保真原型；原型另签后Next重构，按页面ID/FR/精确PD交付 | 明确批准/修改项、审阅人、日期、基线SHA；未批准N/X不得伪装已运行。方法级细节实施时核验，不跳过真实门禁 |

维护者可先确认首发范围和**原型准入**，其余未决定的高风险业务规则按原有默认拒绝/未知明确展示，不必为了画界面伪签会计/安全政策；正式实施这些动作之前须取得对应负责人签署与证据。记录批准的具体范围及例外；“继续”不是替代明确签收。全部专项运行0/15，76/100，#104 NO-GO。

## DEC-PD-02 · 第四十八轮维护者产品范围与原型准入签收（ACCEPTED，仅此范围）

- 决策人：维护者；日期：2026-12-04。来源：本轮维护者明确书面确认（由执行代理据实转录，并非GitHub账号签名）。
- 原话：「确认上述产品功能范围，批准进入统一设计系统及高保真原型阶段。先核实最新CI，将本次批准写入项目文档，再按照现行计划继续；未签署的财务、安全及真实授权门禁保持不变。」
- 审阅基线：[精确产品范围基线 50e991d04311](https://github.com/kunlong-luo/merchivra/tree/50e991d043112a0b5c2644cee6c851efc1d03091)、[CI #47306933342](https://github.com/kunlong-luo/merchivra/actions/runs/47306933342) SUCCESS（Java/Next/Compose PASS、完整PG18 SKIPPED）。[导航字典及精确合同](../design/navigation-and-page-states.md)、[FR](../requirements/functional.md)、[RTM PD47](../requirements/traceability.md)、[QA](../requirements/acceptance.md)。
- 已批准：2026-12-04 维护者明确批准正式产品功能范围（15组、71候选页；64 P0/9 P1/1 P2 FR，62 P0页优先、8仅P1页后续、FIN-L P2隐藏暂不实施）及统一设计系统、高保真原型准入。多租户、多用户、多店铺及细粒度权限为正式目标；中文四字菜单、中英双语、US单店试点不变。该批准仅产品范围与原型准入，非原型签收、逐动作实现、G1/G2/G3、财务、安全或生产批准。
- 不采用：继续无目的增加候选规格轮次、P2总账进入首发、仅以个人单店限制架构、未评审原型即正式重构。P1内部实施顺序与具体视觉token/原型交互仍待评审；未批准增加权限码、修改DDL、开启外部写入。
- 仍OPEN：DEC-04/05/06/07/08/09/10/11/12/13/14具体未决政策与独立签署、实例目录read资格、3PL/PingPong/Ads、实际计价/FX/分摊/退款COGS、独立审核、备份留存等；PD47-C04完整逐动作展开、AC-PD/AC-ARCH/DM02–08运行验收、G1/G2/G3、R0/R1及生产[#104](https://github.com/kunlong-luo/merchivra/issues/104)。realizedNetProfit=null，真实Seller/Ads OAuth、出站/写入OFF，R0 BLOCKED/R1 NOT_RUN/#104 NO-GO；76/100保持。历史第47轮OPEN为当时状态，本项仅关闭其产品范围/原型准入部分。评审总Issue [#15](https://github.com/kunlong-luo/merchivra/issues/15)保持OPEN。
- 执行：本轮精确文档CI成功后领取现行计划UI-PROTOTYPE-01首批任务；原型须另行维护者签收方可正式Next重构。不将设计系统草案或合成原型接入真实业务库。
