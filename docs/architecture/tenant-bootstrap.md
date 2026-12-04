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
