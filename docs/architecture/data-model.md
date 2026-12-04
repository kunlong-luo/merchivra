# DATA-001 · 概念 ER 图与数据字典（第二轮修订）

**状态：Proposed，非正式物理 DDL。** 后续 G2 提出约束级数据设计 [DATA-003](physical-data-design.md)，以租户复合外键、物理索引、时间版本、来源 ID 去重处理和同步 Stream 结构为核心。本文保留概念 ERD 的业务语义，避免两个文档同时维护不一致的物理 DDL。 本轮明确租户成员、多账务来源、库存无映射、同步流与运行任务的关系；需在 G2 评审后才可转为 Flyway 迁移。

## PRODUCT-DESIGN-01 · 扩展逻辑数据模型（非DDL）

保留原ERD；扩展Tenant + AppUser + Membership + Role + Permission + Grant + ResourceScope，详见[IAM](tenant-bootstrap.md)。同一grant匹配动作与范围；角色、授权、业务事实、引用均校验tenant_id。Seller Account与Marketplace为1:N；共享商品、仓库、供应商、费用池独立授权。

| 领域 | 逻辑实体关系 | 约束 |
|---|---|---|
| 采购 | Supplier→PurchaseOrder→Line→Delivery/Receipt→Quality/Lot；Return/Payment引用原单 | 原币、数量守恒、部分交付、独立审核及冲正 |
| 库存 | Warehouse→Location→Lot→Movement；Reservation/Allocation→OrderLine；ExternalObservation独立 | 本地台账与FBA/3PL快照独立；批次不可重复分配 |
| 物流 | Shipment→ShipmentLine→Lot；FreightDocument→ExpenseLine→Allocation | 货件关联实际批次、在途/已收区分、分摊守恒 |
| 财务 | SourceDocument→SourceLine→FinanceEvent→Allocation/Review；Settlement→Payout→FX/Withdrawal→BankReceipt | 原币、唯一来源、追加更正、拆并/冲正；资金转移非营收 |
| 成本利润 | CostRuleVersion→CostComposition→OrderCOGS；RefundDisposition→Recovery；ReportRun→VersionedInputs | 未签规则/缺证hold；冻结输入与历史重算可回溯 |
| 运维 | ImportBatch→StagingRow→Validation/Commit；ExportJob、Audit、TaskScope | 权限重验、租户/资源绑定、错误脱敏、原件隔离 |

设计后与现有表逐项匹配，再补必要复合FK/唯一键/索引/版本/事务及迁移回填；不重建现有表或修改已应用Flyway。跨租户重复外部Seller ID须权属审查，不自动共享；实际API唯一范围及G2决定物理约束。

## 1. 概念实体关系（不是最终外键设计）

```mermaid
erDiagram
TENANT ||--o{ MEMBERSHIP : contains
APP_USER ||--o{ MEMBERSHIP : joins
MEMBERSHIP ||--o{ ROLE_BINDING : grants
TENANT ||--o{ SELLER_ACCOUNT : owns
SELLER_ACCOUNT ||--o{ SELLER_MARKETPLACE : covers
TENANT ||--o{ PRODUCT_SKU : defines
SELLER_MARKETPLACE ||--o{ LISTING : holds
PRODUCT_SKU o|--o{ LISTING : maps_to
SELLER_MARKETPLACE ||--o{ SALES_ORDER : receives
SALES_ORDER ||--o{ ORDER_ITEM : has
LISTING o|--o{ ORDER_ITEM : can_link_to
SELLER_MARKETPLACE ||--o{ FBA_INVENTORY_OBSERVATION : observes
LISTING o|--o{ FBA_INVENTORY_OBSERVATION : optional_mapping
PRODUCT_SKU ||--o{ PRODUCT_COST_HISTORY : has
SELLER_ACCOUNT ||--o{ FINANCE_TRANSACTION : reports
SALES_ORDER ||--o{ ORDER_FINANCE_MATCH : matches
FINANCE_TRANSACTION ||--o{ ORDER_FINANCE_MATCH : links
SELLER_ACCOUNT ||--o{ SYNC_STREAM : synchronizes
SYNC_STREAM ||--o{ SYNC_RUN : has
SYNC_RUN ||--o{ SYNC_ATTEMPT : attempts
SYNC_RUN ||--o{ SYNC_PAGE_COMMIT : commits
SYNC_STREAM ||--o{ SYNC_EXCEPTION : records

TENANT {
  uuid id PK
  string name
}
APP_USER {
  uuid id PK
  string login
}
MEMBERSHIP {
  uuid tenant_id FK
  uuid user_id FK
  string status
}
ROLE_BINDING {
  uuid membership_id FK
  string role_code
  string account_scope
}
SELLER_ACCOUNT {
  uuid id PK
  uuid tenant_id FK
  string seller_id
  string region
  string auth_status
}
SELLER_MARKETPLACE {
  uuid id PK
  uuid seller_account_id FK
  string marketplace_id
  string currency_code
}
PRODUCT_SKU {
  uuid id PK
  uuid tenant_id FK
  string internal_sku
}
LISTING {
  uuid id PK
  uuid seller_marketplace_id FK
  string seller_sku
  string asin
  string mapping_status
}
SALES_ORDER {
  uuid id PK
  uuid seller_marketplace_id FK
  string external_order_id
  string fulfillment_status
  datetime source_updated_at
}
ORDER_ITEM {
  uuid id PK
  uuid sales_order_id FK
  string external_item_id
  string original_seller_sku
}
FBA_INVENTORY_OBSERVATION {
  uuid id PK
  uuid seller_marketplace_id FK
  string original_seller_sku
  datetime observed_at
  string data_quality
}
PRODUCT_COST_HISTORY {
  uuid id PK
  uuid product_sku_id FK
  decimal unit_cost
  string currency_code
  datetime effective_from
}
FINANCE_TRANSACTION {
  uuid id PK
  uuid seller_account_id FK
  string source_key
  decimal amount
  string currency_code
}
ORDER_FINANCE_MATCH {
  uuid order_id FK
  uuid transaction_id FK
  string match_status
}
SYNC_STREAM {
  uuid id PK
  uuid seller_account_id FK
  string operation
  string high_watermark
  int lease_epoch
}
SYNC_RUN {
  uuid id PK
  uuid sync_stream_id FK
  string status
  datetime started_at
}
SYNC_ATTEMPT {
  uuid id PK
  uuid sync_run_id FK
  int attempt_no
}
SYNC_PAGE_COMMIT {
  uuid id PK
  uuid sync_run_id FK
  string page_fingerprint
}
SYNC_EXCEPTION {
  uuid id PK
  uuid sync_stream_id FK
  string error_class
}
```

