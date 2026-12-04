# SEC-002 · 服务端租户与资源授权执行规范（G2 候选）

**状态：Proposed；不是已生效安全功能。** 深化 [IAM-001](../architecture/tenant-bootstrap.md) 与 [ADR-0002](../architecture/adrs/0002-tenancy.md)。

## PRODUCT-DESIGN-01 · 细粒度授权与撤权扩展

目标角色/授权合同唯一见[IAM](../architecture/tenant-bootstrap.md)。有效权限为同一grant的action+scope+field匹配，多个grant分别匹配再取并集；独立审核/禁用/撤销优先。列表、计数、聚合、搜索提示、详情、下载、任务、缓存、文件、通知均使用相同服务端范围；共享商品、仓库、成本对象独立授权。跨租户不可查询；403/404按防枚举策略；拒绝日志不泄漏目标存在性。

| 新负例 | 预期 |
|---|---|
| A角色有S1写，B角色仅S2读，向S2写 | 拒绝，不能拼接grant |
| S1只读请求共享采购价、S2数量或利润字段 | 拒绝/字段裁剪，无聚合旁路 |
| 管理员授超自身可委派能力或其他租户角色 | 拒绝并审计 |
| 撤权后复用旧标签页、缓存、导出链接或排队任务 | 重验授权版本，拒绝/暂停未提交工作 |
| 同一人以Owner和审核角色批准自己的证据 | 独立审核拒绝 |
| 实例管理员直接查租户财务 | 默认拒绝 |

以上新增设计合同未执行，Owner/OPERATOR_READ基础不得冒称完整权限实现。

## 1. 最低权限原则

用户会话明确 `actorId` + `activeTenantId` + `grantedAccountScopes` + `roles`。会话只能使用已认证关联的成员关系，不能因为请求里出现 `tenantId`、`sellerAccountId` 就推断授权。

| 场景 | 必须校验 | 失败策略 |
|---|---|---|
| 订单 GET /orders/{id} | 用户属于 tenant；订单属于 tenant；账号/Marketplace 在授权范围 | 返回不可见（禁止资源枚举） |
| SKU 映射修改 | tenant + catalog.map及同grant店铺/Listing范围（候选） | 403/404 + 审计 |
| 财务成本写入 | tenant + 对应cost.write等动作、同grant成本对象/字段范围（候选） | 禁止未授权写入，历史成本不能被覆盖 |
| 同步触发 | tenant + Seller 账户操作权限 | 防重复 run / 跨租户任务 |
| 同步 Worker | 任务固定 tenant/account + 可追踪服务权限 | 不接受外部消息覆盖 tenant |
| 导出 | tenant + 明确角色/账号范围 | 审计导出范围、删除临时文件 |
| 缓存 | tenant + account + resource scope 前缀 | 不缓存跨租户可见的结果 |

## 2. 越权防御路径


```mermaid
flowchart LR
Req["请求/后台任务"] --> Auth["认证主体或已授权 Task Context"]
Auth --> Scope["获取 Tenant + Account ACL"]
Scope --> Svc["业务应用服务"]
Svc --> Repo["Tenant-aware Repository"]
Repo --> FK["Composite FK/Uniqueness + 可选 RLS"]
FK --> DB[("PostgreSQL")]
Svc --> Audit["审计操作与拒绝（脱敏）"]
```

**要求**：认证授权在 API/Service/DB 至少双层实施。可选 RLS 是附加层，不代表任何登录用户都可直接访问数据库。

## 3. 数据库隔离设计

- `(tenant_id, account_id)` 复合外键验证账号所有权；order/item/finance/observation/sync 各有 tenant_id。
- 对请求查询的 `tenant_id` 来自服务端 Session/Worker context，数据库 Repository 强制过滤；失败不退回全表查询。
- 如果最终使用 PostgreSQL RLS，连接池必须确保上下文不会串到下一租户，事务作用域设置/恢复并有集成测试。
- 管理员可以管理自己租户的 Seller 连接，但任何人不得读取原始 refresh token。
- 首次 Owner 初始化需要一次性随机引导令牌和重复初始化拒绝；不允许公开默认管理员密码。

## 4. 负面测试矩阵

