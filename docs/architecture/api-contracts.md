# API-001 · 前后端契约基线（设计稿）

> **不是已经实现的 API。** G2 已补充 [API-002 可机读 OpenAPI 3.1.1 候选](../api/README.md)，包含核心 Schema/Operation；尚非已签署的最终契约。现行Web使用同源Session/CSRF；旧JWT/bearer为早期候选，DEC-09正式认证政策仍未签署。 本文先冻结资源语义、租户身份、请求幂等、分页与错误行为。精确 JSON Schema/状态码在 G3 前生成 OpenAPI 文件并评审。

## 1. 设计原则

- 根路径 `/api/v1`；经 TLS + 认证调用（health 等有限白名单除外）。
- 用户身份/tenantId 从服务端可信认证上下文读取；**请求体的 tenantId 不参与授权**。
- 使用 UTC ISO-8601 时间戳（RFC3339），金额用字符串十进制 + ISO 4217 currency：`{"amount":"40.00","currency":"USD"}`，避免 JS 浮点。
- 时间查询采用 `from` 包含、`to` 不包含，页面必须回显用户时区与数据截止时间。
- 展示操作结果带 `sourceSystem`、`sourceUpdatedAt`、`lastSyncedAt`、`completeness`。
- 响应中不返回 Amazon Refresh Token、客户 PII 或内部密钥引用。
- POST/PUT 需要明确定义幂等性：手动触发同步建议使用 `Idempotency-Key` 请求头（租户+操作者+资源作用域内唯一）。

## 2. 资源端点（提案）

| Method | Path | 角色 | 成功响应 | 关键错误 |
|---|---|---|---|---|
| POST | /auth/login | 未登录 | 安全会话 + 最小用户信息 | AUTH_FAILED、RATE_LIMITED |
| GET | /me | 已登录 | 用户角色及作用域 | UNAUTHENTICATED |
| GET | /seller-accounts | Admin/运营只读 | 店铺与授权状态 | FORBIDDEN |
| POST | /seller-accounts | Admin | 创建连接草稿，不回显秘密 | CONFLICT、VALIDATION_ERROR |
| GET | /listings | 运营/授权只读 | 映射状态与最新来源时间 | INVALID_FILTER |
| PATCH | /listings/{id}/mapping | 运营/Admin | 新映射版本 | VERSION_CONFLICT、AMBIGUOUS_MAPPING |
| GET | /orders | 运营/财务/授权只读 | 订单分页与状态分离 | INVALID_TIME_RANGE |
| GET | /orders/{id} | 同上 | 订单行 + 来源/关联 | NOT_FOUND |
| GET | /inventory/fba | 运营/授权只读 | 状态桶/新鲜度 | STALE_DATA（元数据警告） |
| GET | /finance/transactions | 财务/Admin | 事件和分配/归属 | FORBIDDEN |
| GET | /reports/margin | 财务/Admin | 预估/已入账**不同列** | INCOMPLETE_DATA（正常数据状态而非 HTTP 错误） |
| POST | /sync-runs | Admin/运营 | 202 + runId | ACTIVE_RUN_EXISTS、ROLE_MISSING |
| GET | /sync-runs/{id} | Admin/运营 | 进度/警告/最后检查点 | NOT_FOUND |

**HTTP 状态约定**：查询成功 200；创建异步 run 202；验证失败 400/422；未认证 401；认证但无权 403；跨租户资源 404 或统一不可识别拒绝策略（不能泄露存在性）；幂等冲突 409；服务内部 500。确切实现前制定错误字典。

## 3. 页面统一响应示例（虚构）
```json
{
  "data": [{
    "id": "ord_mock_001",
    "externalOrderId": "MOCK-001",
    "marketplaceId": "MARKETPLACE_MOCK_US",
    "fulfillmentStatus": "SHIPPED",
    "refundStatus": "PARTIAL",
    "financialStatus": "PARTIALLY_RECONCILED",
    "amount": {"amount": "40.00", "currency": "USD"},
    "sourceUpdatedAt": "2026-10-28T10:00:00Z",
    "lastSyncedAt": "2026-10-28T10:01:10Z",
    "completeness": "PARTIAL"
  }],
  "page": {"nextCursor": null, "hasMore": false},
  "meta": {"requestId": "req_mock_123"}
}
```
**注意**：示例 Marketplace ID 仅虚构，不能拿来调用 Amazon。

## 4. 异步任务创建示例
```json
{
  "sellerAccountId": "acct_mock_001",
  "marketplaceIds": ["MARKETPLACE_MOCK_US"],
  "resource": "ORDERS",
  "mode": "INCREMENTAL"
}
```
服务端根据权限和已记录的 `sync_stream` 决定窗口，不允许客户端直接提交任意 `highWatermark`。返回 `202 {"runId":"run_mock_01","state":"QUEUED"}`。

## 5. 错误结构与可执行行为

```json
{
  "error": {
    "code": "AMAZON_AUTH_REVOKED",
    "message": "店铺授权已失效，请管理员重新连接",
    "retryable": false,
    "details": {}
  },
  "meta": {"requestId": "req_mock_124"}
}
```

| 错误码 | HTTP（建议） | UI 行为 | 服务端行为 |
|---|---|---|---|
| UNAUTHENTICATED | 401 | 返回登录 | 记录安全事件 |
| FORBIDDEN / RESOURCE_NOT_FOUND | 403/404 | 不显示对象身份 | 防止资源枚举 |
| VERSION_CONFLICT | 409 | 提示刷新并重试编辑 | 不覆盖历史 |
| ACTIVE_RUN_EXISTS | 409 | 跳转已有任务或排队 | 保持单 stream 租约 |
| AMAZON_AUTH_REVOKED | 422/503 视触发入口而定 | 提醒管理员连接 | 停止对应同步 |
| AMAZON_RATE_LIMITED | 429/503 视代理场景而定 | 告知任务等待 | 在 Worker 内退避重试 |
| SOURCE_DATA_INCOMPLETE | 200 + completeness | 展示数据不完整 | 不把未知当 0 |
| INTERNAL_ERROR | 500 | 展示 requestId | 日志脱敏并关联 trace |

外部 Amazon HTTP 错误与本地 API HTTP 状态不要求完全相同；**不要把后台任务的 429 原样直通为用户的普通查询 HTTP 429**。

## 6. 分页与排序

本地列表使用不透明游标 `nextCursor`（标识固定排序键+过滤条件），限制 `pageSize` 的最大值待压测决定。默认按 `sourceUpdatedAt DESC, id DESC` 保持稳定；游标失效返回结构化错误。Amazon 的 `paginationToken` 是内部适配器专用，永不对浏览器公开。

