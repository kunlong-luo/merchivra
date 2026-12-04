# FR-001 · Merchivra 产品功能总清单

**范围已签收 / 具体实施合同仍PROPOSED · PRODUCT-DESIGN-01 · 2026-12-04。** 维护者已批准范围与高保真原型准入（[DEC-PD-02](../governance/decision-register.md)）；多租户、多用户、多店铺及权限是正式范围。共 **14 个产品模块、74 项唯一FR（P0 64、P1 9、P2 1）**。P0为首发产品必需，不表示立即执行或生产批准；P1效率增强；P2另行评审。需求不等于独立页面。每行描述业务与验收；模块源码入口仅静态抽样，不声称每项已实现，逐FR的API、测试和证据映射待核。唯一范围 [PRD](mvp.md)、执行顺序 [计划](../roadmap/current-plan.md)、事实 [当前状态](../current-status.md)。

参考芋道 [ERP](https://github.com/YunaiV/ruoyi-vue-pro/tree/0fa4faeb276ef52dda94a756b6617b447a441c0e/yudao-module-erp)、[WMS](https://github.com/YunaiV/ruoyi-vue-pro/tree/0fa4faeb276ef52dda94a756b6617b447a441c0e/yudao-module-wms)、[FMS](https://github.com/YunaiV/ruoyi-vue-pro/tree/0fa4faeb276ef52dda94a756b6617b447a441c0e/yudao-module-fms) Controller目录及README：借鉴单据、分类单位、入出库/调拨/盘点、收付款、期间、权限、字典、日志与任务；不引入Vue/Maven、完整BPM或总账框架。仅借鉴设计，不复制代码。完整总账仅P2候选。

历史编号保留，2026-12-02重复FR-FIN-02双币扩展拆为FR-FIN-04，FR-ORD-02历史回补拆FR-ORD-05，FR-SYNC-02的30分钟启动归FR-SYNC-01；旧AC仍有效。[原矩阵快照](https://github.com/kunlong-luo/merchivra/blob/d4ac0323cef7620b82dad543602a95a6b95ed017/docs/requirements/functional.md)。优先级为新候选基线，不回写历史验收。

## 1. 经营总览

静态实现入口与差距：BusinessOverviewController / BusinessOverviewWorkspace；已有来源质量、贡献估算，完整指标待核。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-DASH-01 | P0 | 经营工作台 | 店铺、站点、日期筛选；销售、订单、利润、库存和时效 | 仅汇总授权店铺；缺证未知，原币不直接混加 |
| FR-DASH-02 | P0 | 趋势与待办 | 日周月趋势、异常卡片、关联详情 | 同筛选回钻；无数据不造增长率 |

## 2. 店铺管理

静态实现入口与差距：LocalSellerSetupController / SellerAccountController / SellerOauthController；连接基础已有，真实授权关闭。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-SHOP-01 | P0 | 多店铺目录 | 店铺名称、Seller ID、区域、启停和归档 | 同租户标识唯一；停用停止新同步，保留历史；跨租户重复授权进入冲突核查 |
| FR-SHOP-02 | P0 | 多Marketplace | 站点、币种、时区、所属店铺及区域 | 拒绝错误区域和跨租户关联 |
| FR-SHOP-03 | P0 | Seller授权与撤销 | 授权、能力验证、失效、轮换及审计 | OAuth state一次性绑定租户/店铺；撤销停止新调用；不回显密钥 |
| FR-SHOP-04 | P0 | Ads连接及Profile | 独立授权、Profile与站点映射 | Seller成功不代表Ads授权；错配/失效阻断 |
| FR-SHOP-05 | P0 | 多店筛选与切换 | 单店/多店/站点筛选及个人偏好 | 只允许已授权范围；撤权清除选择；跨币分列 |

## 3. 商品管理

静态实现入口与差距：ProductCatalogController / MarketplaceReadController / SkuCatalogManager；分类单位、完整档案待逐项核查。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-CAT-01 | P0 | 商品档案 | 内部SKU、名称、规格、单位、状态、图片引用 | 租户内SKU唯一；历史引用不硬删 |
| FR-CAT-02 | P0 | Listing目录 | Seller SKU、ASIN、FNSKU、站点、来源状态 | 不同店铺可有相同SKU；不覆盖平台来源事实 |
| FR-CAT-03 | P0 | 映射与版本 | 人工确认、冲突、有效期、变更记录 | 未映射仍保存订单与库存；禁止重叠归属 |
| FR-CAT-04 | P1 | 分类与计量单位 | 分类树、单位、包装换算 | 引用中不可硬删，换算有效且版本化 |
| FR-CAT-05 | P1 | 批量导入与编辑 | 模板、预览、错误行、确认 | 重复不多建，跨租户及冲突拒绝 |

## 4. 订单管理

静态实现入口与差距：MarketplaceReadController / OrdersSyncController / RefundItemReviewController；历史范围、真实来源待验。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-ORD-01 | P0 | 增量订单同步 | 店铺站点、窗口、订单项、来源版本和水位 | 重放不重复、断点恢复、乱序不覆盖新事实 |
| FR-ORD-02 | P0 | 订单列表和详情 | 全部/FBA/FBM、日期状态、SKU、订单行 | 稳定分页；默认无买家PII；与财务分开 |
| FR-ORD-03 | P0 | 取消退款退货 | 退款事件、原订单行、金额分类及退货处置 | 退款先到可暂挂；只扣一次；无实收证据不回转COGS |
| FR-ORD-04 | P0 | 独立状态 | 履约、退款、财务三维及历史事件 | 退款不覆盖已发货；未结算不显示到账 |
| FR-ORD-05 | P0 | 历史回补 | 合法可访问最早日期、分窗、覆盖缺口、断点 | 不承诺超过平台保留期；不倒退增量水位 |
| FR-ORD-06 | P0 | 订单利润回钻 | 订单项关联成本、费用、退款及结算 | 未核实成本不显示实际利润；敏感字段受权 |

## 5. 采购管理

静态实现入口与差距：PurchasingController / PurchaseDeliveryController / PurchaseQualityController / SupplierAsnController；基础链路已有，付款发票核对待补。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-PO-01 | P0 | 供应商与采购订单 | 供应商、单据头行、原币、数量、审核、交付 | 未审不入库；执行后禁止硬删；部分履约可追溯 |
| FR-PO-02 | P0 | 采购计划 | 需求、补货建议、预计到货、供应商和草稿 | 同一建议不重复创建；不自动向供应商下单 |
| FR-PROC-02 | P0 | 采购原币与付款发票 | CNY/USD、账期、发票、部分付款、凭证 | 应付与已付分列；无证不确认实付 |
| FR-PO-03 | P0 | 采购入库与质检 | ASN、分批到货、实收、合格/隔离、批次 | 数量上限及差异审核；不重复入库 |
| FR-PO-04 | P0 | 采购退货及争议 | 退货单、原批次、争议及退款 | 不重复退；实物与退款分开核对 |
| FR-PO-05 | P1 | 采购统计与供应商绩效 | 交期、质量、采购额、未交数量 | 原币及授权范围聚合；回钻单据 |

## 6. 库存管理

静态实现入口与差距：WarehouseStockOperationController / ReleasedLotStockController / ReceiptLotLocationController；本地台账已存在，3PL真实证据未核。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-INV-01 | P0 | FBA库存观测 | 可售、预留、在途、不可售、来源时间 | 快照替换而非累加；保留历史 |
| FR-INV-02 | P0 | 库存阈值与预警 | 安全库存、可售天数、缺货与时效 | 缺失/过期不伪报缺货 |
| FR-INV-03 | P0 | 库存质量状态 | UNKNOWN、ZERO、STALE、冲突 | 无观测不等于零；来源可查 |
| FR-INV-04 | P0 | 仓库货位批次 | 本地/第三方仓、货位、批次、处置 | 独立仓库权限；隔离批次不可售 |
| FR-INV-05 | P0 | 出入库调拨盘点 | 单据、数量、关联批次、审核与更正 | 调拨数量守恒；并发不能超扣；冲正保留原单 |
| FR-INV-06 | P0 | 库存余额与在途 | 现存、可用、预留、隔离、在途 | 本地、3PL、FBA分列，同批不重复计量 |
| FR-INV-07 | P0 | 销售出库和退货批次 | 订单行、分配、实发、退货质检 | 不重复分配或跨店错误归属；缺外证不确认COGS |
| FR-FBM-02 | P0 | 美国3PL库存与履约 | 仓库SKU映射、快照、出入库、退货、费用 | 服务商未定；评估合法只读文件；不自动发货/回传 |

## 7. 物流管理

静态实现入口与差距：FbaInboundController / FbaPurchaseLinkController / FbaPurchaseReconciliationController；海运原件及完整费用链待补。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-FBA-01 | P0 | FBA货件与差异 | 货件、采购批次、计划/实际、入仓 | 分批发货及入仓，未确认不写已收 |
| FR-FBA-02 | P0 | 海运头程与费用 | 船次、提单、拼箱/整柜、关税、保险、港杂派送 | 分摊依据待批；金额守恒，不双归属 |
| FR-LOG-01 | P1 | 物流服务商和运输 | 承运商、跟踪号、里程碑 | 手工/外部事件明确来源，不假设实时跟踪 |
| FR-LOG-02 | P0 | FBM尾程核对 | 拣包、配送、出库/退货证据、费用 | 平台订单状态不等于3PL实发 |

## 8. 广告管理

静态实现入口与差距：AdsReportController / AdSpendAttributionController；仅Mock/未核人工及归因基础，独立API未核。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-ADS-01 | P0 | 广告报表及收费 | Profile、活动、广告商品、花费、归因窗口、原始收费 | 独立权限；Ads/Finances同费用去重，缺失非0 |
| FR-ADS-02 | P1 | 广告分析 | 曝光、点击、销售、ACOS/TACOS、SKU及日期 | 同币种归因口径，分母0/未知不造比例；不自动竞价 |

## 9. 成本核算

静态实现入口与差距：SkuCostController / CostAllocationController / CostProfitReadinessController / ReceiptCostCompositionServiceV249；计价和外部证据待定。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-COST-01 | P0 | 历史商品成本 | 版本、生效期、原币、采购行及批次 | 有效期不重叠，历史可追溯，未知非0 |
| FR-COST-02 | P0 | 全成本费用归集 | 采购、头程、关税、仓储、平台、履约、Ads、退货、支付、其他费用 | 来源身份唯一；未匹配进待分配池；不能双扣 |
| FR-COST-03 | P0 | 分摊与审核 | 成本对象、依据、版本、余额、Maker/Checker | 金额守恒；规则待签；来源冲突阻断 |
| FR-COST-04 | P0 | 计价及COGS | 实际批次、FIFO/移动平均/实际批次候选、退款回转 | DEC-06未签不选默认；虚假实收、重复分配阻断 |
| FR-COST-05 | P0 | 更正重算 | 原单、更正理由、版本及受影响范围 | 冻结历史不可覆盖；旧结果可追溯 |

## 10. 财务管理

静态实现入口与差距：FinanceController / FinancesSyncController / SettlementReportController / BankPayoutController；已有原币对照与审核，真实资金链未完成。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-FIN-01 | P0 | Amazon财务交易 | 类型、金额、币种、发生/入账时间、来源行 | 重放不重复，原始来源不可覆盖 |
| FR-FIN-03 | P0 | 来源关联与结算对账 | 订单预计、Finances、结算报告、差异 | 三种金额不相加；无法证明归属保持hold |
| FR-FIN-04 | P0 | 双币及汇率 | USD/CNY、来源、日期、方向、精度、舍入 | DEC-08未签仅原币并列；实际FX独立 |
| FR-FIN-05 | P0 | 应付付款收款 | 采购/服务费用、收付、部分核销及冲正 | 无证不确认核销；不自动转账；归属明确 |
| FR-PAY-01 | P0 | PingPong与银行 | 结算→入账→费用/FX→提现→银行、拆并及冲正 | 文件/API未核；资金转移非收入，不自动汇款 |
| FR-FIN-06 | P0 | 期间与冻结 | 期间、待审差异、关账候选、重开、版本 | G1/外证不足不得正式关账或过账；纠错追加 |
| FR-FIN-07 | P2 | 完整会计总账 | 科目、凭证、账簿、法定报表 | 独立会计范围与规则审批后才实现；非首发要求 |

## 11. 利润与报表

静态实现入口与差距：OrderContributionController / SkuProfitPreviewController / ProfitReportJobController；已有贡献估算，实际利润未完成。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-FIN-02 | P0 | 利润分层与成本瀑布 | 净销售、商品毛利、已知贡献、全成本利润、覆盖率 | G1及外证未齐realizedNetProfit=null；到账不等于利润 |
| FR-RPT-01 | P0 | 订单/SKU/ASIN利润 | 订单行、SKU、ASIN、店铺站点、期间和明细 | 同一费用不重复聚合；未分摊单列 |
| FR-RPT-02 | P0 | 经营损益与资金流 | 日周月、原币、已知成本、缺项、资金收支 | 管理报表非正式会计报表；折算规则可追溯 |
| FR-RPT-03 | P1 | 库存金额与采购报表 | 批次、成本版本、在途金额、付款 | 未批准计价不显示已核库存价值 |
| FR-RPT-04 | P0 | 报表导出复算 | 筛选、币种、权限、版本、下载、回钻 | 导出及下载重验权限；不泄漏敏感字段 |

## 12. 运营中心

静态实现入口与差距：OperationsController / ReplenishmentController / OperationsExceptionInsightsController；已有规则、补货、异常基础。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-AUTO-01 | P0 | 补货与运营规则 | 销量、交期、阈值、建议、人工确认 | 来源缺失/过期阻断；不自动改平台 |
| FR-AUTO-02 | P0 | 异常和待办 | 缺货、未映射、同步、费用、退款、货件差异 | 同源幂等；领取/复核/完成/重开审计 |
| FR-AUTO-03 | P1 | 通知中心 | 站内提醒、失败、待审核、订阅 | 只通知有权用户，合并重复告警 |

## 13. 数据中心

静态实现入口与差距：OrdersSyncController / CatalogSyncController / FinancesSyncController / SyncTaskMonitorController；持久任务已有，30分钟启动及历史回补待补。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-SYNC-01 | P0 | 手动及定时增量 | 授权范围、计划、运行状态、重试 | 30分钟触发与续页轮询独立；429/重启/授权失效可恢复 |
| FR-SYNC-02 | P0 | 任务中心及新鲜度 | 进度、错误、覆盖、最后成功、数据水位 | 同作用域租约防并发；只看授权任务 |
| FR-SYNC-03 | P0 | Stream/Run/Lease | 持久高水位、attempt、pageCommit、fencing | 事实与页提交原子；旧Worker不能推进 |
| FR-SYNC-04 | P0 | 文件导入 | 模板、来源、预览、逐行错误、提交 | 隔离staging；类型/大小/AV/权限；导入不代表外证认证 |
| FR-SYNC-05 | P1 | API日志与导出任务 | 请求ID、耗时、限流、脱敏错误及结果 | 不记秘密/PII；文件和缓存作用域隔离 |
| FR-MOCK-01 | P0 | 独立虚构演示 | 合成数据、空/错误/权限示例 | 不写真实库或伪装真实财务 |

## 14. 系统设置

静态实现入口与差距：AuthController / TenantAccessService / LocalTeamService / PersonalSecurityController；Owner、OPERATOR_READ、SECURITY_REVIEWER已有；完整多租户管理及自定义RBAC待补。

| ID | 优先级 | 功能 | 数据与操作 | 业务规则及验收 |
|---|---|---|---|---|
| FR-SYS-01 | P0 | 多租户与成员 | 租户目录、创建停用、邀请、已有用户加入、切换 | 跨租户拒绝；最后Owner不可移除 |
| FR-SYS-02 | P0 | 认证与个人安全 | 登录退出、修改密码、会话及恢复 | 旧密码会话失效；CLI恢复审计；401/403区分 |
| FR-SYS-03 | P0 | 首次安装与实例维护 | 受保护初始化、租户生命周期、备份恢复 | 一次性初始化；dev公开值非生产秘密；实例管理员无默认业务权限 |
| FR-SYS-04 | P0 | 预置与自定义角色 | 权限目录、角色、成员绑定、资源范围、授权预览 | 默认拒绝；不得超自身可委派范围；角色不跨租户 |
| FR-SYS-05 | P0 | 数据及字段权限 | 菜单按钮/API/店铺站点/仓库/字段/导出/任务 | 同一grant动作与范围匹配，不拼接扩权；撤权重验 |
| FR-SYS-06 | P0 | 审批与职责分离 | Maker/Checker、独立审核、撤销和审计 | 自己不能审核本人；Owner不绕过门禁 |
| FR-SYS-07 | P0 | 登录与操作审计 | 操作者、租户、资源、动作、结果、requestId、时间、脱敏差异 | 授权变更/拒绝/导出审计；历史不可改 |
| FR-SYS-08 | P1 | 字典参数和文件 | 租户业务参数、枚举、附件、启停 | 关键政策版本化；禁止任意在线SQL及秘密读取 |
| FR-UI-01 | P0 | 中英双语与通用界面 | 导航、表格、详情、表单、空/加载/错误/权限、导出 | 语言与币种独立；无重复页面；键盘及窄屏可用 |
| FR-API-01 | P0 | 统一API契约 | REST、OpenAPI/Orval、分页、幂等、错误码、requestId | 安全拒绝，无静默截断、越权或秘密日志 |

## 通用单据及页面合同

每页须明确租户/店铺/站点/仓库范围、字段权限、筛选、服务端分页、详情与操作。单据有编号、头行、原币、数量、状态、原单关联、责任人、版本、审计及更正。数据列表优先；新增/编辑按需表单；提交/审核/作废/冲正分开。每个模块仅有一个职责入口，其他页面通过关联详情回钻；无数据不复制配置表单。详见 [IAM](../architecture/tenant-bootstrap.md)、[业务流程](../product/core-flows.md)、[QA](acceptance.md)、[RTM](traceability.md)。
