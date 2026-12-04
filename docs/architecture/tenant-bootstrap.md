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

权限码候选 resource.action，如 order.read、catalog.map、purchase.approve、inventory.adjust、cost.write、finance.review、profit.read、report.export、shop.connect、member.invite、role.grant。读取、创建、修改、审核、冲正、导出、同步、连接、配置各自授权。字段组含普通业务、成本利润、资金、受保护PII；没有角色可以读取明文外部密钥。菜单只是权限投影，API/Service/Repository/DB/Worker强制校验。列表、计数、搜索提示、报表、导出、通知、缓存、文件也不得泄漏越权资源。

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


## 6. 权限字典及角色矩阵增量候选（2026-12-04；第八轮补齐）

以下动作后缀逐项展开成独立权限码，禁止通配符自动授权。read不隐含export、write不隐含approve、scope不隐含敏感字段。未注册动作拒绝。

| 前缀 | 动作后缀 | 资源范围 |
|---|---|---|
| dashboard | read | 店铺/站点及指标字段 |
| shop | read/create/update/connect/revoke | 店铺/站点；create需租户级 |
| catalog | read/create/update/map/import | 共享SKU或Listing |
| order | read/sync | 店铺/站点，不含远程写 |
| purchase | read/create/update/submit/approve/receive/return | 供应商/采购单/仓库 |
| inventory | read/receive/issue/transfer/count/adjust/approve | 仓库/批次，调拨两端授权 |
| logistics | read/create/update/reconcile | 店铺/站点/货件/仓库 |
| ads | read/import/sync/connect/revoke | 店铺/Profile |
| cost | read/write/allocate/submit/review/correct | 成本对象/费用池 |
| finance | read/import/reconcile/submit/review/close/reopen | 店铺/费用池/期间 |
| profit | read | 店铺/站点/报表版本 |
| operations | read/configure/resolve | 关联业务资源及动作 |
| data | read/import/sync/retry/cancel | 任务来源资源，不授底层动作 |
| report | read/run/export/download | 报表与底层查询权及字段资格；run为任务创建/推进/恢复候选，非关账/过账 |
| settings | read/configure | 租户参数/字典；不含关键政策审批、实例运维或秘密 |
| member | read/invite/update/revoke | 本租户可委派范围 |
| role | read/create/update/grant/revoke | 本租户可委派范围 |
| audit | read | 授权事件范围 |
| evidence | read/upload/download/review/manage/approve | 处置/原始证据、文件、关联业务资源及用途；租户容量需完整范围；无删除码 |
| instance | tenant_create/tenant_suspend/tenant_restore/health/backup/restore | 独立实例运维 |
| field | cost_read/profit_read/funds_read/pii_read | 同一binding的资源、字段及用途 |

| 角色 | 默认动作候选（限定资源） | 默认排除 |
|---|---|---|
| 实例管理员 | instance域逐项授予 | 租户业务、密钥 |
| Owner | 租户业务与管理域按需显式授予 | 自审、PII、远程写、隐式导出 |
| 租户管理员 | shop.read/create/update；member.read/invite/update/revoke；role.read/create/update/grant/revoke；audit.read | 财务、独立审批、超范围委派 |
| 运营 | dashboard.read；catalog.read/map；order.read/sync；inventory.read；operations.read/resolve | 成本资金、采购写 |
| 采购 | purchase.read/create/update/submit/return；catalog.read；inventory.read | 自审、过账；采购价另授field |
| 仓库 | inventory.read/receive/issue/transfer/count；purchase.read/receive；logistics.read | 自审、成本资金、直接盘点调整 |
| 广告 | ads.read/import/sync；catalog.read | 真实授权、竞价、利润 |
| 财务 | cost.read/write/allocate/submit/correct；finance.read/import/reconcile/submit；profit.read；显式field.cost_read/profit_read/funds_read | 自审、独立关账 |
| 独立审核 | purchase.approve；inventory.approve；cost.review；finance.review按资质和任务授予，显式配套read/field | 审本人、任意业务写 |
| 只读 | 资源范围内明确选择read | 写、审核、同步、导出和敏感字段 |

模板非自动生效授权。Owner和审核角色不得替代独立主体；同一绑定校验动作、资源及字段；导出和下载须同时具备底层read及字段资格。角色编辑预览差异与受影响成员，版本CAS、审计同事务；禁止自提权、过期版本、最后Owner撤销及直接删除被引用角色。停用提升授权版本，旧会话、任务及下载使用时重验。新增店铺不自动进入指定scope；动态全租户范围待批准。聚合、计数、搜索提示、通知、缓存均不得旁路字段或行过滤；遮罩与UNKNOWN分别呈现。逐动作允许/拒绝/跨店/撤权/并发/导出测试待执行，沿用AC-PD-01～05。RLS及审批资质待G2确认。


## 7. 第三轮源码差距与上下文/邀请契约

基线见[RTM第三轮](../requirements/traceability.md)。TenantAccessService.currentTenant/currentReadTenant 在session选择不在allowed集合时取allowed.getFirst并写回；这证明回退行为，尚未证明可利用的越权写入。候选：首次选择与已选失效分开，已选失效或旧上下文返回明确拒绝/重新选择，不迁移原请求；页面显式传预期tenant/contextVersion，服务端以session及DB权限为准。切换、撤权与提交竞态必须验证，不以缓存清理代替安全检查。

LocalTeamService.invite/accept 对已存在local_credential.login_name拒绝，accept新建用户/凭据/成员；LocalTeamController缺省invite role为OWNER，前端TeamWorkspace及team.ts只支持OWNER/OPERATOR_READ单店邀请。候选：角色显式选择、默认不授Owner；已有账号需本人认证且身份匹配、token与tenant/角色/scope绑定，原密码不被覆盖；接受时重验发起人委派资格及有效期，成员撤权不影响其他租户。迁移不得将历史单店授权扩大。接口见[API-001](api-contracts.md)，正反例见[QA](../requirements/acceptance.md)。仍PROPOSED，未修改认证代码。