## 7. G3 补件

正式 OpenAPI 3.1 文件、JSON Schemas、鉴权 scheme、错误枚举、请求/响应脱敏样本、权限矩阵和契约测试必须在第一条业务 API 开发前批准。

## PRODUCT-DESIGN-01 · 多租户/多店铺目标契约（候选）

沿用现有REST版本及OpenAPI/Orval；具体新增端点待原型后对照现有合同，不在此虚构实际路径。所有操作取得服务端可信身份、活动租户、有效授权绑定及资源范围。客户端tenant/shop/marketplace/warehouse仅作请求目标或过滤条件，不能授权。用户任务、导出、下载带授权版本及不可变作用域，授权变更重验；跨租户或旧标签页上下文冲突安全拒绝。列表/计数/汇总/搜索/关联详情使用同范围，字段裁剪；无权资源不泄漏存在性。授权委派与角色变更审计、并发版本/最后Owner校验。独立审核、CSRF、幂等、金额原币与错误脱敏不降级。详见[IAM](tenant-bootstrap.md)及[SEC-002](../security/tenant-enforcement.md)。


## PRODUCT-DESIGN-01 · IAM/SHOP接口详细候选（第三轮）

实际接口/源码及差距见 [RTM](../requirements/traceability.md) 第三轮。继续复用现行 Spring Session/CSRF、/auth/me、/auth/active-tenant 与 Springdoc/Orval；下表新增或扩展内容均为待批准合同，非已开放API。旧表中的 /me、JWT等为早期候选，不覆盖现行实现。

| FR | 候选 method/path（/api/v1） | 输入/输出及权限 | 状态与关键负例 |
|---|---|---|---|
| SYS-01/05 | GET /auth/me（扩展）；POST /auth/active-tenant（扩展） | userId、activeTenantId、availableTenantIds保留兼容；候选tenantContextVersion、authorizationVersion、能力投影；切换输入目标tenant及预期上下文版本 | 当前选择无效、旧标签页、跨租户拒绝；不得静默改归其他租户 |
| SYS-03 | GET/POST /instance/tenants；POST /instance/tenants/{id}/suspend 或 /restore | 实例独立权限；名称、首Owner邀请、期望版本；只返实例元数据 | 201/200；重复、最后有效管理边界、未授权403；暂停不删除财务事实 |
| SYS-01/04 | GET /team/members；GET/POST /team/invitations；POST /team/invitations/{id}/revoke（扩展） | member.read/invite/revoke；明确roleId及grant scope；返回状态、期限，令牌仅签发时展示 | 不允许缺省Owner；超委派403；重复/过期409或统一不可见；幂等且不回显token历史 |
| SYS-01 | POST /auth/invitations/accept（扩展） | 新用户受保护建立凭据；已有用户须认证且身份匹配后接受，不能提交新密码覆盖旧凭据 | 原token一次性、撤销/过期/已消费拒绝；接受时重验租户及委派 |
| SYS-01/04 | POST /team/members/{id}/suspend 或 /restore；POST /team/members/{id}/revoke（扩展） | member.update/revoke，expectedVersion，审计原因；仅本租户membership | 其他租户资格不受影响；最后Owner/并发409；撤权旧任务及下载重验 |
| SYS-04/05 | GET /permissions；GET/POST /roles；PATCH /roles/{id}；GET/POST /team/members/{id}/grants；POST /team/grants/{id}/revoke | role.read/create/update/grant/revoke；明确权限码、资源、字段、可委派集合、版本；预览候选与保存分开 | 角色与资源均同tenant；禁止拼接scope、自提权、未知权限码、旧版本409 |
| SYS-02 | POST /auth/password（保留）；GET /auth/sessions；POST /auth/sessions/{id}/revoke（候选） | 当前认证主体的会话元数据与撤销；不返回会话ID秘密/凭据；现行CLI恢复保留 | CSRF/旧凭据/旧版本/跨用户拒绝；持久会话注册策略待评审 |
| SYS-06/07 | 保留域审批API；GET /audit-events（候选） | 对应域approve/review与资格；audit.read、游标/范围/动作筛选 | 自审、越权、历史篡改拒绝；审计不能通过计数/字段泄漏 |
| SHOP-01 | GET/POST /seller-accounts（扩展）；PATCH /seller-accounts/{id}；POST /seller-accounts/{id}/suspend 或 /archive | shop.read/create/update；displayName/region/expectedVersion；创建保留现有Idempotency-Key | 列表scope过滤；Seller身份不可任意改归；停用阻断新任务，归档不删事实 |
| SHOP-02 | GET /seller-marketplaces；POST /seller-accounts/{id}/marketplaces（扩展）；PATCH /seller-marketplaces/{id} | shop.read/update；绑定实际region、currency/timezone及版本；状态变更影响任务 | 错region/外租户拒绝，重放不重复，站点不可改归 |
| SHOP-03 | 保留既有oauth/start/status/audit/verify/revoke/rotate-key及private-authorization系列 | shop.connect/revoke及各独立安全资格；按原协议，不输出秘密；连接版本 | 店铺暂停、授权撤销、旧回调/任务拒绝；真实OFF及外部核验不变 |
| SHOP-04 | 保留Ads profile/report；独立Ads连接start/status/revoke候选，具体OAuth回调及供应商契约另审 | ads.connect/revoke、独立Profile及scope/连接版本；先授权核证 | 不复用Seller凭据，不虚构已获批API；真实OFF |
| SHOP-05 | 多店筛选在各领域GET/page请求增加显式资源集合；偏好接口待定 | 服务端取授权交集或拒绝越权显式筛选（错误策略待统一）；列表/计数/导出同口径 | 不允许空集合解释为全租户；混币不无标识合计，旧cursor/上下文409 |

### 请求与授权一致性合同（候选）

- Session仍是身份权威；业务请求携带期望活动租户/上下文版本仅作一致性校验，不能作为授权凭据。首次无选择允许明确引导；已选择失效不得回退。旧客户端兼容路径须逐项审查，敏感写入缺上下文时失败封闭。租户切换更新版本并清理客户端缓存/表单，服务端拒绝旧版本请求；不能只依赖前端取消请求。
- 变更使用expectedVersion/CAS、明确幂等范围、事务内重验grant及资源归属，资源不存在或无权按统一不可枚举规则处理。任务持久化原tenant/scope/version，提交与下载重验。不得用新授权改归旧任务。已提交事务不承诺撤销。
- 读取DTO按同一授权裁剪字段；禁止将未授权金额返回0、隐藏字段后仍通过总计/导出泄漏；UNKNOWN是业务数据质量，不是权限。响应携带requestId及机器可读错误；401认证失败、403动作拒绝、404不可枚举、409上下文/版本/幂等冲突，具体错误码需与现行API差异审查。
- 审核申请与决定使用原证据ID/版本、独立资格和不同actor，原财务/平台门禁继续强制。OpenAPI操作ID、错误schema、前端Orval生成及迁移兼容在实现前评审，不提前创建同名API。