| Test | 攻击/异常 | 预期 |
|---|---|---|
| SEC-T01 | Tenant A 请求 Tenant B 的订单 UUID | 无数据泄漏，不暴露订单存在 |
| SEC-T02 | 同租户运营访问不被授权的 Seller Account | 服务端拒绝 |
| SEC-T03 | 请求体传 `tenantId=B` 并期望越权 | 服务端忽略/拒绝外部 tenant |
| SEC-T04 | 背景任务的 account 不属于持久 tenant | DB FK 或 Service 不允许入库 |
| SEC-T05 | 在共享连接池换租户后复用 DB Connection | 没有先前租户内容 |
| SEC-T06 | 财务用户访问原始 Seller Token | 不可能读取或返回 |
| SEC-T07 | 无权只读角色尝试下载利润数据 | 拒绝导出并记录审计 |
| SEC-T08 | 跨租户命中相同 Redis key | 不返回他人缓存结果 |
| SEC-T09 | 重新初始化拥有默认 Owner 口令 | 阻止且记录安全事件 |

## 5. 待评审

身份提供方、JWT vs Cookie session、MFA、RLS 是否列为生产硬性标准、日志/缓存数据留存与删除期限。它们依赖 DEC-04/09/11，必须在真正实现认证前经过安全审查。


## PRODUCT-DESIGN-01 · 上下文回退与邀请防护增量

源码核查见[RTM第三轮](../requirements/traceability.md)。现有TenantAccessService对失效选择可回退首个allowed租户；目标规则为已有选择失效或期望上下文不一致拒绝，不自动改归。旧标签页、切换并发、撤权后请求及直接API需要同时验证，不将前端缓存清理视为服务端门禁；没有实测攻击证据不称已发生越权。

已有账号接受邀请须认证并匹配token绑定身份，不修改全局密码；缺省角色不应成为Owner；委派、授权版本及范围在接受时重验。具体候选API见[API-001](../architecture/api-contracts.md)。所有新增规则尚未执行。


## PRODUCT-DESIGN-01 · 第八轮规范优先级勘误

现行实现复用同源Session/CSRF（DEC-09正式方案仍待签署），旧§5 JWT vs Cookie是历史评审议题，不表示现行Web接受JWT。旧§1“运营/Admin”“Financial/Admin”是历史角色示意，不能作权限判断；候选以[IAM-001 §6/8](../architecture/tenant-bootstrap.md)动作+资源+字段同grant、独立审核及明确委派为准。首次初始化实际是受控环境配置/空库bootstrap；早期随机引导令牌是候选，未证明已实现，不因dev示例默认值承认生产秘密可公开。禁止重写已存在凭据，真实接入前独立私有配置及安全审查。

单个动作不得拼接grant；复合业务操作的多个必要动作分别校验完整grant及同tenant/业务关联，审批仍需独立真实主体。服务端上下文失效失败封闭；任务执行/提交/下载重验授权版本。RLS及数据库账号权限按G2另评审，不冒称已实施。现行Mock sandbox检查LOCAL/UNCONFIGURED不能作为持久真实库隔离证明，目标禁止在真实业务库合成写入。新增权限码未注册/未授予默认拒绝。完整负例、迁移和真实运行验收尚未执行。

## PRODUCT-DESIGN-01 · 第二十轮全局授权复核

[API-003](../architecture/api-endpoint-inventory.md)477个显式注解行与索引吻合，非HTTP运行验证；[IAM](../architecture/tenant-bootstrap.md)§19明确条件字段及审查候选。所有入口均执行同一grant动作/资源/字段/用途匹配，协议/健康例外仅限原协议。订单行原币金额需候选field.funds_read或批准投影；PII仅合法确需及field.pii_read，不新增采集，未知引用类型拒绝，任何角色不读取原始秘密。聚合、导出、作业结果、异常及缓存不旁路；ops全租户scan现会清除缺席finding，局部权限不得调用或模拟完整；后台服务身份独立授权及版本复验。Ads review必须不同importer并独立finance.review及原始范围，不授普通导入者。候选未实施，不降低现有Owner/OPERATOR_READ、FBA及安全独审门禁；完整角色矩阵及运行验证待办。

## PRODUCT-DESIGN-01 · 第二十一轮角色、委派及投影

[IAM-001 §20](../architecture/tenant-bootstrap.md)90码×10模板B/E/默认拒绝矩阵；B仍需确认和scope，E单独显式授权，模板不直接授grant。实例身份与租户业务隔离，Owner不是万能权限，Q独审按域及真实不同actor；role.grant/revoke须显式purpose及可委派scope，不以Seller角色证据审核授成员权限；旧Owner/SECURITY_REVIEWER及FBA能力保留。首个安全审核者受控引导不依赖已存在审核者，紧急撤销不受旧grant有效期限制。菜单/按钮只是能力投影，服务端提交和任务/下载复验；REDACTED与UNKNOWN/0区分，数量DTO须批准、PII最小用途，缓存/导出无旁路。矩阵及动态分支尚未运行验证，AC-ARCH-M01–M08待执行。