## 8. 第八轮权限字典一致性与授权执行候选

基线 [cd19363aca76](https://github.com/kunlong-luo/merchivra/tree/cd19363aca762cc9daef31e44a37fb83be8978ea)：逐字提取API候选中37个可识别的域权限码，原IAM字典80码，发现未注册report.read与settings.configure；本轮补全并独立增加settings.read供参数只读，合计83码候选。不是已创建DB权限或已授权角色。除字典外不隐式扩大任何默认角色，所有新权限默认拒绝，待维护者审批与迁移。settings.read/configure不含财务政策审批、文件底层读、实例运维、密钥访问；report.read须同时满足实际报表所依赖的数据和字段资格。历史Financial/Admin等泛称不构成授权。

复合业务操作统一判定：单个grant内匹配该动作及其资源/字段/用途；多个独立资源动作（如PO收货和仓库入库、报告读取和导出）需分别有完整匹配的grant，不能把一个动作的能力与另一个grant的scope/字段拼接；各资源之间的同tenant/站点/业务归属及独立复核仍是额外约束。读集合是分别有效grant结果的并集，不从一个站点权限推导共享资源。审批需不同真实actor及独立资格，不能用多角色代替两人。实例角色不得映射为租户Owner，个人偏好仅认证本人，系统任务使用独立服务身份与固定scope，不继承发起人超范围资格。

权限评审必须逐端点明确所有必要动作的AND/OR、资源归属路径、字段、purpose、是否双边权限、独立审批、拒绝优先级、版本及审计；前述斜线缩写（如read/write/review）是动作目录不是“任一即可”。真实执行未实现；完整端点级权限矩阵及数据库迁移待下一轮。参见[SEC-002](../security/tenant-enforcement.md)与[API-001](api-contracts.md)。


## 9. 第十轮实际鉴权控制点与目标权限复核（候选）

[API-003](api-endpoint-inventory.md)按475个显式method/path定位现行鉴权调用：425个直接currentTenant（Owner）；4个直接currentReadTenant；其余46个归为私有helper间接调用、协议/个人身份/租户选择、Demo等。FbaPurchaseExceptionController及OperationsExceptionInsightsController的permitted调用Owner gate与FbaExceptionPermissionService.require；已有VIEW、ASSIGN、REVIEW、RESOLVE、CONFIGURE能力不能降级为普通角色。OperationsController同样使用域能力，状态DONE需RESOLVE，其他状态/认领/暂缓按原能力区分；POST bulk-resolve/preflight是只读预检但保留现行RESOLVE能力。WMS QC decision和Seller角色decide保留独立审核；MarketplaceReadController authorizedMarketplace及SQL保持显式站点范围。没有直接helper调用不是越权证据；现行Owner也不等于目标细粒度授权。

83项权限目录本轮不新增。API-003的69个方法候选仅作为后续审核输入，406个待逐method；不自动发放任何权限。Ads review、密钥轮换、Seller角色双审等独立资格需专门评审，不把connect/import等普通权限自动扩为review。对每个接口补明确AND/OR、同grant资源及字段、独立审批、动态动作分支、拒绝与审计；复合业务分别完整验证资源，不把一个grant的scope和另一个grant动作拼接。后续迁移先进行旧授权对照并验证不扩权。实例、用户、租户和服务身份仍分开。AC-ARCH-03未通过运行验证。

## 10. 第十一轮高风险财务权限

[API-003](api-endpoint-inventory.md)29个原待核method补候选（累计98/475），均使用现有83码。独立审核主体：来源≠maker，分摊≠source maker及proposer，碰撞≠claim maker及case opener，结算行≠source maker及link recorder，银行≠requester及importer。不同角色不代替不同主体。cost.review/finance.review不隐含读取、字段、跨资源或审计资格。资金账户与共享费用/期间scope未定；覆盖不足拒绝或标不可判断。不授予任何现有用户，新候选默认拒绝。

## 11. 第十二轮报表运行与退款/批次候选

权限目录本轮由83补为84码：report.run只用于创建/推进/恢复计算任务，不能由report.read/export推导，不能用于关账、过账、重写快照或实际利润确认。现有默认角色模板不自动添加此码。报表运行/读取需report.read、profit.read、相应field、底层订单/成本/财务权限及完整cohort，每个动作与其资源/字段同grant；无覆盖则拒绝或明确非整期。step/resume实际无actor参数，后续要引入可审计执行身份/授权版本及提交重验，禁止转移原任务scope。退款本地数量/金额修订、撤回用finance.reconcile候选；独立申请/审核分开，拒绝亦遵循原资格及证据版本；实收声明非库存receive，签名证据非外部实发。退款和原批次/仓库/费用范围需分别授权；禁止用过滤未授权退款/共享容量造成错误利润。其余字段、资金/PII、审批资质和专用动作仍待逐DTO审核。[API-003](api-endpoint-inventory.md)累计143候选，默认拒绝，未实施。

## 12. 第十三轮采购/库存/FBA基础权限候选

[API-003](api-endpoint-inventory.md)累计178/475候选，84码不变。采购单读与金额字段分离，现有Detail/PendingReceipt含unitCost，无成本权限须拒绝或经批准的新投影；采购approve独立于creator，已批准取消另需独立批准为候选。收货分别满足purchase.receive(PO/ASN)与inventory.receive(目标仓)，共享SKU不继承店铺资格。库存OUTBOUND需issue；TRANSFER需源transfer+issue、目的transfer+receive（每一动作完整grant）；COUNT需count及adjust且独立approve前置，现行普通COUNT直接写，必须先实现审批才能给非Owner开放。recent/ledger返回跨仓引用不得泄漏另一端。FBA本地货件按logistics.create/update/reconcile与read区分，差异审核独立于creator及该行收货作者；dispatch/startReview/finalizeReview现无actor参数，候选补主体、授权版本和审计。所有回包、游标、重试需重新授权，不借用旧Owner资格或扩展至Amazon写/实际库存认证。未实施。

## 13. 第十四轮质检及批次/ASN权限候选

[API-003](api-endpoint-inventory.md)236/475候选、84码不变。inventory.adjust暂作为QC记录/批次relabel候选（待评审是否细分），绝不隐含可售调整；legacy扣库存另需候选独立approve。release同时核inventory.approve及receive，现排除最终inspectedBy，候选排除参与grade者，禁止用多角色自审。split/move/putaway分别核原批次和目的货位，拣货须完整候选位置范围，不能由共享SKU/店铺自动授权。ASN与FBA链接共同核PO/仓/站点/Listing，confirm不同proposer，撤回保留原PROPOSED/DRAFT规则（现不要求独立撤回）；不自动授跨域或外部写。扫描和聚合必须完整授权或明确非完整；游标/重放/历史读取均核现行scope与敏感字段。未实现。

## 14. 第十五轮独立证据权限候选（90码）

新增evidence.read（元数据）、upload（元数据或原件提交）、download（原始字节）、review（独立元数据审阅/拒绝）、manage（hold/释放申请/保留提议/处置申请及容量）、approve（hold释放/保留/处置独立批准）6码，84→90，不自动加入默认角色。read不授download，review不授download，manage不授approve，report.export不授原件。所有动作与原receipt/PO/供应商/仓/批次/处置及文件内容资格同grant，敏感信息无法确认时拒绝；审计读取另audit.read，容量完整租户范围及阈值另settings.configure。独立主体按源码逐动作区分（hold释放≠requester；retention≠proposer/uploader；处置评审≠requester/uploader；proof≠submitter/executor）。审批不意味着删除权限，无删除码。库存动作按type分支，盘点观察/申请不授adjust；短缺审批需approve及adjust，盈余仅可绑定已释放未定位量，目的ack不重复入账。过期隔离独立审批和未确认在途可售控制属于候选缺口。详见[API-003](api-endpoint-inventory.md)，276/475候选未实施。

## 15. 第十六轮供应商与补货权限候选

[API-003](api-endpoint-inventory.md)325/475候选、90码不变。采购差异review/close及claim submit/approve/close/cancel按实际action分别校验，拒绝通用purchase.update越权审批；claim现不同creator，候选进一步排除实际submitter。规则报价读取/返回单价和估价需cost.read+field.cost_read，报价写另purchase.update+cost.write，草稿创建不隐含批准；若无金额权限，当前DTO默认拒绝，候选批准无金额投影。补货读取同时绑定站点/Listing/共享SKU、订单覆盖、供应商及本地PO/仓，跨域派生亦不隐含共享资源读；部分授权不得计算全量评分、交期、采购承诺或扫描。阈值配置不授库存调整，审批/索赔不授外部下单/支付/退款。未实施。

## 16. 第十七轮同步任务与旧FBA能力迁移候选

[API-003](api-endpoint-inventory.md)367/475候选，90码不变。旧FBA VIEW/ASSIGN/REVIEW/RESOLVE/CONFIGURE/MANAGE必须独立保留，通用operations/role候选仅额外AND门禁，不可合并导致升级；未定制Owner FULL为现行行为，不是新IAM默认授权。grant/revoke按差量及可委托范围，禁自改、版本/审计、最后管理员与独立复核待实施。job scope绑定tenant/店铺/站点/stream/source mode/执行者及委托版本；同步角色与Seller授权、真实开关是独立门禁，后台调度不继承已撤权用户；当前start/step无actor参数，候选补事务内复验。Demo全局合成快照及Sandbox LOCAL-资格不是生产租户隔离证明；只独立合成环境显式data.read/sync资格，普通租户grant不隐含，不能启用真实库seed。Ads金额字段独立，Seller OAuth不复用。未实施。

## 17. 第十八轮财务权限候选

[API-003](api-endpoint-inventory.md)424/477候选，90码不变；索引补录2个真实POST，非新功能。finance.read不隐含field.funds_read、cost.read/field.cost_read、evidence.read或order.read/field.pii_read；聚合/分配/链接需完整同grant范围或批准投影，未知敏感字段默认拒绝。finance.import/reconcile/submit/review/reopen与cost.write/allocate/submit/review/correct及settings.configure分离，分类草稿与政策激活分开；独立reviewer约束按源review、分类review（不同申请人/草稿创建者）、item allocation（不同maker）保留，事件匹配/账单关联/广告分配独立审核为候选缺口。Reports真实Seller授权及role/grant revision、用户任务委托另核，不由数据权限推导；任何内部审批不授银行核证、实际付款或过账。未实施。

## 18. 第十九轮证据链与角色审核候选

[API-003](api-endpoint-inventory.md)477/477已索引候选，90码不变，仍需全量校验及维护者批准。evidence.read/upload/manage/review/approve/download按独立动作及完整源集合、仓/站点/签发主体/公钥/文件用途授权，evidence.download不隐含且本轮托管无下载端点，无删除权限；容量tenant全范围、metadata持久审计。费用诊断同时检查finance/cost字段与全部冲突集合。退货checker不同maker及V34/V35作者，QC checker不同QC maker/importer，托管checker不同submitter/importer/registrar，retention reviewer不同uploader/proposer，key verifier不同issuer/registrar。保留现SECURITY_REVIEWER+Owner及Seller账户范围，role.grant/revoke仅候选额外门禁，独立role证据请求及审核、紧急撤销不受旧grant有效期限制；不得凭新IAM授Amazon角色或启用真实OAuth。未实施。

## 19. 第二十轮全局权限复核与字段门禁（候选）

[API-003](api-endpoint-inventory.md)全主源码331文件、477显式注解行及185生成输入匹配；90字典码，末列75种词法引用、15种未直接引用、无未登记码。词法引用含否定和条件，不是运行时grant。修正历史示例finance.cost.write为唯一cost.write。所有端点执行动作/资源/字段/用途必须匹配同一grant（多个独立动作分别完整匹配），默认拒绝。明确字段分组：普通业务标识/数量不含敏感金额；采购/批次/成本需field.cost_read，销售/退款/结算/收付等原币金额候选field.funds_read，利润需field.profit_read；合法确需客户/收件人等PII需field.pii_read及最小用途批准，不新增PII采集、不授原始秘密；未知reference类型和字段默认拒绝。不得以字段过滤掩盖聚合不完整、用0代缺失或把金额通过导出/异常/搜索绕开。当前OrderItemView含itemSubtotal/currency但无buyer/recipient PII，完整DTO候选资金字段门禁，数量投影待批准及兼容性测试。Ads review候选finance.review+Ads/成本/证据完整范围且独立importer；全租户ops scan需完整来源权限及原FBA VIEW+CONFIGURE，局部范围不得清除全局finding。现有角色及旧API不因文档变化而改变。下一轮逐项完成90码角色×scope×field/purpose矩阵、15未引用码FR/候选API追踪及动态分支决策；独立审核、服务身份、敏感字段测试仍未验证。

## 20. 第二十一轮 · 逐权限角色矩阵与委派/字段合同（PROPOSED）

精确基线 [21926aa4086e7c5674b3e96fa71480217f98dce3](https://github.com/kunlong-luo/merchivra/tree/21926aa4086e7c5674b3e96fa71480217f98dce3)。[API-003](api-endpoint-inventory.md)477显式映射、90码（75种末列词法出现、15未直接出现）。此节是§3/6简表的细化，冲突以本候选矩阵的更窄规则为准，不修改现有角色或授予任何grant。10个模板为 I实例管理员、O租户Owner、A租户管理员、P运营、B采购、W仓库、D广告、F财务、Q独立审核、R只读；Q为按资格分开的审核任务集合，不是单一全能审批角色；现SECURITY_REVIEWER独立保留。矩阵 B=创建模板时建议预选，仍需维护者确认及具体scope，E=默认不勾选、单独显式授权/资格/用途批准，—=该预置模板不提供（自定义角色另审，不等于该用户永久禁止其他合规角色）。任何未绑定、禁用、未知资源、未经批准的能力均拒绝；不得将B当已发放权限。O的E不是Owner天然可用全部能力，O不预置PII；I不含任何业务grant。自定义角色不得改变系统安全门禁。

资源缩写：I=部署实例；T=租户；S=Seller账户；M=Marketplace；K=租户共享主数据/供应商/SKU；P=采购单及行；W=仓/货位；L=批次/货件；O=订单/行；A=Ads Profile；C=费用池/成本源；F=财务事件/期间/冻结报表；J=任务及不可变来源scope；X=关联业务资源完整集合；U=成员/角色/审计主体；E=证据/文件/公钥及用途。相同缩写在角色与资源列语义不同。多资源AND须分别有完整有效grant并验证同租户与业务关联，不能拼接单动作的scope/字段；scope列列出相关资源，具体必要交集以API-003为准。全租户指定范围默认固定现有资源集合，未来新增店铺/仓是否自动纳入待明确批准，空集合不是全范围。

| 权限码 | I | O | A | P | B | W | D | F | Q | R | 资源范围 | 独立资格/字段/用途限制 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `dashboard.read` | — | E | — | B | — | — | — | — | — | E | S/M；指标依底层事实与字段 | 同grant及底层DTO/用途；默认拒绝 |
| `shop.read` | — | B | B | B | — | — | B | — | E | E | T或S/M；店铺创建T，连接及撤销S | 同grant及底层DTO/用途；默认拒绝 |
| `shop.create` | — | E | B | — | — | — | — | — | — | — | T或S/M；店铺创建T，连接及撤销S | 租户级创建，不能预授未知外部身份 |
| `shop.update` | — | E | B | — | — | — | — | — | — | — | T或S/M；店铺创建T，连接及撤销S | 同grant及底层DTO/用途；默认拒绝 |
| `shop.connect` | — | E | E | — | — | — | — | — | — | — | T或S/M；店铺创建T，连接及撤销S | 独立连接资格/授权版本/真实OFF |
| `shop.revoke` | — | E | E | — | — | — | — | — | — | — | T或S/M；店铺创建T，连接及撤销S | 紧急撤销不依赖有效旧grant，禁止恢复 |
| `catalog.read` | — | E | — | B | B | — | B | E | E | E | K或S/M；映射两侧K+M | 同grant及底层DTO/用途；默认拒绝 |
| `catalog.create` | — | E | — | E | — | — | — | — | — | — | K或S/M；映射两侧K+M | 同grant及底层DTO/用途；默认拒绝 |
| `catalog.update` | — | E | — | E | — | — | — | — | — | — | K或S/M；映射两侧K+M | 同grant及底层DTO/用途；默认拒绝 |
| `catalog.map` | — | E | — | B | — | — | — | — | — | — | K或S/M；映射两侧K+M | Listing+共享SKU双侧资格 |
| `catalog.import` | — | E | — | E | — | — | — | — | — | — | K或S/M；映射两侧K+M | 同grant及底层DTO/用途；默认拒绝 |
| `order.read` | — | E | — | B | — | — | — | B | E | E | S/M/O；订单行归属，默认无PII | 同grant及底层DTO/用途；默认拒绝 |
| `order.sync` | — | E | — | B | — | — | — | — | — | — | S/M/O；订单行归属，默认无PII | 同grant及底层DTO/用途；默认拒绝 |
| `purchase.read` | — | E | — | — | B | B | — | B | E | E | K/P/W；采购单/供应商/行/实收 | 同grant及底层DTO/用途；默认拒绝 |
| `purchase.create` | — | E | — | — | B | — | — | — | — | — | K/P/W；采购单/供应商/行/实收 | 同grant及底层DTO/用途；默认拒绝 |
| `purchase.update` | — | E | — | — | B | — | — | — | — | — | K/P/W；采购单/供应商/行/实收 | 同grant及底层DTO/用途；默认拒绝 |
| `purchase.submit` | — | E | — | — | B | — | — | — | — | — | K/P/W；采购单/供应商/行/实收 | 同grant及底层DTO/用途；默认拒绝 |
| `purchase.approve` | — | E | — | — | — | — | — | — | E | — | K/P/W；采购单/供应商/行/实收 | 不同maker；候选也排除实际submitter |
| `purchase.receive` | — | E | — | — | E | B | — | — | — | — | K/P/W；采购单/供应商/行/实收 | 另inventory.receive/仓/数量及QC-HOLD |
| `purchase.return` | — | E | — | — | B | — | — | — | — | — | K/P/W；采购单/供应商/行/实收 | 原批次/仓/数量；资金另审 |
| `inventory.read` | — | E | — | B | B | B | — | E | E | E | W/K/L；批次及货位，调拨双仓 | 同grant及底层DTO/用途；默认拒绝 |
| `inventory.receive` | — | E | — | — | E | B | — | — | — | — | W/K/L；批次及货位，调拨双仓 | 同grant及底层DTO/用途；默认拒绝 |
| `inventory.issue` | — | E | — | — | — | B | — | — | — | — | W/K/L；批次及货位，调拨双仓 | 同grant及底层DTO/用途；默认拒绝 |
| `inventory.transfer` | — | E | — | — | — | B | — | — | — | — | W/K/L；批次及货位，调拨双仓 | 两端transfer+源issue+目标receive |
| `inventory.count` | — | E | — | — | — | B | — | — | — | — | W/K/L；批次及货位，调拨双仓 | 观察≠调账；直接COUNT另adjust/独审 |
| `inventory.adjust` | — | E | — | — | — | E | — | — | — | — | W/K/L；批次及货位，调拨双仓 | 独立inventory.approve前置；紧急隔离策略待批 |
| `inventory.approve` | — | E | — | — | — | — | — | — | E | — | W/K/L；批次及货位，调拨双仓 | 不同maker/observer/submitter按流程 |
| `logistics.read` | — | E | — | B | B | B | — | E | E | E | M/W/L；货件、出库及承运关联 | 同grant及底层DTO/用途；默认拒绝 |
| `logistics.create` | — | E | — | — | E | E | — | — | — | — | M/W/L；货件、出库及承运关联 | 同grant及底层DTO/用途；默认拒绝 |
| `logistics.update` | — | E | — | — | E | E | — | — | — | — | M/W/L；货件、出库及承运关联 | 同grant及底层DTO/用途；默认拒绝 |
| `logistics.reconcile` | — | E | — | — | E | E | — | — | — | — | M/W/L；货件、出库及承运关联 | 保留FBA独立能力及版本/指纹 |
| `ads.read` | — | E | — | — | — | — | B | B | E | E | M/A；独立Profile及费用来源 | 同grant及底层DTO/用途；默认拒绝 |
| `ads.import` | — | E | — | — | — | — | B | — | — | — | M/A；独立Profile及费用来源 | 同grant及底层DTO/用途；默认拒绝 |
| `ads.sync` | — | E | — | — | — | — | E | — | — | — | M/A；独立Profile及费用来源 | 真实OFF、独立Profile/授权/任务资格 |
| `ads.connect` | — | E | E | — | — | — | — | — | — | — | M/A；独立Profile及费用来源 | 不复用Seller OAuth，真实OFF |
| `ads.revoke` | — | E | E | — | — | — | — | — | — | — | M/A；独立Profile及费用来源 | 仅Ads连接撤销；不撤Seller |
| `cost.read` | — | E | — | — | — | — | E | B | E | E | C/M/K/O；完整原币费用及分摊 | 同grant及底层DTO/用途；默认拒绝 |
| `cost.write` | — | E | — | — | — | — | E | B | — | — | C/M/K/O；完整原币费用及分摊 | 同grant及底层DTO/用途；默认拒绝 |
| `cost.allocate` | — | E | — | — | — | — | E | B | — | — | C/M/K/O；完整原币费用及分摊 | 同grant及底层DTO/用途；默认拒绝 |
| `cost.submit` | — | E | — | — | — | — | — | B | — | — | C/M/K/O；完整原币费用及分摊 | 同grant及底层DTO/用途；默认拒绝 |
| `cost.review` | — | E | — | — | — | — | — | — | E | — | C/M/K/O；完整原币费用及分摊 | 独立maker/submitter/来源作者按域 |
| `cost.correct` | — | E | — | — | — | — | — | B | — | — | C/M/K/O；完整原币费用及分摊 | 同grant及底层DTO/用途；默认拒绝 |
| `finance.read` | — | E | — | — | — | — | — | B | E | E | C/M/O/F；事件、账单及期间 | 同grant及底层DTO/用途；默认拒绝 |
| `finance.import` | — | E | — | — | — | — | — | B | — | — | C/M/O/F；事件、账单及期间 | 同grant及底层DTO/用途；默认拒绝 |
| `finance.reconcile` | — | E | — | — | — | — | — | B | — | — | C/M/O/F；事件、账单及期间 | 同grant及底层DTO/用途；默认拒绝 |
| `finance.submit` | — | E | — | — | — | — | — | B | — | — | C/M/O/F；事件、账单及期间 | 同grant及底层DTO/用途；默认拒绝 |
| `finance.review` | — | E | — | — | — | — | — | — | E | — | C/M/O/F；事件、账单及期间 | 独立maker及原角色资格；Ads另成本/证据 |
| `finance.close` | — | E | — | — | — | — | — | — | E | — | C/M/O/F；事件、账单及期间 | 独立关账资格+G1/外证；正式动作不启用 |
| `finance.reopen` | — | E | — | — | — | — | — | — | E | — | C/M/O/F；事件、账单及期间 | 独立申请/批准及冻结版本；不覆盖原账 |
| `profit.read` | — | E | — | — | — | — | — | B | E | E | C/M/F；完整冻结报表及成本来源 | 另利润字段及完整冻结输入 |
| `operations.read` | — | E | — | B | E | E | — | E | E | E | X；对应全部源范围；全租户scan另核 | 同grant及底层DTO/用途；默认拒绝 |
| `operations.configure` | — | E | — | E | — | — | — | — | — | — | X；对应全部源范围；全租户scan另核 | 全租户scan须全部来源与旧FBA VIEW/CONFIGURE |
| `operations.resolve` | — | E | — | E | E | E | — | E | — | — | X；对应全部源范围；全租户scan另核 | 按动作保留FBA ASSIGN/REVIEW/RESOLVE，不替代域审批 |
| `data.read` | — | E | — | B | — | — | B | E | — | E | J；固定源范围/模式及底层动作 | 同grant及底层DTO/用途；默认拒绝 |
| `data.import` | — | E | — | E | E | E | E | E | — | — | J；固定源范围/模式及底层动作 | staging/commit另底层域写及AV |
| `data.sync` | — | E | — | B | — | — | E | E | — | — | J；固定源范围/模式及底层动作 | 底层域权限/来源模式/连接/委托版本 |
| `data.retry` | — | E | — | E | — | — | E | E | — | — | J；固定源范围/模式及底层动作 | 原任务scope、版本、lease；不改归 |
| `data.cancel` | — | E | — | E | — | — | E | E | — | — | J；固定源范围/模式及底层动作 | 仅未来未提交工作，非回滚 |
| `report.read` | — | E | — | E | E | E | E | B | E | E | J/F；报表/源集合/字段，下载重验 | 同grant及底层DTO/用途；默认拒绝 |
| `report.run` | — | E | — | E | E | — | E | E | — | — | J/F；报表/源集合/字段，下载重验 | 冻结cohort及底层全范围；不关账 |
| `report.export` | — | E | — | E | E | E | E | E | — | — | J/F；报表/源集合/字段，下载重验 | 显式、同底层字段/范围；不得默认 |
| `report.download` | — | E | — | E | E | E | E | E | — | — | J/F；报表/源集合/字段，下载重验 | 每次重新授权，审计及有效期 |
| `settings.read` | — | B | B | — | — | — | — | — | E | E | T或领域X；字典/规则版本 | 同grant及底层DTO/用途；默认拒绝 |
| `settings.configure` | — | E | E | — | — | — | — | — | — | — | T或领域X；字典/规则版本 | 非正式会计政策/秘密/实例管理 |
| `member.read` | — | B | B | — | — | — | — | — | — | — | T/U；成员及可委派范围 | 同grant及底层DTO/用途；默认拒绝 |
| `member.invite` | — | E | B | — | — | — | — | — | — | — | T/U；成员及可委派范围 | 同grant及底层DTO/用途；默认拒绝 |
| `member.update` | — | E | B | — | — | — | — | — | — | — | T/U；成员及可委派范围 | 最后Owner保护；禁自提权 |
| `member.revoke` | — | E | B | — | — | — | — | — | — | — | T/U；成员及可委派范围 | 最后Owner保护，撤权事务 |
| `role.read` | — | B | B | — | — | — | — | — | E | — | T/U；角色及可委派资源 | 同grant及底层DTO/用途；默认拒绝 |
| `role.create` | — | E | B | — | — | — | — | — | — | — | T/U；角色及可委派资源 | 草稿不自动授权；只能可委派集合 |
| `role.update` | — | E | B | — | — | — | — | — | — | — | T/U；角色及可委派资源 | 版本CAS/影响预览及批量撤权 |
| `role.grant` | — | E | E | — | — | — | — | — | E | — | T/U；角色及可委派资源 | 禁自提权，显式可委派；Q仅角色证据审查非管理授权 |
| `role.revoke` | — | E | E | — | — | — | — | — | — | — | T/U；角色及可委派资源 | 紧急撤销独立资格，最后Owner保护 |
| `audit.read` | — | B | B | — | — | — | — | E | E | E | X/U；资源及事件用途，脱敏 | 不能通过审计读取原始秘密/越权对象 |
| `evidence.read` | — | E | E | — | E | E | E | E | E | E | E/X；证据及底层对象、用途 | 同grant及底层DTO/用途；默认拒绝 |
| `evidence.upload` | — | E | — | — | E | E | E | E | — | — | E/X；证据及底层对象、用途 | 文件scope先核及事务复验，AV/SHA |
| `evidence.download` | — | E | — | — | — | — | — | E | E | — | E/X；证据及底层对象、用途 | 仅已有获准下载端点，重验/审计 |
| `evidence.review` | — | E | — | — | — | — | — | — | E | — | E/X；证据及底层对象、用途 | 域独立主体及当前证据 |
| `evidence.manage` | — | E | E | — | — | — | — | — | — | — | E/X；证据及底层对象、用途 | 密钥/治理仅公钥；不赋批准/删除 |
| `evidence.approve` | — | E | — | — | — | — | — | — | E | — | E/X；证据及底层对象、用途 | 独立主体，不释放legal hold/删除 |
| `instance.tenant_create` | E | — | — | — | — | — | — | — | — | — | I；部署实例独立授权 | 受保护首Owner引导，非直接成为Owner |
| `instance.tenant_suspend` | E | — | — | — | — | — | — | — | — | — | I；部署实例独立授权 | 阻断任务/会话，不删除 |
| `instance.tenant_restore` | E | — | — | — | — | — | — | — | — | — | I；部署实例独立授权 | 恢复前安全复核，不自动启用OAuth |
| `instance.health` | B | — | — | — | — | — | — | — | — | — | I；部署实例独立授权 | 仅最小实例健康/运维元数据，非租户目录 |
| `instance.backup` | E | — | — | — | — | — | — | — | — | — | I；部署实例独立授权 | 部署级受控备份；隔离密钥、不可由业务导出代替 |
| `instance.restore` | E | — | — | — | — | — | — | — | — | — | I；部署实例独立授权 | 独立批准、隔离演练、目标确认及审计 |
| `field.cost_read` | — | E | — | — | E | — | E | E | E | — | X；同grant资源/用途及底层read | 采购/批次/广告成本，独立字段用途 |
| `field.profit_read` | — | E | — | — | — | — | — | E | E | — | X；同grant资源/用途及底层read | 利润字段，不自动底层收入/成本 |
| `field.funds_read` | — | E | — | E | — | — | — | E | E | — | X；同grant资源/用途及底层read | 销售/退款/结算原币金额，不自动成本 |
| `field.pii_read` | — | — | — | — | — | — | — | — | — | — | X；同grant资源/用途及底层read | 默认全模板拒绝；仅另行批准合法最小用途，不新增采集 |

### 模板计数校验（90×10，900格）

| 模板 | B | E | — |
|---|---:|---:|---:|
| I | 1 | 5 | 84 |
| O | 5 | 78 | 7 |
| A | 12 | 9 | 69 |
| P | 11 | 13 | 66 |
| B | 8 | 15 | 67 |
| W | 8 | 12 | 70 |
| D | 5 | 15 | 70 |
| F | 14 | 20 | 56 |
| Q | 0 | 29 | 61 |
| R | 0 | 17 | 73 |

90唯一字典码与90矩阵行一一对应，900格均有明确标记；计数仅设计完整度，不是实际用户权限。模板B不保证单独完成端点复合操作，例如财务没有field.funds_read的业务金额DTO仍拒绝或经批准投影，采购无采购价field.cost_read不能返回含单价DTO，广告导入/读取原币需显式成本字段及必要cost/evidence权限；不为消除按钮禁用自动扩权。R的所有read均E、按域选择且无默认敏感字段；若确有财务审阅需要，另行审核自定义最小只读角色，不使R模板默认读取金额。Q的role.grant只可在外部角色证据决定用途且有现独立资质时匹配，不能授成员/自定义角色或自己提权。普通角色授权委派仅O/A的经审批可委派集合，不由业务操作权限推导；role.grant必须明确区分MEMBERSHIP_GRANT、FBA_CAPABILITY、EXTERNAL_ROLE_EVIDENCE等purpose，未知purpose拒绝，不能互通。role.revoke同理，紧急撤销可单独授予，不能变相批准/恢复。

### 15个未直接引用码逐项追踪（现存需求与候选API，不新增实际路由）

| 权限码 | 既有FR | 候选操作（/api/v1前缀省略） | 范围/门禁 |
|---|---|---|---|
| `ads.sync` | FR-ADS-01/FR-SYNC-01 | 复用现Ads报告与data.sync框架；候选独立Ads同步任务，外部合同未批准 | M/A/J；ads.read+data.sync+data.read；真实OFF；不复用Seller |
| `ads.revoke` | FR-SHOP-04 | 独立Ads连接revoke候选，具体路径未定 | M/A；独立连接版本及撤销审计，不影响Seller |
| `finance.close` | FR-FIN-06 | 候选POST /finance/periods/{id}/close | C/M/F；另finance.review及独立资格、G1/外证；禁止正式过账 |
| `data.import` | FR-SYNC-04/FR-CAT-05/FR-FBM-02 | 候选/data/imports、/{id}/preview、/{id}/commit | J/X；底层域写，staging、AV、原币与幂等；不认证外证 |
| `data.cancel` | FR-SYNC-02/FR-SYNC-03 | 候选任务cancel，具体统一路径待评审 | J；冻结scope/actor/version，已提交页不回滚 |
| `settings.read` | FR-SYS-08 | 候选GET /settings/dictionaries、/parameters | T/X；非秘密、版本化业务配置，域scope |
| `member.update` | FR-SYS-01/FR-SYS-04 | 候选POST /team/members/{id}/suspend 或 /restore | T/U；版本、最后Owner及独立撤权检查 |
| `role.create` | FR-SYS-04 | 候选POST /roles | T/U；显式可委派能力，创建草稿无授权 |
| `role.update` | FR-SYS-04 | 候选PATCH /roles/{id} | T/U；版本、影响预览、变更后旧grant重验 |
| `instance.tenant_create` | FR-SYS-01/FR-SYS-03 | 候选POST /instance/tenants | I；首Owner邀请，不能自动进入业务 |
| `instance.tenant_suspend` | FR-SYS-01/FR-SYS-03 | 候选POST /instance/tenants/{id}/suspend | I；版本/原因，暂停会话任务，不删除事实 |
| `instance.tenant_restore` | FR-SYS-01/FR-SYS-03 | 候选POST /instance/tenants/{id}/restore | I；安全复核，真实OAuth不自动恢复 |
| `instance.health` | FR-SYS-03 | 实例维护界面最小健康投影候选；现ping/私有Actuator非实例管理员API | I；不得将公开健康响应扩大为租户目录/财务 |
| `instance.backup` | FR-SYS-03 | 受控部署备份操作；候选CLI/运维任务，不预设公开API | I；全库高信任，私有加密备份及审计，禁止业务角色下载 |
| `instance.restore` | FR-SYS-03 | 受控部署恢复/演练；候选CLI/运维任务 | I；独立批准/明确目标/隔离恢复，禁止在线覆盖真实库 |

全部15项均关联已存在FR；没有仅为填覆盖率向现有477条随意增加权限引用。发现新增待决策：GET /instance/tenants候选目录需要独立读取资格，现90码没有instance.tenant_read；不可用instance.health、member.read或tenant_create替代，目录默认拒绝，候选新增专用码或受保护独立运维入口由维护者批准后再修字典（当前仍90）。实例备份/恢复是部署级高信任操作，未确认API形态、RPO/RTO、密钥及独立签署，不用普通租户导出实现。

### 动态分支与独立审查（候选）

| 入口/动作 | 必要动作分支（再AND资源、字段、现行能力） | 拒绝条件 |
|---|---|---|
| Catalog sync status/start/step | LISTINGS: status catalog.read；start/step catalog.import；FBA: inventory.read；均data.read，start/step另data.sync；重试入口另data.retry | 未知stream拒绝；FBA观测非inventory.receive；真实开关不变 |
| Orders / Finances sync | status data.read+对应order.read/finance.read；start/step另data.sync+order.sync或finance.import；重试另data.retry | 未知mode、撤权、旧lease、grant版本不符拒绝，不改归 |
| FBA workbench cases/actions | ASSIGN/SET_DUE: operations.configure+原ASSIGN；ACKNOWLEDGE/REOPEN: operations.resolve+原REVIEW；RESOLVE: operations.resolve+logistics.reconcile+原RESOLVE；共同operations.read/logistics.read/purchase.read/inventory.read及原VIEW | 未知action拒绝；源指纹/版本/负责人及批量完整scope；不得以resolve绕过V65/V75审核 |
| FBA permission owners | 新增能力role.grant；移除role.revoke；混合变更两者AND；现MANAGE+VIEW+CONFIGURE、可委派范围 | 自改、超委派、版本冲突、最后合格管理者候选保护 |
| Ops finding state/claim/release/snooze/unsnooze | operations.resolve+operations.read+完整关联源；state DONE保留FBA RESOLVE，OPEN/ACKNOWLEDGED及其余动作保留原相应capability；非FBA按原域 | 未知state、CLEARED不可重开为原finding、权限缺失；全租户scan另按§19 |
| Warehouse operations | OUTBOUND: issue；TRANSFER: transfer+源issue+目的receive；COUNT: count+adjust+独立approve候选；共同inventory.read | 未知type/两端不足/旧余额/重复拒绝；现COUNT直接写不能冒称候选已实现 |
| Lot lifecycle positions/actions | MOVE: transfer同仓双货位；TRANSFER: transfer两端+issue/receive；COUNT_OBSERVATION: count；EXPIRED_QUARANTINE: adjust+独立approve候选 | 观察不记账；紧急隔离先阻断可售、会计调整审批策略待批；未知action拒绝 |
| Supplier dispute variances/{action} | review purchase.approve；close operations.resolve；共同purchase.read+inventory.read+logistics.read | review不同creator及快照，close非资金 |
| Supplier claims/{action} | submit purchase.submit；approve purchase.approve；close operations.resolve；cancel purchase.update；共同purchase.read+inventory.read | 不同creator，候选排除实际submitter；状态/版本错误拒绝 |
| Lot proof governance commands | PLACE_HOLD/REQUEST_HOLD_RELEASE/PROPOSE_RETENTION/REQUEST_DISPOSAL: evidence.manage；APPROVE_HOLD_RELEASE/APPROVE_RETENTION/REVIEW_DISPOSAL: evidence.approve；共同evidence.read及源scope | 独立主体/当前证据/保留期；NO_DELETE，未知action拒绝 |
| Team members/{id}/reviewer | enabled=true role.grant；false role.revoke；现tenant Owner且target active Owner；候选额外独立安全委派资格，不要求已有SECURITY_REVIEWER才能首次受控引导 | true禁止自授；false允许本人撤销但最后合格审核者需恢复流程，不能让紧急撤销失效；审计/版本/委派 |
| Seller Orders/Finances role request/approve/reject/revoke | request shop.connect+evidence.upload；approve/reject role.grant+evidence.approve且现独立SECURITY_REVIEWER+Owner；revoke role.revoke且现Owner；共同shop.read+role.read+evidence.read | 仅外部角色证据审核，不是一般role.grant委派；自审、旧grant、过期拒绝；紧急撤销独立旧grant有效期 |


同一actor不能通过切换租户/角色、邀请同一身份、重放旧审计或服务身份代签规避独立主体；当前单用户试点无法完成必须独立的审批时显示“等待独立审核”，不得自动批准。当前LocalTeamService.setReviewer锁tenant、requireOwner、启用禁自授、target必须active Owner、全租户SECURITY_REVIEWER角色、撤销删除binding及审计；现不证明更细purpose/双审/最后审核者保护，以上是新候选。Owner在另一租户无权使用其身份越权；用户与后台服务身份分别审批和审计。

### 菜单/按钮及字段投影交接规则

菜单可见=至少一个当前scope内可访问的读取入口；无入口不展示，直接访问仍服务端403/404。页面多个区块分别权限和字段，禁止把整页可见当所有API获准；按钮由精确method/action+scope+state+独立资格预估能力决定，禁用/隐藏按无泄露原则，提交仍重验。无金额权限时使用独立获准的数量/状态DTO（未设计批准前拒绝原DTO），明确REDACTED区别UNKNOWN、0；不渲染原始密钥/PII，PII用途审批另议。跨店汇总返回授权范围及覆盖信息，不显示无权店铺名称/数量，不以部分数据伪装全量；导出、下载、缓存与后台task重验同scope/字段/用途/授权版本。UI状态：无租户、无权、空数据、加载、错误、撤权后上下文冲突、独立审核等待；不能把权限失败当空结果。后续页面清单逐路由/组件绑定现有477端点与候选FR，不在本轮虚构页面已实现。全部候选待维护者签收及G2，AC-ARCH-M01–M08未执行运行验证。