## PRODUCT-DESIGN-01 · 商品/订单/库存/同步接口候选（第四轮）

现有路径与代码证据见[RTM第四轮](../requirements/traceability.md)。以下为扩展/新增候选（根/api/v1），不是新开通接口。沿用Session/CSRF、tenant context version、同grant校验、现有OpenAPI/Orval与分页；服务端验证内部资源ID。动作目录遵循IAM。

| FR | 接口操作候选 | 输入、输出与权限 | 状态/拒绝 |
|---|---|---|---|
| CAT-01/04 | GET/POST /catalog/skus；PATCH /catalog/skus/{id}；/catalog/categories与/units候选 | catalog.read/create/update；共享范围，规格、单位、状态、version；单位换算另版 | SKU重复/在用归档/循环/旧version 409；无硬删 |
| CAT-02/03 | 保留 /seller-marketplaces/{mp}/listings/page；扩展 /catalog/listings/{listingId}/map | catalog.read/map；站点和共享SKU双边资格、expectedMappingVersion；历史区间/来源 | 未映射仍保留事实；重叠/跨租户/旧版本拒绝 |
| CAT-05 | 候选 /catalog/imports（创建预览）、/{id}/commit | catalog.import及对应create/update；文件hash、模板版本、行错误、幂等key | PREVIEW_READY→COMMITTED/REJECTED；过期、权限变化、行冲突不静默提交 |
| ORD-02/04 | 保留订单page/items；候选GET /seller-marketplaces/{mp}/orders/{orderId}及/events | order.read；时间窗、渠道FBA/FBM、状态、稳定cursor；履约/退款/财务独立DTO及历史 | 无权/不存在不枚举；未知渠道单列；默认无PII |
| ORD-03/06 | 保留refund-items/return-intakes/contribution-preview/cost-readiness | order.read与相关cost/finance/field权限；独立退款ID、实收证据及版本 | 重复扣减拒绝，退款不等于退货，不完整净利润null |
| INV-01/03 | 保留inventory/fba/page，扩展来源/quality/observedAt及多店集合 | inventory.read；明确站点及币种，桶为可空数量 | UNKNOWN/STALE/CONFLICT为数据状态，ZERO须有观测；拒绝跨scope cursor |
| INV-02 | 保留warehouse-alerts policies/findings，FBA规则按现有补货域扩展 | inventory.read及operations.configure/resolve的同一适当范围；阈值、状态、来源截止 | 缺观测不判缺货；重复告警抑制与历史保留 |
| INV-04/05 | 保留lot-locations、released-lots、warehouse-operations、lot-lifecycle；候选单据submit/approve/execute/reverse | inventory.receive/issue/transfer/count/adjust/approve，仓库双端权限、requestKey、版本、批次 | 草稿→提交→审核→执行/冲正；不足、重复、旧余额、自审拒绝；已有操作兼容待审 |
| INV-06/07 | 保留positions/page、allocation、pick-preview/picks、in-transit；候选订单行分配与实际发运关联 | inventory.read/issue；店铺、仓库、订单行、批次、数量、外部证据 | 拣货非实发；单次归属、数量守恒，缺外证不确认COGS |
| FBM-02 | 保留WMS return reconciliation；候选只读3PL文件接收及对账，不先定供应商API | inventory.read/data.import/logistics.reconcile；外仓SKU映射、来源/行键、签发者 | 仅内部/未核材料隔离；不自动发货或回传 |
| ORD-01/05/SYNC-01/03 | 保留各域start/step/status；候选 /sync-schedules、/sync-backfills、/sync-runs/{id} | data.sync与底层域权限；tenant/mp/stream、周期、范围、幂等key、版本；候选202 runId | 独立增量水位和历史覆盖；禁止活动任务重叠，429退避，撤权/旧lease拒绝 |
| SYNC-02/05 | 保留 /operations/sync-tasks、profit-reports/export.csv；候选任务detail/retry/cancel及通用日志/导出 | data.read/retry/cancel、report.export/download；原scope、cursor、脱敏error | 取消不是回滚已提交页；下载重新授权，旧cursor/版本拒绝 |
| SYNC-04 | 保留域导入路径；候选 /data/imports及/{id}/preview、/commit | data.import及底层权限；file hash、类型/大小/AV、模板和版本，逐行错误 | staging不进正式事实、不认证外证；重复/撤权/病毒/冲突拒绝 |

列表跨店统一稳定排序+唯一tie-breaker；cursor绑定tenant/contextVersion、资源集合、筛选、排序、授权版本，旧cursor不能授权新资源。明确选择空集合不解释为全店。原始平台事件只追加或按经核定版本更新投影；同时间戳不同内容/缺时间戳不自动覆盖，先保留冲突证据。是否引入统一查询端点、审批工作流状态迁移及物理DDL须完整对照现行实现后评审；不可绕过已存在财务、证据及安全门禁。


## PRODUCT-DESIGN-01 · 采购/物流/FBA/Ads接口候选（第五轮）

现有接口详见[RTM第五轮](../requirements/traceability.md)，下列扩展/新增均候选，/api/v1前缀省略。复用现有Session/CSRF、同grant、contextVersion、expectedVersion、requestKey、Springdoc/Orval与领域服务；不新增平行采购/费用事实库。

