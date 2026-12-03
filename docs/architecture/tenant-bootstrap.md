# IAM-001 · 多租户、多用户、多店铺与细粒度授权设计

**PROPOSED · PRODUCT-DESIGN-01 · 2026-12-04。** 维护者确认四项为正式范围，具体角色/权限、迁移与G2评审待批准。[旧设计快照](https://github.com/kunlong-luo/merchivra/blob/d4ac0323cef7620b82dad543602a95a6b95ed017/docs/architecture/tenant-bootstrap.md)。源码抽样：TenantAccessService 验证活动租户及OWNER/OPERATOR_READ；AuthController提供可用租户与切换；LocalTeamService支持Owner/单店只读邀请及SECURITY_REVIEWER。完整租户管理、自定义RBAC、多店绑定、字段权限未核实现，不得宣称完成。

## 1. 身份与资源模型

部署实例包含多个租户（独立经营组织）；全局用户凭据独立于租户，一个用户可加入多个租户，每个membership含状态及授权版本。每租户可有多个成员和多个Owner（至少一个有效Owner）。实例系统管理员与租户管理员分离。租户拥有多个Seller Account（店铺）及多个Marketplace；站点币种、时区、region和真实授权版本独立。内部店铺ID与外部Seller ID不混用。跨租户重复绑定同一外部Seller进入权属/授权冲突核查，未批准不自动共享连接或费用。商品、供应商、仓库、费用池可能是租户共享资源，不能从单店读权限推导共享采购价或全部库存权限。

```mermaid
erDiagram
 APP_USER ||--o{ MEMBERSHIP : joins
 TENANT ||--o{ MEMBERSHIP : owns
 TENANT ||--o{ ROLE : defines
 ROLE ||--o{ ROLE_PERMISSION : includes
 MEMBERSHIP ||--o{ GRANT : receives
 ROLE ||--o{ GRANT : binds
 GRANT ||--o{ RESOURCE_SCOPE : restricts
 TENANT ||--o{ SELLER_ACCOUNT : owns
 SELLER_ACCOUNT ||--o{ SELLER_MARKETPLACE : covers
 TENANT ||--o{ WAREHOUSE : owns
 TENANT ||--o{ AUDIT_EVENT : records
```

逻辑实体，非物理DDL。复用/扩展现有membership、role_binding及account scope；不建第二套权限事实库。复合FK/唯一约束及回填需G2核验。

## 2. 权限计算与委派

请求验证会话、活动membership，按**同一授权绑定的角色动作 + 资源范围 + 字段/用途限制**求交集；多个有效授权仅对各自匹配动作的资源求并集。禁止把角色A写权限与角色B店铺范围拼接。默认拒绝；账户/租户禁用、撤销、资源不匹配、独立审批和安全门禁优先。店铺范围可指定店铺/站点或明确全租户店铺（是否包括未来新增店铺须显式确认）；仓库、共享主数据及财务字段独立范围。

权限码候选 resource.action，如 order.read、catalog.map、purchase.approve、inventory.adjust、finance.cost.write、finance.review、profit.read、report.export、shop.connect、member.invite、role.grant。读取、创建、修改、审核、冲正、导出、同步、连接、配置各自授权。字段组含普通业务、成本利润、资金、受保护PII；没有角色可以读取明文外部密钥。菜单只是权限投影，API/Service/Repository/DB/Worker强制校验。列表、计数、搜索提示、报表、导出、通知、缓存、文件也不得泄漏越权资源。

自定义角色仅本租户，由具备role.grant及相应可委派范围的主体管理，不得授超自身可委派能力、自己提权、跨租户复制授权或通过角色叠加绕过审核。变更使用版本、审计与事务。

## 3. 预置角色矩阵（候选，可收窄）

| 角色 | 业务读取 | 本域写入 | 成本/资金 | 审核 | 成员/授权 |
|---|---|---|---|---|---|
| 实例系统管理员 | 默认无 | 无 | 无 | 无 | 实例租户生命周期/首Owner受控引导 |
| 租户Owner | 本租户 | 按授权 | 显式授权 | 非本人且满足独立资质 | 本租户可委派范围 |
| 租户管理员 | 授权范围 | 店铺及配置 | 默认无 | 默认无 | 限可委派范围 |
| 运营 | 指定店铺订单/商品/库存 | 映射、授权同步、待办 | 默认无 | 否 | 否 |
| 采购 | 采购/供应商/仓库范围 | 采购草稿、交付 | 采购单价按需 | 默认否 | 否 |
| 仓库 | 指定仓库/任务 | 收发、调拨、盘点申请 | 默认无 | 默认否 | 否 |
| 广告 | 指定店铺/Profile | 导入、分析 | 授权广告费 | 否 | 否 |
| 财务 | 授权店铺/费用池 | 成本、对账、财务候选 | 显式范围 | 不审本人 | 否 |
| 独立审核 | 指定证据 | 复核/驳回 | 核验所需字段 | 明确授权且不同主体 | 否 |
| 只读 | 指定数据 | 无 | 默认无 | 否 | 否 |

导出独立授权；外部连接、真实写入仍受原平台与安全门禁。实例管理员负责部署健康、备份、租户生命周期，不默认有租户业务权限；底层数据库运维属受审计高信任边界，不提供隐形模拟登录。Owner与审核角色叠加不替代独立主体，保留现有双人/多人审核规则。

## 4. 生命周期与会话

- 首次安装受保护引导首租户/Owner，重复拒绝；公开dev默认值非生产秘密，CLI恢复保留，真实部署独立凭据。
- 新租户由实例管理者创建并邀请首Owner；停用阻止切换及新任务，保留原始事实和审计；删除/保留策略待审批。
- 邀请一次性、有期限、绑定租户/角色/范围/发起人。已有全局账号须本人认证后加入，不覆盖原密码；过期、撤销拒绝。成员禁用不影响其其他租户的独立资格。
- 角色变更、范围缩减、成员撤权重验授权版本；最后有效Owner不可移除；Owner移交双向确认、审计并处理原权限。
- 租户切换服务端验证，清除旧路由、查询缓存、表单、下载链接、敏感状态，刷新菜单。多个标签页旧上下文拒绝或重新选择，不静默写入另一个租户；已提交事务不能承诺撤销。
- 用户任务保存不可变tenant/account/marketplace、发起人、动作及授权版本，提交/执行/下载重验；撤权暂停或取消未提交工作。系统调度使用独立最小服务授权及连接版本，不借用用户身份；重新授权不改变旧任务归属。
- 敏感操作记录actor、tenant、资源、动作、版本、requestId、时间、结果、脱敏前后值；原有独立财务/安全审核不可绕过。

## 5. 原型与安全验收

实例租户目录（无业务财务）、租户选择、成员/邀请、角色权限、资源范围树、授权预览/变更审计、店铺/站点目录、个人安全/会话。覆盖正常、无租户、禁用、无权、最后Owner、冲突、过期、撤销。

至少两个租户各两个店铺、多站点、多个用户、相同SKU/订单号/仓库测试：跨租户、同租户无权店铺、共享成本字段、grant拼接、委派、最后Owner、登录后撤权、标签页切换、异步导出/同步、缓存与权限竞态。详见 [SEC-002](../security/tenant-enforcement.md) 和 [QA](../requirements/acceptance.md)。此为设计规格，未执行或签署。
