# DATA-005 · Flyway 源码数据字典（静态证据索引）

**EVIDENCE / 静态提取 / 2026-12-04 / 非最终 pg_catalog。** 精确基线 [7c76895b9d7d15228b3d4a4ca3ec23d83db2488f](https://github.com/kunlong-luo/merchivra/tree/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f)。仅服务 [DATA-003 物理设计](physical-data-design.md)；迁移SQL是实际DDL的权威来源，本文件不另立可执行DDL、不改变或批准设计。全123份版本SQL均读取，UTF-8字节长度与Git Tree逐文件一致，合计385,639字节；缺号V29/32/33为仓库现状。按版本顺序进行保留单引号、双引号、dollar-quote、括号层级及注释的词法切分；不是PostgreSQL解析器或实际执行。

- 209 个不同 CREATE TABLE 定义；2173 条初始字段声明，51 条ADD COLUMN、1 条RENAME COLUMN、0 条DROP COLUMN、4 条ALTER COLUMN；按识别的静态列动作计算 2224 个字段名（非实库列数）。
- 101 条ALTER TABLE语句，145 个顶层ALTER动作；191 条显式CREATE INDEX（含UNIQUE，不含约束隐式索引）；78 条显式CREATE TRIGGER与V113另外15表×3事件=45条动态触发器生成规则；53 条函数定义/替换、7个CREATE VIEW、2个CREATE SEQUENCE、4条DML。计数是源码语句而非最终数据库对象数。
- 下文按候选领域归类（不代表已实现的模块隔离或权限）。字段按CREATE/ADD声明和后续列动作列出：重命名采用新名并保留原声明；主键隐含NOT NULL、CHECK/默认值/约束/索引等需结合后续ALTER及catalog解释。表内约束为初始定义，历史ALTER可增删或替换；不把初始约束和后续约束简单相加。SQL文本压缩空白用于索引，精确表达式以源链接为准。未执行函数体、动态DDL或DML，未导出视图列、依赖、所有权、数据库角色/RLS/实际保留期限；真实第三方证据、G1/G2/G3及生产门禁不变。

## 领域导航与敏感度

| 领域（候选） | 源码表数 | FR及权限/生命周期审查范围 |
|---|---:|---|
| 演示与隔离 | 5 | FR-MOCK-01/SYNC；仅隔离合成环境，不将固定demo tenant当作真实库隔离证明。 |
| 身份与权限 | 8 | FR-SYS-01/02/04–07；全局身份及租户成员独立，凭据/令牌不可展示，角色和授权版本变更需审计。 |
| 店铺与授权 | 13 | FR-SHOP-01–05/SYS-06/07；授权与站点归属、凭据加密、停用/撤权；原密钥不可出库展示。 |
| 商品 | 4 | FR-CAT-01–05；租户共享SKU及站点Listing分离，映射历史保留。 |
| 订单 | 2 | FR-ORD-01–06；站点订单/行来源与独立状态，客户PII、金额字段限制。 |
| 库存与仓库 | 32 | FR-INV-01–07/FBM-02/SYS-08；实物和外部快照分离，批次守恒及私有附件/保留审核，不推断真实COGS。 |
| 同步与任务 | 10 | FR-ORD-01/05、SYNC-01–05；固定scope、租约、页提交、重试；token、请求及诊断敏感，历史与增量水位分离。 |
| 运营 | 12 | FR-AUTO-01–03、DASH-02；同源告警幂等、认领及状态审计；通知不扩权。 |
| 成本与批次退货证据 | 44 | FR-COST-01–05、ORD-03/06、INV-07、FBM-02；原始费用、分摊、实发及退款证据，私有文件与签发主体独立核证，保留不可变事实。 |
| 采购 | 23 | FR-PO-01–05/PROC-02；供应商/采购/应付线索原币，价格及合同敏感，批次实收独立，历史不硬删。 |
| 财务与结算 | 26 | FR-FIN-01/03–07、PAY-01/RPT；来源行原币及结算差异、回转/归属、Maker/Checker，不自动过账。 |
| 广告 | 7 | FR-ADS-01/02/SHOP-04；Profile独立，费用/归因/真实收费区分，原币和外证保留。 |
| 资金 | 4 | FR-PAY-01/FIN-04/05；银行凭证、FX及到账敏感；手工对照不等于认证，拆并守恒。 |
| 利润报表 | 4 | FR-FIN-02/06、RPT-01–04；冻结cohort及捕获行，指纹非外证，禁止历史覆盖。 |
| 物流与FBA | 15 | FR-FBA-01/02/LOG-01/02；货件及采购关联、人工差异与外证分开，未核不视为实际运输。 |

全局身份、凭据与实例审计不应伪造tenant_id；合成快照不作为真实业务事实。后续逐表读写Service/权限表达式、具体字段敏感标签、数据保留和清除策略须经安全/合规评审。无明确保留批准不得删历史或原件；不记录真实秘密/PII/第三方原件，本文件只有schema。

## 逐表源码字段、约束及演进

每节的 `字段` 是原始/新增列声明，列修改单列；约束、索引及触发器均带版本。每个V号对应本文最后的迁移清单和精确Git源。隐含索引、默认生成名、运行时依赖、动态条件以实库验收为准。

## 演示与隔离（5表）

FR-MOCK-01/SYNC；仅隔离合成环境，不将固定demo tenant当作真实库隔离证明。

### `demo_snapshot` · [V1](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V1__demo_snapshot_and_sync_history.sql)

字段（3，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: SMALLINT PRIMARY KEY CHECK (id = 1)  [V1]
payload: JSONB NOT NULL CHECK (jsonb_typeof(payload) = 'object')  [V1]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V1]
```

### `demo_sync_run` · [V1](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V1__demo_snapshot_and_sync_history.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V1]
idempotency_key: VARCHAR(128) NOT NULL UNIQUE  [V1]
request_fingerprint: VARCHAR(32) NOT NULL  [V1]
status: VARCHAR(32) NOT NULL CHECK (status IN ('SUCCEEDED', 'FAILED_RETRYABLE'))  [V1]
source: VARCHAR(16) NOT NULL DEFAULT 'MOCK' CHECK (source = 'MOCK')  [V1]
fixture_count: INTEGER NOT NULL DEFAULT 0 CHECK (fixture_count >= 0)  [V1]
failure_code: VARCHAR(64)  [V1]
started_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V1]
finished_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V1]
```

显式索引：

```text
V1: CREATE INDEX demo_sync_run_recent_idx ON demo_sync_run (started_at DESC, id DESC)
```

### `sandbox_sync_run` · [V5](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V5__sandbox_replay_and_origin.sql)

字段（14，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V5]
tenant_id: UUID NOT NULL  [V5]
actor_user_id: UUID NOT NULL  [V5]
seller_marketplace_id: UUID NOT NULL  [V5]
idempotency_key: VARCHAR(128) NOT NULL  [V5]
request_fingerprint: VARCHAR(32) NOT NULL  [V5]
status: VARCHAR(32) NOT NULL CHECK (status IN ('SUCCEEDED','FAILED_RETRYABLE'))  [V5]
source: VARCHAR(16) NOT NULL DEFAULT 'MOCK' CHECK (source = 'MOCK')  [V5]
order_page_count: INTEGER NOT NULL DEFAULT 0 CHECK (order_page_count >= 0)  [V5]
listing_count: INTEGER NOT NULL DEFAULT 0 CHECK (listing_count >= 0)  [V5]
order_count: INTEGER NOT NULL DEFAULT 0 CHECK (order_count >= 0)  [V5]
inventory_count: INTEGER NOT NULL DEFAULT 0 CHECK (inventory_count >= 0)  [V5]
failure_code: VARCHAR(64)  [V5]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V5]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, seller_marketplace_id, idempotency_key)
FOREIGN KEY (tenant_id, actor_user_id) REFERENCES membership(tenant_id, user_id)
FOREIGN KEY (tenant_id, seller_marketplace_id) REFERENCES seller_marketplace(tenant_id, id)
```

显式索引：

```text
V5: CREATE INDEX sandbox_sync_run_recent_idx ON sandbox_sync_run (tenant_id, seller_marketplace_id, created_at DESC, id DESC)
```

### `sandbox_page_stream` · [V6](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V6__sandbox_page_checkpoints.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V6]
seller_marketplace_id: UUID NOT NULL  [V6]
next_page: INTEGER NOT NULL DEFAULT 0 CHECK (next_page >= 0)  [V6]
total_pages: INTEGER NOT NULL CHECK (total_pages >= 0)  [V6]
lease_epoch: BIGINT NOT NULL DEFAULT 0 CHECK (lease_epoch >= 0)  [V6]
completed_at: TIMESTAMPTZ  [V6]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V6]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id, seller_marketplace_id)
FOREIGN KEY (tenant_id, seller_marketplace_id) REFERENCES seller_marketplace(tenant_id, id)
CHECK (completed_at IS NULL OR next_page = total_pages)
```

### `sandbox_page_commit` · [V6](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V6__sandbox_page_checkpoints.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V6]
tenant_id: UUID NOT NULL  [V6]
seller_marketplace_id: UUID NOT NULL  [V6]
idempotency_key: VARCHAR(128) NOT NULL  [V6]
page_index: INTEGER NOT NULL CHECK (page_index >= 0)  [V6]
total_pages: INTEGER NOT NULL CHECK (total_pages >= 1)  [V6]
record_count: INTEGER NOT NULL CHECK (record_count >= 0)  [V6]
lease_epoch: BIGINT NOT NULL CHECK (lease_epoch >= 1)  [V6]
committed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V6]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, seller_marketplace_id, idempotency_key)
UNIQUE (tenant_id, seller_marketplace_id, page_index)
FOREIGN KEY (tenant_id, seller_marketplace_id) REFERENCES sandbox_page_stream(tenant_id, seller_marketplace_id)
```

显式索引：

```text
V6: CREATE INDEX sandbox_page_commit_recent ON sandbox_page_commit (tenant_id, seller_marketplace_id, page_index)
```

## 身份与权限（8表）

FR-SYS-01/02/04–07；全局身份及租户成员独立，凭据/令牌不可展示，角色和授权版本变更需审计。

### `tenant` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（4，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
name: VARCHAR(200) NOT NULL  [V2]
status: VARCHAR(24) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SUSPENDED'))  [V2]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
```

触发器定义（函数体见原迁移）：

```text
V113: CREATE TRIGGER tenant_receipt_read_epoch_update_v113 AFTER UPDATE OF status ON tenant FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status) EXECUTE FUNCTION finance_receipt_read_epoch_tenant_v113()
```

### `app_user` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（4，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
identity_ref: VARCHAR(256) NOT NULL UNIQUE  [V2]
status: VARCHAR(24) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','DISABLED'))  [V2]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
```

### `membership` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（3，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V2]
user_id: UUID NOT NULL REFERENCES app_user(id)  [V2]
status: VARCHAR(24) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','REVOKED'))  [V2]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id, user_id)
```

### `role_binding` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（5，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL  [V2]
user_id: UUID NOT NULL  [V2]
role_code: VARCHAR(64) NOT NULL  [V2]
seller_account_id: UUID  [V2]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY (tenant_id, user_id) REFERENCES membership(tenant_id, user_id)
FOREIGN KEY (tenant_id, seller_account_id) REFERENCES seller_account(tenant_id, id)
UNIQUE (tenant_id, user_id, role_code, seller_account_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V16: ADD CONSTRAINT role_binding_read_scope_ck CHECK ( role_code <> 'OPERATOR_READ' OR seller_account_id IS NOT NULL )
```

显式索引：

```text
V3: CREATE UNIQUE INDEX role_binding_global_unique ON role_binding(tenant_id, user_id, role_code) WHERE seller_account_id IS NULL
```

### `local_credential` · [V3](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V3__local_credentials_and_global_role_index.sql)

字段（5，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
user_id: UUID PRIMARY KEY REFERENCES app_user(id) ON DELETE CASCADE  [V3]
login_name: VARCHAR(64) NOT NULL UNIQUE CHECK (login_name ~ '^[A-Za-z0-9._-]{3,64}$')  [V3]
password_hash: VARCHAR(255) NOT NULL CHECK (length(password_hash) >= 50)  [V3]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V3]
credential_version: BIGINT NOT NULL DEFAULT 1 CHECK (credential_version >= 1)  [V126]
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V126: ADD COLUMN credential_version BIGINT NOT NULL DEFAULT 1 CHECK (credential_version >= 1)
```

### `local_owner_invitation` · [V15](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V15__local_team_and_invitations.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V15]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V15]
invited_by: UUID NOT NULL  [V15]
login_name: VARCHAR(64) NOT NULL CHECK(login_name ~ '^[A-Za-z0-9._-]{3,64}$')  [V15]
token_sha256: CHAR(64) NOT NULL UNIQUE CHECK(token_sha256 ~ '^[0-9a-f]{64}$')  [V15]
status: VARCHAR(16) NOT NULL CHECK(status IN ('PENDING','ACCEPTED','REVOKED'))  [V15]
expires_at: TIMESTAMPTZ NOT NULL  [V15]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V15]
consumed_at: TIMESTAMPTZ  [V15]
accepted_user_id: UUID REFERENCES app_user(id)  [V15]
invite_role: VARCHAR(32) NOT NULL DEFAULT 'OWNER'  [V16]
seller_account_id: UUID  [V16]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,invited_by) REFERENCES membership(tenant_id,user_id)
UNIQUE(tenant_id,id)
CHECK ((status='ACCEPTED') = (accepted_user_id IS NOT NULL))
CHECK ((status='ACCEPTED') = (consumed_at IS NOT NULL))
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V16: ADD COLUMN invite_role VARCHAR(32) NOT NULL DEFAULT 'OWNER', ADD COLUMN seller_account_id UUID
V16: ADD CONSTRAINT local_invite_role_scope_ck CHECK ( (invite_role='OWNER' AND seller_account_id IS NULL) OR (invite_role='OPERATOR_READ' AND seller_account_id IS NOT NULL) )
V16: ADD CONSTRAINT local_invite_seller_fk FOREIGN KEY(tenant_id,seller_account_id) REFERENCES seller_account(tenant_id,id)
```

显式索引：

```text
V15: CREATE UNIQUE INDEX local_owner_one_pending_login ON local_owner_invitation(login_name) WHERE status='PENDING'
V15: CREATE INDEX local_owner_invitation_tenant_recent ON local_owner_invitation(tenant_id,created_at DESC)
```

### `local_team_audit` · [V15](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V15__local_team_and_invitations.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V15]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V15]
actor_user_id: UUID NOT NULL  [V15]
subject_user_id: UUID  [V15]
invitation_id: UUID  [V15]
event_code: VARCHAR(28) NOT NULL CHECK(event_code IN ('INVITED','INVITE_REVOKED','INVITE_ACCEPTED', 'REVIEWER_GRANTED','REVIEWER_REVOKED','OWNER_REVOKED'))  [V15]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V15]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,subject_user_id) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,invitation_id) REFERENCES local_owner_invitation(tenant_id,id)
```

显式索引：

```text
V15: CREATE INDEX local_team_audit_tenant_recent ON local_team_audit(tenant_id,occurred_at DESC)
```

### `local_password_audit` · [V126](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V126__local_credential_version_and_password_audit.sql)

字段（4，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
target_user_id: UUID NOT NULL  [V126]
credential_version: BIGINT NOT NULL CHECK (credential_version > 1)  [V126]
action: VARCHAR(32) NOT NULL CHECK (action IN ('SELF_CHANGE','LOCAL_RECOVERY'))  [V126]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V126]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (target_user_id, credential_version)
```

## 店铺与授权（13表）

FR-SHOP-01–05/SYS-06/07；授权与站点归属、凭据加密、停用/撤权；原密钥不可出库展示。

### `seller_account` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V2]
seller_id: VARCHAR(128) NOT NULL  [V2]
region: VARCHAR(4) NOT NULL CHECK (region IN ('NA','EU','FE'))  [V2]
connection_status: VARCHAR(32) NOT NULL DEFAULT 'UNCONFIGURED'  [V2]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
display_name: VARCHAR(120) NOT NULL DEFAULT 'Imported account'  [V4]
setup_request_key: VARCHAR(128)  [V4]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, id)
UNIQUE (tenant_id, seller_id, region)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V4: ADD COLUMN display_name VARCHAR(120) NOT NULL DEFAULT 'Imported account', ADD COLUMN setup_request_key VARCHAR(128)
```

显式索引：

```text
V4: CREATE UNIQUE INDEX seller_account_local_setup_request_unique ON seller_account (tenant_id, setup_request_key) WHERE setup_request_key IS NOT NULL
```

### `seller_marketplace` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL  [V2]
seller_account_id: UUID NOT NULL  [V2]
marketplace_id: VARCHAR(64) NOT NULL  [V2]
currency_code: CHAR(3) NOT NULL CHECK (currency_code ~ '^[A-Z]{3}$')  [V2]
timezone: VARCHAR(64) NOT NULL  [V2]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, id)
UNIQUE (tenant_id, seller_account_id, marketplace_id)
FOREIGN KEY (tenant_id, seller_account_id) REFERENCES seller_account(tenant_id, id)
```

触发器定义（函数体见原迁移）：

```text
V113: seller_marketplace_epoch_insert_v113 (DO生成；statement-level transition table)
V113: seller_marketplace_epoch_update_v113 (DO生成；statement-level transition table)
V113: seller_marketplace_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `local_setup_audit` · [V4](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V4__local_seller_setup_and_audit.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V4]
tenant_id: UUID NOT NULL  [V4]
actor_user_id: UUID NOT NULL  [V4]
action: VARCHAR(48) NOT NULL CHECK (action IN ('LOCAL_SELLER_ACCOUNT_CREATED','LOCAL_MARKETPLACE_ADDED'))  [V4]
resource_type: VARCHAR(32) NOT NULL CHECK (resource_type IN ('SELLER_ACCOUNT','MARKETPLACE'))  [V4]
resource_id: UUID NOT NULL  [V4]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V4]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY (tenant_id, actor_user_id) REFERENCES membership(tenant_id, user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V5: DROP CONSTRAINT local_setup_audit_action_check
V5: ADD CONSTRAINT local_setup_audit_action_check CHECK (action IN ('LOCAL_SELLER_ACCOUNT_CREATED','LOCAL_MARKETPLACE_ADDED', 'SANDBOX_FIXTURE_IMPORTED'))
```

显式索引：

```text
V4: CREATE INDEX local_setup_audit_tenant_recent_idx ON local_setup_audit (tenant_id, created_at DESC, id DESC)
```

### `spapi_oauth_attempt` · [V7](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V7__spapi_oauth_encrypted_credentials.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
state_hash: CHAR(64) PRIMARY KEY  [V7]
tenant_id: UUID NOT NULL  [V7]
actor_user_id: UUID NOT NULL  [V7]
seller_account_id: UUID NOT NULL  [V7]
expected_seller_id: VARCHAR(128)  [V7]
status: VARCHAR(24) NOT NULL DEFAULT 'STARTED' CHECK (status IN ('STARTED','HANDOFF','CLAIMED','EXPIRED'))  [V7]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V7]
expires_at: TIMESTAMPTZ NOT NULL  [V7]
consumed_at: TIMESTAMPTZ  [V7]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY (tenant_id, actor_user_id) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY (tenant_id, seller_account_id) REFERENCES seller_account(tenant_id,id)
CHECK (expires_at > created_at)
```

显式索引：

```text
V7: CREATE INDEX spapi_oauth_attempt_expiry_idx ON spapi_oauth_attempt (expires_at)
```

### `spapi_seller_authorization` · [V7](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V7__spapi_oauth_encrypted_credentials.sql)

字段（18，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V7]
tenant_id: UUID NOT NULL  [V7]
seller_account_id: UUID NOT NULL  [V7]
seller_id: VARCHAR(128) NOT NULL  [V7]
region: VARCHAR(4) NOT NULL CHECK (region IN ('NA','EU','FE'))  [V7]
status: VARCHAR(32) NOT NULL CHECK (status IN ('PENDING_VERIFICATION','VERIFIED','REVOKED'))  [V7]
ciphertext: BYTEA  [V7]
nonce: BYTEA  [V7]
key_version: INTEGER NOT NULL DEFAULT 1 CHECK (key_version > 0)  [V7]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V7]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V7]
revoked_at: TIMESTAMPTZ  [V7]
verification_attempt_id: UUID  [V8]
verification_started_at: TIMESTAMPTZ  [V8]
verification_error_code: VARCHAR(40)  [V8]
verified_at: TIMESTAMPTZ  [V8]
authorization_method: VARCHAR(24) NOT NULL DEFAULT 'PUBLIC_OAUTH' CHECK (authorization_method IN ('PUBLIC_OAUTH','PRIVATE_SELF'))  [V17]
report_auth_revision: BIGINT NOT NULL DEFAULT nextval('spapi_report_auth_revision_v116') CHECK (report_auth_revision>0)  [V116]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, seller_account_id)
FOREIGN KEY (tenant_id, seller_account_id) REFERENCES seller_account(tenant_id,id)
CHECK ((ciphertext IS NULL) = (nonce IS NULL))
CHECK ((status = 'REVOKED' AND ciphertext IS NULL AND nonce IS NULL) OR (status <> 'REVOKED' AND ciphertext IS NOT NULL AND nonce IS NOT NULL))
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V8: DROP CONSTRAINT spapi_seller_authorization_status_check
V8: ADD CONSTRAINT spapi_seller_authorization_status_check CHECK (status IN ('PENDING_VERIFICATION','VERIFYING','VERIFICATION_FAILED','VERIFIED','REVOKED')), ADD COLUMN verification_attempt_id UUID, ADD COLUMN verification_started_at TIMESTAMPTZ, ADD COLUMN verification_error_code VARCHAR(40), ADD COLUMN verified_at TIMESTAMPTZ
V17: ADD COLUMN authorization_method VARCHAR(24) NOT NULL DEFAULT 'PUBLIC_OAUTH' CHECK (authorization_method IN ('PUBLIC_OAUTH','PRIVATE_SELF'))
V116: ADD COLUMN report_auth_revision BIGINT NOT NULL DEFAULT nextval('spapi_report_auth_revision_v116') CHECK (report_auth_revision>0)
```

显式索引：

```text
V7: CREATE UNIQUE INDEX spapi_seller_auth_active_seller ON spapi_seller_authorization (tenant_id, seller_id, region) WHERE status <> 'REVOKED'
```

触发器定义（函数体见原迁移）：

```text
V116: CREATE TRIGGER spapi_grant_report_revision_v116 BEFORE INSERT OR UPDATE ON spapi_seller_authorization FOR EACH ROW EXECUTE FUNCTION spapi_next_report_auth_revision_v116()
```

### `spapi_oauth_audit` · [V7](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V7__spapi_oauth_encrypted_credentials.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V7]
tenant_id: UUID NOT NULL  [V7]
actor_user_id: UUID  [V7]
seller_account_id: UUID NOT NULL  [V7]
event_type: VARCHAR(40) NOT NULL CHECK (event_type IN ('STARTED','HANDOFF','CODE_EXCHANGED','EXCHANGE_FAILED','REVOKED'))  [V7]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V7]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY (tenant_id, seller_account_id) REFERENCES seller_account(tenant_id,id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V8: DROP CONSTRAINT spapi_oauth_audit_event_type_check
V8: ADD CONSTRAINT spapi_oauth_audit_event_type_check CHECK (event_type IN ('STARTED','HANDOFF','CODE_EXCHANGED','EXCHANGE_FAILED', 'REVOKED','VERIFICATION_STARTED','VERIFICATION_FAILED','VERIFIED'))
V9: DROP CONSTRAINT spapi_oauth_audit_event_type_check
V9: ADD CONSTRAINT spapi_oauth_audit_event_type_check CHECK (event_type IN ( 'STARTED','HANDOFF','CODE_EXCHANGED','EXCHANGE_FAILED','REVOKED', 'VERIFICATION_STARTED','VERIFICATION_FAILED','VERIFIED','KEY_REWRAPPED' ))
V17: DROP CONSTRAINT spapi_oauth_audit_event_type_check
V17: ADD CONSTRAINT spapi_oauth_audit_event_type_check CHECK (event_type IN ('STARTED','HANDOFF','CODE_EXCHANGED','EXCHANGE_FAILED', 'REVOKED','VERIFICATION_STARTED','VERIFICATION_FAILED','VERIFIED', 'KEY_REWRAPPED','PRIVATE_IMPORTED','PRIVATE_REVOKED'))
```

显式索引：

```text
V7: CREATE INDEX spapi_oauth_audit_tenant_recent ON spapi_oauth_audit (tenant_id, occurred_at DESC)
```

### `spapi_marketplace_verification` · [V8](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V8__spapi_seller_marketplace_verification.sql)

字段（4，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V8]
seller_account_id: UUID NOT NULL  [V8]
marketplace_id: VARCHAR(64) NOT NULL  [V8]
verified_at: TIMESTAMPTZ NOT NULL  [V8]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id,seller_account_id,marketplace_id)
FOREIGN KEY (tenant_id,seller_account_id,marketplace_id) REFERENCES seller_marketplace(tenant_id,seller_account_id,marketplace_id)
FOREIGN KEY (tenant_id,seller_account_id) REFERENCES spapi_seller_authorization(tenant_id,seller_account_id)
```

### `spapi_orders_role_evidence` · [V12](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V12__orders_read_role_evidence.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V12]
seller_account_id: UUID NOT NULL  [V12]
role_code: VARCHAR(48) NOT NULL CHECK (role_code = 'Inventory and Order Tracking')  [V12]
evidence_kind: VARCHAR(40) NOT NULL CHECK (evidence_kind = 'EXTERNAL_APP_ROLE_REVIEW')  [V12]
evidence_sha256: CHAR(64) NOT NULL CHECK (evidence_sha256 ~ '^[0-9a-f]{64}$')  [V12]
grant_verified_at: TIMESTAMPTZ NOT NULL  [V12]
reviewed_by: UUID NOT NULL  [V12]
reviewed_at: TIMESTAMPTZ NOT NULL  [V12]
expires_at: TIMESTAMPTZ NOT NULL  [V12]
revoked_at: TIMESTAMPTZ  [V12]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id, seller_account_id, role_code)
FOREIGN KEY (tenant_id, seller_account_id) REFERENCES spapi_seller_authorization(tenant_id, seller_account_id)
FOREIGN KEY (tenant_id, reviewed_by) REFERENCES membership(tenant_id, user_id)
CHECK (expires_at > reviewed_at)
CHECK (expires_at <= reviewed_at + interval '30 days')
CHECK (revoked_at IS NULL OR revoked_at >= reviewed_at)
```

显式索引：

```text
V12: CREATE INDEX spapi_orders_role_expiry_idx ON spapi_orders_role_evidence (expires_at) WHERE revoked_at IS NULL
```

### `spapi_orders_role_review_request` · [V14](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V14__orders_role_dual_review.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V14]
tenant_id: UUID NOT NULL  [V14]
seller_account_id: UUID NOT NULL  [V14]
requested_by: UUID NOT NULL  [V14]
role_code: VARCHAR(48) NOT NULL DEFAULT 'Inventory and Order Tracking' CHECK (role_code = 'Inventory and Order Tracking')  [V14]
evidence_sha256: CHAR(64) NOT NULL CHECK(evidence_sha256 ~ '^[0-9a-f]{64}$')  [V14]
external_case_ref: VARCHAR(128) NOT NULL CHECK(length(trim(external_case_ref)) >= 8)  [V14]
grant_verified_at: TIMESTAMPTZ NOT NULL  [V14]
state: VARCHAR(24) NOT NULL DEFAULT 'PENDING' CHECK (state IN ('PENDING','APPROVED','REJECTED','STALE'))  [V14]
reviewed_by: UUID  [V14]
reviewed_at: TIMESTAMPTZ  [V14]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V14]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
FOREIGN KEY(tenant_id,seller_account_id) REFERENCES spapi_seller_authorization(tenant_id,seller_account_id)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK((reviewed_by IS NULL AND reviewed_at IS NULL) = (state IN ('PENDING','STALE')))
CHECK(reviewed_by IS NULL OR reviewed_by <> requested_by)
```

显式索引：

```text
V14: CREATE UNIQUE INDEX spapi_orders_review_one_pending ON spapi_orders_role_review_request(tenant_id,seller_account_id) WHERE state='PENDING'
```

### `spapi_orders_role_review_audit` · [V14](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V14__orders_role_dual_review.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V14]
tenant_id: UUID NOT NULL  [V14]
review_id: UUID NOT NULL  [V14]
actor_id: UUID NOT NULL  [V14]
event_code: VARCHAR(24) NOT NULL CHECK(event_code IN ('REQUESTED','APPROVED','REJECTED','REVOKED','STALE'))  [V14]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V14]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,review_id) REFERENCES spapi_orders_role_review_request(tenant_id,id)
FOREIGN KEY(tenant_id,actor_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V14: CREATE INDEX spapi_orders_role_review_audit_recent ON spapi_orders_role_review_audit(tenant_id,created_at DESC)
```

### `spapi_finances_role_evidence` · [V25](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V25__finances_role_dual_review.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V25]
seller_account_id: UUID NOT NULL  [V25]
role_code: VARCHAR(48) NOT NULL CHECK (role_code = 'Finance and Accounting')  [V25]
evidence_kind: VARCHAR(40) NOT NULL CHECK (evidence_kind = 'EXTERNAL_APP_ROLE_REVIEW')  [V25]
evidence_sha256: CHAR(64) NOT NULL CHECK (evidence_sha256 ~ '^[0-9a-f]{64}$')  [V25]
grant_verified_at: TIMESTAMPTZ NOT NULL  [V25]
reviewed_by: UUID NOT NULL  [V25]
reviewed_at: TIMESTAMPTZ NOT NULL  [V25]
expires_at: TIMESTAMPTZ NOT NULL  [V25]
revoked_at: TIMESTAMPTZ  [V25]
report_auth_revision: BIGINT NOT NULL DEFAULT nextval('spapi_report_auth_revision_v116') CHECK (report_auth_revision>0)  [V116]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id, seller_account_id, role_code)
FOREIGN KEY (tenant_id, seller_account_id) REFERENCES spapi_seller_authorization(tenant_id, seller_account_id)
FOREIGN KEY (tenant_id, reviewed_by) REFERENCES membership(tenant_id, user_id)
CHECK (expires_at > reviewed_at)
CHECK (expires_at <= reviewed_at + interval '30 days')
CHECK (revoked_at IS NULL OR revoked_at >= reviewed_at)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V116: ADD COLUMN report_auth_revision BIGINT NOT NULL DEFAULT nextval('spapi_report_auth_revision_v116') CHECK (report_auth_revision>0)
```

显式索引：

```text
V25: CREATE INDEX spapi_finances_role_expiry_idx ON spapi_finances_role_evidence (expires_at) WHERE revoked_at IS NULL
```

触发器定义（函数体见原迁移）：

```text
V116: CREATE TRIGGER spapi_role_report_revision_v116 BEFORE INSERT OR UPDATE ON spapi_finances_role_evidence FOR EACH ROW EXECUTE FUNCTION spapi_next_report_auth_revision_v116()
```

### `spapi_finances_role_review_request` · [V25](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V25__finances_role_dual_review.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V25]
tenant_id: UUID NOT NULL  [V25]
seller_account_id: UUID NOT NULL  [V25]
requested_by: UUID NOT NULL  [V25]
role_code: VARCHAR(48) NOT NULL DEFAULT 'Finance and Accounting' CHECK (role_code = 'Finance and Accounting')  [V25]
evidence_sha256: CHAR(64) NOT NULL CHECK(evidence_sha256 ~ '^[0-9a-f]{64}$')  [V25]
external_case_ref: VARCHAR(128) NOT NULL CHECK(length(trim(external_case_ref)) >= 8)  [V25]
grant_verified_at: TIMESTAMPTZ NOT NULL  [V25]
state: VARCHAR(24) NOT NULL DEFAULT 'PENDING' CHECK (state IN ('PENDING','APPROVED','REJECTED','STALE'))  [V25]
reviewed_by: UUID  [V25]
reviewed_at: TIMESTAMPTZ  [V25]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V25]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
FOREIGN KEY(tenant_id,seller_account_id) REFERENCES spapi_seller_authorization(tenant_id,seller_account_id)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK((reviewed_by IS NULL AND reviewed_at IS NULL) = (state IN ('PENDING','STALE')))
CHECK(reviewed_by IS NULL OR reviewed_by <> requested_by)
```

显式索引：

```text
V25: CREATE UNIQUE INDEX spapi_finances_review_one_pending ON spapi_finances_role_review_request(tenant_id,seller_account_id) WHERE state='PENDING'
```

### `spapi_finances_role_review_audit` · [V25](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V25__finances_role_dual_review.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V25]
tenant_id: UUID NOT NULL  [V25]
review_id: UUID NOT NULL  [V25]
actor_id: UUID NOT NULL  [V25]
event_code: VARCHAR(24) NOT NULL CHECK(event_code IN ('REQUESTED','APPROVED','REJECTED','REVOKED','STALE'))  [V25]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V25]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,review_id) REFERENCES spapi_finances_role_review_request(tenant_id,id)
FOREIGN KEY(tenant_id,actor_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V25: CREATE INDEX spapi_finances_role_review_audit_recent ON spapi_finances_role_review_audit(tenant_id,created_at DESC)
```

## 商品（4表）

FR-CAT-01–05；租户共享SKU及站点Listing分离，映射历史保留。

### `product_sku` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V2]
internal_sku: VARCHAR(200) NOT NULL  [V2]
display_name: VARCHAR(300) NOT NULL  [V2]
status: VARCHAR(32) NOT NULL DEFAULT 'ACTIVE'  [V2]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V18]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, id)
UNIQUE (tenant_id, internal_sku)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V18: ADD COLUMN updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
```

### `marketplace_listing` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL  [V2]
seller_marketplace_id: UUID NOT NULL  [V2]
seller_sku: VARCHAR(200) NOT NULL  [V2]
asin: VARCHAR(32)  [V2]
fnsku: VARCHAR(64)  [V2]
mapping_status: VARCHAR(32) NOT NULL DEFAULT 'UNMAPPED' CHECK (mapping_status IN ('UNMAPPED','SUGGESTED','VERIFIED','ACTIVE','CONFLICT','SUPERSEDED'))  [V2]
source_updated_at: TIMESTAMPTZ  [V2]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
data_origin: VARCHAR(16) NOT NULL DEFAULT 'UNVERIFIED' CHECK (data_origin IN ('UNVERIFIED','MOCK'))  [V5]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, id)
UNIQUE (tenant_id, seller_marketplace_id, seller_sku)
FOREIGN KEY (tenant_id, seller_marketplace_id) REFERENCES seller_marketplace(tenant_id, id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V5: ADD COLUMN data_origin VARCHAR(16) NOT NULL DEFAULT 'UNVERIFIED' CHECK (data_origin IN ('UNVERIFIED','MOCK'))
V72: DROP CONSTRAINT marketplace_listing_data_origin_check
V72: ADD CONSTRAINT marketplace_listing_data_origin_check CHECK (data_origin IN ('UNVERIFIED','MOCK','LIVE'))
```

显式索引：

```text
V79: CREATE INDEX marketplace_listing_v79_sku_prefix ON marketplace_listing ( tenant_id,seller_marketplace_id,(lower(seller_sku)) text_pattern_ops,id)
V79: CREATE INDEX marketplace_listing_v79_asin_prefix ON marketplace_listing ( tenant_id,seller_marketplace_id,(lower(asin)) text_pattern_ops,id) WHERE asin IS NOT NULL
```

### `listing_sku_mapping` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL  [V2]
listing_id: UUID NOT NULL  [V2]
product_sku_id: UUID  [V2]
status: VARCHAR(32) NOT NULL CHECK (status IN ('SUGGESTED','VERIFIED','ACTIVE','SUPERSEDED','CONFLICT'))  [V2]
valid_from: TIMESTAMPTZ NOT NULL  [V2]
valid_to: TIMESTAMPTZ  [V2]
mapping_version: INTEGER NOT NULL CHECK (mapping_version > 0)  [V2]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
```

初始表级约束（列内约束见字段）：

```text
CHECK (valid_to IS NULL OR valid_to > valid_from)
UNIQUE (tenant_id, listing_id, mapping_version)
FOREIGN KEY (tenant_id, listing_id) REFERENCES marketplace_listing(tenant_id, id)
FOREIGN KEY (tenant_id, product_sku_id) REFERENCES product_sku(tenant_id, id)
```

显式索引：

```text
V2: CREATE UNIQUE INDEX listing_one_current_active_mapping ON listing_sku_mapping(tenant_id, listing_id) WHERE status='ACTIVE' AND valid_to IS NULL
```

### `catalog_change_audit` · [V18](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V18__catalog_sku_management.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V18]
tenant_id: UUID NOT NULL  [V18]
actor_user_id: UUID NOT NULL  [V18]
resource_type: VARCHAR(24) NOT NULL CHECK(resource_type IN ('SKU','LISTING_MAPPING'))  [V18]
resource_id: UUID NOT NULL  [V18]
event_type: VARCHAR(24) NOT NULL CHECK(event_type IN ('SKU_CREATED','SKU_RENAMED','SKU_ARCHIVED','SKU_RESTORED', 'LISTING_MAPPED','LISTING_UNMAPPED'))  [V18]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V18]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V18: CREATE INDEX catalog_change_audit_recent_idx ON catalog_change_audit(tenant_id,occurred_at DESC,id DESC)
```

## 订单（2表）

FR-ORD-01–06；站点订单/行来源与独立状态，客户PII、金额字段限制。

### `sales_order` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL  [V2]
seller_marketplace_id: UUID NOT NULL  [V2]
external_order_id: VARCHAR(160) NOT NULL  [V2]
fulfillment_status_raw: VARCHAR(100) NOT NULL  [V2]
refund_status: VARCHAR(32) NOT NULL DEFAULT 'UNKNOWN' CHECK (refund_status IN ('NONE','PARTIAL','FULL','UNKNOWN'))  [V2]
financial_status: VARCHAR(40) NOT NULL DEFAULT 'NOT_OBSERVED'  [V2]
order_time: TIMESTAMPTZ  [V2]
source_updated_at: TIMESTAMPTZ  [V2]
ingested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
data_origin: VARCHAR(16) NOT NULL DEFAULT 'UNVERIFIED' CHECK (data_origin IN ('UNVERIFIED','MOCK'))  [V5]
items_observation: VARCHAR(24) NOT NULL DEFAULT 'NOT_OBSERVED' CHECK(items_observation IN ('NOT_OBSERVED','OBSERVED'))  [V23]
items_observed_at: TIMESTAMPTZ  [V23]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, id)
UNIQUE (tenant_id, seller_marketplace_id, external_order_id)
FOREIGN KEY (tenant_id, seller_marketplace_id) REFERENCES seller_marketplace(tenant_id, id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V5: ADD COLUMN data_origin VARCHAR(16) NOT NULL DEFAULT 'UNVERIFIED' CHECK (data_origin IN ('UNVERIFIED','MOCK'))
V11: DROP CONSTRAINT sales_order_data_origin_check
V11: ADD CONSTRAINT sales_order_data_origin_check CHECK(data_origin IN ('UNVERIFIED','MOCK','LIVE'))
V23: ADD COLUMN items_observation VARCHAR(24) NOT NULL DEFAULT 'NOT_OBSERVED' CHECK(items_observation IN ('NOT_OBSERVED','OBSERVED')), ADD COLUMN items_observed_at TIMESTAMPTZ
V60: ADD CONSTRAINT sales_order_tenant_market_id_v60 UNIQUE(tenant_id,seller_marketplace_id,id)
```

显式索引：

```text
V2: CREATE INDEX sales_order_recent_idx ON sales_order(tenant_id, seller_marketplace_id, source_updated_at DESC, id DESC)
V67: CREATE INDEX sales_order_demand_window_v67 ON sales_order(tenant_id,seller_marketplace_id,order_time DESC,id) INCLUDE (data_origin,items_observation)
```

### `order_item` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL  [V2]
sales_order_id: UUID NOT NULL  [V2]
external_item_id: VARCHAR(160) NOT NULL  [V2]
seller_sku_raw: VARCHAR(200)  [V2]
quantity: INTEGER CHECK (quantity IS NULL OR quantity >= 0)  [V2]
proceeds_amount: NUMERIC(20,6)  [V2]
proceeds_currency: CHAR(3) CHECK (proceeds_currency ~ '^[A-Z]{3}$')  [V2]
data_origin: VARCHAR(16) NOT NULL DEFAULT 'UNVERIFIED' CHECK (data_origin IN ('UNVERIFIED','MOCK'))  [V5]
source_updated_at: TIMESTAMPTZ  [V23]
is_current: BOOLEAN NOT NULL DEFAULT true  [V23]
```

初始表级约束（列内约束见字段）：

```text
CHECK ((proceeds_amount IS NULL) = (proceeds_currency IS NULL))
UNIQUE (tenant_id, sales_order_id, external_item_id)
FOREIGN KEY (tenant_id, sales_order_id) REFERENCES sales_order(tenant_id, id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V5: ADD COLUMN data_origin VARCHAR(16) NOT NULL DEFAULT 'UNVERIFIED' CHECK (data_origin IN ('UNVERIFIED','MOCK'))
V11: DROP CONSTRAINT order_item_data_origin_check
V11: ADD CONSTRAINT order_item_data_origin_check CHECK(data_origin IN ('UNVERIFIED','MOCK','LIVE'))
V23: ADD COLUMN source_updated_at TIMESTAMPTZ, ADD COLUMN is_current BOOLEAN NOT NULL DEFAULT true
V106: ADD CONSTRAINT order_item_tenant_identity_v106 UNIQUE (tenant_id,id)
```

显式索引：

```text
V23: CREATE INDEX order_item_detail_idx ON order_item(tenant_id,sales_order_id,external_item_id)
V67: CREATE INDEX order_item_current_sku_demand_v67 ON order_item(tenant_id,seller_sku_raw,sales_order_id) INCLUDE (quantity,data_origin) WHERE is_current=true
```

## 库存与仓库（32表）

FR-INV-01–07/FBM-02/SYS-08；实物和外部快照分离，批次守恒及私有附件/保留审核，不推断真实COGS。

### `fba_inventory_observation` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL  [V2]
seller_marketplace_id: UUID NOT NULL  [V2]
seller_sku_raw: VARCHAR(200) NOT NULL  [V2]
source_observation_key: VARCHAR(256) NOT NULL  [V2]
quality: VARCHAR(32) NOT NULL CHECK (quality IN ('OBSERVED','PARTIAL','UNKNOWN','STALE'))  [V2]
fulfillable: INTEGER CHECK (fulfillable IS NULL OR fulfillable >= 0)  [V2]
reserved: INTEGER CHECK (reserved IS NULL OR reserved >= 0)  [V2]
observed_at: TIMESTAMPTZ  [V2]
ingested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
data_origin: VARCHAR(16) NOT NULL DEFAULT 'UNVERIFIED' CHECK (data_origin IN ('UNVERIFIED','MOCK'))  [V5]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, seller_marketplace_id, source_observation_key)
FOREIGN KEY (tenant_id, seller_marketplace_id) REFERENCES seller_marketplace(tenant_id, id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V5: ADD COLUMN data_origin VARCHAR(16) NOT NULL DEFAULT 'UNVERIFIED' CHECK (data_origin IN ('UNVERIFIED','MOCK'))
V72: DROP CONSTRAINT fba_inventory_observation_data_origin_check
V72: ADD CONSTRAINT fba_inventory_observation_data_origin_check CHECK (data_origin IN ('UNVERIFIED','MOCK','LIVE'))
```

显式索引：

```text
V2: CREATE INDEX fba_inventory_observation_recent_idx ON fba_inventory_observation(tenant_id, seller_marketplace_id, seller_sku_raw, ingested_at DESC)
V80: CREATE INDEX fba_inventory_v80_latest_per_sku ON fba_inventory_observation ( tenant_id,seller_marketplace_id,seller_sku_raw, observed_at DESC NULLS LAST,ingested_at DESC,id DESC)
V80: CREATE INDEX fba_inventory_v80_lower_sku_prefix ON fba_inventory_observation ( tenant_id,seller_marketplace_id, (lower(seller_sku_raw)) text_pattern_ops)
```

### `erp_local_warehouse` · [V39](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V39__local_warehouse_receipt_ledger.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V39]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V39]
warehouse_code: VARCHAR(60) NOT NULL  [V39]
display_name: VARCHAR(200) NOT NULL  [V39]
status: VARCHAR(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','ARCHIVED'))  [V39]
created_by: UUID NOT NULL  [V39]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V39]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,warehouse_code)
FOREIGN KEY (tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

### `erp_local_stock_movement` · [V39](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V39__local_warehouse_receipt_ledger.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V39]
tenant_id: UUID NOT NULL  [V39]
warehouse_id: UUID NOT NULL  [V39]
product_sku_id: UUID NOT NULL  [V39]
purchase_receipt_id: UUID NOT NULL  [V39; V40: DROP NOT NULL]
movement_type: VARCHAR(32) NOT NULL DEFAULT 'PURCHASE_RECEIPT' CHECK(movement_type='PURCHASE_RECEIPT')  [V39]
quantity: INTEGER NOT NULL CHECK(quantity>0)  [V39]
actor_user_id: UUID NOT NULL  [V39]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V39]
operation_id: UUID  [V40]
inspection_id: UUID  [V44]
lot_action_id: UUID  [V49]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,purchase_receipt_id)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,purchase_receipt_id) REFERENCES erp_purchase_receipt(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V40: DROP CONSTRAINT erp_local_stock_movement_movement_type_check
V40: DROP CONSTRAINT erp_local_stock_movement_quantity_check
V40: ALTER COLUMN purchase_receipt_id DROP NOT NULL
V40: ADD COLUMN operation_id UUID, ADD CONSTRAINT erp_local_stock_movement_operation_fk FOREIGN KEY(tenant_id,operation_id) REFERENCES erp_local_stock_operation(tenant_id,id), ADD CONSTRAINT erp_local_stock_movement_source_check CHECK( (movement_type='PURCHASE_RECEIPT' AND purchase_receipt_id IS NOT NULL AND operation_id IS NULL AND quantity>0) OR (movement_type IN ('OUTBOUND','TRANSFER_OUT') AND purchase_receipt_id IS NULL AND operation_id IS NOT NULL AND quantity<0) OR (movement_type IN ('TRANSFER_IN','COUNT_ADJUSTMENT') AND purchase_receipt_id IS NULL AND operation_id IS NOT NULL AND quantity<>0 AND (movement_type<>'TRANSFER_IN' OR quantity>0)) ), ADD CONSTRAINT erp_local_stock_movement_nonzero CHECK(quantity<>0), ADD CONSTRAINT erp_local_stock_movement_one_operation_type UNIQUE(tenant_id,operation_id,movement_type)
V44: DROP CONSTRAINT erp_local_stock_movement_source_check
V44: ADD COLUMN inspection_id UUID, ADD CONSTRAINT erp_local_stock_movement_inspection_fk FOREIGN KEY(tenant_id,inspection_id) REFERENCES erp_purchase_receipt_qc(tenant_id,id), ADD CONSTRAINT erp_local_stock_movement_source_check CHECK( (movement_type='PURCHASE_RECEIPT' AND purchase_receipt_id IS NOT NULL AND operation_id IS NULL AND inspection_id IS NULL AND quantity>0) OR (movement_type IN ('OUTBOUND','TRANSFER_OUT') AND purchase_receipt_id IS NULL AND operation_id IS NOT NULL AND inspection_id IS NULL AND quantity<0) OR (movement_type IN ('TRANSFER_IN','COUNT_ADJUSTMENT') AND purchase_receipt_id IS NULL AND operation_id IS NOT NULL AND inspection_id IS NULL AND quantity<>0 AND (movement_type<>'TRANSFER_IN' OR quantity>0)) OR (movement_type='QC_QUARANTINE' AND purchase_receipt_id IS NULL AND operation_id IS NULL AND inspection_id IS NOT NULL AND quantity<0) ), ADD CONSTRAINT erp_local_stock_movement_one_qc UNIQUE(tenant_id,inspection_id)
V46: DROP CONSTRAINT erp_local_stock_movement_source_check
V46: ADD CONSTRAINT erp_local_stock_movement_source_check CHECK( (movement_type='PURCHASE_RECEIPT' AND purchase_receipt_id IS NOT NULL AND operation_id IS NULL AND inspection_id IS NULL AND quantity>0) OR (movement_type IN ('OUTBOUND','TRANSFER_OUT') AND purchase_receipt_id IS NULL AND operation_id IS NOT NULL AND inspection_id IS NULL AND quantity<0) OR (movement_type IN ('TRANSFER_IN','COUNT_ADJUSTMENT') AND purchase_receipt_id IS NULL AND operation_id IS NOT NULL AND inspection_id IS NULL AND quantity<>0 AND (movement_type<>'TRANSFER_IN' OR quantity>0)) OR (movement_type='QC_QUARANTINE' AND purchase_receipt_id IS NULL AND operation_id IS NULL AND inspection_id IS NOT NULL AND quantity<0) OR (movement_type='QC_RELEASE' AND purchase_receipt_id IS NULL AND operation_id IS NULL AND inspection_id IS NOT NULL AND quantity>0) )
V49: ADD COLUMN lot_action_id UUID, ADD CONSTRAINT erp_local_stock_movement_lot_action_fk FOREIGN KEY(tenant_id,lot_action_id) REFERENCES erp_local_lot_action(tenant_id,id), ADD CONSTRAINT erp_local_stock_movement_unique_lot_action UNIQUE(tenant_id,lot_action_id)
V49: DROP CONSTRAINT erp_local_stock_movement_source_check
V49: ADD CONSTRAINT erp_local_stock_movement_source_check CHECK( (lot_action_id IS NULL AND ((movement_type='PURCHASE_RECEIPT' AND purchase_receipt_id IS NOT NULL AND operation_id IS NULL AND inspection_id IS NULL AND quantity>0) OR (movement_type IN ('OUTBOUND','TRANSFER_OUT') AND purchase_receipt_id IS NULL AND operation_id IS NOT NULL AND inspection_id IS NULL AND quantity<0) OR (movement_type IN ('TRANSFER_IN','COUNT_ADJUSTMENT') AND purchase_receipt_id IS NULL AND operation_id IS NOT NULL AND inspection_id IS NULL AND quantity<>0 AND (movement_type<>'TRANSFER_IN' OR quantity>0)) OR (movement_type='QC_QUARANTINE' AND purchase_receipt_id IS NULL AND operation_id IS NULL AND inspection_id IS NOT NULL AND quantity<0) OR (movement_type='QC_RELEASE' AND purchase_receipt_id IS NULL AND operation_id IS NULL AND inspection_id IS NOT NULL AND quantity>0))) OR (movement_type='LOT_QUARANTINE' AND quantity<0 AND lot_action_id IS NOT NULL AND purchase_receipt_id IS NULL AND operation_id IS NULL AND inspection_id IS NULL) )
```

显式索引：

```text
V39: CREATE INDEX erp_local_stock_movement_summary_idx ON erp_local_stock_movement(tenant_id,warehouse_id,product_sku_id)
V39: CREATE INDEX erp_local_stock_movement_recent_idx ON erp_local_stock_movement(tenant_id,created_at DESC,id DESC)
V82: CREATE INDEX erp_local_stock_movement_warehouse_page_idx ON erp_local_stock_movement(tenant_id,warehouse_id,created_at DESC,id DESC)
```

### `erp_local_stock_operation` · [V40](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V40__local_stock_operations.sql)

字段（14，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V40]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V40]
request_key: UUID NOT NULL  [V40]
operation_type: VARCHAR(16) NOT NULL CHECK(operation_type IN ('OUTBOUND','TRANSFER','COUNT'))  [V40]
source_warehouse_id: UUID NOT NULL  [V40]
destination_warehouse_id: UUID  [V40]
product_sku_id: UUID NOT NULL  [V40]
requested_quantity: INTEGER NOT NULL CHECK(requested_quantity BETWEEN 0 AND 10000000)  [V40]
expected_on_hand: BIGINT NOT NULL CHECK(expected_on_hand>=0)  [V40]
applied_delta: INTEGER NOT NULL CHECK(applied_delta<>0 AND abs(applied_delta)<=1000000)  [V40]
after_quantity: BIGINT NOT NULL CHECK(after_quantity>=0)  [V40]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V40]
created_by: UUID NOT NULL  [V40]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V40]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
CHECK(after_quantity=expected_on_hand+applied_delta)
CHECK( (operation_type='TRANSFER' AND destination_warehouse_id IS NOT NULL AND source_warehouse_id<>destination_warehouse_id AND requested_quantity BETWEEN 1 AND 1000000 AND applied_delta=-requested_quantity) OR (operation_type='OUTBOUND' AND destination_warehouse_id IS NULL AND requested_quantity BETWEEN 1 AND 1000000 AND applied_delta=-requested_quantity) OR (operation_type='COUNT' AND destination_warehouse_id IS NULL AND requested_quantity=after_quantity) )
FOREIGN KEY(tenant_id,source_warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,destination_warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V40: CREATE INDEX erp_local_stock_operation_recent ON erp_local_stock_operation(tenant_id,created_at DESC,id DESC)
```

### `erp_local_stock_policy` · [V41](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V41__local_warehouse_stock_alerts.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V41]
warehouse_id: UUID NOT NULL  [V41]
product_sku_id: UUID NOT NULL  [V41]
reorder_point: INTEGER NOT NULL CHECK(reorder_point BETWEEN 0 AND 10000000)  [V41]
target_stock: INTEGER NOT NULL CHECK(target_stock BETWEEN 1 AND 10000000)  [V41]
updated_by: UUID NOT NULL  [V41]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V41]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,warehouse_id,product_sku_id)
CHECK(target_stock>reorder_point)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,updated_by) REFERENCES membership(tenant_id,user_id)
```

### `erp_local_stock_policy_audit` · [V41](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V41__local_warehouse_stock_alerts.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V41]
tenant_id: UUID NOT NULL  [V41]
warehouse_id: UUID NOT NULL  [V41]
product_sku_id: UUID NOT NULL  [V41]
actor_user_id: UUID NOT NULL  [V41]
action: VARCHAR(24) NOT NULL CHECK(action IN ('POLICY_SET','POLICY_REMOVED'))  [V41]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V41]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V41: CREATE INDEX erp_local_stock_policy_audit_recent ON erp_local_stock_policy_audit(tenant_id,created_at DESC)
```

### `erp_local_stock_finding` · [V41](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V41__local_warehouse_stock_alerts.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V41]
tenant_id: UUID NOT NULL  [V41]
warehouse_id: UUID NOT NULL  [V41]
product_sku_id: UUID NOT NULL  [V41]
rule_code: VARCHAR(32) NOT NULL CHECK(rule_code IN ('LOCAL_LOW_STOCK','LOCAL_LEDGER_NEGATIVE','LOCAL_COUNT_VARIANCE'))  [V41]
state: VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK(state IN ('OPEN','ACKNOWLEDGED','DONE','CLEARED'))  [V41]
last_scan_id: UUID NOT NULL  [V41]
last_seen_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V41]
changed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V41]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,warehouse_id,product_sku_id,rule_code)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
```

显式索引：

```text
V41: CREATE INDEX erp_local_stock_finding_recent ON erp_local_stock_finding(tenant_id,state,changed_at DESC,id DESC)
```

### `erp_local_stock_finding_audit` · [V41](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V41__local_warehouse_stock_alerts.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V41]
tenant_id: UUID NOT NULL  [V41]
finding_id: UUID NOT NULL  [V41]
actor_user_id: UUID NOT NULL  [V41]
old_state: VARCHAR(20) NOT NULL  [V41]
new_state: VARCHAR(20) NOT NULL  [V41]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V41]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,finding_id) REFERENCES erp_local_stock_finding(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

### `erp_local_stock_scan_run` · [V41](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V41__local_warehouse_stock_alerts.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V41]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V41]
actor_user_id: UUID  [V41]
trigger_type: VARCHAR(16) NOT NULL CHECK(trigger_type IN ('MANUAL','SCHEDULED'))  [V41]
matched_count: INTEGER NOT NULL CHECK(matched_count>=0)  [V41]
cleared_count: INTEGER NOT NULL CHECK(cleared_count>=0)  [V41]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V41]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V41: CREATE INDEX erp_local_stock_scan_recent ON erp_local_stock_scan_run(tenant_id,created_at DESC)
```

### `erp_receipt_quality_batch` · [V46](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V46__receipt_batches_quality_release.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V46]
receipt_id: UUID NOT NULL  [V46]
warehouse_id: UUID NOT NULL  [V46]
product_sku_id: UUID NOT NULL  [V46]
received_quantity: INTEGER NOT NULL CHECK(received_quantity BETWEEN 1 AND 1000000)  [V46]
lot_code: VARCHAR(80) NOT NULL CHECK(length(btrim(lot_code)) BETWEEN 2 AND 80)  [V46]
status: VARCHAR(20) NOT NULL DEFAULT 'PENDING_QC' CHECK(status IN ('PENDING_QC','INSPECTED','RELEASED'))  [V46]
inspection_id: UUID  [V46]
released_by: UUID  [V46]
released_at: TIMESTAMPTZ  [V46]
received_by: UUID NOT NULL  [V46]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V46]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V46]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id,receipt_id)
UNIQUE(tenant_id,warehouse_id,product_sku_id,lot_code)
CHECK( (status='PENDING_QC' AND inspection_id IS NULL AND released_by IS NULL AND released_at IS NULL) OR (status='INSPECTED' AND inspection_id IS NOT NULL AND released_by IS NULL AND released_at IS NULL) OR (status='RELEASED' AND inspection_id IS NOT NULL AND released_by IS NOT NULL AND released_at IS NOT NULL) )
FOREIGN KEY(tenant_id,receipt_id) REFERENCES erp_purchase_receipt(tenant_id,id)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,inspection_id) REFERENCES erp_purchase_receipt_qc(tenant_id,id)
FOREIGN KEY(tenant_id,received_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,released_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V46: CREATE INDEX erp_receipt_batch_status_idx ON erp_receipt_quality_batch(tenant_id,warehouse_id,status,created_at DESC)
V83: CREATE INDEX erp_receipt_batch_stock_keys_idx ON erp_receipt_quality_batch(tenant_id,warehouse_id,product_sku_id)
```

### `erp_receipt_quality_batch_event` · [V46](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V46__receipt_batches_quality_release.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V46]
tenant_id: UUID NOT NULL  [V46]
receipt_id: UUID NOT NULL  [V46]
actor_user_id: UUID NOT NULL  [V46]
event_type: VARCHAR(24) NOT NULL CHECK(event_type IN ('RECEIVED_TO_HOLD','LOT_RELABELED','QC_RECORDED','QC_RELEASED'))  [V46]
old_lot_code: VARCHAR(80)  [V46]
new_lot_code: VARCHAR(80)  [V46]
quantity: INTEGER CHECK(quantity IS NULL OR quantity>=0)  [V46]
note: VARCHAR(300)  [V46]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V46]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,receipt_id) REFERENCES erp_receipt_quality_batch(tenant_id,receipt_id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V46: CREATE INDEX erp_receipt_batch_events_recent ON erp_receipt_quality_batch_event(tenant_id,receipt_id,created_at DESC)
```

### `erp_local_stock_bin` · [V47](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V47__receipt_lot_locations_and_pressure.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V47]
tenant_id: UUID NOT NULL  [V47]
warehouse_id: UUID NOT NULL  [V47]
bin_code: VARCHAR(64) NOT NULL CHECK(bin_code ~ '^[A-Z0-9][A-Z0-9_-]{1,63}$')  [V47]
purpose: VARCHAR(16) NOT NULL CHECK(purpose IN ('QC_HOLD','STORAGE'))  [V47]
status: VARCHAR(16) NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE','ARCHIVED'))  [V47]
created_by: UUID NOT NULL  [V47]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V47]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,warehouse_id,id)
UNIQUE(tenant_id,warehouse_id,bin_code)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

### `erp_receipt_lot_piece` · [V47](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V47__receipt_lot_locations_and_pressure.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V47]
tenant_id: UUID NOT NULL  [V47]
receipt_id: UUID NOT NULL  [V47]
warehouse_id: UUID NOT NULL  [V47]
product_sku_id: UUID NOT NULL  [V47]
bin_id: UUID NOT NULL  [V47]
piece_code: VARCHAR(80) NOT NULL CHECK(piece_code ~ '^[A-Za-z0-9][A-Za-z0-9_.-]{1,79}$')  [V47]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V47]
created_by: UUID NOT NULL  [V47]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V47]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V47]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,receipt_id,piece_code)
FOREIGN KEY(tenant_id,receipt_id) REFERENCES erp_receipt_quality_batch(tenant_id,receipt_id)
FOREIGN KEY(tenant_id,warehouse_id,bin_id) REFERENCES erp_local_stock_bin(tenant_id,warehouse_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V47: CREATE INDEX erp_receipt_lot_piece_bin_idx ON erp_receipt_lot_piece(tenant_id,warehouse_id,bin_id,product_sku_id)
```

### `erp_receipt_lot_piece_event` · [V47](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V47__receipt_lot_locations_and_pressure.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V47]
tenant_id: UUID NOT NULL  [V47]
receipt_id: UUID NOT NULL  [V47]
piece_id: UUID NOT NULL  [V47]
related_piece_id: UUID  [V47]
request_key: UUID  [V47]
actor_user_id: UUID NOT NULL  [V47]
event_type: VARCHAR(24) NOT NULL CHECK(event_type IN ('RECEIVED','SPLIT','MOVED'))  [V47]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V47]
old_bin_id: UUID  [V47]
new_bin_id: UUID  [V47]
note: VARCHAR(300)  [V47]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V47]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,request_key)
FOREIGN KEY(tenant_id,receipt_id) REFERENCES erp_receipt_quality_batch(tenant_id,receipt_id)
FOREIGN KEY(tenant_id,piece_id) REFERENCES erp_receipt_lot_piece(tenant_id,id)
FOREIGN KEY(tenant_id,related_piece_id) REFERENCES erp_receipt_lot_piece(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V47: CREATE INDEX erp_receipt_lot_piece_event_recent ON erp_receipt_lot_piece_event(tenant_id,receipt_id,created_at DESC,id DESC)
```

### `erp_receipt_piece_grade` · [V48](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V48__lot_grade_putaway_picking.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V48]
tenant_id: UUID NOT NULL  [V48]
receipt_id: UUID NOT NULL  [V48]
piece_id: UUID NOT NULL  [V48]
request_key: UUID NOT NULL  [V48]
accepted_quantity: INTEGER NOT NULL CHECK (accepted_quantity>=0)  [V48]
rejected_quantity: INTEGER NOT NULL CHECK (rejected_quantity>=0)  [V48]
reason: VARCHAR(300) NOT NULL CHECK (length(btrim(reason)) BETWEEN 5 AND 300)  [V48]
inspected_by: UUID NOT NULL  [V48]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V48]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,piece_id)
UNIQUE(tenant_id,request_key)
CHECK (accepted_quantity+rejected_quantity>0)
FOREIGN KEY(tenant_id,receipt_id) REFERENCES erp_receipt_quality_batch(tenant_id,receipt_id)
FOREIGN KEY(tenant_id,piece_id) REFERENCES erp_receipt_lot_piece(tenant_id,id)
FOREIGN KEY(tenant_id,inspected_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V48: CREATE INDEX erp_receipt_piece_grade_receipt_idx ON erp_receipt_piece_grade(tenant_id,receipt_id,created_at DESC)
```

### `erp_local_lot_position` · [V48](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V48__lot_grade_putaway_picking.sql)

字段（14，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V48]
tenant_id: UUID NOT NULL  [V48]
request_key: UUID NOT NULL  [V48]
receipt_id: UUID NOT NULL  [V48]
warehouse_id: UUID NOT NULL  [V48]
product_sku_id: UUID NOT NULL  [V48]
bin_id: UUID NOT NULL  [V48]
placed_quantity: INTEGER NOT NULL CHECK(placed_quantity BETWEEN 1 AND 1000000)  [V48]
remaining_quantity: INTEGER NOT NULL CHECK(remaining_quantity>=0)  [V48]
expiry_date: DATE  [V48]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V48]
created_by: UUID NOT NULL  [V48]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V48]
origin_position_id: UUID  [V49]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
CHECK(remaining_quantity<=placed_quantity)
FOREIGN KEY(tenant_id,receipt_id) REFERENCES erp_receipt_quality_batch(tenant_id,receipt_id)
FOREIGN KEY(tenant_id,warehouse_id,bin_id) REFERENCES erp_local_stock_bin(tenant_id,warehouse_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V49: ADD COLUMN origin_position_id UUID, ADD CONSTRAINT erp_local_lot_position_origin_fk FOREIGN KEY(tenant_id,origin_position_id) REFERENCES erp_local_lot_position(tenant_id,id)
```

显式索引：

```text
V48: CREATE INDEX erp_local_lot_position_pick_idx ON erp_local_lot_position(tenant_id,warehouse_id,product_sku_id,expiry_date,created_at) WHERE remaining_quantity>0
V49: CREATE INDEX erp_local_lot_position_origin_idx ON erp_local_lot_position(tenant_id,origin_position_id) WHERE origin_position_id IS NOT NULL
V86: CREATE INDEX erp_local_lot_position_warehouse_recent_idx ON erp_local_lot_position(tenant_id,warehouse_id,created_at DESC,id DESC)
V86: CREATE INDEX erp_local_lot_position_receipt_root_idx ON erp_local_lot_position(tenant_id,receipt_id) WHERE origin_position_id IS NULL
V87: CREATE INDEX erp_local_lot_position_expiry_page_idx ON erp_local_lot_position(tenant_id,warehouse_id,expiry_date ASC,id ASC) WHERE remaining_quantity>0 AND expiry_date IS NOT NULL
```

### `erp_local_lot_pick` · [V48](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V48__lot_grade_putaway_picking.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V48]
tenant_id: UUID NOT NULL  [V48]
request_key: UUID NOT NULL  [V48]
warehouse_id: UUID NOT NULL  [V48]
product_sku_id: UUID NOT NULL  [V48]
operation_id: UUID NOT NULL  [V48]
policy: VARCHAR(8) NOT NULL CHECK(policy IN ('FIFO','FEFO'))  [V48]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V48]
expected_on_hand: BIGINT NOT NULL CHECK(expected_on_hand>=0)  [V48]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V48]
actor_user_id: UUID NOT NULL  [V48]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V48]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
UNIQUE(tenant_id,operation_id)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,operation_id) REFERENCES erp_local_stock_operation(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

### `erp_local_lot_pick_line` · [V48](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V48__lot_grade_putaway_picking.sql)

字段（5，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V48]
tenant_id: UUID NOT NULL  [V48]
pick_id: UUID NOT NULL  [V48]
position_id: UUID NOT NULL  [V48]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V48]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,pick_id,position_id)
FOREIGN KEY(tenant_id,pick_id) REFERENCES erp_local_lot_pick(tenant_id,id)
FOREIGN KEY(tenant_id,position_id) REFERENCES erp_local_lot_position(tenant_id,id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V106: ADD CONSTRAINT erp_lot_pick_line_tenant_identity_v106 UNIQUE (tenant_id,id)
```

### `erp_local_lot_event` · [V48](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V48__lot_grade_putaway_picking.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V48]
tenant_id: UUID NOT NULL  [V48]
position_id: UUID NOT NULL  [V48]
pick_id: UUID  [V48]
event_type: VARCHAR(16) NOT NULL CHECK(event_type IN ('PUTAWAY','PICKED'))  [V48]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V48]
actor_user_id: UUID NOT NULL  [V48]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V48]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,position_id) REFERENCES erp_local_lot_position(tenant_id,id)
FOREIGN KEY(tenant_id,pick_id) REFERENCES erp_local_lot_pick(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V49: DROP CONSTRAINT erp_local_lot_event_event_type_check
V49: ADD CONSTRAINT erp_local_lot_event_event_type_check CHECK(event_type IN ( 'PUTAWAY','PICKED','MOVED','TRANSFER_OUT','TRANSFER_IN','QUARANTINED' ))
V51: DROP CONSTRAINT erp_local_lot_event_event_type_check
V51: ADD CONSTRAINT erp_local_lot_event_event_type_check CHECK(event_type IN ('PUTAWAY','PICKED','MOVED','TRANSFER_OUT', 'TRANSFER_IN','QUARANTINED','SURPLUS_BOUND','SHORTAGE_CORRECTED'))
```

显式索引：

```text
V48: CREATE INDEX erp_local_lot_event_recent ON erp_local_lot_event(tenant_id,position_id,created_at DESC)
```

### `erp_local_lot_action` · [V49](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V49__released_lot_location_transfer_quarantine_counts.sql)

字段（18，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V49]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V49]
request_key: UUID NOT NULL  [V49]
action_type: VARCHAR(22) NOT NULL CHECK(action_type IN ('MOVE','TRANSFER','EXPIRED_QUARANTINE','COUNT_OBSERVATION'))  [V49]
source_position_id: UUID NOT NULL  [V49]
source_warehouse_id: UUID NOT NULL  [V49]
destination_warehouse_id: UUID  [V49]
source_bin_id: UUID NOT NULL  [V49]
destination_bin_id: UUID  [V49]
destination_position_id: UUID  [V49]
operation_id: UUID  [V49]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 0 AND 1000000)  [V49]
expected_remaining: INTEGER NOT NULL CHECK(expected_remaining>=0)  [V49]
expected_on_hand: BIGINT  [V49]
observed_quantity: INTEGER  [V49]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V49]
actor_user_id: UUID NOT NULL  [V49]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V49]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
CHECK( (action_type='MOVE' AND quantity=0 AND operation_id IS NULL AND destination_position_id IS NULL AND destination_warehouse_id IS NULL AND destination_bin_id IS NOT NULL AND observed_quantity IS NULL AND expected_on_hand IS NULL) OR (action_type='TRANSFER' AND quantity>0 AND operation_id IS NOT NULL AND destination_position_id IS NOT NULL AND destination_warehouse_id IS NOT NULL AND destination_bin_id IS NOT NULL AND observed_quantity IS NULL AND expected_on_hand IS NOT NULL AND destination_warehouse_id<>source_warehouse_id) OR (action_type='EXPIRED_QUARANTINE' AND quantity>0 AND operation_id IS NULL AND destination_position_id IS NULL AND destination_bin_id IS NULL AND destination_warehouse_id IS NULL AND observed_quantity IS NULL AND expected_on_hand IS NOT NULL) OR (action_type='COUNT_OBSERVATION' AND quantity=0 AND operation_id IS NULL AND destination_position_id IS NULL AND destination_bin_id IS NULL AND destination_warehouse_id IS NULL AND observed_quantity>=0 AND expected_on_hand IS NULL) )
FOREIGN KEY(tenant_id,source_position_id) REFERENCES erp_local_lot_position(tenant_id,id)
FOREIGN KEY(tenant_id,source_warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,source_warehouse_id,source_bin_id) REFERENCES erp_local_stock_bin(tenant_id,warehouse_id,id)
FOREIGN KEY(tenant_id,destination_warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,destination_bin_id) REFERENCES erp_local_stock_bin(tenant_id,id)
FOREIGN KEY(tenant_id,destination_position_id) REFERENCES erp_local_lot_position(tenant_id,id)
FOREIGN KEY(tenant_id,operation_id) REFERENCES erp_local_stock_operation(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V49: CREATE INDEX erp_local_lot_action_source_recent_idx ON erp_local_lot_action(tenant_id,source_position_id,created_at DESC,id DESC)
V85: CREATE INDEX erp_local_lot_action_destination_recent_idx ON erp_local_lot_action(tenant_id,destination_position_id,created_at DESC,id DESC) WHERE destination_position_id IS NOT NULL
```

### `erp_local_lot_count_review` · [V50](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V50__lot_count_review_transfer_ack_disposition.sql)

字段（19，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V50]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V50]
request_key: UUID NOT NULL  [V50]
observation_action_id: UUID NOT NULL  [V50]
position_id: UUID NOT NULL  [V50]
warehouse_id: UUID NOT NULL  [V50]
product_sku_id: UUID NOT NULL  [V50]
expected_bin_id: UUID NOT NULL  [V50]
expected_position_quantity: INTEGER NOT NULL CHECK(expected_position_quantity>=0)  [V50]
observed_quantity: INTEGER NOT NULL CHECK(observed_quantity BETWEEN 0 AND 1000000)  [V50]
expected_on_hand: BIGINT NOT NULL CHECK(expected_on_hand>=0)  [V50]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V50]
status: VARCHAR(24) NOT NULL DEFAULT 'PENDING_REVIEW' CHECK(status IN ('PENDING_REVIEW','APPLIED','CONFIRMED_NO_CHANGE', 'EVIDENCE_REQUIRED','REJECTED'))  [V50]
submitted_by: UUID NOT NULL  [V50]
reviewed_by: UUID  [V50]
reviewed_at: TIMESTAMPTZ  [V50]
review_reason: VARCHAR(300)  [V50]
operation_id: UUID  [V50]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V50]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
UNIQUE(tenant_id,observation_action_id)
CHECK((status='PENDING_REVIEW' AND reviewed_by IS NULL AND reviewed_at IS NULL AND review_reason IS NULL AND operation_id IS NULL) OR (status<>'PENDING_REVIEW' AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND review_reason IS NOT NULL))
CHECK(operation_id IS NULL OR status='APPLIED')
FOREIGN KEY(tenant_id,observation_action_id) REFERENCES erp_local_lot_action(tenant_id,id)
FOREIGN KEY(tenant_id,position_id) REFERENCES erp_local_lot_position(tenant_id,id)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,expected_bin_id) REFERENCES erp_local_stock_bin(tenant_id,id)
FOREIGN KEY(tenant_id,operation_id) REFERENCES erp_local_stock_operation(tenant_id,id)
FOREIGN KEY(tenant_id,submitted_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V50: CREATE INDEX erp_local_lot_count_review_pending_idx ON erp_local_lot_count_review(tenant_id,warehouse_id,status,created_at DESC)
```

### `erp_local_lot_transfer_ack` · [V50](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V50__lot_count_review_transfer_ack_disposition.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V50]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V50]
request_key: UUID NOT NULL  [V50]
transfer_action_id: UUID NOT NULL  [V50]
destination_warehouse_id: UUID NOT NULL  [V50]
expected_quantity: INTEGER NOT NULL CHECK(expected_quantity BETWEEN 1 AND 1000000)  [V50]
received_quantity: INTEGER NOT NULL CHECK(received_quantity BETWEEN 0 AND 1000000)  [V50]
status: VARCHAR(16) NOT NULL CHECK(status IN ('CONFIRMED','MISMATCH'))  [V50]
reference: VARCHAR(120) NOT NULL CHECK(length(btrim(reference)) BETWEEN 4 AND 120)  [V50]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V50]
acknowledged_by: UUID NOT NULL  [V50]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V50]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
UNIQUE(tenant_id,transfer_action_id)
CHECK(received_quantity<=expected_quantity)
CHECK((status='CONFIRMED' AND received_quantity=expected_quantity) OR (status='MISMATCH' AND received_quantity<expected_quantity))
FOREIGN KEY(tenant_id,transfer_action_id) REFERENCES erp_local_lot_action(tenant_id,id)
FOREIGN KEY(tenant_id,destination_warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,acknowledged_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V50: CREATE INDEX erp_local_lot_transfer_ack_recent_idx ON erp_local_lot_transfer_ack(tenant_id,destination_warehouse_id,created_at DESC)
```

### `erp_local_lot_disposition` · [V50](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V50__lot_count_review_transfer_ack_disposition.sql)

字段（18，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V50]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V50]
request_key: UUID NOT NULL  [V50]
quarantine_action_id: UUID NOT NULL  [V50]
warehouse_id: UUID NOT NULL  [V50]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V50]
method: VARCHAR(24) NOT NULL CHECK(method IN ('DISPOSAL','SUPPLIER_RETURN'))  [V50]
status: VARCHAR(24) NOT NULL DEFAULT 'PENDING_APPROVAL' CHECK(status IN ('PENDING_APPROVAL','APPROVED','REJECTED','EXECUTED_REPORTED'))  [V50]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V50]
proposed_by: UUID NOT NULL  [V50]
reviewed_by: UUID  [V50]
review_reason: VARCHAR(300)  [V50]
reviewed_at: TIMESTAMPTZ  [V50]
completed_by: UUID  [V50]
completion_reference: VARCHAR(120)  [V50]
completion_reason: VARCHAR(300)  [V50]
completed_at: TIMESTAMPTZ  [V50]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V50]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
UNIQUE(tenant_id,quarantine_action_id)
CHECK((status='PENDING_APPROVAL' AND reviewed_by IS NULL AND reviewed_at IS NULL AND review_reason IS NULL AND completed_by IS NULL) OR (status<>'PENDING_APPROVAL' AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND review_reason IS NOT NULL))
CHECK((status='EXECUTED_REPORTED' AND completed_by IS NOT NULL AND completed_at IS NOT NULL AND completion_reference IS NOT NULL AND completion_reason IS NOT NULL) OR (status<>'EXECUTED_REPORTED' AND completed_by IS NULL AND completed_at IS NULL AND completion_reference IS NULL AND completion_reason IS NULL))
FOREIGN KEY(tenant_id,quarantine_action_id) REFERENCES erp_local_lot_action(tenant_id,id)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,proposed_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,completed_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V50: CREATE INDEX erp_local_lot_disposition_review_idx ON erp_local_lot_disposition(tenant_id,warehouse_id,status,created_at DESC)
```

### `erp_local_lot_exception_resolution` · [V51](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V51__lot_exception_evidence_resolutions.sql)

字段（23，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V51]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V51]
request_key: UUID NOT NULL  [V51]
resolution_type: VARCHAR(24) NOT NULL CHECK(resolution_type IN ('RELEASED_SURPLUS_BIND','TRANSFER_SHORTAGE'))  [V51]
count_review_id: UUID  [V51]
transfer_action_id: UUID  [V51]
source_receipt_id: UUID  [V51]
position_id: UUID NOT NULL  [V51]
warehouse_id: UUID NOT NULL  [V51]
product_sku_id: UUID NOT NULL  [V51]
expected_bin_id: UUID NOT NULL  [V51]
expected_position_quantity: INTEGER NOT NULL CHECK(expected_position_quantity>=0)  [V51]
expected_on_hand: BIGINT NOT NULL CHECK(expected_on_hand>=0)  [V51]
adjustment_quantity: INTEGER NOT NULL CHECK(adjustment_quantity BETWEEN 1 AND 1000000)  [V51]
evidence_reference: VARCHAR(120) NOT NULL CHECK(length(btrim(evidence_reference)) BETWEEN 4 AND 120)  [V51]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V51]
status: VARCHAR(16) NOT NULL DEFAULT 'PENDING_REVIEW' CHECK(status IN ('PENDING_REVIEW','APPLIED','REJECTED'))  [V51]
proposed_by: UUID NOT NULL  [V51]
reviewed_by: UUID  [V51]
review_reason: VARCHAR(300)  [V51]
reviewed_at: TIMESTAMPTZ  [V51]
operation_id: UUID  [V51]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V51]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
UNIQUE(tenant_id,count_review_id)
UNIQUE(tenant_id,transfer_action_id)
CHECK( (resolution_type='RELEASED_SURPLUS_BIND' AND count_review_id IS NOT NULL AND transfer_action_id IS NULL AND source_receipt_id IS NOT NULL) OR (resolution_type='TRANSFER_SHORTAGE' AND count_review_id IS NULL AND transfer_action_id IS NOT NULL AND source_receipt_id IS NULL) )
CHECK( (status='PENDING_REVIEW' AND reviewed_by IS NULL AND reviewed_at IS NULL AND review_reason IS NULL AND operation_id IS NULL) OR (status='REJECTED' AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND review_reason IS NOT NULL AND operation_id IS NULL) OR (status='APPLIED' AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND review_reason IS NOT NULL) )
CHECK(operation_id IS NULL OR resolution_type='TRANSFER_SHORTAGE')
FOREIGN KEY(tenant_id,count_review_id) REFERENCES erp_local_lot_count_review(tenant_id,id)
FOREIGN KEY(tenant_id,transfer_action_id) REFERENCES erp_local_lot_action(tenant_id,id)
FOREIGN KEY(tenant_id,source_receipt_id) REFERENCES erp_receipt_quality_batch(tenant_id,receipt_id)
FOREIGN KEY(tenant_id,position_id) REFERENCES erp_local_lot_position(tenant_id,id)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,expected_bin_id) REFERENCES erp_local_stock_bin(tenant_id,id)
FOREIGN KEY(tenant_id,operation_id) REFERENCES erp_local_stock_operation(tenant_id,id)
FOREIGN KEY(tenant_id,proposed_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V51: CREATE INDEX erp_lot_exception_resolution_recent_idx ON erp_local_lot_exception_resolution(tenant_id,warehouse_id,status,created_at DESC)
```

### `erp_local_lot_disposition_proof` · [V51](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V51__lot_exception_evidence_resolutions.sql)

字段（14，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V51]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V51]
request_key: UUID NOT NULL  [V51]
disposition_id: UUID NOT NULL  [V51]
proof_kind: VARCHAR(32) NOT NULL CHECK(proof_kind IN ('DISPOSAL_CERTIFICATE','SUPPLIER_RETURN_RECEIPT'))  [V51]
evidence_reference: VARCHAR(120) NOT NULL CHECK(length(btrim(evidence_reference)) BETWEEN 4 AND 120)  [V51]
document_sha256: CHAR(64) CHECK(document_sha256 ~ '^[a-f0-9]{64}$')  [V51]
explanation: VARCHAR(300) NOT NULL CHECK(length(btrim(explanation)) BETWEEN 5 AND 300)  [V51]
submitted_by: UUID NOT NULL  [V51]
status: VARCHAR(24) NOT NULL DEFAULT 'PENDING_REVIEW' CHECK(status IN ('PENDING_REVIEW','METADATA_REVIEWED','REJECTED'))  [V51]
reviewed_by: UUID  [V51]
review_reason: VARCHAR(300)  [V51]
reviewed_at: TIMESTAMPTZ  [V51]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V51]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
UNIQUE(tenant_id,disposition_id)
CHECK((status='PENDING_REVIEW' AND reviewed_by IS NULL AND review_reason IS NULL AND reviewed_at IS NULL) OR (status<>'PENDING_REVIEW' AND reviewed_by IS NOT NULL AND review_reason IS NOT NULL AND reviewed_at IS NOT NULL))
FOREIGN KEY(tenant_id,disposition_id) REFERENCES erp_local_lot_disposition(tenant_id,id)
FOREIGN KEY(tenant_id,submitted_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V51: CREATE INDEX erp_local_lot_disposition_proof_review_idx ON erp_local_lot_disposition_proof(tenant_id,status,created_at DESC)
```

### `erp_local_lot_disposition_proof_file` · [V52](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V52__proof_binary_and_supplier_trace.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V52]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V52]
proof_id: UUID NOT NULL  [V52]
request_key: UUID NOT NULL  [V52]
media_type: VARCHAR(40) NOT NULL CHECK(media_type IN ('application/pdf','image/png','image/jpeg'))  [V52]
bytes: BYTEA NOT NULL CHECK(octet_length(bytes) BETWEEN 1 AND 2097152)  [V52]
size_bytes: INTEGER NOT NULL CHECK(size_bytes BETWEEN 1 AND 2097152)  [V52]
sha256: CHAR(64) NOT NULL CHECK(sha256 ~ '^[0-9a-f]{64}$')  [V52]
uploaded_by: UUID NOT NULL  [V52]
uploaded_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V52]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,proof_id)
UNIQUE(tenant_id,request_key)
CHECK(size_bytes=octet_length(bytes))
FOREIGN KEY(tenant_id,proof_id) REFERENCES erp_local_lot_disposition_proof(tenant_id,id)
FOREIGN KEY(tenant_id,uploaded_by) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V84: ADD CONSTRAINT erp_lot_proof_file_tenant_proof_id_unique UNIQUE(tenant_id,proof_id,id)
```

显式索引：

```text
V52: CREATE INDEX erp_lot_proof_file_recent_idx ON erp_local_lot_disposition_proof_file(tenant_id,uploaded_at DESC,id DESC)
```

### `erp_lot_supplier_return_trace` · [V52](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V52__proof_binary_and_supplier_trace.sql)

字段（17，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V52]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V52]
request_key: UUID NOT NULL  [V52]
disposition_id: UUID NOT NULL  [V52]
source_receipt_id: UUID NOT NULL  [V52]
supplier_id: UUID NOT NULL  [V52]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V52]
carrier_reference: VARCHAR(120) NOT NULL CHECK(length(btrim(carrier_reference)) BETWEEN 4 AND 120)  [V52]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V52]
status: VARCHAR(24) NOT NULL DEFAULT 'DISPATCH_REPORTED' CHECK(status IN ('DISPATCH_REPORTED','SUPPLIER_RECEIPT_REPORTED','RECEIPT_MISMATCH'))  [V52]
dispatched_by: UUID NOT NULL  [V52]
dispatch_reported_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V52]
received_quantity: INTEGER  [V52]
receipt_reference: VARCHAR(120)  [V52]
receipt_note: VARCHAR(300)  [V52]
received_reported_by: UUID  [V52]
received_reported_at: TIMESTAMPTZ  [V52]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,disposition_id)
UNIQUE(tenant_id,request_key)
CHECK( (status='DISPATCH_REPORTED' AND received_quantity IS NULL AND receipt_reference IS NULL AND received_reported_by IS NULL AND received_reported_at IS NULL AND receipt_note IS NULL) OR (status IN ('SUPPLIER_RECEIPT_REPORTED','RECEIPT_MISMATCH') AND received_quantity BETWEEN 0 AND quantity AND receipt_reference IS NOT NULL AND receipt_note IS NOT NULL AND received_reported_by IS NOT NULL AND received_reported_at IS NOT NULL AND ((status='SUPPLIER_RECEIPT_REPORTED' AND received_quantity=quantity) OR (status='RECEIPT_MISMATCH' AND received_quantity<quantity))) )
FOREIGN KEY(tenant_id,disposition_id) REFERENCES erp_local_lot_disposition(tenant_id,id)
FOREIGN KEY(tenant_id,source_receipt_id) REFERENCES erp_purchase_receipt(tenant_id,id)
FOREIGN KEY(tenant_id,supplier_id) REFERENCES erp_supplier(tenant_id,id)
FOREIGN KEY(tenant_id,dispatched_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,received_reported_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V52: CREATE INDEX erp_lot_supplier_return_trace_by_supplier_idx ON erp_lot_supplier_return_trace(tenant_id,supplier_id,status,dispatch_reported_at DESC)
```

### `erp_local_lot_proof_file_download_audit` · [V84](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V84__private_lot_proof_download_audit.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V84]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V84]
proof_id: UUID NOT NULL  [V84]
file_id: UUID NOT NULL  [V84]
downloaded_by: UUID NOT NULL  [V84]
sha256: CHAR(64) NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$')  [V84]
downloaded_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V84]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY (tenant_id,proof_id) REFERENCES erp_local_lot_disposition_proof(tenant_id,id)
FOREIGN KEY (tenant_id,proof_id,file_id) REFERENCES erp_local_lot_disposition_proof_file(tenant_id,proof_id,id)
FOREIGN KEY (tenant_id,downloaded_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V84: CREATE INDEX erp_lot_proof_download_audit_history_idx ON erp_local_lot_proof_file_download_audit (tenant_id,proof_id,downloaded_at DESC,id DESC)
```

### `erp_lot_proof_file_governance` · [V88](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V88__private_proof_governance_hold_retention_review.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V88]
proof_id: UUID NOT NULL  [V88]
file_id: UUID NOT NULL  [V88]
legal_hold: BOOLEAN NOT NULL DEFAULT false  [V88]
hold_set_by: UUID  [V88]
hold_release_requested_by: UUID  [V88]
retention_until: TIMESTAMPTZ  [V88]
retention_proposed_until: TIMESTAMPTZ  [V88]
retention_proposed_by: UUID  [V88]
disposal_state: VARCHAR(24) NOT NULL DEFAULT 'NONE' CHECK(disposal_state IN ('NONE','REQUESTED','REVIEWED_NO_DELETE'))  [V88]
disposal_requested_by: UUID  [V88]
disposal_reviewed_by: UUID  [V88]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V88]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,file_id)
UNIQUE(tenant_id,proof_id)
FOREIGN KEY(tenant_id,proof_id,file_id) REFERENCES erp_local_lot_disposition_proof_file(tenant_id,proof_id,id)
FOREIGN KEY(tenant_id,hold_set_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,hold_release_requested_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,retention_proposed_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,disposal_requested_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,disposal_reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK(NOT legal_hold OR hold_set_by IS NOT NULL)
CHECK(legal_hold OR hold_release_requested_by IS NULL)
CHECK((retention_proposed_until IS NULL)=(retention_proposed_by IS NULL))
CHECK((disposal_state='NONE' AND disposal_requested_by IS NULL AND disposal_reviewed_by IS NULL) OR (disposal_state='REQUESTED' AND disposal_requested_by IS NOT NULL AND disposal_reviewed_by IS NULL) OR (disposal_state='REVIEWED_NO_DELETE' AND disposal_requested_by IS NOT NULL AND disposal_reviewed_by IS NOT NULL))
CHECK(disposal_state <> 'REVIEWED_NO_DELETE' OR NOT legal_hold)
```

### `erp_lot_proof_file_governance_audit` · [V88](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V88__private_proof_governance_hold_retention_review.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V88]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V88]
proof_id: UUID NOT NULL  [V88]
file_id: UUID NOT NULL  [V88]
action: VARCHAR(32) NOT NULL CHECK(action IN ( 'PLACE_HOLD','REQUEST_HOLD_RELEASE','APPROVE_HOLD_RELEASE', 'PROPOSE_RETENTION','APPROVE_RETENTION', 'REQUEST_DISPOSAL','REVIEW_DISPOSAL'))  [V88]
actor_user_id: UUID NOT NULL  [V88]
reason: VARCHAR(500) NOT NULL CHECK(length(btrim(reason)) BETWEEN 10 AND 500)  [V88]
retention_candidate: TIMESTAMPTZ  [V88]
recorded_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V88]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,proof_id,file_id) REFERENCES erp_local_lot_disposition_proof_file(tenant_id,proof_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V88: CREATE INDEX erp_lot_proof_gov_audit_recent_idx ON erp_lot_proof_file_governance_audit (tenant_id,proof_id,recorded_at DESC,id DESC)
```

### `erp_lot_proof_file_capacity_threshold` · [V89](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V89__private_proof_capacity_threshold_monitor.sql)

字段（4，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID PRIMARY KEY REFERENCES tenant(id)  [V89]
warning_bytes: BIGINT CHECK ( warning_bytes IS NULL OR warning_bytes BETWEEN 1048576 AND 1099511627776)  [V89]
changed_by: UUID NOT NULL  [V89]
changed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V89]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY (tenant_id,changed_by) REFERENCES membership(tenant_id,user_id)
```

### `erp_lot_proof_file_capacity_threshold_audit` · [V89](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V89__private_proof_capacity_threshold_monitor.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V89]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V89]
warning_bytes: BIGINT CHECK ( warning_bytes IS NULL OR warning_bytes BETWEEN 1048576 AND 1099511627776)  [V89]
actor_user_id: UUID NOT NULL  [V89]
reason: VARCHAR(500) NOT NULL CHECK (length(btrim(reason)) BETWEEN 10 AND 500)  [V89]
recorded_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V89]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY (tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V89: CREATE INDEX erp_lot_proof_capacity_threshold_audit_recent_idx ON erp_lot_proof_file_capacity_threshold_audit (tenant_id,recorded_at DESC,id DESC)
```

## 同步与任务（10表）

FR-ORD-01/05、SYNC-01–05；固定scope、租约、页提交、重试；token、请求及诊断敏感，历史与增量水位分离。

### `sync_stream` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL  [V2]
seller_account_id: UUID NOT NULL  [V2]
operation: VARCHAR(96) NOT NULL  [V2]
api_version: VARCHAR(32) NOT NULL  [V2]
scope_fingerprint: VARCHAR(128) NOT NULL  [V2]
last_safe_watermark: TIMESTAMPTZ  [V2]
lease_epoch: BIGINT NOT NULL DEFAULT 0 CHECK (lease_epoch >= 0)  [V2]
lease_owner: UUID  [V2]
lease_expires_at: TIMESTAMPTZ  [V2]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, id)
UNIQUE (tenant_id, seller_account_id, operation, api_version, scope_fingerprint)
FOREIGN KEY (tenant_id, seller_account_id) REFERENCES seller_account(tenant_id, id)
CHECK ((lease_owner IS NULL) = (lease_expires_at IS NULL))
```

### `sync_run` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL  [V2]
stream_id: UUID NOT NULL  [V2]
trigger_type: VARCHAR(32) NOT NULL  [V2]
status: VARCHAR(32) NOT NULL CHECK (status IN ('QUEUED','RUNNING','WAITING_RETRY','FAILED','SUCCEEDED','PAUSED'))  [V2]
started_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
finished_at: TIMESTAMPTZ  [V2]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, id)
FOREIGN KEY (tenant_id, stream_id) REFERENCES sync_stream(tenant_id, id)
```

### `sync_page_commit` · [V2](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V2]
tenant_id: UUID NOT NULL  [V2]
run_id: UUID NOT NULL  [V2]
page_fingerprint: VARCHAR(256) NOT NULL  [V2]
record_count: INTEGER NOT NULL CHECK (record_count >= 0)  [V2]
committed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V2]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, run_id, page_fingerprint)
FOREIGN KEY (tenant_id, run_id) REFERENCES sync_run(tenant_id, id)
```

### `orders_sync_job` · [V11](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V11__orders_sync_checkpoint.sql)

字段（20，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V11]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V11]
seller_marketplace_id: UUID NOT NULL  [V11]
mode: VARCHAR(8) NOT NULL CHECK(mode IN ('MOCK','LIVE'))  [V11]
state: VARCHAR(16) NOT NULL CHECK(state IN ('READY','RUNNING','WAITING_RETRY','PAUSED','SUCCEEDED'))  [V11]
window_after: TIMESTAMPTZ NOT NULL  [V11]
window_before: TIMESTAMPTZ NOT NULL  [V11]
page_index: INTEGER NOT NULL DEFAULT 0 CHECK(page_index >= 0)  [V11]
generation: INTEGER NOT NULL DEFAULT 0 CHECK(generation >= 0)  [V11]
next_token: TEXT  [V11]
token_issued_at: TIMESTAMPTZ  [V11]
last_safe_watermark: TIMESTAMPTZ  [V11]
retry_count: INTEGER NOT NULL DEFAULT 0 CHECK(retry_count >= 0)  [V11]
next_attempt_at: TIMESTAMPTZ  [V11]
lease_epoch: BIGINT NOT NULL DEFAULT 0 CHECK(lease_epoch >= 0)  [V11]
lease_owner: UUID  [V11]
lease_expires_at: TIMESTAMPTZ  [V11]
last_failure_code: VARCHAR(32)  [V11]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V11]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V11]
```

初始表级约束（列内约束见字段）：

```text
CHECK(window_after < window_before)
CHECK((lease_owner IS NULL) = (lease_expires_at IS NULL))
CHECK(next_token IS NULL OR token_issued_at IS NOT NULL)
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
```

显式索引：

```text
V11: CREATE INDEX orders_sync_ready_idx ON orders_sync_job(state,next_attempt_at,lease_expires_at)
V53: CREATE INDEX orders_sync_due_v53 ON orders_sync_job (mode, state, next_attempt_at, updated_at) WHERE state IN ('READY','WAITING_RETRY')
```

### `orders_sync_page_commit` · [V11](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V11__orders_sync_checkpoint.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V11]
tenant_id: UUID NOT NULL  [V11]
job_id: UUID NOT NULL  [V11]
page_index: INTEGER NOT NULL CHECK(page_index >= 0)  [V11]
generation: INTEGER NOT NULL CHECK(generation >= 0)  [V11]
record_count: INTEGER NOT NULL CHECK(record_count >= 0)  [V11]
committed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V11]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,job_id,generation,page_index)
FOREIGN KEY(tenant_id,job_id) REFERENCES orders_sync_job(tenant_id,id)
```

### `spapi_catalog_sync_job` · [V24](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V24__catalog_fba_live_sync.sql)

字段（18，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID NOT NULL UNIQUE  [V24]
tenant_id: UUID NOT NULL  [V24]
seller_marketplace_id: UUID NOT NULL  [V24]
stream: VARCHAR(16) NOT NULL CHECK (stream IN ('LISTINGS','FBA'))  [V24]
state: VARCHAR(24) NOT NULL DEFAULT 'READY' CHECK (state IN ('READY','RUNNING','RETRY','PAUSED','SUCCEEDED'))  [V24]
next_token: TEXT  [V24]
token_issued_at: TIMESTAMPTZ  [V24]
generation: INTEGER NOT NULL DEFAULT 1 CHECK (generation>0)  [V24]
page_index: INTEGER NOT NULL DEFAULT 0 CHECK (page_index>=0)  [V24]
lease_epoch: BIGINT NOT NULL DEFAULT 0 CHECK (lease_epoch>=0)  [V24]
lease_owner: UUID  [V24]
lease_expires_at: TIMESTAMPTZ  [V24]
retry_at: TIMESTAMPTZ  [V24]
last_failure_code: VARCHAR(40)  [V24]
last_finished_at: TIMESTAMPTZ  [V24]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V24]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V24]
retry_count: INTEGER NOT NULL DEFAULT 0 CHECK (retry_count >= 0)  [V53]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id,seller_marketplace_id,stream)
UNIQUE (tenant_id,id)
FOREIGN KEY (tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
CHECK ((lease_owner IS NULL) = (lease_expires_at IS NULL))
CHECK ((next_token IS NULL) = (token_issued_at IS NULL))
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V53: ADD COLUMN retry_count INTEGER NOT NULL DEFAULT 0 CHECK (retry_count >= 0)
```

显式索引：

```text
V24: CREATE INDEX spapi_catalog_sync_recent ON spapi_catalog_sync_job(tenant_id,updated_at DESC)
V53: CREATE INDEX spapi_catalog_sync_due_v53 ON spapi_catalog_sync_job (state, retry_at, updated_at) WHERE state IN ('READY','RETRY','RUNNING')
```

### `spapi_catalog_page_commit` · [V24](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V24__catalog_fba_live_sync.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V24]
tenant_id: UUID NOT NULL  [V24]
job_id: UUID NOT NULL  [V24]
generation: INTEGER NOT NULL CHECK (generation>0)  [V24]
page_index: INTEGER NOT NULL CHECK (page_index>=0)  [V24]
record_count: INTEGER NOT NULL CHECK (record_count>=0)  [V24]
committed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V24]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id,job_id,generation,page_index)
FOREIGN KEY (tenant_id,job_id) REFERENCES spapi_catalog_sync_job(tenant_id,id)
```

### `spapi_finances_sync_job` · [V26](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V26__finances_live_sync.sql)

字段（18，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V26]
tenant_id: UUID NOT NULL  [V26]
seller_marketplace_id: UUID NOT NULL  [V26]
state: VARCHAR(20) NOT NULL DEFAULT 'READY' CHECK(state IN ('READY','RUNNING','RETRY','SUCCEEDED','PAUSED'))  [V26]
posted_after: TIMESTAMPTZ NOT NULL  [V26]
posted_before: TIMESTAMPTZ NOT NULL  [V26]
next_token: TEXT  [V26]
token_issued_at: TIMESTAMPTZ  [V26]
page_index: INTEGER NOT NULL DEFAULT 0 CHECK(page_index>=0)  [V26]
generation: INTEGER NOT NULL DEFAULT 1 CHECK(generation>0)  [V26]
lease_epoch: BIGINT NOT NULL DEFAULT 0 CHECK(lease_epoch>=0)  [V26]
lease_owner: UUID  [V26]
lease_expires_at: TIMESTAMPTZ  [V26]
retry_at: TIMESTAMPTZ  [V26]
retry_count: INTEGER NOT NULL DEFAULT 0 CHECK(retry_count>=0)  [V26]
last_failure_code: VARCHAR(48)  [V26]
completed_at: TIMESTAMPTZ  [V26]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V26]
```

初始表级约束（列内约束见字段）：

```text
CHECK(posted_before>posted_after)
CHECK((lease_owner IS NULL)=(lease_expires_at IS NULL))
CHECK((next_token IS NULL)=(token_issued_at IS NULL))
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
```

显式索引：

```text
V26: CREATE INDEX spapi_finances_due ON spapi_finances_sync_job(state,retry_at,updated_at)
V53: CREATE INDEX spapi_finances_sync_due_v53 ON spapi_finances_sync_job (state, retry_at, updated_at) WHERE state IN ('READY','RETRY','RUNNING')
```

### `spapi_finances_page_commit` · [V26](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V26__finances_live_sync.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V26]
tenant_id: UUID NOT NULL  [V26]
job_id: UUID NOT NULL  [V26]
generation: INTEGER NOT NULL CHECK(generation>0)  [V26]
page_index: INTEGER NOT NULL CHECK(page_index>=0)  [V26]
event_count: INTEGER NOT NULL CHECK(event_count>=0)  [V26]
committed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V26]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,job_id,generation,page_index)
FOREIGN KEY(tenant_id,job_id) REFERENCES spapi_finances_sync_job(tenant_id,id)
```

### `spapi_settlement_scan_job` · [V55](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V55__settlement_report_scan_job.sql)

字段（24，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V55]
tenant_id: UUID NOT NULL  [V55]
seller_marketplace_id: UUID NOT NULL  [V55]
seller_account_id: UUID NOT NULL  [V55]
created_by: UUID NOT NULL  [V55]
window_after: TIMESTAMPTZ NOT NULL  [V55]
window_before: TIMESTAMPTZ NOT NULL  [V55]
state: VARCHAR(20) NOT NULL DEFAULT 'READY' CHECK(state IN ('READY','RUNNING','RETRY','SUCCEEDED','PAUSED'))  [V55]
next_token: TEXT  [V55]
token_issued_at: TIMESTAMPTZ  [V55]
row_offset: INTEGER NOT NULL DEFAULT 0 CHECK(row_offset BETWEEN 0 AND 1000)  [V55]
page_index: INTEGER NOT NULL DEFAULT 0 CHECK(page_index >= 0)  [V55]
generation: INTEGER NOT NULL DEFAULT 1 CHECK(generation > 0)  [V55]
lease_epoch: BIGINT NOT NULL DEFAULT 0 CHECK(lease_epoch >= 0)  [V55]
lease_owner: UUID  [V55]
lease_expires_at: TIMESTAMPTZ  [V55]
retry_at: TIMESTAMPTZ  [V55]
retry_count: INTEGER NOT NULL DEFAULT 0 CHECK(retry_count BETWEEN 0 AND 100)  [V55]
last_failure_code: VARCHAR(48)  [V55]
imported_count: INTEGER NOT NULL DEFAULT 0 CHECK(imported_count >= 0)  [V55]
completed_at: TIMESTAMPTZ  [V55]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V55]
report_grant_revision: BIGINT  [V116]
report_role_revision: BIGINT  [V116]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,seller_account_id) REFERENCES seller_account(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
CHECK(window_before > window_after AND window_before <= window_after + interval '14 days')
CHECK((lease_owner IS NULL)=(lease_expires_at IS NULL))
CHECK(next_token IS NOT NULL OR token_issued_at IS NULL)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V116: ADD COLUMN report_grant_revision BIGINT, ADD COLUMN report_role_revision BIGINT, ADD CONSTRAINT settlement_scan_revision_pair_v116 CHECK ( (report_grant_revision IS NULL AND report_role_revision IS NULL) OR (report_grant_revision IS NOT NULL AND report_role_revision IS NOT NULL AND report_grant_revision>0 AND report_role_revision>0))
```

显式索引：

```text
V55: CREATE INDEX spapi_settlement_scan_due_v55 ON spapi_settlement_scan_job (state,retry_at,lease_expires_at,updated_at)
```

## 运营（12表）

FR-AUTO-01–03、DASH-02；同源告警幂等、认领及状态审计；通知不扩权。

### `ops_finding` · [V10](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V10__ops_automation_findings.sql)

字段（16，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V10]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V10]
seller_marketplace_id: UUID NOT NULL  [V10]
rule_code: VARCHAR(40) NOT NULL CHECK (rule_code IN ('UNMAPPED_LISTING','INVENTORY_UNKNOWN','LOW_STOCK','REFUND_REVIEW'))  [V10]
source_key: VARCHAR(256) NOT NULL  [V10]
title: VARCHAR(100) NOT NULL  [V10]
severity: VARCHAR(12) NOT NULL CHECK (severity IN ('INFO','WARNING','CRITICAL'))  [V10]
state: VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (state IN ('OPEN','ACKNOWLEDGED','DONE','CLEARED'))  [V10]
data_origin: VARCHAR(16) NOT NULL CHECK (data_origin IN ('MOCK','UNVERIFIED'))  [V10]
last_scan_id: UUID NOT NULL  [V10]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V10]
last_seen_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V10]
changed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V10]
assigned_to: UUID  [V65]
claimed_at: TIMESTAMPTZ  [V65]
snoozed_until: TIMESTAMPTZ  [V65]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id, id)
UNIQUE (tenant_id, seller_marketplace_id, rule_code, source_key)
FOREIGN KEY (tenant_id, seller_marketplace_id) REFERENCES seller_marketplace(tenant_id, id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V13: DROP CONSTRAINT ops_finding_data_origin_check
V13: ADD CONSTRAINT ops_finding_data_origin_check CHECK(data_origin IN ('MOCK','UNVERIFIED','LIVE'))
V65: DROP CONSTRAINT ops_finding_rule_code_check
V65: ADD CONSTRAINT ops_finding_rule_code_check CHECK (rule_code IN ('UNMAPPED_LISTING','INVENTORY_UNKNOWN','LOW_STOCK', 'REFUND_REVIEW','FBA_INBOUND_REVIEW','ADS_REPORT_REVIEW'))
V65: ADD COLUMN assigned_to UUID, ADD COLUMN claimed_at TIMESTAMPTZ, ADD COLUMN snoozed_until TIMESTAMPTZ, ADD CONSTRAINT ops_finding_assignee_fk FOREIGN KEY (tenant_id,assigned_to) REFERENCES membership(tenant_id,user_id), ADD CONSTRAINT ops_finding_claim_pair_chk CHECK ((assigned_to IS NULL)=(claimed_at IS NULL))
V75: DROP CONSTRAINT ops_finding_rule_code_check
V75: ADD CONSTRAINT ops_finding_rule_code_check CHECK (rule_code IN ('UNMAPPED_LISTING','INVENTORY_UNKNOWN','LOW_STOCK', 'REFUND_REVIEW','FBA_INBOUND_REVIEW','ADS_REPORT_REVIEW', 'FBA_PO_EVIDENCE_CHANGED','FBA_PO_EXCEPTION_OVERDUE'))
```

显式索引：

```text
V10: CREATE INDEX ops_finding_queue_idx ON ops_finding (tenant_id, state, changed_at DESC, id DESC)
V65: CREATE INDEX ops_finding_assignment_v65 ON ops_finding(tenant_id,assigned_to,state,changed_at DESC)
V65: CREATE INDEX ops_finding_snooze_v65 ON ops_finding(tenant_id,snoozed_until) WHERE snoozed_until IS NOT NULL
```

### `ops_automation_run` · [V10](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V10__ops_automation_findings.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V10]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V10]
actor_user_id: UUID  [V10]
trigger_type: VARCHAR(16) NOT NULL CHECK (trigger_type IN ('MANUAL','SCHEDULED'))  [V10]
matched_count: INTEGER NOT NULL CHECK (matched_count >= 0)  [V10]
cleared_count: INTEGER NOT NULL CHECK (cleared_count >= 0)  [V10]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V10]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY (tenant_id, actor_user_id) REFERENCES membership(tenant_id, user_id)
```

显式索引：

```text
V10: CREATE INDEX ops_automation_run_recent_idx ON ops_automation_run (tenant_id, created_at DESC, id DESC)
```

### `ops_finding_audit` · [V10](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V10__ops_automation_findings.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V10]
tenant_id: UUID NOT NULL  [V10]
finding_id: UUID NOT NULL  [V10]
actor_user_id: UUID NOT NULL  [V10]
old_state: VARCHAR(20) NOT NULL  [V10]
new_state: VARCHAR(20) NOT NULL  [V10]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V10]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY (tenant_id, finding_id) REFERENCES ops_finding(tenant_id, id)
FOREIGN KEY (tenant_id, actor_user_id) REFERENCES membership(tenant_id, user_id)
```

显式索引：

```text
V10: CREATE INDEX ops_finding_audit_recent_idx ON ops_finding_audit (tenant_id, finding_id, created_at DESC)
```

### `erp_replenishment_policy` · [V22](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V22__replenishment_policies.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V22]
seller_marketplace_id: UUID NOT NULL  [V22]
seller_sku: VARCHAR(200) NOT NULL  [V22]
reorder_point: INTEGER NOT NULL CHECK(reorder_point>=0 AND reorder_point<=10000000)  [V22]
target_stock: INTEGER NOT NULL CHECK(target_stock>reorder_point AND target_stock<=10000000)  [V22]
lead_time_days: INTEGER NOT NULL CHECK(lead_time_days BETWEEN 1 AND 365)  [V22]
updated_by: UUID NOT NULL  [V22]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V22]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,seller_marketplace_id,seller_sku)
FOREIGN KEY(tenant_id,seller_marketplace_id,seller_sku) REFERENCES marketplace_listing(tenant_id,seller_marketplace_id,seller_sku)
FOREIGN KEY(tenant_id,updated_by) REFERENCES membership(tenant_id,user_id)
```

### `erp_replenishment_policy_audit` · [V22](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V22__replenishment_policies.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V22]
tenant_id: UUID NOT NULL  [V22]
seller_marketplace_id: UUID NOT NULL  [V22]
seller_sku: VARCHAR(200) NOT NULL  [V22]
actor_user_id: UUID NOT NULL  [V22]
action: VARCHAR(24) NOT NULL CHECK(action IN ('POLICY_SET','POLICY_REMOVED'))  [V22]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V22]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
```

显式索引：

```text
V22: CREATE INDEX erp_replenishment_audit_recent ON erp_replenishment_policy_audit(tenant_id,created_at DESC)
```

### `erp_replenishment_purchase_draft_source` · [V37](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V37__replenishment_purchase_draft_source.sql)

字段（25，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V37]
request_key: UUID NOT NULL  [V37]
purchase_order_id: UUID NOT NULL  [V37]
seller_marketplace_id: UUID NOT NULL  [V37]
seller_sku: VARCHAR(200) NOT NULL  [V37]
product_sku_id: UUID NOT NULL  [V37]
supplier_id: UUID NOT NULL  [V37]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V37]
unit_cost: NUMERIC(20,6) NOT NULL CHECK(unit_cost>=0)  [V37]
policy_updated_at: TIMESTAMPTZ NOT NULL  [V37]
observation_id: UUID NOT NULL  [V37]
observed_at: TIMESTAMPTZ NOT NULL  [V37]
fulfillable: INTEGER NOT NULL CHECK(fulfillable>=0)  [V37]
reorder_point: INTEGER NOT NULL CHECK(reorder_point>=0)  [V37]
target_stock: INTEGER NOT NULL CHECK(target_stock>reorder_point)  [V37]
lead_time_days: INTEGER NOT NULL CHECK(lead_time_days BETWEEN 1 AND 365)  [V37]
suggested_quantity: INTEGER NOT NULL CHECK(suggested_quantity BETWEEN 1 AND 1000000)  [V37]
created_by: UUID NOT NULL  [V37]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V37]
ordered_quantity: INTEGER  [V68; V68: SET NOT NULL]
supplier_rule_updated_at: TIMESTAMPTZ  [V68]
minimum_order_quantity: INTEGER  [V68]
pack_multiple: INTEGER  [V68]
supplier_lead_time_days: INTEGER  [V68]
supplier_pricing_source: VARCHAR(16) NOT NULL DEFAULT 'MANUAL' CHECK (supplier_pricing_source IN ('MANUAL','V42_RULE'))  [V68]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,request_key)
UNIQUE(tenant_id,purchase_order_id)
CHECK(fulfillable<=reorder_point AND suggested_quantity=target_stock-fulfillable)
FOREIGN KEY(tenant_id,purchase_order_id) REFERENCES erp_purchase_order(tenant_id,id)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,supplier_id) REFERENCES erp_supplier(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V68: ADD COLUMN ordered_quantity INTEGER, ADD COLUMN supplier_rule_updated_at TIMESTAMPTZ, ADD COLUMN minimum_order_quantity INTEGER, ADD COLUMN pack_multiple INTEGER, ADD COLUMN supplier_lead_time_days INTEGER, ADD COLUMN supplier_pricing_source VARCHAR(16) NOT NULL DEFAULT 'MANUAL' CHECK (supplier_pricing_source IN ('MANUAL','V42_RULE'))
V68: ALTER COLUMN ordered_quantity SET NOT NULL, ADD CONSTRAINT repl_draft_order_quantity_v68 CHECK (ordered_quantity BETWEEN suggested_quantity AND 1000000), ADD CONSTRAINT repl_draft_quote_proof_v68 CHECK ( (supplier_pricing_source='MANUAL' AND ordered_quantity=suggested_quantity AND supplier_rule_updated_at IS NULL AND minimum_order_quantity IS NULL AND pack_multiple IS NULL AND supplier_lead_time_days IS NULL) OR (supplier_pricing_source='V42_RULE' AND supplier_rule_updated_at IS NOT NULL AND minimum_order_quantity BETWEEN 1 AND 1000000 AND pack_multiple BETWEEN 1 AND 1000000 AND supplier_lead_time_days BETWEEN 0 AND 365 AND ordered_quantity >= minimum_order_quantity AND ordered_quantity % pack_multiple = 0) )
```

显式索引：

```text
V37: CREATE INDEX erp_replenishment_purchase_recent ON erp_replenishment_purchase_draft_source (tenant_id,seller_marketplace_id,created_at DESC)
V38: CREATE UNIQUE INDEX erp_replenishment_draft_observation_unique ON erp_replenishment_purchase_draft_source (tenant_id,seller_marketplace_id,seller_sku,observation_id)
V71: CREATE INDEX erp_replenishment_priority_source_v71 ON erp_replenishment_purchase_draft_source (tenant_id,seller_marketplace_id,seller_sku,purchase_order_id)
```

### `ops_finding_attention_audit` · [V65](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V65__operations_attention_and_sources.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V65]
tenant_id: UUID NOT NULL  [V65]
finding_id: UUID NOT NULL  [V65]
actor_user_id: UUID NOT NULL  [V65]
action: VARCHAR(20) NOT NULL CHECK(action IN ('CLAIMED','RELEASED','SNOOZED','UNSNOOZED'))  [V65]
old_assignee: UUID  [V65]
new_assignee: UUID  [V65]
old_snoozed_until: TIMESTAMPTZ  [V65]
new_snoozed_until: TIMESTAMPTZ  [V65]
note: VARCHAR(300)  [V65]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V65]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,finding_id) REFERENCES ops_finding(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,old_assignee) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,new_assignee) REFERENCES membership(tenant_id,user_id)
CHECK (note IS NULL OR length(btrim(note)) BETWEEN 10 AND 300)
```

显式索引：

```text
V65: CREATE INDEX ops_attention_history_v65 ON ops_finding_attention_audit(tenant_id,finding_id,created_at DESC,id DESC)
```

### `ops_rule_setting` · [V66](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V66__ops_rule_settings.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V66]
seller_marketplace_id: UUID NOT NULL  [V66]
rule_code: VARCHAR(40) NOT NULL CHECK(rule_code IN ('UNMAPPED_LISTING','INVENTORY_UNKNOWN','LOW_STOCK', 'REFUND_REVIEW','FBA_INBOUND_REVIEW','ADS_REPORT_REVIEW'))  [V66]
enabled: BOOLEAN NOT NULL  [V66]
low_stock_threshold: INTEGER  [V66]
version: BIGINT NOT NULL DEFAULT 1 CHECK(version BETWEEN 1 AND 9223372036854775807)  [V66]
updated_by: UUID NOT NULL  [V66]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V66]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,seller_marketplace_id,rule_code)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,updated_by) REFERENCES membership(tenant_id,user_id)
CHECK ((rule_code='LOW_STOCK' AND low_stock_threshold BETWEEN 0 AND 10000) OR (rule_code<>'LOW_STOCK' AND low_stock_threshold IS NULL))
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V75: DROP CONSTRAINT ops_rule_setting_rule_code_check
V75: ADD CONSTRAINT ops_rule_setting_rule_code_check CHECK (rule_code IN ('UNMAPPED_LISTING','INVENTORY_UNKNOWN','LOW_STOCK', 'REFUND_REVIEW','FBA_INBOUND_REVIEW','ADS_REPORT_REVIEW', 'FBA_PO_EVIDENCE_CHANGED','FBA_PO_EXCEPTION_OVERDUE'))
```

显式索引：

```text
V66: CREATE INDEX ops_rule_setting_tenant_v66 ON ops_rule_setting(tenant_id,seller_marketplace_id)
```

### `ops_rule_setting_audit` · [V66](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V66__ops_rule_settings.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V66]
tenant_id: UUID NOT NULL  [V66]
seller_marketplace_id: UUID NOT NULL  [V66]
rule_code: VARCHAR(40) NOT NULL  [V66]
actor_user_id: UUID NOT NULL  [V66]
old_enabled: BOOLEAN  [V66]
new_enabled: BOOLEAN NOT NULL  [V66]
old_threshold: INTEGER  [V66]
new_threshold: INTEGER  [V66]
old_version: BIGINT  [V66]
new_version: BIGINT NOT NULL  [V66]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V66]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,seller_marketplace_id,rule_code) REFERENCES ops_rule_setting(tenant_id,seller_marketplace_id,rule_code)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
CHECK(new_version > 0)
CHECK((old_version IS NULL AND old_enabled IS NULL) OR old_version IS NOT NULL)
```

显式索引：

```text
V66: CREATE INDEX ops_rule_setting_audit_recent_v66 ON ops_rule_setting_audit(tenant_id,seller_marketplace_id,created_at DESC,id DESC)
```

### `erp_purchase_followup_finding` · [V70](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V70__supplier_performance_po_followup.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V70]
tenant_id: UUID NOT NULL  [V70]
purchase_order_line_id: UUID NOT NULL  [V70]
rule_code: VARCHAR(32) NOT NULL CHECK ( rule_code IN ('ASN_COVERAGE_GAP','ASN_NOT_DISPATCHED'))  [V70]
state: VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (state IN ('OPEN','ACKNOWLEDGED','DONE','CLEARED'))  [V70]
last_scan_id: UUID NOT NULL  [V70]
last_seen_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V70]
changed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V70]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,purchase_order_line_id,rule_code)
FOREIGN KEY(tenant_id,purchase_order_line_id) REFERENCES erp_purchase_order_line(tenant_id,id)
```

显式索引：

```text
V70: CREATE INDEX erp_purchase_followup_active_v70 ON erp_purchase_followup_finding(tenant_id,state,changed_at DESC)
```

### `erp_purchase_followup_audit` · [V70](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V70__supplier_performance_po_followup.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V70]
tenant_id: UUID NOT NULL  [V70]
finding_id: UUID NOT NULL  [V70]
actor_user_id: UUID NOT NULL  [V70]
old_state: VARCHAR(20) NOT NULL  [V70]
new_state: VARCHAR(20) NOT NULL  [V70]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V70]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,finding_id) REFERENCES erp_purchase_followup_finding(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

### `erp_purchase_followup_scan` · [V70](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V70__supplier_performance_po_followup.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V70]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V70]
actor_user_id: UUID  [V70]
trigger_type: VARCHAR(16) NOT NULL CHECK ( trigger_type IN ('MANUAL','SCHEDULED'))  [V70]
matched_count: INTEGER NOT NULL CHECK (matched_count>=0)  [V70]
cleared_count: INTEGER NOT NULL CHECK (cleared_count>=0)  [V70]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V70]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

## 成本与批次退货证据（44表）

FR-COST-01–05、ORD-03/06、INV-07、FBM-02；原始费用、分摊、实发及退款证据，私有文件与签发主体独立核证，保留不可变事实。

### `sku_cost_version` · [V19](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V19__sku_cost_effective_history.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V19]
tenant_id: UUID NOT NULL  [V19]
product_sku_id: UUID NOT NULL  [V19]
unit_cost: NUMERIC(20,6) NOT NULL CHECK(unit_cost>=0)  [V19]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V19]
effective_from: DATE NOT NULL  [V19]
effective_to: DATE  [V19]
created_by: UUID NOT NULL  [V19]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V19]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,product_sku_id,effective_from)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
CHECK(effective_to IS NULL OR effective_to>effective_from)
```

显式索引：

```text
V19: CREATE UNIQUE INDEX sku_cost_one_open_period ON sku_cost_version(tenant_id,product_sku_id) WHERE effective_to IS NULL
V19: CREATE INDEX sku_cost_history_idx ON sku_cost_version(tenant_id,product_sku_id,effective_from DESC)
```

### `finance_cost_source_v91` · [V91](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V91__manual_cost_source_review.sql)

字段（17，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V91]
tenant_id: UUID NOT NULL  [V91]
seller_marketplace_id: UUID NOT NULL  [V91]
category: VARCHAR(32) NOT NULL CHECK(category IN ( 'ADS_SPEND','INBOUND_FREIGHT','FBA_STORAGE','FBM_SHIPPING', 'RETURN_HANDLING','IMPORT_DUTY','PAYMENT_AND_FX','OTHER_OPERATING'))  [V91]
source_kind: VARCHAR(24) NOT NULL CHECK(source_kind IN ( 'MANUAL_INVOICE','MANUAL_CARRIER','MANUAL_OTHER'))  [V91]
source_key: VARCHAR(128) NOT NULL CHECK(source_key ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,127}$')  [V91]
source_document_sha256: CHAR(64) NOT NULL CHECK(source_document_sha256 ~ '^[0-9a-f]{64}$')  [V91]
business_date: DATE NOT NULL  [V91]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V91]
amount: NUMERIC(20,6) NOT NULL CHECK(amount > 0 AND amount <= 99999999999999.999999)  [V91]
evidence_origin: VARCHAR(24) NOT NULL DEFAULT 'MANUAL_UNVERIFIED' CHECK(evidence_origin='MANUAL_UNVERIFIED')  [V91]
review_state: VARCHAR(24) NOT NULL DEFAULT 'STAGED' CHECK(review_state IN ('STAGED','REVIEWED_UNVERIFIED','REJECTED'))  [V91]
created_by: UUID NOT NULL  [V91]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V91]
reviewed_by: UUID  [V91]
reviewed_at: TIMESTAMPTZ  [V91]
review_reason: VARCHAR(500)  [V91]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id,source_kind,source_key)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK( (review_state='STAGED' AND reviewed_by IS NULL AND reviewed_at IS NULL AND review_reason IS NULL) OR (review_state<>'STAGED' AND reviewed_by IS NOT NULL AND reviewed_by<>created_by AND reviewed_at IS NOT NULL AND length(btrim(review_reason)) BETWEEN 10 AND 500) )
```

显式索引：

```text
V91: CREATE INDEX finance_cost_source_recent_v91 ON finance_cost_source_v91(tenant_id,seller_marketplace_id,business_date DESC,id DESC)
V94: CREATE UNIQUE INDEX finance_cost_source_mp_pk_v94 ON finance_cost_source_v91(tenant_id,seller_marketplace_id,id)
```

触发器定义（函数体见原迁移）：

```text
V91: CREATE TRIGGER finance_cost_source_immutable_guard_v91 BEFORE UPDATE ON finance_cost_source_v91 FOR EACH ROW EXECUTE FUNCTION finance_cost_source_immutable_v91()
V113: finance_cost_source_v91_epoch_insert_v113 (DO生成；statement-level transition table)
V113: finance_cost_source_v91_epoch_update_v113 (DO生成；statement-level transition table)
V113: finance_cost_source_v91_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `finance_cost_source_audit_v91` · [V91](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V91__manual_cost_source_review.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V91]
tenant_id: UUID NOT NULL  [V91]
source_id: UUID NOT NULL  [V91]
action: VARCHAR(24) NOT NULL CHECK(action IN ('STAGED','REVIEWED_UNVERIFIED','REJECTED'))  [V91]
actor_id: UUID NOT NULL  [V91]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V91]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,source_id) REFERENCES finance_cost_source_v91(tenant_id,id)
FOREIGN KEY(tenant_id,actor_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V91: CREATE INDEX finance_cost_source_audit_recent_v91 ON finance_cost_source_audit_v91(tenant_id,source_id,occurred_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V92: CREATE TRIGGER finance_cost_source_audit_append_only_v92 BEFORE UPDATE OR DELETE ON finance_cost_source_audit_v91 FOR EACH ROW EXECUTE FUNCTION finance_cost_audit_append_only_v92()
V113: finance_cost_source_audit_v91_epoch_insert_v113 (DO生成；statement-level transition table)
V113: finance_cost_source_audit_v91_epoch_update_v113 (DO生成；statement-level transition table)
V113: finance_cost_source_audit_v91_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `finance_cost_allocation_batch_v92` · [V92](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V92__cost_allocation_conservation.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V92]
tenant_id: UUID NOT NULL  [V92]
source_id: UUID NOT NULL  [V92]
request_key: UUID NOT NULL  [V92]
target_kind: VARCHAR(12) NOT NULL CHECK(target_kind IN ('SKU','ORDER','PERIOD'))  [V92]
state: VARCHAR(24) NOT NULL DEFAULT 'PENDING_REVIEW' CHECK(state IN ('PENDING_REVIEW','APPROVED_UNVERIFIED','REJECTED'))  [V92]
proposed_by: UUID NOT NULL  [V92]
proposed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V92]
reviewed_by: UUID  [V92]
reviewed_at: TIMESTAMPTZ  [V92]
review_reason: VARCHAR(500)  [V92]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,source_id,request_key)
FOREIGN KEY(tenant_id,source_id) REFERENCES finance_cost_source_v91(tenant_id,id)
FOREIGN KEY(tenant_id,proposed_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK( (state='PENDING_REVIEW' AND reviewed_by IS NULL AND reviewed_at IS NULL AND review_reason IS NULL) OR (state<>'PENDING_REVIEW' AND reviewed_by IS NOT NULL AND reviewed_by<>proposed_by AND reviewed_at IS NOT NULL AND length(btrim(review_reason)) BETWEEN 10 AND 500) )
```

显式索引：

```text
V92: CREATE UNIQUE INDEX finance_cost_allocation_active_v92 ON finance_cost_allocation_batch_v92(tenant_id,source_id) WHERE state IN ('PENDING_REVIEW','APPROVED_UNVERIFIED')
V92: CREATE INDEX finance_cost_allocation_recent_v92 ON finance_cost_allocation_batch_v92(tenant_id,source_id,proposed_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V92: CREATE TRIGGER finance_cost_allocation_batch_guard_v92 BEFORE INSERT OR UPDATE ON finance_cost_allocation_batch_v92 FOR EACH ROW EXECUTE FUNCTION finance_cost_allocation_batch_guard_v92()
V95: CREATE TRIGGER finance_cost_allocation_shared_line_guard_trigger_v95 BEFORE UPDATE ON finance_cost_allocation_batch_v92 FOR EACH ROW EXECUTE FUNCTION finance_cost_allocation_shared_line_guard_v95()
V112: CREATE TRIGGER finance_v92_excludes_receipt_plan_v112 AFTER INSERT OR UPDATE OF state ON finance_cost_allocation_batch_v92 FOR EACH ROW EXECUTE FUNCTION finance_v92_excludes_receipt_plan_v112()
V113: finance_cost_allocation_batch_v92_epoch_insert_v113 (DO生成；statement-level transition table)
V113: finance_cost_allocation_batch_v92_epoch_update_v113 (DO生成；statement-level transition table)
V113: finance_cost_allocation_batch_v92_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `finance_cost_allocation_line_v92` · [V92](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V92__cost_allocation_conservation.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V92]
batch_id: UUID NOT NULL  [V92]
line_no: INTEGER NOT NULL CHECK(line_no BETWEEN 1 AND 100)  [V92]
sku_id: UUID  [V92]
order_id: UUID  [V92]
period_after: DATE  [V92]
period_before: DATE  [V92]
original_currency: CHAR(3) NOT NULL CHECK(original_currency ~ '^[A-Z]{3}$')  [V92]
expense_amount: NUMERIC(20,6) NOT NULL CHECK(expense_amount>0 AND expense_amount<=99999999999999.999999)  [V92]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,batch_id,line_no)
UNIQUE NULLS NOT DISTINCT (tenant_id,batch_id,sku_id,order_id, period_after,period_before)
FOREIGN KEY(tenant_id,batch_id) REFERENCES finance_cost_allocation_batch_v92(tenant_id,id)
FOREIGN KEY(tenant_id,sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,order_id) REFERENCES sales_order(tenant_id,id)
CHECK( (sku_id IS NOT NULL AND order_id IS NULL AND period_after IS NULL AND period_before IS NULL) OR (order_id IS NOT NULL AND sku_id IS NULL AND period_after IS NULL AND period_before IS NULL) OR (period_after IS NOT NULL AND period_before IS NOT NULL AND sku_id IS NULL AND order_id IS NULL AND period_after<period_before AND period_before<=period_after+92) )
```

显式索引：

```text
V92: CREATE INDEX finance_cost_allocation_line_target_v92 ON finance_cost_allocation_line_v92(tenant_id,batch_id,line_no)
```

触发器定义（函数体见原迁移）：

```text
V92: CREATE TRIGGER finance_cost_allocation_lines_guard_v92 BEFORE INSERT OR UPDATE OR DELETE ON finance_cost_allocation_line_v92 FOR EACH ROW EXECUTE FUNCTION finance_cost_allocation_line_guard_v92()
```

### `finance_cost_allocation_audit_v92` · [V92](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V92__cost_allocation_conservation.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V92]
tenant_id: UUID NOT NULL  [V92]
batch_id: UUID NOT NULL  [V92]
action: VARCHAR(24) NOT NULL CHECK(action IN ( 'PROPOSED','APPROVED_UNVERIFIED','REJECTED'))  [V92]
actor_id: UUID NOT NULL  [V92]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V92]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,batch_id) REFERENCES finance_cost_allocation_batch_v92(tenant_id,id)
FOREIGN KEY(tenant_id,actor_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V92: CREATE INDEX finance_cost_allocation_audit_recent_v92 ON finance_cost_allocation_audit_v92(tenant_id,batch_id,occurred_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V92: CREATE TRIGGER finance_cost_allocation_audit_append_only_v92 BEFORE UPDATE OR DELETE ON finance_cost_allocation_audit_v92 FOR EACH ROW EXECUTE FUNCTION finance_cost_audit_append_only_v92()
```

### `finance_cost_identity_case_v93` · [V93](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V93__cost_identity_collision_cases.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V93]
tenant_id: UUID NOT NULL  [V93]
seller_marketplace_id: UUID NOT NULL  [V93]
source_id: UUID NOT NULL  [V93]
signal_code: VARCHAR(64) NOT NULL CHECK(signal_code IN ( 'OTHER_MANUAL_COST_SAME_CLAIMED_DOCUMENT', 'MANUAL_ADS_SPEND_SAME_KEY', 'OFFLINE_ADS_REPORT_SAME_REFERENCE', 'OFFLINE_ADS_REPORT_SAME_CLAIMED_DOCUMENT', 'SPAPI_FINANCES_EVENT_SAME_KEY', 'SPAPI_SETTLEMENT_REPORT_SAME_REFERENCE', 'SPAPI_SETTLEMENT_REPORT_SAME_CLAIMED_DOCUMENT', 'MANUAL_SETTLEMENT_STATEMENT_SAME_REFERENCE'))  [V93]
candidate_id: UUID NOT NULL  [V93]
evidence_origin: VARCHAR(24) NOT NULL DEFAULT 'LOCAL_IDENTITY_ONLY' CHECK(evidence_origin='LOCAL_IDENTITY_ONLY')  [V93]
state: VARCHAR(36) NOT NULL DEFAULT 'OPEN' CHECK(state IN ('OPEN','ESCALATED_NEEDS_PROOF', 'POTENTIAL_DUPLICATE','NOT_SAME_CHARGE_UNVERIFIED'))  [V93]
opened_by: UUID NOT NULL  [V93]
opened_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V93]
reviewed_by: UUID  [V93]
reviewed_at: TIMESTAMPTZ  [V93]
review_note: VARCHAR(500)  [V93]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,source_id,signal_code,candidate_id)
FOREIGN KEY(tenant_id,source_id) REFERENCES finance_cost_source_v91(tenant_id,id)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,opened_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK( (state='OPEN' AND reviewed_by IS NULL AND reviewed_at IS NULL AND review_note IS NULL) OR (state<>'OPEN' AND reviewed_by IS NOT NULL AND reviewed_by<>opened_by AND reviewed_at IS NOT NULL AND review_note IS NOT NULL AND length(btrim(review_note)) BETWEEN 10 AND 500 AND position(chr(10) IN review_note)=0 AND position(chr(13) IN review_note)=0) )
```

显式索引：

```text
V93: CREATE INDEX finance_cost_identity_case_recent_v93 ON finance_cost_identity_case_v93 (tenant_id,source_id,opened_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V93: CREATE TRIGGER finance_cost_identity_case_guard_trigger_v93 BEFORE INSERT OR UPDATE OR DELETE ON finance_cost_identity_case_v93 FOR EACH ROW EXECUTE FUNCTION finance_cost_identity_case_guard_v93()
```

### `finance_cost_identity_case_audit_v93` · [V93](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V93__cost_identity_collision_cases.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V93]
tenant_id: UUID NOT NULL  [V93]
case_id: UUID NOT NULL  [V93]
action: VARCHAR(36) NOT NULL CHECK(action IN ('OPEN','ESCALATED_NEEDS_PROOF', 'POTENTIAL_DUPLICATE','NOT_SAME_CHARGE_UNVERIFIED'))  [V93]
actor_id: UUID NOT NULL  [V93]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V93]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,case_id) REFERENCES finance_cost_identity_case_v93(tenant_id,id)
FOREIGN KEY(tenant_id,actor_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V93: CREATE INDEX finance_cost_identity_case_audit_recent_v93 ON finance_cost_identity_case_audit_v93 (tenant_id,case_id,occurred_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V93: CREATE TRIGGER finance_cost_identity_case_audit_append_only_v93 BEFORE UPDATE OR DELETE ON finance_cost_identity_case_audit_v93 FOR EACH ROW EXECUTE FUNCTION finance_cost_audit_append_only_v92()
```

### `finance_cost_settlement_line_link_v94` · [V94](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V94__cost_settlement_line_evidence_links.sql)

字段（18，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V94]
tenant_id: UUID NOT NULL  [V94]
seller_marketplace_id: UUID NOT NULL  [V94]
source_id: UUID NOT NULL  [V94]
report_id: UUID NOT NULL  [V94]
line_number: INTEGER NOT NULL CHECK(line_number BETWEEN 1 AND 10000)  [V94]
source_amount: NUMERIC(20,6) NOT NULL CHECK(source_amount>0)  [V94]
source_currency: CHAR(3) NOT NULL  [V94]
line_signed_amount: NUMERIC(20,6) NOT NULL  [V94]
line_currency: CHAR(3) NOT NULL  [V94]
similarity: VARCHAR(40) NOT NULL CHECK(similarity IN ( 'CURRENCY_MISMATCH','CREDIT_OR_ZERO_NOT_DEBIT', 'SIMILAR_REFERENCE_AND_AMOUNT','SIMILAR_REFERENCE_ONLY', 'AMOUNT_ONLY_NO_IDENTITY','UNRELATED_LINE_NO_EVIDENCE'))  [V94]
evidence_origin: VARCHAR(32) NOT NULL DEFAULT 'LOCAL_LINE_ASSOCIATION' CHECK(evidence_origin='LOCAL_LINE_ASSOCIATION')  [V94]
state: VARCHAR(40) NOT NULL DEFAULT 'OPEN' CHECK(state IN ( 'OPEN','ESCALATED_NEEDS_PROOF','POTENTIAL_DUPLICATE_UNVERIFIED', 'NOT_SAME_CHARGE_UNVERIFIED'))  [V94]
recorded_by: UUID NOT NULL  [V94]
recorded_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V94]
reviewed_by: UUID  [V94]
reviewed_at: TIMESTAMPTZ  [V94]
review_reason: VARCHAR(500)  [V94]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,source_id,report_id,line_number)
FOREIGN KEY(tenant_id,seller_marketplace_id,source_id) REFERENCES finance_cost_source_v91(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,seller_marketplace_id,report_id) REFERENCES spapi_settlement_report(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,report_id,line_number) REFERENCES spapi_settlement_report_line(tenant_id,report_id,line_number)
FOREIGN KEY(tenant_id,recorded_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK ( (state='OPEN' AND reviewed_by IS NULL AND reviewed_at IS NULL AND review_reason IS NULL) OR (state<>'OPEN' AND reviewed_by IS NOT NULL AND reviewed_by<>recorded_by AND reviewed_at IS NOT NULL AND review_reason IS NOT NULL AND length(btrim(review_reason)) BETWEEN 10 AND 500 AND position(chr(10) IN review_reason)=0 AND position(chr(13) IN review_reason)=0) )
```

显式索引：

```text
V94: CREATE INDEX finance_cost_settlement_links_recent_v94 ON finance_cost_settlement_line_link_v94 (tenant_id,seller_marketplace_id,source_id,recorded_at DESC,id DESC)
V95: CREATE INDEX finance_cost_settlement_line_reverse_v95 ON finance_cost_settlement_line_link_v94 (tenant_id,seller_marketplace_id,report_id,line_number,source_id)
```

触发器定义（函数体见原迁移）：

```text
V94: CREATE TRIGGER finance_cost_settlement_line_link_guard_trigger_v94 BEFORE INSERT OR UPDATE OR DELETE ON finance_cost_settlement_line_link_v94 FOR EACH ROW EXECUTE FUNCTION finance_cost_settlement_line_link_guard_v94()
V113: finance_cost_settlement_line_link_v94_epoch_insert_v113 (DO生成；statement-level transition table)
V113: finance_cost_settlement_line_link_v94_epoch_update_v113 (DO生成；statement-level transition table)
V113: finance_cost_settlement_line_link_v94_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `finance_cost_settlement_line_audit_v94` · [V94](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V94__cost_settlement_line_evidence_links.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V94]
tenant_id: UUID NOT NULL  [V94]
link_id: UUID NOT NULL  [V94]
action: VARCHAR(40) NOT NULL CHECK(action IN ( 'OPEN','ESCALATED_NEEDS_PROOF','POTENTIAL_DUPLICATE_UNVERIFIED', 'NOT_SAME_CHARGE_UNVERIFIED'))  [V94]
actor_id: UUID NOT NULL  [V94]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V94]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,link_id) REFERENCES finance_cost_settlement_line_link_v94(tenant_id,id)
FOREIGN KEY(tenant_id,actor_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V94: CREATE INDEX finance_cost_settlement_line_audit_recent_v94 ON finance_cost_settlement_line_audit_v94 (tenant_id,link_id,occurred_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V94: CREATE TRIGGER finance_cost_settlement_line_audit_append_only_v94 BEFORE UPDATE OR DELETE ON finance_cost_settlement_line_audit_v94 FOR EACH ROW EXECUTE FUNCTION finance_cost_audit_append_only_v92()
```

### `finance_return_receipt_claim_v96` · [V96](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V96__manual_return_receipt_claims.sql)

字段（21，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V96]
tenant_id: UUID NOT NULL  [V96]
seller_marketplace_id: UUID NOT NULL  [V96]
event_id: UUID NOT NULL  [V96]
sales_order_id: UUID NOT NULL  [V96]
external_item_id: VARCHAR(160) NOT NULL  [V96]
source_review_revision: INTEGER NOT NULL CHECK(source_review_revision>0)  [V96]
source_fingerprint: CHAR(64) NOT NULL CHECK(source_fingerprint ~ '^[0-9a-f]{64}$')  [V96]
claimed_quantity: INTEGER NOT NULL CHECK(claimed_quantity BETWEEN 1 AND 1000000)  [V96]
condition_code: VARCHAR(24) NOT NULL CHECK(condition_code IN ('SELLABLE_CLAIMED','UNSELLABLE_CLAIMED','UNKNOWN'))  [V96]
local_warehouse_id: UUID  [V96]
evidence_reference: VARCHAR(160) NOT NULL CHECK( evidence_reference ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V96]
evidence_origin: VARCHAR(24) NOT NULL DEFAULT 'MANUAL_UNVERIFIED' CHECK(evidence_origin='MANUAL_UNVERIFIED')  [V96]
state: VARCHAR(24) NOT NULL DEFAULT 'PENDING' CHECK(state IN ('PENDING','REVIEWED_MANUAL','REJECTED'))  [V96]
requested_by: UUID NOT NULL  [V96]
requested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V96]
decided_by: UUID  [V96]
decided_at: TIMESTAMPTZ  [V96]
decision_reason: VARCHAR(500)  [V96]
inventory_receipt_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(inventory_receipt_verified=FALSE)  [V96]
cogs_reversal_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(cogs_reversal_posted=FALSE)  [V96]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,seller_marketplace_id,event_id) REFERENCES finance_source_event(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,seller_marketplace_id,sales_order_id) REFERENCES sales_order(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,event_id,sales_order_id,external_item_id) REFERENCES finance_refund_item_review(tenant_id,event_id,sales_order_id,external_item_id)
FOREIGN KEY(tenant_id,local_warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,decided_by) REFERENCES membership(tenant_id,user_id)
CHECK(requested_by IS DISTINCT FROM decided_by)
CHECK((state='PENDING')=(decided_by IS NULL AND decided_at IS NULL AND decision_reason IS NULL))
CHECK((state<>'PENDING')=(decision_reason IS NOT NULL))
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V96: ADD CONSTRAINT finance_return_receipt_claim_tenant_id UNIQUE(tenant_id,id)
V97: ADD CONSTRAINT finance_return_receipt_claim_scoped_v97 UNIQUE (tenant_id,id,event_id,sales_order_id,external_item_id)
```

显式索引：

```text
V96: CREATE UNIQUE INDEX finance_return_receipt_claim_active_v96 ON finance_return_receipt_claim_v96(tenant_id,event_id,external_item_id) WHERE state IN ('PENDING','REVIEWED_MANUAL')
V96: CREATE INDEX finance_return_receipt_claim_event_v96 ON finance_return_receipt_claim_v96(tenant_id,seller_marketplace_id,event_id,requested_at DESC,id)
```

触发器定义（函数体见原迁移）：

```text
V96: CREATE TRIGGER finance_return_receipt_claim_guard_v96 BEFORE UPDATE OR DELETE ON finance_return_receipt_claim_v96 FOR EACH ROW EXECUTE FUNCTION finance_return_receipt_claim_guard_v96()
```

### `finance_return_receipt_audit_v96` · [V96](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V96__manual_return_receipt_claims.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V96]
tenant_id: UUID NOT NULL  [V96]
claim_id: UUID NOT NULL  [V96]
actor_user_id: UUID NOT NULL  [V96]
action: VARCHAR(24) NOT NULL CHECK(action IN ('REQUESTED','REVIEWED_MANUAL','REJECTED'))  [V96]
note: VARCHAR(500) NOT NULL CHECK(length(btrim(note)) BETWEEN 10 AND 500)  [V96]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V96]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,claim_id) REFERENCES finance_return_receipt_claim_v96(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V96: CREATE INDEX finance_return_receipt_audit_recent_v96 ON finance_return_receipt_audit_v96(tenant_id,claim_id,occurred_at DESC,id)
```

触发器定义（函数体见原迁移）：

```text
V96: CREATE TRIGGER finance_return_receipt_audit_append_only_v96 BEFORE UPDATE OR DELETE ON finance_return_receipt_audit_v96 FOR EACH ROW EXECUTE FUNCTION finance_return_receipt_audit_append_only_v96()
```

### `finance_customer_return_intake_v97` · [V97](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V97__customer_return_local_intake.sql)

字段（22，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V97]
tenant_id: UUID NOT NULL  [V97]
seller_marketplace_id: UUID NOT NULL  [V97]
event_id: UUID NOT NULL  [V97]
sales_order_id: UUID NOT NULL  [V97]
external_item_id: VARCHAR(160) NOT NULL  [V97]
claim_id: UUID NOT NULL  [V97]
warehouse_id: UUID NOT NULL  [V97]
receipt_reference: VARCHAR(160) NOT NULL CHECK (receipt_reference ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V97]
received_quantity: INTEGER NOT NULL CHECK(received_quantity BETWEEN 1 AND 1000000)  [V97]
condition_code: VARCHAR(24) NOT NULL CHECK(condition_code IN ('SELLABLE_CLAIMED','UNSELLABLE_CLAIMED','UNKNOWN'))  [V97]
source_fingerprint: CHAR(64) NOT NULL CHECK(source_fingerprint ~ '^[0-9a-f]{64}$')  [V97]
state: VARCHAR(24) NOT NULL DEFAULT 'PENDING' CHECK(state IN ('PENDING','ATTESTED_LOCAL','REJECTED'))  [V97]
origin: VARCHAR(32) NOT NULL DEFAULT 'LOCAL_TWO_PERSON_UNVERIFIED' CHECK(origin='LOCAL_TWO_PERSON_UNVERIFIED')  [V97]
requested_by: UUID NOT NULL  [V97]
requested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V97]
decided_by: UUID  [V97]
decided_at: TIMESTAMPTZ  [V97]
decision_reason: VARCHAR(500)  [V97]
external_wms_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(external_wms_verified=FALSE)  [V97]
inventory_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(inventory_posted=FALSE)  [V97]
cogs_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(cogs_posted=FALSE)  [V97]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,warehouse_id,receipt_reference)
FOREIGN KEY(tenant_id,seller_marketplace_id,event_id) REFERENCES finance_source_event(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,seller_marketplace_id,sales_order_id) REFERENCES sales_order(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,event_id,sales_order_id,external_item_id) REFERENCES finance_refund_item_review(tenant_id,event_id,sales_order_id,external_item_id)
FOREIGN KEY(tenant_id,claim_id,event_id,sales_order_id,external_item_id) REFERENCES finance_return_receipt_claim_v96 (tenant_id,id,event_id,sales_order_id,external_item_id)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,decided_by) REFERENCES membership(tenant_id,user_id)
CHECK(requested_by IS DISTINCT FROM decided_by)
CHECK((state='PENDING' AND decided_by IS NULL AND decided_at IS NULL AND decision_reason IS NULL) OR (state<>'PENDING' AND decided_by IS NOT NULL AND decided_at IS NOT NULL AND decision_reason IS NOT NULL))
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V98: ADD CONSTRAINT finance_customer_return_intake_wh_v98 UNIQUE(tenant_id,id,warehouse_id)
V99: ADD CONSTRAINT finance_customer_return_intake_event_scoped_v99 UNIQUE(tenant_id,id,seller_marketplace_id,event_id,warehouse_id)
```

显式索引：

```text
V97: CREATE INDEX finance_customer_return_intake_event_v97 ON finance_customer_return_intake_v97 (tenant_id,seller_marketplace_id,event_id,requested_at DESC,id DESC)
V97: CREATE INDEX finance_customer_return_intake_claim_v97 ON finance_customer_return_intake_v97(tenant_id,claim_id,state)
```

触发器定义（函数体见原迁移）：

```text
V97: CREATE TRIGGER finance_customer_return_intake_guard_v97 BEFORE UPDATE OR DELETE ON finance_customer_return_intake_v97 FOR EACH ROW EXECUTE FUNCTION finance_customer_return_intake_guard_v97()
```

### `finance_customer_return_intake_audit_v97` · [V97](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V97__customer_return_local_intake.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V97]
tenant_id: UUID NOT NULL  [V97]
intake_id: UUID NOT NULL  [V97]
actor_user_id: UUID NOT NULL  [V97]
action: VARCHAR(24) NOT NULL CHECK(action IN ('REQUESTED','ATTESTED_LOCAL','REJECTED'))  [V97]
note: VARCHAR(500) NOT NULL CHECK(length(btrim(note)) BETWEEN 10 AND 500)  [V97]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V97]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,intake_id) REFERENCES finance_customer_return_intake_v97(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V97: CREATE INDEX finance_customer_return_intake_audit_v97_recent ON finance_customer_return_intake_audit_v97 (tenant_id,intake_id,occurred_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V97: CREATE TRIGGER finance_customer_return_intake_audit_guard_v97 BEFORE UPDATE OR DELETE ON finance_customer_return_intake_audit_v97 FOR EACH ROW EXECUTE FUNCTION finance_customer_return_intake_audit_guard_v97()
```

### `finance_wms_signing_source_v98` · [V98](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V98__wms_signed_return_provenance.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V98]
tenant_id: UUID NOT NULL  [V98]
warehouse_id: UUID NOT NULL  [V98]
source_code: VARCHAR(80) NOT NULL CHECK(source_code ~ '^[A-Z0-9][A-Z0-9_-]{7,79}$')  [V98]
ed25519_spki_base64: VARCHAR(120) NOT NULL CHECK(ed25519_spki_base64 ~ '^[A-Za-z0-9+/]{58,116}={0,2}$')  [V98]
state: VARCHAR(16) NOT NULL DEFAULT 'PENDING' CHECK(state IN ('PENDING','APPROVED','REVOKED'))  [V98]
identity_origin: VARCHAR(24) NOT NULL DEFAULT 'TENANT_REGISTERED' CHECK(identity_origin='TENANT_REGISTERED')  [V98]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(operator_identity_verified=FALSE)  [V98]
requested_by: UUID NOT NULL  [V98]
requested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V98]
decided_by: UUID  [V98]
decided_at: TIMESTAMPTZ  [V98]
decision_reason: VARCHAR(500)  [V98]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,warehouse_id,source_code)
UNIQUE(tenant_id,id,warehouse_id)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,decided_by) REFERENCES membership(tenant_id,user_id)
CHECK(requested_by IS DISTINCT FROM decided_by)
CHECK((state='PENDING' AND decided_by IS NULL AND decided_at IS NULL AND decision_reason IS NULL) OR (state<>'PENDING' AND decided_by IS NOT NULL AND decided_at IS NOT NULL AND decision_reason IS NOT NULL))
```

显式索引：

```text
V98: CREATE INDEX finance_wms_signing_source_recent_v98 ON finance_wms_signing_source_v98(tenant_id,warehouse_id,requested_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V98: CREATE TRIGGER finance_wms_source_guard_v98 BEFORE UPDATE OR DELETE ON finance_wms_signing_source_v98 FOR EACH ROW EXECUTE FUNCTION finance_wms_source_guard_v98()
```

### `finance_wms_signed_return_v98` · [V98](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V98__wms_signed_return_provenance.sql)

字段（19，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V98]
tenant_id: UUID NOT NULL  [V98]
warehouse_id: UUID NOT NULL  [V98]
source_id: UUID NOT NULL  [V98]
intake_id: UUID NOT NULL  [V98]
external_receipt_id: VARCHAR(160) NOT NULL CHECK(external_receipt_id ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V98]
observed_at: TIMESTAMPTZ NOT NULL  [V98]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V98]
condition_code: VARCHAR(24) NOT NULL CHECK(condition_code IN ('SELLABLE_CLAIMED','UNSELLABLE_CLAIMED','UNKNOWN'))  [V98]
signature_base64: VARCHAR(120) NOT NULL  [V98]
canonical_sha256: CHAR(64) NOT NULL CHECK(canonical_sha256 ~ '^[a-f0-9]{64}$')  [V98]
state: VARCHAR(28) NOT NULL DEFAULT 'SIGNATURE_VALID_UNTRUSTED' CHECK(state='SIGNATURE_VALID_UNTRUSTED')  [V98]
signature_valid: BOOLEAN NOT NULL DEFAULT TRUE CHECK(signature_valid=TRUE)  [V98]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(operator_identity_verified=FALSE)  [V98]
physical_receipt_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(physical_receipt_verified=FALSE)  [V98]
inventory_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(inventory_posted=FALSE)  [V98]
cogs_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(cogs_posted=FALSE)  [V98]
recorded_by: UUID NOT NULL  [V98]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V98]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,source_id,external_receipt_id)
UNIQUE(tenant_id,intake_id)
FOREIGN KEY(tenant_id,source_id,warehouse_id) REFERENCES finance_wms_signing_source_v98(tenant_id,id,warehouse_id)
FOREIGN KEY(tenant_id,intake_id,warehouse_id) REFERENCES finance_customer_return_intake_v97(tenant_id,id,warehouse_id)
FOREIGN KEY(tenant_id,recorded_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V98: CREATE INDEX finance_wms_signed_return_recent_v98 ON finance_wms_signed_return_v98(tenant_id,warehouse_id,created_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V98: CREATE TRIGGER finance_wms_signed_return_guard_v98 BEFORE UPDATE OR DELETE ON finance_wms_signed_return_v98 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
V99: CREATE TRIGGER finance_wms_v173_global_id_v99 AFTER INSERT ON finance_wms_signed_return_v98 FOR EACH ROW EXECUTE FUNCTION finance_wms_receipt_register_v99()
```

### `finance_wms_source_audit_v98` · [V98](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V98__wms_signed_return_provenance.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V98]
tenant_id: UUID NOT NULL  [V98]
source_id: UUID NOT NULL  [V98]
actor_user_id: UUID NOT NULL  [V98]
action: VARCHAR(16) NOT NULL CHECK(action IN ('REGISTERED','APPROVED','REVOKED'))  [V98]
note: VARCHAR(500) NOT NULL CHECK(length(btrim(note)) BETWEEN 10 AND 500)  [V98]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V98]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,source_id) REFERENCES finance_wms_signing_source_v98(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V98: CREATE INDEX finance_wms_source_audit_recent_v98 ON finance_wms_source_audit_v98(tenant_id,source_id,occurred_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V98: CREATE TRIGGER finance_wms_source_audit_guard_v98 BEFORE UPDATE OR DELETE ON finance_wms_source_audit_v98 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_wms_receipt_identity_v99` · [V99](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V99__signed_wms_return_discrepancy.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V99]
warehouse_id: UUID NOT NULL  [V99]
external_receipt_id: VARCHAR(160) NOT NULL CHECK (external_receipt_id ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V99]
source_id: UUID NOT NULL  [V99]
intake_id: UUID NOT NULL  [V99]
evidence_kind: VARCHAR(8) NOT NULL CHECK (evidence_kind IN ('V173','V174'))  [V99]
evidence_id: UUID NOT NULL  [V99]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id,warehouse_id,external_receipt_id)
UNIQUE (tenant_id,intake_id)
UNIQUE (tenant_id,evidence_kind,evidence_id)
FOREIGN KEY (tenant_id,source_id,warehouse_id) REFERENCES finance_wms_signing_source_v98(tenant_id,id,warehouse_id)
FOREIGN KEY (tenant_id,intake_id,warehouse_id) REFERENCES finance_customer_return_intake_v97(tenant_id,id,warehouse_id)
```

触发器定义（函数体见原迁移）：

```text
V99: CREATE TRIGGER finance_wms_receipt_identity_guard_v99 BEFORE UPDATE OR DELETE ON finance_wms_receipt_identity_v99 FOR EACH ROW EXECUTE FUNCTION finance_wms_observation_immutable_v99()
```

### `finance_wms_return_observation_v99` · [V99](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V99__signed_wms_return_discrepancy.sql)

字段（24，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V99]
tenant_id: UUID NOT NULL  [V99]
seller_marketplace_id: UUID NOT NULL  [V99]
event_id: UUID NOT NULL  [V99]
warehouse_id: UUID NOT NULL  [V99]
source_id: UUID NOT NULL  [V99]
intake_id: UUID NOT NULL  [V99]
external_receipt_id: VARCHAR(160) NOT NULL CHECK(external_receipt_id ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V99]
observed_at: TIMESTAMPTZ NOT NULL  [V99]
external_quantity: INTEGER NOT NULL CHECK(external_quantity BETWEEN 1 AND 1000000)  [V99]
external_condition: VARCHAR(24) NOT NULL CHECK(external_condition IN ('SELLABLE_CLAIMED','UNSELLABLE_CLAIMED','UNKNOWN'))  [V99]
local_quantity: INTEGER NOT NULL CHECK(local_quantity BETWEEN 1 AND 1000000)  [V99]
local_condition: VARCHAR(24) NOT NULL CHECK(local_condition IN ('SELLABLE_CLAIMED','UNSELLABLE_CLAIMED','UNKNOWN'))  [V99]
reconciliation: VARCHAR(32) NOT NULL CHECK(reconciliation IN ('MATCHED_UNVERIFIED','QUANTITY_MISMATCH', 'CONDITION_MISMATCH','BOTH_MISMATCH'))  [V99]
signature_base64: VARCHAR(120) NOT NULL CHECK(signature_base64 ~ '^[A-Za-z0-9+/]{85,88}={0,2}$')  [V99]
canonical_sha256: CHAR(64) NOT NULL CHECK(canonical_sha256 ~ '^[a-f0-9]{64}$')  [V99]
identity_origin: VARCHAR(24) NOT NULL DEFAULT 'TENANT_REGISTERED' CHECK(identity_origin='TENANT_REGISTERED')  [V99]
signature_valid: BOOLEAN NOT NULL DEFAULT TRUE CHECK(signature_valid=TRUE)  [V99]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(operator_identity_verified=FALSE)  [V99]
physical_receipt_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(physical_receipt_verified=FALSE)  [V99]
inventory_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(inventory_posted=FALSE)  [V99]
cogs_reversed: BOOLEAN NOT NULL DEFAULT FALSE CHECK(cogs_reversed=FALSE)  [V99]
recorded_by: UUID NOT NULL  [V99]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V99]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id,id)
FOREIGN KEY (tenant_id,source_id,warehouse_id) REFERENCES finance_wms_signing_source_v98(tenant_id,id,warehouse_id)
FOREIGN KEY (tenant_id,intake_id,warehouse_id) REFERENCES finance_customer_return_intake_v97(tenant_id,id,warehouse_id)
FOREIGN KEY (tenant_id,intake_id,seller_marketplace_id,event_id,warehouse_id) REFERENCES finance_customer_return_intake_v97 (tenant_id,id,seller_marketplace_id,event_id,warehouse_id)
FOREIGN KEY (tenant_id,seller_marketplace_id,event_id) REFERENCES finance_source_event(tenant_id,seller_marketplace_id,id)
FOREIGN KEY (tenant_id,recorded_by) REFERENCES membership(tenant_id,user_id)
CHECK((reconciliation='MATCHED_UNVERIFIED' AND external_quantity=local_quantity AND external_condition=local_condition) OR (reconciliation='QUANTITY_MISMATCH' AND external_quantity<>local_quantity AND external_condition=local_condition) OR (reconciliation='CONDITION_MISMATCH' AND external_quantity=local_quantity AND external_condition<>local_condition) OR (reconciliation='BOTH_MISMATCH' AND external_quantity<>local_quantity AND external_condition<>local_condition))
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V100: ADD CONSTRAINT finance_wms_observation_qc_scope_v100 UNIQUE (tenant_id,id,seller_marketplace_id,event_id,intake_id,warehouse_id)
```

显式索引：

```text
V99: CREATE INDEX finance_wms_return_observation_event_v99 ON finance_wms_return_observation_v99 (tenant_id,seller_marketplace_id,event_id,created_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V99: CREATE TRIGGER finance_wms_v174_global_id_v99 AFTER INSERT ON finance_wms_return_observation_v99 FOR EACH ROW EXECUTE FUNCTION finance_wms_receipt_register_v99()
V99: CREATE TRIGGER finance_wms_observation_guard_v99 BEFORE UPDATE OR DELETE ON finance_wms_return_observation_v99 FOR EACH ROW EXECUTE FUNCTION finance_wms_observation_immutable_v99()
```

### `finance_wms_qc_case_v100` · [V100](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V100__wms_return_qc_review.sql)

字段（18，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V100]
tenant_id: UUID NOT NULL  [V100]
seller_marketplace_id: UUID NOT NULL  [V100]
event_id: UUID NOT NULL  [V100]
intake_id: UUID NOT NULL  [V100]
warehouse_id: UUID NOT NULL  [V100]
observation_id: UUID NOT NULL  [V100]
qc_quantity: INTEGER NOT NULL CHECK(qc_quantity BETWEEN 1 AND 1000000)  [V100]
qc_condition: VARCHAR(24) NOT NULL CHECK(qc_condition IN ('SELLABLE_CLAIMED','UNSELLABLE_CLAIMED','UNKNOWN'))  [V100]
evidence_reference: VARCHAR(160) NOT NULL CHECK(evidence_reference ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V100]
explanation: VARCHAR(500) NOT NULL CHECK(length(btrim(explanation)) BETWEEN 10 AND 500)  [V100]
requested_by: UUID NOT NULL  [V100]
requested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V100]
identity_origin: VARCHAR(24) NOT NULL DEFAULT 'MANUAL_UNVERIFIED' CHECK(identity_origin='MANUAL_UNVERIFIED')  [V100]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(operator_identity_verified=FALSE)  [V100]
physical_receipt_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(physical_receipt_verified=FALSE)  [V100]
inventory_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(inventory_posted=FALSE)  [V100]
cogs_reversed: BOOLEAN NOT NULL DEFAULT FALSE CHECK(cogs_reversed=FALSE)  [V100]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,observation_id)
FOREIGN KEY(tenant_id,observation_id,seller_marketplace_id,event_id,intake_id,warehouse_id) REFERENCES finance_wms_return_observation_v99 (tenant_id,id,seller_marketplace_id,event_id,intake_id,warehouse_id)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V100: CREATE INDEX finance_wms_qc_case_recent_v100 ON finance_wms_qc_case_v100(tenant_id,seller_marketplace_id,event_id,requested_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V100: CREATE TRIGGER finance_wms_qc_case_actor_v100 BEFORE INSERT ON finance_wms_qc_case_v100 FOR EACH ROW EXECUTE FUNCTION finance_wms_qc_actor_guard_v100()
V100: CREATE TRIGGER finance_wms_qc_case_immutable_v100 BEFORE UPDATE OR DELETE ON finance_wms_qc_case_v100 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_wms_qc_decision_v100` · [V100](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V100__wms_return_qc_review.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V100]
tenant_id: UUID NOT NULL  [V100]
case_id: UUID NOT NULL  [V100]
decision: VARCHAR(24) NOT NULL CHECK(decision IN ('ACKNOWLEDGED','REJECTED'))  [V100]
reason: VARCHAR(500) NOT NULL CHECK(length(btrim(reason)) BETWEEN 10 AND 500)  [V100]
decided_by: UUID NOT NULL  [V100]
decided_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V100]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,case_id)
FOREIGN KEY(tenant_id,case_id) REFERENCES finance_wms_qc_case_v100(tenant_id,id)
FOREIGN KEY(tenant_id,decided_by) REFERENCES membership(tenant_id,user_id)
```

触发器定义（函数体见原迁移）：

```text
V100: CREATE TRIGGER finance_wms_qc_decision_actor_v100 BEFORE INSERT ON finance_wms_qc_decision_v100 FOR EACH ROW EXECUTE FUNCTION finance_wms_qc_actor_guard_v100()
V100: CREATE TRIGGER finance_wms_qc_decision_immutable_v100 BEFORE UPDATE OR DELETE ON finance_wms_qc_decision_v100 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_wms_key_challenge_v101` · [V101](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V101__wms_key_possession_challenge.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V101]
tenant_id: UUID NOT NULL  [V101]
source_id: UUID NOT NULL  [V101]
warehouse_id: UUID NOT NULL  [V101]
nonce_hex: CHAR(64) NOT NULL CHECK(nonce_hex ~ '^[0-9a-f]{64}$')  [V101]
canonical_sha256: CHAR(64) NOT NULL CHECK(canonical_sha256 ~ '^[0-9a-f]{64}$')  [V101]
issued_by: UUID NOT NULL  [V101]
issued_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V101]
expires_at: TIMESTAMPTZ NOT NULL  [V101]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(operator_identity_verified=FALSE)  [V101]
physical_receipt_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(physical_receipt_verified=FALSE)  [V101]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,id,source_id,warehouse_id)
UNIQUE(tenant_id,nonce_hex)
FOREIGN KEY(tenant_id,source_id,warehouse_id) REFERENCES finance_wms_signing_source_v98(tenant_id,id,warehouse_id)
FOREIGN KEY(tenant_id,issued_by) REFERENCES membership(tenant_id,user_id)
CHECK(expires_at>issued_at AND expires_at<=issued_at+INTERVAL '15 minutes')
```

显式索引：

```text
V101: CREATE INDEX finance_wms_key_challenge_recent_v101 ON finance_wms_key_challenge_v101(tenant_id,source_id,issued_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V101: CREATE TRIGGER finance_wms_key_challenge_immutable_v101 BEFORE UPDATE OR DELETE ON finance_wms_key_challenge_v101 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_wms_key_proof_v101` · [V101](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V101__wms_key_possession_challenge.sql)

字段（14，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V101]
tenant_id: UUID NOT NULL  [V101]
challenge_id: UUID NOT NULL  [V101]
source_id: UUID NOT NULL  [V101]
warehouse_id: UUID NOT NULL  [V101]
signature_base64: VARCHAR(120) NOT NULL CHECK(signature_base64 ~ '^[A-Za-z0-9+/]{84,88}={0,2}$')  [V101]
canonical_sha256: CHAR(64) NOT NULL CHECK(canonical_sha256 ~ '^[0-9a-f]{64}$')  [V101]
result: VARCHAR(32) NOT NULL DEFAULT 'KEY_POSSESSION_ONLY' CHECK(result='KEY_POSSESSION_ONLY')  [V101]
verified_by: UUID NOT NULL  [V101]
verified_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V101]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(operator_identity_verified=FALSE)  [V101]
physical_receipt_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(physical_receipt_verified=FALSE)  [V101]
inventory_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(inventory_posted=FALSE)  [V101]
cogs_reversed: BOOLEAN NOT NULL DEFAULT FALSE CHECK(cogs_reversed=FALSE)  [V101]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,challenge_id)
FOREIGN KEY(tenant_id,challenge_id,source_id,warehouse_id) REFERENCES finance_wms_key_challenge_v101(tenant_id,id,source_id,warehouse_id)
FOREIGN KEY(tenant_id,verified_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V101: CREATE INDEX finance_wms_key_proof_source_v101 ON finance_wms_key_proof_v101(tenant_id,source_id,verified_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V101: CREATE TRIGGER finance_wms_key_proof_actor_v101 BEFORE INSERT ON finance_wms_key_proof_v101 FOR EACH ROW EXECUTE FUNCTION finance_wms_key_proof_actor_v101()
V101: CREATE TRIGGER finance_wms_key_proof_immutable_v101 BEFORE UPDATE OR DELETE ON finance_wms_key_proof_v101 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_cost_settlement_line_identity_v102` · [V102](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V102__settlement_line_composite_identity.sql)

字段（17，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V102]
seller_marketplace_id: UUID NOT NULL  [V102]
link_id: UUID NOT NULL  [V102]
source_id: UUID NOT NULL  [V102]
report_id: UUID NOT NULL  [V102]
line_number: INTEGER NOT NULL CHECK(line_number BETWEEN 1 AND 10000)  [V102]
amazon_report_id: VARCHAR(160) NOT NULL  [V102]
report_document_id: VARCHAR(256) NOT NULL  [V102]
report_sha256: CHAR(64) NOT NULL CHECK(report_sha256 ~ '^[0-9a-f]{64}$')  [V102]
transaction_type: VARCHAR(100)  [V102]
amount_type: VARCHAR(100)  [V102]
amount_description: VARCHAR(160)  [V102]
external_order_id: VARCHAR(160)  [V102]
signed_amount: NUMERIC(20,6) NOT NULL  [V102]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V102]
recorded_by: UUID NOT NULL  [V102]
captured_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V102]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id,link_id)
FOREIGN KEY (tenant_id,link_id) REFERENCES finance_cost_settlement_line_link_v94(tenant_id,id)
FOREIGN KEY (tenant_id,seller_marketplace_id,source_id) REFERENCES finance_cost_source_v91(tenant_id,seller_marketplace_id,id)
FOREIGN KEY (tenant_id,seller_marketplace_id,report_id) REFERENCES spapi_settlement_report(tenant_id,seller_marketplace_id,id)
FOREIGN KEY (tenant_id,report_id,line_number) REFERENCES spapi_settlement_report_line(tenant_id,report_id,line_number)
FOREIGN KEY (tenant_id,recorded_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V102: CREATE INDEX finance_cost_settlement_identity_report_v102 ON finance_cost_settlement_line_identity_v102 (tenant_id,seller_marketplace_id,report_id,line_number)
```

触发器定义（函数体见原迁移）：

```text
V102: CREATE TRIGGER finance_cost_settlement_identity_guard_trigger_v102 BEFORE INSERT OR UPDATE OR DELETE ON finance_cost_settlement_line_identity_v102 FOR EACH ROW EXECUTE FUNCTION finance_cost_settlement_identity_guard_v102()
```

### `finance_sale_lot_claim_v106` · [V106](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V106__sale_lot_assignment_claim_integrity.sql)

字段（33，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V106]
tenant_id: UUID NOT NULL  [V106]
marketplace_id: UUID NOT NULL  [V106]
sales_order_id: UUID NOT NULL  [V106]
order_item_id: UUID NOT NULL  [V106]
pick_line_id: UUID NOT NULL  [V106]
receipt_id: UUID NOT NULL  [V106]
assigned_quantity: INTEGER NOT NULL CHECK (assigned_quantity BETWEEN 1 AND 1000000)  [V106]
external_dispatch_ref: VARCHAR(160) NOT NULL CHECK (length(btrim(external_dispatch_ref)) BETWEEN 8 AND 160)  [V106]
external_payload_sha256: CHAR(64) NOT NULL CHECK (external_payload_sha256 ~ '^[0-9a-f]{64}$')  [V106]
contract_version: SMALLINT NOT NULL DEFAULT 1 CHECK (contract_version=1)  [V106]
snapshot_external_item_id: VARCHAR(160) NOT NULL  [V106]
snapshot_item_quantity: INTEGER NOT NULL CHECK (snapshot_item_quantity>0)  [V106]
snapshot_item_source_updated_at: TIMESTAMPTZ  [V106]
snapshot_order_source_updated_at: TIMESTAMPTZ  [V106]
snapshot_pick_line_quantity: INTEGER NOT NULL CHECK (snapshot_pick_line_quantity>0)  [V106]
snapshot_operation_id: UUID NOT NULL  [V106]
snapshot_lot_code: VARCHAR(80) NOT NULL  [V106]
snapshot_batch_released_at: TIMESTAMPTZ NOT NULL  [V106]
snapshot_inspection_id: UUID NOT NULL  [V106]
snapshot_accepted_quantity: INTEGER NOT NULL CHECK(snapshot_accepted_quantity>0)  [V106]
snapshot_receipt_quantity: INTEGER NOT NULL CHECK(snapshot_receipt_quantity>0)  [V106]
snapshot_purchase_line_id: UUID NOT NULL  [V106]
snapshot_product_sku_id: UUID NOT NULL  [V106]
snapshot_warehouse_id: UUID NOT NULL  [V106]
snapshot_unit_cost: NUMERIC(20,6) NOT NULL CHECK(snapshot_unit_cost>=0)  [V106]
snapshot_currency: CHAR(3) NOT NULL CHECK(snapshot_currency ~ '^[A-Z]{3}$')  [V106]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(operator_identity_verified=FALSE)  [V106]
platform_fulfillment_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(platform_fulfillment_verified=FALSE)  [V106]
actual_batch_cogs_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(actual_batch_cogs_verified=FALSE)  [V106]
cogs_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(cogs_posted=FALSE)  [V106]
recorded_by: UUID NOT NULL  [V106]
recorded_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V106]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,order_item_id,pick_line_id)
UNIQUE(tenant_id,external_dispatch_ref,pick_line_id)
FOREIGN KEY(tenant_id,marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,sales_order_id) REFERENCES sales_order(tenant_id,id)
FOREIGN KEY(tenant_id,order_item_id) REFERENCES order_item(tenant_id,id)
FOREIGN KEY(tenant_id,pick_line_id) REFERENCES erp_local_lot_pick_line(tenant_id,id)
FOREIGN KEY(tenant_id,receipt_id) REFERENCES erp_purchase_receipt(tenant_id,id)
FOREIGN KEY(tenant_id,recorded_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V106: CREATE INDEX finance_sale_lot_claim_order_v106 ON finance_sale_lot_claim_v106(tenant_id,marketplace_id,sales_order_id,id)
V106: CREATE INDEX finance_sale_lot_claim_pick_v106 ON finance_sale_lot_claim_v106(tenant_id,pick_line_id)
```

触发器定义（函数体见原迁移）：

```text
V106: CREATE TRIGGER finance_sale_lot_capture_v106 BEFORE INSERT ON finance_sale_lot_claim_v106 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_capture_v106()
V106: CREATE TRIGGER finance_sale_lot_claim_immutable_v106 BEFORE UPDATE OR DELETE ON finance_sale_lot_claim_v106 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_immutable_v106()
```

### `finance_sale_lot_retraction_v106` · [V106](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V106__sale_lot_assignment_claim_integrity.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V106]
tenant_id: UUID NOT NULL  [V106]
claim_id: UUID NOT NULL  [V106]
retracted_by: UUID NOT NULL  [V106]
reason: VARCHAR(500) NOT NULL CHECK(length(btrim(reason)) BETWEEN 10 AND 500)  [V106]
retracted_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V106]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,claim_id)
FOREIGN KEY(tenant_id,claim_id) REFERENCES finance_sale_lot_claim_v106(tenant_id,id)
FOREIGN KEY(tenant_id,retracted_by) REFERENCES membership(tenant_id,user_id)
```

触发器定义（函数体见原迁移）：

```text
V106: CREATE TRIGGER finance_sale_lot_retraction_immutable_v106 BEFORE UPDATE OR DELETE ON finance_sale_lot_retraction_v106 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_immutable_v106()
```

### `finance_sale_lot_signed_dispatch_v107` · [V107](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V107__signed_sale_dispatch_observation.sql)

字段（22，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V107]
tenant_id: UUID NOT NULL  [V107]
marketplace_id: UUID NOT NULL  [V107]
sales_order_id: UUID NOT NULL  [V107]
claim_id: UUID NOT NULL  [V107]
source_id: UUID NOT NULL  [V107]
warehouse_id: UUID NOT NULL  [V107]
external_dispatch_ref: VARCHAR(160) NOT NULL CHECK(external_dispatch_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V107]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V107]
observed_at: TIMESTAMPTZ NOT NULL  [V107]
signature_base64: VARCHAR(120) NOT NULL CHECK(signature_base64 ~ '^[A-Za-z0-9+/]{84,88}={0,2}$')  [V107]
canonical_sha256: CHAR(64) NOT NULL CHECK(canonical_sha256 ~ '^[a-f0-9]{64}$')  [V107]
contract_version: SMALLINT NOT NULL DEFAULT 1 CHECK(contract_version=1)  [V107]
state: VARCHAR(40) NOT NULL DEFAULT 'KEY_SIGNATURE_VALID_UNTRUSTED' CHECK(state='KEY_SIGNATURE_VALID_UNTRUSTED')  [V107]
signature_valid: BOOLEAN NOT NULL DEFAULT TRUE CHECK(signature_valid=TRUE)  [V107]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(operator_identity_verified=FALSE)  [V107]
physical_dispatch_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(physical_dispatch_verified=FALSE)  [V107]
platform_fulfillment_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(platform_fulfillment_verified=FALSE)  [V107]
actual_batch_cogs_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(actual_batch_cogs_verified=FALSE)  [V107]
cogs_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(cogs_posted=FALSE)  [V107]
recorded_by: UUID NOT NULL  [V107]
recorded_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V107]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,claim_id)
UNIQUE(tenant_id,source_id,signature_base64)
FOREIGN KEY(tenant_id,marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,claim_id) REFERENCES finance_sale_lot_claim_v106(tenant_id,id)
FOREIGN KEY(tenant_id,source_id,warehouse_id) REFERENCES finance_wms_signing_source_v98(tenant_id,id,warehouse_id)
FOREIGN KEY(tenant_id,recorded_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V107: CREATE INDEX finance_sale_lot_signed_dispatch_order_v107 ON finance_sale_lot_signed_dispatch_v107 (tenant_id,marketplace_id,sales_order_id,id)
```

触发器定义（函数体见原迁移）：

```text
V107: CREATE TRIGGER finance_sale_lot_signed_dispatch_guard_v107 BEFORE INSERT ON finance_sale_lot_signed_dispatch_v107 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_signed_dispatch_guard_v107()
V107: CREATE TRIGGER finance_sale_lot_signed_dispatch_immutable_v107 BEFORE UPDATE OR DELETE ON finance_sale_lot_signed_dispatch_v107 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_dispatch_custody_dossier_v108` · [V108](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V108__dispatch_custody_external_evidence_dossier.sql)

字段（24，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V108]
tenant_id: UUID NOT NULL  [V108]
marketplace_id: UUID NOT NULL  [V108]
sales_order_id: UUID NOT NULL  [V108]
signed_dispatch_id: UUID NOT NULL  [V108]
snapshot_claim_id: UUID NOT NULL  [V108]
snapshot_source_id: UUID NOT NULL  [V108]
snapshot_warehouse_id: UUID NOT NULL  [V108]
snapshot_dispatch_ref: VARCHAR(160) NOT NULL  [V108]
snapshot_dispatch_sha256: CHAR(64) NOT NULL CHECK(snapshot_dispatch_sha256 ~ '^[a-f0-9]{64}$')  [V108]
snapshot_quantity: INTEGER NOT NULL CHECK(snapshot_quantity BETWEEN 1 AND 1000000)  [V108]
operator_registry_ref: VARCHAR(160) NOT NULL CHECK(operator_registry_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V108]
operator_document_sha256: CHAR(64) NOT NULL CHECK(operator_document_sha256 ~ '^[0-9a-f]{64}$')  [V108]
carrier_handoff_ref: VARCHAR(160) NOT NULL CHECK(carrier_handoff_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V108]
carrier_document_sha256: CHAR(64) NOT NULL CHECK(carrier_document_sha256 ~ '^[0-9a-f]{64}$')  [V108]
claimed_handoff_at: TIMESTAMPTZ NOT NULL  [V108]
evidence_origin: VARCHAR(32) NOT NULL DEFAULT 'TENANT_DECLARED_REFERENCES' CHECK(evidence_origin='TENANT_DECLARED_REFERENCES')  [V108]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(operator_identity_verified=FALSE)  [V108]
physical_handoff_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(physical_handoff_verified=FALSE)  [V108]
platform_fulfillment_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(platform_fulfillment_verified=FALSE)  [V108]
actual_batch_cogs_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(actual_batch_cogs_verified=FALSE)  [V108]
cogs_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(cogs_posted=FALSE)  [V108]
submitted_by: UUID NOT NULL  [V108]
submitted_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V108]
```

初始表级约束（列内约束见字段）：

```text
CHECK(operator_document_sha256<>carrier_document_sha256)
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,signed_dispatch_id)
FOREIGN KEY(tenant_id,marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,signed_dispatch_id) REFERENCES finance_sale_lot_signed_dispatch_v107(tenant_id,id)
FOREIGN KEY(tenant_id,submitted_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V108: CREATE INDEX finance_dispatch_custody_order_v108 ON finance_dispatch_custody_dossier_v108 (tenant_id,marketplace_id,sales_order_id,id)
V108: CREATE INDEX finance_dispatch_custody_operator_v108 ON finance_dispatch_custody_dossier_v108 (tenant_id,snapshot_source_id,operator_registry_ref)
V108: CREATE INDEX finance_dispatch_custody_carrier_v108 ON finance_dispatch_custody_dossier_v108 (tenant_id,carrier_handoff_ref)
```

触发器定义（函数体见原迁移）：

```text
V108: CREATE TRIGGER finance_dispatch_custody_capture_v108 BEFORE INSERT ON finance_dispatch_custody_dossier_v108 FOR EACH ROW EXECUTE FUNCTION finance_dispatch_custody_capture_v108()
V108: CREATE TRIGGER finance_dispatch_custody_immutable_v108 BEFORE UPDATE OR DELETE ON finance_dispatch_custody_dossier_v108 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_dispatch_custody_review_v108` · [V108](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V108__dispatch_custody_external_evidence_dossier.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V108]
tenant_id: UUID NOT NULL  [V108]
dossier_id: UUID NOT NULL  [V108]
reviewed_by: UUID NOT NULL  [V108]
decision: VARCHAR(40) NOT NULL CHECK(decision IN ('DOCS_CONSISTENT_UNVERIFIED','NEEDS_EVIDENCE','REJECTED'))  [V108]
reason: VARCHAR(500) NOT NULL CHECK(length(btrim(reason)) BETWEEN 10 AND 500)  [V108]
snapshot_operator_document_sha256: CHAR(64) NOT NULL CHECK(snapshot_operator_document_sha256 ~ '^[a-f0-9]{64}$')  [V108]
snapshot_carrier_document_sha256: CHAR(64) NOT NULL CHECK(snapshot_carrier_document_sha256 ~ '^[a-f0-9]{64}$')  [V108]
reviewed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V108]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(operator_identity_verified=FALSE)  [V108]
physical_handoff_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(physical_handoff_verified=FALSE)  [V108]
platform_fulfillment_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(platform_fulfillment_verified=FALSE)  [V108]
cogs_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(cogs_posted=FALSE)  [V108]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,dossier_id)
FOREIGN KEY(tenant_id,dossier_id) REFERENCES finance_dispatch_custody_dossier_v108(tenant_id,id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
```

触发器定义（函数体见原迁移）：

```text
V108: CREATE TRIGGER finance_dispatch_custody_review_guard_v108 BEFORE INSERT ON finance_dispatch_custody_review_v108 FOR EACH ROW EXECUTE FUNCTION finance_dispatch_custody_review_guard_v108()
V108: CREATE TRIGGER finance_dispatch_custody_review_immutable_v108 BEFORE UPDATE OR DELETE ON finance_dispatch_custody_review_v108 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_dispatch_custody_original_v109` · [V109](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V109__custody_original_content_recomputation.sql)

字段（15，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V109]
tenant_id: UUID NOT NULL  [V109]
dossier_id: UUID NOT NULL  [V109]
document_kind: VARCHAR(24) NOT NULL CHECK (document_kind IN ('OPERATOR_REGISTRY','CARRIER_HANDOFF'))  [V109]
media_type: VARCHAR(32) NOT NULL CHECK (media_type IN ('application/pdf','image/png','image/jpeg'))  [V109]
file_bytes: BYTEA NOT NULL  [V109]
size_bytes: INTEGER GENERATED ALWAYS AS (octet_length(file_bytes)) STORED  [V109]
sha256: CHAR(64) GENERATED ALWAYS AS (encode(sha256(file_bytes),'hex')) STORED  [V109]
uploaded_by: UUID NOT NULL  [V109]
uploaded_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V109]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK (operator_identity_verified=FALSE)  [V109]
physical_handoff_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK (physical_handoff_verified=FALSE)  [V109]
platform_fulfillment_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK (platform_fulfillment_verified=FALSE)  [V109]
actual_batch_cogs_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK (actual_batch_cogs_verified=FALSE)  [V109]
cogs_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK (cogs_posted=FALSE)  [V109]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id,id)
UNIQUE (tenant_id,dossier_id,document_kind)
FOREIGN KEY (tenant_id,dossier_id) REFERENCES finance_dispatch_custody_dossier_v108(tenant_id,id)
FOREIGN KEY (tenant_id,uploaded_by) REFERENCES membership(tenant_id,user_id)
CHECK (octet_length(file_bytes) BETWEEN 5 AND 2097152)
CHECK ( (media_type='application/pdf' AND substring(file_bytes from 1 for 5)=decode('255044462d','hex')) OR (media_type='image/png' AND substring(file_bytes from 1 for 8)=decode('89504e470d0a1a0a','hex')) OR (media_type='image/jpeg' AND substring(file_bytes from 1 for 3)=decode('ffd8ff','hex')) )
```

显式索引：

```text
V109: CREATE INDEX finance_custody_original_dossier_v109 ON finance_dispatch_custody_original_v109(tenant_id,dossier_id,document_kind)
```

触发器定义（函数体见原迁移）：

```text
V109: CREATE TRIGGER finance_dispatch_custody_original_guard_v109 BEFORE INSERT ON finance_dispatch_custody_original_v109 FOR EACH ROW EXECUTE FUNCTION finance_dispatch_custody_original_guard_v109()
V109: CREATE TRIGGER finance_dispatch_custody_original_immutable_v109 BEFORE UPDATE OR DELETE ON finance_dispatch_custody_original_v109 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_custody_original_retention_proposal_v110` · [V110](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V110__custody_original_governance_audit.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V110]
tenant_id: UUID NOT NULL  [V110]
file_id: UUID NOT NULL  [V110]
proposed_by: UUID NOT NULL  [V110]
retention_until: TIMESTAMPTZ NOT NULL  [V110]
reason: VARCHAR(500) NOT NULL CHECK(length(btrim(reason)) BETWEEN 10 AND 500)  [V110]
proposed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V110]
state: VARCHAR(30) NOT NULL DEFAULT 'PROPOSED_ONLY' CHECK(state='PROPOSED_ONLY')  [V110]
legal_hold: BOOLEAN NOT NULL DEFAULT TRUE CHECK(legal_hold=TRUE)  [V110]
deletion_permitted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(deletion_permitted=FALSE)  [V110]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,file_id)
FOREIGN KEY(tenant_id,file_id) REFERENCES finance_dispatch_custody_original_v109(tenant_id,id)
FOREIGN KEY(tenant_id,proposed_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V110: CREATE INDEX finance_custody_retention_proposal_v110_idx ON finance_custody_original_retention_proposal_v110 (tenant_id,proposed_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V110: CREATE TRIGGER finance_custody_retention_proposal_guard_v110 BEFORE INSERT ON finance_custody_original_retention_proposal_v110 FOR EACH ROW EXECUTE FUNCTION finance_custody_retention_proposal_guard_v110()
V110: CREATE TRIGGER finance_custody_retention_proposal_immutable_v110 BEFORE UPDATE OR DELETE ON finance_custody_original_retention_proposal_v110 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_custody_original_retention_review_v110` · [V110](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V110__custody_original_governance_audit.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V110]
tenant_id: UUID NOT NULL  [V110]
proposal_id: UUID NOT NULL  [V110]
reviewed_by: UUID NOT NULL  [V110]
decision: VARCHAR(32) NOT NULL CHECK(decision IN ('REVIEWED_NO_PURGE','REJECTED'))  [V110]
reason: VARCHAR(500) NOT NULL CHECK(length(btrim(reason)) BETWEEN 10 AND 500)  [V110]
reviewed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V110]
state: VARCHAR(30) NOT NULL DEFAULT 'INTERNAL_REVIEW_ONLY' CHECK(state='INTERNAL_REVIEW_ONLY')  [V110]
legal_hold: BOOLEAN NOT NULL DEFAULT TRUE CHECK(legal_hold=TRUE)  [V110]
deletion_permitted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(deletion_permitted=FALSE)  [V110]
operator_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(operator_identity_verified=FALSE)  [V110]
platform_fulfillment_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(platform_fulfillment_verified=FALSE)  [V110]
actual_batch_cogs_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(actual_batch_cogs_verified=FALSE)  [V110]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,proposal_id)
FOREIGN KEY(tenant_id,proposal_id) REFERENCES finance_custody_original_retention_proposal_v110(tenant_id,id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
```

触发器定义（函数体见原迁移）：

```text
V110: CREATE TRIGGER finance_custody_retention_review_guard_v110 BEFORE INSERT ON finance_custody_original_retention_review_v110 FOR EACH ROW EXECUTE FUNCTION finance_custody_retention_review_guard_v110()
V110: CREATE TRIGGER finance_custody_retention_review_immutable_v110 BEFORE UPDATE OR DELETE ON finance_custody_original_retention_review_v110 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_custody_original_metadata_access_v110` · [V110](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V110__custody_original_governance_audit.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V110]
tenant_id: UUID NOT NULL  [V110]
file_id: UUID NOT NULL  [V110]
accessed_by: UUID NOT NULL  [V110]
access_purpose: VARCHAR(32) NOT NULL CHECK(access_purpose='PRIVATE_METADATA_REVIEW')  [V110]
snapshot_sha256: CHAR(64) NOT NULL CHECK(snapshot_sha256 ~ '^[a-f0-9]{64}$')  [V110]
snapshot_size_bytes: INTEGER NOT NULL CHECK(snapshot_size_bytes BETWEEN 5 AND 2097152)  [V110]
accessed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V110]
original_bytes_returned: BOOLEAN NOT NULL DEFAULT FALSE CHECK(original_bytes_returned=FALSE)  [V110]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
FOREIGN KEY(tenant_id,file_id) REFERENCES finance_dispatch_custody_original_v109(tenant_id,id)
FOREIGN KEY(tenant_id,accessed_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V110: CREATE INDEX finance_custody_metadata_access_v110_idx ON finance_custody_original_metadata_access_v110 (tenant_id,file_id,accessed_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V110: CREATE TRIGGER finance_custody_metadata_access_guard_v110 BEFORE INSERT ON finance_custody_original_metadata_access_v110 FOR EACH ROW EXECUTE FUNCTION finance_custody_metadata_access_guard_v110()
V110: CREATE TRIGGER finance_custody_metadata_access_immutable_v110 BEFORE UPDATE OR DELETE ON finance_custody_original_metadata_access_v110 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_custody_issuer_key_v111` · [V111](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V111__custody_claimed_issuer_signature_evidence.sql)

字段（17，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V111]
tenant_id: UUID NOT NULL  [V111]
document_kind: VARCHAR(24) NOT NULL CHECK(document_kind IN ('OPERATOR_REGISTRY','CARRIER_HANDOFF'))  [V111]
claimed_issuer_ref: VARCHAR(160) NOT NULL CHECK(claimed_issuer_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V111]
ed25519_spki_base64: VARCHAR(120) NOT NULL CHECK(ed25519_spki_base64 ~ '^[A-Za-z0-9+/]{58,116}={0,2}$')  [V111]
key_sha256: CHAR(64) GENERATED ALWAYS AS (encode(sha256(decode(ed25519_spki_base64,'base64')),'hex')) STORED  [V111]
state: VARCHAR(32) NOT NULL DEFAULT 'REGISTERED_UNVERIFIED' CHECK(state IN ('REGISTERED_UNVERIFIED','REVIEWED_UNVERIFIED','REVOKED'))  [V111]
registered_by: UUID NOT NULL  [V111]
registered_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V111]
reviewed_by: UUID  [V111]
reviewed_at: TIMESTAMPTZ  [V111]
review_reason: VARCHAR(500)  [V111]
revoked_by: UUID  [V111]
revoked_at: TIMESTAMPTZ  [V111]
revoke_reason: VARCHAR(500)  [V111]
external_issuer_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(external_issuer_identity_verified=FALSE)  [V111]
independent_trust_anchor_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(independent_trust_anchor_verified=FALSE)  [V111]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,id,document_kind)
UNIQUE(tenant_id,document_kind,claimed_issuer_ref,ed25519_spki_base64)
UNIQUE(tenant_id,ed25519_spki_base64)
FOREIGN KEY(tenant_id,registered_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,revoked_by) REFERENCES membership(tenant_id,user_id)
CHECK(reviewed_by IS NULL OR reviewed_by<>registered_by)
CHECK((reviewed_by IS NULL AND reviewed_at IS NULL AND review_reason IS NULL) OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND length(btrim(review_reason)) BETWEEN 10 AND 500))
CHECK((state='REGISTERED_UNVERIFIED' AND reviewed_by IS NULL AND revoked_by IS NULL) OR (state='REVIEWED_UNVERIFIED' AND reviewed_by IS NOT NULL AND revoked_by IS NULL) OR (state='REVOKED' AND revoked_by IS NOT NULL AND revoked_at IS NOT NULL AND length(btrim(revoke_reason)) BETWEEN 10 AND 500))
CHECK((revoked_by IS NULL AND revoked_at IS NULL AND revoke_reason IS NULL) OR (revoked_by IS NOT NULL AND revoked_at IS NOT NULL AND length(btrim(revoke_reason)) BETWEEN 10 AND 500))
```

显式索引：

```text
V111: CREATE INDEX finance_custody_issuer_key_recent_v111 ON finance_custody_issuer_key_v111(tenant_id,document_kind,registered_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V111: CREATE TRIGGER finance_custody_issuer_key_guard_v111 BEFORE UPDATE OR DELETE ON finance_custody_issuer_key_v111 FOR EACH ROW EXECUTE FUNCTION finance_custody_issuer_key_guard_v111()
```

### `finance_custody_issuer_signature_v111` · [V111](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V111__custody_claimed_issuer_signature_evidence.sql)

字段（24，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V111]
tenant_id: UUID NOT NULL  [V111]
dossier_id: UUID NOT NULL  [V111]
original_file_id: UUID NOT NULL  [V111]
issuer_key_id: UUID NOT NULL  [V111]
document_kind: VARCHAR(24) NOT NULL CHECK(document_kind IN ('OPERATOR_REGISTRY','CARRIER_HANDOFF'))  [V111]
snapshot_marketplace_id: UUID NOT NULL  [V111]
snapshot_sales_order_id: UUID NOT NULL  [V111]
snapshot_signed_dispatch_id: UUID NOT NULL  [V111]
snapshot_document_ref: VARCHAR(160) NOT NULL  [V111]
snapshot_file_sha256: CHAR(64) NOT NULL CHECK(snapshot_file_sha256 ~ '^[0-9a-f]{64}$')  [V111]
snapshot_issuer_ref: VARCHAR(160) NOT NULL  [V111]
claimed_issued_at: TIMESTAMPTZ NOT NULL  [V111]
signature_base64: VARCHAR(120) NOT NULL CHECK(signature_base64 ~ '^[A-Za-z0-9+/]{84,88}={0,2}$')  [V111]
canonical_sha256: CHAR(64) NOT NULL CHECK(canonical_sha256 ~ '^[0-9a-f]{64}$')  [V111]
imported_by: UUID NOT NULL  [V111]
imported_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V111]
evidence_scope: VARCHAR(48) NOT NULL DEFAULT 'TENANT_KEY_SIGNATURE_ONLY_UNVERIFIED' CHECK(evidence_scope='TENANT_KEY_SIGNATURE_ONLY_UNVERIFIED')  [V111]
external_issuer_identity_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(external_issuer_identity_verified=FALSE)  [V111]
independent_trust_anchor_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(independent_trust_anchor_verified=FALSE)  [V111]
physical_handoff_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(physical_handoff_verified=FALSE)  [V111]
amazon_fulfillment_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(amazon_fulfillment_verified=FALSE)  [V111]
actual_batch_cogs_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(actual_batch_cogs_verified=FALSE)  [V111]
cogs_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(cogs_posted=FALSE)  [V111]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,dossier_id,document_kind)
UNIQUE(tenant_id,original_file_id)
FOREIGN KEY(tenant_id,dossier_id) REFERENCES finance_dispatch_custody_dossier_v108(tenant_id,id)
FOREIGN KEY(tenant_id,original_file_id) REFERENCES finance_dispatch_custody_original_v109(tenant_id,id)
FOREIGN KEY(tenant_id,issuer_key_id,document_kind) REFERENCES finance_custody_issuer_key_v111(tenant_id,id,document_kind)
FOREIGN KEY(tenant_id,imported_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V111: CREATE INDEX finance_custody_issuer_signature_dossier_v111 ON finance_custody_issuer_signature_v111(tenant_id,dossier_id,document_kind)
```

触发器定义（函数体见原迁移）：

```text
V111: CREATE TRIGGER finance_custody_issuer_signature_capture_v111 BEFORE INSERT ON finance_custody_issuer_signature_v111 FOR EACH ROW EXECUTE FUNCTION finance_custody_issuer_signature_capture_v111()
V111: CREATE TRIGGER finance_custody_issuer_signature_immutable_v111 BEFORE UPDATE OR DELETE ON finance_custody_issuer_signature_v111 FOR EACH ROW EXECUTE FUNCTION finance_wms_append_only_v98()
```

### `finance_receipt_cost_plan_v112` · [V112](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V112__receipt_cost_source_claim_and_v92_exclusivity.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V112]
tenant_id: UUID NOT NULL  [V112]
source_id: UUID NOT NULL  [V112]
proposed_by: UUID NOT NULL  [V112]
proposed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V112]
state: VARCHAR(24) NOT NULL DEFAULT 'PENDING_REVIEW' CHECK (state IN ('PENDING_REVIEW','APPROVED_UNVERIFIED','REJECTED'))  [V112]
reviewed_by: UUID  [V112]
reviewed_at: TIMESTAMPTZ  [V112]
review_reason: VARCHAR(500)  [V112]
source_currency: CHAR(3) NOT NULL CHECK (source_currency ~ '^[A-Z]{3}$')  [V112]
source_amount: NUMERIC(20,6) NOT NULL CHECK(source_amount>0)  [V112]
external_cost_verified: BOOLEAN NOT NULL DEFAULT FALSE CHECK(external_cost_verified=FALSE)  [V112]
actual_landed_cost_posted: BOOLEAN NOT NULL DEFAULT FALSE CHECK(actual_landed_cost_posted=FALSE)  [V112]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,source_id)
FOREIGN KEY(tenant_id,source_id) REFERENCES finance_cost_source_v91(tenant_id,id)
FOREIGN KEY(tenant_id,proposed_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK ( (state='PENDING_REVIEW' AND reviewed_by IS NULL AND reviewed_at IS NULL AND review_reason IS NULL) OR (state<>'PENDING_REVIEW' AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND reviewed_by<>proposed_by AND length(btrim(review_reason)) BETWEEN 10 AND 500) )
```

触发器定义（函数体见原迁移）：

```text
V112: CREATE TRIGGER finance_receipt_cost_plan_guard_v112 BEFORE INSERT OR UPDATE OR DELETE ON finance_receipt_cost_plan_v112 FOR EACH ROW EXECUTE FUNCTION finance_receipt_cost_plan_guard_v112()
V112: CREATE TRIGGER finance_receipt_cost_audit_v112 AFTER INSERT OR UPDATE ON finance_receipt_cost_plan_v112 FOR EACH ROW EXECUTE FUNCTION finance_receipt_cost_audit_v112()
V113: finance_receipt_cost_plan_v112_epoch_insert_v113 (DO生成；statement-level transition table)
V113: finance_receipt_cost_plan_v112_epoch_update_v113 (DO生成；statement-level transition table)
V113: finance_receipt_cost_plan_v112_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `finance_receipt_cost_line_v112` · [V112](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V112__receipt_cost_source_claim_and_v92_exclusivity.sql)

字段（4，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V112]
plan_id: UUID NOT NULL  [V112]
receipt_id: UUID NOT NULL  [V112]
amount: NUMERIC(20,6) NOT NULL CHECK (amount>0)  [V112]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,plan_id,receipt_id)
FOREIGN KEY(tenant_id,plan_id) REFERENCES finance_receipt_cost_plan_v112(tenant_id,id)
FOREIGN KEY(tenant_id,receipt_id) REFERENCES erp_purchase_receipt(tenant_id,id)
```

显式索引：

```text
V112: CREATE INDEX finance_receipt_cost_receipt_v112 ON finance_receipt_cost_line_v112(tenant_id,receipt_id,plan_id)
```

触发器定义（函数体见原迁移）：

```text
V112: CREATE TRIGGER finance_receipt_cost_line_guard_v112 BEFORE INSERT OR UPDATE OR DELETE ON finance_receipt_cost_line_v112 FOR EACH ROW EXECUTE FUNCTION finance_receipt_cost_line_guard_v112()
V113: finance_receipt_cost_line_v112_epoch_insert_v113 (DO生成；statement-level transition table)
V113: finance_receipt_cost_line_v112_epoch_update_v113 (DO生成；statement-level transition table)
V113: finance_receipt_cost_line_v112_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `finance_receipt_cost_audit_v112` · [V112](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V112__receipt_cost_source_claim_and_v92_exclusivity.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY  [V112]
tenant_id: UUID NOT NULL  [V112]
plan_id: UUID NOT NULL  [V112]
action: VARCHAR(24) NOT NULL CHECK(action IN ( 'PENDING_REVIEW','APPROVED_UNVERIFIED','REJECTED'))  [V112]
actor_id: UUID NOT NULL  [V112]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V112]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,plan_id) REFERENCES finance_receipt_cost_plan_v112(tenant_id,id)
FOREIGN KEY(tenant_id,actor_id) REFERENCES membership(tenant_id,user_id)
```

触发器定义（函数体见原迁移）：

```text
V112: CREATE TRIGGER finance_receipt_cost_audit_immutable_v112 BEFORE UPDATE OR DELETE ON finance_receipt_cost_audit_v112 FOR EACH ROW EXECUTE FUNCTION finance_cost_audit_append_only_v92()
V113: finance_receipt_cost_audit_v112_epoch_insert_v113 (DO生成；statement-level transition table)
V113: finance_receipt_cost_audit_v112_epoch_update_v113 (DO生成；statement-level transition table)
V113: finance_receipt_cost_audit_v112_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `finance_receipt_read_epoch_v113` · [V113](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V113__receipt_read_epoch_aba_guard.sql)

字段（3，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID PRIMARY KEY REFERENCES tenant(id)  [V113]
revision: BIGINT NOT NULL CHECK (revision > 0)  [V113]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V113]
```

### `finance_sale_lot_cost_range_v117` · [V117](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V117__sale_lot_cost_range_identity.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V117]
claim_id: UUID NOT NULL  [V117]
receipt_id: UUID NOT NULL  [V117]
basis_quantity: INTEGER NOT NULL CHECK (basis_quantity>0)  [V117]
unit_from: INTEGER NOT NULL CHECK (unit_from>=0)  [V117]
unit_to: INTEGER NOT NULL CHECK (unit_to>unit_from AND unit_to<=basis_quantity)  [V117]
recorded_by: UUID NOT NULL  [V117]
recorded_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V117]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,claim_id)
FOREIGN KEY(tenant_id,claim_id) REFERENCES finance_sale_lot_claim_v106(tenant_id,id)
FOREIGN KEY(tenant_id,receipt_id) REFERENCES erp_purchase_receipt(tenant_id,id)
FOREIGN KEY(tenant_id,recorded_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V117: CREATE INDEX finance_sale_lot_cost_range_receipt_v117 ON finance_sale_lot_cost_range_v117(tenant_id,receipt_id,unit_from)
```

触发器定义（函数体见原迁移）：

```text
V117: CREATE TRIGGER finance_sale_lot_cost_range_capture_v117 BEFORE INSERT ON finance_sale_lot_cost_range_v117 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_cost_range_capture_v117()
V117: CREATE TRIGGER finance_sale_lot_cost_range_immutable_v117 BEFORE UPDATE OR DELETE ON finance_sale_lot_cost_range_v117 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_immutable_v106()
```

### `finance_original_cost_basis_v119` · [V119](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V119__immutable_local_refund_cost_basis_and_reservation.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V119]
claim_id: UUID NOT NULL  [V119]
basis_sha256: CHAR(64) NOT NULL CHECK(basis_sha256 ~ '^[0-9a-f]{64}$')  [V119]
canonical_payload: TEXT NOT NULL CHECK(length(canonical_payload) BETWEEN 1 AND 16384)  [V119]
recorded_by: UUID NOT NULL  [V119]
recorded_at: TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()  [V119]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,claim_id)
UNIQUE(tenant_id,claim_id,basis_sha256)
FOREIGN KEY(tenant_id,claim_id) REFERENCES finance_sale_lot_cost_range_v117(tenant_id,claim_id)
FOREIGN KEY(tenant_id,recorded_by) REFERENCES membership(tenant_id,user_id)
CHECK(basis_sha256=encode(sha256(convert_to(canonical_payload,'UTF8')),'hex'))
```

触发器定义（函数体见原迁移）：

```text
V119: CREATE TRIGGER finance_original_cost_basis_capture_v119 BEFORE INSERT ON finance_original_cost_basis_v119 FOR EACH ROW EXECUTE FUNCTION finance_original_cost_basis_capture_v119()
V119: CREATE TRIGGER finance_original_cost_basis_immutable_v119 BEFORE UPDATE OR DELETE ON finance_original_cost_basis_v119 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_immutable_v106()
```

### `finance_refund_cost_slice_v119` · [V119](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V119__immutable_local_refund_cost_basis_and_reservation.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V119]
claim_id: UUID NOT NULL  [V119]
basis_sha256: CHAR(64) NOT NULL  [V119]
refund_event_id: UUID NOT NULL  [V119]
unit_from: INTEGER NOT NULL CHECK(unit_from>=0)  [V119]
unit_to: INTEGER NOT NULL CHECK(unit_to>unit_from)  [V119]
review_revision: INTEGER NOT NULL CHECK(review_revision>0)  [V119]
review_quantity: INTEGER NOT NULL CHECK(review_quantity>0)  [V119]
review_at: TIMESTAMPTZ NOT NULL  [V119]
order_item_id: UUID NOT NULL  [V119]
recorded_by: UUID NOT NULL  [V119]
recorded_at: TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()  [V119]
review_evidence_revision_v122: bigint CHECK(review_evidence_revision_v122>0)  [V122]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,claim_id,refund_event_id)
FOREIGN KEY(tenant_id,claim_id,basis_sha256) REFERENCES finance_original_cost_basis_v119(tenant_id,claim_id,basis_sha256)
FOREIGN KEY(tenant_id,refund_event_id) REFERENCES finance_source_event(tenant_id,id)
FOREIGN KEY(tenant_id,order_item_id) REFERENCES order_item(tenant_id,id)
FOREIGN KEY(tenant_id,recorded_by) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V122: ADD COLUMN review_evidence_revision_v122 bigint CHECK(review_evidence_revision_v122>0)
```

显式索引：

```text
V119: CREATE INDEX finance_refund_slice_event_item_v119 ON finance_refund_cost_slice_v119(tenant_id,refund_event_id,order_item_id)
```

触发器定义（函数体见原迁移）：

```text
V119: CREATE TRIGGER finance_refund_cost_slice_capture_v119 BEFORE INSERT ON finance_refund_cost_slice_v119 FOR EACH ROW EXECUTE FUNCTION finance_refund_cost_slice_capture_v119()
V119: CREATE TRIGGER finance_refund_cost_slice_immutable_v119 BEFORE UPDATE OR DELETE ON finance_refund_cost_slice_v119 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_immutable_v106()
V122: CREATE TRIGGER finance_refund_cost_slice_version_v122 BEFORE INSERT ON finance_refund_cost_slice_v119 FOR EACH ROW EXECUTE FUNCTION finance_refund_cost_slice_version_v122()
```

### `finance_refund_compensation_proposal_v123` · [V123](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V123__refund_compensation_proposal_approval.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: uuid NOT NULL  [V123]
marketplace_id: uuid NOT NULL  [V123]
sales_order_id: uuid NOT NULL  [V123]
event_id: uuid NOT NULL  [V123]
order_item_id: uuid NOT NULL  [V123]
proposal_sha256: char(64) NOT NULL CHECK(proposal_sha256 ~ '^[0-9a-f]{64}$')  [V123]
canonical_payload: text NOT NULL CHECK(length(canonical_payload) BETWEEN 1 AND 32768)  [V123]
review_revision: integer NOT NULL CHECK(review_revision>0)  [V123]
review_sha256: char(64) NOT NULL CHECK(review_sha256 ~ '^[0-9a-f]{64}$')  [V123]
requested_by: uuid NOT NULL  [V123]
request_reason: varchar(500) NOT NULL CHECK(length(btrim(request_reason)) BETWEEN 10 AND 500)  [V123]
requested_at: timestamptz NOT NULL DEFAULT clock_timestamp()  [V123]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,proposal_sha256)
UNIQUE(tenant_id,proposal_sha256,requested_by)
FOREIGN KEY(tenant_id,marketplace_id,event_id) REFERENCES finance_source_event(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,marketplace_id,sales_order_id) REFERENCES sales_order(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,order_item_id) REFERENCES order_item(tenant_id,id)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
CHECK(proposal_sha256=encode(sha256(convert_to(canonical_payload,'UTF8')),'hex'))
```

触发器定义（函数体见原迁移）：

```text
V123: CREATE TRIGGER refund_compensation_proposal_immutable_v123 BEFORE UPDATE OR DELETE ON finance_refund_compensation_proposal_v123 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_immutable_v106()
```

### `finance_refund_compensation_approval_v123` · [V123](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V123__refund_compensation_proposal_approval.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: uuid NOT NULL  [V123]
proposal_sha256: char(64) NOT NULL  [V123]
requested_by: uuid NOT NULL  [V123]
approved_by: uuid NOT NULL  [V123]
approval_reason: varchar(500) NOT NULL CHECK(length(btrim(approval_reason)) BETWEEN 10 AND 500)  [V123]
approved_at: timestamptz NOT NULL DEFAULT clock_timestamp()  [V123]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,proposal_sha256)
FOREIGN KEY(tenant_id,proposal_sha256,requested_by) REFERENCES finance_refund_compensation_proposal_v123(tenant_id,proposal_sha256,requested_by)
FOREIGN KEY(tenant_id,approved_by) REFERENCES membership(tenant_id,user_id)
CHECK(requested_by<>approved_by)
```

触发器定义（函数体见原迁移）：

```text
V123: CREATE TRIGGER refund_compensation_approval_immutable_v123 BEFORE UPDATE OR DELETE ON finance_refund_compensation_approval_v123 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_immutable_v106()
```

## 采购（23表）

FR-PO-01–05/PROC-02；供应商/采购/应付线索原币，价格及合同敏感，批次实收独立，历史不硬删。

### `erp_supplier` · [V20](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V20__suppliers_purchase_receipts.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V20]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V20]
supplier_code: VARCHAR(60) NOT NULL  [V20]
display_name: VARCHAR(200) NOT NULL  [V20]
status: VARCHAR(16) NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE','ARCHIVED'))  [V20]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V20]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,supplier_code)
```

### `erp_purchase_order` · [V20](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V20__suppliers_purchase_receipts.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V20]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V20]
supplier_id: UUID NOT NULL  [V20]
order_number: VARCHAR(64) NOT NULL  [V20]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V20]
status: VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK(status IN ('DRAFT','SUBMITTED','APPROVED','RECEIVING','RECEIVED','CANCELLED'))  [V20]
notes: VARCHAR(300)  [V20]
created_by: UUID NOT NULL  [V20]
approved_by: UUID  [V20]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V20]
approved_at: TIMESTAMPTZ  [V20]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V20]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,order_number)
FOREIGN KEY(tenant_id,supplier_id) REFERENCES erp_supplier(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,approved_by) REFERENCES membership(tenant_id,user_id)
CHECK(approved_by IS NULL OR approved_by <> created_by)
```

显式索引：

```text
V20: CREATE INDEX erp_purchase_order_recent ON erp_purchase_order(tenant_id,updated_at DESC,id)
V69: CREATE INDEX erp_purchase_order_delivery_v69 ON erp_purchase_order(tenant_id,updated_at DESC,id DESC) WHERE status IN ('APPROVED','RECEIVING','RECEIVED')
V83: CREATE INDEX erp_purchase_order_pending_page_idx ON erp_purchase_order(tenant_id,status,order_number,id) WHERE status IN ('APPROVED','RECEIVING')
V90: CREATE INDEX erp_purchase_order_candidate_page_v90 ON erp_purchase_order(tenant_id,updated_at DESC,id DESC) INCLUDE(status,supplier_id)
```

触发器定义（函数体见原迁移）：

```text
V113: erp_purchase_order_epoch_insert_v113 (DO生成；statement-level transition table)
V113: erp_purchase_order_epoch_update_v113 (DO生成；statement-level transition table)
V113: erp_purchase_order_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `erp_purchase_order_line` · [V20](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V20__suppliers_purchase_receipts.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V20]
tenant_id: UUID NOT NULL  [V20]
purchase_order_id: UUID NOT NULL  [V20]
product_sku_id: UUID NOT NULL  [V20]
ordered_quantity: INTEGER NOT NULL CHECK(ordered_quantity>0)  [V20]
unit_cost: NUMERIC(20,6) NOT NULL CHECK(unit_cost>=0)  [V20]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,purchase_order_id,id)
UNIQUE(tenant_id,purchase_order_id,product_sku_id)
FOREIGN KEY(tenant_id,purchase_order_id) REFERENCES erp_purchase_order(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
```

### `erp_purchase_receipt` · [V20](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V20__suppliers_purchase_receipts.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V20]
tenant_id: UUID NOT NULL  [V20]
purchase_order_id: UUID NOT NULL  [V20]
purchase_order_line_id: UUID NOT NULL  [V20]
quantity: INTEGER NOT NULL CHECK(quantity>0)  [V20]
received_by: UUID NOT NULL  [V20]
received_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V20]
warehouse_id: UUID  [V39]
asn_id: UUID  [V43]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,purchase_order_id) REFERENCES erp_purchase_order(tenant_id,id)
FOREIGN KEY(tenant_id,purchase_order_id,purchase_order_line_id) REFERENCES erp_purchase_order_line(tenant_id,purchase_order_id,id)
FOREIGN KEY(tenant_id,received_by) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V39: ADD COLUMN warehouse_id UUID
V39: ADD CONSTRAINT erp_purchase_receipt_tenant_id_unique UNIQUE(tenant_id,id)
V39: ADD CONSTRAINT erp_purchase_receipt_local_warehouse_fk FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
V43: ADD COLUMN asn_id UUID
V43: ADD CONSTRAINT erp_purchase_receipt_asn_fk FOREIGN KEY(tenant_id,purchase_order_id,purchase_order_line_id,asn_id) REFERENCES erp_purchase_asn(tenant_id,purchase_order_id,purchase_order_line_id,id)
```

显式索引：

```text
V20: CREATE INDEX erp_purchase_receipt_line_idx ON erp_purchase_receipt(tenant_id,purchase_order_line_id)
V43: CREATE INDEX erp_purchase_receipt_asn_idx ON erp_purchase_receipt(tenant_id,asn_id) WHERE asn_id IS NOT NULL
```

触发器定义（函数体见原迁移）：

```text
V113: erp_purchase_receipt_epoch_insert_v113 (DO生成；statement-level transition table)
V113: erp_purchase_receipt_epoch_update_v113 (DO生成；statement-level transition table)
V113: erp_purchase_receipt_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `erp_purchase_order_audit` · [V20](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V20__suppliers_purchase_receipts.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V20]
tenant_id: UUID NOT NULL  [V20]
purchase_order_id: UUID NOT NULL  [V20]
actor_user_id: UUID NOT NULL  [V20]
event_type: VARCHAR(24) NOT NULL CHECK( event_type IN ('CREATED','SUBMITTED','APPROVED','RECEIVED_PART','RECEIVED_FULL','CANCELLED'))  [V20]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V20]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,purchase_order_id) REFERENCES erp_purchase_order(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

### `erp_supplier_sku_rule` · [V42](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V42__supplier_sourcing_purchase_plans.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V42]
supplier_id: UUID NOT NULL  [V42]
product_sku_id: UUID NOT NULL  [V42]
minimum_order_quantity: INTEGER NOT NULL CHECK(minimum_order_quantity BETWEEN 1 AND 1000000)  [V42]
pack_multiple: INTEGER NOT NULL CHECK(pack_multiple BETWEEN 1 AND 1000000)  [V42]
lead_time_days: INTEGER NOT NULL CHECK(lead_time_days BETWEEN 0 AND 365)  [V42]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V42]
unit_cost: NUMERIC(20,6) NOT NULL CHECK(unit_cost>=0)  [V42]
updated_by: UUID NOT NULL  [V42]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V42]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id,supplier_id,product_sku_id)
FOREIGN KEY (tenant_id,supplier_id) REFERENCES erp_supplier(tenant_id,id)
FOREIGN KEY (tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY (tenant_id,updated_by) REFERENCES membership(tenant_id,user_id)
```

### `erp_supplier_sku_rule_audit` · [V42](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V42__supplier_sourcing_purchase_plans.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V42]
tenant_id: UUID NOT NULL  [V42]
supplier_id: UUID NOT NULL  [V42]
product_sku_id: UUID NOT NULL  [V42]
actor_user_id: UUID NOT NULL  [V42]
event_type: VARCHAR(16) NOT NULL CHECK(event_type IN ('RULE_SET','RULE_REMOVED'))  [V42]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V42]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY (tenant_id,supplier_id) REFERENCES erp_supplier(tenant_id,id)
FOREIGN KEY (tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY (tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

### `erp_local_purchase_plan` · [V42](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V42__supplier_sourcing_purchase_plans.sql)

字段（25，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V42]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V42]
request_key: UUID NOT NULL  [V42]
warehouse_id: UUID NOT NULL  [V42]
supplier_id: UUID NOT NULL  [V42]
product_sku_id: UUID NOT NULL  [V42]
source_movement_id: UUID NOT NULL  [V42]
policy_updated_at: TIMESTAMPTZ NOT NULL  [V42]
rule_updated_at: TIMESTAMPTZ NOT NULL  [V42]
on_hand_quantity: BIGINT NOT NULL CHECK(on_hand_quantity>=0)  [V42]
reorder_point: INTEGER NOT NULL CHECK(reorder_point>=0)  [V42]
target_stock: INTEGER NOT NULL CHECK(target_stock>reorder_point)  [V42]
suggested_quantity: INTEGER NOT NULL CHECK(suggested_quantity BETWEEN 1 AND 1000000)  [V42]
minimum_order_quantity: INTEGER NOT NULL CHECK(minimum_order_quantity BETWEEN 1 AND 1000000)  [V42]
pack_multiple: INTEGER NOT NULL CHECK(pack_multiple BETWEEN 1 AND 1000000)  [V42]
lead_time_days: INTEGER NOT NULL CHECK(lead_time_days BETWEEN 0 AND 365)  [V42]
ordered_quantity: INTEGER NOT NULL CHECK(ordered_quantity BETWEEN 1 AND 1000000)  [V42]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V42]
unit_cost: NUMERIC(20,6) NOT NULL CHECK(unit_cost>=0)  [V42]
estimated_arrival_date: DATE NOT NULL  [V42]
status: VARCHAR(16) NOT NULL DEFAULT 'PROPOSED' CHECK(status IN ('PROPOSED','CONVERTED','CANCELLED'))  [V42]
purchase_order_id: UUID  [V42]
created_by: UUID NOT NULL  [V42]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V42]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V42]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
UNIQUE(tenant_id,warehouse_id,product_sku_id,source_movement_id)
CHECK((status='CONVERTED' AND purchase_order_id IS NOT NULL) OR (status<>'CONVERTED' AND purchase_order_id IS NULL))
CHECK(ordered_quantity>=suggested_quantity AND ordered_quantity>=minimum_order_quantity AND ordered_quantity % pack_multiple=0)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,supplier_id) REFERENCES erp_supplier(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,source_movement_id) REFERENCES erp_local_stock_movement(tenant_id,id)
FOREIGN KEY(tenant_id,purchase_order_id) REFERENCES erp_purchase_order(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V42: CREATE UNIQUE INDEX erp_local_purchase_plan_order_idx ON erp_local_purchase_plan(tenant_id,purchase_order_id) WHERE purchase_order_id IS NOT NULL
V42: CREATE INDEX erp_local_purchase_plan_recent_idx ON erp_local_purchase_plan(tenant_id,created_at DESC,id DESC)
```

### `erp_local_purchase_plan_audit` · [V42](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V42__supplier_sourcing_purchase_plans.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V42]
tenant_id: UUID NOT NULL  [V42]
plan_id: UUID NOT NULL  [V42]
actor_user_id: UUID NOT NULL  [V42]
event_type: VARCHAR(16) NOT NULL CHECK(event_type IN ('PROPOSED','CONVERTED','CANCELLED'))  [V42]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V42]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,plan_id) REFERENCES erp_local_purchase_plan(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

### `erp_purchase_asn` · [V43](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V43__local_supplier_asn_tracking.sql)

字段（14，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V43]
tenant_id: UUID NOT NULL  [V43]
request_key: UUID NOT NULL  [V43]
purchase_order_id: UUID NOT NULL  [V43]
purchase_order_line_id: UUID NOT NULL  [V43]
warehouse_id: UUID NOT NULL  [V43]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V43]
expected_arrival_date: DATE NOT NULL  [V43]
tracking_reference: VARCHAR(120)  [V43]
status: VARCHAR(16) NOT NULL DEFAULT 'DRAFT' CHECK(status IN ('DRAFT','SHIPPED','CANCELLED'))  [V43]
dispatch_reported_at: TIMESTAMPTZ  [V43]
created_by: UUID NOT NULL  [V43]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V43]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V43]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
UNIQUE(tenant_id,purchase_order_id,purchase_order_line_id,id)
CHECK((status='SHIPPED' AND dispatch_reported_at IS NOT NULL) OR (status='DRAFT' AND dispatch_reported_at IS NULL) OR status='CANCELLED')
FOREIGN KEY(tenant_id,purchase_order_id,purchase_order_line_id) REFERENCES erp_purchase_order_line(tenant_id,purchase_order_id,id)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V43: CREATE INDEX erp_purchase_asn_order_idx ON erp_purchase_asn(tenant_id,purchase_order_id,created_at DESC)
V43: CREATE INDEX erp_purchase_asn_eta_idx ON erp_purchase_asn(tenant_id,status,expected_arrival_date)
V90: CREATE INDEX erp_purchase_asn_candidate_page_v90 ON erp_purchase_asn(tenant_id,purchase_order_line_id,status,id DESC)
```

### `erp_purchase_asn_event` · [V43](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V43__local_supplier_asn_tracking.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V43]
tenant_id: UUID NOT NULL  [V43]
asn_id: UUID NOT NULL  [V43]
event_type: VARCHAR(24) NOT NULL CHECK(event_type IN ('CREATED','SHIPMENT_REPORTED','ETA_UPDATED','CANCELLED','RECEIPT_LINKED'))  [V43]
actor_user_id: UUID NOT NULL  [V43]
quantity: INTEGER  [V43]
old_eta: DATE  [V43]
new_eta: DATE  [V43]
note: VARCHAR(300)  [V43]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V43]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,asn_id) REFERENCES erp_purchase_asn(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V43: CREATE INDEX erp_purchase_asn_event_recent_idx ON erp_purchase_asn_event(tenant_id,asn_id,created_at DESC)
```

### `erp_purchase_asn_finding` · [V43](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V43__local_supplier_asn_tracking.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V43]
tenant_id: UUID NOT NULL  [V43]
asn_id: UUID NOT NULL  [V43]
rule_code: VARCHAR(32) NOT NULL CHECK(rule_code IN ('SUPPLIER_ASN_OVERDUE','SUPPLIER_ASN_DUE_SOON'))  [V43]
state: VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK(state IN ('OPEN','ACKNOWLEDGED','DONE','CLEARED'))  [V43]
last_scan_id: UUID NOT NULL  [V43]
last_seen_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V43]
changed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V43]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,asn_id,rule_code)
FOREIGN KEY(tenant_id,asn_id) REFERENCES erp_purchase_asn(tenant_id,id)
```

显式索引：

```text
V43: CREATE INDEX erp_purchase_asn_finding_recent ON erp_purchase_asn_finding(tenant_id,state,changed_at DESC)
```

### `erp_purchase_asn_finding_audit` · [V43](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V43__local_supplier_asn_tracking.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V43]
tenant_id: UUID NOT NULL  [V43]
finding_id: UUID NOT NULL  [V43]
actor_user_id: UUID NOT NULL  [V43]
previous_state: VARCHAR(20) NOT NULL  [V43]
new_state: VARCHAR(20) NOT NULL  [V43]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V43]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,finding_id) REFERENCES erp_purchase_asn_finding(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

### `erp_purchase_asn_scan_run` · [V43](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V43__local_supplier_asn_tracking.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V43]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V43]
actor_user_id: UUID  [V43]
trigger_type: VARCHAR(16) NOT NULL CHECK(trigger_type IN ('MANUAL','SCHEDULED'))  [V43]
matched_count: INTEGER NOT NULL CHECK(matched_count>=0)  [V43]
cleared_count: INTEGER NOT NULL CHECK(cleared_count>=0)  [V43]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V43]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

### `erp_purchase_receipt_qc` · [V44](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V44__local_receipt_quality_returns.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V44]
tenant_id: UUID NOT NULL  [V44]
request_key: UUID NOT NULL  [V44]
purchase_receipt_id: UUID NOT NULL  [V44]
warehouse_id: UUID NOT NULL  [V44]
product_sku_id: UUID NOT NULL  [V44]
inspected_quantity: INTEGER NOT NULL CHECK(inspected_quantity BETWEEN 1 AND 1000000)  [V44]
accepted_quantity: INTEGER NOT NULL CHECK(accepted_quantity>=0)  [V44]
rejected_quantity: INTEGER NOT NULL CHECK(rejected_quantity>=0)  [V44]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V44]
inspected_by: UUID NOT NULL  [V44]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V44]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
UNIQUE(tenant_id,purchase_receipt_id)
CHECK(accepted_quantity+rejected_quantity=inspected_quantity)
FOREIGN KEY(tenant_id,purchase_receipt_id) REFERENCES erp_purchase_receipt(tenant_id,id)
FOREIGN KEY(tenant_id,warehouse_id) REFERENCES erp_local_warehouse(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,inspected_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V44: CREATE INDEX erp_purchase_receipt_qc_recent ON erp_purchase_receipt_qc(tenant_id,created_at DESC,id DESC)
```

### `erp_supplier_return` · [V44](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V44__local_receipt_quality_returns.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V44]
tenant_id: UUID NOT NULL  [V44]
request_key: UUID NOT NULL  [V44]
inspection_id: UUID NOT NULL  [V44]
supplier_id: UUID NOT NULL  [V44]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V44]
reference: VARCHAR(120)  [V44]
status: VARCHAR(16) NOT NULL DEFAULT 'DRAFT' CHECK(status IN ('DRAFT','DISPATCHED','CANCELLED'))  [V44]
created_by: UUID NOT NULL  [V44]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V44]
dispatched_at: TIMESTAMPTZ  [V44]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V44]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
CHECK((status='DISPATCHED' AND dispatched_at IS NOT NULL) OR (status='DRAFT' AND dispatched_at IS NULL) OR status='CANCELLED')
FOREIGN KEY(tenant_id,inspection_id) REFERENCES erp_purchase_receipt_qc(tenant_id,id)
FOREIGN KEY(tenant_id,supplier_id) REFERENCES erp_supplier(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V44: CREATE INDEX erp_supplier_return_qc ON erp_supplier_return(tenant_id,inspection_id,created_at DESC)
```

### `erp_purchase_quality_event` · [V44](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V44__local_receipt_quality_returns.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V44]
tenant_id: UUID NOT NULL  [V44]
inspection_id: UUID NOT NULL  [V44]
return_id: UUID  [V44]
event_type: VARCHAR(24) NOT NULL CHECK(event_type IN ('INSPECTED','RETURN_DRAFTED','RETURN_DISPATCHED','RETURN_CANCELLED'))  [V44]
actor_user_id: UUID NOT NULL  [V44]
quantity: INTEGER NOT NULL CHECK(quantity>=0)  [V44]
note: VARCHAR(300)  [V44]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V44]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,inspection_id) REFERENCES erp_purchase_receipt_qc(tenant_id,id)
FOREIGN KEY(tenant_id,return_id) REFERENCES erp_supplier_return(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V44: CREATE INDEX erp_purchase_quality_event_recent ON erp_purchase_quality_event(tenant_id,inspection_id,created_at DESC)
```

### `erp_purchase_quality_finding` · [V44](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V44__local_receipt_quality_returns.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V44]
tenant_id: UUID NOT NULL  [V44]
inspection_id: UUID NOT NULL  [V44]
rule_code: VARCHAR(32) NOT NULL CHECK(rule_code IN ('QC_REJECTED_PENDING','QC_HOLD_AGED'))  [V44]
state: VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK(state IN ('OPEN','ACKNOWLEDGED','DONE','CLEARED'))  [V44]
last_scan_id: UUID NOT NULL  [V44]
last_seen_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V44]
changed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V44]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,inspection_id,rule_code)
FOREIGN KEY(tenant_id,inspection_id) REFERENCES erp_purchase_receipt_qc(tenant_id,id)
```

### `erp_purchase_quality_finding_audit` · [V44](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V44__local_receipt_quality_returns.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V44]
tenant_id: UUID NOT NULL  [V44]
finding_id: UUID NOT NULL  [V44]
actor_user_id: UUID NOT NULL  [V44]
previous_state: VARCHAR(20) NOT NULL  [V44]
new_state: VARCHAR(20) NOT NULL  [V44]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V44]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,finding_id) REFERENCES erp_purchase_quality_finding(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

### `erp_purchase_quality_scan_run` · [V44](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V44__local_receipt_quality_returns.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V44]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V44]
actor_user_id: UUID  [V44]
trigger_type: VARCHAR(16) NOT NULL CHECK(trigger_type IN ('MANUAL','SCHEDULED'))  [V44]
matched_count: INTEGER NOT NULL CHECK(matched_count>=0)  [V44]
cleared_count: INTEGER NOT NULL CHECK(cleared_count>=0)  [V44]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V44]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

### `erp_purchase_variance` · [V45](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V45__purchase_variances_claims.sql)

字段（17，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V45]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V45]
request_key: UUID NOT NULL  [V45]
purchase_order_id: UUID NOT NULL  [V45]
purchase_order_line_id: UUID NOT NULL  [V45]
asn_id: UUID  [V45]
kind: VARCHAR(24) NOT NULL CHECK(kind IN ('PO_SHORTAGE','ASN_SHORTAGE','OVERAGE_UNPOSTED'))  [V45]
expected_quantity: INTEGER NOT NULL CHECK(expected_quantity BETWEEN 0 AND 1000000)  [V45]
observed_quantity: INTEGER NOT NULL CHECK(observed_quantity BETWEEN 0 AND 2000000)  [V45]
variance_quantity: INTEGER NOT NULL CHECK(variance_quantity BETWEEN 1 AND 1000000)  [V45]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V45]
state: VARCHAR(16) NOT NULL DEFAULT 'OPEN' CHECK(state IN ('OPEN','REVIEWED','CLOSED'))  [V45]
created_by: UUID NOT NULL  [V45]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V45]
reviewed_by: UUID  [V45]
reviewed_at: TIMESTAMPTZ  [V45]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V45]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
CHECK((kind='ASN_SHORTAGE' AND asn_id IS NOT NULL) OR (kind<>'ASN_SHORTAGE' AND asn_id IS NULL))
CHECK((kind IN ('PO_SHORTAGE','ASN_SHORTAGE') AND expected_quantity=observed_quantity+variance_quantity) OR (kind='OVERAGE_UNPOSTED' AND observed_quantity=expected_quantity+variance_quantity))
CHECK((state='OPEN' AND reviewed_by IS NULL AND reviewed_at IS NULL) OR (state IN ('REVIEWED','CLOSED') AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL))
FOREIGN KEY(tenant_id,purchase_order_id,purchase_order_line_id) REFERENCES erp_purchase_order_line(tenant_id,purchase_order_id,id)
FOREIGN KEY(tenant_id,purchase_order_id,purchase_order_line_id,asn_id) REFERENCES erp_purchase_asn(tenant_id,purchase_order_id,purchase_order_line_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V45: CREATE UNIQUE INDEX erp_purchase_variance_one_source ON erp_purchase_variance(tenant_id,purchase_order_line_id,kind,asn_id) NULLS NOT DISTINCT
V45: CREATE INDEX erp_purchase_variance_order_idx ON erp_purchase_variance(tenant_id,purchase_order_id,created_at DESC)
```

### `erp_supplier_claim` · [V45](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V45__purchase_variances_claims.sql)

字段（17，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V45]
tenant_id: UUID NOT NULL REFERENCES tenant(id)  [V45]
request_key: UUID NOT NULL  [V45]
variance_id: UUID  [V45]
inspection_id: UUID  [V45]
purchase_order_id: UUID NOT NULL  [V45]
supplier_id: UUID NOT NULL  [V45]
requested_quantity: INTEGER NOT NULL CHECK(requested_quantity BETWEEN 1 AND 1000000)  [V45]
remedy: VARCHAR(20) NOT NULL CHECK(remedy IN ('REPLACEMENT','CREDIT_REQUEST'))  [V45]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 5 AND 300)  [V45]
status: VARCHAR(16) NOT NULL DEFAULT 'DRAFT' CHECK(status IN ('DRAFT','SUBMITTED','APPROVED','CLOSED','CANCELLED'))  [V45]
created_by: UUID NOT NULL  [V45]
approved_by: UUID  [V45]
approval_at: TIMESTAMPTZ  [V45]
resolution_note: VARCHAR(300)  [V45]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V45]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V45]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
CHECK((variance_id IS NOT NULL AND inspection_id IS NULL) OR (variance_id IS NULL AND inspection_id IS NOT NULL))
CHECK(approved_by IS NULL OR approved_by<>created_by)
CHECK((status IN ('DRAFT','SUBMITTED','CANCELLED') AND approved_by IS NULL AND approval_at IS NULL) OR (status IN ('APPROVED','CLOSED') AND approved_by IS NOT NULL AND approval_at IS NOT NULL))
FOREIGN KEY(tenant_id,variance_id) REFERENCES erp_purchase_variance(tenant_id,id)
FOREIGN KEY(tenant_id,inspection_id) REFERENCES erp_purchase_receipt_qc(tenant_id,id)
FOREIGN KEY(tenant_id,purchase_order_id) REFERENCES erp_purchase_order(tenant_id,id)
FOREIGN KEY(tenant_id,supplier_id) REFERENCES erp_supplier(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,approved_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V45: CREATE UNIQUE INDEX erp_supplier_claim_one_variance ON erp_supplier_claim(tenant_id,variance_id) WHERE variance_id IS NOT NULL
V45: CREATE UNIQUE INDEX erp_supplier_claim_one_inspection ON erp_supplier_claim(tenant_id,inspection_id) WHERE inspection_id IS NOT NULL
V45: CREATE INDEX erp_supplier_claim_order_idx ON erp_supplier_claim(tenant_id,purchase_order_id,created_at DESC)
```

### `erp_supplier_case_audit` · [V45](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V45__purchase_variances_claims.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V45]
tenant_id: UUID NOT NULL  [V45]
variance_id: UUID  [V45]
claim_id: UUID  [V45]
actor_user_id: UUID NOT NULL  [V45]
event_type: VARCHAR(24) NOT NULL CHECK(event_type IN ( 'VARIANCE_REPORTED','VARIANCE_REVIEWED','VARIANCE_CLOSED', 'CLAIM_DRAFTED','CLAIM_SUBMITTED','CLAIM_APPROVED', 'CLAIM_CLOSED','CLAIM_CANCELLED'))  [V45]
note: VARCHAR(300)  [V45]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V45]
```

初始表级约束（列内约束见字段）：

```text
CHECK((variance_id IS NOT NULL AND claim_id IS NULL) OR (variance_id IS NULL AND claim_id IS NOT NULL))
FOREIGN KEY(tenant_id,variance_id) REFERENCES erp_purchase_variance(tenant_id,id)
FOREIGN KEY(tenant_id,claim_id) REFERENCES erp_supplier_claim(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V45: CREATE INDEX erp_supplier_case_audit_recent ON erp_supplier_case_audit(tenant_id,created_at DESC,id DESC)
```

## 财务与结算（26表）

FR-FIN-01/03–07、PAY-01/RPT；来源行原币及结算差异、回转/归属、Maker/Checker，不自动过账。

### `finance_source_event` · [V21](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V21__finance_source_events.sql)

字段（14，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V21]
tenant_id: UUID NOT NULL  [V21]
seller_marketplace_id: UUID NOT NULL  [V21]
source_family: VARCHAR(24) NOT NULL CHECK(source_family IN ('MANUAL','SPAPI_FINANCES'))  [V21]
source_event_key: VARCHAR(200) NOT NULL  [V21]
data_origin: VARCHAR(24) NOT NULL CHECK(data_origin IN ('MANUAL_UNVERIFIED','LIVE'))  [V21]
category: VARCHAR(32) NOT NULL CHECK(category IN ('PRODUCT_SALES','PRODUCT_REFUND','AMAZON_FEE','FBA_FEE','ADJUSTMENT','UNCLASSIFIED'))  [V21]
amount: NUMERIC(20,6) NOT NULL  [V21]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V21]
posted_at: TIMESTAMPTZ NOT NULL  [V21]
external_order_id: VARCHAR(160)  [V21]
source_type: VARCHAR(120) NOT NULL  [V21]
ingested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V21]
created_by: UUID  [V21]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id,source_family,source_event_key)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
CHECK((source_family='MANUAL' AND data_origin='MANUAL_UNVERIFIED' AND created_by IS NOT NULL) OR (source_family='SPAPI_FINANCES' AND data_origin='LIVE' AND created_by IS NULL))
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V60: ADD CONSTRAINT finances_tenant_market_event_v60 UNIQUE(tenant_id,seller_marketplace_id,id)
```

显式索引：

```text
V21: CREATE INDEX finance_event_recent ON finance_source_event (tenant_id,seller_marketplace_id,posted_at DESC,id DESC)
V21: CREATE INDEX finance_event_order_ref ON finance_source_event (tenant_id,seller_marketplace_id,external_order_id) WHERE external_order_id IS NOT NULL
```

触发器定义（函数体见原迁移）：

```text
V113: finance_source_event_epoch_insert_v113 (DO生成；statement-level transition table)
V113: finance_source_event_epoch_update_v113 (DO生成；statement-level transition table)
V113: finance_source_event_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `finance_event_link_review` · [V21](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V21__finance_source_events.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V21]
event_id: UUID NOT NULL  [V21]
order_id: UUID  [V21]
state: VARCHAR(24) NOT NULL CHECK(state IN ('MATCHED','UNMATCHED'))  [V21]
reviewed_by: UUID NOT NULL  [V21]
reviewed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V21]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,event_id)
FOREIGN KEY(tenant_id,event_id) REFERENCES finance_source_event(tenant_id,id)
FOREIGN KEY(tenant_id,order_id) REFERENCES sales_order(tenant_id,id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK((state='MATCHED')=(order_id IS NOT NULL))
```

### `finance_event_review_audit` · [V21](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V21__finance_source_events.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V21]
tenant_id: UUID NOT NULL  [V21]
event_id: UUID NOT NULL  [V21]
actor_user_id: UUID NOT NULL  [V21]
reviewed_order_id: UUID  [V21]
state: VARCHAR(24) NOT NULL CHECK(state IN ('MATCHED','UNMATCHED'))  [V21]
reviewed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V21]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,event_id) REFERENCES finance_source_event(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_order_id) REFERENCES sales_order(tenant_id,id)
CHECK((state='MATCHED')=(reviewed_order_id IS NOT NULL))
```

显式索引：

```text
V21: CREATE INDEX finance_review_history ON finance_event_review_audit (tenant_id,event_id,reviewed_at DESC)
```

### `finance_transaction_breakdown` · [V27](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V27__finances_raw_breakdown_hierarchy.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V27]
event_id: UUID NOT NULL  [V27]
source_path: VARCHAR(96) NOT NULL CHECK(source_path ~ '^[0-9]+([.][0-9]+)*$')  [V27]
parent_path: VARCHAR(96)  [V27]
source_type: VARCHAR(160) NOT NULL  [V27]
original_amount: NUMERIC(20,6)  [V27]
currency_code: CHAR(3) CHECK(currency_code ~ '^[A-Z]{3}$')  [V27]
is_leaf: BOOLEAN NOT NULL  [V27]
ingested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V27]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,event_id,source_path)
FOREIGN KEY(tenant_id,event_id) REFERENCES finance_source_event(tenant_id,id)
CHECK((original_amount IS NULL)=(currency_code IS NULL))
```

显式索引：

```text
V27: CREATE INDEX finance_breakdown_parent_idx ON finance_transaction_breakdown (tenant_id,event_id,parent_path)
```

### `finance_breakdown_rule` · [V28](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V28__finance_breakdown_review_rules.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V28]
tenant_id: UUID NOT NULL  [V28]
seller_marketplace_id: UUID NOT NULL  [V28]
source_type: VARCHAR(160) NOT NULL  [V28]
category: VARCHAR(32) NOT NULL CHECK(category IN ('PRODUCT_SALES','PRODUCT_REFUND','AMAZON_FEE','FBA_FEE','ADJUSTMENT','UNCLASSIFIED'))  [V28]
state: VARCHAR(16) NOT NULL CHECK(state IN ('ACTIVE','INACTIVE'))  [V28]
revision: INTEGER NOT NULL DEFAULT 1 CHECK(revision>0)  [V28]
updated_by: UUID NOT NULL  [V28]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V28]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id,source_type)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,updated_by) REFERENCES membership(tenant_id,user_id)
```

### `finance_breakdown_rule_audit` · [V28](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V28__finance_breakdown_review_rules.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V28]
tenant_id: UUID NOT NULL  [V28]
rule_id: UUID NOT NULL  [V28]
actor_id: UUID NOT NULL  [V28]
action: VARCHAR(16) NOT NULL CHECK(action IN ('CREATED','CHANGED','DEACTIVATED'))  [V28]
previous_category: VARCHAR(32)  [V28]
new_category: VARCHAR(32)  [V28]
previous_state: VARCHAR(16)  [V28]
new_state: VARCHAR(16) NOT NULL  [V28]
revision: INTEGER NOT NULL CHECK(revision>0)  [V28]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V28]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,rule_id) REFERENCES finance_breakdown_rule(tenant_id,id)
FOREIGN KEY(tenant_id,actor_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V28: CREATE INDEX finance_rule_audit_recent ON finance_breakdown_rule_audit(tenant_id,rule_id,occurred_at DESC)
```

### `finance_settlement_statement` · [V30](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V30__settlement_statement_reconciliation.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V30]
tenant_id: UUID NOT NULL  [V30]
seller_marketplace_id: UUID NOT NULL  [V30]
statement_ref: VARCHAR(160) NOT NULL CHECK(statement_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V30]
period_start: TIMESTAMPTZ NOT NULL  [V30]
period_end: TIMESTAMPTZ NOT NULL  [V30]
reported_net: NUMERIC(20,6) NOT NULL  [V30]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V30]
evidence_origin: VARCHAR(32) NOT NULL DEFAULT 'MANUAL_UNVERIFIED' CHECK(evidence_origin = 'MANUAL_UNVERIFIED')  [V30]
created_by: UUID NOT NULL  [V30]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V30]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id,statement_ref)
CHECK(period_end>period_start)
CHECK(period_end<=period_start+interval '93 days')
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V30: CREATE INDEX finance_settlement_recent ON finance_settlement_statement(tenant_id,seller_marketplace_id,created_at DESC)
```

触发器定义（函数体见原迁移）：

```text
V113: finance_settlement_statement_epoch_insert_v113 (DO生成；statement-level transition table)
V113: finance_settlement_statement_epoch_update_v113 (DO生成；statement-level transition table)
V113: finance_settlement_statement_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `finance_settlement_event_link` · [V30](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V30__settlement_statement_reconciliation.sql)

字段（5，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V30]
statement_id: UUID NOT NULL  [V30]
event_id: UUID NOT NULL  [V30]
linked_by: UUID NOT NULL  [V30]
linked_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V30]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,statement_id,event_id)
UNIQUE(tenant_id,event_id)
FOREIGN KEY(tenant_id,statement_id) REFERENCES finance_settlement_statement(tenant_id,id)
FOREIGN KEY(tenant_id,event_id) REFERENCES finance_source_event(tenant_id,id)
FOREIGN KEY(tenant_id,linked_by) REFERENCES membership(tenant_id,user_id)
```

### `finance_settlement_audit` · [V30](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V30__settlement_statement_reconciliation.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V30]
tenant_id: UUID NOT NULL  [V30]
statement_id: UUID NOT NULL  [V30]
event_id: UUID  [V30]
action: VARCHAR(24) NOT NULL CHECK(action IN ('CREATED','EVENT_LINKED','EVENT_UNLINKED'))  [V30]
actor_user_id: UUID NOT NULL  [V30]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V30]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,statement_id) REFERENCES finance_settlement_statement(tenant_id,id)
FOREIGN KEY(tenant_id,event_id) REFERENCES finance_source_event(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
CHECK((action='CREATED')=(event_id IS NULL))
```

显式索引：

```text
V30: CREATE INDEX finance_settlement_audit_recent ON finance_settlement_audit(tenant_id,statement_id,occurred_at DESC)
```

### `finance_transaction_reference` · [V31](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V31__finances_settlement_reference_identifiers.sql)

字段（5，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V31]
event_id: UUID NOT NULL  [V31]
reference_kind: VARCHAR(32) NOT NULL CHECK(reference_kind IN ('SETTLEMENT_ID','DISBURSEMENT_ID','FINANCIAL_EVENT_GROUP_ID'))  [V31]
reference_value: VARCHAR(160) NOT NULL CHECK( reference_value ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$')  [V31]
ingested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V31]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,event_id,reference_kind,reference_value)
FOREIGN KEY(tenant_id,event_id) REFERENCES finance_source_event(tenant_id,id)
```

显式索引：

```text
V31: CREATE INDEX finance_transaction_reference_lookup ON finance_transaction_reference(tenant_id,reference_kind,reference_value,event_id)
```

### `finance_refund_item_review` · [V34](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V34__refund_item_review_evidence.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V34]
event_id: UUID NOT NULL  [V34]
sales_order_id: UUID NOT NULL  [V34]
external_item_id: VARCHAR(160) NOT NULL  [V34]
reviewed_quantity: INTEGER NOT NULL CHECK (reviewed_quantity > 0)  [V34]
disposition: VARCHAR(24) NOT NULL CHECK (disposition IN ('RESTOCKED_CLAIMED','NOT_RESTOCKED','UNKNOWN'))  [V34]
evidence_reference: VARCHAR(160) NOT NULL CHECK (evidence_reference ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V34]
evidence_origin: VARCHAR(24) NOT NULL DEFAULT 'MANUAL_UNVERIFIED' CHECK (evidence_origin='MANUAL_UNVERIFIED')  [V34]
revision: INTEGER NOT NULL DEFAULT 1 CHECK(revision>0)  [V34]
reviewed_by: UUID NOT NULL  [V34]
reviewed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V34]
evidence_revision_v121: bigint NOT NULL DEFAULT nextval('finance_refund_evidence_revision_v121')  [V121; V121: DROP DEFAULT]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,event_id,external_item_id)
FOREIGN KEY(tenant_id,event_id) REFERENCES finance_source_event(tenant_id,id)
FOREIGN KEY(tenant_id,sales_order_id,external_item_id) REFERENCES order_item(tenant_id,sales_order_id,external_item_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V96: ADD CONSTRAINT finance_refund_item_review_full_v96 UNIQUE (tenant_id,event_id,sales_order_id,external_item_id)
V121: ADD COLUMN evidence_revision_v121 bigint NOT NULL DEFAULT nextval('finance_refund_evidence_revision_v121'), ADD CONSTRAINT refund_item_evidence_revision_v121_positive CHECK(evidence_revision_v121>0)
V121: ALTER COLUMN evidence_revision_v121 DROP DEFAULT
```

显式索引：

```text
V34: CREATE INDEX finance_refund_review_order_idx ON finance_refund_item_review(tenant_id,sales_order_id,external_item_id)
```

触发器定义（函数体见原迁移）：

```text
V121: CREATE TRIGGER refund_item_evidence_revision_v121 BEFORE INSERT OR UPDATE ON finance_refund_item_review FOR EACH ROW EXECUTE FUNCTION assign_refund_evidence_revision_v121()
```

### `finance_refund_review_audit` · [V34](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V34__refund_item_review_evidence.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V34]
tenant_id: UUID NOT NULL  [V34]
event_id: UUID NOT NULL  [V34]
sales_order_id: UUID NOT NULL  [V34]
external_item_id: VARCHAR(160) NOT NULL  [V34]
actor_user_id: UUID NOT NULL  [V34]
action: VARCHAR(24) NOT NULL CHECK(action IN ('CREATED','UPDATED','WITHDRAWN'))  [V34]
reviewed_quantity: INTEGER NOT NULL CHECK(reviewed_quantity>0)  [V34]
disposition: VARCHAR(24) NOT NULL CHECK(disposition IN ('RESTOCKED_CLAIMED','NOT_RESTOCKED','UNKNOWN'))  [V34]
evidence_reference: VARCHAR(160) NOT NULL  [V34]
revision: INTEGER NOT NULL CHECK(revision>0)  [V34]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V34]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,event_id) REFERENCES finance_source_event(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V34: CREATE INDEX finance_refund_review_audit_recent_idx ON finance_refund_review_audit(tenant_id,event_id,occurred_at DESC,id DESC)
```

### `finance_refund_amount_allocation` · [V35](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V35__refund_amount_item_attribution.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V35]
event_id: UUID NOT NULL  [V35]
external_item_id: VARCHAR(160) NOT NULL  [V35]
signed_amount: NUMERIC(20,6) NOT NULL CHECK(signed_amount <> 0)  [V35]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V35]
reason_reference: VARCHAR(160) NOT NULL CHECK(reason_reference ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V35]
revision: INTEGER NOT NULL CHECK(revision > 0)  [V35]
reviewed_by: UUID NOT NULL  [V35]
reviewed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V35]
evidence_revision_v121: bigint NOT NULL DEFAULT nextval('finance_refund_evidence_revision_v121')  [V121; V121: DROP DEFAULT]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id,event_id,external_item_id)
FOREIGN KEY (tenant_id,event_id,external_item_id) REFERENCES finance_refund_item_review(tenant_id,event_id,external_item_id)
FOREIGN KEY (tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V121: ADD COLUMN evidence_revision_v121 bigint NOT NULL DEFAULT nextval('finance_refund_evidence_revision_v121'), ADD CONSTRAINT refund_amount_evidence_revision_v121_positive CHECK(evidence_revision_v121>0)
V121: ALTER COLUMN evidence_revision_v121 DROP DEFAULT
```

触发器定义（函数体见原迁移）：

```text
V121: CREATE TRIGGER refund_amount_evidence_revision_v121 BEFORE INSERT OR UPDATE ON finance_refund_amount_allocation FOR EACH ROW EXECUTE FUNCTION assign_refund_evidence_revision_v121()
```

### `finance_refund_amount_allocation_audit` · [V35](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V35__refund_amount_item_attribution.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V35]
tenant_id: UUID NOT NULL  [V35]
event_id: UUID NOT NULL  [V35]
external_item_id: VARCHAR(160) NOT NULL  [V35]
action: VARCHAR(24) NOT NULL CHECK(action IN ('CREATED','UPDATED','WITHDRAWN'))  [V35]
signed_amount: NUMERIC(20,6) NOT NULL  [V35]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V35]
reason_reference: VARCHAR(160) NOT NULL  [V35]
revision: INTEGER NOT NULL CHECK(revision>0)  [V35]
actor_user_id: UUID NOT NULL  [V35]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V35]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,event_id) REFERENCES finance_source_event(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V35: CREATE INDEX finance_refund_amount_audit_recent ON finance_refund_amount_allocation_audit(tenant_id,event_id,occurred_at DESC,id DESC)
```

### `spapi_settlement_report` · [V54](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V54__settlement_report_staging.sql)

字段（16，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V54]
tenant_id: UUID NOT NULL  [V54]
seller_marketplace_id: UUID NOT NULL  [V54]
amazon_report_id: VARCHAR(160) NOT NULL  [V54]
report_document_id: VARCHAR(256) NOT NULL  [V54]
report_type: VARCHAR(96) NOT NULL CHECK (report_type='GET_V2_SETTLEMENT_REPORT_DATA_FLAT_FILE_V2')  [V54]
state: VARCHAR(20) NOT NULL CHECK (state='IMPORTED')  [V54]
source_origin: VARCHAR(12) NOT NULL CHECK (source_origin='LIVE')  [V54]
document_sha256: CHAR(64) NOT NULL CHECK (document_sha256 ~ '^[0-9a-f]{64}$')  [V54]
settlement_reference: VARCHAR(160) NOT NULL  [V54]
statement_currency: CHAR(3) NOT NULL CHECK (statement_currency ~ '^[A-Z]{3}$')  [V54]
declared_net: NUMERIC(20,6)  [V54]
line_count: INTEGER NOT NULL CHECK (line_count BETWEEN 1 AND 10000)  [V54]
imported_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V54]
report_grant_revision: BIGINT  [V116]
report_role_revision: BIGINT  [V116]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id,id)
UNIQUE (tenant_id,seller_marketplace_id,amazon_report_id)
UNIQUE (tenant_id,seller_marketplace_id,report_document_id)
FOREIGN KEY (tenant_id,seller_marketplace_id) REFERENCES seller_marketplace (tenant_id,id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V58: ADD CONSTRAINT settlement_report_tenant_market_id_v58 UNIQUE(tenant_id,seller_marketplace_id,id)
V116: ADD COLUMN report_grant_revision BIGINT, ADD COLUMN report_role_revision BIGINT, ADD CONSTRAINT settlement_report_revision_pair_v116 CHECK ( (report_grant_revision IS NULL AND report_role_revision IS NULL) OR (report_grant_revision IS NOT NULL AND report_role_revision IS NOT NULL AND report_grant_revision>0 AND report_role_revision>0))
```

显式索引：

```text
V54: CREATE INDEX spapi_settlement_report_recent_v54 ON spapi_settlement_report(tenant_id,seller_marketplace_id,imported_at DESC)
V94: CREATE UNIQUE INDEX settlement_report_mp_pk_v94 ON spapi_settlement_report(tenant_id,seller_marketplace_id,id)
```

触发器定义（函数体见原迁移）：

```text
V102: CREATE TRIGGER finance_settlement_report_identity_guard_trigger_v102 BEFORE UPDATE OR DELETE ON spapi_settlement_report FOR EACH ROW EXECUTE FUNCTION finance_settlement_report_identity_immutable_v102()
V116: CREATE TRIGGER spapi_report_revision_immutable_v116 BEFORE UPDATE OF report_grant_revision,report_role_revision ON spapi_settlement_report FOR EACH ROW EXECUTE FUNCTION spapi_freeze_report_auth_revision_v116()
V113: spapi_settlement_report_epoch_insert_v113 (DO生成；statement-level transition table)
V113: spapi_settlement_report_epoch_update_v113 (DO生成；statement-level transition table)
V113: spapi_settlement_report_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `spapi_settlement_report_line` · [V54](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V54__settlement_report_staging.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V54]
report_id: UUID NOT NULL  [V54]
line_number: INTEGER NOT NULL CHECK(line_number BETWEEN 1 AND 10000)  [V54]
transaction_type: VARCHAR(100)  [V54]
amount_type: VARCHAR(100)  [V54]
amount_description: VARCHAR(160)  [V54]
external_order_id: VARCHAR(160)  [V54]
signed_amount: NUMERIC(20,6) NOT NULL  [V54]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V54]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id,report_id,line_number)
FOREIGN KEY (tenant_id,report_id) REFERENCES spapi_settlement_report(tenant_id,id)
```

触发器定义（函数体见原迁移）：

```text
V95: CREATE TRIGGER finance_settlement_line_linked_immutable_trigger_v95 BEFORE UPDATE OR DELETE ON spapi_settlement_report_line FOR EACH ROW EXECUTE FUNCTION finance_settlement_line_linked_immutable_v95()
```

### `finance_settlement_source_review` · [V56](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V56__settlement_source_maker_checker.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V56]
report_id: UUID NOT NULL  [V56]
seller_marketplace_id: UUID NOT NULL  [V56]
state: VARCHAR(16) NOT NULL CHECK(state IN ('PENDING','APPROVED','REJECTED'))  [V56]
source_state: VARCHAR(48) NOT NULL  [V56]
evidence_sha256: CHAR(64) NOT NULL CHECK(evidence_sha256 ~ '^[0-9a-f]{64}$')  [V56]
requested_by: UUID NOT NULL  [V56]
requested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V56]
decided_by: UUID  [V56]
decided_at: TIMESTAMPTZ  [V56]
version: INTEGER NOT NULL DEFAULT 1 CHECK(version>0)  [V56]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,report_id)
FOREIGN KEY(tenant_id,report_id) REFERENCES spapi_settlement_report(tenant_id,id)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,decided_by) REFERENCES membership(tenant_id,user_id)
CHECK((state='PENDING')=(decided_by IS NULL AND decided_at IS NULL))
CHECK(decided_by IS NULL OR decided_by<>requested_by)
```

### `finance_settlement_source_review_audit` · [V56](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V56__settlement_source_maker_checker.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V56]
tenant_id: UUID NOT NULL  [V56]
report_id: UUID NOT NULL  [V56]
review_version: INTEGER NOT NULL CHECK(review_version>0)  [V56]
action: VARCHAR(24) NOT NULL CHECK(action IN ('REQUESTED','REOPENED','APPROVED','REJECTED'))  [V56]
source_state: VARCHAR(48) NOT NULL  [V56]
evidence_sha256: CHAR(64) NOT NULL CHECK(evidence_sha256 ~ '^[0-9a-f]{64}$')  [V56]
actor_user_id: UUID NOT NULL  [V56]
reason: VARCHAR(500) NOT NULL CHECK(length(trim(reason)) BETWEEN 10 AND 500)  [V56]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V56]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,report_id) REFERENCES finance_settlement_source_review(tenant_id,report_id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V56: CREATE INDEX finance_settlement_source_review_audit_recent ON finance_settlement_source_review_audit(tenant_id,report_id,occurred_at DESC,id)
```

### `finance_item_allocation_review` · [V60](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V60__finances_order_item_allocation.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V60]
seller_marketplace_id: UUID NOT NULL  [V60]
event_id: UUID NOT NULL  [V60]
order_id: UUID NOT NULL  [V60]
state: VARCHAR(16) NOT NULL DEFAULT 'DRAFT' CHECK(state IN ('DRAFT','PENDING','APPROVED','REJECTED'))  [V60]
evidence_sha256: CHAR(64) NOT NULL CHECK(evidence_sha256 ~ '^[0-9a-f]{64}$')  [V60]
version: INTEGER NOT NULL DEFAULT 1 CHECK(version>0)  [V60]
requested_by: UUID NOT NULL  [V60]
requested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V60]
approved_by: UUID  [V60]
approved_at: TIMESTAMPTZ  [V60]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,event_id)
UNIQUE(tenant_id,event_id,order_id)
FOREIGN KEY(tenant_id,seller_marketplace_id,event_id) REFERENCES finance_source_event(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,seller_marketplace_id,order_id) REFERENCES sales_order(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,approved_by) REFERENCES membership(tenant_id,user_id)
CHECK(approved_by IS NULL OR approved_by<>requested_by)
CHECK ((state IN ('DRAFT','PENDING'))=(approved_at IS NULL AND approved_by IS NULL))
```

显式索引：

```text
V60: CREATE INDEX finance_item_allocation_order_v60 ON finance_item_allocation_review(tenant_id,order_id,state)
```

### `finance_item_allocation_line` · [V60](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V60__finances_order_item_allocation.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V60]
event_id: UUID NOT NULL  [V60]
order_id: UUID NOT NULL  [V60]
external_item_id: VARCHAR(160) NOT NULL  [V60]
category: VARCHAR(32) NOT NULL CHECK(category IN ('PRODUCT_SALES','AMAZON_FEE','FBA_FEE'))  [V60]
signed_amount: NUMERIC(20,6) NOT NULL CHECK(signed_amount<>0)  [V60]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V60]
evidence_reference: VARCHAR(160) NOT NULL CHECK(evidence_reference ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V60]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,event_id,external_item_id,category)
FOREIGN KEY(tenant_id,event_id,order_id) REFERENCES finance_item_allocation_review(tenant_id,event_id,order_id)
FOREIGN KEY(tenant_id,order_id,external_item_id) REFERENCES order_item(tenant_id,sales_order_id,external_item_id)
```

### `finance_item_allocation_audit` · [V60](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V60__finances_order_item_allocation.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V60]
tenant_id: UUID NOT NULL  [V60]
event_id: UUID NOT NULL  [V60]
version: INTEGER NOT NULL CHECK(version>0)  [V60]
actor_user_id: UUID NOT NULL  [V60]
action: VARCHAR(24) NOT NULL CHECK(action IN ('DRAFT_CREATED','LINE_SAVED','LINE_WITHDRAWN', 'SUBMITTED','APPROVED','REJECTED','REOPENED'))  [V60]
item_id: VARCHAR(160)  [V60]
category: VARCHAR(32)  [V60]
signed_amount: NUMERIC(20,6)  [V60]
reason: VARCHAR(500) NOT NULL CHECK(length(trim(reason)) BETWEEN 10 AND 500)  [V60]
evidence_sha256: CHAR(64) NOT NULL CHECK(evidence_sha256 ~ '^[0-9a-f]{64}$')  [V60]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V60]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,event_id) REFERENCES finance_item_allocation_review(tenant_id,event_id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V60: CREATE INDEX finance_item_allocation_audit_recent_v60 ON finance_item_allocation_audit(tenant_id,event_id,occurred_at DESC,id)
```

### `finance_refund_recovery_review` · [V61](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V61__refund_recovery_review.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V61]
seller_marketplace_id: UUID NOT NULL  [V61]
event_id: UUID NOT NULL  [V61]
sales_order_id: UUID NOT NULL  [V61]
state: VARCHAR(16) NOT NULL CHECK(state IN ('PENDING','REVIEWED','REJECTED'))  [V61]
source_evidence_sha256: CHAR(64) NOT NULL CHECK(source_evidence_sha256 ~ '^[0-9a-f]{64}$')  [V61]
evidence_origin: VARCHAR(24) NOT NULL DEFAULT 'MANUAL_UNVERIFIED' CHECK(evidence_origin='MANUAL_UNVERIFIED')  [V61]
revision: INTEGER NOT NULL DEFAULT 1 CHECK(revision>0)  [V61]
requested_by: UUID NOT NULL  [V61]
requested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V61]
decided_by: UUID  [V61]
decided_at: TIMESTAMPTZ  [V61]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,event_id)
UNIQUE(tenant_id,event_id,sales_order_id)
FOREIGN KEY(tenant_id,seller_marketplace_id,event_id) REFERENCES finance_source_event(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,seller_marketplace_id,sales_order_id) REFERENCES sales_order(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,decided_by) REFERENCES membership(tenant_id,user_id)
CHECK(requested_by IS DISTINCT FROM decided_by)
CHECK((state='PENDING')=(decided_by IS NULL AND decided_at IS NULL))
```

显式索引：

```text
V61: CREATE INDEX finance_refund_recovery_order_v61 ON finance_refund_recovery_review(tenant_id,seller_marketplace_id,sales_order_id)
```

### `finance_refund_recovery_audit` · [V61](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V61__refund_recovery_review.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V61]
tenant_id: UUID NOT NULL  [V61]
event_id: UUID NOT NULL  [V61]
revision: INTEGER NOT NULL CHECK(revision>0)  [V61]
actor_user_id: UUID NOT NULL  [V61]
action: VARCHAR(24) NOT NULL CHECK(action IN ('REQUESTED','REOPENED','REVIEWED','REJECTED'))  [V61]
source_evidence_sha256: CHAR(64) NOT NULL CHECK(source_evidence_sha256 ~ '^[0-9a-f]{64}$')  [V61]
reason: VARCHAR(500) NOT NULL CHECK(length(btrim(reason)) BETWEEN 10 AND 500)  [V61]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V61]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,event_id) REFERENCES finance_refund_recovery_review(tenant_id,event_id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V61: CREATE INDEX finance_refund_recovery_audit_recent_v61 ON finance_refund_recovery_audit(tenant_id,event_id,occurred_at DESC,id)
```

### `finance_settlement_category_mapping_v124` · [V124](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V124__settlement_category_mapping_draft.sql)

字段（6，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: uuid NOT NULL  [V124]
report_id: uuid NOT NULL  [V124]
mapping_sha256: char(64) NOT NULL CHECK(mapping_sha256 ~ '^[0-9a-f]{64}$')  [V124]
canonical_payload: text NOT NULL CHECK(length(canonical_payload) BETWEEN 1 AND 85000)  [V124]
created_by: uuid NOT NULL  [V124]
created_at: timestamptz NOT NULL DEFAULT clock_timestamp()  [V124]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,report_id,mapping_sha256)
FOREIGN KEY(tenant_id,report_id) REFERENCES spapi_settlement_report(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
CHECK(mapping_sha256=encode(sha256(convert_to(canonical_payload,'UTF8')),'hex'))
```

触发器定义（函数体见原迁移）：

```text
V124: CREATE TRIGGER settlement_category_mapping_immutable_v124 BEFORE UPDATE OR DELETE ON finance_settlement_category_mapping_v124 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_immutable_v106()
```

### `finance_settlement_category_request_v125` · [V125](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V125__settlement_category_independent_review.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: uuid NOT NULL  [V125]
report_id: uuid NOT NULL  [V125]
mapping_sha256: char(64) NOT NULL  [V125]
evidence_sha256: char(64) NOT NULL CHECK(evidence_sha256 ~ '^[0-9a-f]{64}$')  [V125]
requested_by: uuid NOT NULL  [V125]
request_reason: varchar(500) NOT NULL CHECK(length(btrim(request_reason)) BETWEEN 10 AND 500)  [V125]
requested_at: timestamptz NOT NULL DEFAULT clock_timestamp()  [V125]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,report_id,mapping_sha256,evidence_sha256)
UNIQUE(tenant_id,report_id,mapping_sha256,evidence_sha256,requested_by)
FOREIGN KEY(tenant_id,report_id,mapping_sha256) REFERENCES finance_settlement_category_mapping_v124(tenant_id,report_id,mapping_sha256)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
```

触发器定义（函数体见原迁移）：

```text
V125: CREATE TRIGGER settlement_category_request_immutable_v125 BEFORE UPDATE OR DELETE ON finance_settlement_category_request_v125 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_immutable_v106()
```

### `finance_settlement_category_approval_v125` · [V125](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V125__settlement_category_independent_review.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: uuid NOT NULL  [V125]
report_id: uuid NOT NULL  [V125]
mapping_sha256: char(64) NOT NULL  [V125]
evidence_sha256: char(64) NOT NULL  [V125]
requested_by: uuid NOT NULL  [V125]
approved_by: uuid NOT NULL  [V125]
approval_reason: varchar(500) NOT NULL CHECK(length(btrim(approval_reason)) BETWEEN 10 AND 500)  [V125]
approved_at: timestamptz NOT NULL DEFAULT clock_timestamp()  [V125]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,report_id,mapping_sha256,evidence_sha256)
FOREIGN KEY(tenant_id,report_id,mapping_sha256,evidence_sha256,requested_by) REFERENCES finance_settlement_category_request_v125(tenant_id,report_id,mapping_sha256,evidence_sha256,requested_by)
FOREIGN KEY(tenant_id,approved_by) REFERENCES membership(tenant_id,user_id)
CHECK(requested_by<>approved_by)
```

触发器定义（函数体见原迁移）：

```text
V125: CREATE TRIGGER settlement_category_approval_immutable_v125 BEFORE UPDATE OR DELETE ON finance_settlement_category_approval_v125 FOR EACH ROW EXECUTE FUNCTION finance_sale_lot_immutable_v106()
```

## 广告（7表）

FR-ADS-01/02/SHOP-04；Profile独立，费用/归因/真实收费区分，原币和外证保留。

### `finance_ad_spend_reference` · [V36](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V36__manual_ad_spend_sku_attribution.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V36]
tenant_id: UUID NOT NULL  [V36]
seller_marketplace_id: UUID NOT NULL  [V36]
source_key: VARCHAR(160) NOT NULL CHECK(source_key ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V36]
campaign_reference: VARCHAR(160) NOT NULL CHECK(campaign_reference ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$')  [V36]
business_date: DATE NOT NULL  [V36]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V36]
spend_amount: NUMERIC(20,6) NOT NULL CHECK(spend_amount>=0)  [V36]
evidence_origin: VARCHAR(24) NOT NULL DEFAULT 'MANUAL_UNVERIFIED' CHECK(evidence_origin='MANUAL_UNVERIFIED')  [V36]
created_by: UUID NOT NULL  [V36]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V36]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id,source_key)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V36: CREATE INDEX finance_ad_spend_recent_idx ON finance_ad_spend_reference(tenant_id,seller_marketplace_id,business_date DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V113: finance_ad_spend_reference_epoch_insert_v113 (DO生成；statement-level transition table)
V113: finance_ad_spend_reference_epoch_update_v113 (DO生成；statement-level transition table)
V113: finance_ad_spend_reference_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `finance_ad_spend_sku_attribution` · [V36](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V36__manual_ad_spend_sku_attribution.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V36]
source_id: UUID NOT NULL  [V36]
product_sku_id: UUID NOT NULL  [V36]
basis_points: INTEGER NOT NULL CHECK(basis_points BETWEEN 1 AND 10000)  [V36]
evidence_reference: VARCHAR(160) NOT NULL CHECK(evidence_reference ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V36]
revision: INTEGER NOT NULL CHECK(revision>0)  [V36]
reviewed_by: UUID NOT NULL  [V36]
reviewed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V36]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,source_id,product_sku_id)
FOREIGN KEY(tenant_id,source_id) REFERENCES finance_ad_spend_reference(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
```

### `finance_ad_spend_attribution_audit` · [V36](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V36__manual_ad_spend_sku_attribution.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V36]
tenant_id: UUID NOT NULL  [V36]
source_id: UUID NOT NULL  [V36]
product_sku_id: UUID NOT NULL  [V36]
action: VARCHAR(24) NOT NULL CHECK(action IN ('CREATED','UPDATED','WITHDRAWN'))  [V36]
basis_points: INTEGER NOT NULL CHECK(basis_points BETWEEN 1 AND 10000)  [V36]
evidence_reference: VARCHAR(160) NOT NULL  [V36]
revision: INTEGER NOT NULL CHECK(revision>0)  [V36]
actor_user_id: UUID NOT NULL  [V36]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V36]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,source_id) REFERENCES finance_ad_spend_reference(tenant_id,id)
FOREIGN KEY(tenant_id,product_sku_id) REFERENCES product_sku(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V36: CREATE INDEX finance_ad_spend_attribution_history ON finance_ad_spend_attribution_audit(tenant_id,source_id,occurred_at DESC,id DESC)
```

### `ads_profile_reference` · [V64](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V64__ads_offline_report_source.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V64]
tenant_id: UUID NOT NULL  [V64]
seller_marketplace_id: UUID NOT NULL  [V64]
profile_reference: VARCHAR(80) NOT NULL CHECK(length(btrim(profile_reference)) BETWEEN 3 AND 80)  [V64]
origin: VARCHAR(24) NOT NULL CHECK(origin IN ('MOCK','MANUAL_UNVERIFIED'))  [V64]
authorization_status: VARCHAR(24) NOT NULL DEFAULT 'NOT_AUTHORIZED' CHECK(authorization_status='NOT_AUTHORIZED')  [V64]
created_by: UUID NOT NULL  [V64]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V64]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id,id)
UNIQUE(tenant_id,profile_reference)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V64: CREATE INDEX ads_profile_marketplace_v64 ON ads_profile_reference(tenant_id,seller_marketplace_id)
```

### `ads_report_import` · [V64](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V64__ads_offline_report_source.sql)

字段（18，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V64]
tenant_id: UUID NOT NULL  [V64]
seller_marketplace_id: UUID NOT NULL  [V64]
profile_id: UUID NOT NULL  [V64]
report_reference: VARCHAR(160) NOT NULL CHECK(report_reference ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V64]
report_sha256: CHAR(64) NOT NULL CHECK(report_sha256 ~ '^[0-9a-f]{64}$')  [V64]
report_type: VARCHAR(32) NOT NULL DEFAULT 'SP_CAMPAIGN_DAILY' CHECK(report_type='SP_CAMPAIGN_DAILY')  [V64]
evidence_origin: VARCHAR(24) NOT NULL CHECK(evidence_origin IN ('MOCK','MANUAL_UNVERIFIED'))  [V64]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V64]
from_date: DATE NOT NULL  [V64]
through_date: DATE NOT NULL  [V64]
row_count: INTEGER NOT NULL CHECK(row_count BETWEEN 1 AND 200)  [V64]
state: VARCHAR(24) NOT NULL DEFAULT 'STAGED' CHECK(state IN ('STAGED','REVIEWED_UNVERIFIED','REJECTED'))  [V64]
imported_by: UUID NOT NULL  [V64]
imported_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V64]
reviewed_by: UUID  [V64]
reviewed_at: TIMESTAMPTZ  [V64]
review_note: VARCHAR(500)  [V64]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id,profile_id,report_reference)
FOREIGN KEY(tenant_id,seller_marketplace_id,profile_id) REFERENCES ads_profile_reference(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,imported_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK(from_date<=through_date AND through_date<=from_date+30)
CHECK( (state='STAGED' AND reviewed_by IS NULL AND reviewed_at IS NULL AND review_note IS NULL) OR (state<>'STAGED' AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND length(btrim(review_note)) BETWEEN 10 AND 500 AND reviewed_by<>imported_by) )
```

显式索引：

```text
V64: CREATE INDEX ads_report_recent_v64 ON ads_report_import(tenant_id,seller_marketplace_id,imported_at DESC,id DESC)
```

触发器定义（函数体见原迁移）：

```text
V113: ads_report_import_epoch_insert_v113 (DO生成；statement-level transition table)
V113: ads_report_import_epoch_update_v113 (DO生成；statement-level transition table)
V113: ads_report_import_epoch_delete_v113 (DO生成；statement-level transition table)
```

### `ads_report_cost_row` · [V64](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V64__ads_offline_report_source.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V64]
batch_id: UUID NOT NULL  [V64]
row_number: INTEGER NOT NULL CHECK(row_number BETWEEN 1 AND 200)  [V64]
business_date: DATE NOT NULL  [V64]
campaign_reference: VARCHAR(160) NOT NULL CHECK(campaign_reference ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$')  [V64]
spend_amount: NUMERIC(20,6) NOT NULL CHECK(spend_amount>=0)  [V64]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V64]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,batch_id,row_number)
UNIQUE(tenant_id,batch_id,business_date,campaign_reference)
FOREIGN KEY(tenant_id,batch_id) REFERENCES ads_report_import(tenant_id,id)
```

### `ads_report_reviewed_cost` · [V64](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V64__ads_offline_report_source.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V64]
seller_marketplace_id: UUID NOT NULL  [V64]
profile_id: UUID NOT NULL  [V64]
business_date: DATE NOT NULL  [V64]
campaign_reference: VARCHAR(160) NOT NULL  [V64]
batch_id: UUID NOT NULL  [V64]
row_number: INTEGER NOT NULL  [V64]
spend_amount: NUMERIC(20,6) NOT NULL CHECK(spend_amount>=0)  [V64]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V64]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,profile_id,business_date,campaign_reference)
FOREIGN KEY(tenant_id,seller_marketplace_id,profile_id) REFERENCES ads_profile_reference(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,batch_id,row_number) REFERENCES ads_report_cost_row(tenant_id,batch_id,row_number)
```

显式索引：

```text
V64: CREATE INDEX ads_reviewed_recent_v64 ON ads_report_reviewed_cost(tenant_id,seller_marketplace_id,business_date DESC)
```

## 资金（4表）

FR-PAY-01/FIN-04/05；银行凭证、FX及到账敏感；手工对照不等于认证，拆并守恒。

### `bank_payout_import_batch` · [V57](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V57__manual_bank_payout_observation.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V57]
tenant_id: UUID NOT NULL  [V57]
seller_marketplace_id: UUID NOT NULL  [V57]
statement_ref: VARCHAR(160) NOT NULL CHECK(statement_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V57]
file_sha256: CHAR(64) NOT NULL CHECK(file_sha256 ~ '^[0-9a-f]{64}$')  [V57]
source_origin: VARCHAR(24) NOT NULL DEFAULT 'MANUAL_UNVERIFIED' CHECK(source_origin='MANUAL_UNVERIFIED')  [V57]
line_count: INTEGER NOT NULL CHECK(line_count BETWEEN 1 AND 50)  [V57]
imported_by: UUID NOT NULL  [V57]
imported_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V57]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id,statement_ref)
UNIQUE(tenant_id,seller_marketplace_id,file_sha256)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,imported_by) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V59: ADD CONSTRAINT bank_payout_import_tenant_market_id_v59 UNIQUE(tenant_id,seller_marketplace_id,id)
```

### `bank_payout_observation` · [V57](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V57__manual_bank_payout_observation.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V57]
tenant_id: UUID NOT NULL  [V57]
seller_marketplace_id: UUID NOT NULL  [V57]
batch_id: UUID NOT NULL  [V57]
row_number: INTEGER NOT NULL CHECK(row_number BETWEEN 1 AND 50)  [V57]
entry_ref: VARCHAR(160) NOT NULL CHECK(entry_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V57]
settlement_ref: VARCHAR(160) NOT NULL CHECK(settlement_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{7,159}$')  [V57]
value_date: DATE NOT NULL  [V57]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V57]
credit_amount: NUMERIC(20,6) NOT NULL CHECK(credit_amount>0)  [V57]
withheld_fee: NUMERIC(20,6) NOT NULL DEFAULT 0 CHECK(withheld_fee>=0)  [V57]
declared_fx_rate: NUMERIC(20,8) CHECK(declared_fx_rate>0)  [V57]
evidence_origin: VARCHAR(24) NOT NULL DEFAULT 'MANUAL_UNVERIFIED' CHECK(evidence_origin='MANUAL_UNVERIFIED')  [V57]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,batch_id,row_number)
UNIQUE(tenant_id,seller_marketplace_id,entry_ref)
FOREIGN KEY(tenant_id,batch_id) REFERENCES bank_payout_import_batch(tenant_id,id)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V58: ADD CONSTRAINT bank_payout_tenant_market_id_v58 UNIQUE(tenant_id,seller_marketplace_id,id)
V59: ADD CONSTRAINT bank_payout_observation_batch_market_fk_v59 FOREIGN KEY(tenant_id,seller_marketplace_id,batch_id) REFERENCES bank_payout_import_batch(tenant_id,seller_marketplace_id,id)
```

显式索引：

```text
V57: CREATE INDEX bank_payout_observation_ref_v57 ON bank_payout_observation(tenant_id,seller_marketplace_id,settlement_ref)
```

### `bank_payout_manual_review` · [V58](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V58__bank_payout_manual_review.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V58]
seller_marketplace_id: UUID NOT NULL  [V58]
report_id: UUID NOT NULL  [V58]
payout_entry_id: UUID NOT NULL  [V58]
state: VARCHAR(16) NOT NULL CHECK(state IN ('PENDING','REVIEWED','REJECTED'))  [V58]
evidence_sha256: CHAR(64) NOT NULL CHECK(evidence_sha256 ~ '^[0-9a-f]{64}$')  [V58]
requested_by: UUID NOT NULL  [V58]
requested_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V58]
reviewed_by: UUID  [V58]
reviewed_at: TIMESTAMPTZ  [V58]
version: INTEGER NOT NULL DEFAULT 1 CHECK(version>0)  [V58]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,report_id)
UNIQUE(tenant_id,payout_entry_id)
FOREIGN KEY(tenant_id,seller_marketplace_id,report_id) REFERENCES spapi_settlement_report(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,seller_marketplace_id,payout_entry_id) REFERENCES bank_payout_observation(tenant_id,seller_marketplace_id,id)
FOREIGN KEY(tenant_id,requested_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK((state='PENDING')=(reviewed_by IS NULL AND reviewed_at IS NULL))
CHECK(reviewed_by IS NULL OR reviewed_by<>requested_by)
```

### `bank_payout_manual_review_audit` · [V58](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V58__bank_payout_manual_review.sql)

字段（9，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V58]
tenant_id: UUID NOT NULL  [V58]
report_id: UUID NOT NULL  [V58]
review_version: INTEGER NOT NULL CHECK(review_version>0)  [V58]
actor_user_id: UUID NOT NULL  [V58]
action: VARCHAR(20) NOT NULL CHECK(action IN ('REQUESTED','REOPENED','REVIEWED','REJECTED'))  [V58]
evidence_sha256: CHAR(64) NOT NULL CHECK(evidence_sha256 ~ '^[0-9a-f]{64}$')  [V58]
reason: VARCHAR(500) NOT NULL CHECK(length(trim(reason)) BETWEEN 10 AND 500)  [V58]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V58]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,report_id) REFERENCES bank_payout_manual_review(tenant_id,report_id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V58: CREATE INDEX bank_payout_manual_audit_latest_v58 ON bank_payout_manual_review_audit(tenant_id,report_id,occurred_at DESC,id)
```

## 利润报表（4表）

FR-FIN-02/06、RPT-01–04；冻结cohort及捕获行，指纹非外证，禁止历史覆盖。

### `finance_profit_report_job` · [V62](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V62__profit_report_snapshot_jobs.sql)

字段（19，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
request_key: UUID NOT NULL  [V62]
id: UUID PRIMARY KEY  [V62]
tenant_id: UUID NOT NULL  [V62]
seller_marketplace_id: UUID NOT NULL  [V62]
created_by: UUID NOT NULL  [V62]
period_after: DATE NOT NULL  [V62]
period_before: DATE NOT NULL  [V62]
currency_code: CHAR(3) NOT NULL CHECK(currency_code ~ '^[A-Z]{3}$')  [V62]
state: VARCHAR(16) NOT NULL DEFAULT 'READY' CHECK(state IN ('READY','RETRY','SUCCEEDED','PAUSED'))  [V62]
total_orders: INTEGER NOT NULL CHECK(total_orders BETWEEN 0 AND 5000)  [V62]
processed_orders: INTEGER NOT NULL DEFAULT 0 CHECK(processed_orders>=0 AND processed_orders<=total_orders)  [V62]
retry_count: INTEGER NOT NULL DEFAULT 0 CHECK(retry_count BETWEEN 0 AND 5)  [V62]
failure_code: VARCHAR(48)  [V62]
next_retry_at: TIMESTAMPTZ  [V62]
manual_ads_reference: NUMERIC(20,6) NOT NULL DEFAULT 0  [V62]
manual_ads_count: BIGINT NOT NULL DEFAULT 0 CHECK(manual_ads_count>=0)  [V62]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V62]
completed_at: TIMESTAMPTZ  [V62]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V62]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,seller_marketplace_id,request_key)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
CHECK(period_before>period_after AND period_before<=period_after+92)
CHECK((state='SUCCEEDED')=(completed_at IS NOT NULL))
CHECK(state<>'SUCCEEDED' OR processed_orders=total_orders)
```

显式索引：

```text
V62: CREATE INDEX finance_profit_report_job_recent_v62 ON finance_profit_report_job(tenant_id,seller_marketplace_id,created_at DESC)
V62: CREATE INDEX finance_profit_report_job_due_v62 ON finance_profit_report_job(state,next_retry_at,updated_at) WHERE state IN ('READY','RETRY')
```

触发器定义（函数体见原迁移）：

```text
V103: CREATE TRIGGER finance_profit_report_job_guard_trigger_v103 BEFORE UPDATE OR DELETE ON finance_profit_report_job FOR EACH ROW EXECUTE FUNCTION finance_profit_report_job_guard_v103()
```

### `finance_profit_report_order` · [V62](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V62__profit_report_snapshot_jobs.sql)

字段（17，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V62]
job_id: UUID NOT NULL  [V62]
order_id: UUID NOT NULL  [V62]
cohort_position: INTEGER NOT NULL CHECK(cohort_position BETWEEN 0 AND 4999)  [V62]
state: VARCHAR(16) NOT NULL DEFAULT 'PENDING' CHECK(state IN ('PENDING','ELIGIBLE','BLOCKED'))  [V62]
readiness: VARCHAR(96)  [V62]
currency_code: CHAR(3)  [V62]
reviewed_events: INTEGER NOT NULL DEFAULT 0 CHECK(reviewed_events>=0)  [V62]
signed_sales: NUMERIC(20,6)  [V62]
signed_amazon_fees: NUMERIC(20,6)  [V62]
signed_fba_fees: NUMERIC(20,6)  [V62]
provisional_cogs: NUMERIC(20,6)  [V62]
estimated_contribution: NUMERIC(20,6)  [V62]
extract_sha256: CHAR(64) CHECK(extract_sha256 ~ '^[0-9a-f]{64}$')  [V62]
captured_at: TIMESTAMPTZ  [V62]
capture_version_v194: SMALLINT  [V104]
capture_sha256_v194: CHAR(64)  [V104]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,job_id,order_id)
UNIQUE(tenant_id,job_id,cohort_position)
FOREIGN KEY(tenant_id,job_id) REFERENCES finance_profit_report_job(tenant_id,id)
FOREIGN KEY(tenant_id,order_id) REFERENCES sales_order(tenant_id,id)
CHECK ( (state='PENDING' AND readiness IS NULL AND captured_at IS NULL AND extract_sha256 IS NULL) OR (state<>'PENDING' AND readiness IS NOT NULL AND captured_at IS NOT NULL AND extract_sha256 IS NOT NULL) )
CHECK ( (state='ELIGIBLE' AND currency_code IS NOT NULL AND signed_sales IS NOT NULL AND signed_amazon_fees IS NOT NULL AND signed_fba_fees IS NOT NULL AND provisional_cogs IS NOT NULL AND estimated_contribution IS NOT NULL AND estimated_contribution=signed_sales+signed_amazon_fees +signed_fba_fees-provisional_cogs) OR (state IN ('PENDING','BLOCKED') AND signed_sales IS NULL AND signed_amazon_fees IS NULL AND signed_fba_fees IS NULL AND provisional_cogs IS NULL AND estimated_contribution IS NULL) )
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V104: ADD COLUMN capture_version_v194 SMALLINT, ADD COLUMN capture_sha256_v194 CHAR(64), ADD CONSTRAINT finance_profit_report_order_capture_pair_v104 CHECK ( (capture_version_v194 IS NULL AND capture_sha256_v194 IS NULL) OR (capture_version_v194=1 AND capture_sha256_v194 ~ '^[0-9a-f]{64}$') ), ADD CONSTRAINT finance_profit_report_order_pending_v104 CHECK ( state<>'PENDING' OR (capture_version_v194 IS NULL AND capture_sha256_v194 IS NULL) )
V105: ADD CONSTRAINT finance_profit_report_order_capture_pair_strict_v105 CHECK ( (capture_version_v194 IS NULL AND capture_sha256_v194 IS NULL) OR (capture_version_v194 IS NOT NULL AND capture_sha256_v194 IS NOT NULL AND capture_version_v194 = 1 AND capture_sha256_v194 ~ '^[0-9a-f]{64}$') )
```

显式索引：

```text
V62: CREATE INDEX finance_profit_report_order_state_v62 ON finance_profit_report_order(tenant_id,job_id,state,cohort_position)
```

触发器定义（函数体见原迁移）：

```text
V103: CREATE TRIGGER finance_profit_report_order_guard_trigger_v103 BEFORE INSERT OR UPDATE OR DELETE ON finance_profit_report_order FOR EACH ROW EXECUTE FUNCTION finance_profit_report_order_guard_v103()
```

### `finance_profit_report_sku` · [V62](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V62__profit_report_snapshot_jobs.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V62]
job_id: UUID NOT NULL  [V62]
order_id: UUID NOT NULL  [V62]
internal_sku: VARCHAR(160) NOT NULL  [V62]
units: INTEGER NOT NULL CHECK(units>0)  [V62]
signed_sales: NUMERIC(20,6) NOT NULL  [V62]
signed_amazon_fees: NUMERIC(20,6) NOT NULL  [V62]
signed_fba_fees: NUMERIC(20,6) NOT NULL  [V62]
provisional_cogs: NUMERIC(20,6) NOT NULL  [V62]
estimated_contribution: NUMERIC(20,6) NOT NULL CHECK(estimated_contribution=signed_sales+signed_amazon_fees +signed_fba_fees-provisional_cogs)  [V62]
capture_version_v194: SMALLINT  [V104]
capture_sha256_v194: CHAR(64)  [V104]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,job_id,order_id,internal_sku)
FOREIGN KEY(tenant_id,job_id,order_id) REFERENCES finance_profit_report_order(tenant_id,job_id,order_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V104: ADD COLUMN capture_version_v194 SMALLINT, ADD COLUMN capture_sha256_v194 CHAR(64), ADD CONSTRAINT finance_profit_report_sku_capture_pair_v104 CHECK ( (capture_version_v194 IS NULL AND capture_sha256_v194 IS NULL) OR (capture_version_v194=1 AND capture_sha256_v194 ~ '^[0-9a-f]{64}$') )
V105: ADD CONSTRAINT finance_profit_report_sku_capture_pair_strict_v105 CHECK ( (capture_version_v194 IS NULL AND capture_sha256_v194 IS NULL) OR (capture_version_v194 IS NOT NULL AND capture_sha256_v194 IS NOT NULL AND capture_version_v194 = 1 AND capture_sha256_v194 ~ '^[0-9a-f]{64}$') )
```

显式索引：

```text
V62: CREATE INDEX finance_profit_report_sku_aggregate_v62 ON finance_profit_report_sku(tenant_id,job_id,internal_sku)
```

触发器定义（函数体见原迁移）：

```text
V103: CREATE TRIGGER finance_profit_report_sku_guard_trigger_v103 BEFORE INSERT OR UPDATE OR DELETE ON finance_profit_report_sku FOR EACH ROW EXECUTE FUNCTION finance_profit_report_sku_guard_v103()
```

### `finance_profit_report_audit` · [V62](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V62__profit_report_snapshot_jobs.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V62]
tenant_id: UUID NOT NULL  [V62]
job_id: UUID NOT NULL  [V62]
action: VARCHAR(24) NOT NULL CHECK(action IN ('CREATED','BATCH_COMMITTED','RETRY_SCHEDULED','PAUSED','RESUMED','SUCCEEDED'))  [V62]
processed_orders: INTEGER NOT NULL CHECK(processed_orders BETWEEN 0 AND 5000)  [V62]
failure_code: VARCHAR(48)  [V62]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V62]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,job_id) REFERENCES finance_profit_report_job(tenant_id,id)
```

显式索引：

```text
V62: CREATE INDEX finance_profit_report_audit_recent_v62 ON finance_profit_report_audit(tenant_id,job_id,occurred_at DESC,id)
```

触发器定义（函数体见原迁移）：

```text
V103: CREATE TRIGGER finance_profit_report_audit_guard_trigger_v103 BEFORE UPDATE OR DELETE ON finance_profit_report_audit FOR EACH ROW EXECUTE FUNCTION finance_profit_report_audit_guard_v103()
```

## 物流与FBA（15表）

FR-FBA-01/02/LOG-01/02；货件及采购关联、人工差异与外证分开，未核不视为实际运输。

### `fba_inbound_shipment` · [V63](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V63__fba_inbound_shipments.sql)

字段（14，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V63]
tenant_id: UUID NOT NULL  [V63]
seller_marketplace_id: UUID NOT NULL  [V63]
request_key: UUID NOT NULL  [V63]
request_sha256: CHAR(64) NOT NULL CHECK(request_sha256 ~ '^[0-9a-f]{64}$')  [V63]
reference: VARCHAR(100) NOT NULL  [V63]
evidence_origin: VARCHAR(24) NOT NULL CHECK(evidence_origin IN ('MOCK','MANUAL_UNVERIFIED'))  [V63]
state: VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK(state IN ('DRAFT','IN_TRANSIT','RECEIVING','REVIEWING','RECONCILED'))  [V63]
created_by: UUID NOT NULL  [V63]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V63]
dispatched_at: TIMESTAMPTZ  [V63]
review_started_at: TIMESTAMPTZ  [V63]
reconciled_at: TIMESTAMPTZ  [V63]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V63]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id,id)
UNIQUE (tenant_id,seller_marketplace_id,request_key)
UNIQUE (tenant_id,seller_marketplace_id,reference)
FOREIGN KEY (tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY (tenant_id,created_by) REFERENCES membership(tenant_id,user_id)
CHECK ((state='DRAFT')=(dispatched_at IS NULL))
CHECK (state NOT IN ('REVIEWING','RECONCILED') OR review_started_at IS NOT NULL)
CHECK ((state='RECONCILED')=(reconciled_at IS NOT NULL))
```

显式索引：

```text
V63: CREATE INDEX fba_inbound_shipment_recent_v63 ON fba_inbound_shipment(tenant_id,seller_marketplace_id,created_at DESC)
V81: CREATE INDEX fba_inbound_shipment_v81_recent_keyset ON fba_inbound_shipment(tenant_id,seller_marketplace_id,created_at DESC,id DESC)
V81: CREATE INDEX fba_inbound_shipment_v81_reference_prefix ON fba_inbound_shipment( tenant_id,seller_marketplace_id, (lower(reference)) text_pattern_ops)
```

### `fba_inbound_line` · [V63](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V63__fba_inbound_shipments.sql)

字段（5，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V63]
tenant_id: UUID NOT NULL  [V63]
shipment_id: UUID NOT NULL  [V63]
seller_sku: VARCHAR(200) NOT NULL  [V63]
planned_quantity: INTEGER NOT NULL CHECK(planned_quantity BETWEEN 1 AND 1000000)  [V63]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id,shipment_id,id)
UNIQUE (tenant_id,shipment_id,seller_sku)
FOREIGN KEY (tenant_id,shipment_id) REFERENCES fba_inbound_shipment(tenant_id,id)
```

显式索引：

```text
V63: CREATE INDEX fba_inbound_line_shipment_v63 ON fba_inbound_line(tenant_id,shipment_id)
```

### `fba_inbound_receipt_event` · [V63](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V63__fba_inbound_shipments.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V63]
tenant_id: UUID NOT NULL  [V63]
shipment_id: UUID NOT NULL  [V63]
line_id: UUID NOT NULL  [V63]
request_key: UUID NOT NULL  [V63]
quantity: INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000)  [V63]
evidence_reference: VARCHAR(200) NOT NULL  [V63]
evidence_origin: VARCHAR(24) NOT NULL CHECK(evidence_origin IN ('MOCK','MANUAL_UNVERIFIED'))  [V63]
recorded_by: UUID NOT NULL  [V63]
recorded_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V63]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id,shipment_id,request_key)
FOREIGN KEY (tenant_id,shipment_id,line_id) REFERENCES fba_inbound_line(tenant_id,shipment_id,id)
FOREIGN KEY (tenant_id,recorded_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V63: CREATE INDEX fba_inbound_receipt_line_v63 ON fba_inbound_receipt_event(tenant_id,shipment_id,line_id,recorded_at)
```

### `fba_inbound_variance_resolution` · [V63](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V63__fba_inbound_shipments.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V63]
tenant_id: UUID NOT NULL  [V63]
shipment_id: UUID NOT NULL  [V63]
line_id: UUID NOT NULL  [V63]
observed_quantity: INTEGER NOT NULL CHECK(observed_quantity BETWEEN 0 AND 2000000)  [V63]
planned_quantity: INTEGER NOT NULL CHECK(planned_quantity BETWEEN 1 AND 1000000)  [V63]
decision: VARCHAR(24) NOT NULL CHECK(decision IN ('ACCEPT_VARIANCE'))  [V63]
note: VARCHAR(500) NOT NULL CHECK(length(btrim(note)) BETWEEN 10 AND 500)  [V63]
reviewed_by: UUID NOT NULL  [V63]
reviewed_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V63]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id,shipment_id,line_id)
FOREIGN KEY (tenant_id,shipment_id,line_id) REFERENCES fba_inbound_line(tenant_id,shipment_id,id)
FOREIGN KEY (tenant_id,reviewed_by) REFERENCES membership(tenant_id,user_id)
CHECK (observed_quantity<>planned_quantity)
```

### `fba_inbound_purchase_link` · [V73](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V73__fba_inbound_purchase_link_proof.sql)

字段（16，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V73]
tenant_id: UUID NOT NULL  [V73]
shipment_id: UUID NOT NULL  [V73]
inbound_line_id: UUID NOT NULL  [V73]
purchase_order_id: UUID NOT NULL  [V73]
purchase_order_line_id: UUID NOT NULL  [V73]
asn_id: UUID  [V73]
request_key: UUID NOT NULL  [V73]
proof_reference: VARCHAR(200) NOT NULL CHECK(length(btrim(proof_reference)) BETWEEN 10 AND 200)  [V73]
state: VARCHAR(16) NOT NULL DEFAULT 'PROPOSED' CHECK(state IN ('PROPOSED','CONFIRMED','REVOKED'))  [V73]
proposed_by: UUID NOT NULL  [V73]
confirmed_by: UUID  [V73]
revoked_by: UUID  [V73]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V73]
confirmed_at: TIMESTAMPTZ  [V73]
revoked_at: TIMESTAMPTZ  [V73]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,id)
UNIQUE(tenant_id,request_key)
FOREIGN KEY(tenant_id,shipment_id,inbound_line_id) REFERENCES fba_inbound_line(tenant_id,shipment_id,id)
FOREIGN KEY(tenant_id,purchase_order_id,purchase_order_line_id) REFERENCES erp_purchase_order_line(tenant_id,purchase_order_id,id)
FOREIGN KEY(tenant_id,purchase_order_id,purchase_order_line_id,asn_id) REFERENCES erp_purchase_asn(tenant_id,purchase_order_id,purchase_order_line_id,id)
FOREIGN KEY(tenant_id,proposed_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,confirmed_by) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,revoked_by) REFERENCES membership(tenant_id,user_id)
CHECK( (state='PROPOSED' AND confirmed_by IS NULL AND confirmed_at IS NULL AND revoked_by IS NULL AND revoked_at IS NULL) OR (state='CONFIRMED' AND confirmed_by IS NOT NULL AND confirmed_at IS NOT NULL AND confirmed_by<>proposed_by AND revoked_by IS NULL AND revoked_at IS NULL) OR (state='REVOKED' AND revoked_by IS NOT NULL AND revoked_at IS NOT NULL) )
```

显式索引：

```text
V73: CREATE UNIQUE INDEX fba_inbound_purchase_link_active_v73 ON fba_inbound_purchase_link(tenant_id,shipment_id,inbound_line_id) WHERE state<>'REVOKED'
V73: CREATE INDEX fba_inbound_purchase_link_po_v73 ON fba_inbound_purchase_link(tenant_id,purchase_order_line_id,state)
V73: CREATE INDEX fba_inbound_purchase_link_asn_v73 ON fba_inbound_purchase_link(tenant_id,asn_id,state) WHERE asn_id IS NOT NULL
V90: CREATE INDEX fba_purchase_link_history_page_v90 ON fba_inbound_purchase_link(tenant_id,shipment_id,created_at DESC,id DESC) INCLUDE(inbound_line_id,state)
```

### `fba_inbound_purchase_link_audit` · [V73](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V73__fba_inbound_purchase_link_proof.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V73]
tenant_id: UUID NOT NULL  [V73]
link_id: UUID NOT NULL  [V73]
actor_user_id: UUID NOT NULL  [V73]
action: VARCHAR(16) NOT NULL CHECK(action IN ('PROPOSED','CONFIRMED','REVOKED'))  [V73]
note: VARCHAR(300) NOT NULL CHECK(length(btrim(note)) BETWEEN 10 AND 300)  [V73]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V73]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,link_id) REFERENCES fba_inbound_purchase_link(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V73: CREATE INDEX fba_inbound_purchase_link_audit_v73 ON fba_inbound_purchase_link_audit(tenant_id,link_id,occurred_at DESC)
```

### `fba_purchase_exception_policy` · [V74](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V74__fba_purchase_exception_workbench.sql)

字段（8，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V74]
seller_marketplace_id: UUID NOT NULL  [V74]
enabled: BOOLEAN NOT NULL DEFAULT TRUE  [V74]
lead_hours: INTEGER NOT NULL DEFAULT 24 CHECK (lead_hours BETWEEN 1 AND 168)  [V74]
default_due_hours: INTEGER NOT NULL DEFAULT 72 CHECK (default_due_hours BETWEEN 1 AND 720)  [V74]
version: BIGINT NOT NULL DEFAULT 1 CHECK (version > 0)  [V74]
updated_by: UUID NOT NULL  [V74]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V74]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY (tenant_id,seller_marketplace_id)
FOREIGN KEY (tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY (tenant_id,updated_by) REFERENCES membership(tenant_id,user_id)
```

### `fba_purchase_exception_case` · [V74](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V74__fba_purchase_exception_workbench.sql)

字段（13，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V74]
tenant_id: UUID NOT NULL  [V74]
seller_marketplace_id: UUID NOT NULL  [V74]
shipment_id: UUID NOT NULL  [V74]
inbound_line_id: UUID NOT NULL  [V74]
state: VARCHAR(16) NOT NULL CHECK (state IN ('OPEN','ACKNOWLEDGED','RESOLVED'))  [V74]
assignee_id: UUID  [V74]
due_at: TIMESTAMPTZ  [V74]
source_fingerprint: CHAR(64) NOT NULL CHECK (source_fingerprint ~ '^[0-9a-f]{64}$')  [V74]
version: BIGINT NOT NULL DEFAULT 1 CHECK (version > 0)  [V74]
last_action_by: UUID NOT NULL  [V74]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V74]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V74]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE (tenant_id,id)
UNIQUE (tenant_id,seller_marketplace_id,inbound_line_id)
FOREIGN KEY (tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY (tenant_id,shipment_id,inbound_line_id) REFERENCES fba_inbound_line(tenant_id,shipment_id,id)
FOREIGN KEY (tenant_id,assignee_id) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY (tenant_id,last_action_by) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V74: CREATE INDEX fba_purchase_exception_cases_due_v74 ON fba_purchase_exception_case(tenant_id,seller_marketplace_id,state,due_at) WHERE state<>'RESOLVED'
V75: CREATE INDEX fba_purchase_exception_case_scan_v75 ON fba_purchase_exception_case(tenant_id,seller_marketplace_id,updated_at DESC) WHERE state <> 'RESOLVED'
```

### `fba_purchase_exception_audit` · [V74](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V74__fba_purchase_exception_workbench.sql)

字段（16，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V74]
tenant_id: UUID NOT NULL  [V74]
case_id: UUID NOT NULL  [V74]
actor_user_id: UUID NOT NULL  [V74]
action: VARCHAR(24) NOT NULL CHECK(action IN ('ASSIGN','ACKNOWLEDGE','RESOLVE','REOPEN','SET_DUE'))  [V74]
old_state: VARCHAR(16)  [V74]
new_state: VARCHAR(16) NOT NULL  [V74]
old_assignee: UUID  [V74]
new_assignee: UUID  [V74]
old_due_at: TIMESTAMPTZ  [V74]
new_due_at: TIMESTAMPTZ  [V74]
old_fingerprint: CHAR(64)  [V74]
new_fingerprint: CHAR(64) NOT NULL  [V74]
note: VARCHAR(300) NOT NULL CHECK(length(btrim(note)) BETWEEN 10 AND 300)  [V74]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V74]
batch_id: UUID  [V78]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,case_id) REFERENCES fba_purchase_exception_case(tenant_id,id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,old_assignee) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,new_assignee) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V78: ADD COLUMN batch_id UUID, ADD CONSTRAINT fba_purchase_exception_audit_batch_v78 FOREIGN KEY(tenant_id,batch_id) REFERENCES fba_purchase_exception_batch(tenant_id,id)
```

显式索引：

```text
V74: CREATE INDEX fba_purchase_exception_history_v74 ON fba_purchase_exception_audit(tenant_id,case_id,occurred_at DESC,id DESC)
V78: CREATE INDEX fba_purchase_exception_audit_batch_v78 ON fba_purchase_exception_audit(tenant_id,batch_id,occurred_at,id) WHERE batch_id IS NOT NULL
```

### `fba_purchase_exception_batch` · [V74](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V74__fba_purchase_exception_workbench.sql)

字段（10，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V74]
tenant_id: UUID NOT NULL  [V74]
seller_marketplace_id: UUID NOT NULL  [V74]
request_key: UUID NOT NULL  [V74]
payload_hash: CHAR(64) NOT NULL CHECK (payload_hash ~ '^[0-9a-f]{64}$')  [V74]
actor_user_id: UUID NOT NULL  [V74]
created_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V74]
affected_count: INTEGER NOT NULL CHECK (acknowledged_count BETWEEN 0 AND 50)  [V74; V76: RENAME COLUMN acknowledged_count TO affected_count]
action_type: VARCHAR(16) NOT NULL DEFAULT 'ACKNOWLEDGE' CHECK(action_type IN ('ACKNOWLEDGE','ASSIGN'))  [V76]
assignee_id: UUID  [V76]
```

初始表级约束（列内约束见字段）：

```text
UNIQUE(tenant_id,seller_marketplace_id,request_key)
FOREIGN KEY (tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY (tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

后续表级变更（完整识别的ALTER条款，含上述列变更；可能替代初始约束）：

```text
V76: RENAME COLUMN acknowledged_count TO affected_count
V76: ADD COLUMN action_type VARCHAR(16) NOT NULL DEFAULT 'ACKNOWLEDGE' CHECK(action_type IN ('ACKNOWLEDGE','ASSIGN')), ADD COLUMN assignee_id UUID, ADD CONSTRAINT fba_purchase_batch_assignment_owner_v76 FOREIGN KEY(tenant_id,assignee_id) REFERENCES membership(tenant_id,user_id), ADD CONSTRAINT fba_purchase_batch_type_v76 CHECK((action_type='ACKNOWLEDGE' AND assignee_id IS NULL) OR (action_type='ASSIGN' AND assignee_id IS NOT NULL))
V77: DROP CONSTRAINT fba_purchase_exception_batch_action_type_check
V77: ADD CONSTRAINT fba_purchase_exception_batch_action_type_check CHECK(action_type IN ('ACKNOWLEDGE','ASSIGN','RESOLVE'))
V77: DROP CONSTRAINT fba_purchase_batch_type_v76
V77: ADD CONSTRAINT fba_purchase_batch_type_v77 CHECK ((action_type IN ('ACKNOWLEDGE','RESOLVE') AND assignee_id IS NULL) OR (action_type='ASSIGN' AND assignee_id IS NOT NULL))
V78: ADD CONSTRAINT fba_purchase_exception_batch_tenant_id_v78 UNIQUE(tenant_id,id)
```

### `fba_purchase_exception_policy_audit` · [V74](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V74__fba_purchase_exception_workbench.sql)

字段（14，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V74]
tenant_id: UUID NOT NULL  [V74]
seller_marketplace_id: UUID NOT NULL  [V74]
actor_user_id: UUID NOT NULL  [V74]
old_version: BIGINT  [V74]
new_version: BIGINT NOT NULL  [V74]
old_enabled: BOOLEAN  [V74]
new_enabled: BOOLEAN NOT NULL  [V74]
old_lead_hours: INTEGER  [V74]
new_lead_hours: INTEGER NOT NULL  [V74]
old_default_due_hours: INTEGER  [V74]
new_default_due_hours: INTEGER NOT NULL  [V74]
note: VARCHAR(300) NOT NULL CHECK(length(btrim(note)) BETWEEN 10 AND 300)  [V74]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V74]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES fba_purchase_exception_policy(tenant_id,seller_marketplace_id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V74: CREATE INDEX fba_purchase_exception_policy_audit_v74 ON fba_purchase_exception_policy_audit(tenant_id,seller_marketplace_id,occurred_at DESC,id DESC)
```

### `fba_exception_priority_setting` · [V77](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V77__fba_exception_priority_guided_bulk.sql)

字段（7，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V77]
seller_marketplace_id: UUID NOT NULL  [V77]
reason_code: VARCHAR(40) NOT NULL CHECK (reason_code IN ( 'SOURCE_CHANGED','PAST_DUE','INDEPENDENT_IDENTITY_REVIEW', 'LOCAL_VARIANCE_REVIEW','DUE_SOON','HIGH_SEVERITY', 'NEEDS_OWNER','SOURCE_WARNING','ROUTINE_FOLLOWUP'))  [V77]
priority: VARCHAR(2) NOT NULL CHECK (priority IN ('P0','P1','P2','P3'))  [V77]
version: BIGINT NOT NULL CHECK (version > 0)  [V77]
updated_by: UUID NOT NULL  [V77]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V77]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,seller_marketplace_id,reason_code)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,updated_by) REFERENCES membership(tenant_id,user_id)
```

### `fba_exception_priority_audit` · [V77](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V77__fba_exception_priority_guided_bulk.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V77]
tenant_id: UUID NOT NULL  [V77]
seller_marketplace_id: UUID NOT NULL  [V77]
reason_code: VARCHAR(40) NOT NULL  [V77]
old_priority: VARCHAR(2)  [V77]
new_priority: VARCHAR(2) NOT NULL  [V77]
old_version: BIGINT NOT NULL  [V77]
new_version: BIGINT NOT NULL  [V77]
actor_user_id: UUID NOT NULL  [V77]
note: VARCHAR(300) NOT NULL CHECK(length(btrim(note)) BETWEEN 10 AND 300)  [V77]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V77]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,seller_marketplace_id,reason_code) REFERENCES fba_exception_priority_setting(tenant_id,seller_marketplace_id,reason_code)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V77: CREATE INDEX fba_exception_priority_audit_v77 ON fba_exception_priority_audit(tenant_id,seller_marketplace_id, occurred_at DESC,id DESC)
```

### `fba_exception_owner_permission` · [V78](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V78__fba_exception_owner_permissions_batch_audit.sql)

字段（12，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
tenant_id: UUID NOT NULL  [V78]
seller_marketplace_id: UUID NOT NULL  [V78]
owner_user_id: UUID NOT NULL  [V78]
can_view: BOOLEAN NOT NULL  [V78]
can_assign: BOOLEAN NOT NULL  [V78]
can_review: BOOLEAN NOT NULL  [V78]
can_resolve: BOOLEAN NOT NULL  [V78]
can_configure: BOOLEAN NOT NULL  [V78]
can_manage: BOOLEAN NOT NULL  [V78]
version: BIGINT NOT NULL CHECK(version>0)  [V78]
updated_by: UUID NOT NULL  [V78]
updated_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V78]
```

初始表级约束（列内约束见字段）：

```text
PRIMARY KEY(tenant_id,seller_marketplace_id,owner_user_id)
FOREIGN KEY(tenant_id,seller_marketplace_id) REFERENCES seller_marketplace(tenant_id,id)
FOREIGN KEY(tenant_id,owner_user_id) REFERENCES membership(tenant_id,user_id)
FOREIGN KEY(tenant_id,updated_by) REFERENCES membership(tenant_id,user_id)
CHECK (can_manage = FALSE OR (can_view AND can_configure))
```

### `fba_exception_owner_permission_audit` · [V78](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V78__fba_exception_owner_permissions_batch_audit.sql)

字段（11，按静态列名追踪；括号中的版本为初始或ADD来源）：

```text
id: UUID PRIMARY KEY  [V78]
tenant_id: UUID NOT NULL  [V78]
seller_marketplace_id: UUID NOT NULL  [V78]
owner_user_id: UUID NOT NULL  [V78]
actor_user_id: UUID NOT NULL  [V78]
old_version: BIGINT NOT NULL  [V78]
new_version: BIGINT NOT NULL  [V78]
old_grants: VARCHAR(80)  [V78]
new_grants: VARCHAR(80) NOT NULL  [V78]
reason: VARCHAR(300) NOT NULL CHECK(length(btrim(reason)) BETWEEN 10 AND 300)  [V78]
occurred_at: TIMESTAMPTZ NOT NULL DEFAULT now()  [V78]
```

初始表级约束（列内约束见字段）：

```text
FOREIGN KEY(tenant_id,seller_marketplace_id,owner_user_id) REFERENCES fba_exception_owner_permission(tenant_id,seller_marketplace_id,owner_user_id)
FOREIGN KEY(tenant_id,actor_user_id) REFERENCES membership(tenant_id,user_id)
```

显式索引：

```text
V78: CREATE INDEX fba_exception_owner_permission_audit_v78 ON fba_exception_owner_permission_audit(tenant_id,seller_marketplace_id,occurred_at DESC,id DESC)
```

## 函数、视图、序列、动态DDL与数据回填索引

函数名及定义/替换版本：

| 版本 | 函数 |
|---|---|
| [V91](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V91__manual_cost_source_review.sql) | `finance_cost_source_immutable_v91` |
| [V92](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V92__cost_allocation_conservation.sql) | `finance_cost_allocation_line_guard_v92`、`finance_cost_allocation_batch_guard_v92`、`finance_cost_audit_append_only_v92` |
| [V93](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V93__cost_identity_collision_cases.sql) | `finance_cost_identity_case_guard_v93` |
| [V94](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V94__cost_settlement_line_evidence_links.sql) | `finance_cost_settlement_line_link_guard_v94` |
| [V95](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V95__settlement_line_multi_source_collision.sql) | `finance_settlement_line_linked_immutable_v95`、`finance_cost_allocation_shared_line_guard_v95` |
| [V96](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V96__manual_return_receipt_claims.sql) | `finance_return_receipt_claim_guard_v96`、`finance_return_receipt_audit_append_only_v96` |
| [V97](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V97__customer_return_local_intake.sql) | `finance_customer_return_intake_guard_v97`、`finance_customer_return_intake_audit_guard_v97` |
| [V98](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V98__wms_signed_return_provenance.sql) | `finance_wms_source_guard_v98`、`finance_wms_append_only_v98` |
| [V99](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V99__signed_wms_return_discrepancy.sql) | `finance_wms_receipt_register_v99`、`finance_wms_observation_immutable_v99` |
| [V100](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V100__wms_return_qc_review.sql) | `finance_wms_qc_actor_guard_v100` |
| [V101](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V101__wms_key_possession_challenge.sql) | `finance_wms_key_proof_actor_v101` |
| [V102](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V102__settlement_line_composite_identity.sql) | `finance_cost_settlement_identity_guard_v102`、`finance_settlement_report_identity_immutable_v102` |
| [V103](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V103__profit_snapshot_immutability.sql) | `finance_profit_report_job_guard_v103`、`finance_profit_report_order_guard_v103`、`finance_profit_report_sku_guard_v103`、`finance_profit_report_audit_guard_v103` |
| [V106](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V106__sale_lot_assignment_claim_integrity.sql) | `finance_sale_lot_capture_v106`、`finance_sale_lot_immutable_v106` |
| [V107](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V107__signed_sale_dispatch_observation.sql) | `finance_sale_lot_signed_dispatch_guard_v107` |
| [V108](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V108__dispatch_custody_external_evidence_dossier.sql) | `finance_dispatch_custody_capture_v108`、`finance_dispatch_custody_review_guard_v108` |
| [V109](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V109__custody_original_content_recomputation.sql) | `finance_dispatch_custody_original_guard_v109` |
| [V110](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V110__custody_original_governance_audit.sql) | `finance_custody_retention_proposal_guard_v110`、`finance_custody_retention_review_guard_v110`、`finance_custody_metadata_access_guard_v110` |
| [V111](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V111__custody_claimed_issuer_signature_evidence.sql) | `finance_custody_issuer_key_guard_v111`、`finance_custody_issuer_signature_capture_v111` |
| [V112](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V112__receipt_cost_source_claim_and_v92_exclusivity.sql) | `finance_receipt_cost_plan_guard_v112`、`finance_receipt_cost_line_guard_v112`、`finance_v92_excludes_receipt_plan_v112`、`finance_receipt_cost_audit_v112` |
| [V113](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V113__receipt_read_epoch_aba_guard.sql) | `finance_receipt_read_epoch_touch_v113`、`finance_receipt_read_epoch_statement_v113`、`finance_receipt_read_epoch_tenant_v113` |
| [V114](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V114__skip_identical_purchase_scope_epoch_updates.sql) | `finance_receipt_read_epoch_statement_v113` |
| [V115](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V115__limit_epoch_transition_multiset_to_update.sql) | `finance_receipt_read_epoch_statement_v113` |
| [V116](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V116__reports_authorization_revision.sql) | `spapi_next_report_auth_revision_v116`、`spapi_freeze_report_auth_revision_v116` |
| [V117](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V117__sale_lot_cost_range_identity.sql) | `finance_sale_lot_cost_range_capture_v117` |
| [V118](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V118__sale_lot_cost_range_alias_fix.sql) | `finance_sale_lot_cost_range_capture_v117` |
| [V119](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V119__immutable_local_refund_cost_basis_and_reservation.sql) | `finance_original_cost_basis_capture_v119`、`finance_refund_cost_slice_capture_v119` |
| [V120](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V120__original_cost_basis_variable_alias_fix.sql) | `finance_original_cost_basis_capture_v119` |
| [V121](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V121__refund_evidence_nonreusable_revision.sql) | `assign_refund_evidence_revision_v121` |
| [V122](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V122__refund_reservation_quantity_evidence_revision.sql) | `finance_refund_cost_slice_version_v122` |

其他对象（视图/序列/COMMENT在源文件，视图列和SQL完整定义未在此复制）：

| 版本 | 对象 / 操作 |
|---|---|
| [V106](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V106__sale_lot_assignment_claim_integrity.sql) | CREATE VIEW finance_sale_lot_integrity_v106 |
| [V106](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V106__sale_lot_assignment_claim_integrity.sql) | COMMENT ON VIEW finance_sale_lot_integrity_v106 IS 'Recomputed local linkage consistency only; NEVER external fulfillment or actual COGS approval' |
| [V107](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V107__signed_sale_dispatch_observation.sql) | CREATE VIEW finance_sale_lot_dispatch_integrity_v107 |
| [V107](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V107__signed_sale_dispatch_observation.sql) | COMMENT ON VIEW finance_sale_lot_dispatch_integrity_v107 IS 'Tenant-enrolled key possession and local claim only, NOT Amazon fulfillment, operator identity or actual COGS' |
| [V108](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V108__dispatch_custody_external_evidence_dossier.sql) | CREATE VIEW finance_dispatch_custody_integrity_v108 |
| [V108](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V108__dispatch_custody_external_evidence_dossier.sql) | COMMENT ON VIEW finance_dispatch_custody_integrity_v108 IS 'Only internal review of tenant-declared external document references. No B2 external identity, physical handoff, Amazon fulfillment or actual COGS verification.' |
| [V109](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V109__custody_original_content_recomputation.sql) | CREATE VIEW finance_dispatch_custody_original_integrity_v109 |
| [V109](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V109__custody_original_content_recomputation.sql) | COMMENT ON VIEW finance_dispatch_custody_original_integrity_v109 IS 'SHA-256 of private original bytes is independently recalculated; matching bytes and tenant declaration never certify issuer, carrier custody, Amazon or COGS.' |
| [V110](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V110__custody_original_governance_audit.sql) | CREATE VIEW finance_custody_original_governance_v110 |
| [V110](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V110__custody_original_governance_audit.sql) | COMMENT ON VIEW finance_custody_original_governance_v110 IS 'Retained original always on legal hold; internal retention review never permits deletion, claims external issuer authenticity or books COGS.' |
| [V111](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V111__custody_claimed_issuer_signature_evidence.sql) | CREATE VIEW finance_custody_issuer_signature_integrity_v111 |
| [V111](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V111__custody_claimed_issuer_signature_evidence.sql) | COMMENT ON VIEW finance_custody_issuer_signature_integrity_v111 IS 'Exact local Ed25519 source binding only, still unverified external issuer or carrier identity. Java recalculates signature; never unlocks Amazon fulfillment or COGS.' |
| [V112](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V112__receipt_cost_source_claim_and_v92_exclusivity.sql) | CREATE VIEW finance_receipt_cost_integrity_v112 |
| [V113](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V113__receipt_read_epoch_aba_guard.sql) | DO block (source inspection required) |
| [V113](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V113__receipt_read_epoch_aba_guard.sql) | COMMENT ON TABLE finance_receipt_read_epoch_v113 IS 'Tenant-scoped monotonic committed revision for V216 double RR read ABA detection; not external cost verification.' |
| [V114](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V114__skip_identical_purchase_scope_epoch_updates.sql) | COMMENT ON FUNCTION finance_receipt_read_epoch_statement_v113() IS 'V114: skip identical visible row UPDATE on purchase orders and seller_marketplace; preserve committed tenant version on every real V216/V165 evidence change.' |
| [V115](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V115__limit_epoch_transition_multiset_to_update.sql) | COMMENT ON FUNCTION finance_receipt_read_epoch_statement_v113() IS 'V115 fixes V114 PG18 INSERT transition relation mis-planning; only UPDATE may inspect both row sets; real changes keep V113 committed epoch.' |
| [V116](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V116__reports_authorization_revision.sql) | CREATE SEQUENCE spapi_report_auth_revision_v116 AS BIGINT NO CYCLE |
| [V117](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V117__sale_lot_cost_range_identity.sql) | COMMENT ON TABLE finance_sale_lot_cost_range_v117 IS 'Explicit local candidate calculation coordinates; no physical identity, no external proof, no approved COGS' |
| [V119](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V119__immutable_local_refund_cost_basis_and_reservation.sql) | COMMENT ON TABLE finance_original_cost_basis_v119 IS 'Immutable local observation, not original sale-time cost or independently verified COGS' |
| [V119](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V119__immutable_local_refund_cost_basis_and_reservation.sql) | COMMENT ON TABLE finance_refund_cost_slice_v119 IS 'Permanent local refund reservations only; not physical return or ledger posting' |
| [V121](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V121__refund_evidence_nonreusable_revision.sql) | CREATE SEQUENCE finance_refund_evidence_revision_v121 AS bigint NO CYCLE |
| [V122](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V122__refund_reservation_quantity_evidence_revision.sql) | COMMENT ON COLUMN finance_refund_cost_slice_v119.review_evidence_revision_v122 IS 'V34 evidence row version at reservation capture; NULL legacy evidence is not current' |
| [V123](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V123__refund_compensation_proposal_approval.sql) | COMMENT ON TABLE finance_refund_compensation_approval_v123 IS 'Local approval history only; does not activate, release or replace any original reservation' |
| [V124](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V124__settlement_category_mapping_draft.sql) | COMMENT ON TABLE finance_settlement_category_mapping_v124 IS 'Immutable explicit Reports mapping drafts; current V28 rules and source evidence must be re-read; never approved by saving' |
| [V125](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V125__settlement_category_independent_review.sql) | COMMENT ON TABLE finance_settlement_category_approval_v125 IS 'Local independent review only; does not activate mapping, verify bank, or permit posting' |

V113 动态DO通过format生成45个 statement-level INSERT/UPDATE/DELETE触发器，目标15表均已关联在逐表条目；tenant另有显式状态更新触发器，V114/V115修改函数逻辑不重复建表。4条顶层DML在[V47](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V47__receipt_lot_locations_and_pressure.sql)、[V47](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V47__receipt_lot_locations_and_pressure.sql)、[V68](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V68__replenishment_supplier_quote_proof.sql)、[V99](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V99__signed_wms_return_discrepancy.sql)（V47、V68、V99），需迁移回填及旧库实测，不以静态字段验证数据变化。

## 123份版本迁移源清单

| SQL版本及源文件 | Git blob SHA | 字节 | CREATE TABLE / ALTER TABLE / INDEX / 显式TRIGGER |
|---|---|---:|---|
| [V1__demo_snapshot_and_sync_history.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V1__demo_snapshot_and_sync_history.sql) | `d3a0736d14e9b17ffb5e9c84db802dfddf37b3d3` | 1046 | 2 / 0 / 1 / 0 |
| [V2__core_domain_foundation.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V2__core_domain_foundation.sql) | `7dde2daecab45fba72fd50fa2a228815bb2ea52f` | 8145 | 15 / 0 / 3 / 0 |
| [V3__local_credentials_and_global_role_index.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V3__local_credentials_and_global_role_index.sql) | `7ed61aa1284ba07be1533fa2d7a7c9e6a186f60e` | 688 | 1 / 0 / 1 / 0 |
| [V4__local_seller_setup_and_audit.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V4__local_seller_setup_and_audit.sql) | `6067485c4a561b3712ea2f4c357646eee075f844` | 1199 | 1 / 1 / 2 / 0 |
| [V5__sandbox_replay_and_origin.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V5__sandbox_replay_and_origin.sql) | `cb28e0f8ee0ffb5e9bebf96d45c257c03addb589` | 2240 | 1 / 6 / 1 / 0 |
| [V6__sandbox_page_checkpoints.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V6__sandbox_page_checkpoints.sql) | `24eede50ff0090fdb710feaf365106caaa35b462` | 1526 | 2 / 0 / 1 / 0 |
| [V7__spapi_oauth_encrypted_credentials.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V7__spapi_oauth_encrypted_credentials.sql) | `6ed7bc172471063a34392b414b5ffe90953c4678` | 2459 | 3 / 0 / 3 / 0 |
| [V8__spapi_seller_marketplace_verification.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V8__spapi_seller_marketplace_verification.sql) | `a187b25596c573a89e187307ce9dc2981fbaeecf` | 1453 | 1 / 4 / 0 / 0 |
| [V9__spapi_vault_key_rotation_audit.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V9__spapi_vault_key_rotation_audit.sql) | `f428b71bf9c6460fd5d5577adfe3f77c1fcbf3b4` | 486 | 0 / 2 / 0 / 0 |
| [V10__ops_automation_findings.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V10__ops_automation_findings.sql) | `daee06181bedf9390421be147c36fb752b63fe13` | 2356 | 3 / 0 / 3 / 0 |
| [V11__orders_sync_checkpoint.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V11__orders_sync_checkpoint.sql) | `476e3cb5c213cbda787ceb9a2c82c179a948225f` | 2521 | 2 / 4 / 1 / 0 |
| [V12__orders_read_role_evidence.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V12__orders_read_role_evidence.sql) | `bc147d2d3c825a63a507eaccbd244465750de08a` | 1282 | 1 / 0 / 1 / 0 |
| [V13__ops_live_order_origin.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V13__ops_live_order_origin.sql) | `445c69d62ece155d2b7450e62ca905c43613c4e8` | 341 | 0 / 2 / 0 / 0 |
| [V14__orders_role_dual_review.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V14__orders_role_dual_review.sql) | `aab3803573d3c3cfd199634978eb48510367e880` | 2081 | 2 / 0 / 2 / 0 |
| [V15__local_team_and_invitations.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V15__local_team_and_invitations.sql) | `3be9300c26e23a07231cb12abb998e25e12f07c5` | 1923 | 2 / 0 / 3 / 0 |
| [V16__scoped_staff_read_roles.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V16__scoped_staff_read_roles.sql) | `a0746cffdcb4930423eee5e4eaef5547acc7ace9` | 960 | 0 / 4 / 0 / 0 |
| [V17__private_self_authorized_sellers.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V17__private_self_authorized_sellers.sql) | `589bdac38d64ebd3e494e922376c3a3e46c3fa17` | 717 | 0 / 3 / 0 / 0 |
| [V18__catalog_sku_management.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V18__catalog_sku_management.sql) | `7f3115a83a5dda3b42236ca07df26b91d8589588` | 799 | 1 / 1 / 1 / 0 |
| [V19__sku_cost_effective_history.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V19__sku_cost_effective_history.sql) | `16420786ddb1dc2761a7bf62f99ea16d3f8d4806` | 1037 | 1 / 0 / 2 / 0 |
| [V20__suppliers_purchase_receipts.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V20__suppliers_purchase_receipts.sql) | `6227fd90ca1d06181f19d6181849c68c2c28da7f` | 3252 | 5 / 0 / 2 / 0 |
| [V21__finance_source_events.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V21__finance_source_events.sql) | `0311173967f8543e46a0415b227e72133d696eef` | 3018 | 3 / 0 / 3 / 0 |
| [V22__replenishment_policies.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V22__replenishment_policies.sql) | `e6e471260eafbbb80f84b9314fc53e00c63b5cdc` | 1457 | 2 / 0 / 1 / 0 |
| [V23__orders_item_observation.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V23__orders_item_observation.sql) | `fae44245ef6211fbf4104bd3bfa92772821e8217` | 571 | 0 / 2 / 1 / 0 |
| [V24__catalog_fba_live_sync.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V24__catalog_fba_live_sync.sql) | `b5bf9b25040736f83a0694940e8738df2c7c3024` | 1807 | 2 / 0 / 1 / 0 |
| [V25__finances_role_dual_review.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V25__finances_role_dual_review.sql) | `a5bdc4d15ba0171fa2755926b9298cba66f93b15` | 3370 | 3 / 0 / 3 / 0 |
| [V26__finances_live_sync.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V26__finances_live_sync.sql) | `77cc1b6fc9f9a92af7e1348545db65c9fe4da40e` | 1813 | 2 / 0 / 1 / 0 |
| [V27__finances_raw_breakdown_hierarchy.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V27__finances_raw_breakdown_hierarchy.sql) | `6012d4c8b88279438e5c03d58e5f1b10a3c6011d` | 802 | 1 / 0 / 1 / 0 |
| [V28__finance_breakdown_review_rules.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V28__finance_breakdown_review_rules.sql) | `9d1dda7b85c218d322312e85e2b0e3609f98d513` | 1651 | 2 / 0 / 1 / 0 |
| [V30__settlement_statement_reconciliation.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V30__settlement_statement_reconciliation.sql) | `64d8bb18c73a4bb34cc64d3a74249228319c1b49` | 2509 | 3 / 0 / 2 / 0 |
| [V31__finances_settlement_reference_identifiers.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V31__finances_settlement_reference_identifiers.sql) | `9e8ae48fab80c9929d7406dc7dd6d82a04ab082d` | 810 | 1 / 0 / 1 / 0 |
| [V34__refund_item_review_evidence.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V34__refund_item_review_evidence.sql) | `bdc10d20ce376105a93954e6702a8ebde560902b` | 2267 | 2 / 0 / 2 / 0 |
| [V35__refund_amount_item_attribution.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V35__refund_amount_item_attribution.sql) | `bb15af2bd26e0b4ceea42b366191624af1fcb39f` | 1785 | 2 / 0 / 1 / 0 |
| [V36__manual_ad_spend_sku_attribution.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V36__manual_ad_spend_sku_attribution.sql) | `01d6b26d75bb572b031375a54b0603107bdb6d29` | 2831 | 3 / 0 / 2 / 0 |
| [V37__replenishment_purchase_draft_source.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V37__replenishment_purchase_draft_source.sql) | `1bd270acb103a32de7b539689ad19844efe1fe57` | 1856 | 1 / 0 / 1 / 0 |
| [V38__replenishment_observation_dedup.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V38__replenishment_observation_dedup.sql) | `e35f9c162781bc52fed27c25e42c67e3903eafc6` | 399 | 0 / 0 / 1 / 0 |
| [V39__local_warehouse_receipt_ledger.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V39__local_warehouse_receipt_ledger.sql) | `579ae32b005e667d469651a74bbb4b82955be807` | 2160 | 2 / 3 / 2 / 0 |
| [V40__local_stock_operations.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V40__local_stock_operations.sql) | `489d104f5f19bdea72ae7c34cd33962a59dc9d42` | 3428 | 1 / 4 / 1 / 0 |
| [V41__local_warehouse_stock_alerts.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V41__local_warehouse_stock_alerts.sql) | `1bebd1241f749cafe62fe5465c9fdd75b4c2bfea` | 3383 | 5 / 0 / 3 / 0 |
| [V42__supplier_sourcing_purchase_plans.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V42__supplier_sourcing_purchase_plans.sql) | `45a30ad9e911b9a0e72a4a8eabe97c9b07d4d4c9` | 4662 | 4 / 0 / 2 / 0 |
| [V43__local_supplier_asn_tracking.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V43__local_supplier_asn_tracking.sql) | `e74427dd023987dfa576f225909076da013a6022` | 4301 | 5 / 2 / 5 / 0 |
| [V44__local_receipt_quality_returns.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V44__local_receipt_quality_returns.sql) | `9c83533499f996fedff1353787e9935a4d925efb` | 6152 | 6 / 2 / 3 / 0 |
| [V45__purchase_variances_claims.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V45__purchase_variances_claims.sql) | `d908a33078ca127e57d9f1eea247700bb67050da` | 5559 | 3 / 0 / 6 / 0 |
| [V46__receipt_batches_quality_release.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V46__receipt_batches_quality_release.sql) | `8e508441a4ed1c54db7e85b8117e1d1eb1be0418` | 3990 | 2 / 2 / 2 / 0 |
| [V47__receipt_lot_locations_and_pressure.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V47__receipt_lot_locations_and_pressure.sql) | `ac56a1c8f8502c050fa952948479ebd5939ac2dd` | 3947 | 3 / 0 / 2 / 0 |
| [V48__lot_grade_putaway_picking.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V48__lot_grade_putaway_picking.sql) | `fb11e52e60939aab198ff5144452d0f21b5b261b` | 4444 | 5 / 0 / 3 / 0 |
| [V49__released_lot_location_transfer_quarantine_counts.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V49__released_lot_location_transfer_quarantine_counts.sql) | `275a1e3b8a3166ce7cefacf2f37addab2ecfa38e` | 5630 | 1 / 6 / 2 / 0 |
| [V50__lot_count_review_transfer_ack_disposition.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V50__lot_count_review_transfer_ack_disposition.sql) | `3a8c0606c5e33e1176d84cbf0d7036dcfd4670a2` | 6224 | 3 / 0 / 3 / 0 |
| [V51__lot_exception_evidence_resolutions.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V51__lot_exception_evidence_resolutions.sql) | `243f728f6a3fb64e4266070ecd46fe8d7abfa039` | 5688 | 2 / 2 / 2 / 0 |
| [V52__proof_binary_and_supplier_trace.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V52__proof_binary_and_supplier_trace.sql) | `31637c2904949a9a57254b3db3a41ab2c39d94fb` | 3624 | 2 / 0 / 2 / 0 |
| [V53__catalog_sync_bounded_retries.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V53__catalog_sync_bounded_retries.sql) | `280f45d18d8ff20eb1680ffa5cebf8cbdea90066` | 714 | 0 / 1 / 3 / 0 |
| [V54__settlement_report_staging.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V54__settlement_report_staging.sql) | `0be86c821add34f19073623dc16759763a2fe3c1` | 1892 | 2 / 0 / 1 / 0 |
| [V55__settlement_report_scan_job.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V55__settlement_report_scan_job.sql) | `9b45e0a4af9d5e602876098a07b923ee80a7ff33` | 1862 | 1 / 0 / 1 / 0 |
| [V56__settlement_source_maker_checker.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V56__settlement_source_maker_checker.sql) | `0662f2fe07b4d81abbeae219b18a4a3876984fea` | 2091 | 2 / 0 / 1 / 0 |
| [V57__manual_bank_payout_observation.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V57__manual_bank_payout_observation.sql) | `1a4e7f3ac32b79cf7ca9b68f4d45cdfa8823484f` | 2283 | 2 / 0 / 1 / 0 |
| [V58__bank_payout_manual_review.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V58__bank_payout_manual_review.sql) | `de8ed14b37ea346bbd3a8d49eadcfef58d53d903` | 2328 | 2 / 2 / 1 / 0 |
| [V59__bank_payout_batch_marketplace_fk.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V59__bank_payout_batch_marketplace_fk.sql) | `49d604d938ee4cd26d0e57a0b8d1b07915e9128b` | 496 | 0 / 2 / 0 / 0 |
| [V60__finances_order_item_allocation.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V60__finances_order_item_allocation.sql) | `56a6d2fbd4b0f592657f52e89041130dc068fdb6` | 3472 | 3 / 2 / 2 / 0 |
| [V61__refund_recovery_review.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V61__refund_recovery_review.sql) | `2029c77562aa65b940f0ae7264d3d90cfb5a8a7f` | 2363 | 2 / 0 / 2 / 0 |
| [V62__profit_report_snapshot_jobs.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V62__profit_report_snapshot_jobs.sql) | `2ed6e722b20bab3afd423e7950096527fc0890ab` | 5237 | 4 / 0 / 5 / 0 |
| [V63__fba_inbound_shipments.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V63__fba_inbound_shipments.sql) | `13c497f72d58294a643d56e9cc1e9e5dae9e6bc2` | 3567 | 4 / 0 / 3 / 0 |
| [V64__ads_offline_report_source.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V64__ads_offline_report_source.sql) | `b1dfbaad32470cf669e875746bf8a5fbab912714` | 4498 | 4 / 0 / 3 / 0 |
| [V65__operations_attention_and_sources.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V65__operations_attention_and_sources.sql) | `725705923385db900ffab262335dfe855741616d` | 1966 | 1 / 3 / 3 / 0 |
| [V66__ops_rule_settings.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V66__ops_rule_settings.sql) | `8aa4e9871a6042af6a9ac4913222b6531f061dcf` | 1935 | 2 / 0 / 2 / 0 |
| [V67__replenishment_demand_indexes.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V67__replenishment_demand_indexes.sql) | `cc4d33cbb5241918e5bdb1525eebddf6a3c464b6` | 542 | 0 / 0 / 2 / 0 |
| [V68__replenishment_supplier_quote_proof.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V68__replenishment_supplier_quote_proof.sql) | `0b6e522c0434bb922e178dc7b02c3b0140da09ac` | 1567 | 0 / 2 / 0 / 0 |
| [V69__purchase_delivery_status_index.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V69__purchase_delivery_status_index.sql) | `3daf08f91e41d34bf331d0bb5a3501ac120907c2` | 311 | 0 / 0 / 1 / 0 |
| [V70__supplier_performance_po_followup.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V70__supplier_performance_po_followup.sql) | `50db4bede466dcd04cc98a3ef8ab8250059b2b61` | 1848 | 3 / 0 / 1 / 0 |
| [V71__replenishment_priority_local_po_index.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V71__replenishment_priority_local_po_index.sql) | `33a3ddab57795c16731d8e61e20730c65730b711` | 332 | 0 / 0 / 1 / 0 |
| [V72__catalog_fba_live_origin_constraints.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V72__catalog_fba_live_origin_constraints.sql) | `d8e793f1c740de3ad516053571170f3ab45c8428` | 814 | 0 / 4 / 0 / 0 |
| [V73__fba_inbound_purchase_link_proof.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V73__fba_inbound_purchase_link_proof.sql) | `d5e063af98f4c241fd53908ebd4cc1f93f411db6` | 3064 | 2 / 0 / 4 / 0 |
| [V74__fba_purchase_exception_workbench.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V74__fba_purchase_exception_workbench.sql) | `bf329f6d141a0532b6ce7566b8e5b33f27d80d67` | 4557 | 5 / 0 / 3 / 0 |
| [V75__fba_purchase_ops_escalation.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V75__fba_purchase_ops_escalation.sql) | `2bdc0499c7454d4add8929c270b6ca83e9e2de00` | 1175 | 0 / 4 / 1 / 0 |
| [V76__fba_exception_batch_assignment.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V76__fba_exception_batch_assignment.sql) | `49ae4c5aa4043317a48ba57720fffd85cd9d10db` | 856 | 0 / 2 / 0 / 0 |
| [V77__fba_exception_priority_guided_bulk.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V77__fba_exception_priority_guided_bulk.sql) | `01f549e91032af7f448e35c37d83bd87048754c1` | 2493 | 2 / 4 / 1 / 0 |
| [V78__fba_exception_owner_permissions_batch_audit.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V78__fba_exception_owner_permissions_batch_audit.sql) | `e0126a8d0c4f7d836bab3ecf431b780719a32ad8` | 2598 | 2 / 2 / 2 / 0 |
| [V79__listing_prefix_search_indexes.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V79__listing_prefix_search_indexes.sql) | `b20a0b3f5cc42669b2237bf0b7cf535b295f679b` | 615 | 0 / 0 / 2 / 0 |
| [V80__fba_inventory_latest_sku_paging_indexes.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V80__fba_inventory_latest_sku_paging_indexes.sql) | `4b583f0f66ace0b9b7effcdb2e6a3d6a67156d7f` | 694 | 0 / 0 / 2 / 0 |
| [V81__fba_inbound_history_page_indexes.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V81__fba_inbound_history_page_indexes.sql) | `9923c02a72933a79b73aebfc51cf3d3ada880c45` | 515 | 0 / 0 / 2 / 0 |
| [V82__local_warehouse_ledger_page_index.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V82__local_warehouse_ledger_page_index.sql) | `1880e556501bf6ff53f9e65bb67d2a354474e532` | 296 | 0 / 0 / 1 / 0 |
| [V83__warehouse_stock_pending_page_indexes.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V83__warehouse_stock_pending_page_indexes.sql) | `b323ee6375a2dcc66c636fb140a933d9a494f368` | 518 | 0 / 0 / 2 / 0 |
| [V84__private_lot_proof_download_audit.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V84__private_lot_proof_download_audit.sql) | `42b190c9355b447cbcdcc62df5e22bf465efb83e` | 1599 | 1 / 1 / 1 / 0 |
| [V85__lot_action_destination_history_page_index.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V85__lot_action_destination_history_page_index.sql) | `9ad6c54ca720ad751c2fb8adbebfe8bad04760a6` | 575 | 0 / 0 / 1 / 0 |
| [V86__released_lot_position_warehouse_history_index.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V86__released_lot_position_warehouse_history_index.sql) | `6d18d5e87d61212c51d788f4add0cef2ec1d4a36` | 735 | 0 / 0 / 2 / 0 |
| [V87__lot_expiry_alert_keyset_index.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V87__lot_expiry_alert_keyset_index.sql) | `58598442602d3ef16c96a3417d690c9defdaa174` | 405 | 0 / 0 / 1 / 0 |
| [V88__private_proof_governance_hold_retention_review.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V88__private_proof_governance_hold_retention_review.sql) | `5ab87d2614dcc4311dada3b262aa98b5974a332f` | 3375 | 2 / 0 / 1 / 0 |
| [V89__private_proof_capacity_threshold_monitor.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V89__private_proof_capacity_threshold_monitor.sql) | `885595582da2ecfd220ef098dea1680316c00756` | 1683 | 2 / 0 / 1 / 0 |
| [V90__fba_purchase_link_full_keyset_indexes.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V90__fba_purchase_link_full_keyset_indexes.sql) | `273cf152215140effb934f8f350ef35a923dfe50` | 580 | 0 / 0 / 3 / 0 |
| [V91__manual_cost_source_review.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V91__manual_cost_source_review.sql) | `3c87411fc9d84a021eac7043c7a28131d7c8a201` | 4202 | 2 / 0 / 2 / 1 |
| [V92__cost_allocation_conservation.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V92__cost_allocation_conservation.sql) | `643dad2c5e257be5fb45c1b21d93bb9f04692ba4` | 8553 | 3 / 0 / 4 / 4 |
| [V93__cost_identity_collision_cases.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V93__cost_identity_collision_cases.sql) | `bafc622abef53aab915b62dad3b4c332c00f67af` | 4907 | 2 / 0 / 2 / 2 |
| [V94__cost_settlement_line_evidence_links.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V94__cost_settlement_line_evidence_links.sql) | `84fd831af46301af310f6e714e6659d2eef8fbef` | 6752 | 2 / 0 / 4 / 2 |
| [V95__settlement_line_multi_source_collision.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V95__settlement_line_multi_source_collision.sql) | `0ff81885547e8ae772b26cb75b1a4ac2c3beb16a` | 2464 | 0 / 0 / 1 / 2 |
| [V96__manual_return_receipt_claims.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V96__manual_return_receipt_claims.sql) | `683f45db6aaedace5178ffc9ef20790e37ea5e0b` | 6033 | 2 / 2 / 3 / 2 |
| [V97__customer_return_local_intake.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V97__customer_return_local_intake.sql) | `df7878f0c54f82f91c1f12107c099bb683a396df` | 6221 | 2 / 1 / 3 / 2 |
| [V98__wms_signed_return_provenance.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V98__wms_signed_return_provenance.sql) | `a356d4af0e984ff319a8ac77ca0a08396fdfe28d` | 6111 | 3 / 1 / 3 / 3 |
| [V99__signed_wms_return_discrepancy.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V99__signed_wms_return_discrepancy.sql) | `603bb2b6c723c454d725b3a772d7c907519ca36d` | 6202 | 2 / 1 / 1 / 4 |
| [V100__wms_return_qc_review.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V100__wms_return_qc_review.sql) | `2bc5184b19a1ceed7160b689bb16920b2920729e` | 4471 | 2 / 1 / 1 / 4 |
| [V101__wms_key_possession_challenge.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V101__wms_key_possession_challenge.sql) | `f275a2b7c8a4748f06dff2641a4b8662acb92c5a` | 4208 | 2 / 0 / 2 / 3 |
| [V102__settlement_line_composite_identity.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V102__settlement_line_composite_identity.sql) | `7cac4d4302d2fec3a9c30fce70cefe97a94f323f` | 5843 | 1 / 0 / 1 / 2 |
| [V103__profit_snapshot_immutability.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V103__profit_snapshot_immutability.sql) | `3e64f95f08ad8d28d2dd7fcb698d7ba7daf273cf` | 4889 | 0 / 0 / 0 / 4 |
| [V104__versioned_profit_capture_fingerprint.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V104__versioned_profit_capture_fingerprint.sql) | `530c7c17f73bceefd00ff473d35d63d8d2c823a7` | 1386 | 0 / 2 / 0 / 0 |
| [V105__strict_profit_capture_fingerprint_pairs.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V105__strict_profit_capture_fingerprint_pairs.sql) | `c62dafc1fd7edbb77e3ffc8f911f29b3a0259764` | 1321 | 0 / 2 / 0 / 0 |
| [V106__sale_lot_assignment_claim_integrity.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V106__sale_lot_assignment_claim_integrity.sql) | `22f5beefcce976895204972236e1a03de7d326f6` | 16326 | 2 / 2 / 2 / 3 |
| [V107__signed_sale_dispatch_observation.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V107__signed_sale_dispatch_observation.sql) | `da4b76f3b2be1809b991b4c624e23d977066e059` | 6884 | 1 / 0 / 1 / 2 |
| [V108__dispatch_custody_external_evidence_dossier.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V108__dispatch_custody_external_evidence_dossier.sql) | `04ddb8638c471767e95dadd48fed577128017da2` | 11772 | 2 / 0 / 3 / 4 |
| [V109__custody_original_content_recomputation.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V109__custody_original_content_recomputation.sql) | `66c2f2eb60c1f35a9c705137418a5e62d1755810` | 7132 | 1 / 0 / 1 / 2 |
| [V110__custody_original_governance_audit.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V110__custody_original_governance_audit.sql) | `dce6a1c56d54a35be8ca774ee7590de8457e5f86` | 8900 | 3 / 0 / 2 / 6 |
| [V111__custody_claimed_issuer_signature_evidence.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V111__custody_claimed_issuer_signature_evidence.sql) | `0a4667f27ea408e127f24940caf50b047d0a92f9` | 13212 | 2 / 0 / 2 / 3 |
| [V112__receipt_cost_source_claim_and_v92_exclusivity.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V112__receipt_cost_source_claim_and_v92_exclusivity.sql) | `63339205e849613a1c206d8eb0d4153950ea08e8` | 10666 | 3 / 0 / 1 / 5 |
| [V113__receipt_read_epoch_aba_guard.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V113__receipt_read_epoch_aba_guard.sql) | `cb940b0dc5957aeeac06d2e2541923851c50947f` | 5166 | 1 / 0 / 0 / 1 |
| [V114__skip_identical_purchase_scope_epoch_updates.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V114__skip_identical_purchase_scope_epoch_updates.sql) | `e9020d9d93a8c4d8c814dbd956fd4d313e366ee9` | 2730 | 0 / 0 / 0 / 0 |
| [V115__limit_epoch_transition_multiset_to_update.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V115__limit_epoch_transition_multiset_to_update.sql) | `55efea665a1a2f235b79c07b5a1a2b4021f6e9e7` | 2720 | 0 / 0 / 0 / 0 |
| [V116__reports_authorization_revision.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V116__reports_authorization_revision.sql) | `3c378d7fa4917a47b720a538a219a4e31ff61340` | 2401 | 0 / 4 / 0 / 3 |
| [V117__sale_lot_cost_range_identity.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V117__sale_lot_cost_range_identity.sql) | `a8c2365f257f495298c43718f555105a22ec6d9a` | 3622 | 1 / 0 / 1 / 2 |
| [V118__sale_lot_cost_range_alias_fix.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V118__sale_lot_cost_range_alias_fix.sql) | `01c32abfba946be643f7673edb9ba0d29c0b2760` | 2345 | 0 / 0 / 0 / 0 |
| [V119__immutable_local_refund_cost_basis_and_reservation.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V119__immutable_local_refund_cost_basis_and_reservation.sql) | `42beddc6348c7a093a5c8343dd487e3725676c15` | 10247 | 2 / 0 / 1 / 4 |
| [V120__original_cost_basis_variable_alias_fix.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V120__original_cost_basis_variable_alias_fix.sql) | `4419c940df5ae95fbbf3f28b62f1a4859f712af5` | 4209 | 0 / 0 / 0 / 0 |
| [V121__refund_evidence_nonreusable_revision.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V121__refund_evidence_nonreusable_revision.sql) | `c6325bc8b9fb874ece93cd00bee111c74f9c41aa` | 1735 | 0 / 4 / 0 / 2 |
| [V122__refund_reservation_quantity_evidence_revision.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V122__refund_reservation_quantity_evidence_revision.sql) | `6528d14022128b4862fe0c8354358c56b5cbc476` | 2109 | 0 / 1 / 0 / 1 |
| [V123__refund_compensation_proposal_approval.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V123__refund_compensation_proposal_approval.sql) | `ee1b8cbffaa0faabf6f769d67dfd42b43ff63758` | 2604 | 2 / 0 / 0 / 2 |
| [V124__settlement_category_mapping_draft.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V124__settlement_category_mapping_draft.sql) | `bf67d1beb661ee1196fb1ba6a323d8a74f54cfc0` | 1196 | 1 / 0 / 0 / 1 |
| [V125__settlement_category_independent_review.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V125__settlement_category_independent_review.sql) | `03026e0705da0b1b45564ff2642f9e8a2cce3368` | 2172 | 2 / 0 / 0 / 2 |
| [V126__local_credential_version_and_password_audit.sql](https://github.com/kunlong-luo/merchivra/blob/7c76895b9d7d15228b3d4a4ca3ec23d83db2488f/apps/server/src/main/resources/db/migration/V126__local_credential_version_and_password_audit.sql) | `01073f3db3e0045dca1e24965f41497141bca4e5` | 828 | 1 / 1 / 0 / 0 |

## 验收边界

未实际运行PostgreSQL18、Flyway或数据库catalog。本静态索引只用于查表与评审，不可作为建库脚本或已通过迁移的证明。对照[物理模型](physical-data-design.md)与[验收](../requirements/acceptance.md)的AC-ARCH-01/02：disposable PG18应用全迁移，从空库及代表性旧库提取实际列、默认值、约束、索引、视图、触发器、函数、序列、权限及Flyway历史，逐项比较（包括动态SQL、隐含索引及DROP/ALTER效果）。逐端点/Service/表/FR/测试映射仍待后续；不从合成数据或静态声明确认真实净利润。
