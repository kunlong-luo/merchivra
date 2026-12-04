# DATA-003 · PostgreSQL 物理数据模型（G2 候选）

**版本 0.1 / Proposed / 未批准**（早期概念表名与现行迁移的对应关系见第八轮对照；不得据旧表名重建事实表）。面向 PostgreSQL 的**约束级设计**，非可立即执行生产迁移。目标首发 US/NA、FBA 库存优先，**不把未签署的 G1 假设固化为数据库限制**。

本轮设计审查对应 [REVIEW-004](../governance/g2-review-2026-10-30.md)、[G2-QA-001](../requirements/g2-architecture-acceptance.md)。**最新实施记录：** 初步核心实体迁移与虚构数据导入已建立在 [DATA-004 / Flyway V2](core-domain-foundation.md)；此文件仍覆盖未落地的财务、授权和审计设计，**G1/G2 未签署，迁移尚未在真实 PostgreSQL 验证**。

## 1. 数据分层与边界


```mermaid
flowchart TB
subgraph AUTH["IAM / 组织范围"]
TEN["tenant"] --> MEMBERS["membership + role_binding"]
TEN --> ACCOUNT["seller_account + seller_marketplace"]
end
subgraph CAT["目录事实"]
ACCOUNT --> LISTING["listing (source seller_sku)"]
TEN --> SKU["product_sku"]
LISTING -.明确映射.-> SKU
end
subgraph FACTS["来源事实层"]
ACCOUNT --> ORD["sales_order + order_item"]
ACCOUNT --> INV["fba_inventory_observation"]
ACCOUNT --> FIN["finance_transaction"]
ORD -.候选关联.-> FINMATCH["order_finance_match"]
FIN --> FINMATCH
end
subgraph SYNC["同步控制"]
ACCOUNT --> STREAM["sync_stream"]
STREAM --> RUN["sync_run"]
RUN --> PAGE["sync_page_commit"]
RUN --> ATTEMPT["sync_attempt"]
end
subgraph PROJ["可重建视图"]
ORD --> P["margin_projection"]
FIN --> P
SKU --> COST["product_cost_history"]
COST --> P
end
```

非可信外部平台字段先标准化再写入事实表。业务查询投影可以重算，持久原始业务 ID、金额和校验来源不可被重算覆盖。

## 2. 建议实体数据字典（第一版字段级）

| 表 | 强制关键字段（省略通用 created_at/updated_at） | 主要索引/约束 | 所有权 |
|---|---|---|---|
| `tenant` | id UUID, name, status | PK(id) | IAM |
| `app_user` | id UUID, login, password_hash/identity_ref, status | PK, login 唯一策略另定 | IAM |
| `membership` | tenant_id, user_id, status | PK(tenant_id,user_id), 双向外键 | IAM |
| `role_binding` | id, tenant_id, user_id, role_code, seller_account_id nullable | FK(tenant_id,user_id), 账号作用域同 tenant | IAM |
| `seller_account` | id, tenant_id, seller_id, region, connection_status, credential_ref | UNIQUE(tenant_id,seller_id,region)，credential_ref 只存引用 | Marketplace |
| `seller_marketplace` | id, tenant_id, account_id, marketplace_id, currency_code, timezone | UNIQUE(tenant_id,account_id,marketplace_id) | Marketplace |
| `product_sku` | id, tenant_id, internal_sku, name, status | UNIQUE(tenant_id,internal_sku) | Catalog |
| `listing` | id, tenant_id, seller_marketplace_id, seller_sku, asin nullable, fnsku nullable, source_updated_at | UNIQUE(tenant_id,seller_marketplace_id,seller_sku)（历史另表） | Catalog |
| `listing_sku_mapping` | id, tenant_id, listing_id, product_sku_id nullable, status, valid_from, valid_to, mapping_version, actor_id | 排斥同一 Listing 的有效期重叠，经审批/更正记录 | Catalog |
| `sales_order` | id, tenant_id, seller_marketplace_id, external_order_id, fulfillment_status_raw, order_time, source_updated_at, source_hash | UNIQUE(tenant_id,seller_marketplace_id,external_order_id) | Orders |
| `order_item` | id, tenant_id, sales_order_id, external_item_id, seller_sku_raw, quantity, amount, currency | UNIQUE(tenant_id,sales_order_id,external_item_id) | Orders |
| `fba_inventory_observation` | id, tenant_id, seller_marketplace_id, seller_sku_raw, fnsku nullable, condition, disposition, observed_at, ingested_at, fulfillable nullable, reserved nullable, source_observation_key, quality | 观测 ID/批次键去重；数值允许 NULL（未知） | Inventory |
| `product_cost_history` | id, tenant_id, product_sku_id, unit_cost, currency, valid_from, valid_to, revision, reason | 同 SKU/成本类型有效区间排斥重叠 | Finance |
| `finance_transaction` | id, tenant_id, seller_account_id, marketplace_id nullable, source_operation, source_record_key nullable, source_payload_hash, transaction_type, posted_at, amount, currency, reconciliation_state | **仅确认为稳定的来源 ID 允许 UNIQUE**；无 ID 进入待辨重记录 | Finance |
| `order_finance_match` | id, tenant_id, sales_order_id nullable, finance_transaction_id, evidence_json, status, rule_version, reviewer_id | 有证据才建立归属；允许多笔关联与待审 | Finance |
| `sync_stream` | id, tenant_id, seller_account_id, operation, api_version, scope_fingerprint, high_watermark, lease_epoch, lease_expires_at | UNIQUE(tenant_id,account,operation,api_version,scope_fingerprint) | Sync |
| `sync_run` | id, tenant_id, stream_id, trigger, status, started_at, finished_at | FK 到同租户 Stream | Sync |
| `sync_attempt` | id, tenant_id, run_id, attempt_no, retry_at, error_class, sanitized_error | UNIQUE(run_id, attempt_no) | Sync |
| `sync_page_commit` | id, tenant_id, run_id, page_fingerprint, committed_at, record_count | UNIQUE(run_id,page_fingerprint) | Sync |
| `sync_exception` | id, tenant_id, stream_id, source_record_key nullable, error_class, disposition | 可人工重试，原敏感 payload 不直接展示 | Sync |
| `audit_log` | id, tenant_id, actor_id, action, object_type, object_id, occurred_at, sanitized_diff | 追加审计，不允许业务普通用户覆盖 | IAM |