## 2. 标识与作用域契约

| 实体 | 关键事实 | 唯一约束建议 |
|---|---|---|
| membership | 同一用户可属于多个租户 | tenant_id + user_id |
| seller_account | 卖家主体及 API region | tenant_id + seller_id + region（需与实际授权关系核验） |
| seller_marketplace | 卖家账户的 Marketplace | seller_account_id + marketplace_id |
| product_sku | ERP 自建 SKU | tenant_id + internal_sku |
| listing | 卖家指定 Marketplace 上的 Seller SKU | seller_marketplace_id + seller_sku + 有效期/版本策略 |
| sales_order | 平台订单与站点来源 | tenant_id + seller_marketplace_id + external_order_id（需与官方唯一范围核验） |
| order_item | 订单项平台标识 | sales_order_id + external_item_id |
| fba_inventory_observation | 时点及字段分桶 | sourceScope + seller_sku + condition/disposition + observed_at + source_observation_key |
| finance_transaction | 平台金额事件 | sourceScope + verified source ID；无 ID 进入待判定池 |
| sync_stream | 多次运行共享高水位 | tenant/account + operation + marketplaceScope + version + filter fingerprint |
| sync_run | 单次运行 | sync_stream_id + run_id |

*不是每条平台记录都有可可靠保证唯一的 transaction ID；必须确认实际字段后决定约束与合成键。*

## 3. 原始事实先于业务映射

- FBA 观测与订单行必须先保存 **source account/marketplace/seller SKU/ASIN(可用时)** 等来源字段。
- `LISTING`/内部 SKU 是可选业务关联，映射缺失不能拒收事实；后续人工修复可重算投影，但保留历史映射版本。
- 财务事件可与多个订单/行存在复杂关联，也可完全没有可用订单关联；`ORDER_FINANCE_MATCH` 保存证据、状态和匹配规则版本，不强制一对一。
- **ERP 订单事实、库存快照、财务交易分别保存**，汇总由独立可重建投影生成，不互相覆盖。

## 4. 存储数据类型和安全边界

- 内部主键 UUID，所有业务数据物理表补 `tenant_id`；与租户相关的 FK/查询/索引由 G2 评审确定。
- 金额 `NUMERIC(20,6)` 示例 + ISO 4217 币种；确定各聚合舍入规则后建立计算单元测试。
- 时间按 UTC `TIMESTAMPTZ`，UI 显示站点/用户本地时间；不要用本地时间作为外部 API 水位。
- 事实审计最小字段：`source_api`、`source_version`、`source_record_key`、`source_updated_at`、`ingested_at`、`quality_status`、`mapping_version`。
- 不默认存买家 PII 或整包 API payload。敏感凭证单独加密保存，不在通用实体表中回显。

## 5. 后续详细图纸

- 物理 ERD/外键索引/RLS、有效期排斥约束与历史数据更正方案。
- 流与运行租约的事务图，财务 event ID 真实性及更正/分配结构。
- 依据已确认 Amazon 站点和脱敏样本完成唯一键碰撞评估。

关联：[DOM-001](domain-state-model.md)、[DATA-002](source-reconciliation.md)、[SYNC-002](sync-stream-contract.md)、[IAM-001](tenant-bootstrap.md)。

## PRODUCT-DESIGN-01 · 第二十二轮概念与实际物理模型对照

[DATA-003](physical-data-design.md)为74 FR唯一实体追踪及候选物理差距；[DATA-005](physical-data-dictionary.md)209表/2224静态字段名源证据。123迁移blob与第九轮完全一致；不新造表、不把概念旧名当实际DDL。全局身份/tenant/membership/role_binding复用，角色/permission/scope/field/purpose及授权版本待设计签收；单租户FK不充分证明同站点/仓/订单行。采购实收/QC/库存movement/位置及FBA观察不同事实，调拨在途设计不双计；财务事件、报告行、账单关联、银行观察、费用分摊及利润冻结不同层，不能把对照关系当资金事实。发票应付、运输事件、FX/资金拆并、期间关账、通知及通用导入导出是候选缺口，完整总账非首发。历史NULL/版本及未核证据保留，前向迁移和隔离PG18 catalog待验，不解锁利润。