| FR | 接口候选及复用 | 数据、动作权限与约束 |
|---|---|---|
| PO-01 | 保留/purchasing/suppliers、orders/page、orders/{id}及submit/approve/cancel/receive；候选PATCH供应商及受控订单修订 | purchase.read/create/update/submit/approve/receive；共享供应商/SKU、仓库scope；原币、明细、审批、版本。执行后不可硬删；不同主体审批与版本校验 |
| PO-02 | 保留/purchasing/planning/supplier-rules、recommendations、plans/convert/cancel | MOQ、packMultiple、leadTimeDays、报价原币、需求版本和requestKey；purchase.create及对应共享/仓库权限；计划转草稿不自动下单，重复/陈旧证据409 |
| PROC-02 | 候选/purchasing/invoices、/payables、/supplier-payments及关联/核销动作 | invoiceRef、签发者、原始凭证引用、PO行、账期、原币/金额、付款日期与独立银行证据；purchase.read及finance.import/reconcile/submit/review、field.funds_read/cost_read在同绑定资格内；付款与发票多对多分配、部分付款/预付及退款冲正；无证不确认已付 |
| PO-03 | 保留orders/receive、supplier-asns、quality/inspect、receipt-batches/release | PO行/ASN/仓库/实收/质检数量及版本；purchase.receive与对应inventory.receive及双边资格；未审、超量、重复、隔离未放行拒绝；不破坏既有独立复核 |
| PO-04 | 保留quality/returns、lot-supplier-returns、disputes/claims/variances；财务退款关联候选 | purchase.return、对应仓库和finance.reconcile等独立权限；退货批次、实发/签收、贷项/退款凭证；退货不可超原批次，实物与资金状态分别跟踪 |
| PO-05 | 保留delivery与supplier-performance分页；扩展采购金额、未交数量及原币报表 | purchase.read、相关field.cost_read；期间/供应商/仓库及样本覆盖，原币分组，回钻同scope；无样本不造绩效分 |
| FBA-01 | 保留/fba/marketplaces/{mp}/shipments及动作、purchase-links和purchase-reconciliation | logistics.read/create/update/reconcile及相关采购/仓库范围；计划、在途、reported received、独立来源、差异、版本；未核来源不得标记平台实收 |
| FBA-02/LOG-01 | 候选/logistics/carriers、/transport-orders、/transport-orders/{id}/events及/charges；复用FBA关联和cost-sources/allocations | 承运商、船次/箱柜/提单、起讫仓、事件时区、费用类别及签发原件；logistics.create/update/reconcile，费用审核另需cost/finance资格；海运分摊基准待DEC，不默认任何算法 |
| LOG-02 | 复用WMS return及成本源；候选只读FBM发运/账单导入与订单行关联 | logistics.reconcile/data.import及订单/仓库范围；承运商、运单、订单行、实际出库、签收和费项行；仅按证据确认，不发起平台写入 |
| ADS-01 | 保留/ads/marketplaces/{mp}/profiles、reports、reviewed-costs及独立授权候选；保留/finance/.../ads-spend/attributions | ads.read/import/sync/connect/revoke，字段与Profile scope；报表/收费行身份、版本、窗口、币种、来源；重复/重叠/撤权失败封闭，Ads与Finances同费仅一次 |
| ADS-02 | 候选/ads/marketplaces/{mp}/analytics，扩展现有报表事实而非另造来源 | ads.read、成本/利润字段另验；日期、campaign、SKU、归因窗口、曝光点击、广告销售、总销售、覆盖及币种；ACOS/TACOS分母0/未知返回不可计算，不把缺报表当0 |

付款、运输及Ads真实连接接口均需独立来源、权限和完整物理设计评审后再实现，不能把现有手工声明和内部批准升级为真实核证。具体外部API/供应商未确认，不预写虚构对接。错误、授权、分页与并发遵循前轮合同。


## PRODUCT-DESIGN-01 · 成本/财务/资金/报表接口候选（第六轮）

实际方法证据见[RTM第六轮](../requirements/traceability.md)。以下复用或扩展均为评审候选；/api/v1前缀省略，mp为内部站点UUID。权限语义按IAM同一grant校验动作、scope与字段，新增permission code须统一注册而非随意开放。财务写入仍受独立复核、真实来源及G1门禁。

| FR | 接口候选与复用 | 输入/输出及约束 |
|---|---|---|
| COST-01/04 | 保留/catalog/skus/{skuId}/costs、/finance/marketplaces/{mp}/orders/{id}/cost-readiness及refund-cost-readiness、period-refund-profit-guard；实际批次归属/证据合同复用现有来源链 | cost.read/write及订单/批次scope；原币、成本版本、有效日、数量、实际实发与来源身份；计价策略和实际回转未批不产生真实COGS |
| COST-02/03 | 保留cost-sources、batch/review、identity-check、collision-cases、settlement-line-links、settlement-attribution、allocations/decision；统一费用归集查询候选 | cost.read/write/review及finance.review资格；source/row/version、原币、归属对象、审核、未分配余额；CAS、守恒、唯一有效分摊、防重复费用、原始证据不可改写 |
| COST-05/FIN-06 | 保留profit-reports/audit、capture-verification；候选/finance/periods及/{id}/corrections、recompute、close/reopen（正式关账动作不启用） | 期间/快照ID、原版本、影响scope、原因、规则/证据版本；finance.review及独立资格；新版本追加，原冻结不可覆盖，关账必须另批 |
| FIN-01/03 | 保留events/breakdowns/buckets、classification-rules、settlements/candidates/preview、reports/lines/finance-comparison、finances-sync；统一差异查询候选 | finance.read/import/reconcile、原始交易/结算行、事件及入账时间、分类版本、来源差异、hold；订单预估与结算不可相加 |
| FIN-04 | 候选/finance/fx-rates及双币报表视图；保留bank comparison原币对照 | finance.read/import/review、base/quote、rateDate/timezone、source/version、decimal precision、rounding；原币不变，未知汇率null，获批前只并列原币 |
| FIN-05/PAY-01 | 复用bank-payout-imports、bank-comparison、manual-bank-review；候选/finance/payables、/payments、/receipts、/fund-transfers及核销/冲正 | finance.read/import/reconcile/review及资金字段资格；原始凭证、主体、币种、金额、credit/reserve/fee/FX/withdrawal/bank、关联分配、状态版本；拆并守恒，转移非收入，禁止自动支付 |
| FIN-02/RPT-01 | 保留contribution-preview、sku-profit-preview、cost-profit-readiness、cost-waterfall-preview；候选统一订单/SKU/ASIN/店铺利润视图 | profit.read及成本字段scope；净销售、参考/实际COGS区分、已知贡献、费用类别、未分配、覆盖、blockerCodes、realizedNetProfit（仍null）；不将敏感度命名实际利润 |
| RPT-02/03 | 保留profit-reports；候选经营损益/资金流/库存估值/采购报表查询 | report.read及底层数据、成本与资金字段scope；期间/时区、原币、快照/规则/汇率版本、来源截止、估值资格；经营与资金分开，未批不展示已核估值 |
| RPT-04 | 保留profit-reports/{jobId}/export.csv、sku-profit-preview/export.csv、capture-verification；候选统一报表任务与版本下载 | report.export/download及同scope字段重验；requestKey、filter digest、manifest、捕获时点、完整度、下载审计；即时报表标非冻结，冻结导出不得重新读实时财务；权限失效拒绝 |
| FIN-07 | P2仅领域边界，不注册正式总账API | 科目/复式凭证/账簿/法定报表需独立会计政策、专业评审及范围批准，非首发目标 |