**留待专项设计**：退款细分/调整事件表、settlement 关联、FX 利率表与利润投影；先用逻辑字段与来源记录建模，待业务账例和真实 Finances 响应确认后再定 DDL。

## 3. 多租户防串表约束

- 所有业务事实表具有 `tenant_id NOT NULL`，双侧关联使用**同租户复合外键**（例如 `(tenant_id, seller_marketplace_id)` 指向 `seller_marketplace(tenant_id,id)`）。
- 每个被复合外键引用的目标须存在 UNIQUE(tenant_id,id) 或相应匹配键；单独 UUID PK 不足以支持复合引用。
- `role_binding` 指定的 `seller_account_id` 必须属于同 tenant；通过复合 FK 保证，不仅靠服务层过滤。
- 可选 PostgreSQL RLS 是**纵深防御**；若使用连接池，必须通过事务作用域设置租户上下文并防止上下文串请求/泄露，不能把 RLS 当成权限的唯一控制。
- 外部 ID 的去重键须纳入租户 + 平台账户/Marketplace/operation 的**实际唯一范围**；Finances 无稳定来源 ID 时不可假设唯一。

### 示例约束（说明性 SQL，非生产 DDL）

```sql
-- Conceptual only; table definitions, migrations and ownership review required.
ALTER TABLE seller_marketplace
  ADD CONSTRAINT seller_marketplace_tenant_id_id_uq UNIQUE (tenant_id, id);

ALTER TABLE sales_order
  ADD CONSTRAINT sales_order_marketplace_fk
  FOREIGN KEY (tenant_id, seller_marketplace_id)
  REFERENCES seller_marketplace (tenant_id, id);

CREATE UNIQUE INDEX sales_order_source_uq
  ON sales_order (tenant_id, seller_marketplace_id, external_order_id);

-- A NULL value means "not observed", not zero units.
-- CHECK (fulfillable IS NULL OR fulfillable >= 0)
```

## 4. 金额、时区、零与未知

- 金额 `NUMERIC(20,6)` 作为候选，原币种 `CHAR(3)`；HTTP 中用 string decimal，避免 JS 数值精度问题。
- 成本记录 `valid_from/valid_to` 建议半开区间 `[from,to)`，用 `tstzrange` + exclusion constraint/GiST 防止同 SKU/成本类别有效范围重叠。
- 时间全部保留 UTC `TIMESTAMPTZ`。订单发生、财务 posted、结算、外部 source_updated、ERP ingested 必须有不同字段。
- 库存桶在数据中允许 NULL 与 0：NULL = 没有可确认数字；0 = 来源明确返回零；旧有效快照用于参考，但不得当实时值。
- 建议保留 `source_api`、`source_version`、`source_record_key`、`source_updated_at`、`ingested_at`、`source_hash` 等最小审计字段（避免整包 PII 落库）。

## 5. 物理部署/索引与数据保留

- 所有对外列表默认 `(tenant_id, seller_marketplace_id, source_updated_at DESC, id DESC)` 或对应业务时间复合索引，索引先以查询负载和执行计划验证。
- 财务视图需要 `(tenant_id, seller_account_id, posted_at)`，同步 Stream 需要按 `next_run_at / lease_expires_at` 的任务挑选索引。
- 高容量归档/分区仅在数据规模被确认、备份/迁移策略评审后实施；不猜测 Amazon 数据保留许可。
- 多租户共享 Schema 是 [ADR-0002](adrs/0002-tenancy.md) 的 Proposed 方案，还未获安全负责人签署。

## 6. 迁移与评审准入

第一批 Flyway 迁移需分模块、可从空库应用、带 Testcontainers 集成测试。已发布迁移不修改原文件；更正用新迁移。数据回填必须对来源主键/幂等、批次断点、回滚备份和租户隔离有证明。

### 阻塞清单
DEC-04（租户与账号范围）、DEC-05（Listing 生效映射）、DEC-06/07（成本与退款）、DEC-09（Auth）、DEC-13（Finances ID/权限）及物理唯一性实测。**本设计是审查提案，不代表正式 DDL 或数据库已建立。**

关联：[DATA-001](data-model.md) / [SYNC-002](sync-stream-contract.md) / [DATA-002](source-reconciliation.md) / [G2 评审报告](../governance/g2-review-2026-10-30.md)。


## PRODUCT-DESIGN-01 · IAM物理约束增量候选（2026-12-04）

基线 bc8fa754909d96cea03ff40488a62931f4bbb138 核读V2/V3/V15/V16/V126：tenant、app_user、membership已有状态及复合PK；seller_account已有tenant+seller+region唯一键和复合归属，seller_marketplace同租户FK；role_binding关联membership及店铺，V3有NULL全局角色唯一索引，V16限制只读范围；V15邀请login全局pending唯一；V126已有credential_version及密码审计。下列名称是候选，不是已建表；先核完整迁移及PG18 catalog，复用既有事实表。

