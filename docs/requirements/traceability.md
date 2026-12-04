# 现行逐FR入口与缺口矩阵 · PRODUCT-DESIGN-01

**PROPOSED · 2026-12-04**。基线 [bc8fa754909d](https://github.com/kunlong-luo/merchivra/tree/bc8fa754909d96cea03ff40488a62931f4bbb138)：完整Git Tree与FR核对，74唯一ID，65条关联Controller文件名、9条待定位专属入口或属于跨域规范。所有行仅静态入口映射，不证明方法、API、Service、前端或测试覆盖；未定位不等于无实现。全部完整功能验收 NOT_VERIFIED。页面标识为候选，不是已上线URL。第三十轮合并旧入口/验收索引：页面ID、四字菜单和路径以[页面合同](../design/navigation-and-page-states.md)唯一字典为准；每FR按同ID在[DATA-003](../architecture/physical-data-design.md)查物理实体、[API-003](../architecture/api-endpoint-inventory.md)查真实方法、[IAM-001](../architecture/tenant-bootstrap.md)查候选授权、[QA](acceptance.md)查验收。表中关联Controller仅历史静态定位，不能替代逐动作证据。原历史RTM保留下方，不作为现行优先级依据。

| FR | 优先级 | 候选页面ID（前序组 → 精确合同/验收） | 关联Controller类名 | 待核对及补齐 | QA候选验收索引 | 静态状态 |
|---|---|---|---|---|---|---|
| FR-DASH-01 | P0 | DASH（PD28-DASH → [PD43-D](../design/pages-13-dashboard.md)） | BusinessOverviewController | 跨店聚合、字段权限、全成本覆盖 | AC-OPS-01 | 入口已定位；未验收 |
| FR-DASH-02 | P0 | DASH（PD28-DASH → [PD43-D](../design/pages-13-dashboard.md)）、DASH-T（PD28-DASH-T → [PD43-T](../design/pages-13-dashboard.md)） | OperationsController | 跨店趋势与统一待办 | AC-OPS-02 | 入口已定位；未验收 |
| FR-SHOP-01 | P0 | SHOP（PD27-SHOP → [PD36-S](../design/pages-06-shops.md)） | SellerAccountController, LocalSellerSetupController | 多店启停归档、主体冲突 | AC-IAM-07 | 入口已定位；未验收 |
| FR-SHOP-02 | P0 | SHOP-M（PD27-SHOP-M → [PD36-M](../design/pages-06-shops.md)） | MarketplaceReadController, SellerVerificationController | 多店站点组合授权 | AC-IAM-07 | 入口已定位；未验收 |
| FR-SHOP-03 | P0 | SHOP-C（PD27-SHOP-C → [PD36-C](../design/pages-06-shops.md)） | SellerOauthController, PrivateSellerController, SellerKeyRotationController | 真实授权及撤销 | AC-IAM-08 | 入口已定位；未验收 |
| FR-SHOP-04 | P0 | SHOP-A（PD27-SHOP-A → [PD36-A](../design/pages-06-shops.md)） | AdsReportController | 独立Ads授权/Profile及收费 | AC-IAM-08 / AC-SUP-10 | 入口已定位；未验收 |
| FR-SHOP-05 | P0 | SHOP（PD27-SHOP → [PD36-S](../design/pages-06-shops.md)） | SellerAccountController, AuthController | 多店筛选、偏好及数据范围 | AC-IAM-06 / AC-OPS-01 | 入口已定位；未验收 |
| FR-CAT-01 | P0 | CAT-P（PD24-CAT-P → [PD37-P](../design/pages-07-catalog.md)） | ProductCatalogController | 共享主数据权限 | AC-CORE-01 | 入口已定位；未验收 |
| FR-CAT-02 | P0 | CAT-L（PD24-CAT-L → [PD37-L](../design/pages-07-catalog.md)） | CatalogSyncController, MarketplaceReadController | 多店检索与真实同步 | AC-CORE-01 | 入口已定位；未验收 |
| FR-CAT-03 | P0 | CAT-M（PD24-CAT-M → [PD37-M](../design/pages-07-catalog.md)） | ProductCatalogController | 跨店映射版本及冲突 | AC-CORE-01 | 入口已定位；未验收 |
| FR-CAT-04 | P1 | CAT-C（PD24-CAT-C → [PD37-C](../design/pages-07-catalog.md)） | — | 分类及单位换算 | AC-PD-12 / AC-ARCH-02 | 待定位；未验收 |
| FR-CAT-05 | P1 | CAT-I（PD24-CAT-I → [PD37-I](../design/pages-07-catalog.md)） | — | 批量预览、错误行、幂等 | AC-OPS-10 / AC-ARCH-05 | 待定位；未验收 |
| FR-ORD-01 | P0 | ORD（PD24-ORD → [PD38-O](../design/pages-08-orders.md)） | OrdersSyncController | 真实增量、多店权限 | AC-PD-10 | 入口已定位；未验收 |
| FR-ORD-02 | P0 | ORD（PD24-ORD → [PD38-O](../design/pages-08-orders.md)） | MarketplaceReadController | FBA/FBM、分页与权限 | AC-PD-11 / AC-ARCH-04 | 入口已定位；未验收 |
| FR-ORD-03 | P0 | ORD-R（PD24-ORD-R → [PD38-R](../design/pages-08-orders.md)） | RefundItemReviewController, CustomerReturnIntakeController | 取消退货及外证 | AC-PD-07 / AC-FIN-04 | 入口已定位；未验收 |
| FR-ORD-04 | P0 | ORD（PD24-ORD → [PD38-O](../design/pages-08-orders.md)） | MarketplaceReadController, RefundItemReviewController | 三维状态、乱序及历史 | AC-PD-07 | 入口已定位；未验收 |
| FR-ORD-05 | P0 | DATA-B（PD28-DATA-B → [PD45-B](../design/pages-15-data.md)） | OrdersSyncController | 历史独立水位、覆盖、断点 | AC-PD-10 | 入口已定位；未验收 |
| FR-ORD-06 | P0 | ORD（PD24-ORD → [PD38-O](../design/pages-08-orders.md)）、PROF-D（PD24-PROF-D → [PD35-D](../design/pages-05-profit.md)） | OrderContributionController, OrderCostReadinessController | 完整成本、证据回钻 | AC-FIN-04 / AC-FIN-08 | 入口已定位；未验收 |
| FR-PO-01 | P0 | PO-S（PD25-PO-S → [PD39-S](../design/pages-09-purchasing.md)）、PO-O（PD25-PO-O → [PD39-O](../design/pages-09-purchasing.md)） | PurchasingController | 单据审批及跨仓授权 | AC-SUP-02 | 入口已定位；未验收 |
| FR-PO-02 | P0 | PO-P（PD25-PO-P → [PD39-P](../design/pages-09-purchasing.md)） | SupplierPurchasePlanController, ReplenishmentPurchaseDraftController | 计划采购闭环 | AC-SUP-01 | 入口已定位；未验收 |
| FR-PROC-02 | P0 | PO-PAY（PD25-PO-PAY → [PD39-PAY](../design/pages-09-purchasing.md)） | PurchasingController | 发票付款及部分核销 | AC-SUP-03 / AC-FIN-07 | 入口已定位；未验收 |
| FR-PO-03 | P0 | PO-R（PD25-PO-R → [PD39-R](../design/pages-09-purchasing.md)） | PurchaseDeliveryController, PurchaseQualityController, ReceiptBatchController | 分批质检、外证 | AC-SUP-04 | 入口已定位；未验收 |
| FR-PO-04 | P0 | PO-T（PD25-PO-T → [PD39-T](../design/pages-09-purchasing.md)） | LotSupplierReturnTraceController, SupplierDisputeController | 退款及批次冲正 | AC-SUP-05 | 入口已定位；未验收 |
| FR-PO-05 | P1 | PO-S（PD25-PO-S → [PD39-S](../design/pages-09-purchasing.md)） | SupplierPerformanceController | 交期质量金额指标 | AC-SUP-06 | 入口已定位；未验收 |
| FR-INV-01 | P0 | INV-F（PD24-INV-F → [PD40-F](../design/pages-10-inventory.md)） | MarketplaceReadController | 真实快照、多店范围 | AC-PD-06 / AC-ARCH-02 | 入口已定位；未验收 |
| FR-INV-02 | P0 | INV-A（PD24-INV-A → [PD40-A](../design/pages-10-inventory.md)） | WarehouseStockAlertController, ReplenishmentController | 统一预警及通知 | AC-OPS-03 | 入口已定位；未验收 |
| FR-INV-03 | P0 | INV-F（PD24-INV-F → [PD40-F](../design/pages-10-inventory.md)） | MarketplaceReadController | 缺失过期冲突负例 | AC-OPS-03 / AC-PD-11 | 入口已定位；未验收 |
| FR-INV-04 | P0 | INV-W（PD24-INV-W → [PD40-W](../design/pages-10-inventory.md)）、INV-B（PD24-INV-B → [PD40-B](../design/pages-10-inventory.md)） | ReceiptLotLocationController, ReleasedLotStockController | 多仓及共享权限 | AC-PD-06 / AC-SUP-04 | 入口已定位；未验收 |
| FR-INV-05 | P0 | INV-M（PD24-INV-M → [PD40-M](../design/pages-10-inventory.md)） | WarehouseStockOperationController, ReleasedLotLifecycleController | 调拨盘点审核冲正 | AC-PD-06 / AC-ARCH-02 | 入口已定位；未验收 |
| FR-INV-06 | P0 | INV-L（PD24-INV-L → [PD40-L](../design/pages-10-inventory.md)） | ReleasedLotStockController, FbaInboundController | 本地平台在途独立守恒 | AC-PD-06 / AC-SUP-07 | 入口已定位；未验收 |
| FR-INV-07 | P0 | INV-B（PD24-INV-B → [PD40-B](../design/pages-10-inventory.md)）、INV-S（PD24-INV-S → [PD40-S](../design/pages-10-inventory.md)） | OrderCostReadinessController, RefundCostReadinessController | 实发分配及退货证据 | AC-PD-07 / AC-FIN-04 | 入口已定位；未验收 |
| FR-FBM-02 | P0 | INV-3（PD24-INV-3 → [PD40-3](../design/pages-10-inventory.md)） | WmsReturnReconciliationController, ReleasedLotStockController | 真实3PL库存出库账单 | AC-SUP-09 | 入口已定位；未验收 |
| FR-FBA-01 | P0 | LOG-F（PD25-LOG-F → [PD41-F](../design/pages-11-logistics.md)） | FbaInboundController, FbaPurchaseReconciliationController | 真实货件与差异 | AC-SUP-07 | 入口已定位；未验收 |
| FR-FBA-02 | P0 | LOG-H（PD25-LOG-H → [PD41-H](../design/pages-11-logistics.md)） | FbaPurchaseLinkController, CostAllocationController | 船次提单及头程原件 | AC-SUP-08 | 入口已定位；未验收 |
| FR-LOG-01 | P1 | LOG-C（PD25-LOG-C → [PD41-C](../design/pages-11-logistics.md)） | — | 承运商与跟踪 | AC-SUP-07 / AC-SUP-08 | 待定位；未验收 |
| FR-LOG-02 | P0 | LOG-B（PD25-LOG-B → [PD41-B](../design/pages-11-logistics.md)） | WmsReturnReconciliationController, CostAllocationController | 拣包配送尾程费 | AC-SUP-09 | 入口已定位；未验收 |
| FR-ADS-01 | P0 | ADS-R（PD27-ADS-R → [PD42-R](../design/pages-12-ads.md)） | AdsReportController, AdSpendAttributionController | 官方Profile收费去重 | AC-SUP-10 / AC-FIN-02 | 入口已定位；未验收 |
| FR-ADS-02 | P1 | ADS-A（PD27-ADS-A → [PD42-A](../design/pages-12-ads.md)） | AdsReportController, AdSpendAttributionController | ACOS/TACOS归因窗口 | AC-SUP-10 | 入口已定位；未验收 |
| FR-COST-01 | P0 | COST-H（PD26-COST-H → [PD33-H](../design/pages-03-cost.md)） | SkuCostController | 版本、批次历史证据 | AC-FIN-01 | 入口已定位；未验收 |
| FR-COST-02 | P0 | COST-E（PD26-COST-E → [PD33-E](../design/pages-03-cost.md)） | CostSourceReviewController, CostProfitReadinessController | 全成本来源独立核验 | AC-FIN-02 | 入口已定位；未验收 |
| FR-COST-03 | P0 | COST-A（PD26-COST-A → [PD33-A](../design/pages-03-cost.md)） | CostAllocationController, ItemAllocationController | 批准分摊及守恒 | AC-FIN-03 | 入口已定位；未验收 |
| FR-COST-04 | P0 | COST-G（PD26-COST-G → [PD33-G](../design/pages-03-cost.md)） | OrderCostReadinessController, RefundCostReadinessController | 计价、批次及回转 | AC-FIN-04 | 入口已定位；未验收 |
| FR-COST-05 | P0 | COST-C（PD26-COST-C → [PD33-C](../design/pages-03-cost.md)） | CostIdentityReconciliationController, CostProfitReadinessController | 更正影响及重算 | AC-FIN-09 / AC-FIN-10 | 入口已定位；未验收 |
| FR-FIN-01 | P0 | FIN-T（PD26-FIN-T → [PD34-T](../design/pages-04-finance.md)） | FinanceController, FinancesSyncController | 真实交易与来源 | AC-FIN-05 | 入口已定位；未验收 |
| FR-FIN-03 | P0 | FIN-R（PD26-FIN-R → [PD34-R](../design/pages-04-finance.md)） | SettlementReportController, SettlementStatementController | 原账单及独立匹配 | AC-FIN-05 | 入口已定位；未验收 |
| FR-FIN-04 | P0 | FIN-X（PD26-FIN-X → [PD34-X](../design/pages-04-finance.md)） | — | 获批汇率与双币 | AC-FIN-06 | 待定位；未验收 |
| FR-FIN-05 | P0 | FIN-P（PD26-FIN-P → [PD34-P](../design/pages-04-finance.md)） | BankPayoutController, PurchasingController | 应收应付及核销冲正 | AC-FIN-07 / AC-SUP-03 | 入口已定位；未验收 |
| FR-PAY-01 | P0 | FIN-B（PD26-FIN-B → [PD34-B](../design/pages-04-finance.md)） | BankPayoutController, BankPayoutManualReviewController | 真实PingPong拆并及银行 | AC-FIN-07 | 入口已定位；未验收 |
| FR-FIN-06 | P0 | FIN-C（PD26-FIN-C → [PD34-C](../design/pages-04-finance.md)） | ProfitReportJobController | 关账重开及版本 | AC-FIN-09 / AC-FIN-10 | 入口已定位；未验收 |
| FR-FIN-07 | P2 | FIN-L（PD26-FIN-L → [PD34-L](../design/pages-04-finance.md)） | — | P2总账非首发 | AC-FIN-12 | 待定位；未验收 |
| FR-FIN-02 | P0 | PROF（PD24-PROF → [PD35-O](../design/pages-05-profit.md)） | OrderContributionController, CostProfitReadinessController | 全成本口径与未知 | AC-FIN-12 / AC-ARCH-06 | 入口已定位；未验收 |
| FR-RPT-01 | P0 | PROF-D（PD24-PROF-D → [PD35-D](../design/pages-05-profit.md)） | SkuProfitPreviewController, OrderContributionController | 多店ASIN期间回钻 | AC-FIN-08 | 入口已定位；未验收 |
| FR-RPT-02 | P0 | PROF-P（PD24-PROF-P → [PD35-P](../design/pages-05-profit.md)） | ProfitReportJobController, BankPayoutController | 经营损益及资金流 | AC-FIN-08 / AC-ARCH-06 | 入口已定位；未验收 |
| FR-RPT-03 | P1 | PROF-I（PD24-PROF-I → [PD35-I](../design/pages-05-profit.md)） | ReleasedLotStockController, SupplierPerformanceController | 库存金额采购原币 | AC-FIN-01 / AC-SUP-06 | 入口已定位；未验收 |
| FR-RPT-04 | P0 | PROF-E（PD24-PROF-E → [PD35-E](../design/pages-05-profit.md)） | ProfitReportJobController | 下载重验及独立复算 | AC-FIN-09 / AC-FIN-11 | 入口已定位；未验收 |
| FR-AUTO-01 | P0 | OPS-R（PD28-OPS-R → [PD44-R](../design/pages-14-operations.md)）、OPS-C（PD28-OPS-C → [PD44-C](../design/pages-14-operations.md)） | ReplenishmentController, ReplenishmentPurchaseDraftController | 规则、人工确认 | AC-OPS-03 | 入口已定位；未验收 |
| FR-AUTO-02 | P0 | OPS-E（PD28-OPS-E → [PD44-E](../design/pages-14-operations.md)） | OperationsExceptionInsightsController, FinanceExceptionQueueController | 跨域待办授权 | AC-OPS-04 | 入口已定位；未验收 |
| FR-AUTO-03 | P1 | OPS-N（PD28-OPS-N → [PD44-N](../design/pages-14-operations.md)） | OperationsController | 统一通知及订阅 | AC-OPS-05 | 入口已定位；未验收 |
| FR-SYNC-01 | P0 | DATA-S（PD28-DATA-S → [PD45-S](../design/pages-15-data.md)） | OrdersSyncController, CatalogSyncController, FinancesSyncController | 30分钟启动独立于续页 | AC-PD-10 | 入口已定位；未验收 |
| FR-SYNC-02 | P0 | DATA-T（PD28-DATA-T → [PD45-T](../design/pages-15-data.md)） | SyncTaskMonitorController | 覆盖水位及新鲜度 | AC-PD-10 / AC-IAM-05 | 入口已定位；未验收 |
| FR-SYNC-03 | P0 | DATA-T（PD28-DATA-T → [PD45-T](../design/pages-15-data.md)） | OrdersSyncController, FinancesSyncController | 租约、重启、权限竞态 | AC-PD-10 / AC-ARCH-02 | 入口已定位；未验收 |
| FR-SYNC-04 | P0 | DATA-I（PD28-DATA-I → [PD45-I](../design/pages-15-data.md)） | BankPayoutController, SettlementReportController | 通用预览与逐行错误 | AC-OPS-07 / AC-OPS-10 | 入口已定位；未验收 |
| FR-SYNC-05 | P1 | DATA-L（PD28-DATA-L → [PD45-L](../design/pages-15-data.md)） | SyncTaskMonitorController, ProfitReportJobController | 脱敏日志及导出 | AC-OPS-10 / AC-FIN-11 | 入口已定位；未验收 |
| FR-MOCK-01 | P0 | DEMO（PD28-DEMO → [PD45-M](../design/pages-15-data.md)） | DemoController, DemoCoreController, DemoSyncController | 独立虚构及各状态 | AC-OPS-06 | 入口已定位；未验收 |
| FR-SYS-01 | P0 | SYS-M（PD29-SYS-M → [PD31-M](../design/pages-01-system.md)）、INST-T（PD29-INST-T → [PD32-T](../design/pages-02-instance.md)） | AuthController, LocalTeamController | 租户生命周期及已有账号加入 | AC-IAM-01 / AC-IAM-03 / AC-IAM-05 | 入口已定位；未验收 |
| FR-SYS-02 | P0 | SYS-P（PD29-SYS-P → [PD31-P](../design/pages-01-system.md)） | AuthController, PersonalSecurityController | 会话撤销及本机恢复 | AC-IAM-10 | 入口已定位；未验收 |
| FR-SYS-03 | P0 | INST-T（PD29-INST-T → [PD32-T](../design/pages-02-instance.md)）、INST-H（PD29-INST-H → [PD32-H](../design/pages-02-instance.md)）、INST-B（PD29-INST-B → [PD32-B](../design/pages-02-instance.md)） | — | 实例运维生命周期UI/API | AC-IAM-09 / AC-ARCH-03 | 待定位；未验收 |
| FR-SYS-04 | P0 | SYS-R（PD29-SYS-R → [PD31-R](../design/pages-01-system.md)） | LocalTeamController | 自定义RBAC及委派 | AC-IAM-04 / AC-IAM-06 | 入口已定位；未验收 |
| FR-SYS-05 | P0 | SYS-S（PD29-SYS-S → [PD31-S](../design/pages-01-system.md)） | AuthController, LocalTeamController | 资源字段导出任务授权 | AC-IAM-06 / AC-ARCH-03 | 入口已定位；未验收 |
| FR-SYS-06 | P0 | OPS-A（PD28-OPS-A → [PD44-A](../design/pages-14-operations.md)）、SYS-E（PD29-SYS-E → [PD31-E](../design/pages-01-system.md)） | OrdersRoleReviewController, FinancesRoleReviewController, CostSourceReviewController | 统一职责分离 | AC-PD-04 / AC-IAM-09 | 入口已定位；未验收 |
| FR-SYS-07 | P0 | SYS-A（PD29-SYS-A → [PD31-A](../design/pages-01-system.md)） | LocalTeamController, PersonalSecurityController | 跨域审计及脱敏 | AC-IAM-09 / AC-ARCH-03 | 入口已定位；未验收 |
| FR-SYS-08 | P1 | SYS-C（PD29-SYS-C → [PD31-C](../design/pages-01-system.md)）、SYS-E（PD29-SYS-E → [PD31-E](../design/pages-01-system.md)） | — | 字典参数附件授权 | AC-OPS-07 | 待定位；未验收 |
| FR-UI-01 | P0 | 全部适用页面/接口（横切） | — | 中英、状态、键盘与响应式 | AC-OPS-08 / AC-OPS-09 | 待定位；未验收 |
| FR-API-01 | P0 | 全部适用页面/接口（横切） | — | 逐接口OpenAPI/Orval及权限 | AC-OPS-10 / AC-ARCH-05 | 待定位；未验收 |

下一轮逐FR核查方法映射、Service/Repository、实际迁移、UI、专属测试及精确执行证据；映射FR末列验收条件与AC-PD-01～12。候选设计与外部真实性分开。参见 [页面合同](../design/navigation-and-page-states.md)、[IAM](../architecture/tenant-bootstrap.md)、[物理模型](../architecture/physical-data-design.md)。

## 第三轮 · SHOP-01～05、SYS-01～07 方法级静态审计（2026-12-04）

基线 [9c921e8fda79](https://github.com/kunlong-luo/merchivra/tree/9c921e8fda796d7661520e4a55a19d9d59cb0af9)。本轮深入12项P0，读取Controller注解/方法、关联Service/SQL、前端及部分测试方法；其余62项保留上轮入口级映射。路径均相对 /api/v1，现有端点和候选端点分列于 [API-001](../architecture/api-contracts.md)。以下是证据与缺口，不是完整覆盖或执行通过；未核代码、实际PG18和外部验收仍NOT_VERIFIED。

| FR | 实际接口及业务证据 | 前端 / 已核或待核测试入口 | 明确差距 |
|---|---|---|---|
| FR-SHOP-01 | GET/POST /seller-accounts；SellerAccountController.list 使用currentTenant；LocalSellerSetupService.createAccount 按Idempotency-Key创建、变更重放409 | SellerSetup.tsx；LocalSellerSetupServiceTest.accountReplayReturnsExistingWithoutDuplicateAudit、changedAccountPayloadCannotReuseIdempotencyKey | 生命周期更新/停用/归档、分页与指定店铺管理、跨租户主体冲突 |
| FR-SHOP-02 | POST /seller-accounts/{accountId}/marketplaces；GET /seller-marketplaces；addMarketplace检查region与tenant，复合冲突去重；MarketplaceReadController.marketplaces以OWNER/OPERATOR_READ SQL过滤 | SellerSetup.tsx；LocalSellerSetupServiceTest.wrongRegionMarketplaceIsRejectedWithoutWrite、repeatedMarketplaceInsertionDoesNotAppendAnotherAuditEvent | 多站点显式grant、站点状态及停用影响；MarketplaceReadControllerTest待深入 |
| FR-SHOP-03 | POST /seller-accounts/{accountId}/oauth/start、/oauth/verify、/oauth/revoke、/oauth/rotate-key；GET /oauth/status、/oauth/audit；GET /spapi/oauth/login及callback；PrivateSellerController独立status/audit/revoke | SellerConnections.tsx；SellerOauthStateGateTest.forgedCallbackCannotClaimStateOrExchangeCode；其他vault/verification/rotation测试待深入 | 对应权限码、连接与店铺生命周期区别、旧任务撤权fence、真实授权OFF |
| FR-SHOP-04 | /ads/marketplaces/{marketplaceId}/authorization、/profiles、/reports、/reports/{reportId}/review、/reviewed-costs；AdsReportService.capability返回DISABLED_PENDING_LOCAL_OWNER_AUTHORIZATION，仅MOCK/MANUAL_UNVERIFIED | AdsReportsPanel.tsx（前轮入口）；Ads专属测试待核 | 真实独立Ads授权、Profile权属、收费证据及授权版本 |
| FR-SHOP-05 | GET /seller-accounts Owner；GET /seller-marketplaces按店铺读取；AuthController.me/active-tenant仅身份/租户选择 | SellerConnections.tsx选单店；TeamWorkspace.tsx选单店；auth.ts | 多店筛选及跨站点汇总、明确动态scope、用户偏好；不把筛选当授权 |
| FR-SYS-01 | GET /auth/me；POST /auth/active-tenant；GET/POST /team/invitations、GET /team/members、POST /auth/invitations/accept；LocalTeamService.invite/accept拒绝已有local_credential登录名并新建app_user/credential/membership | TeamWorkspace.tsx、lib/team.ts；TenantAccessServiceTest.onlyAllowsSwitchToAuthorizedTenant、revocationDoesNotTrustCachedSessionSelection | 已有用户认证后加入、新租户生命周期、旧上下文拒绝 |
| FR-SYS-02 | GET /auth/csrf、/auth/me；POST /auth/password；LocalPasswordService复用credential版本；CredentialVersionFilter重验；前端login/logout调用已有路径 | PersonalSecuritySettings.tsx、lib/auth.ts；CredentialVersionFilterTest.outdatedVersionInvalidatesSessionAndNeverInvokesApplication、currentVersionPassesButDatabaseFailureDoesNot | 密码专项已另有合成证据，本机回执仍缺；会话列表/单独撤销、租户授权版本 |
| FR-SYS-03 | LocalAdminBootstrap.run初始化Owner；未定位实例租户生命周期Controller | 现有配置/CLI路径保留；实例UI/API与备份控制测试待查 | 实例管理员身份及受控租户目录、暂停/恢复；备份恢复不隐含业务读 |
| FR-SYS-04 | POST /team/invitations（role缺失默认OWNER）、/team/members/{id}/reviewer、/revoke；LocalTeamService仅OWNER/OPERATOR_READ邀请、SECURITY_REVIEWER独立管理 | TeamWorkspace.tsx及team.ts仅两类邀请；LocalTeamServiceTest.neverEnableReviewerInOwnAccountViaClientInput | 自定义角色、授权字典、显式最小权限、可委派范围与授权版本 |
| FR-SYS-05 | TenantAccessService.currentTenant/currentReadTenant；ReadOnlyStaffGuardFilter白名单；MarketplaceReadController租户/店铺条件 | ReadOnlyStaffGuardFilterTest.staffCanOnlyReachReadOnlyScopedApi、crossTenantOwnerCannotAuthorizePrivilegedStaffTenant | currentTenant/currentReadTenant对失效选择均可回退首个允许租户，须明确上下文/版本；不等同已发现可利用越权。字段/导出/任务统一授权待补 |
| FR-SYS-06 | OrdersRoleReviewController及FinancesRoleReviewController：申请/approve/reject/revoke；现有独立角色证据链 | SellerConnections.tsx；OrdersRoleReviewServiceTest.reviewerCannotApproveOwnRequest、independentReviewerIsRequiredAndNeverAutoGrantsRole | 跨域审批资格与版本统一；财务专项仍独立，不能以角色合并绕过 |
| FR-SYS-07 | LocalTeamService写local_team_audit；LocalSellerSetupService写local_setup_audit；V126密码审计；GET /seller-accounts/audit及各连接audit | SellerSetup.tsx、SellerConnections.tsx；LocalSellerSetupServiceTest.accountReplayReturnsExistingWithoutDuplicateAudit | 跨域审计查询、可见范围、拒绝/敏感字段脱敏，其他审计测试待核 |

原有直接JdbcTemplate路径与复合FK复用，不因设计引入新ORM。基线前轮V2/V3/V15/V16/V126物理核查见DATA-003；本轮未审完整迁移。API候选、授权不变量及专项负例见IAM/SEC/QA。后续仍需逐FR对应实际前端、查询/事务、全量测试与运行结果。12项是深入静态审计范围，不能计作实现或验收完成率。



## 第四轮 · CAT/ORD/INV/FBM/SYNC 24项需求详细差距（2026-12-04）

基线 [cfb60ec997dc](https://github.com/kunlong-luo/merchivra/tree/cfb60ec997dcf22ad7cec1b57e6cdf9f8b4baabf)。读取现有Controller方法映射、部分Service/SQL/调度器及测试方法；UI依据前轮Git Tree定位，本轮未逐组件审阅；完整迁移、运行与真实外证未核。CAT-04/05为缺口定位而非已有方法审计。累计36/74项已进入详细差距审查（不是实现率）；其余38项入口级。路径相对/api/v1；mp表示内部seller_marketplace UUID，非外部Amazon站点字符串。

| FR | 实际接口/服务证据 | 关联UI及测试入口/方法 | 待完善及限制 |
|---|---|---|---|
| FR-CAT-01 | GET/POST /catalog/skus；PATCH /catalog/skus/{id}；ProductCatalogService.create，edit锁SKU、在用状态限制，INSERT冲突409 | CoreWorkspace.tsx（候选关联）；SKU专项测试待定位 | 规格、单位、图片与共享主数据权限；不可硬删历史 |
| FR-CAT-02 | GET /seller-marketplaces/{mp}/listings/page；/catalog-sync/{mp}/{stream}/start及step；CatalogSyncService按tenant/mp/seller_sku upsert，保留较新时间 | CatalogSyncPanel.tsx；MarketplaceReadControllerTest.v87ListingPageEnforcesTypedFiltersBeforeDatabaseReads、v87AsinPageIsIndependentFromSellerSkuAndChecksCursorScope | 多店集合游标、真实目录核证、等时/缺时间冲突审查 |
| FR-CAT-03 | POST/DELETE /catalog/listings/{listingId}/map；ProductCatalogService锁Listing、结束旧ACTIVE区间、追加映射版本及catalog_change_audit | CoreWorkspace.tsx（关联待核）；映射专项测试待查 | 旧版本CAS、有效期重叠及历史订单归属，映射不改平台事实 |
| FR-CAT-04 | ProductCatalogController.NewSku仅internalSku/displayName；本轮未定位分类/单位专属接口 | 未定位专属页面/测试 | 分类树循环、单位/包装版本、引用保护 |
| FR-CAT-05 | 单SKU创建及编辑已定位；未定位批量模板/预览提交入口 | 未定位专属页面/测试 | 批量staging、逐行错误、幂等、版本及权限 |
| FR-ORD-01 | GET /orders-sync/{mp}、POST /start、/step；OrdersSyncService按tenant/mp/external_order_id upsert及source_updated_at条件，lease epoch | OrdersSyncPanel.tsx；OrdersSyncServiceTest.foreignMarketplaceIsNeverReadFromSource、OrdersSyncRevocationFenceTest.revokedAfterFetchCannotWriteOrdersOrAdvanceCursor | 真授权关闭、等时版本冲突、分店增量与历史隔离 |
| FR-ORD-02 | GET /seller-marketplaces/{mp}/orders/page、/orders/{orderId}/items | CoreWorkspace.tsx；MarketplaceReadControllerTest.v86CursorNeverAuthorizesOtherMarketplaceOrTamperedValues | FBA/FBM独立筛选、多店稳定排序、订单详情完整字段权限 |
| FR-ORD-03 | GET/POST /finance/marketplaces/{mp}/events/{eventId}/refund-items；/return-intakes及attest/reject；refund-cost-readiness | RefundReviewPanel.tsx、LocalReturnIntakePanel.tsx；RefundItemReviewServiceV201Test、CustomerReturnIntakeServiceTest（文件定位） | 取消/退款/退货独立事件、退款先到与外证、不得仅退款回转COGS |
| FR-ORD-04 | MarketplaceReadController.OrderView含fulfillmentStatus；退款、财务证据独立接口 | CoreWorkspace.tsx；OrdersSyncServiceTest及退款测试入口 | 完整三维状态DTO/历史与乱序、相同时间冲突负例尚待核 |
| FR-ORD-05 | OrdersSyncService.FIRST_WINDOW=24小时；start只收内部mp，不接历史窗；单tenant/mp job冲突去重 | OrdersSyncPanel.tsx；OrdersSyncDueLeaseRecoveryTest.pollsExpiredRunningLeaseForFencedReclaimWithoutEarlyTakeover | 全合法历史回补、独立覆盖账本和水位；首次24h不等于全部历史 |
| FR-ORD-06 | GET /finance/marketplaces/{mp}/orders/{orderId}/contribution-preview、/cost-readiness | OrderContributionPanel.tsx、OrderCostReadinessPanel.tsx；OrderCostEngineTest（文件定位） | 实际批次/全成本、退款及结算、字段权限；净利润仍null |
| FR-INV-01 | GET /seller-marketplaces/{mp}/inventory/fba/page；CatalogSyncService写fba_inventory_observation，source_observation_key去重 | CoreWorkspace.tsx、CatalogSyncPanel.tsx；MarketplaceReadControllerTest.v88InventoryPageRejectsUnboundedAndInvalidQualityOriginOrControlCharacters | 最新快照分桶、真实数据及跨店授权 |
| FR-INV-02 | /purchasing/warehouse-alerts/{warehouseId}/advice、policies、findings及/scan、/findings/{id}/state | WarehouseAlertsPanel.tsx；WarehouseStockAlertServiceTest（文件定位） | 本地与FBA预警范围区分；过期/缺失不误报缺货，通知待核 |
| FR-INV-03 | MarketplaceReadController.InventoryView含quality，inventoryPage过滤；CatalogSyncService独立观测 | CoreWorkspace.tsx；v88质量过滤测试方法 | ZERO/UNKNOWN/STALE/CONFLICT完整质量与来源回钻待核 |
| FR-INV-04 | /purchasing/lot-locations/warehouses/{warehouseId}/bins/page、/receipts/{receiptId}/pieces/page、split/move；released-lots位置 | ReceiptLotLocationPanel.tsx、ReleasedLotStockPanel.tsx；ReceiptLotLocationServiceTest（文件定位） | 多仓独立grant、隔离批次与3PL映射；共享资源不可由店铺读推导 |
| FR-INV-05 | GET/POST /purchasing/warehouse-operations；WarehouseStockOperationService锁tenant及有序库存行、写movement；lot-lifecycle actions/history | ReleasedLotStockPanel.tsx、LotLifecyclePanel.tsx（关联）；WarehouseStockOperationServiceTest.foreignDestinationWarehouseCannotCreatePartialTransfer、exactReplayReturnsPriorOperationWithoutPostingAgain、genericCountCannotErasePositionedAvailableStock | 申请/独立审核/执行/冲正状态和双端仓库权限，真实调拨证据 |
| FR-INV-06 | /purchasing/released-lots/warehouses/{warehouseId}/positions/page、/receipts/{receiptId}/allocation；/fba/marketplaces/{mp}/shipments/in-transit | ReleasedLotStockPanel.tsx、FbaInboundPanel.tsx；ReleasedLotStockServiceTest.cannotPickMoreThanPositionedAndNonExpiredLots | 本地/3PL/FBA/在途独立余额及跨阶段守恒；不得简单相加 |
| FR-INV-07 | released-lots /putaway、/picks、pick-preview；ReleasedLotStockService写pick/line/event；订单cost-readiness及refund-cost-readiness | ReleasedLotStockPanel.tsx、RefundCostReadinessPanel.tsx；ReleasedLotStockServiceTest.fifoFefoPickDecrementsOnePositionAndGlobalOutboundAtomically | 实发与订单行/店铺/批次唯一关联及外证；现有拣货排序不等于财务计价获批 |
| FR-FBM-02 | GET/POST /finance/marketplaces/{mp}/events/{eventId}/return-intakes/{intakeId}/wms-reconciliation；WmsReturnReconciliationService要求ATTESTED_LOCAL及仓库锁，记录独立观测 | WmsReturnReconciliationPanel.tsx；WmsReturnReconciliationServiceTest.allDiscrepancyKindsStayQuarantined、v2DetachedEd25519SignatureBindsLocalAndObservedAndIdentity | 3PL供应商未定，实际库存/发货/费用只读契约缺失；签名不证明物理实收 |
| FR-SYNC-01 | OrdersSyncScheduler.poll仅due(10)→step，默认30000ms；Catalog/Finances scheduler注解默认10000/60000ms；现有start/step | OrdersSyncPanel.tsx、CatalogSyncPanel.tsx；OrdersSyncModesTest.scheduledJobsNeverCrossMockAndLiveModes | 30分钟新增量计划触发独立于续页，缺口不能以轮询频率冒充实现；开关仍OFF |
| FR-SYNC-02 | GET /operations/sync-tasks；SyncTaskMonitorService汇总任务/状态/lease expired/更新时间 | SyncTaskMonitorPanel.tsx；SyncTaskMonitorServiceTest.everySourceSelectIsTenantScopedAndNeverQueriesSecretFields、rejectsUnsupportedFiltersAndOversizedRequestsBeforeSql | 细粒度店铺/来源权限、覆盖/新鲜度、历史全库分页及动作 |
| FR-SYNC-03 | OrdersSyncService窗口、generation、lease_epoch/owner/expires、last_safe_watermark；CatalogSyncService写page_commit及fencing；due包含过期RUNNING | OrdersSyncPanel.tsx；OrdersSyncDueLeaseRecoveryTest.pollsExpiredRunningLeaseForFencedReclaimWithoutEarlyTakeover、OrdersSyncRevocationFenceTest.revokedAfterFetchCannotWriteOrdersOrAdvanceCursor | 统一stream/run历史及独立backfill；逐事务/迁移及ABA跨域回归待核 |
| FR-SYNC-04 | POST /finance/marketplaces/{mp}/bank-payout-imports/{statementRef}；SettlementReportController只读报告/明细/映射预览 | ManualBankPanel.tsx、SettlementReportsPanel.tsx；BankPayoutImportServiceTest、SettlementReportImportServiceTest（文件定位） | 通用导入预览/确认、staging权限、AV/大小、逐行错误；不能把报告GET当上传接口 |
| FR-SYNC-05 | GET /operations/sync-tasks；/finance/marketplaces/{mp}/profit-reports 创建、step/resume、audit、export.csv | SyncTaskMonitorPanel.tsx、PeriodProfitReportPanel.tsx；SyncTaskMonitorServiceTest（上述方法） | 通用脱敏API日志与导出任务、下载授权版本、缓存隔离；非全量实现证明 |

本轮测试仅阅读列出的具体方法名/部分文件入口，未执行，未证明完整测试通过。API、同步计划、流程及验收候选详见[API-001](../architecture/api-contracts.md)、[同步契约](../architecture/sync-stream-contract.md)、[业务流程](../product/core-flows.md)、[QA](acceptance.md)。



## 第五轮 · PO/PROC/FBA/LOG/ADS 12项详细差距（2026-12-04）

基线 [8f048116e762](https://github.com/kunlong-luo/merchivra/tree/8f048116e762c3e188673f388a76bb3dae32be5f)。累计48/74项详细差距（含未定位专属入口），其余26项仍入口级。核对Controller映射、部分Service/SQL及具体测试方法，UI仅关联既有文件入口，未逐组件或全迁移核验。所有新增设计PROPOSED；以下不是运行、真实外证或完整实现证明。路径相对/api/v1，mp为内部站点UUID。

| FR | 已核接口与业务证据 | UI关联及测试方法/入口 | 差距与限制 |
|---|---|---|---|
| FR-PO-01 | /purchasing/suppliers、/suppliers/page、/orders、/orders/page、/orders/{id}及submit/approve/cancel/receive；PurchasingService校验tenant内ACTIVE供应商/SKU、原币及不同Owner审批 | PurchasingWorkspace.tsx；PurchasingWarehouseReceiptTest.draftCannotReceiveOrCreateWarehouseMovement | 供应商详细档案、受控编辑/停用、审批资格、采购变更版本及共享资源权限 |
| FR-PO-02 | /purchasing/planning/supplier-rules、/warehouses/{id}/recommendations/page、/plans、/plans/{id}/convert或cancel；SupplierPurchasePlanService记录MOQ、包装倍数、交期、价格原币及计划 | SupplierPurchasePlanningPanel.tsx；SupplierPurchasePlanServiceTest.cartonRoundingUsesMaximumOfSuggestionAndMoq、staleEvidenceCannotCreatePlanOrPurchaseOrder、exactIdempotentPlanReplayDoesNotInsertOrMakePurchaseOrder | 多仓共享采购需求、防重复规划、批准后人工下单；预计成本非已发生 |
| FR-PROC-02 | PurchasingService.Order.currency及RequestedLine.unitCost；CostSourceReviewService为MANUAL_INVOICE等费用元数据及独立内部审核，明确非核实发票；本轮未定位专属供应商应付/发票/付款Controller | PurchasingWorkspace.tsx关联；付款/发票测试待定位 | 账期、发票行、部分预付/尾款/核销、银行独立凭证、原币CNY/USD及FX。采购价格不是付款事实；现有手工成本源要求Marketplace币种，不能直接接收CNY→USD跨币成本 |
| FR-PO-03 | /purchasing/orders/{id}/receive、/supplier-asns/orders/{orderId}及ship/cancel/eta、/quality/receipts/{receiptId}/inspect、/receipt-batches/{receiptId}/release；receipt/ASN event及库存流水现有事务路径 | SupplierAsnPanel.tsx、PurchaseQualityPanel.tsx、ReceiptBatchPanel.tsx；PurchasingWarehouseReceiptTest.linkedAsnReceiptNeverExceedsSupplierDeclaredRemainingUnits、linkedAsnReceiptWritesSourceAndAuditWithTheSameTransaction；PurchaseQualityServiceTest.inspectionMustAccountForEveryPhysicalUnit、newV46HeldReceiptQcDoesNotCreditOrDebitUsableStock | 实际签收、批次质检放行及异常审批，多仓独立权限、全量迁移待审 |
| FR-PO-04 | /purchasing/quality/inspections/{id}/returns、/returns/{id}/dispatch或cancel；/lot-supplier-returns及/{id}/receipt；/disputes/claims及variances；SupplierDisputeService独立Owner审核 | SupplierDisputesPanel.tsx、PurchaseQualityPanel.tsx；PurchaseQualityServiceTest.supplierReturnCannotExceedQuarantinedQuantityOrDoubleDebitStock、returnDispatchIsIdempotentAndNeverWritesStockMovement；SupplierDisputeServiceTest.discrepancyCannotCloseBeforeIndependentReview | 退货物流/签收与供应商贷项或退款分离，实际退款核销与冲正待核 |
| FR-PO-05 | /purchasing/delivery/summary、/lines/page、/overview；/supplier-performance/scorecards/page及followups/page | PurchaseDeliveryPanel.tsx、SupplierPerformancePanel.tsx；SupplierPerformanceServiceTest.scoreCannotBeInventedFromMissingOrSmallSamples、scorecardsNeverUseAnotherTenantOrForeignUrls | 原币采购额、未交及样本覆盖、权限回钻；指标口径待审 |
| FR-FBA-01 | /fba/marketplaces/{mp}/shipments及dispatch/receipts/review/variances/reconcile；FbaInboundService parent锁与状态流转，只接受MOCK/MANUAL_UNVERIFIED；/shipments/{id}/purchase-links及confirm/revoke，FbaPurchaseLinkService要求不同Owner及显式ASN同采购行 | FbaInboundPanel.tsx、FbaPurchaseLinkPanel.tsx、FbaPurchaseReconciliationPanel.tsx；FbaInboundServiceTest.reconciledShortfallsAreNotStillInTransit、v92ShipmentCursorBoundToMarketplaceSearchAndState；FbaPurchaseLinkServiceTest.unverifiedAndMissingProofCannotBeProposed | 真Amazon货件/入仓/差异外证，采购关联不等于实物送达或成本认证 |
| FR-FBA-02 | FbaPurchaseLinkController关联采购行/ASN；/finance/marketplaces/{mp}/cost-sources/{sourceId}/allocations及decision/periodization-preview/audit；CostAllocationService同原币校验、单活跃分摊、APPROVED_UNVERIFIED | FbaPurchaseLinkPanel.tsx及财务工作区关联；CostAllocationEngineTest（入口定位） | 海运订舱/船次/提单/箱柜/承运商及真实发票专属入口未定位；重量体积/数量/金额分摊未批；CNY采购与USD费用不可直接相加 |
| FR-LOG-01 | 已有SupplierAsn ETA与FBA shipment事件；未定位专属承运商/运输单Controller | SupplierAsnPanel.tsx、FbaInboundPanel.tsx关联；物流专属测试待定位 | 承运商档案、追踪号及里程碑、来源和时区、手工或合法只读文件；不假设实时跟踪 |
| FR-LOG-02 | 前轮WmsReturnReconciliationController；本轮CostSourceReviewService支持MANUAL_CARRIER等原币费用声明（需Marketplace同币），CostAllocationController分摊；均非真实3PL实发/账单 | WmsReturnReconciliationPanel.tsx、财务工作区关联；WmsReturnReconciliationServiceTest（前轮方法证据）、CostSourceReviewServiceTest（入口） | 美国3PL未定，拣包/实际发运/尾程签收/仓租及退货费用来源、按订单归属与防双扣 |
| FR-ADS-01 | /ads/marketplaces/{mp}/authorization、profiles、reports、reports/{id}/review、reviewed-costs；AdsReportService仅MOCK/MANUAL_UNVERIFIED，Profile/报表原币须等于站点，daily包含日期/活动/花费；/finance/marketplaces/{mp}/ads-spend及attributions | AdsReportsPanel.tsx、AdSpendPanel.tsx；AdsReportServiceTest.validatesCurrencyAndPerDateCampaignUniqueness、consentProtocolIsAdsOnlyAndNeverReusesSpapiEndpoint；AdSpendAttributionEngineTest.cannotDoubleAssignOrExceed100Percent | 独立Ads授权、官方报表原件/收费账单及与Finances去重，不能内部审核冒充外证 |
| FR-ADS-02 | AdsReportService.CostInput仅日期/campaignReference/spendAmount；AdSpendAttributionService手工source及SKU份额preview | AdsReportsPanel.tsx、AdSpendPanel.tsx关联；AdSpendAttributionEngineTest.partialAndUnknownAreNotMistakenForZeroSpend | 曝光/点击/广告归因销售/窗口与口径、ACOS/TACOS分析待实现或核查；不自动竞价 |

具体接口、财务来源及流程规则见[API-001](../architecture/api-contracts.md)、[业务流程](../product/core-flows.md)、[财务口径](../product/finance-rulebook.md)、[QA](acceptance.md)。本轮未执行新增验收、未读取真实凭证或访问第三方API。



## 第六轮 · COST/FIN/PAY/RPT 17项详细差距（2026-12-04）

基线 [012f1aa526a6](https://github.com/kunlong-luo/merchivra/tree/012f1aa526a685f96b69a7a9d9f5e1ccdce96efe)。累计65/74项详细差距审查（包括未定位专属入口），其余9项仍入口级。核对Controller映射、部分Service/Engine/SQL和具体测试方法；UI依据既有入口关联，未逐组件审核；迁移仅既有文档和测试线索，未逐DDL/实跑。路径相对/api/v1，mp为内部站点UUID。P2总账只设计边界，不提升首发范围。

| FR | 已核实际代码与接口 | 测试方法/入口（未执行） | 待补与不可越界 |
|---|---|---|---|
| FR-COST-01 | GET/POST /catalog/skus/{skuId}/costs；SkuCostService.add保留原币、锁现行版本、结束旧区间并追加；OrderCostReadinessService按业务日选有效版本 | OrderCostEngineTest入口；SKU成本专项测试待核 | 历史SKU单位成本为参考，不等于实际批次采购/头程；完整迁移及历史分页待核 |
| FR-COST-02 | /finance/marketplaces/{mp}/cost-sources及batch/review/audit；identity-check/shared-settlement-lines、collision-cases、settlement-line-links、settlement-attribution；CostProfitReadinessService按category/currency汇总声明及APPROVED_UNVERIFIED | CostProfitReadinessServiceTest.originalCurrencyAggregationCannotBecomeVerifiedProfit、v183PeriodGateIsUnpagedAndNeverPromotesLocalEvidenceToProfit | 全费用来源、外部签发及行级权属、跨币、待分摊池及重复扣费；无来源不等于0 |
| FR-COST-03 | /cost-sources/{sourceId}/allocations及decision/periodization-preview/audit（前轮）；CostAllocationEngine守恒及互斥 | CostAllocationEngineTest.partialAndCompleteOriginalCurrencyExpensesMustConserveMoney、failOnOverAllocationDuplicatesAndMixedDimensions、separateSourceAndAllocationOwnersMustReview | 真实费用、获批分摊规则、来源跨维度唯一归属；内部审批不是真实费用 |
| FR-COST-04 | /orders/{orderId}/cost-readiness、/refund-cost-readiness、/period-refund-profit-guard/{jobId}；OrderCostReadinessService不扣实际COGS；RefundCostReadinessService/RefundCogsReversalGateV197拒绝无独立外证的回转 | RefundCogsReversalGateV197Test.reviewedBalancedManualRestockStillCannotReleaseCogs、differentEventCannotReuseSameOrderAndSameSignedRefund；CostAllocationEngineTest.splittingOriginalSaleRangeForRefundConservesItsOriginalCost | 原销售批次/实际实发/费用证据及计价政策；实际退款COGS未解锁 |
| FR-COST-05 | /profit-reports/{jobId}/audit及/capture-verification/{jobId}；ProfitCaptureVerifierV194重算持久订单/SKU指纹，区分历史legacy；现有V193冻结保护 | ProfitCaptureFingerprintV194Test.legacyOnlyHashNeverBecomesNewEvidence、independentlyRecomputedFingerprintDetectsAmountsAndMissingSku；ProfitSnapshotImmutabilityV193Test.allFourV64FinancialEvidenceTablesHaveDatabaseMutationGuards | 更正事件、影响范围、重算新版本、冻结原结果；指纹不是外部认证 |
| FR-FIN-01 | /finance/marketplaces/{mp}/events、buckets、events/{id}/breakdowns；manual-events/review；/finances-sync/{mp}/start、step，FinancesSyncService持久job/page_commit/lease | Finances相关测试待深入；CostProfitReadinessServiceTest作用域测试 | 真Finances授权及完整原始交易；区分手工、外部事实、冲正/乱序，不重复营收 |
| FR-FIN-03 | /settlements/page、/{id}/candidates/page、preview、events关联；/reports/{id}/lines、finance-comparison、category-mapping-drafts/preview；来源碰撞/归属接口 | BankPayoutComparisonServiceTest.comparingBankUsesTenantSiteExactSettlementRefAndNeverBankCredentials；结算专项测试待深入 | Orders/Finances/Reports三方差异，交易/结算行唯一关联，真实原件核证；无法关联hold |
| FR-FIN-04 | BankPayoutImportService保存credit/fee/declared_fx_rate及原币；BankPayoutComparisonService不把未知FX作为1；SkuProfitPreviewService单Marketplace币种 | SkuProfitPreviewEngineTest.preventsMixedCurrenciesAndIncorrectSourceArithmetic；BankPayoutComparisonServiceTest.classificationIsAlwaysManualAndConservative | 通用历史汇率来源、币种方向/日期/精度及双币冻结视图未定位专属合同；实际换汇损益独立，DEC-08开放 |
| FR-FIN-05 | /bank-payout-imports/{statementRef}及entries，/reports/{id}/manual-bank-review；采购前轮保留原币但未定位通用应付/收付/核销专属Controller | BankPayoutImportServiceTest、BankPayoutManualReviewServiceTest入口 | 供应商/服务应付、预付、部分收付、关联冲正，不能将平台结算当实际资金 |
| FR-PAY-01 | /reports/{id}/bank-comparison；BankPayoutImportService记录文件SHA、statementRef、entryRef、settlementRef、valueDate、币种、credit、fee及申报FX；BankPayoutComparisonService保守金额对照 | BankPayoutComparisonServiceTest.bankImportUsesOwnerSessionScopeNotBrowserTenantOrBankAccount | PingPong原件/合法API未核，余额/reserve/fee/FX/提现/银行拆并与权属缺口，内部对照非独立到账认证 |
| FR-FIN-06 | /profit-reports创建、step/resume/audit；ProfitReportJobService冻结订单cohort，按批读取source而非全局快照；V193/V194保护及重算 | ProfitReportJobServiceTest.exportRejectsUnfinishedJobsAndNeverQueriesLiveFinances；ProfitSnapshotImmutabilityV193Test.isolatedPg18TestDoesNotWriteOrDeleteHistoricalFinancialRows | 报表冻结不等于财务关账；全局一致性、期间hold、审批重开与更正待设计；不得正式过账 |
| FR-FIN-07 | 已核现有finance事件/结算/预览接口，不等于总账；本轮未定位总账科目/凭证/账簿专属Controller | 专属测试/页面未定位 | P2独立法定会计范围、复式凭证、政策与专业评审，不纳入首发 |
| FR-FIN-02 | /cost-profit-readiness、/cost-waterfall-preview/{jobId}、订单contribution-preview；PeriodProfitWaterfallV188明确V64贡献减V92内部未验证成本敏感度，实际净利润门禁 | PeriodProfitWaterfallV188Test.fullCostWaterfallIsArithmeticSensitivityNotRecognizedNetProfit、aV64BlockedOrderCannotBeDisguisedAsWholePeriodProfit、zeroOrdersOrUnknownExpenseIsNotZeroRealCost | 全成本净利润需要DEC及真实费用/资金/退款COGS，当前realizedNetProfit=null |
| FR-RPT-01 | /sku-profit-preview及export.csv、/orders/{id}/contribution-preview；SkuProfitPreviewService/Engine单币、排除未核成本；已有多SKU贡献服务入口 | SkuProfitPreviewEngineTest.aggregatesSignedFeesOnlyForSingleSkuFullyReviewedOrders、pageCompletenessIsSeparateFromFinancialSourceCompleteness；MultiSkuContributionServiceTest入口 | SKU/ASIN/订单行/跨店同口径与未分配池，不能将同一费用重复聚合 |
| FR-RPT-02 | /profit-reports、/cost-waterfall-preview/{jobId}及/business-overview/export.csv（来源质量而非财务报表）；V64冻结原币已知贡献 | PeriodProfitWaterfallV188Test.unfinishedJobAndUnprocessedOrdersNeverCreateWholePeriodSensitivity、localCollisionAndOtherCurrenciesBlockProfitProjection | 日周月年经营损益和资金流分开，双币、期间完整度；管理报表非法定财报 |
| FR-RPT-03 | /catalog/skus/{skuId}/costs及前轮仓库/采购/FBA在途接口；未定位已核库存估值专属报表 | OrderCostEngineTest、ReleasedLotStockServiceTest入口 | 实际批次成本及数量、在途金额、付款分列；DEC-06未批不得显示已核库存价值 |
| FR-RPT-04 | /profit-reports/{jobId}/export.csv、audit、capture-verification；ProfitReportJobService持久extractSha256/capture fingerprint；SkuProfitPreviewController另有即时导出 | ProfitReportJobServiceTest.csvEscapesFormulaLikeSkuAndPreservesBlockedNullAmounts、exportRejectsUnfinishedJobsAndNeverQueriesLiveFinances；ProfitCaptureFingerprintV194Test.interruptedAndBlockedCohortsCannotYieldProfitBaseline | 导出重验grant/字段、统一报表版本及来源截止、冻结与即时结果区分，重算不覆盖原结果 |

相关前端入口以上轮/历史RTM为索引，不将文件名关联冒充页面验收。详细候选见[财务口径](../product/finance-rulebook.md)、[API](../architecture/api-contracts.md)、[业务流程](../product/core-flows.md)与[QA](acceptance.md)。本轮无代码变更、无外部API调用、无新测试执行。



## 第七轮 · DASH/AUTO/MOCK/SYS-08/UI/API 9项详细差距（2026-12-04）

基线 [2ba0c416e5ad](https://github.com/kunlong-luo/merchivra/tree/2ba0c416e5ad641164faf4ef25c601ad05774a6b)。本轮核对Controller映射、部分Service/SQL/调度与测试方法、Next入口/路由/导航/传输及生成配置。全量74项均有详细差距记录（包括未定位专属入口），非实现率、非完整运行或逐DDL验证。路径相对/api/v1，mp为内部站点UUID。

| FR | 实际代码和接口证据 | UI/测试方法（未执行） | 待完善 |
|---|---|---|---|
| FR-DASH-01 | GET /business-overview、/export.csv；BusinessOverviewService按tenant逐Marketplace读全库来源质量、订单/Listing/库存观测、V64报告；不跨币重算或聚合 | BusinessOverviewWorkspace.tsx；BusinessOverviewServiceTest.ownerOverviewReadsFullCanonicalTablesNotUiFirstPageOrDemo、moreThanHundredMarketplacesFailInsteadOfOmittingTheRemainder、ownerControllerScopesBothJsonAndCsvToServerSelectedTenant | 授权店铺集合与字段、统一日期/币种过滤，真实利润门禁、来源时间及有界全库分页；不能把质量CSV当损益表 |
| FR-DASH-02 | GET /operations/summary、/findings/page；/exception-insights/marketplaces/{mp}及history；BusinessOverviewService提供逐站点质量和报告而非完整经营趋势 | BusinessOverviewWorkspace.tsx、OperationsWorkspace.tsx；BusinessOverviewServiceTest.csvReusesV64FormulaSafeEncoderAndNeverForgesUnknownContribution、OperationsExceptionInsightsServiceTest.driftAlwaysTakesPrecedenceEvenWhenLocallyResolved | 日周月趋势/上期同口径、无基数不造增幅、同筛选回钻及授权待办 |
| FR-AUTO-01 | /replenishment/marketplaces/{mp}/policies、demand-signals、supplier-quotes、priorities、suggestions及purchase-drafts；/operations/marketplaces/{mp}/rules；OperationsScheduler默认900000ms扫描，不是订单增量启动 | Replenishment相关工作区、OperationsWorkspace.tsx；ReplenishmentDecisionTest.unknownIsNotZeroStock、staleOrFutureOrNullTimeNeverGeneratesPurchaseQuantity；ReplenishmentPurchaseDraftServiceTest.secondRequestKeyForSameObservationCannotProduceAnotherOrder | 规则版本、来源新鲜度及试算、人工确认，防重复采购，不自动修改平台 |
| FR-AUTO-02 | /operations/findings/page、summary、scan、findings/{id}/state/claim/release/snooze/unsnooze及attention-audit；OperationsAutomationService tenant锁、同源键去重及CLEARED再OPEN；exception-insights priority/history | OperationsWorkspace.tsx；OperationsAutomationServiceTest.scansSerializeTenantAndWriteNoSellerDataOrAmazonRequests、foreignFindingIsInvisibleAndDoesNotMutate、repeatedDoneIsIdempotentAndCreatesNoAudit；OperationsExceptionInsightsServiceTest.mandatoryHumanEvidenceGatesPrecedeBalancedAssignment | 跨域待办统一来源引用而非另造状态；认领不是授权或独立审批资格；细粒度资源、复核/重开、原始异常不被关闭按钮覆盖 |
| FR-AUTO-03 | 现有findings/claim/snooze及摘要是任务基础；Git Tree未定位专属Notification/Subscription类 | OperationsWorkspace.tsx关联；OperationsAutomationServiceTest.genuineTransitionWritesScopedAudit | 独立站内收件箱、订阅、已读/未读、去重、撤权后不可见；外部推送渠道未批 |
| FR-MOCK-01 | /demo/accounts/orders/listings/inventory/fba/overview、core-status、sync-runs；/demo/sandbox/{mp}/replay、pages/advance；DemoCoreImporter固定虚构tenant，SandboxSyncService允许当前tenant的LOCAL-/UNCONFIGURED站点写合成事实，开关conditional | PagesDemo.tsx、App.tsx模拟sync入口；DemoCoreImporterTest.rejectsCrossTenantOrUnknownSellerSource、rejectsNegativeInventoryAndNonMockModes；DemoSyncServiceTest.sameIdempotencyKeyDoesNotWriteSnapshotTwice、failedSimulationRecordsStatusWithoutChangingSnapshot | LOCAL/UNCONFIGURED不证明数据库无真实数据；目标隔离disposable环境，禁止持久真实库运行合成导入/回放，不以MOCK通过真实验收 |
| FR-SYS-08 | /operations/marketplaces/{mp}/rules及规则审计；/finance/marketplaces/{mp}/classification-rules（前轮）；/purchasing/lot-proof-files/{proofId}上传/metadata/download；LotProofBinaryService tenant+proof、原件SHA、AV及下载审计 | OperationsWorkspace.tsx及既有附件界面关联；LotProofBinaryServiceTest.checksActualByteMagicNotFilenameOrMimeHeader、scannerFailureMustRefuseProofBeforeAnyTenantQueryOrByteInsert、downloadWritesActorTenantProofFileAndDigestBeforeReturningBytes | 租户参数/枚举/字典、版本及语言标签、通用受控文件入口待设计；不得通过任意字典绕过财务枚举、授权、扫描或秘密边界 |
| FR-UI-01 | Next app/layout.tsx固定lang=zh-CN；app/[view]/page.tsx只校验路由marker；portal.tsx单Root；workbench-routes.ts 11个view，非Owner归core；NextWorkbenchNavigation中文及Owner过滤；App.tsx按activeView给CoreWorkspace独立key/initialSection | workbench-routes-v100.test.ts支持稳定deep link、拒绝未知路由、V286 committed route与role；当前未逐浏览器/组件执行 | 完整中英词典、语言偏好、币种独立、细粒度菜单能力与真实逐路由渲染；14模块候选非现有11路由；不能只凭路径测试称内容已修复 |
| FR-API-01 | apps/web/orval.config.ts有7组生成目标（finance/fba/ads/operations/purchasing/personal-security/manual-cost）；merchivraFetch仅内部/api/v1、same-origin、no-store、CSRF、204及{data,status,headers}；auth/team等仍有手写客户端 | package.json api:generate/api:check及check-orval-generated.mjs；merchivra-mutator.test.ts拒绝外部URL、真实CSRF、204；当前mutator将错误映射为Error文案 | 完整端点operationId/schema/错误码/requestId/授权版本与分页幂等审查；不能将7组生成视为全API覆盖，禁止重复通用客户端 |

### 全量编号核对

以现行[FR](functional.md)表为唯一范围，逐行比较第三至第七轮详细矩阵：12+24+12+17+9=74，集合一致、无缺项/额外项/重复项；原入口矩阵与历史RTM单独保留，不计入详细行数。P0/P1/P2仍64/9/1，未改旧ID及范围。该核对仅证明每项有审查记录，未证明所有方法、迁移、页面、测试及真实外证完成。下一步是完整物理模型/权限/API/验收交叉复核，不能跳到原型或开发。候选详见[API](../architecture/api-contracts.md)、[UX](../design/navigation-and-page-states.md)、[NFR](nonfunctional.md)、[QA](acceptance.md)。



## 第八轮 · 跨合同核对与逐FR候选验收索引

基线 [cd19363aca76](https://github.com/kunlong-luo/merchivra/tree/cd19363aca762cc9daef31e44a37fb83be8978ea)。核对74个入口和74个详细差距ID一致；第三至第七轮提到的40个不同TSX文件名均能在完整Git Tree中找到（文件存在不证明挂载或行为）。物理SQL 123份清单、26份本轮实际读取见[DATA-003](../architecture/physical-data-design.md)。API候选37个可识别域权限码中原有2个未登记，IAM补齐并新增settings.read；字典候选83码，不代表实现。历史RTM中AUTO-01曾列P2，现行FR为P0，旧历史保留但不得作为开发准入；实际Web Session/CSRF与早期JWT候选区分。目标14业务模块加独立实例壳，不等于现有11个view。旧概念表名对照实际表，严禁重复事实库。

本表引用已存在/本轮新增候选验收ID；为74FR建立可导航场景索引，不声称单个场景完全覆盖FR所有验收条件。尤其分类/单位、导入、总账、通知、实例备份等缺专属测试合同，需后续细化。实际API/服务证据仍见前五张详细矩阵，表/字段及权限逐端点尚待核对。P2总账仅范围与门禁，不设计为首发。

原74行候选验收索引已于第三十轮并入本页首表；旧页面标识及原文保留于[精确历史快照](https://github.com/kunlong-luo/merchivra/blob/bdf1ae924458e0d474a6adffaceeb57e6f038e00/docs/requirements/traceability.md)，不再维护第二套FR→页面表。原 orders/:id、orders/:id/profit、data/tasks/:id 表示详情候选入口，现归ORD/PROF-D、DATA-T；是否采用独立子路由仍须原型评审，不新增菜单或声称已实现。

评审门槛：全迁移有效schema及字段字典→逐method端点/授权表达式/页面组件→补齐FR独立正反例/来源与测试→维护者签收产品/架构→高保真原型及签收→开发。财务DEC-06/07/08、真实外部数据/3PL/PingPong、独立财务审核、G1/G2/G3及#104是独立门禁；不靠文档或合成CI解除。


---

> **需求追踪历史快照 / V191（2026-11-21）**：RTM-001 仅保留 FR→设计→AC 的原始映射。本文下方“V108 现行计划”已过期；最新代码事实、完成与未核证范围请以 [当前状态](../current-status.md) 和 [现行 P0](../roadmap/current-plan.md) 为准。真实外部 Amazon/银行成本、G1/G2/G3 和生产 #104 未自动批准。

# RTM-001 · MVP P0 全链路追踪矩阵（第二轮静态验收）

> **2026-11-13 当前验收状态提醒（V148）**：本文件仍为**历史设计可追溯矩阵**，已独立建立 [RTM-002 · V148 代码与验收证据](implementation-acceptance-rtm-v148.md) 对照 25 条 P0、3 条 P1、1 条 P2 的现有实现和相关测试入口。[V148 main SHA a09fc4b2 完整 A3 #43356548084](https://github.com/kunlong-luo/merchivra/actions/runs/43356548084) **第二次运行尝试 7/7 成功**，第 1 次 V146 TLS canary 失败的历史不得掩盖。采购/仓储 #62 与 FBA 关联来源分页 #108 均按**合成技术范围**关闭；Next 生产切流 #63、生产 G1/G2/G3 #104、真实 Seller/Ads/银行等**尚未批准**。原始 FR → AC 对照不等于逐条验收或实际人员签署，未核实项必须保持“待验证”。


> PRODUCT-DESIGN-01：以下旧RTM是历史设计/实现入口证据。现行 [FR-001](functional.md) 74项保留原ID且逐项含验收，[QA](acceptance.md) AC-PD-01～12、[IAM](../architecture/tenant-bootstrap.md)、[模块架构](../architecture/modules.md)是新追踪入口。原型阶段每个FR登记页面/操作/状态、授权角色与资源范围、领域/API、测试ID、实现状态、精确SHA、合成/真实验收及阻塞。当前仅模块级静态抽样，未完成逐FR API/测试覆盖审计，不能填为通过。

**状态：原始设计追踪矩阵（历史基线）；G1/G2/G3 尚未签署。** 本文的 FR → 文档 → AC 链接属于**需求设计可追溯性**，不能用“尚未实现”概括 V107/V108 已经提交的商品、订单、库存、采购、同步和财务代码。最新 P0/已实现与未验收的分界，请先阅读 [V108 现行计划](../roadmap/mvp-freeze-release-v108.md)、[当前文档中心](../README.md)、[V86 历史功能审计](../testing/core-coverage-audit-v86.md) 和 [V108 采购容量缺口](../testing/p0-purchasing-read-cap-audit-v108.md)。

下面的表保留完整 FR 编号及早期设计关联，**不是**截至今天的逐条代码验收结果或生产上线签署。正式 A3 冻结时须据真实代码、PG18/Chromium 工作流、真实 Seller/Ads/银行来源以及审批记录重新填写每个 FR 的“代码完成 / 模拟通过 / 真实接口通过 / G1/G2/G3 签署”状态。

| 需求 ID | 业务/规则设计 | 数据/来源 | API / UI | 验收用例 |
|---|---|---|---|---|
| FR-SYS-01 | [IAM-001](../architecture/tenant-bootstrap.md) | membership/role_binding | [API-001](../architecture/api-contracts.md) | AC-01 |
| FR-SYS-02 | IAM-001、[SEC-001](../security/security-design.md) | session/audit | API-001 | AC-16 |
| FR-SYS-03 | IAM-001 | bootstrap state/tenant | API-001 | AC-27 |
| FR-SHOP-01 | [BIZ-01](../product/core-flows.md)、[INT-001](../integrations/amazon-sp-api.md) | seller_account | API-001 / [UX-002](../design/navigation-and-page-states.md) | AC-02 |
| FR-SHOP-02 | [INT-002](../integrations/sp-api-operation-matrix.md) | seller_marketplace | API-001 | AC-28 |
| FR-CAT-01 | [DATA-001](../architecture/data-model.md) | product_sku | API-001 | AC-29 |
| FR-CAT-02 | [BIZ-02](../product/core-flows.md)、[DOM-001](../architecture/domain-state-model.md) | listing | API-001 / UX-002 | AC-03 |
| FR-CAT-03 | DOM-001 | listing / mapping version | API-001 | AC-19 |
| FR-ORD-01 | [SYNC-001](../architecture/sync-engine.md) | sales_order / order_item | API-001 | AC-04、AC-05 |
| FR-ORD-02 | [BIZ-03](../product/core-flows.md)、SEC-001 | sales_order / items | API-001 / UX-002 | AC-30 |
| FR-ORD-03 | [DATA-002](../architecture/source-reconciliation.md) | finance_transaction / refund match | API-001 | AC-06 |
| FR-ORD-04 | DOM-001 | raw fulfillment + refund state | API-001 / UX-002 | AC-18、AC-20 |
| FR-INV-01 | [BIZ-04](../product/core-flows.md)、[DATA-001](../architecture/data-model.md) | fba_inventory_observation | API-001 | AC-07 |
| FR-INV-02 | BIZ-04、UX-002 | latest snapshot/freshness | API-001 | AC-08 |
| FR-INV-03 | DOM-001 | quality state, status buckets | API-001 | AC-21 |
| FR-COST-01 | [FIN-001](../architecture/finance-model.md) | product_cost_history | API-001 | AC-09 |
| FR-FIN-01 | DATA-002、[INT-002](../integrations/sp-api-operation-matrix.md) | finance_transaction | API-001 | AC-10 |
| FR-FIN-02 | FIN-001、DATA-002 | projection + source version | API-001 / UX-002 | AC-11 |
| FR-FIN-03 | DATA-002 | order_finance_match | API-001 / UX-002 | AC-22、AC-24 |
| FR-SYNC-01 | [SYNC-002](../architecture/sync-stream-contract.md) | sync_stream, sync_run | API-001 | AC-12 |
| FR-SYNC-02 | SYNC-002 | sync_attempt, sync_exception | API-001 / UX-002 | AC-13 |
| FR-SYNC-03 | SYNC-002 | sync_page_commit, lease epoch | API-001 | AC-23、AC-25 |
| FR-DASH-01 | FIN-001、DATA-002 | analytics_projection | API-001 / UX-002 | AC-14 |
| FR-MOCK-01 | [ARCH-001](../architecture/overview.md)、[TEST-002](../testing/end-to-end-scenarios.md) | synthetic fixtures | API-001 / UX-002 | AC-15 |
| FR-API-01 | API-001、SEC-001 | requestId / audit | API-001 / UX-002 | AC-26 |

## G1 业务验收追踪（单独设计验收，不代替 AC）

| G1 场景 | 涉及 FR | G1 验收 |
|---|---|---|
| FBA 销售/部分退款 | FR-FIN-02、FR-ORD-04 | G1-AC-01/02 |
| FBM 订单只读与缺失物流费 | FR-ORD-02、FR-FIN-02 | G1-AC-03 |
| Orders / Finances 防双计 | FR-FIN-03 | G1-AC-04/14 |
| FBA UNKNOWN / ZERO | FR-INV-03 | G1-AC-05 |
| SKU 归属冲突及未映射 | FR-CAT-02/03 | G1-AC-06/11 |
| USD/EUR 汇总 | FR-DASH-01 | G1-AC-07 |
| 历史成本与退款先到 | FR-COST-01、FR-ORD-03 | G1-AC-08 |
| 站点和 API 角色/权限 | FR-SHOP-02、FR-FIN-01、FR-SYS-01 | G1-AC-09/10/12 |
| 税费、退货及净额源 | FR-FIN-03、FR-INV-01 | G1-AC-13/15 |

详见 [G1-QA-001](g1-business-acceptance.md) 和 [BIZ-004](../product/business-scenarios.md)。G1-AC 是**人工业务规则复核条款，未执行**；原 30 条 AC 是系统实施后的验收规格，同样未执行。

## G2 数据与接口约束关联（设计级）

| 业务/风险 | FR/验收链 | G2 方案与证据 |
|---|---|---|
| 租户与账号隔离 | FR-SYS-01, FR-SHOP-02, AC-01/28 | [DATA-003](../architecture/physical-data-design.md)、[SEC-002](../security/tenant-enforcement.md)、G2-AC-01/02/15 |
| SKU 版本和成本 | FR-CAT-03, FR-COST-01, AC-09/19 | DATA-003、G2-AC-03 |
| FBA 库存 UNKNOWN | FR-INV-03, AC-21 | [INT-003](../integrations/amazon-data-contract.md)、G2-AC-04 |
| 平台财务来源辨重 | FR-FIN-01/03, AC-10/24 | DATA-003、INT-003、G2-AC-05/06 |
| 同步任务与检查点 | FR-SYNC-01/02/03, AC-05/23/25 | [ARCH-003](../architecture/consistency-boundaries.md)、G2-AC-07/08/09/11 |
| API 与授权/数据类型 | FR-API-01, AC-26 | [API-002](../api/README.md)、G2-AC-12/13/16 |

G2 全部为**设计验收规范**，并未执行任何数据库/HTTP 测试，详见 [G2-QA](g2-architecture-acceptance.md)。

## P1 / P2 预留（非 MVP 开发准入范围）

| 需求 ID | 后续设计依赖 | 状态 |
|---|---|---|
| FR-PO-01 | 采购、供应商、入库、审批、盘点 | P1：待业务设计与 AC |
| FR-FBA-01 | 头程、货件、FBA 入仓、物流成本 | P1：待业务设计与 AC |
| FR-ADS-01 | Amazon Ads 单独授权、广告归因窗口 | P1：待业务设计与 AC |
| FR-AUTO-01 | 规则引擎、审批、平台写入权限 | P2：待业务设计与 AC |

## 端到端验证与评审状态

[TEST-002](../testing/end-to-end-scenarios.md) 将 P0 功能组合为 8 条业务链路。此处的 `关联 AC` 是**设计覆盖**，没有执行记录。G1/G2/G3 全部尚未签署；物理 DDL、最终 OpenAPI 3.1 和真实 API 权限仍待确认。

修改 FR 必须同步修改流程/ADR、数据模型、API/UI、AC、E2E、风险及发布说明。


## V18 · FR-SHOP-01/02 实现与剩余验收（2026-10-31）

- FR-SHOP-01：公有应用 OAuth State/Callback、AES-GCM 保存、Seller/Marketplace 核验、脱敏审计、本地撤销及同 Seller 重授权已经编码。不可切换历史 Seller；撤销同步使角色/Marketplace 证据失效。
- FR-SHOP-02：本地 Marketplace 预设与区域校验、Seller v1 参与状态和 24h 时效门禁已有代码。
- Gate：必须用真实 Amazon 应用、Seller 和已批准角色验证生产 OAuth 与 Sellers v1；此前这些条款均为**离线模拟覆盖**，不得关闭需求验收项。
- 依赖：正式 Orders、Listing、FBA 的数据同步只有在上述 gate 通过后才可算“已接入”。


### V19 代码优先交付（未进行测试/生产验收）

- `FR-SHOP-01`：新增私有 Seller 应用的一次性服务端凭证导入/状态/撤销，可与公有 OAuth 明确区分，状态待 Sellers v1 验证。见 V17 SQL 与 INT-005。
- `FR-CAT-01`：新增 Owner 内部 SKU 增改归档恢复业务 API 和 React 页面。
- `FR-CAT-03`：新增 Listing→内部 SKU 显式人工确认/解除，历史版本闭合而不硬删除。
- `FR-API-01`：租户/Owner 从服务端 Session 获取；Catalog 写接口由 CSRF 守卫。
- 未测量覆盖率、未执行 Java/React CI、未做实际 PostgreSQL 迁移或 Amazon 实时 API 调用，不得关闭对应生产验收项。


### V19/V20 增量成本、采购代码（待验收）

- `FR-COST-01`：SKU 原币历史单位成本、版本生效日、半开区间，服务端租户 Owner 写入；未接注文处理财务和利润。
- `FR-PO-01`（P1）：供应商、本地采购单、另一 Owner 审批、追加式分批收货。
- `FR-FBA-01`：本轮收货仅属本地采购域，绝不等同 FBA 入仓或货件 API。
- 此表标记的是实现路径，不是通过验收的证据；所有新代码和迁移按用户要求后续统一测试。


### V21 财务来源事实及审核（功能代码已加入，未验收）

- `FR-FIN-01`：有符号原币来源事件、按 Marketplace/来源家族/来源 ID 的稳定去重；人工录入不视为 Amazon 原始记录。
- `FR-FIN-03`：人工关联同站点订单与事件来源不可变隔离、不可匹配事件独立保留，按币种和类别聚合。
- `FR-API-01`：当前 Owner Session + CSRF、键集分页、跨店铺匹配阻断；尚待 DB/HTTP 及授权环境验收。


### V22 库存补货建议（代码已加入，待验收）

- `FR-INV-02`、`FR-AUTO-01`：基于手动策略和最新可信 FBA 可售观测提出只读补货数量、标识来源缺失/过期/不完整；仅 Owner 可修改规则，绝不自动发起 Amazon 远程操作。
- `FR-PO-01`：当前采购是独立本地流程，补货建议尚未自动转换采购单，避免以未知在途冲抵目标数量。


### V23 · Orders 订单项代码（待验收）

- `FR-ORD-01`：v2026 `searchOrders` 的 item ID、卖家 SKU、quantity、可选 ITEM subtotal 持久化；沿用页提交、租约、权限 fence。
- `FR-ORD-02`：按既有 Marketplace 权限读取明细，仅 Owner 或允许的店铺只读员工，无 PII；页面区别 NOT_OBSERVED 与 OBSERVED。
- `FR-ORD-04` / `FR-FIN-03`：履约、退款、财务状态仍独立，不把 Orders ITEM 商品小计变为 Finances 已入账或会计利润。


### V24 · Listing/FBA SP-API 官方 SDK 只读（待实测）

- `FR-CAT-02`：站点级 Listing 只读列表页拉取，来源 Seller SKU/ASIN/FNSKU 及时间，不自动改商品映射。
- `FR-INV-01`/`FR-INV-03`：FBA 可售/预留及质量来源快照；不把空/NULL 当 0，允许已有补货模块仅对可信 OBSERVED 来源计算。
- `FR-SYNC-01`/`FR-SYNC-03`：手动运行、租约 fencing、持久化 cursor/代次/页 checkpoint、429/5xx 延迟重试和每页出网前后授权审核。
- `FR-SYS-01`：Owner Session/CSRF、来源隔离及同租户 Marketplace，正式 Seller 授权与真实集成验证待办。


### V25/V26 Finances 正式读取代码（待联调）

- `FR-FIN-01`：Finance and Accounting 单独审批，正式 `listTransactions` 原币来源交易与稳定主键去重，未拆解分类保持 UNCLASSIFIED。
- `FR-FIN-03`：财务事件与 Orders 预计金额隔离，不将来源净额假装为销售/利润；来源与人工未核验分桶，关联订单号仅作为待审查参考。
- `FR-SYNC-01/03`：Owner 手动创建扫描，后台按页处理，持久化 checkpoint、lease epoch、角色撤销防护、429/5xx 退避与可选调度。
- `FR-SYS-01`：申请人/SECURITY_REVIEWER 双人控制，7 天角色期限及紧急撤销。


### V27 Finances 原始父子拆分（待验收）

- `FR-FIN-01/03`：记录 Transaction breakdown 来源路径、父级关系、原币可选金额与类型，不通过猜测自动映射为收入/退款/费用；仅 Owner 在已授权 Marketplace 查看。
- `FR-FIN-02`：来源数据完整时仍须后续额外归类、来源校验、成本/费用/退款证据齐全才可计算预估贡献额。


### V28 · 财务明细人工分类审核（待正式验收）

- `FR-FIN-02/03`：当前租户/站点规则精确来源类型、状态修订及追加审计；禁止修改原始财务事件/金额。
- `FR-FIN-03/04`：只统计末级 breakdown，完整性/币种/规则/交易总额核平后才返回待复核分类合计，未知与不平不视为已完成。
- `FR-SYS-01`：Owner Session+CSRF、规则审计与强制 Marketplace 租户作用域。


### V29 · Orders createdTime 与历史单位成本（本地待验收）

- `FR-ORD-01`：source createdTime 与 order_item provenance 同步；缺失数据保持 NULL，LIVE/MOCK 隔离。
- `FR-FIN-02`：以 Marketplace 当地业务日和有效期 SKU 成本覆盖当前订单项，缺映射/时间/成本/币种时不计算整体 COGS。
- `FR-FIN-03`：暂定成本仅为 read-only 运营评估，不自动变为 Finances 交易、已结算利润或账务凭证。


### V30 · 结算参考与来源交易核对

- `FR-FIN-04`：本地参考单时窗、原币 signed 总额、同站点 SPAPI_FINANCES/LIVE 交易唯一绑定，解除关联有审计，不得自动改原始金额。
- `FR-FIN-05`：显示原币净额差异、期间外事件和未分配计数，不把金额相等称为支付到账证明。
- `FR-SYS-01`：Owner/Session/CSRF、跨 tenant/Marketplace 隔离、同交易不能跨结算参考单重复计费。


### V31 · 结算来源文档 ID 辅助匹配

- `FR-FIN-04/05`：Finances 交易保留 Settlement/Disbursement/Financial Event Group 引用，精确匹配同站点同币种人工参考账单，不做自动分配或结算确认。
- `FR-SYS-01`：非 LIVE 来源拒绝写入业务标识，Owner/Session/Marketplace、事务页 checkpoint 联动审计。


### V32 · 本地财务异常核对

- `FR-FIN-03/04/05`：来源末级明细缺项、原币/合计不平、订单未审、结算差异/期间外和成本日期匹配缺口，按 SOURCE/SETTLEMENT/ORDER 展示。
- `FR-SYS-01`：只读 Owner Session、明确上限和部分扫描标记；页面自动刷新本地 API，不触发任何 Amazon LIVE 请求或账务写入。


### V33 · 审核来源的订单经营贡献预览

- `FR-FIN-03/04`：人工已确认链接的 SPAPI_FINANCES/LIVE 来源明细按有符号类别加总，不重复计入 Orders 预计收入；历史 COGS 有完整原币和有效日核对。
- `FR-FIN-05`：退款回转、调整归属、混币种、成本/分类/订单链接缺口时不生成贡献额；永远不宣称银行结算确认。


### V34 · 退款商品与退货成本证据

- `FR-FIN-06`：受信 Finances 的人工确认订单关联与 V28 分类完整性是退款项审核前提；原始 Seller SKU 来源数量与租户/店铺不可穿透。
- `FR-INV-05`：当前项退款数量跨财务来源不可超过订单订购量；人工处置不是库存收货，成本敏感度也不是 COGS 入账。
- `FR-SYS-01`：Owner/CSRF，审核版本/撤销追加审计和订单重绑定阻断。


### V35 · 商品退款原币归属

- `FR-FIN-06`：仅 `SPAPI_FINANCES/LIVE` 的人工审核订单关联与 V28 所有叶级分类核平可作为商品退款金额来源；V35 只分摊 `PRODUCT_REFUND`，不可把费用/税项当商品退款。
- `FR-FIN-07`：同一事件原币 signed 金额、分配合计和差额一一追溯；超额、反向、混币种及非当前审核商品被拒绝，操作全部追加审计。
- `FR-INV-05`：V35 不更改 V34 数量，不写入库存或成本回转；存在金额分配的商品审核不得直接删除。


### V36 · 广告费用手工参考

- `FR-ADS-01`：独立于 Seller SP-API 授权的 Ads 支出人工未核验来源、活动/业务日期/原币稳定幂等 key。
- `FR-ADS-02`：内部 SKU 运营比例分配基点合计 <=10000，来源行锁、审计修改与撤销，未归属额可追溯。
- `FR-FIN-05`：广告数据未获官方 Ads 来源认证和费用去重前，永远不能计入正式利润或声称经银行确认。


## 第九轮 · 物理源码字典证据

基线 [7c76895b9d7d](https://github.com/kunlong-luo/merchivra/tree/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f)。全123份迁移读取、字节长度与Git Tree一致；[DATA-005](../architecture/physical-data-dictionary.md)为209个建表定义、2224个按列动作追踪的静态字段名和后续约束/索引/触发器/函数索引，按候选领域关联FR组，非逐表Service/逐method权限或实库catalog证明。详见[DATA-003](../architecture/physical-data-design.md)。74FR编号和候选QA索引保持不变，AC-ARCH-01/02未执行实库验收。下一动作核CI、在隔离PG18核catalog并补完整端点、权限表达式、页面、表/Service及独立测试映射；外证和政策未获批不得解锁财务。


## 第十轮 · API源码静态索引及权限控制点

精确基线 [222ade6abb30](https://github.com/kunlong-luo/merchivra/tree/222ade6abb3003de86fbbf697c2a8e4a234edea9)。[API-003](../architecture/api-endpoint-inventory.md)索引110个命名文件/111个类/475个不同显式method/path（无重复），七份前端生成输入185个operation精确匹配；290未在生成输入定位，不能判断未被手写客户端使用。域级FR/工作区候选关联不等于逐FR页面证明。69个方法给出初步权限或协议控制候选，406个待精确核对；现行Owner/Read helper与目标细粒度授权区别见[IAM](../architecture/tenant-bootstrap.md)。74FR及候选QA索引不变；全量Service/表、页面、DTO/schema、错误和独立测试映射未完成，[DATA-005](../architecture/physical-data-dictionary.md)仍需隔离PG18 catalog对照。下一动作核CI并优先补权限/财务/库存高风险端点合同与实际Service/表、前端及测试证据，实库待可用隔离环境；AC-ARCH-01–05未关闭。

## 第二十轮全局静态索引一致性复核

基线 [5fc39919e528bc46568f1a798083dae8ae0885db](https://github.com/kunlong-luo/merchivra/tree/5fc39919e528bc46568f1a798083dae8ae0885db)；[API-003](../architecture/api-endpoint-inventory.md)已逐blob扫描331个主Java文件，110命名Controller/111类，477显式注解行与索引无差异（含两个全限定POST），185个生成输入method/path全匹配；非运行时映射，不改变74 FR实现状态。候选90码，75种末列词法出现、15未直接出现、0未登记，8协议/健康入口无域码。Ads独审、全租户ops scan完整scope、订单行资金字段和reference用途修正；15码逐FR/候选API/角色追踪、完整角色权限及页面挂载/功能清单下一轮，物理PG18 catalog未验，所有候选未签收。

## 第二十一轮 · 角色权限追踪

精确基线 [21926aa4086e7c5674b3e96fa71480217f98dce3](https://github.com/kunlong-luo/merchivra/tree/21926aa4086e7c5674b3e96fa71480217f98dce3)，[IAM-001 §20](../architecture/tenant-bootstrap.md)90唯一权限码×10角色模板=900明确设计格、15个未直接引用权限全部关联既有FR与候选操作；未新增FR（仍74）或业务端点（477静态）。实例租户目录独立读取码待审批、备份/恢复形式待确定，所有E需显式授权，B非已授权。动态分支及字段投影交接规则已补；页面级追踪、概念/物理模型、运行时权限及PG18仍待验证。

## 第二十二轮 · FR与数据库实体追踪

基线 [c5babd454891f1ffa3089d9de766dbf2af72a915](https://github.com/kunlong-luo/merchivra/tree/c5babd454891f1ffa3089d9de766dbf2af72a915)，[DATA-003](../architecture/physical-data-design.md)74个唯一FR均映射实际代表实体或明确非持久化/候选缺口，全部实际表名在[DATA-005](../architecture/physical-data-dictionary.md)209表索引中验证。123版本SQL路径/blob SHA与第九轮一致，另核16份重点迁移和8个Service；未重新执行SQL，非逐FR实现证据。IAM、自定义scope、发票应付/运输/FX资金/期间、通知与通用导入导出模型待批准。运行catalog、逐表权限/敏感/保留与迁移验收待办；下一动作页面功能交接，不改变74 FR及477静态API/90码候选。


## 第三十轮 · 全量设计一致性与缺口关闭矩阵（PROPOSED）

精确基线 [bdf1ae924458](https://github.com/kunlong-luo/merchivra/commit/bdf1ae924458e0d474a6adffaceeb57e6f038e00)，[CI #47262534951](https://github.com/kunlong-luo/merchivra/actions/runs/47262534951) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。本轮以[页面合同](../design/navigation-and-page-states.md)、[FR](functional.md)、[IAM](../architecture/tenant-bootstrap.md)、[API-003](../architecture/api-endpoint-inventory.md)、[DATA-003](../architecture/physical-data-design.md)、[DATA-005](../architecture/physical-data-dictionary.md)、[QA](acceptance.md)为输入。所有静态计算针对该基线及本轮文本更正，非运行时安全证明。

| 检查 | 可复核结果 | 结论 |
|---|---|---|
| PD30-C01 页面与FR | 71唯一pageId/路径/四字叶子，15组；71详细标题与字典ID/名称/路径/FR完全一致；74 FR/RTM优先级一致，72直接归属、2横切，10 FR跨多个页面 | 静态通过；FIN-L唯一P2排除，非首发71可用页 |
| PD30-C02 需求与验收 | 合并74入口和74候选验收行，53不同AC引用均可在QA定位；逐FR关联DATA-003，原历史表保留Git快照 | 静态通过；AC覆盖充分性及实际测试未验 |
| PD30-C03 权限与API | IAM §20矩阵90唯一权限；API-003 477唯一method/path、末列75种词法码均在IAM；331 Java文件路径/blob与索引基线222ade6abb3003de86fbbf697c2a8e4a234edea9完全一致，0增删改 | 静态通过；75词法码非实际grant；15未直接出现码保留既有IAM追踪 |
| PD30-C04 页面端点 | 唯一菜单表中可词法提取的34个显式单method+完整API相对路径（省略/api/v1、路径变量名称规范化）经修正全部匹配；OPS-C POST补/{ruleCode}；实例暂停/恢复使用完整权限码；PO-PAY及OPS-A消除跨域斜线歧义 | 仅该34处静态锚点通过；GET/POST组合、相对路径、Controller锚点及逐按钮条件合同未穷举；不冒称全477页绑定 |
| PD30-C05 数据 | DATA-003 74 FR均覆盖；124个不同代表表名全部存在DATA-005 209唯一表标题；123版本SQL与7c76895b9d7d15228b3d4a4ca3ec23d83db2488f路径/blob一致、0增删改（两次递归Git Tree均未截断） | 静态通过；不证明pg_catalog、SQL/权限、运行或升级 |
| PD30-C06 运行与签收 | 全71 PD组和AC-ARCH-01～05仍未逐组运行；G1/G2/G3与维护者签收未取得 | NOT_VERIFIED，不进入原型/生产 |

下表为下一轮可领取的**缺口分组**，覆盖71个页面各一次；优先级以FR原文为准，分组顺序为风险优先建议，不改变P0/P1/P2或新增开发许可。每组关闭必须给出精确pageId/PD、method/path或明确N、请求/返回字段类型与可空/默认/校验、状态转换与错误、完整同grant及独审、实际Service/SQL表/约束和正反例测试引用；未实现合同单列候选，未运行标NOT_VERIFIED，不用菜单可见性或文档CI证明运行安全。引用AC为场景导航，不是完成证明。

| 缺口ID | 范围（唯一pageId） | 优先/约束 | 核心待核与待建 | 最小验收重点 |
|---|---|---|---|---|
| [PD30-G01](../design/pages-01-system.md) | 系统设置：SYS-M、SYS-R、SYS-S、SYS-P、SYS-C、SYS-A、SYS-E | DESIGN_DRAFTED；运行/签收OPEN；P0身份授权优先 | 旧Owner/单店邀请；已有账号加入、多店grant、自定义RBAC、字段/用途、版本及撤权、审计/证据目录、个人会话 | 逐授权正反例、旧grant迁移不扩权、最后Owner/独审/文件下载；AC-PD-01～04、AC-ARCH-M03～08 |
| [PD30-G02](../design/pages-02-instance.md) | 实例管理：INST-T、INST-H、INST-B | DESIGN_DRAFTED；运行/签收OPEN；P0安全与部署 | 目录缺独立read码、实例身份及首Owner/暂停/恢复、最小健康投影、隔离备份恢复；未批准不增加权限 | 实例无业务权、Owner无实例权、停用竞态、错误恢复目标；AC-PD-01、AC-ARCH-DM08 |
| [PD30-G03](../design/pages-03-cost.md) | 成本核算：COST-H、COST-E、COST-A、COST-G、COST-C | DESIGN_DRAFTED；运行/签收OPEN；P0财务 | 真实原币费用/归属、分摊守恒、批次与退款COGS、通用更正；DEC-06/07/08未签 | 重叠费用、缺失证据、错币、分摊/回转/审计不可重复；AC-PD-07/08、AC-ARCH-DM04/06/07 |
| [PD30-G04](../design/pages-04-finance.md) | 财务管理：FIN-T、FIN-R、FIN-P、FIN-B、FIN-X、FIN-C、FIN-L | DESIGN_DRAFTED；运行/签收OPEN；P0/P1；P2 FIN-L排除 | 结算/真实收付/PingPong/FX、应收应付及关账；会计总账不进入首发 | 资金归属、跨站错币、未签政策不确认利润/关账；AC-PD-08/09、AC-ARCH-DM06 |
| [PD30-G05](../design/pages-05-profit.md) | 利润报表：PROF、PROF-D、PROF-P、PROF-I、PROF-E | DESIGN_DRAFTED；运行/签收OPEN；P0/P1 | 全期冻结/覆盖、订单SKU维度、库存计价及导出授权；actual profit null | 原币、完整cohort、未知/遮罩、导出重验；AC-PD-08/11/12 |
| [PD30-G06](../design/pages-06-shops.md) | 店铺管理：SHOP、SHOP-M、SHOP-C、SHOP-A | DESIGN_DRAFTED；运行/签收OPEN；P0 | 店铺/站点生命周期、多店分页、Seller/Ads独立授权版本和完整合法站点 | 撤权及旧job、错误scope、Seller成功≠Ads成功；AC-PD-01/05 |
| [PD30-G07](../design/pages-07-catalog.md) | 商品管理：CAT-P、CAT-L、CAT-M、CAT-C、CAT-I | DESIGN_DRAFTED；运行/签收OPEN；P0/P1 | 共享SKU/映射有效期、全量分页、分类单位、通用导入 | 同SKU跨店、历史区间重叠、未知字段、导入冲突；AC-PD-01/11、AC-ARCH-DM04 |
| [PD30-G08](../design/pages-08-orders.md) | 订单管理：ORD、ORD-R | DESIGN_DRAFTED；运行/签收OPEN；P0 | 三维状态/金额字段投影、全量订单/退款行、真实履约与退款成本证据 | 已发货且部分退款、PII拒绝、退货不自动回转；AC-PD-07/11 |
| [PD30-G09](../design/pages-09-purchasing.md) | 采购管理：PO-S、PO-P、PO-O、PO-R、PO-T、PO-PAY | DESIGN_DRAFTED；运行/签收OPEN；P0/P1 | 跨仓/供应商授权、草稿审批、分批质检及争议/付款、发票实体 | 收货数量、独审、重复付款/超收及退货；AC-PD-06、AC-ARCH-DM05 |
| [PD30-G10](../design/pages-10-inventory.md) | 库存管理：INV-F、INV-W、INV-B、INV-L、INV-M、INV-A、INV-S、INV-3 | DESIGN_DRAFTED；运行/签收OPEN；P0/P1 | FBA观测与3PL实物分离，批次/仓复合约束、可售/调拨/盘点及3PL合同 | 旧NULL仓不回填、重复计量、并发超扣、错仓；AC-PD-06/07、AC-ARCH-DM04/05 |
| [PD30-G11](../design/pages-11-logistics.md) | 物流管理：LOG-F、LOG-H、LOG-B、LOG-C | DESIGN_DRAFTED；运行/签收OPEN；P0/P1 | 货件与采购/仓关联、海运费用/尾程配送及承运商生命周期，3PL未定 | 在途与实收区别、签名不等于实物、FBA/FBM费用不串；AC-PD-06/07 |
| [PD30-G12](../design/pages-12-ads.md) | 广告管理：ADS-R、ADS-A | DESIGN_DRAFTED；运行/签收OPEN；P0/P1 | 独立Ads授权、实际收费/归因、完整绩效和版本，现本地观察非账单 | 重叠报告、零分母、来源与扣费不双计；AC-PD-05/08 |
| [PD30-G13](../design/pages-13-dashboard.md) | 经营总览：DASH、DASH-T | DESIGN_DRAFTED；运行/签收OPEN；P0 | 授权多店/时段汇总、趋势及待办投影，不以有限列表求和 | 未知与0、未授权统计、同scope回钻；AC-PD-01/11 |
| [PD30-G14](../design/pages-14-operations.md) | 运营管理：OPS-R、OPS-E、OPS-C、OPS-A、OPS-N | DESIGN_DRAFTED；运行/签收OPEN；P0/P1 | 补货承诺防重、全租户scan与局部权限、版本/专项审批、通知投影 | 旧规则/部分scope不清除全局finding、独审、通知撤权；AC-PD-04/06/11 |
| [PD30-G15](../design/pages-15-data.md) | 数据管理：DATA-S、DATA-T、DATA-B、DATA-I、DATA-L、DEMO | DESIGN_DRAFTED；运行/签收OPEN；P0/P1 | 30分钟持久调度、独立历史水位、retry/cancel、导入/日志与合成隔离 | 重启/429/旧授权/末页水位、文件扫描、真实库拒绝seed；AC-PD-05/10/11 |

状态：G01～G15精确候选合同已细化（DESIGN_DRAFTED，运行/签收OPEN），71/71候选页含P2排除；C01～05仅静态子项通过。后续按现行计划执行文档治理及一致性复核，不直接原型/重构。用户未批准实例目录新增权限，不默认授instance.tenant_read；库存计价/FX/分摊、3PL/PingPong、独立审核和真实授权仍由决策/外部证据关闭。文档治理先保留既有规范与历史不可变快照，不盲删代码、迁移或证据；原型前必须完成矛盾复核与维护者签收。真实OAuth/出站/写入OFF、R0 BLOCKED/R1 NOT_RUN、realizedNetProfit=null、#104 NO-GO。

第四十六轮治理：上表15组直接链接精确合同；原第31–45轮逐轮总结及历史阶段进度见[不可变RTM原文](https://github.com/kunlong-luo/merchivra/blob/9870f63cfdb17555dc3b27c053dbe2b310885e57/docs/requirements/traceability.md)，不在现行矩阵重复。71/71候选覆盖含FIN-L P2排除、运行关闭0/15、签收OPEN；不改变任何FR/权限/验收ID。下一动作见现行计划。

## 第四十七轮 · PD47 最终静态一致性复核与签收门禁（PROPOSED）

精确基线 [bbafddfcfe22](https://github.com/kunlong-luo/merchivra/tree/bbafddfcfe229719b7bfd0a954234b4a14e89ded) [CI #47304930761](https://github.com/kunlong-luo/merchivra/actions/runs/47304930761) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。本轮从现行FR、RTM、71页字典、15份模块正文、IAM §20、API-003、DATA-003/005、QA和未截断Git Tree独立重新提取，不依赖旧会话的数字。仅完成下列**静态子项**，不能据此签署功能、运行、生产或全部逐动作接口正确性。

| 检查 | 本轮证据 | 状态 |
|---|---|---|
| PD47-C01 需求与菜单 | FR/RTM各74且优先级一致；64 P0、9 P1、1 P2；71唯一页，72 FR直接归属，UI/API两横切；逐FR页面集合与菜单完全一致，RTM前74行补现行PD31–45链接 | 静态通过 |
| PD47-C02 页面与验收 | 15份模块逐标题71个唯一pageId，71个PD31–45专项QA编号一一对应；53个RTM引用AC可在QA定位 | 静态通过；验收充分性/运行OPEN |
| PD47-C03 权限与端点 | IAM §20主矩阵90唯一权限；API-003 477唯一显式method/path，末列75种词法码均存在；15份模块正文权限词法仅instance.tenant_read未在90码中，原合同已明示待批准，不是已授权 | 静态字典通过；实际RBAC/同grant/独审OPEN |
| PD47-C04 方法级合同边界 | 对71页正文逐页用字面method+以/开头的路径提取115次（不去重），规范化/api/v1前缀及路径变量后28次完整匹配、87次未直接匹配。后者含N候选、相对后缀、前缀别名、Filter入口等；不是87个缺失API。未展开GET R/...、同路径POST或组合路径等，也未逐个判定87次；不能给出全按钮覆盖率或宣称477均已绑定 | PARTIAL；源域展开及运行mapping待核 |
| PD47-C05 数据 | DATA-003 74 FR各一次，124代表表全部在DATA-005 209表标题内；主Java 331文件与API-003基线222ade6abb3003de86fbbf697c2a8e4a234edea9路径/blob全部一致，123迁移SQL与DATA-005基线7c76895b9d7d15228b3d4a4ca3ec23d83db2488f路径/blob全部一致；两个比较0增删改、树无截断 | 静态通过；pg_catalog/FK/RLS/升级/事务运行OPEN |
| PD47-C06 首发及签收 | 依直接FR最高优先级派生62 P0页、8仅P1页、1 P2隐藏FIN-L。P0页面可能含P1子功能；不能据此将P1自动升格。试点US单店不限制正式产品架构 | 待维护者确认；不等于62页已实现 |

仅P1页面：CAT-C、CAT-I、LOG-C、ADS-A、PROF-I、OPS-N、DATA-L、SYS-C；FR-PO-05供应商绩效及FR-SYS-08相关证据管理可与P0页面共享入口，不改变各FR优先级。首发62页是候选范围派生，不代表所有子功能、真实外部能力或正式会计已批准。P1后续实施顺序由维护者确认；P2 FIN-L不开放普通用户。正式功能与原型签收使用[DEC-001](../governance/decision-register.md)第47轮清单，不替代G1/G2/G3或本机证据。

**实施时仍须逐动作展开**：每条E的完整method/path、实际DTO、类型/可空、服务端scope/字段/独审、状态/错误、测试对应到源域；N/X单独登记，未完成接口不展示可执行操作。对API-003保留历史475→477修订说明但当前数为477，Filter login/logout不计。通用分页20/50/100为目标候选，现源域limit/default/上限先适用，不能以视觉页大小推导服务端支持；回补、审批、通知、导入等不复制原域业务事实。运行关闭0/15，AC-ARCH-01–05/DM02–08及AC-PD运行仍OPEN；不重复全量文档轮次或凭静态索引直接开发。精确CI后提交维护者签收，未批准仍留OPEN；如有具体冲突仅定向修订。

第四十八轮PD47-C06产品范围与原型准入已由维护者签收，见[DEC-PD-02](../governance/decision-register.md)；[精确产品范围基线 50e991d04311](https://github.com/kunlong-luo/merchivra/tree/50e991d043112a0b5c2644cee6c851efc1d03091)、[CI #47306933342](https://github.com/kunlong-luo/merchivra/actions/runs/47306933342) SUCCESS（Java/Next/Compose PASS、完整PG18 SKIPPED）。64/9/1 FR、62/8/1页面与15组不变。C04逐动作完整展开仍PARTIAL，PD47-C06实际视觉原型、全部运行与财务/安全/外部签署OPEN；签收仅允许设计系统及高保真原型，不等于正式Next重构。任务进度只看现行计划。