统一报表DTO候选：period basis（订单发生/财务入账/实际资金日）、currency/viewCurrency、sourceCoverage按费用类/站点、eligible/blocked/pending及未分配余额、ruleVersion/fxVersion/sourceManifest、snapshotKind（即时/按批捕获/全局一致候选）、blockerCodes、verified flags、nullable amounts。字段无权与业务UNKNOWN区分；无法授权的汇总/下载拒绝或受控裁剪，不以隐藏列代替服务端权限。现有V64/V188/V194合同不原地重定义；新增版本须迁移兼容、OpenAPI及独立重算验收。


## PRODUCT-DESIGN-01 · 经营/运营/设置与通用接口候选（第七轮）

现有代码证据见[RTM第七轮](../requirements/traceability.md)。以下扩展或新增均为候选，/api/v1省略，沿用Session/CSRF、原授权事实、contextVersion与同一grant。新增权限码名称在总体IAM交叉复核后统一，不自动启用。

| FR | 复用及候选接口 | 数据、授权及失败边界 |
|---|---|---|
| DASH-01/02 | 保留/business-overview与质量CSV、/operations/summary及findings/page；候选/dashboard/metrics、/trends | dashboard.read及底层订单/库存/财务字段权限；显式店铺站点集合、日期/时区/原币、覆盖/截止时间、可回钻链接；上期无基数不造增长率；质量CSV非损益 |
| AUTO-01 | 保留replenishment policies/suggestions/priorities/purchase-drafts、operations规则；规则预览候选 | operations.configure及对应业务scope、rule version、阈值/时效、来源指纹、expectedVersion及requestKey；缺数据/过期拒绝生成草稿；不自动对外下单或平台改动 |
| AUTO-02 | 保留/operations/findings/page、scan、state/claim/release/snooze/unsnooze/attention-audit、exception-insights；统一待办来源引用候选 | operations.read/resolve及底层scope、source identity、状态版本、责任人、暂缓原因与期限；认领不能授予审批资格；底层事实未解决不能假标完成；重开审计 |
| AUTO-03 | 候选/notifications、/{id}/read、/notification-subscriptions | 仅本人授权范围、来源事件/接收者/渠道去重、偏好及版本；查询与生成均重验，撤权后无标题/计数/内容泄漏；外部渠道暂不启用 |
| MOCK-01 | 保留独立Pages及受控/demo系列；sandbox replay/advance仅隔离test/disposable环境候选 | 明确MOCK origin及固定数据集，不接真实凭据；持久业务库/真实连接禁止写合成事实；不把LOCAL状态当安全隔离证明 |
| SYS-08 | 保留域规则及lot-proof-files；候选/settings/dictionaries、/parameters、/files（通用元数据索引） | settings.configure及领域权限；namespace/key、类型、版本、生效日、i18n标签；文件真实类型/大小/AV/SHA/原归属/下载审计；关键政策另审批，不提供在线SQL/secret读取 |
| UI-01 | 候选/auth/preferences语言及独立报表币种偏好；不由语言切换授权或折算 | 个人范围、locale、viewCurrency、version；支持zh-CN/en，未批FX仍不可换算；业务状态码与翻译文案分离 |
| API-01 | 复用Springdoc/OpenAPI、Orval七组现有生成和merchivraFetch；逐端点统一合同 | 稳定operationId/schema、HTTP status+机器码+requestId、分页/cursor、幂等及expectedVersion；请求身份以服务器为准，错误不含秘密/PII；现有客户端兼容逐项迁移 |

统一API复核需列出实际Controller method/path、条件开关、DTO/校验、权限/字段/数据来源、查询事务、幂等键、cursor范围、错误字典、OpenAPI operationId、Orval或手写消费方及正反例；不因文档接口候选而提前生成或暴露端点。API错误建议保留可机读code/requestId及HTTP状态，前端本地化显示，不能解析中文文案判断业务状态。允许现有204/file/CSV及域契约的明确差异，不强制改写已冻结财务接口；完整生成覆盖、版本兼容与CI差异需后续验证。


## PRODUCT-DESIGN-01 · 第八轮API交叉复核

[IAM-001 §6/8](tenant-bootstrap.md)为候选权限码唯一目录。本轮API候选使用的37个可识别域权限码与字典对照，补report.read/settings.configure，另候选settings.read；不自动授权。斜线表示列举可用动作，不表示任一动作能执行所有端点；具体每method的必要权限、字段、双边资源与独立资格待逐端点表，复合操作分别完整匹配grant。GET preferences仅本人；设置/文件读取需settings.read及域授权。实例动作不混租户权限。实际Session/CSRF与/auth/me优先于早期/me和JWT/bearer占位；DEC-09尚未正式签署，OIDC/MFA独立评审，不重构认证。

报表范围对照V62：单job最大5000订单、92天半开窗口；年度/跨店候选需要分段覆盖清单、同规则/币种/日期语义、原来源唯一、跨段无重叠及完整失败处理，不能扩大既有端点限额或汇总不完整数据。统一错误建议保留HTTP状态/机器码/requestId（当前mutator仅错误文案）；既有204/文件/CSV与冻结财务合同不得被通用封装破坏。旧财务接口与成本/Ads同币限制不能通过伪造折算绕开，跨币新增合同待DEC。

下一轮执行完整端点清单：method+path（实际/候选分栏）、Controller/Service、表/事务、条件开关、授权表达式、输入/输出/错误/cursor/幂等、OpenAPI operationId和客户端消费、FR/页面/测试。当前只核对字典和部分路径，不称全接口合同完成。物理表/SQL见[DATA-003](physical-data-design.md)，逐FR映射及评审准入见[RTM](../requirements/traceability.md)。


## PRODUCT-DESIGN-01 · 第十轮实际端点全量静态索引（2026-12-04）