| 对象 | 候选字段/约束 | 事务与迁移 |
|---|---|---|
| membership | tenant_id,user_id PK；authorization_version bigint >=1 | 锁定租户及有效Owner；最后Owner保护 |
| local_credential | 保留user_id/login_name/password_hash/credential_version | 全局身份与租户授权版本独立 |
| tenant_role / permission_catalog | role(tenant_id,id,code,status,version)，UNIQUE(tenant_id,code)；permission(code) PK | 实例角色分离；禁用有引用角色 |
| role_permission | tenant_id,role_id,permission_code复合PK与FK | 变更与授权失效同事务 |
| role_binding扩展 | tenant_id,id,user_id,role_id,status,version，复合membership/role FK | 旧OWNER/OPERATOR_READ/SECURITY_REVIEWER保守映射 |
| grant_account / grant_marketplace / grant_warehouse | tenant_id,binding_id,resource_id复合FK及唯一键 | 具体验证资源归属，避免无FK多态ID |
| grant_field / grant_policy | tenant_id,binding_id,field_code,purpose唯一；显式全租户范围 | 禁止跨binding拼接 |
| invitation | tenant_id,normalized_login,token_hash,expires_at,version,status及范围快照 | token全局唯一；旧pending索引变更需审；已有账号先认证 |
| task/export | tenant_id,actor/service_identity,scope,authorization_version,connection_version,object_version | scope不可变，执行/提交/下载前重验 |
| audit_event | tenant_id或实例事件、actor,action,resource,request_id,occurred_at,version,outcome | 不存秘密及明文隐私 |

域约束：订单/Listing/库存/费用引用均验证tenant与实际站点；共享主数据独立权限。跨租户同Seller权属冲突不自动共享；Ads Profile独立授权。索引候选tenant+站点/仓库+排序时间+id，任务/审计tenant+status+time+id，实际列名及EXPLAIN待核。原币NUMERIC、未知NULL、批次数量/分摊守恒、追加冲正，DEC-06/07/08不预选。

迁移先只读审计重复/孤儿/NULL/旧授权，隔离备份恢复；追加前向迁移、确定性回填、旧新权限对照不得扩权、校验FK并分阶段切换；不确定暂停授权。禁止改历史Flyway或删除真实数据。RLS待G2，若选用须验证事务上下文、连接池复用及非BYPASSRLS角色。disposable PG18空库和代表性旧库、跨租户FK、重复grant、最后Owner并发、撤权任务竞态、查询计划及备份恢复均待验收。完整逐表字段差异/DDL仍待审。


## PRODUCT-DESIGN-01 · 第八轮物理模型与现行迁移对照（2026-12-04）