基线 [222ade6abb3003de86fbbf697c2a8e4a234edea9](https://github.com/kunlong-luo/merchivra/tree/222ade6abb3003de86fbbf697c2a8e4a234edea9)，建立 [API-003](api-endpoint-inventory.md) 唯一源码索引：110个匹配*Controller*.java文件（含22个版本后缀），111个RestController类（WmsSigningSourceController.java含额外包级类），475个显式method/path，无重复。读取字节长度与Git Tree逐文件一致，合计363,422字节。另记录Spring Security filter登录/退出等入口，未计入475；非运行时Spring mappings全量证明。

七份apps/web/openapi实际Orval生成输入共185个不同operation，method/path逐个均匹配Controller；匹配185/475=38.95%，其余290未在七份输入中定位。该比例不是API完成率、实际生成客户端调用率或HTTP契约通过率；现有手写客户端应按实际使用逐步迁移，不以覆盖比例为理由重写稳定接口。保留历史docs/api/openapi.json候选与运行时Springdoc导出区别。接口索引列出签名、源码注解行、直接字段调用、OpenAPI operationId/声明状态、已定位鉴权入口及初步目标权限。

实际权限：425个方法直接调用Owner gate currentTenant，4个直接调用currentReadTenant，46个未直接调用这两者；已分类为间接helper、协议、租户切换、Demo等，不能断言无鉴权。FbaPurchaseExceptionController/OperationsExceptionInsightsController为Owner加域能力检查；MarketplaceReadController使用authorizedMarketplace与站点SQL；WMS QC及Seller角色review调用decision/decide；保留独立审核。详见[API-003](api-endpoint-inventory.md)。Spring Security Session/CSRF、CredentialVersionFilter与ReadOnlyStaffGuardFilter仍是现行基础，不改真实授权。

本轮69个方法提出初步权限/协议控制候选，406个方法明确待逐method核定（默认拒绝），不是已授权。特别保留POST preflight只读语义、文件下载与审计、审批不同主体、旧授权版本/任务/并发栅栏。逐method的DTO嵌套字段/类型/错误语义、Service深层调用/事务/物理表、字段scope、前端调用点、测试及实际HTTP/运行时OpenAPI仍待核；不按HTTP动词自动生成权限或全部重构。下一轮按高风险权限/财务/库存域批次补齐，逐项留真实证据。隔离PG18实库验证仍缺，不能用静态API或schema字典关闭AC-ARCH-01–05。

## PRODUCT-DESIGN-01 · 第十一轮高风险财务合同

[API-003](api-endpoint-inventory.md)原29个待核method补候选AND、资源/字段、独立资格及Service/表/前端/测试证据；累计98/475候选、377待核（原69为第十轮历史）。83码不变；写返回金额仍须read/field、跨域覆盖不足不得误称无重复。保留V91原币、V92/V112互斥、V94/V95/V102关联和银行同币人工匹配门禁。不以候选解除Owner或独立审核；DEC/G1未签不确认实际利润或到账。完整DTO/运行时合同及AC-ARCH-03/05未验证。

## PRODUCT-DESIGN-01 · 第十二轮利润/退款/实际批次合同

[API-003](api-endpoint-inventory.md)原45个method补候选，累计143/475、332待核；新增report.run为独立计算任务候选（84码），不自动授予既有角色，不等于finance.close/reopen或实际过账。报表create/step/resume必须核冻结cohort及所有源范围、执行主体、授权版本与审计；现行step/resume service无actor参数，候选须补而非冒称已实施。读取/导出不得返回未授权金额、订单、批次或不完整总额，冻结CSV仅完成快照，实时预览另列。V197/V210–214/V216/V249内部证据不得升级真实回转、外证或actualBatchCogs；原币、V121 revision、V113 epoch、V92/V112互斥及独立审核保持。GET候选成本不赋内部写入权限。完整DTO/错误/HTTP/实库未验证，真实门禁不变。

## PRODUCT-DESIGN-01 · 第十三轮采购、收货与库存/FBA基础合同

[API-003](api-endpoint-inventory.md)补35个原待核method（178/475，297待核），84码不变。采购Detail及PendingReceipt含unitCost，返回金额需field.cost_read和底层读授权；缺权不能伪造0，待批准数量专用DTO。收货PO/ASN/目标仓双边授权，QC-HOLD与PO更新同事务，非可售；Receive现无requestKey，幂等合同待实现。通用库存POST按OUTBOUND/TRANSFER/COUNT分支，调拨两端授权，COUNT直接调整现状与候选独立批准明确区分。FBA dispatch/review/reconcile缺执行人参数，补身份、版本及审计为设计要求，手工/MOCK不确认平台实收。游标与重放须重验授权。现行Owner及原400/403/404/409边界不放宽，尚未运行验证。

## PRODUCT-DESIGN-01 · 第十四轮质检、批次、货位、ASN与FBA采购关联

[API-003](api-endpoint-inventory.md)58项候选，累计236/475，239待核。QC新批次只记录，legacy隔离负向流水需额外候选审批；分件grade全量守恒，release独立最终inspector，候选扩展至所有grade作者；已放行重放仍重验权限。split/move同仓QC_HOLD，grade后冻结；putaway不增库存，FIFO/FEFO拣货原子扣位置及全仓，不选会计计价。ASN承诺及未关联receipt容量守恒，ETA比较旧值，已有receipt禁取消；重放actor合同待补。FBA链接DRAFT/PO/ASN容量、不同主体确认及撤回原规则不变，不用内部证明认证外证。扫描全tenant需全scope或经批准的显式范围。所有候选未实施/运行验证。

## PRODUCT-DESIGN-01 · 第十五轮批次对账与证据治理

[API-003](api-endpoint-inventory.md)40项候选，累计276/475、199待核。COUNT_OBSERVATION无写；独立审短缺原子扣位置和流水，盈余先EVIDENCE_REQUIRED，仅绑定已批准未定位量；目的仓ack非第二次入账（现行TRANSFER即时双端入账，在途可售隔离为待评审缺口）。处置先已扣隔离，审批、执行报告、供应商退货、元数据审阅、原件分开；内部证据不证明外部事实。新增evidence六个独立候选码，metadata、bytes、审核与治理分权，原件AV/SHA/下载审计与安全头保持，未经内容资格拒绝；容量只预警，hold/保留/处置复核为NO_DELETE。未实现新授权或运行验收。

## PRODUCT-DESIGN-01 · 第十六轮供应商、交付及补货合同

[API-003](api-endpoint-inventory.md)49项候选，累计325/475、150待核。交付全量汇总先授权且不将ASN/待检当可售；差异/索赔按动态action分权，关闭不入账；供应商评分现行60/40、本地样本不足null。报价及计划金额需cost.read+field.cost_read，写报价另cost.write；本地计划版本/同SKU未完采购约束与FBA同观测唯一分别保留，仅创建DRAFT，跨来源承诺防重待统一。当地仓未交PO按tenant/SKU非仓；FBA新鲜完整观测与7/28日历史分别保留，不用历史信号直接下单；不宣称统一FBA/FBM预测，500条旧列表不能当全量。90码不变，候选未实现/运行验证。

## PRODUCT-DESIGN-01 · 第十七轮同步与FBA异常

[API-003](api-endpoint-inventory.md)42项候选，累计367/475、108待核。FBA最近100货件有界、源指纹与版本/批量预检/人确认不等于外证；旧六capability独立保留，未定制Owner FULL不作为新IAM默认。Catalog LIVE-only、Orders MOCK/LIVE互斥、Finances verified read-only，保持现有租约/epoch/页commit及重试，不把单页step称周期增量验收。候选绑定执行者/委托/授权版本，在fetch前和commit同锁重验；来源范围不得改归新授权。Ads只MOCK/MANUAL_UNVERIFIED，review不升级LIVE。全局Demo及LOCAL Sandbox仅独立合成环境，不自动授真实tenant权限。90码不变，候选未运行验证。

## PRODUCT-DESIGN-01 · 第十八轮财务核心合同

[API-003](api-endpoint-inventory.md)57项候选（55原待核+2全限定@PostMapping漏录），现424/477、53原索引待核，477为已知下限。源交易/原始报告/本地账单/银行核证分层，不把三者相加；分类仅完整同币叶子守恒预览，未知非0；订单分配按版本独立审核，广告basisPoints≤10000但仍UNVERIFIED。报告三源净额一致不足以证明订单引用、方向、叶子、唯一归属；分类映射草稿/审批回执非激活。账单link只LIVE同币唯一，候选期间/真实结算归属及独立更正。Reports job保留grant/role revision及lease栅栏，补执行人委托。90码不变，G1/DEC、realizedNetProfit=null、NO-GO不变；候选未运行验证。

## PRODUCT-DESIGN-01 · 第十九轮证据与角色合同

[API-003](api-endpoint-inventory.md)53项补候选，现静态索引477/477、原待核标记0（全量重新扫描待办）。费用源/结算行身份、唯一独审和V102原始捕获仅本地支持；缺历史捕获不补造，潜在冲突不等于实扣重复。退货claim/包裹/签名V1/V2/QC/一次性key possession分层，不能据签名写库存或COGS。托管dossier→私有原件SHA/AV→公钥签名→部署离线PKIX/CRL均不认证真实外部身份；legal hold不删不导出。Orders/Finances角色申请、独审及紧急撤销分开，7日角色证据不授Amazon角色，保留现SECURITY_REVIEWER。90码不变，候选未实施，真实净利润null。

## PRODUCT-DESIGN-01 · 第二十轮静态接口合同复核

精确基线 [5fc39919e528bc46568f1a798083dae8ae0885db](https://github.com/kunlong-luo/merchivra/tree/5fc39919e528bc46568f1a798083dae8ae0885db)：全部331主Java源文件、110命名Controller/111类，477个显式映射注解与API-003源码行双向一致；七份生成输入185唯一method/path全匹配（38.78%，292未定位）。详见[API-003](api-endpoint-inventory.md)，非运行时mapping/完整schema验证。90权限码、75种末列词法引用、15未直接引用、0未登记，8协议/健康入口非业务域码。Ads独立review、全租户ops scan完整源与旧capability、OrderItemView原币金额与reference PII用途修正为候选，字段通用门禁见[IAM](tenant-bootstrap.md)。保持现行授权及真实门禁；全量角色矩阵、字段DTO投影、动态分支、运行时Spring mapping/PG18仍待验收。

## PRODUCT-DESIGN-01 · 第二十一轮角色/候选操作一致性

[IAM-001 §20](tenant-bootstrap.md)90×10候选矩阵及15项FR追踪为唯一细权限合同；[API-003](api-endpoint-inventory.md)477条静态端点不变。成员reviewer enabled、FBA权限差量、同步stream、异常动作、仓库及文件治理按分支校验，未知拒绝。role.grant/revoke用途区分成员委派/FBA能力/外部角色证据，不能互通；旧独立资格保留。正式finance.close另独立权限、G1/外证，不启用；settings.read仅业务配置；实例租户目录GET独立读取码缺失待决策（不以instance.health替代），备份/恢复候选部署运维而非公共API。所有新增候选操作未实施，不新增OpenAPI/Orval输入。


## PD30-G01 · 系统设置精确动作引用

本轮细化的唯一逐动作合同见[页面规格](../design/navigation-and-page-states.md) PD31-M/R/S/P/C/A/E。复用本文件SYS-01/02/04/05/08候选路径；现有Owner/Session/CSRF不变。特别注意现currentTenant回退与readable currentReadTenant分离，候选写入固定tenant context及版本，禁止旧上下文自动改归；默认Owner邀请、跨租户已有账号、角色/字段授权、会话列表、参数和统一审计均为未实现候选，不加入现行OpenAPI或Orval。新增候选接口待维护者/G2签收后才实现。精确方法/状态、字段及证据七命令/容量阈值以PD31各组为准，不复制第二套合同。


## PD30-G02 · 实例管理精确动作引用

唯一逐动作候选见[页面规格](../design/navigation-and-page-states.md) PD32-T/H/B。GET /instance/tenants及详情缺独立读取资格，默认拒绝；POST创建/暂停/恢复仅相应实例权限、固定版本/上下文及审计，首Owner引导不能冒用现Owner邀请。候选GET /instance/health为最小观测投影，不等于私有Actuator/公开ping，不提供任意诊断代理。备份/恢复采用受控运维合同，暂不确定HTTP形态，不提供网页下载/在线覆盖/删除；备份元数据读与独立恢复审批待批准，V68仅disposable，V141不证明真实备份/PITR或生产批准。90码及477现端点不变，未新增OpenAPI/Orval输入。


## PD30-G03 · 成本核算精确动作引用

唯一逐动作候选见[页面规格](../design/navigation-and-page-states.md) PD33-H/E/A/G/C；现V19参考单价非实际COGS、V91八类正数站点原币/批量1–20、V92每源一个活动方案且与V112互斥、V252候选成本及退款风险只读。统一更正路径为N，不新增公开端点或Orval。V91冲突/结算行审查枚举分离、原币/独审/范围门禁与V113/冻结证据不降级；DEC-06/07/08/G1未签，不选会计政策。实际端点仍以API-003，90码/477端点不变。


## PD30-G04 · 财务管理精确动作引用

唯一逐动作合同见[页面规格](../design/navigation-and-page-states.md) PD34-T/R/P/B/X/C/L。现交易sourceType必填、键集1–100；报告展示100行非全量、V273精确tuple五类别1–200、双SHA独审非激活；本地结算92日与链接写入期间复验缺口；银行CSV 64KiB/50行/7列、唯一同币人工复核、FX声明非政策。应收应付、PingPong拆并、获批历史FX及正式关账均N/X，FIN-L P2排除；不新增公开端点/Orval/权限码。既有接口索引477及IAM90码不变；DEC/G1/外证前不确认真实利润或到账。


## PD30-G05 · 利润报表精确动作引用

唯一逐动作见[页面规格](../design/navigation-and-page-states.md) PD35-O/D/P/I/E。V91 readiness 366日/50源与V64 92日/5000订单区分；V33签名贡献与V188未核敏感度非实际利润；即时SKU页30订单、CSV为重新计算ORDER行；V64冻结cohort不冻结全源，最终1000 SKU、V194完整非空无阻断才出整期金额和CSV。step无操作/重试及并发3活跃限制待运行核验，旧worker委托授权待建。统一年度/跨店/库存估值及历史导出清单X/N，不新增API/Orval/权限，477端点/90码不变；DEC/G1/外证未齐，实际利润null。


## PD30-G06 · 店铺管理精确动作引用

唯一逐动作见[页面规格](../design/navigation-and-page-states.md) PD36-S/M/C/A。店铺现Owner全租户、站点读100条、仅UNCONFIGURED可添加；Seller唯一性tenant内，跨租户归属政策未定。OAuth/私有/验证开关分开，claim/verify后最终提交授权重验及public method隔离缺口，V116报告双revision与全stream fence区别；角色独立、24h参与/7日角色资格，Ads仅本地NOT_AUTHORIZED。候选生命周期/目录/真实Ads均X/N，不新增API/Orval/权限/DDL，477端点/90码不变，真实门禁OFF。


## PD30-G07 · 商品管理精确动作引用

唯一逐动作见[页面规格](../design/navigation-and-page-states.md) PD37-P/L/M/C/I。SKU裸after/100条与Listing绑定筛选键集不同；归档仅检查活动映射、无CAS；V2单当前映射不保证历史区间排斥，OrderCost按时间及唯一候选阻断。Catalog同步未知时间更新及同Seller重授revision/worker风险待验。分类单位与C/imports均N，候选PREVIEW_READY与原子提交统一、不循环单行写入；数量精度/文件约束待批。不新增API/Orval/DDL/权限，477端点/90码不变，真实门禁OFF。


## PD30-G08 · 订单管理精确动作引用

唯一逐动作见[页面规格](../design/navigation-and-page-states.md) PD38-O/R。订单键集及1000行/三状态、现金额字段无独立门禁、24h初窗/末页watermark/PAUSED无恢复、观察旧值和旧授权ABA；V34数量/V35金额/V63复核/V171声明/V172包裹/V173–175签名及QC分别核证，note必填，V121非重用revision与V99去重。完整退款队列/实收及成本回转均X/N，保留DEC/G1与实际利润NULL；不新增API/Orval/DDL/权限，477端点/90码不变。


## PD30-G09 · 采购管理精确动作引用

唯一逐动作见[页面规格](../design/navigation-and-page-states.md) PD39-S/P/O/R/T/PAY。供应商90日局部绩效与MOQ/pack、FBA报价成对字段、PO直接创建/收货无幂等、审批/取消/ASN承诺风险；V46新批次QC-HOLD至独立放行与legacy V44负向调整不同；退货reference可空、差异review/close无body、索赔唯一及供应商回执不记款。付款/发票复用PD34-P唯一财务领域，N未实施，DEC/G1未核。477端点/90码不变，不新增API/DDL/权限。


## PD30-G10 · 库存管理精确动作引用

唯一逐动作见[页面规格](../design/navigation-and-page-states.md) PD40-F/W/B/L/M/A/S/3。FBA先选最新再筛origin/quality；本地账簿0非实物核证、SKU搜索限制；分件/上架不重复增库存、拣货非会计计价；V40直接COUNT与V50独审分离，V49即时双腿与V50回执非在途闭环，V51盘盈须原receipt；预警target严格大于阈值。V203/V204与WMS公钥只证局部完整，3PL统一连接N。477端点/90码不变，不新增API/DDL/权限，DEC/G1和真实门禁未核。

## PD30-G11 · 物流管理精确动作引用

唯一逐动作见[页面规格](../design/navigation-and-page-states.md) PD41-F/H/B/C。现FBA本地MOCK/MANUAL_UNVERIFIED、发运仅拦PROPOSED而非要求每行CONFIRMED，100/500/1000有界查询；PO/ASN容量非实物批次；异常workbench版本+fingerprint与Owner专项capability；V92只SKU/ORDER/PERIOD，不等于按航段落地成本，与V112排他。V204及WMS签名不证实际履约；承运商目录/航段/完整3PL尾程N。477端点/90码不变，无新API、DDL或权限，DEC/G1及真实门禁未关闭。

## PD30-G12 · 广告管理精确动作引用

唯一逐动作见[页面规格](../design/navigation-and-page-states.md) PD42-R/A。V64本地SP_CAMPAIGN_DAILY、50/100/500有限查询、规范化SHA非原件、独审重叠主键；V36手工source独立key、租户SKU候选、basisPoints≤10000、逐行舍入差异、缺独审/CAS及重建ABA。绩效、实际收费、分配、订单收入独立；跨V64/V36/V91及结算行统一收费身份尚未核，不可重复扣费，真实OAuth/外证/DEC/G1不关闭。477端点/90码不变，无新API/DDL/权限。

## PD30-G13 · 经营总览精确动作引用

唯一逐动作见[页面规格](../design/navigation-and-page-states.md) PD43-D/T。V89质量概览全租户无日期/店铺参数、101站点拒绝、最新任务非选期成功报告、RR非持久快照，质量CSV另取；V95实时队列ACTIVE/ACTIONABLE/ALL及tenant/actor/filter游标、V85专项FBA过滤、snoozed交集非独立计数。统一多店期间指标及跨域待办X/N，现状态动作未绑责任人/版本，禁止替代独审；477端点/90码不变，无新API/DDL/权限。

## PD30-G14 · 运营管理精确动作引用

唯一逐动作见[页面规格](../design/navigation-and-page-states.md) PD44-R/E/C/A/N。V22严格target>point、48h/5min、V70需求非净销量、V71报价上限/空值编码、V74本地PO非全承诺，V37/V38同观测防重非跨来源防重；scan禁用/缺来源CLEARED非解决、DONE抑制、FBA截断保留、通用规则与优先级版本差异、调度默认OFF。财务异常有限只读；审批/通知统一投影N，原域授权及独审不变。477端点/90码不变，无新API/DDL/权限。

## PD30-G15 · 数据管理精确动作引用

唯一逐动作见[页面规格](../design/navigation-and-page-states.md) PD45-S/T/B/I/L/M。轮询非持久周期、Orders PAUSED无resume及Catalog/Finances start重开generation、Reports双revision与部分页checkpoint、监控summary未随筛选及无cursor；历史回补N、银行严格CSV与原字节SHA非认证、通用导入/日志N、全局Demo及LOCAL-逻辑scope非物理隔离。477端点/90码不变，无新API/DDL/权限。