基线 [cd19363aca76](https://github.com/kunlong-luo/merchivra/tree/cd19363aca762cc9daef31e44a37fb83be8978ea)。完整Git Tree有123份版本迁移，最高V126，V29/32/33无文件；仅记录现状，不补号、不改历史。此次实际读取26份不同SQL（V2、10、11、19、20、21、24、26、39、42、46、54、57、62、63、64、65、73、84、91、92、103、106、112、113、119）；其余97份本轮仅按文件名归类（早轮部分已读）。下列证据是对应迁移中的定义，不是全部后续ALTER合成后的当前数据库catalog，不能断言实际环境已应用。完整迁移链仍须逐表复核并实跑disposable PG18。

| 领域 | 物理表/实际约束抽样（SQL版本，不是业务V号） | 后续迁移定位与缺口 |
|---|---|---|
| IAM/店铺 | V2 tenant/app_user/membership复合PK；role_binding复合membership及seller_account FK；seller_account UNIQUE(tenant_id,seller_id,region)，seller_marketplace UNIQUE(tenant_id,seller_account_id,marketplace_id) | V3/15/16/126早轮核读；V4/7–9/12/14/17/25/116按名定位。候选扩展role/permission、grant与版本，严禁全租户自动扩大旧授权 |
| 商品/订单/FBA观测 | V2 product_sku、marketplace_listing、listing_sku_mapping、sales_order、order_item、fba_inventory_observation；listing_one_current_active_mapping唯一索引 | V18/23/72/79/80按名定位；有效区间重叠、历史映射、同站点复合引用及查询计划逐项核实；不建同义listing表 |
| 采购/成本版本 | V19 sku_cost_version：NUMERIC(20,6)、原币、UNIQUE(tenant_id,product_sku_id,effective_from)，单开放期索引，结束日须大于开始日（不等于所有闭合区间已排斥重叠）；V20 erp_supplier、erp_purchase_order、erp_purchase_order_line、erp_purchase_receipt、erp_purchase_order_audit，同租户/订单行FK及非自审批CHECK；V42 erp_supplier_sku_rule/erp_local_purchase_plan及审计 | V37/38/43–45/69–71按名定位；发票、应付及部分付款候选，待查实际列与事务，保留原币与历史 |
| 本地库存/附件 | V39 erp_local_warehouse、erp_local_stock_movement：同租户warehouse/SKU/receipt FK，初始receipt唯一；历史未指定仓收货排除；V46 erp_receipt_quality_batch及event且改变流水；V84 erp_local_lot_proof_file_download_audit | V40–41/44/47–52/82–89按名定位，需按后续ALTER复核流水类型/唯一性、货位、批次、分配、质检、保留及下载安全；不重建库存事实 |
| 物流/FBA | V63 fba_inbound_shipment/line/receipt_event/variance_resolution：同tenant+shipment行FK，request_key及reference范围唯一，origin仅MOCK/MANUAL_UNVERIFIED；V73 fba_inbound_purchase_link及audit、active唯一索引 | V74–78/81/90按名定位；候选承运商/海运单、实际出库与第三方仓证据；内部货件不等于平台实收 |
| Ads | V64 ads_profile_reference、ads_report_import、ads_report_cost_row：Profile tenant+mp FK、NOT_AUTHORIZED、每批日期/活动唯一、原币及未验证来源 | V36手工广告归属按名定位；独立真实授权/官方收费与SKU归因待补，不把未核Profile变为真实连接 |
| 交易/结算 | V21 finance_source_event、finance_event_link_review、finance_event_review_audit：来源族+站点+key唯一；关联event/order复合tenant FK（相同站点仍需核实约束/服务）；V54 spapi_settlement_report、spapi_settlement_report_line：amazon_report_id和report_document_id站点唯一，原文档SHA、行PK | V27/28/30/31/55/56/60/116/124/125按名定位；真实来源ID、结算分类及站点归属需全链复核，不建平行交易事实 |
| 资金/FX | V57 bank_payout_import_batch、bank_payout_observation：statementRef/fileSHA/entryRef站点唯一，原币credit/fee/declaredFX NUMERIC(20,8)，MANUAL_UNVERIFIED | V58/59按名定位（V59专门batch marketplace FK）；PingPong多腿拆并、历史汇率、应付收付及核销候选，申报FX非获批报表汇率 |
| 全成本 | V91 finance_cost_source_v91及audit：原币、正金额、source_kind+source_key站点唯一、MANUAL_UNVERIFIED；V92 finance_cost_allocation_batch_v92/line/audit，单活跃分摊索引与同租户目标FK；V112 finance_receipt_cost_plan_v112/line/audit及与V92互斥触发器；V113 finance_receipt_read_epoch_v113及更新触发器 | V93–95/102/114/115按名定位；跨源重复、实际成本/来源认证、原币/费用池分摊策略仍待DEC，不把内部通过升格外证 |
| 实际销售批次/退款 | V106 finance_sale_lot_claim_v106：订单行/拣货行与原批次快照、数量、币种；operator/platform/actual COGS verified及posted受false门禁；V119 finance_original_cost_basis_v119、finance_refund_cost_slice_v119，canonical payload SHA、原成本basis捕获与不可变触发器 | V34/35/61/96–101/107–111/117/118/120–123按名定位；来源真实性、部分退货数量区间、冲正及实际回转须全链核对，不能用手工声明解除 |
| 利润报表 | V62 finance_profit_report_job/order/sku及audit，半开期间上限92天、cohort最大5000、订单PENDING/ELIGIBLE/BLOCKED，站点与订单FK；V103四表冻结触发器 | V104/105按名定位，V64业务报告不等于Flyway V64 Ads；按批捕获非全局快照。年报不能直接超V62上限，需获批分期和无重复聚合 |
| 同步 | V2通用sync_stream/run/page_commit为既有基础定义；V11 orders_sync_job/page_commit按mp单job；V24 spapi_catalog_sync_job/page_commit按mp+stream；V26 spapi_finances_sync_job/page_commit按mp；各有generation/page去重与lease字段 | V5/6/53/55按名定位；通用Stream不是已统一实现，现有各域worker保留；30min调度及历史覆盖独立，不能混用水位 |
| 运营 | V10 ops_finding、ops_automation_run、ops_finding_audit，同tenant+mp+rule+source_key唯一；V65扩展规则/认领/暂缓及ops_finding_attention_audit | V13/22/66–68/75–78按名定位；通知投影/订阅待查，认领不授权限 |
| 系统/演示 | 现有V1/5/6文件名对应Demo及sandbox；V84附件审计已读；V126早轮已读 | 通用字典、租户参数、实例运维、通知/任务与附件跨域索引均候选；隔离disposable，不能用LOCAL状态证明真实库安全 |

### 名称与版本统一（约束级设计仍待完成）

旧§2概念表名只做逻辑别名，实际优先复用：listing→marketplace_listing，product_cost_history→sku_cost_version，finance_transaction→finance_source_event及V27分解（待核），order_finance_match→finance_event_link_review；sync_stream/run/page_commit虽有V2定义，实际各域job/page表不可假定已迁移；audit_log为概念统一查询，不复制域审计事实。所有新增概念对象必须先查现行迁移与代码，确认缺口再命名。旧tstzrange提案不得套用V19日期字段（若采用日期排斥用适配的daterange或等效约束，经DEC/迁移评审）。保留已有NUMERIC精度，不批量改类型。

下一轮逐SQL提取CREATE/ALTER/DROP、PK/UQ/FK/CHECK/触发器/索引/权限，顺序合成有效schema；用disposable PG18从空库及代表旧版本迁移，查询pg_catalog与实际Flyway history校对，检查孤儿、同租户同站点归属、NULL唯一性、有效期、历史账务冻结、并发/epoch/lease及查询计划。每张表须有字段类型/默认/nullability、约束、Owner域、敏感级别、生命周期及保留策略、读写服务与FR/测试。不能从文件名推导有效schema，不能对真实库运行破坏性脚本。完整逐表字典、物理DDL和RLS策略仍未签收。


## PRODUCT-DESIGN-01 · 第九轮全迁移静态数据字典（2026-12-04）

基线 [7c76895b9d7d15228b3d4a4ca3ec23d83db2488f](https://github.com/kunlong-luo/merchivra/tree/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f)，生成唯一字段索引 [DATA-005](physical-data-dictionary.md)，其角色为精确SHA的源码派生证据，而非第二套DDL、数据库实际schema或已批准设计。全123份版本迁移读取，逐文件UTF-8字节长度与Git Tree一致，合计385,639字节；V29/32/33不存在文件，不补号、不改历史。

| 项目 | 静态提取 |
|---|---:|
| 不同CREATE TABLE定义 | 209 |
| 初始字段声明 | 2173 |
| ADD COLUMN / RENAME / DROP COLUMN | 51 / 1 / 0 |
| ALTER COLUMN | 4 |
| 按识别列动作追踪的字段名 | 2224 |
| ALTER TABLE语句 / 顶层动作 | 101 / 145 |
| 显式CREATE INDEX（含UNIQUE） | 191 |
| 显式CREATE TRIGGER | 78 |
| V113 DO动态触发器规则 | 45（15表×3事件） |
| 函数定义/替换（不同名称） | 53（49） |
| CREATE VIEW / SEQUENCE / 顶层DML | 7 / 2 / 4 |

字典按15个候选业务领域组织，每张表列出初始或ADD列定义（类型、显式NULL/NOT NULL、DEFAULT、内联约束）、原表级约束、后续ALTER及显式索引和触发器的SQL版本。所有识别到的ALTER/INDEX/显式TRIGGER均定位已声明表；列动作按版本应用，约束删除/新增仍记录历史而非简单相加。V113动态DO单独读取并把45个规则关联15表；V114/V115保留函数更新边界。隐含PK非空、隐含索引、数据库对象实际名称/权限/所有权/视图列、动态执行及旧库DML结果不能由静态词法提取证明。SQL文本空白归一，表达式最终以原迁移为准。

### 关键变更与后续迁移候选

- V40的库存流水receipt引用改为可空，随后增加operation/inspection/lot_action等来源；V39初始来源约束不能当现行全部规则。以字典列变更和实际触发器/服务联合检查。
- V68补列、回填再SET NOT NULL；V76将acknowledged_count重命名为affected_count，后续API与实体需用实际名称，不能为旧字段另建表。
- V104/105冻结报表指纹约束须保持历史NULL与成对校验；V116授权revision与sequence、V121证据revision及DROP DEFAULT、V122旧NULL阻断、V126 credential_version全局身份撤销分别复核；不能用新授权改归旧事实或补造历史证据。
- 多租户授权目标仍复用现有membership/role_binding、店铺、站点及共享主数据。新增权限字典、scope/field绑定、通知、通用参数、物流、应付/付款/FX候选须先确认真实缺口、只追加前向迁移并验证旧授权不扩大。全局身份和审计不强造tenant_id。
- 财务原币、冻结版本、来源唯一、数量金额守恒、V92/V112互斥、V113 epoch和独立审批保持。DEC-06/07/08未签署，不实现实际COGS、跨币正式核算或过账；realizedNetProfit=null。

### 实库验收尚未完成

本轮在连接器内完成读取与静态提取，无可用隔离PG18运行环境；未执行Flyway、SQL函数/触发器、代表性旧库升级或本地文档守卫。现有CI workflow_dispatch的full_suite=true可运行disposable PostgreSQL 18完整测试，但本连接器无工作流dispatch操作；不擅自改CI。待维护者在隔离环境或获准的完整CI运行后，用pg_catalog与Flyway历史核对实际表/列/默认/约束/索引/触发器/函数/视图/sequence/权限及隐含索引、schema diff和回填；记录精确SHA、版本/运行回执、失败及跳过。逐表Service读写/FR、字段敏感级别与保留期、端点权限/接口仍待进一步审查。不得对真实业务库执行清空或破坏性脚本；不能从源码字典或合成成功推定G1/G2/G3或生产GO。

## PRODUCT-DESIGN-01 · 第二十二轮全需求数据实体一致性（2026-12-04）

精确基线 [c5babd454891f1ffa3089d9de766dbf2af72a915](https://github.com/kunlong-luo/merchivra/tree/c5babd454891f1ffa3089d9de766dbf2af72a915)；比较第九轮完整静态字典基线7c76895b9d7d15228b3d4a4ca3ec23d83db2488f与本轮两个未截断Git Tree，123个版本SQL路径及blob SHA全部一致，0新增/删除/修改，共385,639字节；因此复用[DATA-005](physical-data-dictionary.md)此前已逐文件读取的209表、2224静态字段名证据，不重复生成字典或称本轮执行了全部SQL。V29/32/33缺号原样保留。另实读16份关键迁移V2/3/15/16/19/20/39/40/46/59/91/92/112/113/116/126以及8个相关Service（SkuCost/CatalogSync/BankPayoutComparison/Import/ManualReview/SettlementStatement/LocalTeam/TenantAccess），核对重点约束。74 FR唯一逐组映射，每个引用实际表名均在DATA-005标题中存在；“实体基础/部分/投影组合/候选缺口/非持久化”仅表示静态实体支持，不是功能完成率或实库验收。

| 功能需求（74项各出现一次） | 现有代表实体（非完整依赖） | 静态支持 | 差距及目标约束 |
|---|---|---|---|
| FR-DASH-01、FR-DASH-02 | `sales_order`、`finance_profit_report_job`、`fba_inventory_observation`、`ops_finding` | 投影组合 | 按授权scope/币/覆盖汇总，不能将缺项填0或把快照当已入账；趋势一致口径 |
| FR-SHOP-01、FR-SHOP-02 | `seller_account`、`seller_marketplace` | 实体基础 | 同租户复合键、外部身份/region核验；跨租户Seller权属冲突、停用及多店权限待补 |
| FR-SHOP-03 | `spapi_oauth_attempt`、`spapi_seller_authorization`、`spapi_marketplace_verification`、`spapi_oauth_audit` | 实体基础 | 保留密文、state、revision；不把OAuth证据自动映射用户grant，真实OFF |
| FR-SHOP-04、FR-ADS-01、FR-ADS-02 | `ads_profile_reference`、`ads_report_import`、`ads_report_cost_row`、`ads_report_reviewed_cost`、`finance_ad_spend_reference`、`finance_ad_spend_sku_attribution` | 部分 | 现离线收费及人工分摊，独立Ads连接、真实同步/归因指标/跨源去重仍缺 |
| FR-SHOP-05 | `seller_account`、`seller_marketplace`、`role_binding` | 部分 | 多店资源集合、个人偏好及固定/动态scope需评审；无权集合不当全店 |
| FR-CAT-01、FR-CAT-02、FR-CAT-03 | `product_sku`、`marketplace_listing`、`listing_sku_mapping`、`catalog_change_audit` | 实体基础 | 租户SKU、站点Listing独立；开放区间唯一不证明全部历史无重叠，变更版本和字段待核 |
| FR-CAT-04、FR-CAT-05 | `product_sku`、`catalog_change_audit` | 候选缺口 | 分类树、单位/包装有效版本、通用导入batch/staging/commit未在209表直接定位 |
| FR-ORD-01、FR-ORD-05 | `sales_order`、`order_item`、`orders_sync_job`、`orders_sync_page_commit` | 部分 | 独立历史/增量水位与窗口覆盖，授权/epoch及同源重放；不承诺全历史 |
| FR-ORD-02、FR-ORD-04 | `sales_order`、`order_item` | 实体基础 | 履约/退款/财务投影及来源时间分开，完整状态事件历史待评审；默认无PII |
| FR-ORD-03 | `finance_source_event`、`finance_refund_item_review`、`finance_refund_amount_allocation`、`finance_customer_return_intake_v97`、`finance_refund_cost_slice_v119` | 部分 | 退款金额/退货实物/原批次回转分开，缺真实外证hold |
| FR-ORD-06、FR-COST-04 | `finance_sale_lot_claim_v106`、`finance_sale_lot_cost_range_v117`、`finance_original_cost_basis_v119`、`finance_refund_cost_slice_v119`、`finance_profit_report_order` | 部分 | 批次范围、原始成本基础与退款保留；实际COGS及DEC-06未核 |
| FR-PO-01 | `erp_supplier`、`erp_purchase_order`、`erp_purchase_order_line`、`erp_purchase_order_audit` | 实体基础 | 原币、数量、状态及独立批准；历史不硬删 |
| FR-PO-02、FR-AUTO-01 | `erp_supplier_sku_rule`、`erp_local_purchase_plan`、`erp_replenishment_policy`、`erp_replenishment_purchase_draft_source` | 部分 | MOQ/pack/交期与建议来源，统一跨仓/跨站承诺及需求覆盖待定 |
| FR-PROC-02、FR-FIN-05 | `erp_purchase_order`、`erp_purchase_receipt`、`finance_cost_source_v91`、`bank_payout_observation` | 候选缺口 | 采购发票/应付/付款/部分核销独立实体未定位；成本来源及银行观察不能冒充已付款 |
| FR-PO-03 | `erp_purchase_receipt`、`erp_purchase_asn`、`erp_purchase_receipt_qc`、`erp_receipt_quality_batch`、`erp_local_stock_movement` | 实体基础 | 实收/QC-HOLD/释放守恒；跨表数量及审批事务、幂等需实库验证 |
| FR-PO-04 | `erp_supplier_return`、`erp_purchase_variance`、`erp_supplier_claim`、`erp_lot_supplier_return_trace` | 部分 | 退货实物及贷项/退款资金分别核证；内部结案不证明到账 |
| FR-PO-05 | `erp_purchase_order`、`erp_purchase_asn`、`erp_purchase_receipt_qc`、`erp_purchase_followup_finding` | 投影组合 | 全量授权聚合、原币、交期/QC样本与回钻 |
| FR-INV-01、FR-INV-03 | `fba_inventory_observation`、`spapi_catalog_sync_job` | 实体基础 | 来源快照/新鲜度/UNKNOWN与显式ZERO分离，不累加FBA快照 |
| FR-INV-02 | `erp_local_stock_policy`、`erp_local_stock_finding`、`erp_replenishment_policy` | 实体基础 | 本地/站点来源不同；未知/过期不判缺货 |
| FR-INV-04、FR-INV-05、FR-INV-06 | `erp_local_warehouse`、`erp_local_stock_bin`、`erp_local_lot_position`、`erp_local_stock_movement`、`erp_local_stock_operation`、`erp_local_lot_action`、`erp_local_lot_count_review`、`erp_local_lot_transfer_ack` | 部分 | 现调拨直接双边记账、ack非二次入库；独立盘点审批/在途模型待批准，库存与位置不可重复加总 |
| FR-INV-07、FR-FBM-02、FR-LOG-02 | `erp_local_lot_pick`、`erp_local_lot_pick_line`、`finance_sale_lot_claim_v106`、`finance_sale_lot_signed_dispatch_v107`、`finance_wms_return_observation_v99`、`finance_dispatch_custody_dossier_v108` | 部分 | 拣货非实发，WMS签名非外部身份；通用3PL快照/履约适配未定 |
| FR-FBA-01 | `fba_inbound_shipment`、`fba_inbound_line`、`fba_inbound_receipt_event`、`fba_inbound_purchase_link`、`fba_purchase_exception_case` | 实体基础 | 本地报告/计划/差异非Amazon实收；来源版本、数量和范围校验 |
| FR-FBA-02、FR-LOG-01 | `fba_inbound_shipment`、`fba_inbound_purchase_link`、`finance_cost_source_v91`、`finance_cost_allocation_line_v92` | 候选缺口 | 运输服务商/运输单/船次/提单/事件与费用关联未直接定位；不可把FBA货件当全物流 |
| FR-COST-01 | `sku_cost_version`、`erp_purchase_order_line`、`erp_purchase_receipt` | 实体基础 | DATE历史价、原币；仅开放区间唯一，完整历史排斥待核 |
| FR-COST-02、FR-COST-03 | `finance_cost_source_v91`、`finance_cost_allocation_batch_v92`、`finance_cost_allocation_line_v92`、`finance_receipt_cost_plan_v112`、`finance_cost_settlement_line_link_v94`、`finance_cost_settlement_line_identity_v102` | 部分 | 同源/跨源风险、V92/V112互斥、守恒与独审；真实费用及G1未核 |
| FR-COST-05 | `finance_profit_report_job`、`finance_profit_report_audit`、`finance_receipt_read_epoch_v113`、`finance_refund_compensation_proposal_v123`、`finance_refund_compensation_approval_v123` | 部分 | 旧快照不可覆盖，epoch/补偿提案不是已过账 |
| FR-FIN-01 | `finance_source_event`、`finance_transaction_breakdown`、`finance_transaction_reference`、`finance_breakdown_rule` | 实体基础 | 来源ID、原币及叶子分类；完整性未知不填0 |
| FR-FIN-03 | `finance_event_link_review`、`finance_settlement_statement`、`finance_settlement_event_link`、`spapi_settlement_report`、`spapi_settlement_report_line`、`finance_settlement_source_review`、`finance_settlement_category_mapping_v124`、`finance_settlement_category_approval_v125` | 部分 | 三源核对不相加，mapping批准不激活；真实结算资金归属未核 |
| FR-FIN-04、FR-PAY-01 | `bank_payout_import_batch`、`bank_payout_observation`、`bank_payout_manual_review`、`spapi_settlement_report` | 候选缺口 | 已有手工对照；汇率政策/FX费/资金账户/多对多拆并提现/银行流水身份需正式模型，DEC-08待批 |
| FR-FIN-06、FR-FIN-07 | `finance_profit_report_job`、`finance_profit_report_order`、`finance_profit_report_sku`、`finance_profit_report_audit` | 候选缺口 | 已有冻结报表不是正式会计期间/总账；关账与法定会计P2独立决策 |
| FR-FIN-02、FR-RPT-01、FR-RPT-02 | `finance_profit_report_job`、`finance_profit_report_order`、`finance_profit_report_sku`、`finance_source_event`、`bank_payout_observation` | 投影组合 | 贡献、利润、资金流区分；未核actual profit null；混币分列 |
| FR-RPT-03、FR-RPT-04 | `sku_cost_version`、`erp_local_stock_movement`、`erp_purchase_order`、`finance_profit_report_job`、`finance_profit_report_audit` | 部分 | 库存价值待计价政策，冻结CSV重验；通用export job及下载授权/期限候选 |
| FR-AUTO-02 | `ops_finding`、`ops_finding_audit`、`ops_finding_attention_audit`、`fba_purchase_exception_case`、`erp_purchase_followup_finding` | 实体基础 | 域异常状态及审计；全量scan清除门禁 |
| FR-AUTO-03 | `ops_finding`、`fba_purchase_exception_policy` | 候选缺口 | 提醒策略不等于通知投递；订阅/inbox/delivery/outbox未直接定位，不能扩权 |
| FR-SYNC-01、FR-SYNC-02、FR-SYNC-03 | `sync_stream`、`sync_run`、`sync_page_commit`、`orders_sync_job`、`spapi_catalog_sync_job`、`spapi_finances_sync_job`、`spapi_settlement_scan_job` | 部分 | 通用V2实体与实际域worker并存；统一任务身份/授权版本/取消/历史覆盖，不重建事实 |
| FR-SYNC-04、FR-SYNC-05 | `bank_payout_import_batch`、`ads_report_import`、`spapi_settlement_report`、`finance_profit_report_audit` | 部分 | 域导入/导出审计存在；通用staging、脱敏API日志、导出任务、文件范围待定 |
| FR-MOCK-01 | `demo_snapshot`、`demo_sync_run`、`sandbox_sync_run`、`sandbox_page_stream`、`sandbox_page_commit` | 部分 | 固定合成租户/LOCAL标识不足证明独立数据库，真实库禁seed |
| FR-SYS-01、FR-SYS-04、FR-SYS-05 | `tenant`、`app_user`、`membership`、`role_binding`、`local_owner_invitation`、`fba_exception_owner_permission` | 候选缺口 | 现角色字符串/单店scope与旧FBA能力；90权限目录/自定义角色/细scope/field/purpose/grant版本及实例目录待批 |
| FR-SYS-02 | `app_user`、`local_credential`、`local_password_audit` | 实体基础 | V126全局credential_version；会话注册/个人撤销生命周期待评审 |
| FR-SYS-03 | `tenant`、`membership`、`local_credential` | 候选缺口 | 实例身份/受控首Owner/备份恢复独立于租户，实例目录读码未批准；运维事实不强造tenant |
| FR-SYS-06、FR-SYS-07 | `local_team_audit`、`local_password_audit`、`spapi_orders_role_review_audit`、`spapi_finances_role_review_audit`、`finance_cost_source_audit_v91` | 部分 | 现域独审及追加审计，统一用途/事件查询投影及拒绝审计待评审，不复制事实 |
| FR-SYS-08 | `ops_rule_setting`、`erp_local_stock_policy`、`erp_local_lot_disposition_proof_file`、`erp_lot_proof_file_governance` | 部分 | 域字典/文件已有基础；通用参数版本与用途、统一文件元数据投影待设计，禁止删除证据 |
| FR-UI-01、FR-API-01 | 无专属表 | 非持久化 | 界面/合同非数据库实体；复用现同源API、i18n、分页/幂等/错误，偏好存储另评审 |

### 关键物理约束复核及前向迁移候选

| 范围 | 已有源码证据 | 目标/未证边界 |
|---|---|---|
| 全局身份与租户 | V2 tenant ACTIVE/SUSPENDED、app_user ACTIVE/DISABLED、membership ACTIVE/REVOKED；V3全局login与NULL seller scope部分唯一索引；V15邀请与membership审计、pending login全局唯一；V16 OPERATOR_READ必须指定account，邀请默认OWNER；V126 credential_version与全局password audit | 不重建身份；候选显式角色及已有账号接受邀请、租户状态/授权版本分离；最后Owner由LocalTeamService租户锁保护，非DB唯一键自动保障；停用与撤权保留历史membership及审计。全局身份不造tenant_id |
| 自定义RBAC | role_binding当前只有id/tenant_id/user_id/role_code/seller_account_id五列，FK同租户membership和account，V3修复NULL唯一 | 复用/扩展role_binding成为授权绑定；候选租户角色目录、90码全局权限目录、角色动作关联、类型化scope与字段/用途/可委派版本、独立服务主体；实际表名/DDL待G2。不能用无约束(resource_type,uuid)多态引用替代同租户复合FK；优先类型化关联子表，跨scope关联另验，实例身份单独。旧Owner/OPERATOR_READ/SECURITY_REVIEWER/FBA映射按原权限精确对照，不自动放大，禁止默认迁移所有Owner到全敏感权限 |
| 映射/成本有效期 | V2 listing_sku_mapping有版本唯一、同租户Listing/SKU FK、valid_to>valid_from及单开放ACTIVE索引；V19 sku_cost_version有日期唯一/单开放区间、DATE边界；SkuCostService锁SKU并关闭现开放版本、拒绝倒序重叠 | 部分唯一索引不证明所有封闭区间不重叠；历史区间冲突先只读诊断。候选按业务批准选择[t起,t止)有效期排斥（tstzrange与daterange分别适配）或同等事务约束；不强改历史或选择会计计价算法 |
| 采购/库存 | V20 receipt通过(tenant,PO,line)复合FK防错误PO行；V39 receipt warehouse可NULL历史兼容、有符号movement、同租户仓/SKU/receipt；V40操作支持source/destination warehouse及operation来源；V46 QC batch独立receipt/warehouse/SKU/inspection FK | 同租户FK不证明所有关联都对应同一实收/SKU/仓；需跨表一致性和数量守恒事务，旧receipt无仓不能自动归默认仓。现transfer双边即时入账，目标若新增在途需独立事实/状态及不重复计量迁移，禁止重复入账；负例覆盖并发超收/超扣、重复幂等及隔离批次 |
| 财务/费用 | V30 settlement_event_link唯一(tenant,event)，同租户statement/event FK；SettlementStatementService另校同站点候选、币；V59 payout observation加强(tenant,marketplace,batch) FK；V91原来源不可变、V92 batch/line审计及锁、V112 receipt plan排斥V92并金额守恒 | V30同租户并不足以证明同站点、币、结算期间或外部归属；候选先核旧行再考虑更强复合FK，不能擅自回填新归属。来源金额/分配/未分配守恒、真实收费身份另核；不把银行手工匹配或已审费用当实付/过账 |
| 并发与历史证据 | V113 tenant revision、V114/115优化触发边界；V116 report_auth_revision及grant/role revision成对检查；V126 credential_version；第九轮已有V104/105、V121/122历史NULL阻断 | 全局credential、租户membership/grant、Seller授权、证据revision职责不同，不合并为一个版本；任务固定来源/actor/授权，撤权及提交同锁复验。旧证据缺捕获不能补造，冻结利润及退款证据仍hold |

### 候选迁移顺序及验收（不是可执行DDL）

1. 在隔离PG18复现当前123迁移及代表旧版本（至少IAM早期V16、仓库V39/46、财务V92/112、最新V126），比对Flyway历史和pg_catalog的PK/UQ/FK/CHECK/partial index/trigger/function/view/sequence/权限/所有权/RLS；旧版本fixture只用合成数据，版本点须按真实依赖确认。先做孤儿、跨站关联、NULL、区间重叠、数量金额冲突只读审计；未知保持待核，不自动删除/补造。
2. 经维护者及G2批准后只添加新前向迁移，不修改已应用SQL；先新增兼容结构和约束准备，分批回填明确可证明的权限/归属，验证计数及历史指纹，无法确定进隔离待审队列。新授权默认拒绝，角色切换前做旧权限对照、跨租户/跨店/跨仓/字段/独立审核负例；未签收不启用新grant执行。
3. 校验约束及查询计划（必要时使用适用的NOT VALID→VALIDATE；并发索引另评审Flyway事务边界），受控切换读写，保留旧事实及审计；备份与恢复演练必须先于真实迁移，不以删库/修改Flyway checksum作回滚。RLS是否启用及连接池/数据库角色边界仍G2待决，不宣称已实现。
4. 独立核实真实费用/实际收货/资金及G1、DEC-06/07/08前不确认actual COGS/realizedNetProfit或正式关账。候选发票/运输/FX/通知/导入等须逐模块选最小物理模型，复用现表，不另造平行事实库。具体保留期限、删除合法性、备份加密、RPO/RTO、实例读取码及PII用途待签署。

本轮仅完成74项实体静态追踪及关键DDL复核；未完整逐表Service读写、字段敏感标签/保留期、SQL执行、pg_catalog或迁移升级验证。新增AC-ARCH-DM01–DM08见[QA](../requirements/acceptance.md)，下一动作逐路由页面清单及设计交接（物理运行验收仍阻塞，不称G2签收）。
