# UX-001 / UX-002 · 导航与页面状态参考

**历史 UX 参考 + 现行候选页面合同（非实现清单）**。前置 UX-001/UX-002 为历史参考；第二十三轮唯一菜单字典及第二十四至二十九轮详细规格为 PRODUCT-DESIGN-01 当前候选，第三十轮一致性更正直接写入相应行；未获维护者签收。实际 Next.js 页面以 [根设计规范](../../DESIGN.md)、[当前事实](../current-status.md) 和 [现行计划](../roadmap/current-plan.md) 为准。不得把原草图的页面、指标、移动端优先级或计划中的交付物解释成当前实现或批准决策。真实净利润未知，不因显示而确认。

## 导航与业务入口

```mermaid
flowchart TD
Root["Merchivra ERP"] --> Home["工作台 / 告警"]
Root --> Stores["店铺与站点"]
Root --> Catalog["商品 / Listing / SKU 映射"]
Root --> Orders["订单 / 退款"]
Root --> Inv["FBA 库存 / 阈值"]
Root --> Finance["成本 / 财务交易 / 预估利润"]
Root --> Sync["同步任务 / 错误中心"]
Root --> Admin["成员 / 角色 / 系统配置"]
Stores --> Connect["授权连接 / 状态"]
Catalog --> Mapping["待关联 Seller SKU"]
Finance --> Evidence["利润来源 / 完整度说明"]
```

历史线框保留于 [V237 精确 Git 原文](https://github.com/kunlong-luo/merchivra/blob/c6ef07a3250aa52922f35ae7ee2f075083c94047/docs/ux/navigation.md)，不再复制到现行设计文档。现行页面设计见 [Next 工作台](next16-command-center-visual-refresh.md) 与 [多工作区设计](next16-multi-workspace-polish-v178.md)。

## 页面状态矩阵（UX-002）

| 页面 | 正常 | 空/未配置 | 数据异常 | 权限失败 | 明确操作 |
|---|---|---|---|---|---|
| 工作台 | 账户/站点/周期/币种过滤 + 截止时间 | 进入连接向导或 Mock | STALE、PARTIAL、未归类费用 | 不显示未授权指标 | 查看来源、跳转问题 |
| 店铺 | 连接、Marketplace、角色范围 | 添加自有账户 | AUTH_REQUIRED / INSUFFICIENT_ROLE / DEGRADED | 禁止新增/删除 | 重试验证、撤销连接 |
| Listing | SKU、ASIN、映射版本 | 无 Listing | UNMAPPED / CONFLICT | 禁止映射编辑 | 关联、验证 |
| 订单 | 独立履约/退款/财务状态 | 无订单 | 同步延迟、映射缺失 | 隐藏敏感字段/导出 | 回钻行、财务来源 |
| 库存 | 最新快照与状态分桶 | NO_DATA | STALE / UNKNOWN / 真正 ZERO | 禁止跨站点查询 | 查看历史、设置提醒 |
| 财务 | 预估/已入账/结算三视图 | 无财务授权或尚无交易 | 未归类、缺少成本/汇率 | 隐藏利润/导出 | 查看差异、确认分类 |
| 同步中心 | Stream、run、attempt、checkpoint | 无任务 | 429 等待、授权撤销、分页重扫 | 拒绝他人任务范围 | 暂停/重试/查看证据 |
| 设置 | 成员/角色/日志 | 首次引导 | 密钥失效、权限不足 | 禁止管理入口 | 审计修改 |

## 总览与详情的交互约束

- 每张指标卡必须有 `口径 + 币种 + 截止时间 + 完整度`；不能用一个绿色数字掩盖未收集广告/税费。
- 站点切换不应无提示地更改币种；跨站点合计必须明确折算率。
- 异常状态拥有可执行出口：`关联 SKU`、`重试同步`、`查看权限`、`查看差异`，但需要角色授权。
- 同步状态显示“上次成功”“正在执行”“下次尝试”，区分平台 API 当前不可用与店铺凭证被吊销。
- 危险操作必须展示作用范围、二次确认和审计记录。

## UI 走查顺序

1. E2E-01：第一次安装能顺利进入 Mock。
2. E2E-03：订单详情可以同时看到 SHIPPED 与 PARTIAL_REFUND。
3. E2E-04：库存 ZERO / UNKNOWN / STALE 三态清晰。
4. E2E-05：利润面板避免双计，并展示费用未覆盖。
5. E2E-06：同步中心展示断点恢复、退避及异常证据。

详见 [API 契约](../architecture/api-contracts.md)、[业务场景](../testing/end-to-end-scenarios.md)。原 UX-002 完整历史见 [Git 原文](https://github.com/kunlong-luo/merchivra/blob/c6ef07a3250aa52922f35ae7ee2f075083c94047/docs/ux/page-state-matrix.md)。


## PRODUCT-DESIGN-01 · 候选页面合同（待评审）

14模块与逐FR页面标识见 [现行RTM](../requirements/traceability.md)。以下非已上线URL。实例管理壳与租户经营壳分离，顶栏为活动租户、授权店铺/站点、语言、通知、个人安全；实例管理员无默认业务数据权。

一级/二级菜单以本文件「第二十三轮页面功能规格」唯一四字展示字典为准；早期长名称不另维护第二份菜单表。
列表统一合同：独立标题与职责、授权筛选、稳定服务端分页、字段权限、空数据/未配置/加载/失败/无权/过期/部分数据、来源时间、明确主操作。详情保留原始事实、关联单据、历史及状态版本；编辑审批分别展示影响范围和失败原因，防重复提交，未保存离开确认。返回列表保留筛选，租户切换清理缓存/表单/下载，旧标签页拒绝静默跨租户写。不同菜单不得挂载同一默认内容。逐FR标记页面、操作、状态、角色资源、API需求、桌面移动及键盘验收；未知金额不可显示为0。维护者签收原型前不改业务路由。


## PRODUCT-DESIGN-01 · 第七轮工作台交互与语言候选

现有Next 11个view（overview/core/orders/catalog/inventory/purchasing/ops/finance/connections/team/sync），portal单Root与route marker已定位；catalog/orders/inventory共用CoreWorkspace但以activeView key和initialSection区分。仅静态路由与测试方法证据，不证明真实浏览器内容正确。14模块候选导航为目标信息架构，下一步逐页核对URL→菜单→页面组件→API→权限→验收，旧链接迁移策略待评审，不原地增设重复页面。

- 工作台：授权店铺/站点/时间/币种一致过滤；经营指标与数据质量、待办分区；趋势显示当前/对照期与覆盖，不把null当0；点击卡片回钻同一scope。敏感指标不经菜单或无权统计泄漏。
- 运营中心：规则配置、补货试算、异常认领、暂缓、复核、关闭与重开独立；通知中心是面向接收者的投影而非第二套异常事实。关闭待办不等于底层财务或库存事实核实。仅有权动作可见，服务端重验。
- 系统设置：个人偏好（语言与币种）、成员/授权、业务字典/参数、审计与受控附件按职责分开；实例壳不继承租户权限。关键政策仅候选及审批，不可直接通过字典开关改变真实财务状态。
- 双语候选：zh-CN/en同一页面、稳定路由、统一翻译key与领域状态码，导航/按钮/表单校验/空加载错误权限/日期金额格式/导出表头统一；保留外部原始事件、SKU、ASIN和证据原文。用户语言与报表币种/站点时区独立，切换不清空筛选或未保存数据；未签汇率不因语言而折算。现有html lang固定中文和硬编码标签需迁移，库选型待总体评审。
- 页面验收：桌面/窄屏、键盘focus与skip link、读屏标题及表头、长中英文本、溢出、加载/空/错误/无权/部分/过期、刷新/前进后退/深链、多标签页租户切换、未保存表单、导出与附件。每个模块独立内容断言，而非只检查URL或菜单高亮。使用现有Next、React、TanStack与Base UI能力，原型评审前不重构。


## PRODUCT-DESIGN-01 · 第二十三轮页面功能规格（PROPOSED / 2026-12-04）

基线 [1ed6e1fad35c](https://github.com/kunlong-luo/merchivra/tree/1ed6e1fad35c11f59b74ed9374d3fa18ba79fb80)，[CI #47248443205](https://github.com/kunlong-luo/merchivra/actions/runs/47248443205) completed/success。以下是首版详细候选合同，不是最终视觉设计或上线URL；现行 FR 74 项、IAM 90 码、API-003 477 个静态端点/185生成operation。前序文档中的83/475均为历史数。以 [FR](../requirements/functional.md)、[RTM](../requirements/traceability.md)、[IAM](../architecture/tenant-bootstrap.md)、[API-003](../architecture/api-endpoint-inventory.md) 和 [财务口径](../product/finance-rulebook.md) 为唯一规则来源；不复制全部端点字典，不增加权限码或改变生产门禁。

### 1. 实际 Next 路由、挂载与迁移边界

本轮实际读取 [App.tsx](https://github.com/kunlong-luo/merchivra/blob/1ed6e1fad35c11f59b74ed9374d3fa18ba79fb80/apps/web/src/App.tsx)、[路由工具](https://github.com/kunlong-luo/merchivra/blob/1ed6e1fad35c11f59b74ed9374d3fa18ba79fb80/apps/web/src/lib/workbench-routes.ts)、[动态路由](https://github.com/kunlong-luo/merchivra/blob/1ed6e1fad35c11f59b74ed9374d3fa18ba79fb80/apps/web/app/%5Bview%5D/page.tsx)。仅核挂载分支，未逐子组件、DTO、浏览器实际执行。现11 view，其中 overview 规范URL为 /，/overview仍按工具解析验证。非Owner现回退core，不能作为目标权限行为。

| 现有 view/路径 | 实际顶层挂载 | 目标唯一责任与迁移候选 |
|---|---|---|
| overview / | BusinessOverviewWorkspace | /dashboard，经营指标和待办，只读回钻 |
| /core | Owner CoreSetupWorkspace；非Owner CoreWorkspace | /shops，配置迁移；非Owner按授权选落地页，直接无权拒绝，不静默混页 |
| /catalog | CoreWorkspace key=catalog initialSection=listings | /catalog/listings，商品档案、映射各独立子路由 |
| /orders | CoreWorkspace key=orders initialSection=orders | /orders，订单列表和详情；FBA/FBM为同实体预设过滤而非复制事实 |
| /inventory | CoreWorkspace key=inventory initialSection=inventory | /inventory/fba；仓库与批次各自入口，FBA货件迁物流 |
| /purchasing | PurchasingWorkspace | /purchasing/orders；供应商、采购计划、质检等拆分 |
| /ops | OperationsWorkspace | /operations/exceptions；补货、规则、审批各自入口 |
| /finance | FinanceWorkspace | /finance/transactions；结算、成本和利润独立 |
| /connections | SellerConnections | /shops/connections；Seller与Ads分离 |
| /team | TeamWorkspace | /settings/members；角色、scope独立 |
| /sync | App 内 demo overview/core-status/sync-runs 分支 | /data/tasks 必须以真实授权任务投影为主，Mock单独入口，禁止将演示数据混为业务 |

旧路径兼容/重定向须维护者评审；候选目标不改现有11路由。禁止把无站点时的配置组件当商品/订单页面；目标直接深链与刷新仍保持标题、筛选、实体及权限。通用表格/表单可复用，禁止以共享默认业务内容代替独立页面。

### 2. 全局页面、操作和状态合同

- 经营壳：左侧分组菜单、顶栏活动租户/店铺/Marketplace/语言/个人安全，内容区单一 h1、面包屑、主动作；范围选择先服务端许可，再显示。实例壳独立，不读取经营数据。未知路由404，未认证401，已认证无权403/隐藏存在性时404，不能跳到无关页面。
- 列表 L：标题与说明→必要指标（带时间、币种、完整度）→筛选工具条→批量操作（仅已授权行）→服务端分页表→详情抽屉。默认每页20、可选50/100为候选，排序稳定（业务时间+唯一ID），不得将前100条当全集。默认本业务最近30天（无日期对象不限），默认全部授权scope内状态；日期按站点时区且明确时区；查询词trim、拒绝控制字符；清空恢复默认，URL保存非敏感筛选。行点击只查看详情；按钮执行独立动作。表格列顺序以下面规格为默认候选，实际 DTO 名称/类型待逐字段对照。
- 详情 D：基本资料、明细、关联对象、状态/审计时间线、证据质量；原始来源只读；跨对象回钻重验。复杂编辑/审批用独立路由或对话框，不在窄抽屉堆叠大型表单。表单注明必填、默认、版本；实体ID由受权选择器提供；金额十进制原币、数量按合法单位，非负/符号按事件类型校验，不自动四舍五入或填0；提交防重复、幂等键、冲突409重新读取不覆盖、取消不写、离开未保存提示。确认含对象/范围/影响/原因，执行结果回读；取消不回滚已提交事实。
- 权限：下表列的是候选最小动作，读权限始终附加，实际精确AND/动态分支/源资源/字段/独立审核以API-003及IAM-001为准；不以本表放宽。金额字段按 field.cost_read/funds_read/profit_read；PII默认不返回；无批准DTO投影则拒绝而非先拉全量再前端隐藏。导出需report.export、下载需report.download与底层权限/字段，逐次重验；独立审核不自审。无操作权限隐藏或无泄漏禁用，状态不适用禁用并解释。
- 全页状态：未配置展示本页独立空态+有权配置CTA；空数据显示0条但未知金额为UNKNOWN/null，禁止零值替代；LOADING保留布局，ERROR带requestId/重试；REDACTED与UNKNOWN区分；PARTIAL/STALE标来源截止与覆盖；租户撤权清除缓存、选择、表单、下载，旧标签页/任务不重新归属；无权不请求业务数据、不暴露统计。网络失败不提示“身份无效”。中英切换不改变URL/时区/金额或未保存数据。桌面与窄屏、键盘focus/读屏、横向表格、长文本与溢出逐页验收。
- 记号：下表均为目标页面ID及候选路径（相对根）；FR列省略FR-；L=列表+上述D详情，W=分析工作台+回钻，F=受控表单/配置。E=API-003已有静态入口（给出代表method/path或精确Controller名，非运行/全字段/逐按钮覆盖），X=现有能力需扩展，N=待定位或新增设计；无E的动作不能假装可执行。mp=marketplaceId；API路径相对/api/v1。每行状态名称为目标显示语义，不等于已实现枚举；状态机、字段类型/必填/错误码及逐按钮精确method仍需下一轮逐域签收。

### 3. 逐页面初版功能清单（含现行候选四字菜单字典）

2026-12-04 维护者要求中文菜单简洁、易记易念，原则上统一四个汉字。下表「一级／二级」是71页唯一候选中文展示名称；不改变页面ID、URL、FR、权限、布局、状态及实施范围。一级14个经营分组及独立实例壳（15组），DEMO为数据管理下仅授权合成演示入口；FIN-L为P2隐藏，不因命名开放。FBA/FBM/Listing/SKU等准确术语保留在详情、说明、筛选与辅助提示；短菜单不替代业务含义，例如平台库存=FBA、海外库存=3PL、平台商品=Listing、入仓货件=FBA货件、尾程配送=FBM、往来款项=应收应付、回款核对=PingPong/银行；期间损益同时保留独立资金流页签，库存流水含出入库/调拨/盘点，采购退货含争议索赔。英文翻译不强制四词/四字；使用稳定pageId的本地化key。菜单、面包屑、页面标题、搜索导航同源，h1允许必要限定语；禁止通过名称推导权限或用缩写掩盖状态。验收PD-NAV-01：71 ID/路径唯一、15组、71中文叶子全为四汉字且无重复，键盘/读屏和窄屏/中英切换、路由真实内容及权限回归待原型实现后执行。

| 页面ID / 候选URL / FR / 布局 | 一级／二级菜单 | 默认列或指标；筛选 | 主操作、表单与详情；业务状态/阻断 | 候选权限；已有API锚点与缺口 |
|---|---|---|---|---|
| DASH /dashboard DASH-01/02 W | 经营总览／经营看板 | 销售额、订单数、已知贡献、实际利润、库存风险、同步时效；店铺/站点/日期/币种 | 刷新、趋势切换日周月、回钻同scope；详情口径/分母/覆盖/来源，未采集与过期不做增长率 | dashboard.read+各指标底层read/field；E GET /business-overview；X 跨店/趋势/覆盖 |
| DASH-T /dashboard/tasks DASH-02 L | 经营总览／我的待办 | 类型、来源、严重性、负责人、期限、状态；类型/期限/负责人 | 查看并跳运营原单，不直接关账；待处理/暂缓/已处理 | operations.read+来源；E GET /operations/findings/page；X 统一待办 |
| SHOP /shops SHOP-01/05 L | 店铺管理／店铺档案 | 名称、Seller ID脱敏、区域、站点数、连接/生命周期、最后同步；名称/区域/状态 | 新增名称/区域/合法主体标识，编辑、停用/恢复候选；详情站点/授权历史；停用不删事实、冲突阻断 | shop.read/create/update；E GET/POST /seller-accounts；X 生命周期/多店分页 |
| SHOP-M /shops/marketplaces SHOP-02 L | 店铺管理／站点管理 | 店铺、站点、币种、时区、状态；店铺/区域 | 添加站点选择器，查看能力/来源，停用候选；区域错配拒绝 | shop.read/update；E GET /seller-marketplaces、POST /seller-accounts/{accountId}/marketplaces；X 停用/细粒度范围 |
| SHOP-C /shops/connections SHOP-03 F | 店铺管理／店铺授权 | Seller连接、能力、授权有效期、最后验证、错误；店铺/连接状态 | 授权/验证/撤销/轮换按现能力，确认范围及影响；详情脱敏审计，无密钥回显；OFF/待授权/失效/降级 | shop.read/connect/revoke及API-003独立角色审核；E SellerOauthController/PrivateSellerController/SellerKeyRotationController；真实OFF |
| SHOP-A /shops/ads SHOP-04 F | 店铺管理／广告授权 | 店铺、Profile、站点、独立授权/来源；Profile/状态 | 注册Profile、验证/授权/撤销候选；详情映射/授权历史，Seller成功不等于Ads成功 | ads.read/connect/revoke；E GET /ads/marketplaces/{mp}/authorization、GET/POST /ads/marketplaces/{mp}/profiles；X 真实Ads |
| CAT-P /catalog/products CAT-01 L | 商品管理／商品档案 | 内部SKU、名称、规格、单位、分类、状态、更新时间；SKU/名称/分类/状态 | 新增SKU/名称必填，编辑规格单位、停用候选；详情Listing、采购/库存引用；SKU唯一，引用不可硬删 | catalog.read/create/update；E GET/POST /catalog/skus、PATCH /catalog/skus/{id}；X 分类/规格及共享scope |
| CAT-L /catalog/listings CAT-02 L | 商品管理／平台商品 | 店铺、Marketplace、Seller SKU、ASIN、FNSKU、内部SKU、来源状态、最后同步；关键词/店铺/站点/映射/来源 | 刷新、同步、查看、去映射页；详情平台原值/映射历史；未映射/冲突/过期独立，不编辑平台事实 | catalog.read；同步另catalog.import+data.sync；E GET /seller-marketplaces/{mp}/listings/page、CatalogSyncController；X 多店 |
| CAT-M /catalog/mappings CAT-03 L | 商品管理／商品映射 | Listing身份、原内部SKU、候选SKU、有效期、版本、冲突；店铺/状态/SKU | 关联/解除、选内部SKU和原因、影响预览；详情版本及订单引用；重叠/跨范围/旧版本拒绝 | catalog.read/map；E POST/DELETE /catalog/listings/{listingId}/map；X 版本CAS/历史 |
| CAT-C /catalog/categories CAT-04 L | 商品管理／分类单位 | 分类树、单位、换算、版本、引用数；名称/状态 | 新增编辑分类父级/单位/正换算值、停用；详情引用，禁止环路/硬删 | catalog.read/update候选，具体动作待评；N 分类/单位 |
| CAT-I /catalog/import CAT-05 L | 商品管理／商品导入 | 批次、模板版本、总行/错行、状态、创建人；日期/状态 | 下载授权模板、上传、预览、确认、下载错误；字段SKU/名称/单位/映射；重复及冲突阻断 | catalog.import+data.import+底层写；N 通用staging |
| ORD /orders ORD-01/02/04/06 L | 订单管理／全部订单 | 订单号、店铺/站点、日期、FBA/FBM、SKU/行数、履约/退款/财务三状态、原币金额、来源时间；订单号/SKU/ASIN/时间/履约/退款/财务 | 刷新/同步、查看订单，抽屉订单行/金额/来源/履约事件/退款/结算/利润入口；订单不编辑平台事实；无PII默认，已发货可部分退款 | order.read+资金字段；sync另order.sync+data.sync；E GET /seller-marketplaces/{mp}/orders/page、GET /seller-marketplaces/{mp}/orders/{orderId}/items、OrdersSyncController；X 三维DTO/多店；利润另授 |
| ORD-R /orders/returns ORD-03 L | 订单管理／退款退货 | 退款/退货编号、订单行、SKU、数量、退款原币、处置、证据/COGS状态；退款日/类型/处置/未匹配 | 关联原行、录入本地修订原因/数量、撤回、提交独立审核（精确动作按API-003）；详情事件/批次/外证；退款可先暂挂，实收未证不回转 | order.read+finance.read；写finance.reconcile、审核finance.review及成本/仓库/证据资格；E RefundItemReviewController/CustomerReturnIntakeController；X 外证 |
| PO-S /purchasing/suppliers PO-01/05 L | 采购管理／供应商库 | 供应商编码、名称、原币、联系人最小字段、账期、状态、交期质量；名称/状态 | 新增名称/编码/账期/币种、编辑停用候选；详情订单/绩效；在用不硬删，联系数据受限 | purchase.read/create/update+适用field；E GET /purchasing/suppliers/page、POST /purchasing/suppliers、SupplierPerformanceController；X 编辑生命周期 |
| PO-P /purchasing/plans PO-02 L | 采购管理／采购计划 | 计划号、SKU、需求量、建议量、供应商、预计到货、来源、状态；供应商/SKU/日期 | 选建议、调整量/交期、创建采购草稿；详情计算依据/已关联单；缺来源/重复建议阻断 | purchase.read/create/update及operations/read源；E SupplierPurchasePlanController/ReplenishmentPurchaseDraftController；X 闭环 |
| PO-O /purchasing/orders PO-01 L | 采购管理／采购订单 | 单号、供应商、仓库、币种、订购/实收、总额、预计到货、状态；单号/供应商/状态/仓库 | 新建供应商/仓库/币种/交期/行SKU数量单价、提交/独立审批/取消/收货入口；详情行/收货/争议/付款；草稿→提交→批准→部分/全部收货，执行后冲正不删除 | purchase.read/create/update/submit/approve/receive，金额另field.cost_read；E GET /purchasing/orders/page、POST /purchasing/orders、/{id}/submit、/approve、/cancel、/receive（完整路径见索引）；X 编辑/权限 |
| PO-R /purchasing/receipts PO-03 L | 采购管理／收货质检 | ASN/收货号、采购单、仓库、SKU、计划/实收/合格/隔离、批次、质检状态；单号/仓库/日期/结果 | 分批登记实收、质检、隔离、申请放行；表单批次/量/差异原因/凭证；详情批次/入库流水，超量/重复/无审核拒绝 | purchase.read/receive+inventory.read/receive/approve及独立证据；E PurchaseDeliveryController/PurchaseQualityController/ReceiptBatchController；X 外部实收 |
| PO-T /purchasing/returns PO-04 L | 采购管理／采购退货 | 退货/争议号、原采购/批次、数量、原币退款、状态；供应商/批次/状态 | 申请退货/审核/关闭争议，选原批次、数量原因证据；详情退货流水/退款，实物与金额独立 | purchase.read/return/approve+inventory及finance字段；E LotSupplierReturnTraceController/SupplierDisputeController；X 实际退款 |
| PO-PAY /purchasing/payments PROC-02 L | 采购管理／采购付款 | 采购单、发票号、原币应付/已核付/未核、账期、凭证状态；供应商/到期/币种 | 录入发票/付款候选、申请核销/冲正；金额/日期/凭证必填，详情部分付款；无证不确认实付 | purchase.read+finance.read/reconcile+field.funds_read+field.cost_read（按返回及用途）；E PurchasingController为采购单锚点；N 完整付款发票 |
| INV-F /inventory/fba INV-01/03 L | 库存管理／平台库存 | 店铺、站点、Seller SKU、FNSKU、可售、预留、在途、不可售、观测时间、质量；SKU/店铺/质量/时间 | 同步、详情最新/历史快照，跳货件；ZERO/UNKNOWN/STALE/冲突分开，不手改FBA观测 | inventory.read；同步data.sync及API-003动态分支；E GET /seller-marketplaces/{mp}/inventory/fba/page；X 多店 |
| INV-W /inventory/warehouses INV-04 L | 库存管理／仓库档案 | 仓库编码/名称、类型、区域、状态、货位；名称/类型 | 新建仓库/位置、停用候选；详情货位和批次；无权仓库不可见 | inventory.read；创建仓库精确权限待审，不以receive代替；E GET /purchasing/warehouses/page、POST /purchasing/warehouses；X 生命周期 |
| INV-B /inventory/batches INV-04/07 L | 库存管理／货位批次 | 批次、SKU、采购/实收来源、仓库货位、余额、隔离/有效期、证据；仓库/SKU/批次/处置 | 上架、拣货预览、查看证据；仓库/货位/批次/量必填；无证不确认成本，隔离不可售 | inventory.read/receive/issue/transfer及证据；E ReleasedLotStockController/ReceiptLotLocationController；X 真实3PL |
| INV-L /inventory/balances INV-06 L | 库存管理／库存余额 | 仓库/平台、SKU、现存/可用/预留/隔离/在途、观测时间；仓库/店铺/SKU | 查看流水、跳批次；不得跨来源重复加总 | inventory.read+logistics.read适用；E GET /purchasing/warehouse-stock/page、FbaInboundController；X 守恒跨来源 |
| INV-M /inventory/movements INV-05 L | 库存管理／库存流水 | 单号、类型、源/目的仓、SKU/批次、数量、版本、状态；类型/日期/仓库 | 出入库/调拨/盘点采用同实体预设，表单类型/两端/批次/数量/原因；详情库存流水；调拨双端权限、盘点观察非记账、审核冲正 | inventory.read/issue/receive/transfer/count/adjust/approve按分支；E GET/POST /purchasing/warehouse-operations、ReleasedLotLifecycleController；X 独立盘点审核 |
| INV-A /inventory/alerts INV-02 L | 库存管理／库存预警 | SKU、仓库、阈值、可用、可售天数、质量、状态；仓库/严重性 | 配置阈值候选、跳补货/异常；数量、单位/提前期；未知不过度报警 | inventory.read+operations.configure适用；E WarehouseStockAlertController/ReplenishmentController；X 统一预警 |
| INV-S /inventory/allocations INV-07 L | 库存管理／批次分配 | 订单行、SKU、批次、数量、来源实发/退回、证据、COGS状态；订单/批次/缺口 | 查看分配、候选关联/复核；详情数量守恒与证明；无实发不得确认 | order.read+inventory.read+cost.read及适用写/审核；E OrderCostReadinessController/RefundCostReadinessController；X 独立实发 |
| INV-3 /inventory/3pl FBM-02 L | 库存管理／海外库存 | 海外仓、外部SKU、内部SKU、快照/出入库/退货、费用状态；仓/SKU/差异 | 映射、合法文件预览/对账候选；详情外部来源；服务商未定，不自动发货 | inventory.read+logistics.read、导入另data.import及域写；E WmsReturnReconciliationController；N 真实3PL合同 |
| LOG-F /logistics/fba FBA-01 L | 物流管理／入仓货件 | 货件号、站点、SKU、计划/发运/实收/差异、预计到仓、状态；货件/站点/状态 | 创建草稿/发运/收货/差异复核、关联采购批次；详情里程碑及证据；实收未证不写已收 | logistics.read/create/update/reconcile+采购/库存/独立review；E FbaInboundController/FbaPurchaseReconciliationController；X 真实货件 |
| LOG-H /logistics/freight FBA-02 L | 物流管理／海运头程 | 船次、提单、货件、起讫、原币费用、分摊/证据状态；日期/承运商/货件 | 新建运输候选、关联批次及费用、核对；表单提单/来源/日期/原币/范围；分摊未签不确认 | logistics.read/create/update/reconcile+cost/read及field；E FbaPurchaseLinkController/CostAllocationController；N 船次/提单实体 |
| LOG-B /logistics/fbm LOG-02 L | 物流管理／尾程配送 | 订单、3PL、跟踪号、拣包/配送/退货、费用及证据；日期/仓/异常 | 关联实发/费用、核对差异；详情WMS证据；平台状态非实发 | logistics.read/reconcile+order/inventory/cost.read及字段；E WmsReturnReconciliationController/CostAllocationController；X 实际尾程 |
| LOG-C /logistics/carriers LOG-01 L | 物流管理／承运商库 | 服务商、运输方式、区域、状态；名称/类型 | 新增编辑名称/区域/服务类型候选，详情运输历史；不假设实时跟踪 | logistics.read/create/update候选；N 承运商目录 |
| ADS-R /ads/reports ADS-01 L | 广告管理／广告报表 | Profile、报表号、窗口、广告商品、花费、币种、审核状态；店铺/Profile/日期 | 导入合法报告、预览、独立审核，详情原始行/归因窗口；MANUAL_UNVERIFIED不等于收费已核 | ads.read/import+cost/field、审核finance.review+evidence.read；E GET/POST /ads/marketplaces/{mp}/reports、/{reportId}/review（完整路径见索引）；X 外证 |
| ADS-A /ads/analysis ADS-02 W | 广告管理／广告分析 | 曝光、点击、销售、花费、ACOS/TACOS及覆盖；Profile/SKU/日期/归因窗口 | 趋势、回钻费用及活动；分母零/未知不计算；不改竞价 | ads.read+底层cost/finance字段；E AdsReportController/AdSpendAttributionController；X 指标契约 |
| COST-H /cost/history COST-01 L | 成本核算／商品成本 | SKU、版本、生效区间、原币单价、来源批次、状态；SKU/期间/币种 | 新增候选成本、日期/原币/来源/理由，详情版本；区间重叠拒绝 | cost.read/write+field.cost_read；E GET/POST /catalog/skus/{skuId}/costs；X 完整批次 |
| COST-E /cost/expenses COST-02 L | 成本核算／费用归集 | 费用源ID、类型、发生日、金额/原币、来源、归属、核验状态；类型/店铺/币种/缺口 | 暂存原币来源、预览、独立复核、查重复及外证缺口；来源ID/类型/金额/币种/日期/证据必填；未核/冲突/待分配 | cost.read/write/submit/review+evidence+field.cost_read；E CostSourceReviewController/CostProfitReadinessController及V228生成契约；X 真正原件 |
| COST-A /cost/allocation COST-03 L | 成本核算／费用分摊 | 费用源、待分摊/已分摊/余额、对象、规则版本、审核；类型/状态/期间 | 提议分摊对象/依据/原币金额、提交独立审核；详情守恒及审核；DEC未签、重复/超额拒绝 | cost.read/allocate/submit/review+底层对象/字段；E CostAllocationController/ItemAllocationController；X 获批规则 |
| COST-G /cost/cogs COST-04 L | 成本核算／销售成本 | 订单行/SKU、原销售批次、数量、实际/候选COGS、退款处置、缺证；期间/SKU/缺口 | 查看证据、候选复核；详情采购/头程/出库/退货；DEC-06未签不选择默认计价，未证NULL | cost.read/review+order/inventory/finance.read、证据及字段；E OrderCostReadinessController/RefundCostReadinessController；X 实际计价 |
| COST-C /cost/corrections COST-05 L | 成本核算／成本更正 | 原单、版本、更正原因、影响对象、候选差额、状态；来源/期间 | 申请更正/影响预览/独立复核/重算；原ID、原因、版本必填，详情前后快照；禁止覆盖冻结事实 | cost.read/correct/review及report.run适用；E CostIdentityReconciliationController/CostProfitReadinessController；X 完整更正 |
| FIN-T /finance/transactions FIN-01 L | 财务管理／财务交易 | 交易ID、类型、订单、发生/入账时间、原币金额、来源/分类、状态；日期/币种/类型/未分类 | 导入候选/查看拆分/独立复核，详情原始行/匹配；重放幂等，源不可改 | finance.read/import/review+field.funds_read及成本字段；E GET /finance/marketplaces/{mp}/events、/events/{eventId}/breakdowns（完整路径见索引）；X 真实交易 |
| FIN-R /finance/reconciliation FIN-03 L | 财务管理／结算对账 | 结算报告、期间、原币、来源总额、匹配/差异、分类/审核；站点/期间/类型 | 查看行、比较、映射草稿、独立确认；详情原行及匹配/审计；三类金额不相加、差异hold | finance.read/reconcile/review+evidence及底层字段；E SettlementReportController/SettlementStatementController；X 真正账单归属 |
| FIN-P /finance/payments FIN-05 L | 财务管理／往来款项 | 往来对象、单据、应收/应付、已核/待核、到期、币种；对象/类型/到期 | 登记收付候选、部分核销、冲正；表单原单/金额/原币/日期/证据；无证不核销，不自动转账 | finance.read/reconcile/review+field.funds_read；E BankPayoutController/PurchasingController仅关联；N 应收应付闭环 |
| FIN-B /finance/payouts PAY-01 L | 财务管理／回款核对 | 结算ID、PingPong/银行参考、原币、费用/FX、拆并、入账差异、状态；期间/账户/币种/状态 | 导入样本、比较、匹配候选、独立复核；详情结算→提现→银行证据；资金转移非收入 | finance.read/import/reconcile/review+field.funds_read+evidence；E BankPayoutController/BankPayoutManualReviewController；X 实际PingPong合同 |
| FIN-X /finance/fx FIN-04 L | 财务管理／汇率管理 | 币对、日期、方向、汇率、来源、版本、审核；币对/日期 | 登记候选汇率/来源/精度、复核候选；详情折算政策；DEC-08未签仅原币并列 | finance.read/review等精确写码待定；N 汇率政策 |
| FIN-C /finance/periods FIN-06 L | 财务管理／期间结账 | 店铺、期间、币种、待审差异、冻结版本、状态；期间/店铺 | 生成关账候选、请求独立审核/重开；详情未决项/影响；G1外证不足阻断正式关账 | finance.read/close/reopen/review+底层全部范围；E ProfitReportJobController只报表任务；N 关账 |
| FIN-L /finance/ledger FIN-07 P2 | 财务管理／会计总账 | 科目、凭证、账簿、会计期间（概念） | 不开放普通用户入口；独立会计范围、会计政策及验收后才设计过账表单 | N；不授权/不实施 |
| PROF /profit FIN-02 W | 利润报表／利润总览 | 净销售、商品毛利、已知贡献、全成本利润、费用瀑布、完整度；店铺/站点/期间/币种 | 回钻所有费用与未知原因、运行候选报表；显示已知贡献≠真实利润；realizedNetProfit=null | profit.read+field.profit_read+底层订单成本资金；运行另report.run；E OrderContributionController/CostProfitReadinessController；X 真正利润 |
| PROF-D /profit/details RPT-01 ORD-06 L | 利润报表／利润明细 | 订单行/SKU/ASIN、数量、净销售、COGS、费用、已知贡献、实际利润、覆盖；粒度/店铺/SKU/期间 | 切换订单/SKU/ASIN/店铺粒度，回钻原始项，导出；未分摊单列，禁止重复聚合 | profit.read+field.profit_read+底层read/field；E GET /finance/marketplaces/{mp}/orders/{orderId}/contribution-preview、SkuProfitPreviewController；X 多维聚合 |
| PROF-P /profit/periods RPT-02 W | 利润报表／期间损益 | 日周月损益、资金流、已知/缺项原币、期间版本；期间/店铺/报表类型 | 损益与资金流为独立视图，运行候选/查看版本/回钻；非正式会计报表 | report.read/run+profit.read及实际底层字段；E ProfitReportJobController/BankPayoutController；X 真实损益资金 |
| PROF-I /profit/inventory RPT-03 L | 利润报表／库存报表 | SKU/批次、仓库、在途、采购额原币、成本版本、计价状态；仓/日期/SKU | 查看库存/采购报表、回钻原单；无获批计价不显示已核价值 | report.read+inventory/purchase/cost.read及字段；E ReleasedLotStockController/SupplierPerformanceController；X 报表 |
| PROF-E /profit/exports RPT-04 L | 利润报表／报表导出 | 任务、筛选摘要、币种、快照版本、状态、到期、创建者；日期/状态 | 创建报表任务、推进/恢复、独立复算、下载；冻结scope/版本；排队/运行/失败/完成/过期，撤权拒绝 | report.read/run/export/download+profit及底层权限；E ProfitReportJobController；X 下载重验及独立复算 |
| OPS-R /operations/replenishment AUTO-01 L | 运营管理／智能补货 | SKU、销量、现存/在途、交期、阈值、建议量、质量；站点/供应商/SKU | 试算、确认建议、创建采购草稿；阈值/交期/数量必填，详情输入与覆盖；未知/过期阻断 | operations.read/configure+inventory/purchase.read、创建另purchase.create；E ReplenishmentController/ReplenishmentPurchaseDraftController；X 规则 |
| OPS-E /operations/exceptions AUTO-02 L | 运营管理／异常处理 | 类型、严重性、来源ID、负责人、期限、状态；来源/严重性/负责人/状态 | 认领/释放/暂缓/重开/处理；原因期限、关联证据；关闭待办非财务核实，FBA原能力保留 | operations.read/resolve/configure+源范围；E OperationsController/OperationsExceptionInsightsController/FinanceExceptionQueueController；X 跨域 |
| OPS-C /operations/rules AUTO-01 L | 运营管理／运营规则 | 规则码、作用域、阈值、版本、状态、最近运行；站点/类型 | 配置规则、预览、启停；表单阈值/单位/有效期；详情审计，不能修改财务政策 | operations.read/configure+源域；E GET /operations/marketplaces/{mp}/rules、POST /operations/marketplaces/{mp}/rules/{ruleCode}；X 统一规则 |
| OPS-A /operations/approvals SYS-06 L | 运营管理／审批中心 | 审批类型、申请单、maker、状态、版本、截止；类型/状态 | 查看/批准/拒绝理由及证据；深链原域审批而非新通用授权；不同主体、当前版本 | 源read+对应purchase.approve、inventory.approve、cost.review、finance.review、evidence.approve（各原域独立条件，非任一通行）；E 各域review入口；N 统一投影 |
| OPS-N /operations/notifications AUTO-03 L | 运营管理／消息通知 | 通知类别、关联资源、时间、已读、订阅；类型/已读 | 标已读、订阅偏好、跳授权原单；同源合并，撤权不通知 | operations.read+源范围；E OperationsController为finding锚点；N 通知/订阅 |
| DATA-S /data/schedules SYNC-01 L | 数据管理／同步计划 | 店铺/站点、stream、计划频率、最后成功、下次计划、授权；店铺/stream | 设置30分钟增量候选、启停、手动启动；频率/范围/模式必填；触发与续页独立，真实OFF | data.read/sync+域动作；E OrdersSyncController/CatalogSyncController/FinancesSyncController；X 持久计划 |
| DATA-T /data/tasks SYNC-02/03 L | 数据管理／同步任务 | task/run/stream、scope、进度、watermark、attempt、错误、最后成功；类型/状态/日期 | 查看详情lease/checkpoint/pageCommit、重试/取消候选；原scope冻结、旧worker不推进，取消不回滚 | data.read/retry/cancel+底层；E GET /operations/sync-tasks及各stream状态/step；X 统一cancel |
| DATA-B /data/backfill ORD-05 L | 数据管理／历史回补 | 店铺、历史窗口、合法最早、覆盖缺口、进度、状态；店铺/区间 | 创建回补候选、暂停/恢复，时间范围/限额；不超平台保留期、不倒退增量水位 | data.read/sync/retry+order.sync；E OrdersSyncController；X 独立历史水位 |
| DATA-I /data/imports SYNC-04 L | 数据管理／数据导入 | 批次、域、来源、总行/错误、AV/校验、状态；域/日期 | 上传、预览、确认、错误下载；模板/来源/大小/哈希/行校验；staging隔离、导入非认证 | data.import/read+底层写/evidence及下载；E BankPayoutController/SettlementReportController为域入口；N 通用导入 |
| DATA-L /data/logs SYNC-05 L | 数据管理／接口日志 | requestId、stream、耗时、HTTP类别、限流、脱敏错误；日期/域/结果 | 查看受权日志、重试跳任务、导出；不记录秘密/PII | data.read+源scope/report.export适用；E SyncTaskMonitorController；X 安全API日志；导出统一PROF-E |
| DEMO /demo MOCK-01 W | 数据管理／演示数据 | 虚构数据、显式MOCK标签及场景；合成筛选 | 演示空/错/权限；不写真实业务库，不作为财务事实；公开Pages隔离 | E DemoController/DemoCoreController/DemoSyncController；X 独立正式入口 |
| SYS-M /settings/members SYS-01 L | 系统设置／成员管理 | 成员、角色、scope摘要、状态、邀请到期；账号/状态 | 邀请/撤销/停用/恢复候选；用户名/角色/范围/到期，详情授权及审计；保护最后Owner、既有账号安全加入 | member.read/invite/update/revoke+可委派约束；E GET /team/members、GET/POST /team/invitations、POST /team/members/{id}/revoke；X 已有用户加入 |
| SYS-R /settings/roles SYS-04 L | 系统设置／角色管理 | 角色、模板/自定义、权限数、成员数、版本；名称/类型 | 创建/编辑草稿、差异预览、授权/撤销；名称/权限/可委派范围/版本；禁止自提权、未知码拒绝 | role.read/create/update/grant/revoke；E LocalTeamController旧reviewer动作非通用RBAC；N 自定义角色 |
| SYS-S /settings/scopes SYS-05 L | 系统设置／授权范围 | 成员/角色绑定、店铺/站点/仓库、字段、用途、版本；成员/范围 | 预览授予/撤权及影响；动作与scope同grant，禁止拼接；敏感字段单独批准 | role.read/grant/revoke+member.read及委派；E AuthController/LocalTeamController旧范围；N 完整scope |
| SYS-P /settings/security SYS-02 F | 系统设置／个人安全 | 个人身份、会话候选、最近登录；非管理员读取他人 | 修改密码（旧/新/确认，最少16字符及BCrypt 72 UTF-8字节限制），退出、会话撤销候选；旧会话失效；CLI恢复独立 | 本人认证；E POST /auth/password、GET /auth/me及Security Filter登录退出；X 会话列表 |
| SYS-C /settings/config SYS-08 F | 系统设置／参数配置 | 字典、参数、版本、状态；域/名称 | 新增/修改候选字典，影响预览、停用；引用保护，禁止任意SQL/秘密读取及财务政策绕行 | settings.read/configure+源域；N 参数/字典 |
| SYS-A /settings/audit SYS-07 L | 系统设置／操作审计 | actor、动作、资源、结果、时间、requestId、脱敏差异；日期/动作/结果 | 查看不可变历史、受权导出；源范围及PII屏蔽 | audit.read+底层及report.export；E LocalTeamController/PersonalSecurityController相关审计入口待逐方法核；X 统一审计 |
| SYS-E /settings/evidence SYS-08/06 L | 系统设置／证据管理 | 文件/证据ID、用途、来源、摘要、隔离/保留/审批状态；用途/状态 | 上传、查看、申请处置/保留、独立审核，禁止删除；详情版本、SHA及来源；SHA匹配非认证 | evidence.read/upload/download/manage/review/approve按域；E Lot proof相关Controller见API-003；X 通用目录 |
| INST-T /instance/tenants SYS-01/03 L | 实例管理／租户管理 | 租户最小标识、生命周期、创建时间；状态 | 创建/暂停/恢复候选，名称/首Owner邀请/原因/版本；不得默认进入业务，暂停不删除 | instance.tenant_create、instance.tenant_suspend、instance.tenant_restore；目录缺instance.tenant_read待决定默认拒绝；N |
| INST-H /instance/health SYS-03 W | 实例管理／系统健康 | 最小健康状态/版本/资源告警，无经营数据 | 查看健康及诊断；不公开Actuator，不显示秘密 | instance.health；E 私有Actuator不是实例管理员API；N 独立投影 |
| INST-B /instance/backups SYS-03 L | 实例管理／备份恢复 | 备份ID、时间、验证/演练状态、范围；日期/状态 | 受控CLI/运维候选创建、隔离恢复；独立批准、目标确认、RPO/RTO待签；无普通下载/在线覆盖 | instance.backup、instance.restore；N 形态待评 |

横切 FR-UI-01、FR-API-01 适用全部页面；完整74 FR归属以RTM为准。订单/FBA/FBM，库存出入库/调拨/盘点、利润不同粒度、资金流/损益为受控预设或子路由，必须显式标题、筛选与查询条件；不能借此复制事实或返回同默认内容。导出任务跨模块统一投影，入口深链同一任务。表格列、路由及默认时间/页大小为本轮设计决定，需维护者评审；未验证实际字段、完整状态机及所有按钮请求，下一轮优先逐核心页展开精确字段/必填/枚举/API/错误与原型脚本。

### 4. 页面验收与交接

- 每页至少有：已授权正常/未配置/空/错误/无权/撤权/部分与过期（适用）截图及语义断言；以标题、表格列、mock fixture专属实体、网络调用、无无关组件验证菜单切换，不能只查URL/高亮。尤其 /core、/catalog、/orders：空站点下三个不同标题、独立空态与按钮，配置仅有权链接；非Owner按授权目标设计，不沿用静默回退。刷新/深链/前进后退/多标签切换重验；未知路径404。
- 表单：逐必填/格式/合法值/边界/版本/重复提交/CSRF/错误回滚；审批验证maker≠checker且底层权限完整；批量动作全范围预检，不静默跳过未授权对象。金额权限缺失不请求原DTO，UNKNOWN非0；真实利润缺口不因原型或导出变为数值。
- 原型交接门禁：所有首发页字段名、类型、单位、可空/默认、枚举、按钮→精确method/path→权限→错误码→验收ID逐项签收，RTM与API-003关联；待建API单独登记不混实际。先核心页面（商品/订单/库存/利润），再采购物流、财务证据、广告、运营数据、IAM，最后审查整体导航、重复文档与维护者评审。确认后才制作高保真，原型通过后才重构Next；不实施业务或开启真实OAuth。
- 本轮静态核对3个Next入口文件及现有API/FR/IAM索引；未完成逐子组件、逐按钮精确API/DTO、浏览器、PG18或原型验收。AC-ARCH及AC-PD仍NOT_VERIFIED；PRODUCT-DESIGN-01 IMPLEMENTED_PENDING_VERIFICATION。生产#104 NO-GO、R0 BLOCKED、R1 NOT_RUN、realizedNetProfit=null。


## PRODUCT-DESIGN-01 · 第二十四轮核心页面详细合同（PROPOSED）

基线 [93ec897d34f3](https://github.com/kunlong-luo/merchivra/tree/93ec897d34f31ba920ca24d97b294b47dabeb69b)，[CI #47249947858](https://github.com/kunlong-luo/merchivra/actions/runs/47249947858) SUCCESS；上轮中间提交CI CANCELLED，最终交接精确CI成功。深化上表20个既有ID（CAT 5、ORD 2、INV 8、PROF 5），不新增菜单ID、权限码或实际API。静态读取MarketplaceRead/ProductCatalog/CatalogSync/OrdersSync、采购库存、退款和利润Controller及对应关键Service，路径/权限复用API-003。本文E为源码已有method/path或DTO成员，X为待扩展，N为未定位专属能力；E不等于目标授权、字段可空性、执行或真实外证已经验收。所有页面验收ID以下均为候选且NOT_RUN。

### 1. 字段、交互及动作约定

- 记法 U=UUID；S=字符串；I=整数；D=原币十进制字符串（服务端BigDecimal）；T=带偏移时间戳；Day=ISO日期；B=布尔；Enum=封闭状态码；?=允许缺失的目标显示字段；!=表单必填；现Java String包装、数据库NOT NULL及DTO实际可空性仍须逐字段验证，不能因原型类型标记改变现合同。ID、actor、tenant、来源和审计服务端决定；禁止用户编辑。金额按币种显示；缺值“未知”、被遮蔽“无权查看”、有证零“0”，三者不可合并。数量非负，流水变动允许有符号；整数不得用浮点或截断。
- 路径简写仅用于本节：M=/seller-marketplaces/{marketplaceId}；F=/finance/marketplaces/{marketplaceId}；P=/purchasing；R=F/events/{eventId}；J=F/profit-reports；L=P/released-lots；Q=P/lot-locations；H=P/lot-lifecycle；A=P/warehouse-alerts。均以/api/v1为前缀，变量为已授权内部标识；不是新增别名。所有E动作必须保留现Session/CSRF/Owner或R及API-003独立资格，再AND下文候选权限和同grant scope；不新增实际授权。字段资金资格按IAM-001再核，完整DTO不具备字段资格则拒绝或等候批准最小投影。
- 列表默认显式scope、筛选重置、首屏/下一页/返回保留选择。Marketplace三个page端点实际默认limit=50，允许1..100；上一轮目标默认20仍为候选，需显式传limit=20，不误称当前默认值。SKU列表用prefix/after/limit，不能伪装nextCursor；报表offset不同于游标。筛选不受支持则标X、不得只对首屏过滤。切换scope/筛选重置cursor，不能跨scope重放；按后端排序，不擅自让有限结果全局排序。无权/撤权清理旧缓存；所有写入确认、提交中禁双击、错误保留表单。
- 错误：401回认证，403/隐藏对象404不泄漏，400字段或游标错误，409重复/状态/版本冲突重新读取，422业务范围/报表上限，429等待后重试，5xx显示requestId与服务故障。具体码按源码/实际测试确认；上述为UX分类，不宣称每个端点均返回全部状态或现已有统一errorCode。新统一机器码待审；不凭异常英文推断业务状态。导出为独立权限，不在表格默认可见。

### 2. 商品（5页）

**CAT-P 商品档案 /catalog/products · FR-CAT-01 · PD24-CAT-P**

默认列：E id:U（隐藏键）、internalSku:S、displayName:S、status:Enum(ACTIVE/ARCHIVED)、updatedAt:T；X specification:S?、unitId:U?、categoryId:U?、imageRef:S?。筛选E prefix、after、limit；X名称/分类/状态/稳定分页元数据。详情抽屉基础属性/映射/采购库存引用/审计，引用和历史独立读权，未定位接口不显示假记录。创建表单E internalSku:S!（1..200，首字母或数字，后续字母数字及 . _ / -）、displayName:S!（trim后2..300可打印字符）；默认ACTIVE由服务端决定。编辑表单E displayName:S!、status:Enum!；SKU不可修改。扩展字段不得填入现DTO。创建/编辑操作E POST /catalog/skus、PATCH /catalog/skus/{id}；查看E GET /catalog/skus；读取/创建/编辑分别catalog.read/create/update（共享SKU）。归档/恢复复用PATCH，ACTIVE映射未解除时409；不硬删。X 单SKU详情/版本CAS/规格与引用。验收：重复SKU409、非法字符400、活跃映射归档失败、恢复保留ID、跨租户404/403、编辑失败保留草稿。

**CAT-L 平台商品 /catalog/listings · FR-CAT-02 · PD24-CAT-L**

默认列E ListingPageItem: id:U、sellerSku:S、asin:S?、fnsku:S?、mappingStatus:Enum、internalSku:S?、activeMappingVersion:I?、latestMappingVersion:I?、sourceUpdatedAt:T?、dataOrigin:Enum；店铺/站点来自受权M上下文，不虚构每行DTO列；X商品图片、多店、标题/平台状态。筛选E field=SELLER_SKU/ASIN、search前缀、status=ALL/UNMAPPED/SUGGESTED/VERIFIED/ACTIVE/CONFLICT/SUPERSEDED、limit/cursor；FNSKU/名称搜索待扩。E GET M/listings/page，catalog.read。详情展示已有字段/两种版本，非ACTIVE不得借旧SKU；独立历史X。同步状态E GET /catalog-sync/{marketplaceId}/{stream}；启动E POST 同路径/start；推进E POST 同路径/step。LISTINGS分支读需data.read+catalog.read，写需data.read+data.sync+catalog.import；条件Bean/真实OFF时不可操作，不用Mock替代。映射按钮只深链CAT-M。验收：ASIN/SELLER_SKU搜索、非法筛选400、无站点专属空态、旧游标拒绝、非ACTIVE不显示旧有效SKU、同步门禁/来源标识。

**CAT-M 商品映射 /catalog/mappings · FR-CAT-03 · PD24-CAT-M**

列复用CAT-L E字段，X targetSkuId:U?、validFrom:T?、validTo:T?、actor:S?、reason:S?、历史版本列表；过滤E mappingStatus及SKU前缀，X目标SKU/历史。关联抽屉选Listing只读与ACTIVE productSkuId:U!（E GET /catalog/skus），X原因/预期版本/生效时间/影响预览，现不能提交这些新字段。E POST /catalog/listings/{listingId}/map body={productSkuId}；E DELETE 同路径/map（解除当前本地映射，不删Listing或原始事件）；E返回Mapping(listingId,productSkuId,version)；catalog.map+catalog.read，Listing及共享SKU分别授权。重复/归档目标/跨scope/旧版本依现合同拒绝，版本CAS、完整历史及影响预览X；无证历史不回填。验收：有效关联后列表更新、解除后不借旧版本、并发不静默覆盖（X）、错租户/无SKU权限拒绝、历史订单不改归。

**CAT-C 分类单位 /catalog/categories · FR-CAT-04 · PD24-CAT-C**

N候选字段 categoryId:U、parentId:U?、name:S!、code:S!、status:Enum(ACTIVE/ARCHIVED)、version:I；unitId:U、unitCode:S!、displayName:S!；conversion(fromUnitId:U!,toUnitId:U!,factor:D!>0,effectiveFrom:Day!,version:I)。布局左树/右单位及换算表；搜索名称/状态；详情引用与版本。创建/编辑/停用候选，N专属API未定位，不挂真实按钮；catalog.read/update仅候选，单位策略及精确动作待批。禁止循环、同单位重复换算、在用硬删、跨租户引用、重叠有效期。验收：循环/零倍率/引用保护/版本冲突；N未实现不得称可用。

**CAT-I 商品导入 /catalog/import · FR-CAT-05 · PD24-CAT-I**

N候选导入列表 batchId:U、fileRef:U、templateVersion:S、rowCount:I、validCount:I、errorCount:I、state:Enum、createdAt:T；筛选状态/日期/创建者。步骤选择模板→上传→逐行预览→确认→结果；表单fileRef:U!、templateVersion:S!、requestKey:U!，行SKU/名称按CAT-P规则，映射另独立授权；错误表rowNo:I、column:S、code:S、message:S。状态STAGED→VALIDATED→COMMITTED或REJECTED，取消仅staging；N通用预览/提交/错误文件合同，禁止循环调用SKU写入冒充原子导入。catalog.import+data.import及catalog.create/update/map、附件资格、下载资格；不得上传真实敏感原件至公开环境。验收：重复requestKey不多写、变更payload409、错误行整批不提交候选、越权行拒绝、文件与租户隔离。

### 3. 订单（2页）

**ORD 全部订单 /orders · FR-ORD-01/02/04/06 · PD24-ORD**

默认列E OrderView id:U（键）、externalOrderId:S、fulfillmentStatus:S、refundStatus:S、financialStatus:S、itemCount:I、sourceUpdatedAt:T?、dataOrigin:S、itemsObservation:S；X purchaseDate:T、fulfillmentChannel:Enum(FBA/FBM/UNKNOWN)、sellerSku/asin摘要、订单原币总额:D?、currency:S?。当前sourceUpdatedAt不能标订单创建日，itemCount不能标购买件数。筛选E search订单前缀、limit/cursor；X日期/渠道/三状态/SKU/ASIN/多店服务器过滤，FBA/FBM只为候选预设且必须服务器可辨识，不能从当前行猜。E GET M/orders/page（order.read）；抽屉基本状态/商品行/履约时间线X/退款/财务/利润分别加载。E GET M/orders/{orderId}/items 返回id:U、externalItemId:S、sellerSku:S、quantity:I?、itemSubtotal:D?、currency:S；order.read+field.funds_read，未获金额投影不加载原DTO。E GET /orders-sync/{marketplaceId} 状态；POST 同路径/start、/step（data.read+data.sync+order.sync；读另order.read，重试另data.retry）；不允许远程修改/取消/退款。利润入口E GET F/orders/{orderId}/contribution-preview、/cost-readiness，独立复合权限见API-003，不能因订单可见就展示利润。验收：发货与部分退款并存、未观察行不显示0件、无金额权限拒绝原DTO、无站点不展示配置工作区、订单游标跨站点拒绝、无FBA/FBM字段时禁用筛选、刷新保留合法scope。

**ORD-R 退款退货 /orders/returns · FR-ORD-03 · PD24-ORD-R**

N/X统一列表（现事件级）：eventId:U、orderId:U、externalOrderId:S、refundSourceAmount:D?、currency:S?、status:S、costReadiness:S、inventoryReceiptVerified:B，筛选退款发生期/站点/匹配/处置均待统一列表；已有事件详情E GET R/refund-items，返回Item itemId:S、sellerSku:S、orderedQuantity:I?、internalSku:S?、unitCost:D?、unitCurrency:S?、reviewedQuantity:I?、disposition:S?、evidenceReference:S?、revision:I?、restockedCostSensitivity:D?。详情原退款事件/订单行/本地修订/实收声明/第三方证据/COGS分别显示。
- 保存本地声明 E POST R/refund-items body itemId:S!（非空≤160）、quantity:I!≥1、disposition:Enum!(RESTOCKED_CLAIMED/NOT_RESTOCKED/UNKNOWN)、evidenceReference:S（必填规则须核）；撤回 E DELETE R/refund-items/{itemId}，E GET R/refund-items/audit/page(limit,cursor)；共同order.read+finance.read+cost.read+field.cost_read及资金字段资格，写另finance.reconcile，审计另audit.read。撤回不删除平台退款，不自动回转COGS。
- 实收声明 E GET/POST R/return-intakes；创建body claimId:U!、warehouseId:U!、receiptReference:S!、quantity:I!、condition:Enum!(SELLABLE_CLAIMED/UNSELLABLE_CLAIMED/UNKNOWN)、note:S?（实际约束另核）；E POST R/return-intakes/{intakeId}/attest 或 /reject，body reason:S!候选；E GET 同路径/audit。共同evidence.read+finance.read+order.read+inventory.read及源范围，创建另evidence.upload，复核另evidence.review且独立maker/V34/V35作者，审计另audit.read。实际已审claim/数量约束；attest是本地证据不是实物认证。
- WMS核对E GET/POST R/return-intakes/{intakeId}/wms-reconciliation，读同上，写另evidence.upload；签名表单字段及更深审查转INV-3证据子契约，未核不得开放提交。X真实第三方处置与COGS。验收：先到退款未匹配保留、累计数量不超销售、旧claim修订使证据失效、同人审核拒绝、WMS差异不确认实收、退款未双扣、无实收/计价证据实际COGS回转NULL。

### 4. 库存（8页）

**INV-F 平台库存 /inventory/fba · FR-INV-01/03 · PD24-INV-F**

E InventoryView id:U、sellerSku:S、quality:Enum、fulfillable:I?、reserved:I?、observedAt:T?、ingestedAt:T?、dataOrigin:Enum；X fnsku:S?、inTransit:I?、unsellable:I?、历史快照、店铺跨站点总量。E GET M/inventory/fba/page，search前缀、quality=ALL/OBSERVED/PARTIAL/UNKNOWN/STALE、origin=ALL/MOCK/UNVERIFIED/LIVE、limit/cursor；inventory.read。ZERO仅在已观察数量确为0时为显示状态，不是现quality筛选枚举；不能将fulfillable null强转0。详情观察时间/入库时间/来源，历史X。同步E catalog-sync同CAT-L但FBA分支，读data.read+inventory.read，写data.sync+data.read+inventory.read；不授inventory.receive，不写FBA实际库存。验收：UNKNOWN/0/STALE区别、未知过滤400、跨站点游标、无站点独立空态、不可售/在途缺失显示未知。

**INV-W 仓库档案 /inventory/warehouses · FR-INV-04 · PD24-INV-W**

E Warehouse id:U、code:S、name:S、status:S；X type:Enum(LOCAL/3PL/FBA等需批)、region:S?、binCount:I?。E GET P/warehouses/page(limit,status,prefix,cursor)、GET P/warehouses/item?warehouseId=U；inventory.read。E POST P/warehouses body warehouseCode:S!（服务规范大写字母数字起始，2..60，后续允许_/-）、displayName:S!；创建候选权限按API-003不得推导为receive（精确目录管理资格待核前禁真实按钮）。详情货位E GET Q/warehouses/{warehouseId}/bins/page，列id:U、warehouseId:U、code:S、purpose:S、status:S；E POST Q/warehouses/{warehouseId}/bins body code:S!、purpose:S!（实际枚举待核），settings.configure+inventory.read；QC-HOLD保留，不任意创建/改为可售。X仓库编辑/停用/类型/地址。验收：重复编码、错仓货位、无权不可解析、关联库存不硬删、仓库未配置专属提示。

**INV-B 货位批次 /inventory/batches · FR-INV-04/07 · PD24-INV-B**

E Position id:U、receiptId:U、warehouseId:U、productSkuId:U、binId:U、binCode:S、lotCode:S、placedQuantity:I、remainingQuantity:I、expiryDate:Day?、createdAt:T；E GET L/warehouses/{warehouseId}/positions/page(limit,cursor)，X SKU/状态/批次服务器搜索；详情E GET L/receipts/{receiptId}/allocation、GET H/positions/{positionId}/history/page、/lineage。库存批次与QC分件分区，不混在可用量。
- 上架E POST L/putaway body requestKey:U!、receiptId:U!、binId:U!、quantity:I!、expiryDate:Day?、reason:S（约束待核），inventory.transfer+inventory.read，RELEASED收货及STORAGE货位；上架不重复增加仓存。
- QC分件E GET Q/receipts/{receiptId}/pieces/page，E POST 同基础/split body requestKey:U!、pieceId:U!、quantity:I!、pieceCode:S!、destinationBinId:U!、reason:S!；/move body requestKey:U!、pieceId:U!、expectedBinId:U!、destinationBinId:U!、reason:S!；inventory.transfer+inventory.read，QC_HOLD同仓守恒。
- 拣货E GET L/warehouses/{warehouseId}/skus/{skuId}/pick-preview?policy=FIFO或FEFO（默认FIFO，仅物理拣货，不是会计计价）；E POST L/picks body requestKey:U!、warehouseId:U!、productSkuId:U!、policy:Enum!、quantity:I!、expectedOnHand:I!、reason:S!；inventory.issue+inventory.read及完整候选集；详情分配行/operationId。生命周期动作见INV-M，禁止多入口双提交。
- 验收：实收/上架数量守恒、QC不可售、分件同仓、过期/并发/旧余额/重复请求拒绝、FIFO拣货不授权DEC-06计价，批次来源缺失不确认成本。

**INV-L 库存余额 /inventory/balances · FR-INV-06 · PD24-INV-L**

E Stock warehouseId:U、productSkuId:U、internalSku:S、recordedReceivedQuantity:I、onHandQuantity:I；E GET P/warehouse-stock/page(warehouseId,limit,search,cursor)、GET P/warehouse-stock/item(warehouseId,productSkuId)；库存压力E GET Q/warehouses/{warehouseId}/pressure/page，usableUnits、pendingQcUnits、acceptedAwaitingReleaseUnits、declaredAsnInTransitUnits为独立字段；inventory.read，ASN/PO另purchase.read/logistics.read。X统一可用/预留/隔离、平台与3PL并列、跨仓历史。筛选仓/SKU，平台维度X；详情流水E GET P/warehouse-ledger/page(warehouseId,limit,movementType,search,cursor)，列id、warehouseId、productSkuId、internalSku、purchaseReceiptId?、operationId?、inspectionId?、lotActionId?、quantity:I、movementType:S、reason:S、createdAt:T。不得从recordedReceivedQuantity推断余额或叠加批次；直接调整跳INV-M。验收：调拨两端守恒、仓库选项不泄漏、未知余额不为0、在途同批不双计、采购/金额未授权不展示。

**INV-M 库存流水 /inventory/movements · FR-INV-05 · PD24-INV-M**

E Operation id:U、type:Enum、warehouseId:U、destinationWarehouseId:U?、productSkuId:U、requestedQuantity:I、expectedOnHand:I、appliedDelta:I、afterQuantity:I、reason:S、createdBy:S、createdAt:T；E GET P/warehouse-operations?warehouseId=U，X类型/日期服务端分页；双仓完整DTO需两端读。E POST P/warehouse-operations，body requestKey:U!、type:Enum!、warehouseId:U!、destinationWarehouseId:U?（TRANSFER必填、不同仓）、productSkuId:U!、quantity:I!（OUTBOUND/TRANSFER正数、COUNT按盘点实数约束）、expectedOnHand:I!、reason:S!。共同inventory.read；OUTBOUND另inventory.issue，TRANSFER另inventory.transfer+源issue+目的receive；COUNT现直接写，目标必须独立inventory.count+adjust+approve后提交，审批链未实现前目标入口不得开放直接调整。采购收货走PO-R，不新造直接入库。
E POST H/positions/{positionId}/actions body requestKey:U!、actionType:Enum!(MOVE/TRANSFER/EXPIRED_QUARANTINE/COUNT_OBSERVATION)、expectedBinId:U、destinationBinId:U?、quantity:I、expectedRemaining:I、expectedOnHand:I?、observedQuantity:I?、reason:S!（各分支实际必填约束待完整核）；MOVE双货位transfer，TRANSFER双仓transfer+issue/receive，COUNT_OBSERVATION为观察不记账，EXPIRED_QUARANTINE按IAM紧急隔离与独立会计调整策略，未审不得伪装过账。X草稿→提交→独立审核→执行/冲正状态机；E实际无完整统一审批单据。验收：双仓权限不足拒绝、同仓调拨错误、超扣/并发/幂等、盘点观察不写余额、独立审核拒自审、失败回滚与原始流水不删。

**INV-A 库存预警 /inventory/alerts · FR-INV-02 · PD24-INV-A**

候选列 warehouseId:U、productSkuId:U、onHand:I?、reorderPoint:I?、targetStock:I?、openPurchaseQuantity:I?、adviceQuantity:I?、quality:S、findingState:S；具体Advice/Findings DTO名待核。E GET A/{warehouseId}/advice、/findings?filter=ACTIVE，前者inventory.read+purchase.read及全租户同SKU未交PO范围，后者另operations.read；X统一分页/可售天数/质量/严重性。E POST A/{warehouseId}/policies body productSkuId:U!、reorderPoint:I!、targetStock:I!（目标≥阈值、精确服务边界待核）；E DELETE 同路径/policies/{skuId}；settings.configure+inventory.read（纠正上轮泛operations.configure）。E POST A/scan全租户operations.configure+operations.read及全部源权限；E POST A/findings/{findingId}/state body state:S!，operations.resolve+operations.read+inventory.read+purchase.read；状态枚举待核，不以关闭预警改变库存。验收：未知/过期不伪报零、无完整PO范围不造建议、阈值校验、无配置提示、撤权禁止扫描/通知。

**INV-S 批次分配 /inventory/allocations · FR-INV-07 · PD24-INV-S**

候选列 orderId:U、itemId:S、productSkuId:U?、positionId:U?、allocatedQuantity:I?、actualShippedQuantity:I?、returnedQuantity:I?、sourceEvidenceId:U?、readiness:S、actualCogs:D?；X统一订单/批次筛选与分配写端点，未核现有专项写入不可绑定通用提交。E GET F/orders/{orderId}/cost-readiness、GET F/refund-cost-readiness（后者具体分页参数待核），共同order/inventory/cost/finance.read及成本/证据/底层字段按API-003精确复合授权，缺全部批次/退款范围拒绝或明确部分；详情销售行→批次→出库→原退货→缺证。拣货动作深链INV-B，退款实收深链ORD-R，不以本地拣货证明外部实际发货。验收：同一批次数量守恒、重复分配/跨站点/证据失效、无外证时实际成本未知；真实关联写入专属合同待续。

**INV-3 海外库存 /inventory/3pl · FR-FBM-02 · PD24-INV-3**

N候选列表 warehouseId:U、provider:S?、externalSku:S、productSkuId:U?、snapshotAt:T?、available:I?、shipped:I?、returned:I?、fee:D?、currency:S?、reconciliationState:S；筛选仓/外部SKU/证据缺口。服务商、文件/API获取方式未定，禁止虚构连接、自动发货或费用；映射与导入预览N。E已有退款WMS核对GET/POST R/return-intakes/{intakeId}/wms-reconciliation，见ORD-R；只为特定退货观察，不是完整3PL库存连接。详情来源签发/数量/处置差异/审核，真实签名输入字段及专用动作待核，未批准提交不开放；inventory/logistics/order/finance.read+evidence.read按源，写evidence.upload及原合同。验收：服务商未配置明确提示、MOCK/未核/真实隔离、跨仓外部SKU冲突、签名差异隔离、无证不确认COGS。

### 5. 利润与报表（5页）

共同原币/站点/期间/数据版本/覆盖指标必显，净销售、已知贡献、实际利润分别展示；正负费用以来源符号和财务规则为准，不用前端重复减负数。未签DEC-06/07/08/G1、费用/资金/退款COGS未证时realizedNetProfit=null；报表任务成功不代表正式会计关账。

**PROF 利润总览 /profit · FR-FIN-02 · PD24-PROF**

E readiness Page: marketplaceId:U、periodStart:Day、periodEndExclusive:Day、buckets[]、sources[]、hasMore:B、nextBeforeDate:Day?、nextBeforeId:U?、evidenceBarriers、categoriesWithoutVerifiedExternalCoverage[]、fullCostCovered:B、bankReconciled:B、realizedNetProfitVerified:B、realizedNetProfit:D?；E Bucket category:S、currency:S、sourceCount:I、claimedAmount:D、reviewedUnverifiedAmount:D、approvedUnverifiedAllocationAmount:D、approvedUnverifiedUnallocatedAmount:D、externallyVerified:B、allowedToDeductFromProfit:B。默认指标净销售/毛利/贡献/实际利润为X整合，现readiness不是利润计算结果；E GET F/cost-profit-readiness(periodStart,periodEndExclusive,beforeDate,beforeId)，cost.read+field.cost_read及全部源范围；利润指标另profit.read+field.profit_read+订单/资金/财务等底层资格，不能在一个请求绕权限。双币未签只分列，筛选站点/期间；回钻来源缺口、报表任务；不使用未核claimedAmount当实际扣费。验收：费用缺失/重复/部分来源显示阻断、整期与分页区别、未知实际利润显示“未核实”而非0、来源范围不足不称完整、导出同口径。

**PROF-D 利润明细 /profit/details · FR-RPT-01/ORD-06 · PD24-PROF-D**

E 订单单笔GET F/orders/{orderId}/contribution-preview，精确计算DTO及阻断见PD35-D；E SKU预览GET F/sku-profit-preview?after=Day&before=Day&offset=I（offset默认0、最大3000且按服务PAGE_SIZE倍数）；GET 同路径/export.csv重新计算本页订单行（非冻结SKU汇总，见PD35-D）；SKU预览返回periodAfter/Before、timezone、offset/pageSize/hasMore、periodTruncated、unverifiedAdsSpendReference、unverifiedAdsRecordCount、adsSourceOrigin、totals等。冻结报表SKU行（PROF-E）E sku:S、orderCount:I、units:I、currency:S、sales:D?、amazonFees:D?、fbaFees:D?、cogs:D?、contribution:D?；注意这是报告Job DTO而非预览DTO。X ASIN/店铺跨范围聚合、实际费用/退款COGS/实际利润列；不能将订单级贡献按订单总额机械重复到每SKU。筛选粒度/期间/站点；订单详情回钻原行/费用与缺项。权限共同profit.read+field.profit_read+order.read+finance.read+cost.read+field.cost_read+资金字段资格；SKU预览另report.read，导出另report.export+report.download，完整scope。验收：periodTruncated醒目标注、广告自述金额不变实际费用、不同币种分列、同一费用不重复归集、导出与预览粒度/范围一致、无权不返回利润。

**PROF-P 期间损益 /profit/periods · FR-RPT-02 · PD24-PROF-P**

X两种分析视图（非两个来源重复记账）：损益候选 period:Day区间、currency:S、netSales:D?、goodsCogs:D?、expenseBuckets[]、knownContribution:D?、actualProfit:D?、coverage:S；资金流候选 settlementId:U?、payoutRef:S?、inflow:D?、outflow:D?、fxFee:D?、bankReceipt:D?、verification:S。筛选站点/日周月/原币/视图；E J列表及详情提供冻结订单贡献，E GET F/bank-payout-imports、/bank-payout-imports/{batchId}/entries、/reports/{reportId}/bank-comparison提供样本核对，不能从两者推断真实损益表或实际现金到账。详情损益口径/资金转移链，运行跳PROF-E；report.read+profit.read及底层read/field，资金另field.funds_read；真实报表和跨币政策X。验收：资金转移非收入、实际到账未核不显示已收、期间口径与币种明确、同一结算拆并不重复、缺签署不关账。

**PROF-I 库存报表 /profit/inventory · FR-RPT-03 · PD24-PROF-I**

X报表字段 warehouseId:U、productSkuId:U、lotId:U?、onHand:I?、inTransit:I?、purchaseAmount:D?、currency:S?、costVersion:I?、inventoryValue:D?、valuationState:S；筛选仓/SKU/日期/币种；E GET P/warehouse-stock/page、GET L/warehouses/{warehouseId}/positions/page仅数量来源，E GET P/supplier-performance/scorecards/page为供应商绩效锚点，不声称已计算历史库存金额。详情库存/采购/批次与成本版本，跳对应源页；report.read+inventory/purchase/cost.read及field.cost_read等完整范围；N/X统一报表/导出及DEC-06。验收：FIFO/FEFO拣货不等于获批计价、原币采购不混加、无历史快照不造历史余额、库存价值未知不显示0、导出待契约签收。

**PROF-E 报表导出 /profit/exports · FR-RPT-04 · PD24-PROF-E**

E Job id:U、state:Enum(READY/RETRY/PAUSED/SUCCEEDED)、after:Day、before:Day、currency:S、totalOrders:I、processedOrders:I、eligibleOrders:I、blockedOrders:I、retryCount:I、failureCode:S?、createdAt:T、completedAt:T?、cohortFrozen:B、globalSourceSnapshot:B、financialSourceComplete:B、bankVerified:B、ledgerPosted:B、manualAdsReference:S?、manualAdsCount:I。E GET J（站点任务列表；统一分页X），筛选站点、状态、日期（后两项服务器合同待扩）；详情E GET J/{jobId}?offset=I（默认0），Report(job,totals,skus,orders,orderOffset,hasMore)，Totals(currency,eligibleOrders,blockedOrders,reviewedEvents,signedSales,signedAmazonFees,signedFbaFees,provisionalCogs,contribution)，Order(orderId,position,state,readiness,currency,sales,fees,fba,cogs,contribution,extractedAt,extractSha256)。不得把provisionalCogs标为实际COGS。详情审计E GET J/{jobId}/audit，audit.read另授。
- 生成E POST J body requestKey:U!、after:Day!、before:Day!；服务端实际UTC日界[after,before)，不能在UI标为站点日界；站点时区业务要求X对齐。现创建检查同站点3活跃任务（并发严格性待验）、5000订单及完成时1000 SKU上限（见PD35-E）；超量422提示分期且不能跨期重复/伪称完整；同requestKey变更窗口409。共同report.read+profit.read+field.profit_read+cost.read+field.cost_read+order.read+finance.read及资金字段和全cohort，生成/推进/恢复另report.run。
- 推进E POST J/{jobId}/step，仅READY/RETRY实际推进，其他状态可无操作返回；失败进入RETRY、第5次PAUSED（见PD35-E）；恢复E POST J/{jobId}/resume，仅PAUSED，否则409；SUCCEEDED不可重跑覆盖，重算新版本/任务。UI进度processedOrders/totalOrders，分母0表示空cohort不造利润。
- 下载E GET J/{jobId}/export.csv，仅成功且V194 profitBaselineAllowed任务（含空cohort/blocked/legacy拒绝），另report.export+report.download，重验冻结范围/字段；X任务过期、撤权下载、独立复算的完整运行验收；不得把普通业务报告任务当正式关账。
- 验收：窗口含起不含止、UTC标签、5001订单422、重复键回放不重复、改窗口409、暂停/恢复/成功正确按钮、部分阻断报告不伪称完整利润、跨租户任务/撤权下载拒绝、空cohort及CSV口径、审计与版本不覆盖。

### 6. 核心页交接与剩余工作

20个PD24验收组为目标测试设计，不是执行结果；实际DTO成员与候选字段区分，但尚未全查Java校验、SQL可空、错误码、所有子组件、退款WMS深层签名输入、订单批次全部专项写入、真实多店汇总及逐字段敏感投影，相关按钮标X/N或禁用等待契约。保留全部90码及477端点索引，不新增未经批准API；特别纠正仓库预警政策用settings.configure，物理FIFO不等于会计FIFO，FBA quality不含ZERO，报表UTC日期不冒充站点时区。20/71页面详细设计首轮覆盖，不等于验收百分比；其余51页需按同一模板深化。下一轮优先采购及物流（不重复本轮库存动作），随后成本/财务、店铺/广告、经营运营/数据、系统/实例。所有设计待维护者签收；不进入高保真或Next重构，真实OAuth OFF，#104 NO-GO。


## PRODUCT-DESIGN-01 · 第二十五轮采购及物流详细合同（PROPOSED）

基线 [61af03c82969](https://github.com/kunlong-luo/merchivra/tree/61af03c8296938f69d5e8abe9b3480bc1e0eb455)，[CI #47257606930](https://github.com/kunlong-luo/merchivra/actions/runs/47257606930) SUCCESS，REPO-HYGIENE-01规定的快CI验收完成；完整PG18跳过。延续PD24的E/X/N、字段记法与错误规则，深化既有采购6页、物流4页；API-003及实际Controller/Service静态核对，不代表目标RBAC或真实运行验收。下列所有PD25验收组NOT_RUN。P=/purchasing；F=/finance/marketplaces/{marketplaceId}；B=/fba/marketplaces/{marketplaceId}；O=P/orders/{orderId}；AS=P/supplier-asns/orders/{orderId}；D=P/disputes；Q=P/quality；RB=P/receipt-batches；PL=P/planning；S=B/shipments/{shipmentId}；全部前缀/api/v1。权限均为候选，与现Session/CSRF/Owner及独立审核资格同时满足，字段、来源和同一grant范围不得拼接。表中E是静态存在的端点或成员；X为扩展，N为未定位通用能力；未核字段边界和可空性不可视为已批准。金额D为原币十进制字符串，数量I为整数，时间T与业务Day分离；不从有限页求全量指标。所有分页默认50的现有端点由目标UI显式传limit，跨范围/筛选重置游标。

### 1. 采购管理（6页）

**PO-S 供应商库 /purchasing/suppliers · FR-PO-01/05 · PD25-PO-S**

E Supplier id:U、code:S、name:S、status:Enum(ACTIVE/ARCHIVED)；X 联系人、账期、默认采购币种及服务能力，不显示猜测值；筛选E GET P/suppliers/page(limit,status=ALL/ACTIVE/ARCHIVED,prefix,cursor)，purchase.read。新增E POST P/suppliers body supplierCode:S!、displayName:S!，purchase.create+purchase.read；编码格式、名称边界再核Service，当前不把X联系人/账期提交到现DTO。编辑/停用/恢复N/X，无专属写端点则禁用；不硬删有引用供应商。详情基础档案/采购单/报价规则/绩效/跟进；报价链接PO-P；E GET P/supplier-performance/scorecards/page，Scorecard supplierId/name、completeAsnSampleCount:I、observedOnTimeAsnCount:I、inspectedReceiptSampleCount:I、acceptedQcUnits:I、inspectedQcUnits:I、activeVarianceCount:I、observedOnTimePercent:D?、inspectedAcceptancePercent:D?、evidenceScore:D?、scoringStatus:S。样本完整范围purchase.read+inventory.read+logistics.read；GET /followups/page另operations.read；POST /scan需operations.configure+operations.read及全租户底层范围；POST /followups/{findingId}/state需operations.resolve+operations.read及源范围（均在P/supplier-performance）。DONE不修改真实绩效或质检。验收：重复编码、无样本不显示100%、非授权供应商不出现、历史停用保留引用、有限页不计算全量评分。

**PO-P 采购计划 /purchasing/plans · FR-PO-02 · PD25-PO-P**

页面分本地仓补货与FBA站点补货两入口，不混淆两个库存观察源。E GET PL/warehouses/{warehouseId}/recommendations/page 与 /plans/page，limit/cursor；Recommendation warehouseId/supplierId/productSkuId/sourceMovementId:U、supplierName/internalSku:S、policyUpdatedAt/ruleUpdatedAt:T、onHandQuantity:I?、reorderPoint/targetStock/minimumOrderQuantity/packMultiple/leadTimeDays:I、currency:S、unitCost:D、state:S、suggestedQuantity/orderQuantity:I?；Plan另id:U、orderedQuantity:I、estimatedArrivalDate:Day、status:Enum(PROPOSED/CONVERTED/CANCELLED)、purchaseOrderId:U?、createdBy:S、createdAt:T。筛选仓E，X供应商/SKU/状态服务端；缺观测或来源不完整不自动生成0建议。
- 报价规则 E GET PL/supplier-rules/page；POST PL/supplier-rules body supplierId:U!、productSkuId:U!、minimumOrderQuantity:I!、packMultiple:I!、leadTimeDays:I!（0..365）、currency:S!（大写3字符，实际合法币种策略另核）、unitCost:D!；DELETE PL/supplier-rules/{supplierId}/{skuId}仅当前规则。读purchase.read+cost.read+field.cost_read，写另purchase.update+cost.write；修改后旧建议重验。
- 生成计划 E POST PL/plans body requestKey:U!、warehouseId:U!、supplierId:U!、productSkuId:U!、expectedLastMovementId:U!、expectedPolicyUpdatedAt:T!、expectedRuleUpdatedAt:T!、expectedOnHand:I!、expectedOrderQuantity:I!。这些expected字段来自服务器观察，不可随意编辑；需LOW_STOCK及重验版本；E POST PL/plans/{id}/convert只生成DRAFT PO，/cancel仅PROPOSED；共同inventory.read+purchase.read+cost.read+field.cost_read及同SKU未交采购完整范围，生成/转换另purchase.create，取消另purchase.update。
- FBA E GET /replenishment/marketplaces/{marketplaceId}/purchase-drafts；POST 同路径，Request含requestKey:U!、sellerSku:S!、supplierId:U!、currency:S、unitCost:D、expectedPolicyUpdatedAt:T、expectedObservationId:U、expectedQuantity:I、expectedSupplierRuleUpdatedAt:T?、expectedOrderQuantity:I?；人工报价与供应商规则分支不得混用，具体互斥/必填待核。权限purchase.create/read+inventory.read+catalog.read+cost.read+field.cost_read，全部观测与映射/报价范围；读取不需create。X跨本地/FBA未交采购合并与手工调整建议审批，不默认叠加。验收：MOQ/箱规、旧库存/报价/政策冲突、重复请求不多单、转换后关联ID、取消不撤PO、缺跨源需求证据不伪称完整。

**PO-O 采购订单 /purchasing/orders · FR-PO-01 · PD25-PO-O**

E Order id:U、orderNumber:S、supplierId:U、status:Enum(DRAFT/SUBMITTED/APPROVED/RECEIVING/RECEIVED/CANCELLED)、currency:S、createdBy:S、approvedBy:S?、notes:S?、updatedAt:T；X列表供应商名称/行数量汇总/总额/仓库/交期。E GET P/orders/page(limit,status,search,cursor)，purchase.read；现search为订单前缀，不伪装SKU/供应商/日期多筛选。详情E GET P/orders/{id}返回Detail(order,lines)；Line id:U、productSkuId:U、orderedQuantity:I、receivedQuantity:I、unitCost:D；purchase.read+field.cost_read及所有行范围。金额无权时需批准独立最小DTO或拒绝，不先获取再遮挡。
- 新建E POST P/orders body supplierId:U!、currency:S!、notes:S?、lines:[{productSkuId:U!,quantity:I!,unitCost:D!}]!；行SKU唯一、ACTIVE、quantity 1..1000000，精确金额/行数/备注约束待逐项核；仓库与ETA现属ASN/收货而非该创建DTO。purchase.create+purchase.read+field.cost_read及catalog.read，每行成本资格；X草稿编辑/CAS、计划交期与目标仓。
- 提交E POST O/submit仅DRAFT（purchase.submit）；审批E POST O/approve仅SUBMITTED且审批者不同creator（purchase.approve）；目标同时排除实际提交者待落实；取消E POST O/cancel仅DRAFT/SUBMITTED/APPROVED且无实收（purchase.update，已批准取消另独立approve候选）；以上共同purchase.read+field.cost_read，完整行范围；不允许执行后硬删/取消掩盖收货。收货唯一动作位于PO-R，详情只深链原订单/行/仓。
- 明细页签：订单行、交付进度、ASN、收货质检、争议/退货、付款（后者N）。E GET P/delivery/lines/page与/summary用于服务端全量进度；全租户底层授权不足不得显示全局统计。验收：重复SKU/非法数量400、自己批准拒绝、已收货取消409、部分/全部收货状态同步、USD/CNY不可合计、无成本权不可调用原Detail、错误保持草稿。

**PO-R 收货质检 /purchasing/receipts · FR-PO-03 · PD25-PO-R**

E GET P/pending-receipts/page(limit,status,search,cursor)及P/delivery/lines/page、/summary；列订单号/行/SKU/orderedQuantity:I、receivedQuantity:I、remainingQuantity:I、currency:S、unitCost:D（待收货DTO）；LineProgress另draftAsnQuantity、shippedAsnQuantity、reportedUnreceivedQuantity、unlinkedReceiptQuantity、awaitingQcReleaseQuantity、releasedQcAcceptedQuantity、qcUnknownQuantity、unresolvedVarianceCount:I、earliest/latestReportedEta:Day?、deliveryState:S；汇总asOfDateUtc不能标为站点日界。待收货金额需purchase.read+inventory.read+field.cost_read，交付另logistics.read。X跨仓/日期/质检筛选；未授权原DTO拒绝。
- ASN详情 E GET AS/page，Asn id/orderId/lineId/warehouseId:U、quantity:I、receivedQuantity:I、expectedArrivalDate:Day、trackingReference:S?、status:Enum(DRAFT/SHIPPED/CANCELLED)、dispatchReportedAt:T?、createdAt:T；E POST AS body requestKey:U!、lineId:U!、warehouseId:U!、quantity:I!（1..1000000）、expectedArrivalDate:Day!、trackingReference:S?。E POST AS/{asnId}/ship（DRAFT→SHIPPED）、/cancel（无关联实收）、/eta body expectedArrivalDate:Day!、expectedPreviousEta:Day!、reason:S!；E GET AS/{asnId}/events/page审计。共同purchase.read+inventory.read+logistics.read，创建purchase.update+logistics.create，状态/ETA另purchase.update+logistics.update，审计另audit.read；发运为本地声明。
- E POST O/receive body lineId:U!、quantity:I!（1..1000000且不超余量）、warehouseId:U!、asnId:U?；有ASN时需SHIPPED及同PO行/仓；purchase.receive+inventory.receive+purchase.read+field.cost_read，完整Detail/仓/SKU资格。现DTO无requestKey，禁止UI将重试当幂等；网络中断先读实际余额/收货事件，X显式请求键。收货进QC-HOLD而非可售库存。
- E GET Q/orders/{orderId}/receipts/page 与 RB/orders/{orderId}/page、/summary；Batch receiptId/warehouseId/productSkuId:U、lotCode:S、receivedQuantity:I、status:Enum(PENDING_QC/INSPECTED/RELEASED)、inspectionId:U?、acceptedQuantity/rejectedQuantity:I、inspectedBy/releasedBy:S?、createdAt:T。未质检时accepted/rejected的实际DTO零不得表述为已观察零。E POST RB/{receiptId}/relabel body expectedLotCode:S!、newLotCode:S!、reason:S!，仅PENDING_QC、原身份不变，inventory.adjust+inventory.read；E POST Q/receipts/{receiptId}/inspect body requestKey:U!、acceptedQuantity:I!、rejectedQuantity:I!、reason:S!；两量守恒、不得负数；inventory.adjust+purchase.read+inventory.read，legacy负向调整目标另独立approve；E POST RB/{receiptId}/release仅INSPECTED且不同inspectedBy，inventory.approve+inventory.receive+inventory.read，目标排除参与分件质检者待落地。E GET RB/{receiptId}/events/page另audit.read。放行后上架/分件动作复用INV-B，不重做库存写入；外部物理证明仍X。
- 验收：ASN余量、部分收货、超收阻断、重复提交/响应丢失先查事实、QC数量守恒、同人放行拒绝、零合格与未知不同、合格放行仅一次、失败事务回滚、不将本地ASN/放行签名当独立外证。

**PO-T 采购退货 /purchasing/returns · FR-PO-04 · PD25-PO-T**

页签质检退货、数量差异、供应商索赔、批次退货追踪；不混客户退款。E GET Q/inspections/{inspectionId}/returns/page、/summary；SupplierReturn id/inspectionId/supplierId:U、quantity:I、reference:S、status:S、createdBy:S、createdAt:T、dispatchedAt:T?；E POST Q/inspections/{inspectionId}/returns body requestKey:U!、quantity:I!、reference:S!；E POST Q/returns/{id}/dispatch、/cancel，仅DRAFT发运/取消；purchase.return+purchase.read+inventory.read，隔离拒收余量，不二次扣库存、不记退款。
- 差异E GET D/orders/{orderId}/variances/page(filter=ACTIONABLE,limit,cursor)；Variance id/orderId/lineId/ASN:U?（前三必有）、kind:Enum(PO_SHORTAGE/ASN_SHORTAGE/OVERAGE_UNPOSTED)、expected/observed/varianceQuantity:I、reason:S、state:S、createdBy/reviewedBy:S?、createdAt:T。E POST D/orders/{orderId}/variances body requestKey:U!、lineId:U!、kind:Enum!、asnId:U?、reportedExcessQuantity:I、reason:S!；按kind校验相关ASN/超收声明。E POST D/variances/{id}/review、/close，ActionNote note:S（具体必填待核）；共同purchase.read+inventory.read+logistics.read，创建purchase.update，review purchase.approve及独立creator/快照，close operations.resolve（不结算）。
- 索赔E GET D/orders/{orderId}/claims/page、/claim-sources/page；Claim id/orderId/supplierId:U、varianceId/inspectionId:U?（两者择一）、requestedQuantity:I、remedy:Enum(REPLACEMENT/CREDIT_REQUEST)、reason:S、status:S、createdBy/approvedBy:S?、resolutionNote:S?、createdAt:T。E POST D/claims body requestKey:U!、varianceId/inspectionId:U?（唯一来源）、requestedQuantity:I!、remedy:Enum!、reason:S!；E POST D/claims/{id}/submit、/approve、/close、/cancel；共同purchase.read+inventory.read，创建purchase.create，各动作为purchase.submit/approve/operations.resolve/purchase.update；独立审批；取消也不能重新索赔同一永久唯一源。E GET D/variances/{id}/events/page、D/claims/{id}/events/page另audit.read。
- 批次退货追踪E GET P/lot-supplier-returns/warehouses/{warehouseId}/page；E POST P/lot-supplier-returns body requestKey:U!、dispositionId:U!、carrierReference:S!、reason:S!；E POST P/lot-supplier-returns/{id}/receipt body receivedQuantity:I!、receiptReference:S!、reason:S!，不同dispatcher、数量不超发运。共同purchase.return+logistics.update+purchase.read+inventory.read（读不需写权限）；仅已执行退货处置的本地追踪，不自动退款/再扣库存。X统一供应商/日期/状态列表及外部回执核证。
- 验收：重复退货或索赔源拒绝、超拒收/超发运拒绝、独立审核、关闭争议不写库存/资金、供应商确认与实付分开、跨仓不泄漏。

**PO-PAY 采购付款 /purchasing/payments · FR-PROC-02 · PD25-PO-PAY**

N专属采购付款/发票/应付核销合同尚未定位，E采购订单Detail仅为锚点。候选表 invoiceId:U、supplierId:U、purchaseOrderId:U、invoiceNumber:S!、invoiceDate:Day!、dueDate:Day?、currency:S!、invoiceAmount:D!、verifiedPaidAmount:D?、outstandingAmount:D?、paymentEvidenceState:Enum、status:Enum；付款记录 paymentId:U、requestKey:U!、paidAt:T!、amount:D!、currency:S!、evidenceRef:U!、sourceReference:S!、allocation[]（invoiceId/amount）；退款/冲正另追加记录。不从PO价格直接确认发票或付款。筛选供应商/到期/币种/状态；详情发票行→采购行→付款凭证→分摊核销→冲正与审计。候选状态DRAFT/SUBMITTED/REVIEWED/REJECTED；未核/部分/已核支付为独立派生状态，不从录入直接变PAID。权限purchase.read+finance.read+field.cost_read+field.funds_read，写/核销finance.reconcile及独立审核候选，具体码/路径待财务轮签收；不得用银行Amazon结算API冒充采购付款。未获N契约前仅原型标示待实现，不挂生产按钮。验收：部分付款、多发票分摊守恒、币种不一致拒绝或待签FX、重复付款证据、超额分摊、冲正历史、未核金额未知、跨租户拒绝。

### 2. 物流管理（4页）

**LOG-F 入仓货件 /logistics/fba · FR-FBA-01 · PD25-LOG-F**

E Shipment id:U、reference:S、origin:Enum(MOCK/MANUAL_UNVERIFIED)、state:Enum(DRAFT/IN_TRANSIT/RECEIVING/REVIEWING/RECONCILED)、createdAt:T、dispatchedAt/reviewStartedAt/reconciledAt:T?；E GET B/shipments/page(limit,search,state=ALL或上述状态,cursor)，logistics.read；X真实Amazon货件号/预计到仓/承运商/跨店服务器汇总。详情E GET S 返回Shipment、Line[]（id:U、sellerSku:S、plannedQuantity/reportedReceived:I、estimatedInTransit:I?、delta:I、decision:S、reviewedBy/reviewNote/reviewedAt:?）、ReceiptEvent[]（id、sellerSku、quantity、evidenceReference、origin、recordedBy/At）、amazonVerified:B、fbaStockCredited:B；E GET B/shipments/in-transit另有sellerSku/origin/planned/reportedReceived/estimatedInTransit/amazonVerified。估计在途非实时可售。
- 创建E POST B/shipments body requestKey:U!、reference:S!、origin:Enum!、lines:[{sellerSku:S!,quantity:I!（1..1000000）}]!；logistics.create+logistics.read及Listing/站点范围。E POST S/dispatch仅DRAFT且pending PO links阻断；E POST S/receipts body requestKey:U!、sellerSku:S!、quantity:I!（1..1000000）、evidenceReference:S!、origin:Enum!；两者logistics.update+read；收货origin须同货件、服务上限为min(2000000,planned*2)累计声明，允许差异而非实物入库。E POST S/review（开始审查）、/variances body sellerSku:S!、note:S!（独立reviewer≠creator及该行receipt作者）、/reconcile（所有非零delta已接受差异），logistics.reconcile+read；不写FBA可售库存/不自动确认费用。
- 采购关联 E GET S/purchase-links/page(limit,state=ALL/PROPOSED/CONFIRMED/REVOKED,inboundLineId?,cursor)、GET S/purchase-links/lines/{lineId}/candidates/page(limit,purchaseLineId?,cursor)；E POST S/purchase-links body requestKey:U!、inboundLineId:U!、purchaseOrderLineId:U!、asnId:U?、proofReference:S!（准确必填边界待核）；E POST S/purchase-links/{linkId}/confirm 或 /revoke body reason:S!；共同logistics.read+purchase.read+inventory.read，提议/撤回另logistics.update，确认另logistics.reconcile且不同proposer；DRAFT/PROPOSED前置、已确认不可按现撤回动作解除、PO/ASN容量重验；不从关联推断销售批次成本。E GET B/purchase-reconciliation只读最近100货件，operations.read另授，非全量。
- 验收：站点错配、非法SKU、重复requestKey变更payload409、未确认关联不可发运、来源不混、少收/多收审核、独立人复核、未确认差异拒绝关闭、RECONCILED仍amazonVerified/fbaStockCredited按实际字段展示不冒称已入仓。真实SP-API货件读写未授权。

**LOG-H 海运头程 /logistics/freight · FR-FBA-02 · PD25-LOG-H**

N完整船次/提单/运输批次对象；候选 shipmentLegId:U、carrierId:U、billOfLading:S?、containerReference:S?、originPort:S、destinationPort:S、departedAt/estimatedArrivalAt/actualArrivalAt:T?、state:S、currency:S?、freightAmount:D?、customsAmount:D?、allocationState:S、evidenceState:S；筛选承运商/货件/出发到达期间/状态。详情航段里程碑、关联货件/采购批次、海运/关税原始费用、证据与分摊，运输观察/物理确认/财务归属分开。N创建/编辑运输单、上传提单及事件合同；未定位不可打开真实操作。E采购关联使用LOG-F现有接口；E费用锚点GET/POST F/cost-sources/{sourceId}/allocations及POST /{allocationId}/decision（路径同基础），读取cost.read+field.cost_read，写另cost.allocate，审核另cost.review与独立maker/proposer、全部target范围；不借关联动作确认实际头程成本，费用源/分摊详细字段留成本轮唯一合同。logistics.read/create/update/reconcile为运输动作候选，费用/证据另授权。验收：未订舱/未知到达不造ETA、多个货件共享费用守恒、不重复计费、不同币种未签不合并、未核提单/实际费用不能确认为到岸成本。

**LOG-B 尾程配送 /logistics/fbm · FR-LOG-02 · PD25-LOG-B**

X统一列表（现专项证据接口非完整履约）orderId:U、externalOrderId:S、warehouseId:U?、providerId:U?、trackingReference:S?、pickPackState:S、dispatchObservedAt:T?、deliveryObservedAt:T?、returnState:S、lastMileFee:D?、currency:S?、evidenceState:S；筛选站点/仓/日期/异常，服务商尚未确定。详情订单行→3PL出库→承运/交付→签名观察→费用→退货，不能从Amazon订单状态推出3PL实际发货。E GET F/orders/{orderId}/signed-dispatch、POST F/orders/{orderId}/sale-lot-claims/{claimId}/signed-dispatch；order.read+cost.read+field.cost_read+finance.read+inventory.read，写另cost.write及签发来源/仓与claim范围；SignedInput字段和PKIX/原件证据须在专项成本契约核实，未核不开放提交。E WMS退货核对复用ORD-R/INV-3，不重复入口；E GET/POST F/events/{eventId}/return-intakes/{intakeId}/wms-qc-review，另POST /{caseId}/acknowledge、/reject（相同基础），evidence.read+finance.read+order.read+inventory.read，写evidence.upload，审核evidence.review且不同QC maker；现不代表真实退货库存或COGS。X第三方真实履约同步/物流费用专属合同，N承运服务商连接、跟踪查询/标签购买；禁止调用真实外部操作。验收：FBA/FBM不混库存和费用、未配置3PL明确提示、签名不等于独立签发、重复/冲突证据隔离、无权不见PII和金额、不因本地状态自动确认实际配送或净利润。

**LOG-C 承运商库 /logistics/carriers · FR-LOG-01 · PD25-LOG-C**

N专属目录未定位；候选 carrierId:U、code:S!、displayName:S!、mode:Enum(OCEAN/AIR/ROAD/PARCEL/OTHER)、region:S?、serviceTypes:S[]、status:Enum(ACTIVE/ARCHIVED)、version:I、updatedAt:T；筛选名称/方式/区域/状态；详情已关联货件/服务范围/审计，不显示秘密。新建/编辑/停用候选，logistics.read/create/update及委派范围待确认；N具体API/版本/唯一性及配置契约，未实现不挂真实按钮；不将供应商目录或连接凭据误作承运商。验收：重复编码/在用硬删拒绝、跨租户隔离、停用不改变历史运输、未知服务能力不自动选中。

### 3. 交接与设计约束

本轮10唯一PD25组，累计30/71页首轮详细规格，剩余41页。明确纠正PD24 INV-W新增仓库的目标权限已在API-003定位为settings.configure+inventory.read（不是inventory.receive）。PO收货没有requestKey，不能假称可安全自动重试；ASN、质检、放行、FBA报告收货、供应商索赔、海运费用、FBM签名各自独立；未实现的采购付款/提单/承运商目录、完整FBM连接不造接口。仍需核验所有SQL可空、表单边界、分支DTO、统一错误码、专项签名输入、目标权限实际执行及浏览器；未核操作禁用。下一轮成本核算与财务管理，随后店铺广告、经营运营数据、系统实例、补缺及签收。所有原型与开发继续等待完整功能规格批准；真实OAuth OFF、realizedNetProfit=null、#104 NO-GO。


## PRODUCT-DESIGN-01 · 第二十六轮成本及财务详细合同（PROPOSED）

基线 [22e0ea8c51c5](https://github.com/kunlong-luo/merchivra/tree/22e0ea8c51c57a6c47ba4ff427c02f397c19c166)，[CI #47258693987](https://github.com/kunlong-luo/merchivra/actions/runs/47258693987) SUCCESS，PG18完整验收跳过。沿用四字菜单字典、PD24/25字段和E/X/N约定；本轮12页（含P2会计总账明确不开放）。E为静态存在端点/字段，不等于生产授权或候选RBAC已实施；API-003中的“未实现”指候选细粒度权限，不否定现有Owner接口。金额D=十进制字符串、日期Day、时间T、身份U、整数I、布尔B；?为候选可空/条件必填，未全核SQL/长度/枚举时不得当最终校验。F=/finance/marketplaces/{marketplaceId}，C=F/cost-sources/{sourceId}，R=F/reports/{reportId}，ST=F/settlements/{statementId}，全部路径前缀/api/v1。公共授权：同一grant完整动作和资源范围、Session/CSRF、所有返回行及关联源范围，金额分别field.cost_read、field.funds_read、field.profit_read；无权不调用完整DTO。所有PD26运行验收NOT_RUN。

### 1. 成本核算（5页）

**COST-H 商品成本 /cost/history · FR-COST-01 · PD26-COST-H**

E GET /catalog/skus/{skuId}/costs（最近500，见PD33-H）；Cost id/productSkuId:U、unitCost:D、currency:S、effectiveFrom:Day、effectiveTo:Day?、createdAt:T。单SKU查询，X全租户受权服务端搜索/分页/生效期筛选。E POST同路径，NewCost unitCost:D!、currency:S!、effectiveFrom:Day!；cost.write+field.cost_read，读cost.read+field.cost_read，核SKU授权与版本边界；X来源批次、证据、原因、审批及更正流程，现表单不可假称实际采购成本。详情参考单价历史→采购收货批次→组成候选→订单成本预览；历史版本不覆盖，不因当前单价自动重算既有订单。E GET F/purchase-receipts/{receiptId}/cost-composition-candidate 返回ReceiptCostCandidateV252，components含sourceId/category/originalCurrency、basisQuantity/allocatedQuantity/unallocatedQuantity、receiptCandidateAmount/allocatedCandidateAmount/unallocatedCandidateAmount；候选分量不等于获批存货价值，另purchase.read+inventory.read+cost.read+field.cost_read及全部来源。验收：生效区间边界/重叠、金额精度、跨币不直接套用、未知批次、历史报告不漂移、无权不读单价。

**COST-E 费用归集 /cost/expenses · FR-COST-02 · PD26-COST-E**

E GET F/cost-sources；Source id/marketplaceId:U、category:S、sourceKind:S、sourceKey:S、documentSha256:S、businessDate:Day、amount:D、currency:S、origin/state:S、createdBy/reviewedBy:S?、reviewedAt:T?。X全量分页、费用类别/日期/币种/状态/来源筛选、关联单及真实凭证上传；现列表范围不能冒称全集。费用树与[财务规则](../product/finance-rulebook.md)一致：采购成本、国内/海运/关税、平台佣金/FBA履约/仓储、FBM仓配、广告、退款相关、支付手续费/FX、期间费用，来源及归属分离，非全部可由现有manual端点录入。E POST F/cost-sources，Draft category:S!、sourceKind:Enum(MANUAL_INVOICE/MANUAL_CARRIER/MANUAL_OTHER)!、sourceKey:S!、documentSha256:S!、businessDate:Day!、amount:D!、currency:S!；POST /batch同DTO数组，V162八类别、正数站点原币及批量1–20（见PD33-E）；cost.write+cost.read+field.cost_read，MANUAL_UNVERIFIED，SHA自述非原件认证。E POST C/review body accept:B!、reason:S!（独立于录入者），cost.review+read+field；GET C/audit另audit.read。现review不等于独立外证。
- 重复与证据页签：E GET C/identity-check、/identity-check/shared-settlement-lines、/settlement-attribution、/external-proof-dossier、/audit-integrity，E POST C/collision-cases/scan（cost.write，必须有全候选源读权），GET /collision-cases，POST /collision-cases/{caseId}/review（cost.review，独立source maker和opener），GET /collision-cases/{caseId}/audit（audit.read）。证据与归属保留原始键、原币、报告行和来源身份；不同sourceKey也可能同一收费。
- E POST C/settlement-line-links body reportId:U!、lineNumber:I!；GET同路径；POST /{linkId}/review body disposition:S!、reason:S!，不同source maker/link recorder，另cost.review。共同cost.read+field.cost_read+finance.read及report/line全范围；写入权限不能从读自动推导，独立cost.write候选须IAM复审。GET /{linkId}/composite-identity、/audit（audit.read），冻结reportId、amazonReportId、reportDocumentId/SHA、transactionType、amountType/description、lineSignedAmount/currency等；历史CAPTURE_NOT_AVAILABLE不可补造，confirmedDuplicate/financialHoldCleared/netProfitVerified按实际值显示。不能把潜在重复当确认重复。
- 验收：同来源键重放、变更payload冲突、同一结算行跨来源争用、独立审核、不同币种不自动等同、真实零与未知、缺外证仍阻断、权限不足不得显示无重复、批量失败不留半批假成功。

**COST-A 费用分摊 /cost/allocation · FR-COST-03 · PD26-COST-A**

E GET C/allocations；Plan id/sourceId/requestKey:U、targetKind:Enum(SKU/ORDER/PERIOD)、state:S、proposedBy/reviewedBy:S?、reviewedAt:T?、summary、lines[]、sourceExternallyVerified:B、recognizedProfitAllowed:B。Summary state/currency、sourceAmount/allocatedAmount/unallocatedAmount:D、lineCount:I、fullyAllocated/externalCostVerified/recognizedProfitAllowed:B。E POST C/allocations Draft requestKey:U!、targetKind:Enum!、currency:S!、lines:[{skuId:U?,orderId:U?,periodAfter:Day?,periodBefore:Day?,amount:D!}]!；targetKind决定唯一合法目标字段，期间边界须按现Engine核准；不得混合不同目标类型或跨币；cost.allocate+cost.read+field.cost_read与每个对象独立完整读权；X自动分摊规则、重量/体积/销量/采购金额依据、规则版本及残差策略，DEC-07未签不默认选算法。E POST C/allocations/{allocationId}/decision body accept:B!、reason:S!，cost.review+read及不同source maker/proposer；PENDING_REVIEW后内部APPROVED_UNVERIFIED不确认实际费用。GET /{allocationId}/periodization-preview只读敏感度，GET /{allocationId}/audit另audit.read。表单分摊池/目标明细/剩余池，原币守恒、超额拒绝、同一来源仅一个活动V92方案且与V112互斥（见PD33-A）；未分摊金额独列，不塞给任意SKU。验收：部分/完整分摊、超额、0与未知、重复requestKey/目标、跨币、自己批准、撤权/并发、分摊全部仍未核、资本化与期间费不得双计。

**COST-G 销售成本 /cost/cogs · FR-COST-04 · PD26-COST-G**

E GET F/orders/{orderId}/cost-readiness 返回Preview readiness/currency/orderCreatedAt、itemCount/coveredItems:I、provisionalCost:D?、items:[{itemId,sellerSku,quantity:I?,internalSku,unitCost:D?,currency,extendedCost:D?,issue}]；order.read+cost.read+field.cost_read，参考历史SKU映射及版本非实际COGS。E GET F/purchase-receipts/{receiptId}/cost-composition-candidate复用COST-H；详情原订单行→销售批次→采购收货→采购/头程/关税组件→实物出库证据→退款回转。E GET F/orders/{orderId}/signed-dispatch、/refund-cogs-conservation、/refund-batch-lineage-readiness、/refund-original-receipt-capacity、/refund-original-receipt-cost-provenance，按各专项合同追加finance.read、inventory.read、purchase.read、evidence.read、敏感字段；完整签名输入、容量锁及版本未本轮逐写核验，不开放统一审批按钮；不重复INV-S/ORD-R/LOG-B已有动作。
- E GET F/refund-cost-readiness(periodStart:Day!,periodEndExclusive:Day!,beforeAt:T?,beforeId:U?)，Page marketplaceId、periodStartUtc/periodEndExclusiveUtc、buckets[]（currency/sourceEventCount/signedProductRefundAmount/completeRefundCoverage/verifiedCogsReversal）、events[]（eventId/postedAtUtc/currency/signedSourceRefundAmount/reviewedOrderId/evidenceState/evidenceGap/historicalCostExposure/claimedRestockCostSensitivity/evidenceCurrent/externalReceiptVerified/actualCogsReversalAllowed/actualCogsReversal等）、hasMore/nextBeforeAt/nextBeforeId、allFinancesRefundsCovered/bankReconciled/actualCogsReversalsVerified/realizedNetProfitVerified。现UTC窗口不得标为站点日历日；同事件退款收入扣减只一次，回转只在原销售批次、真实处置及获批计价有证时认定，退货申报不等于可售。X跨订单/SKU/站点列表、实际计价/重算、统一缺口视图，DEC-06未决定FIFO/加权/实际批次，不把物理FIFO当会计政策。验收：多批次部分发货/部分退款、退款跨期、重复/超量回转、报废不自动冲回、成本失效/来源冲突、汇率未知、实际COGS缺证仍NULL。

**COST-C 成本更正 /cost/corrections · FR-COST-05 · PD26-COST-C**

E GET C/identity-check、/audit-integrity、/external-proof-dossier、GET F/cost-profit-readiness；现冲突扫描与内部审核复用COST-E，分摊审核复用COST-A，报表任务复用PROF-E。N通用更正申请/执行/重算审批完整契约，不能以重新录入/删除来源/改历史单价替代更正。候选 correctionId:U、originalType:S!、originalId:U!、expectedVersion:S!、reason:S!、evidenceRefs:U[]、oldAmount/newAmount/delta:D?、currency:S、affectedScope、affectedReportVersions[]、state:Enum(DRAFT/SUBMITTED/APPROVED/REJECTED/APPLIED)、createdBy/reviewedBy、appliedAt:T?；列表来源/期间/状态，详情原快照/建议差额/影响对象/新旧报告/审计。cost.read+field.cost_read+cost.correct、独立cost.review，report.run另授权及冻结期间finance.reopen，按源域和全部目标范围；未获批政策/版本重验前不执行。验收：原单不可覆盖、旧版本409、同人审核、重复更正、已冻结期间阻断、旧快照可复算且新报告有新版本、缺证不生成实际净利润。

### 2. 财务管理（7页）

**FIN-T 财务交易 /finance/transactions · FR-FIN-01 · PD26-FIN-T**

E GET F/events(limit=50,beforeAt:T?,beforeId:U?)，Event id/marketplaceId:U、sourceFamily/eventKey/dataOrigin/category:S、amount:D、currency:S、postedAt:T、externalOrderId/sourceType:S?、reviewStatus:S、reviewedOrderId:U?；现仅keyset非完整筛选/游标合同，X类别/币种/订单/时间服务端全量筛选，切换scope清理游标。E GET F/buckets返回按dataOrigin/currency/category分组amount:D、eventCount:I，不能把MOCK/MANUAL/LIVE或币种相加；GET F/events/{eventId}/breakdowns Node path/parent/sourceType/amount/currency/leaf，叶子与父级不可重复求和；GET /references、/classification-preview按完整关联授权。finance.read+field.funds_read，涉及订单另order.read。
- E POST /finance/manual-events（不在F内）ManualRecord marketplaceId:U!、eventKey:S!、category:S!、amount:D!、currency:S!、postedAt:T!、externalOrderId:S?、sourceType:S!（见PD34-T）；finance.import+read+field.funds_read及order.read适用，MANUAL_UNVERIFIED；E POST /finance/events/{eventId}/review ReviewBody marketplaceId:U!、orderId:U?（匹配/解除），finance.reconcile+read+field.funds_read及order.read，当前动作非完整独立复核，X另行独立审批、退款归属专项复用ORD-R。E GET F/classification-rules、POST同路径 RuleBody sourceType:S!、category:S!，DELETE /{ruleId}失活，settings.configure+finance.reconcile+finance.read；GET /{ruleId}/audit另audit.read。分类预览非过账，获批政策不由此修改。验收：原币/符号、重复源键、叶子守恒、未匹配不自动归单、手工与平台来源不混合、无权字段不返回、未知不补0。

**FIN-R 结算对账 /finance/reconciliation · FR-FIN-03 · PD26-FIN-R**

两页签不混合：平台报告R与本地结算单ST。E GET F/reports Imported id/marketplaceId:U、reportId/documentId/documentSha256/settlementReference:S、statementCurrency:S、declaredNet:D、lineCount:I、importedAt:T；GET R/lines Line lineNumber:I、transactionType/amountType/amountDescription/orderId:S?、signedAmount:D、currency:S；展示受限行不得声称全量；GET R/category-types为全量类型覆盖，expectedRows/actualRows及mappingApproved/bankVerified单列。GET R/finance-comparison，Comparison独立reportedNet/reportLinesNet/financesNet:D?、financeTransactionCount/otherCurrencyTransactionCount/expectedReportLineCount/actualReportLineCount/foreignCurrencyReportLineCount/multiplyReferencedFinancesEventCount/otherReportSameSettlementCount:I等；三种金额是对照非可相加事实。共同finance.read+field.funds_read+evidence.read，行/比较另order.read。
- E POST R/category-comparison-preview（计算非审核）、POST R/category-mapping-drafts（finance.reconcile）、GET R/category-mapping-drafts/{mappingSha256}与/preview，MappingDraft含mappingSha256/state/mappings/mappingApproved/bankVerified/ledgerPosted/realizedNetProfit，SavedMappingPreview含evidenceSha256。映射数组精确字段见PD34-R，候选编辑按权限/状态设计。E GET R/category-mapping-drafts/{mappingSha256}/reviews/{evidenceSha256}；POST同基础/request、/approve body reason:S!；finance.submit或finance.review+read+field+evidence，独立于requester/draft creator，双SHA重验，批准不激活映射/不入账。
- E GET R/source-review、POST /request、/approve、/reject body reason:S!，Review state/sourceState/requestedBy/decidedBy/requestedAt/decidedAt/version:I/evidenceCurrent/bankVerified/ledgerPosted；finance.submit/review，审批独立requester、当前证据与唯一结算，GET /audit/page另audit.read。GET R/review内部行汇总非银行验证。
- E GET F/settlements/page(limit,cursor)，Statement id:U、reference:S、periodStart/periodEnd:T、reportedNet:D、currency:S、evidenceOrigin:S、createdAt:T；E POST F/settlements Create reference:S!、periodStart/periodEnd:T!、reportedNet:D!、currency:S!，finance.import+read+field+evidence；GET ST/candidates/page另finance.reconcile，Candidate id/sourceKey/sourceType/amount/currency/postedAt/matchedReferenceKind；POST/DELETE ST/events/{eventId}另finance.reconcile，同币LIVE事件单归属与审计，候选解除另独立更正；GET ST/preview同币对照，GET ST/audit/page另audit.read。X统一分页/筛选、真实报告与结算唯一归属及完整差异闭环。验收：报告缺行、重复事件归属、三来源差异、跨币、SHA漂移/撤权、maker自审、分类覆盖不完整、内部平衡不等于银行到账。

**FIN-P 往来款项 /finance/payments · FR-FIN-05 · PD26-FIN-P**

N通用应收应付及核销闭环，E采购订单/银行对照仅关联锚点，不生成已核账款。候选 accountItemId:U、counterpartyType/Id、sourceType/Id、invoiceRef:S?、direction:Enum(RECEIVABLE/PAYABLE)、currency:S、originalAmount:D、verifiedSettledAmount:D?、outstandingAmount:D?、dueDate:Day?、evidenceState:S、status:S；列表对象/到期/币种/方向/状态，详情原单、发票、账龄、收付款凭证、分配及冲正。付款细节复用PO-PAY；一个发票/收付身份只维护一次，不在两个页面重复生成；候选登记 requestKey、sourceRef、amount、currency、occurredAt、evidenceRef、allocations[]、expectedVersion，finance.reconcile+finance.read+field.funds_read，独立finance.review及采购/订单来源和成本字段。N专属DTO/端点/会计批准，禁止自动转账；非授权不开放。验收：部分核销、拆并守恒、未核账龄独列、重复凭证、超额及不同币种、冲正而非删除、无证不标已付款。

**FIN-B 回款核对 /finance/payouts · FR-PAY-01 · PD26-FIN-B**

E GET F/bank-payout-imports Import id/marketplaceId:U、statementRef/fileSha256/sourceOrigin/importedBy:S、lineCount:I、importedAt:T；POST F/bank-payout-imports/{statementRef}为byte[] CSV（非JSON或multipart），finance.import+finance.read+field.funds_read及账户来源/证据范围；现严格UTF-8、64KiB/50行、7列见PD34-B，不开放通用银行导入。GET /{batchId}/entries Payout id:U、entryRef/settlementRef:S、valueDate:Day、bankCurrency:S、creditAmount/withheldFee/declaredFxRate:D?、sourceOrigin:S。E GET R/bank-comparison Result settlementRef/settlementCurrency/declaredNet/bankCurrency/observedCredit/withheldFee/declaredFxRate/expectedGross/sourceDifference/state/candidateCount/sourceReviewApproved/bankVerified/ledgerPosted/candidates[]；FX声明不是批准汇率。
- E GET R/manual-bank-review Status state/comparisonState/requestedBy/reviewedBy/version/evidenceCurrent/bankVerified/ledgerPosted；POST /request、/approve、/reject body reason:S!，finance.submit/review，审批独立于申请人及导入人，当前同币匹配等前置；GET /audit/page另audit.read。共同finance.read+field.funds_read及完整report/payout账户范围；不把人工批准映射到外部认证。
- X PingPong账户、实际收款/保留/手续费/换汇双腿/提现/银行凭证多对多归属，服务商数据取得方式UNKNOWN；候选链路每笔保留事件ID/原币/签发来源/金额/时间，拆并按币种与真实换汇双腿守恒，提款不是收入。X统一期间/账户/币种/状态筛选及服务端分页，N实时银行连接或支付动作。验收：重复CSV、同结算多笔候选、部分到账、未知手续费/汇率、跨币、同人审批、来源漂移；内部匹配仍bankVerified=false、ledgerPosted=false时不宣称核证。

**FIN-X 汇率管理 /finance/fx · FR-FIN-04 · PD26-FIN-X**

N获批汇率政策、历史汇率及版本专属契约未定位；E银行declaredFxRate仅声明不可用作利润汇率。候选 rateId:U、baseCurrency/quoteCurrency:S!（明确1 base=rate quote）、rateDate:Day!、rate:D!（正数）、sourceRef:S!、sourceVersion:S、ratePolicyVersion:S、precision:I、roundingMode:S、status:S、approvedBy:S?；列表币对/日期/来源/状态；详情交易/成本/期间日期政策、版本、影响范围、双币展示和实际FX分离。finance.read及资金/成本/利润字段按用途，写/审授权具体码待IAM批准，不自动沿用settings.configure。DEC-08未签，不选默认供货商/实时汇率/1:1，不覆盖原币，不用财务对账差额反推汇率并当批准事实。验收：倒数方向、周末/缺率、历史版本、正负金额舍入与残差、不同日期轴、双币不是双收入、未签仅原币并列。

**FIN-C 期间结账 /finance/periods · FR-FIN-06 · PD26-FIN-C**

N正式关账/重开契约；E ProfitReportJobController候选报表任务复用PROF-E、GET F/cost-profit-readiness与退款/证据门禁只读；不能将报表任务完成当关账。候选 periodId:U、scopeVersion:S!、startDay/endExclusiveDay:Day!、timezone:S!、currency:S、sourceManifest/versionRefs、missingEvidenceCount/holdCount:I?、status:Enum(OPEN/PENDING_REVIEW/CLOSED/REOPEN_PENDING)、requestedBy/approvedBy:S?、closedAt:T?；列表期间/店铺/状态，详情未决交易、费用归属、退款COGS、结算与银行差异、政策及报表快照、审核/重开影响。finance.read/close/reopen/review+所有源域及字段；独立审批、冻结范围、并发版本与更正追加，G1/DEC及G2/G3外证未齐不得启用正式按钮。验收：期间边界/时区、源未全覆盖、未分摊或待审差异、撤权/旧版本、重复结账、后到数据触发新版本或重开而非静默覆盖、实际利润仍NULL。

**FIN-L 会计总账 /finance/ledger · FR-FIN-07 · PD26-FIN-L**

P2非首发页面，N完整会计总账、法定报表、科目与复式过账。仅保留候选概念 accountCode/name/type、journalId/period/sourceRef/postedAt、entryLines(debit/credit/account/currency)、balance及冲正/审核；不确认具体科目/税务政策/多币本位币方案，不造API、权限码或可点击菜单；不得将经营贡献、银行匹配、报告分类、手工记录变成会计凭证。进入P2须单独维护者批准、会计及审计设计、G1/G2/G3与独立验收；未来验收借贷守恒、凭证唯一性、期间锁、冲正、分币及权限。当前验收仅隐藏P2入口、不误导用户为已支持。

### 3. 全成本衔接与下一步

BIZ-005为唯一候选财务口径：净销售→商品毛利（实际销售COGS与获批退款回转）→已知费用贡献→获批全成本经营利润；资金链单列。采购、海运、关税资本化入COGS后不重复扣期间费，Ads报告花费不等于账单收费，平台结算不等于银行到账；退款销售额与COGS分别守恒，UNKNOWN不等于0，实际利润未核仍null。页面显示原币、覆盖与缺口、归属/规则版本、时间轴、独立审核和签发来源。当前以[财务规则](../product/finance-rulebook.md)、[决策登记](../governance/decision-register.md)、[API索引](../architecture/api-endpoint-inventory.md)为准，不另造公式与政策。

累计42/71页面详细候选（含P2明确排除），12唯一PD26验收组；E现DTO字段/主要动作静态对照，仍需逐字段SQL可空/验证边界、真实端点运行、目标权限、专项签名和原始费用证据、分页、全量数据与浏览器验收。未找到通用更正、应收应付、获批FX、正式关账和总账接口不造路由；真实Seller/Ads/银行关闭，G1/DEC-06/07/08未签，realizedNetProfit=null，#104 NO-GO。下轮店铺/广告，之后经营运营/数据及系统实例剩余29页、专项补缺与维护者评审，先功能文档签收再原型与前端重构。


## PRODUCT-DESIGN-01 · 第二十七轮店铺及广告详细合同（PROPOSED）

基线 [e313f4844fe5](https://github.com/kunlong-luo/merchivra/tree/e313f4844fe5e92ad4dbb5b44b65fe4e4f3c3731)，[CI #47259688479](https://github.com/kunlong-luo/merchivra/actions/runs/47259688479) SUCCESS，完整PG18跳过。沿用PD24–26字段、E/X/N及四字菜单，六页不增路由/权限码。S=/seller-accounts，M=/seller-marketplaces，A=/ads/marketplaces/{marketplaceId}；以下API均相对/api/v1。marketplaceId路径参数为内部站点UUID，不是Amazon外部Marketplace ID；两种身份不可互换。E=静态源码存在，X=扩展候选，N=尚未定位完整实现。API-003、IAM为权限权威；当前主要Owner/有限授权读取与目标细粒度RBAC分别核验，同一grant须完整匹配动作和资源；凭据、授权URL一次性参数、原始回调与token不进入普通日志、报表、浏览器缓存或导出。所有PD27运行验收NOT_RUN。

### 1. 店铺管理（4页）

**SHOP 店铺档案 /shops · FR-SHOP-01/05 · PD27-SHOP**

E GET S，SellerAccountView id:U、displayName:S、region:Enum(NA/EU/FE)、connectionStatus:S；列表只返回当前授权店铺，shop.read。X名称/区域/生命周期/连接状态服务端过滤分页、店铺的授权站点数和最后成功同步（按各stream单独展示），不从连接状态推导实时同步或完整覆盖。E POST S，CreateAccount displayName:S!（trim后2..100、拒控制字符）、region:Enum!，Idempotency-Key header 8..128安全字符；shop.create及租户级创建资格，创建本地档案不等于Amazon授权。不得在该DTO添加Seller ID、凭据或任意外部站点字段。X编辑名称、停用/恢复、店铺生命周期与连接状态分列，停用阻断新同步与写入、在途旧任务失效、历史原始事实保留；N完整店铺生命周期专属写契约，未获批不显示可执行按钮。E GET S/audit，AuditEvent id/actorUserId/resourceId:U、action/resourceType:S、createdAt:T；现最近30条非全量，audit.read及源范围。详情站点、连接、授权能力、数据时效、审计；分别深链SHOP-M/C/A及DATA-T。验收：同key重放同结果/变更冲突、名称格式、区域拒绝、未授权店铺不泄漏名称或数量、同一合法Seller不能静默换归租户、停用不删除订单/费用/证据、单店与多店切换一致。

**SHOP-M 站点管理 /shops/marketplaces · FR-SHOP-02 · PD27-SHOP-M**

E GET M，MarketplaceView id:U、sellerAccountId:U、marketplaceId:S（外部ID）、region:S、currency:S、timezone:S、connectionStatus:S；shop.read，按同一授权店铺/站点返回；X店铺/区域/状态分页。E POST S/{accountId}/marketplaces，AddMarketplace marketplaceId:S!（外部ID），shop.update及目标店铺授权；后端从预置目录决定地区/币种/时区，而非信任前端自填。现LocalSellerSetupService只包含US ATVPDKIKX0DER/NA/USD/America/Los_Angeles、DE A1PA6795UKMFR9/EU/EUR/Europe/Berlin、JP A1VC38T7YXB528/FE/JPY/Asia/Tokyo三项预置，其他站点X合法目录扩展，不能宣称已支持全部Amazon市场。区域不匹配拒绝、同店同站点重复不新增；本地登记与真实参与状态分离。详情原始站点身份、币种、时区、店铺授权能力及同步时间轴。X站点停用/恢复、动态合法参与站点目录和多店选择器，N专属生命周期端点。切换站点不自动换算原币；跨站统计须授权完整性与DEC-08获批，站点Day与UTC明确。验收：同一外部Marketplace ID在不同店铺数据严格分开、错误region/内部UUID/跨租户拒绝、币种/时区不能任意覆盖、重复添加、未授权列表与直接深链、站点切换旧游标/表单/任务清理。

**SHOP-C 店铺授权 /shops/connections · FR-SHOP-03 · PD27-SHOP-C**

页面状态分本地档案、凭据存在、验证状态、可用API能力及全局真实门禁五层；禁止显示单一“已连接”推断所有API可用。E GET S/{accountId}/oauth/status，Connection status:S、sellerId:S?、region:S；GET /private-authorization/status，Status另authorizationMethod:S；shop.read及店铺范围，目标Seller ID最小披露，授权历史GET /oauth/audit与/private-authorization/audit（type/occurredAt），audit.read。OAuth和PRIVATE_SELF不是两个可任意替换的凭据来源，状态与实际method一致。
- 私有自授权：E PrivateSellerGrantService存储受控凭据，现PrivateSellerController仅GET status/audit、POST revoke，不存在网页上传refresh token的POST合同；按现行安全本机流程及R0/R1独立批准操作，不设计明文token表单或任意secret复制。公开OAuth E POST S/{accountId}/oauth/start?beta=false（StartLink authorizationUrl:S、expiresAt:T），shop.connect；协议GET /spapi/oauth/login 与 /spapi/oauth/callback为受控一次性state/handoff cookie及Seller身份校验，不作为普通菜单动作、不得重播或在URL中持久化敏感参数。实际OAuth仍OFF，按钮显示未启用及原因；beta不代表可绕过真实门禁。
- E POST S/{accountId}/oauth/verify（无业务表单字段），Result status:S、verifiedMarketplaceCount:I；shop.connect及现Owner资格，核全局开关与合法scope。实际grant PENDING_VERIFICATION→VERIFYING→VERIFIED或VERIFICATION_FAILED，档案AUTHORIZATION_PENDING→CONNECTED仅验证成功；中断/并发/旧验证结果拒绝，不重新归属。E POST /oauth/rotate-key，Result status:S、keyVersion:I；shop.connect候选且现Owner，单独密钥轮换资格、影响提示、独立审批待核；不回显密钥或把版本轮换等同重新授权。
- 撤销E POST /oauth/revoke或/private-authorization/revoke按method唯一入口，shop.revoke；候选确认显示目标店铺、受影响站点/stream及待审批，不删历史事实；当前撤销清空密文/nonce、connectionStatus REVOKED、在途审核失效，旧任务不得换归新授权。重新连接锁原Seller身份/region，失败关闭。Orders/Finances能力独立：E GET/POST S/{accountId}/orders-role-review、/finances-role-review；POST S/orders-role-review/{reviewId}/approve、/reject及对应finances路径；POST S/{accountId}/orders-role-review/revoke与finances对应。现专项独立复核，精确请求DTO、候选权限及资格以API-003/专项合同为准，未逐字段核不开放统一审核按钮；Owner不得自审，Seller OAuth验证不能替代角色授权。
- 验收：禁用开关拒绝真实出站、过期/重复state、cookie缺失、Seller/region错配、撤权/轮换与在途校验竞态、权限变更、token不回显不日志、独立角色申请/批准、已连接但未获Finance/Orders能力单独提示。真实联调R1仍NOT_RUN。

**SHOP-A 广告授权 /shops/ads · FR-SHOP-04 · PD27-SHOP-A**

E GET A/authorization，Capability status、sellerOauthReused:B、adsTokenStored:B、adsApiVerified:B、profitPosted:B；当前固定DISABLED_PENDING_LOCAL_OWNER_AUTHORIZATION，四个布尔均false，不能显示“已授权”。E GET A/profiles，Profile id:U、profileReference:S、origin:Enum(MOCK/MANUAL_UNVERIFIED)、authorizationStatus:S、createdAt:T，现最多50条；ads.read及站点/Profile范围。E POST A/profiles，ProfileInput profileReference:S!、origin:Enum!，ads.connect候选，登记本地Profile不等于实际Amazon Ads授权；同reference不同scope/origin冲突，不可复用Seller refresh token。X授权有效期、Profile账号类型/时区/币种与合法独立授权发现、授权版本、撤权/重连、轮换、可用能力；N真正Ads OAuth/Token存储、验证及撤销专属API，禁止造真实按钮、手动粘贴秘密、冒称已连接。广告报表与分析分别深链ADS-R/A；权限ads.read/connect/revoke为候选，实际权限以IAM/API-003核验，不能通过店铺读自动获得Ads操作权。验收：Seller CONNECTED但Ads OFF、Profile跨店/站点/租户冲突、同键重放、MANUAL/MOCK分离、无授权禁止真实同步、撤销后历史证据不变且旧任务不再推进、凭据保密。

### 2. 广告管理（2页）

**ADS-R 广告报表 /ads/reports · FR-ADS-01 · PD27-ADS-R**

E GET A/reports，Batch id/profileId:U、reportReference:S、origin:S、reportType:S、currency:S、fromDate/throughDate:Day（闭区间）、rowCount:I、state:S、importedBy/reviewedBy:S?、reviewNote:S?、reportSha256:S、importedAt/reviewedAt:T?、adsApiVerified/profitPosted:B；现最近100条，X按站点/Profile/日期/来源/状态全量分页。列表元数据ads.read，详情E GET A/reports/{reportId}返回Detail batch、rows:[{rowNumber:I,businessDate:Day,campaignReference:S,spendAmount:D,currency:S}]、reportTotal:D；ads.read+cost.read+field.cost_read及完整报告范围。仅报告级/日广告活动费用数据，不含点击、展示、广告订单、广告销售、搜索词或ASIN归因。
- E POST A/reports ImportInput profileId:U!、reportReference:S!、origin:Enum(MOCK/MANUAL_UNVERIFIED)!、fromDate/throughDate:Day!、currency:S!、rows:[{businessDate:Day!,campaignReference:S!,spendAmount:D!}]!；最多31个闭区间日期、200行、非负原币，行日期在窗口内、同campaign/date不重复、Profile与站点币种及origin一致。ads.import及源范围，现本地JSON费用记录非官方报告下载或CSV上传；X受控原件上传/合法Ads报告API、数据同步及来源认证，复用DATA-S/T/I，保留原始报告身份、SHA及获取时间。相同reportReference不同内容冲突，重放不重复创建；报告区间不同也不能规避活动/日期重复。
- E POST A/reports/{reportId}/review Review decision:Enum(APPROVE/REJECT)!、note:S!（10..500可打印字符），finance.review+ads.read+cost.read+field.cost_read+evidence.read候选且现Owner独立importer；STAGED→REVIEWED_UNVERIFIED或REJECTED，已审不可覆盖，批准时重验同Profile/day/campaign重叠费用；不入账、不验证API。E GET A/reviewed-costs，Daily profileId/profileReference/businessDate/campaignReference/spendAmount/currency/evidenceOrigin/reportReference/adsApiVerified/profitPosted，最多500行，不能用有限返回求全期。权限ads.read+cost.read+field.cost_read。错误400输入非法、409重复/重叠/状态冲突，实际HTTP逐方法待运行验。
- 费用衔接：广告报告花费是运营观察，不等于广告账单实际收费。由COST-E归集真实费用源与结算行、查重复与来源；COST-A获批规则分摊；PROF-D/E统一利润及报表，不另造独立实际利润。当前未核验广告费用仍UNKNOWN/候选，不用0替代、不把报告花费和账单扣费都扣入利润。验收：空报告/未知与明确零、31日/200行边界、负金额、站点币种、重复行/批次/重叠复核、自己批准拒绝、撤权、有限页非全集、审后仍adsApiVerified=false/profitPosted=false。

**ADS-A 广告分析 /ads/analysis · FR-ADS-02 · PD27-ADS-A**

E reviewed-costs与报告Detail提供有限本地花费观察，非真实广告绩效接口。X完整服务端聚合按店铺/站点/Profile/日期/广告活动/原币，按授权可选SKU/ASIN（须可证实映射）及广告类型；选期间对照、同归因窗口、趋势、活动明细及费用来源回钻。候选维度 marketplaceId/profileId/campaignReference、businessDate、adType、skuId/asin?、attributionWindow、currency、origin、sourceUpdatedAt、coverageState；指标 spend:D?、impressions/clicks/adOrders:I?、attributedSales:D?、CTR/CPC/CVR/ACOS/ROAS:D?、TACOS:D?（须同scope全店净/总销售口径获批，不能混口径），各分子分母/单位与时间轴明确。候选CTR=clicks/impressions、CPC=spend/clicks、CVR=归因订单/clicks、ACOS=spend/attributedSales、ROAS=attributedSales/spend；比例显示百分数/倍数区分，分母0、未知、跨币、归因不兼容均不计算。现无对应展示/点击/归因销售证据，不填0、不绘制伪趋势，不将广告销售再加到总销售。X合法Ads API报告字段、归因口径、时间区间/报告版本及产品映射待核；N广告投放、竞价、预算及暂停写操作，首发不开放真实写入。ads.read+cost.read+field.cost_read，涉及销量/资金/利润再order.read、field.funds_read、profit.read及field.profit_read等按真实数据来源审批；非授权指标不拉取。分析导出复用PROF-E及report.export/download和底层授权，不导出秘密或未授权活动。验收：同scope同币完整分子分母、零除与未知、跨店不聚合未授权活动、部分数据不显示增长率、归因销售非独立收入、报告与真实扣费差异、Ads OFF时独立空态、导航回钻匹配原报告/费用。

### 3. 交接

累计48/71既有候选页（含P2明确排除），6唯一PD27组；现Controller/Service DTO、主要请求、边界及API-003静态核对。三站点预置不等于全站点支持；真实Seller与Ads授权独立，Ads现仅本地费用报告、无实际投放或完整绩效；完整店铺/站点生命周期、全量分页、真实Ads连接与分析/归因需扩展。补核SQL可空/校验、Orders/Finances专项审核DTO、真实外部API契约及授权、目标RBAC执行、运行和浏览器测试；所有PD27未运行。剩23页为经营总览2、运营5、数据6、系统7、实例3；下一轮经营总览/运营/数据，再系统/实例，补专项缺口及维护者签收后原型。真实OAuth/出站/写入OFF，R0 BLOCKED、R1 NOT_RUN、realizedNetProfit=null、#104 NO-GO。


## PRODUCT-DESIGN-01 · 第二十八轮经营、运营及数据详细合同（PROPOSED）

基线 [770f8cbc8d2f](https://github.com/kunlong-luo/merchivra/commit/770f8cbc8d2fb40c622b8b8fa6c7dfe3c0dd0f33)，[CI #47260370519](https://github.com/kunlong-luo/merchivra/actions/runs/47260370519) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。沿用四字菜单、页面ID、L/W/D及类型约定，E为静态现有、X扩展、N新候选，API相对/api/v1，mp为内部站点UUID。实际读取BusinessOverviewController/Service、OperationsController/AutomationService、SyncTaskMonitorService、ReplenishmentService/PurchaseDraftService、OrdersSyncService、CatalogSyncService、FinancesSyncService；其他入口引用[API-003](../architecture/api-endpoint-inventory.md)，专项DTO/SQL及运行待核。候选权限不是当前执行证明，沿用实际Owner等门禁。

### 1. 经营总览（2页）

**DASH 经营看板 /dashboard · FR-DASH-01/02 · PD28-DASH**

E GET /business-overview：Overview capturedAt:S、sourceSnapshotFrozen/financialSourceComplete/bankVerified/ledgerPosted/crossCurrencyTotalsAvailable/mixedCurrencies:B、marketplaces[]；Marketplace id/marketplaceId/region/currency:S、listings/orders/inventory/latestReport?。Listings(total/unmapped/conflicts/unknownSourceTime:I)、Orders(total/itemsNotObserved/financeNotObserved/unknownRefund/unknownSourceTime:I)、Inventory(skus/observed/partial/unknown/stale/unknownFulfillable/observedZeroFulfillable/unknownSourceTime:I)均含Sources(mock/unverified/live:I)；Report id/state/after/before/currency:S、totalOrders/processedOrders/eligibleOrders/blockedOrders:I、contribution:S?、cohortFrozen/globalSourceSnapshot/financialSourceComplete/bankVerified/ledgerPosted:B。现RR聚合有站点上限保护，不是所选期间销售额。页面授权店铺/站点、时段/原币/更新时间→指标→趋势→风险待办；X销售/退款、日周月对照、跨店聚合及覆盖，禁止把有限列表求和。实际利润UNKNOWN；详情回钻CAT-L/ORD/库存/利润/OPS-E/DATA-T，保留scope及口径；刷新只读。E GET /business-overview/export.csv；dashboard.read+源域read/field、导出另report.export/download。验收0/未知/部分/过期、101站点不静默截断、混币不汇总、无权不泄漏、贡献不等于利润、同scope回钻。

**DASH-T 我的待办 /dashboard/tasks · FR-DASH-02 · PD28-DASH-T**

E GET /operations/findings/page?filter=ACTIVE&limit=50&cursor=…；Finding id/marketplaceId/ruleCode/sourceKey/title/severity/state/dataOrigin/lastSeenAt:S、assignedTo/snoozedUntil:S?。X我的/未认领、域/严重性/到期筛选、到期+ID稳定分页、各域统一sourceType/sourceId及dueAt:T?投影。详情原因、原单、证据、负责人；查看及认领/释放/暂缓跳OPS-E，审批跳OPS-A，不直接关账。operations.read+源域权限。验收跨域同ID不混淆、撤权、游标范围、重复通知不重复待办、到期不自动批准、空与错误分开。

### 2. 运营管理（5页）

**OPS-R 智能补货 /operations/replenishment · FR-AUTO-01 · PD28-OPS-R**

E R=/replenishment/marketplaces/{mp}，GET R/policies、/suggestions；Policy marketplaceId/sellerSku:S、reorderPoint/targetStock/leadTimeDays:I、updatedAt:S；Advice policy、observationId/observationQuality/observedAt:S?、fulfillable/reserved:I?、state:S、suggestedQuantity:I?。列SKU/可售/保留/观察时间/阈值/目标/交期/建议量/覆盖；站点/SKU/状态筛选与全量分页X。E POST/DELETE R/policies（请求参数见API-003），阈值非负、目标不低于阈值、交期合法；版本并发X。现OBSERVED且非负、48小时内且不超未来5分钟，NO_OBSERVATION/STALE_OBSERVATION/INCOMPLETE_OBSERVATION不给量，≤point REORDER=target-fulfillable，否则HEALTHY；reserved不再次扣减。GET /demand-signals、/supplier-quotes、/priorities分别7/28日覆盖、原币报价/MOQ/箱规、示意优先级，不是预测；详情输入快照、在途/未交另列。E POST R/purchase-drafts Request requestKey:U!、sellerSku:S!、supplierId:U!、currency/unitCost/expectedPolicyUpdatedAt:S!、expectedObservationId:U!、expectedQuantity:I!、expectedSupplierRuleUpdatedAt:S?、expectedOrderQuantity:I?；重验政策/观察/报价版本，同观测防重；GET历史最多100。仅本地DRAFT，不自动审批或外发，跨来源承诺防重X。operations.read/configure+inventory.read/order.read/purchase.read，报价cost.read+field.cost_read，创建另purchase.create。验收未知不填0、阈值/时效、MOCK/LIVE、MOQ、重放/冲突/跨站、原币及非实收。

**OPS-E 异常处理 /operations/exceptions · FR-AUTO-02 · PD28-OPS-E**

E GET /operations/findings/page（filter=ACTIVE,limit=50,cursor?）、/operations/summary(open/acknowledged/done/cleared/snoozed:I)；列复用DASH-T，X源/严重性/负责人/站点/时间筛选及跨域投影。详情原单/规则/负责人/暂缓/审计；GET /operations/findings/{id}/attention-audit：action/actorId/createdAt:S、oldAssignee/newAssignee/oldSnoozedUntil/newSnoozedUntil/note:S?。POST /operations/findings/{id}/claim、/release、/snooze(minutes:I! 15..1440,note:S! 10..300)、/unsnooze、/state(state:S!)；Attention id/state/assignedTo?/snoozedUntil?，实际状态转换按Service，CLEARED不是任意手动关闭。POST /operations/scan全租户扫描，不允许部分授权扫描后清除不可见finding；X按scope扫描。FBA /exception-insights/marketplaces/{mp}及/history与财务异常队列保留各自规则。operations.read/resolve/configure+源范围、审计audit.read。验收非负责人、终态/暂缓到期、扫描并发、撤权、FBA专项能力、关闭不解除财务阻断。

**OPS-C 运营规则 /operations/rules · FR-AUTO-01 · PD28-OPS-C**

E GET /operations/marketplaces/{mp}/rules：RuleSetting ruleCode:S、enabled:B、lowStockThreshold:I?、version:I、updatedAt:S?；8码 UNMAPPED_LISTING、INVENTORY_UNKNOWN、LOW_STOCK、REFUND_REVIEW、FBA_INBOUND_REVIEW、ADS_REPORT_REVIEW、FBA_PO_EVIDENCE_CHANGED、FBA_PO_EXCEPTION_OVERDUE。列规则/站点/启用/阈值/版本，X最近运行/生效期/筛选。E POST同路径/{ruleCode} SaveRule enabled:B!、lowStockThreshold:I?、expectedVersion:I! >=0；低库存专用阈值按服务约束。GET /rules/audit 含旧新enabled/threshold/version、actorId/createdAt；FBA优先级另 /exception-insights/marketplaces/{mp}/priority-rules及/audit，专项Change待核。表单展示新旧值及scope、X只读影响预览，保存回读版本；停用不抹原事实或改财务政策。operations.read/configure+源域、audit.read。验收旧版本/规则码/阈值、跨站、FBA授权、审计一次。

**OPS-A 审批中心 /operations/approvals · FR-SYS-06 · PD28-OPS-A**

N统一只读审批投影；E采购/库存/费用/退款/财务证据原域审核见API-003和前轮合同，不造万能approve。候选列approvalType/sourceId、scope、makerId、requestedAt:T、state、version、dueAt:T?、reviewerId?；类型/状态/我的待审/时间筛选。详情版本、提交人、影响范围、证据；批准/拒绝深链原域精确端点及原DTO理由/审计，未核输入不启用按钮。源read及purchase.approve/inventory.approve/cost.review/finance.review/evidence.approve按原域AND，实例管理员无默认权限。验收maker≠checker、旧版本、重放、撤权、跨店、投影关闭不确认利润。

**OPS-N 消息通知 /operations/notifications · FR-AUTO-03 · PD28-OPS-N**

N接收者投影及订阅，现finding仅来源锚点。候选列notificationId:U、sourceType/sourceId、severity、title、createdAt:T、readAt:T?、scope；未读/类别/时间筛选，创建时间+ID分页。详情脱敏摘要/有权原单；标已读/全部已读仅本人，订阅表单类别/渠道/启用/免打扰时区，默认应用内而非外部发送；按接收者及源版本去重。operations.read+源scope，本人偏好写资格待IAM评审。验收跨人篡改、撤权不发且不展示敏感历史、重发、计数、多语言/时区，已读不改原单，通知失败不影响原交易。

### 3. 数据管理（6页）

**DATA-S 同步计划 /data/schedules · FR-SYNC-01 · PD28-DATA-S**

E GET /orders-sync/{mp}、/catalog-sync/{mp}/{stream}（LISTINGS/FBA）、/finances-sync/{mp}及各POST /start、/step；单次启动/单页推进不等于30分钟业务调度。候选列店铺/站点/stream/模式/frequencyMinutes:I/enabled:B/lastSuccessfulAt/nextScheduledAt:T?/授权与覆盖；范围/stream/模式/启停筛选。N持久计划表单授权scope、stream、interval默认30分钟候选、时区（存UTC）、启停/版本/后台委托及授权版本；手动启动复用原域，退避不等于计划。自动不依赖浏览器，单scope防重叠、重启恢复、429退避优先、停用阻止新run、撤权不改归新授权。data.read/sync+order.sync/catalog.import/inventory.read/finance.import实际域资格；真实OFF。验收周期与分页/重试区分、重启/并发/时钟/撤权、MOCK/LIVE隔离。

**DATA-T 同步任务 /data/tasks · FR-SYNC-02/03 · PD28-DATA-T**

E GET /operations/sync-tasks?kind=ALL&state=ALL&limit=50：Snapshot summary/tasks/limit/hasMore；Task jobId/marketplaceId:U、kind/origin/state:S、committedPages/retryCount:I、nextAttemptAt/updatedAt/lastFailureCode:S?、leaseExpired:B；Summary total/ready/running/retrying/paused/succeeded/dueNow/expiredRunningLeases:I。X全量cursor、店铺/站点/时间/来源筛选；hasMore不等于可遍历。详情各stream status：Orders jobId/state/committedPages/leaseEpoch/windowAfter/windowBefore/lastSafeWatermark/nextAttemptAt/lastFailureCode；Catalog jobId/stream/state/committedPages/generation/leaseEpoch/nextRetryAt/lastFailureCode/lastFinishedAt；Finances jobId/state/committedPages/generation/nextRetryAt/lastFailureCode。X安全attempt/pageCommit/授权版本时间线，不输出token/PII。E start/step；X独立retry/cancel，未有合同不提供可执行按钮；取消只阻后续页不回滚，失败不推进水位，旧epoch拒绝。data.read/retry/cancel+源域资格。验收旧worker/撤权/429/跨站、最后页推进安全水位、部分提交、hasMore、财务同步不确认利润。

**DATA-B 历史回补 /data/backfill · FR-ORD-05 · PD28-DATA-B**

E OrdersSync status展示window及lastSafeWatermark，start不接受任意历史区间。X独立历史job、覆盖区间和缺口，列店铺/站点、requestedAfter/Before:T、availableFrom:T?、页数/状态/覆盖；范围/窗口/状态筛选。N创建表单授权scope、起止时间、ORDERS、版本与幂等键；合法最早日期待平台授权核定，不承诺全部历史；拒逆序/未来/超保留期，暂停/恢复/重试原job。详情已覆盖与缺口回钻ORD/DATA-T；独立历史水位，重叠来源身份去重，不回退增量水位。data.read/sync/retry+order.sync。验收重叠、保留期、过期token、部分/失败、撤权、并行增量、无记录不等于完整历史。

**DATA-I 数据导入 /data/imports · FR-SYNC-04 · PD28-DATA-I**

N通用批次投影；E银行 GET /finance/marketplaces/{mp}/bank-payout-imports、POST同路径/{statementRef}（text/plain CSV byte[]）、GET /{batchId}/entries；Ads POST /ads/marketplaces/{mp}/reports为JSON费用；结算报告为内部受控worker及领域读取，不存在通用公开原件上传；商品/成本按CAT-I/COST-E。候选列batchId:U、domain/source/templateVersion、origin、fileSha256、rowCount/errorCount:I、scanState/validationState/state、createdAt:T、actorId；域/来源/日期/状态筛选。表单选择授权域/站点/模板、类型和大小（原域优先）、来源引用，预览脱敏错行；扫描/校验→暂存→确认→原域提交，版本/幂等键/哈希防重，错误下载重验scope/field/download；AV不合格、超限、跨范围、公式注入或部分失败按领域关闭，暂存不等于入账、哈希不认证外部来源。data.read/import+源域写/field/evidence及下载资格。验收重复/冲突/恶意文件/越权、原币未知、批次原子边界、真实材料不进合成库。

**DATA-L 接口日志 /data/logs · FR-SYNC-05 · PD28-DATA-L**

E /operations/sync-tasks仅脱敏lastFailureCode/重试时间计数，非完整请求日志。N候选requestId、taskId?、scope、stream、operation、startedAt:T、durationMs:I、httpStatusClass、failureCode、retryAt:T?、correlationId；域/时间/结果/任务筛选，稳定分页。详情仅许可元数据和任务深链，重试跳DATA-T不重播请求，导出复用PROF-E及data.read+源域/report.export/download，留存待审。禁止存取Authorization/token/签名URL、客户地址、原始报文及财务秘密；服务端脱敏审计。验收400/401/403/429/5xx分类、跨租户、脱敏、日志缺失非成功、留存及导出。

**DEMO 演示数据 /demo · FR-MOCK-01 · PD28-DEMO**

E GET /demo/accounts、/orders、/listings、/inventory/fba、/overview、/core-status、/sync-runs、/sync-runs/{id}；POST /demo/sync-runs（Idempotency-Key，专项Request待核）；/demo/sandbox/{mp}下POST /replay、/pages/advance及GET /pages、/runs。显著MOCK、合成账户/站点/样本与同步时间，场景筛选，详情虚构订单/库存/失败及重放，不称官方Sandbox。现全局Demo/LOCAL-不足证明数据库隔离；X独立合成环境、显式Demo资格、actor审计、生产拒绝；公共Pages与认证入口隔离。data.read/sync仅合成资格及实际Owner/Guard，真实租户授权不自动获得全局Demo权限；禁止持久业务库seed/replay，不自动删除污染。验收OFF、跨租户/非LOCAL、重复键、分页失败、真实/合成分离、独立空态，演示利润非实际利润。

### 4. 交接

累计61/71既有候选页（含P2明确排除），13唯一PD28组；主要字段、筛选、操作、状态、表单、权限与API锚点深化。统一待办/审批/通知、持久调度、回补、通用导入与安全日志属于候选扩展。专项DTO/SQL、全量分页、目标RBAC、运行及浏览器待核，PD28未运行。下一轮先核精确CI，再系统7/实例3；之后补专项缺口、去重及维护者签收，不提前原型或重构。真实OAuth/出站/写入OFF、R0 BLOCKED、R1 NOT_RUN、realizedNetProfit=null、#104 NO-GO。


## PRODUCT-DESIGN-01 · 第二十九轮系统与实例详细合同（PROPOSED）

基线 [ff079d414daf](https://github.com/kunlong-luo/merchivra/commit/ff079d414dafbedc966d9d50b53f5b36b48ae5fc)，[CI #47261835059](https://github.com/kunlong-luo/merchivra/actions/runs/47261835059) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。沿用四字菜单、页面ID、L/W/D及类型约定，E为现有静态入口、X扩展、N待建候选，API相对/api/v1。实际读取LocalTeamController/Service/ActivationController、AuthController、TenantAccessService、PersonalSecurityController、LocalPasswordService/Policy、LotProofBinaryController/Service、LotProofGovernanceController/Service、LotDispositionProofService；引用[IAM-001](../architecture/tenant-bootstrap.md)、[SEC-002](../security/tenant-enforcement.md)、[API-003](../architecture/api-endpoint-inventory.md)。90码不新增；真实鉴权与候选授权分列。以下未实施的合同不得出现在可操作生产按钮。

### 1. 系统设置（7页）

**SYS-M 成员管理 /settings/members · FR-SYS-01 · PD29-SYS-M**

E GET /team/members：Member userId:U、loginName/status/role:S、reviewer:B、sellerAccountId:U?；GET /team/invitations：Invitation id:U、loginName/status/expiresAt/role:S、sellerAccountId:U?；现merchivra.team.enabled且Owner，no-store，非通用RBAC。列账号/角色/站点范围/成员或邀请状态/到期；候选账号/角色/店铺/状态筛选、全量分页及成员/邀请两个tab。详情成员关系、有效grant、审计（X）；不混淆全局用户和租户membership。
E POST /team/invitations InviteRequest loginName:S!（3..64字符 A-Za-z0-9._-）、role:S、sellerAccountId:U?；现仅OWNER（无店铺ID）、OPERATOR_READ（单店必填），未传role默认OWNER是现行风险而非目标默认。Issued invitationId:U、loginName/token/expiresAt:S，24h有效、token一次性回显，列表不返回token；候选表单显式选最小角色及可委派scope，禁止URL日志与持久浏览器缓存；到期时间现不可编辑。E POST /auth/invitations/accept Activation token/password:S!（token格式43安全字符），现新建用户/凭据，已有login拒绝；X已有账号须本人认证并匹配邀请身份、重验发起者资格、不得覆盖原密码。E POST /team/invitations/{id}/revoke、/team/members/{id}/revoke 204；现事务锁及最后Owner约束，自撤权拒绝；候选停用/恢复、Owner移交、成员版本及多店scope，未实现不开放。候选member.read/invite/update/revoke，授角另role.grant/revoke及可委派范围，不能借成员邀请升级权限。验收重复邀请/过期/撤销/重放、已有账号不覆盖、最后Owner、两租户共享用户仅撤本租户membership、跨店与自提权、token不回显、变更后旧会话/任务拒绝。

**SYS-R 角色管理 /settings/roles · FR-SYS-04 · PD29-SYS-R**

N自定义角色及模板工作台，E POST /team/members/{id}/reviewer ReviewerChange enabled:B（204），现Owner管理SECURITY_REVIEWER，禁止自授、目标Active Owner，不是通用角色API；独立审核角色证据与FBA专项能力保留。候选列表roleId:U、name、templateCode?、type、permissionCount/memberCount:I、version、state、updatedAt:T；类型/名称/状态筛选，服务端分页。详情授权动作树、字段用途、可委派集合、引用成员/变更历史；预置10模板按IAM §20 B/E/—为建议非已授权，实例模板独立。候选POST /roles创建草稿、PATCH /roles/{id}版本更新（IAM已有候选锚点）；表单唯一名称、描述、90码中可委派集合、expectedVersion、原因；模板创建不自动发grant，未知码/实例码/超委派拒绝；差异预览列受影响成员/失效任务，提交原子版本与审计；引用角色禁硬删，停用须保护最后Owner并撤旧grant。role.read/create/update/grant/revoke各自独立，授权跳SYS-S，独立审核不因多角色合并消失。验收预置不自动授权、角色A写+B范围不能拼接、自提权、旧版本冲突、未知码、最后Owner及跨租户角色、撤权后异步任务重验。

**SYS-S 授权范围 /settings/scopes · FR-SYS-05 · PD29-SYS-S**

E GET /auth/me Viewer userId/activeTenantId:S、availableTenantIds:S[]、isOwner:B；POST /auth/active-tenant TenantSelection tenantId:U!，返回activeTenantId:S；服务端重验当前凭据与可读租户。该Viewer及LocalTeam单店scope不是完整动作范围。N grant投影及差异确认：候选grantId/memberId/roleId:U、tenantId:U、resourceType、resourceIds[]、fieldGroups[]、purpose、delegable:B、version、validFrom/Until:T?、state；按成员/角色/资源类型/店铺/仓库/状态筛选分页；详情展示每一绑定的动作∩范围∩字段/用途及来源。表单先选成员、角色，再在合法授权树选择店铺→站点、共享主数据、仓库/批次、资金/费用/证据用途；不可把空集合解释为全范围，默认固定当前资源，未来新增资源自动纳入待批准。敏感field.cost_read/funds_read/profit_read/pii_read分别授权，PII最小用途，无原始密钥权限；预览实际影响/到期/撤销理由，提交版本CAS与审计。授予/撤销N精确method待签；role.read/grant/revoke+member.read和当前可委派资格，撤权紧急通道不得依赖被撤旧grant；后端按单动作同grant校验，多动作分别匹配并检查同租户关联。实例身份不进入租户树。验收A角色写S1+B只读S2仍拒S2写、共享成本不继承店铺权、空scope/跨租户/未授字段、游标和下载、缓存清除、切换旧标签页/作业不重新归属、最后Owner及独审。

**SYS-P 个人安全 /settings/security · FR-SYS-02 · PD29-SYS-P**

E GET /auth/me、/auth/csrf（协议），POST /auth/password PasswordChange currentPassword/newPassword:S!，确认密码只在客户端比对不发送；无target user/tenant参数。登录/退出由SecurityConfig处理，POST /auth/logout 204。当前LocalPasswordPolicy≥16 Unicode code points且≤72 UTF-8 bytes；旧密码非空及长度限制、当前口令验证、禁止新旧相同、版本CAS；成功同事务写local_password_audit（SELF_CHANGE/LOCAL_RECOVERY），credential_version递增；当前会话失效，旧版本不能再授权，即使Redis失效请求异常也不宣称分布式原子性。表单密码隐藏/可见切换、允许粘贴密码管理器、不记录/回显；成功清除敏感表单并回登录，失败区分401、403、400、409及5xx的实际合同，拒绝不泄漏身份；X本人的会话列表、最近登录、单会话撤销/全部退出与安全历史读投影，未核API不启用。现CLI本地恢复为部署兜底，不设计浏览器任意管理员重置或邮件找回；真实秘密不提交。本人认证，不要求租户管理员权也不能改他人。验收错误旧密码、长度/UTF-8边界、重复新密码、并发版本、CSRF、旧会话及多租户身份、审计不含口令、网络失败不伪装成功；SEC-PASSWORD-01原未签收状态不变。

**SYS-C 参数配置 /settings/config · FR-SYS-08 · PD29-SYS-C**

N通用参数与字典：IAM候选GET /settings/dictionaries、/parameters；未核统一写API。列表key:S、domain、displayName、valueType、safeValue?、version、enabled、updatedAt:T；域/名称/状态筛选。详情类型/单位/允许值、默认/覆盖来源、引用资源、变更差异/影响、历史；字典候选code/label(zh-CN/en)/sortOrder/enabled，参数候选key/value/expectedVersion/reason；禁止自由SQL、任意环境变量、秘密/凭据读取或写入，类型校验、唯一key、引用不可硬删、并发冲突、权限与域scope检查。现运营规则/库存政策等按OPS-C/OPS-R原端点，配置页只导航或复用原合同，不复制第二套值；库存计价/FX/分摊/关账决策必须DEC/G1正式流程，不能以settings.configure激活。settings.read/configure+源域资格；验收未授权参数、敏感值遮罩不透传、非法值、引用、旧版本、审批门禁与审计，语言/币种偏好不改业务原币。

**SYS-A 操作审计 /settings/audit · FR-SYS-07 · PD29-SYS-A**

E领域审计如 /operations/findings/{id}/attention-audit、/operations/marketplaces/{mp}/rules/audit、/purchasing/lot-proof-governance/{proofId}/history/page（各域合同）；LocalTeamService实际写local_team_audit，LocalPasswordService写local_password_audit，不存在由其Controller直接暴露的统一审计读端点。N统一只读投影：eventId、actorId?、action、resourceType/id、scope、outcome、occurredAt:T、requestId?、redactedDiff?、sourceRef；按日期/域/动作/结果/许可actor筛选，以时间+稳定ID分页；详情保留原事件标识、结果及脱敏前后差异/相关记录，禁止修改、删除或补造未捕获记录；导出复用PROF-E、审计访问也记录。audit.read+源域/field及report.export/download；实例运维审计与租户业务审计分开，登录名及PII最小用途，禁止token/密码hash/原件/未授权资源存在性泄漏。验收审计缺失/重复提示、范围变化游标失效、同ID跨域区分、隐私/秘密、不可变、导出重验、旧来源不冒称完整。

**SYS-E 证据管理 /settings/evidence · FR-SYS-08/06 · PD29-SYS-E**

E P=/purchasing/lot-disposition-proofs，GET P/warehouses/{warehouseId}；POST P Submit requestKey/dispositionId:U!、proofKind/evidenceReference/documentSha256/explanation:S（必填/可空按原Service）；POST P/{id}/decision Decision decision/reason:S，Proof含id/dispositionId/proofKind/evidenceReference/documentSha256/explanation/submittedBy/status/reviewedBy/reviewReason，现独立提交者/执行者复核。E F=/purchasing/lot-proof-files，GET F/{proofId} FileInfo id/proofId/mediaType:S、sizeBytes:I、sha256/uploadedBy:S；POST同路径 multipart file+requestKey:U!，仅PDF/PNG/JPEG合法内容、≤2MiB（实际服务至少4字节）、扫描、PENDING_REVIEW、摘要一致、不可覆盖；GET F/{proofId}/download重验长度/摘要及扫描并审计，元数据读不授下载。E G=/purchasing/lot-proof-governance，GET G/{proofId} Governance proofId/fileId、legalHold、holdSetBy/holdReleaseRequestedBy、retentionUntil/retentionProposedUntil/retentionProposedBy、disposalState/disposalRequestedBy/disposalReviewedBy；GET G/{proofId}/history/page?limit=50&cursor=…（HistoryEvent id/action/actorUserId/reason/retentionCandidate/recordedAt）；GET G/capacity、/capacity-alert、POST G/capacity-threshold（专项Change待核）。POST G/{proofId}/commands Command action/reason:S!、retentionUntil:S?（仅PROPOSE_RETENTION），理由trim后10..500可打印字符，ISO-8601严格晚于当前时间+1天且不超过100年（PD31-E）。动作PLACE_HOLD、REQUEST_HOLD_RELEASE、APPROVE_HOLD_RELEASE、PROPOSE_RETENTION、APPROVE_RETENTION、REQUEST_DISPOSAL、REVIEW_DISPOSAL；分别独立资格，释放审核不同requester，保留审核不同proposer/uploader，处置审核不同requester/uploader，hold或未到期阻处置，不缩短既有保留期；没有删除操作。
X跨域证据目录：列证据ID/来源/用途/版本/摘要/大小/隔离与复核/保留状态，域/仓/用途/状态筛选分页；详情只读元数据、授权关联、治理时间线、真实性缺口；上传/查看/下载/审核/hold/保留/处置各自明确状态及表单，不把本地摘要匹配或内部审核当外部认证。evidence.read/upload/download/manage/review/approve分别匹配完整原资源/用途/field，audit.read额外；容量全租户范围，配置另settings.configure。验收伪文件/超限/扫描失败、重复key/摘要冲突、跨仓/租户、无下载权、独立审批、留存未到期、审计、无删除、真实原件不得进合成库。

### 2. 实例管理（3页）

**INST-T 租户管理 /instance/tenants · FR-SYS-01/03 · PD29-INST-T**

N实例独立壳与生命周期，当前AuthController只返回本人可读租户，不是实例目录；现首次本地bootstrap按local_credential是否存在判定（非整库空白证明，见PD32-T），非多租户管理接口。候选目录 tenantId:U、displayName、lifecycleState、createdAt:T、version、firstOwnerSetupState（最小元数据），名称/状态/创建时间筛选与分页；详情生命周期及运维审计，绝无订单/成本/银行数据。现90码缺instance.tenant_read，列表/详情默认拒绝，不能用instance.health或tenant_create替代；待维护者决定后才增加权限/读API。IAM候选POST /instance/tenants、/{id}/suspend、/{id}/restore；创建表单名称/首Owner受控邀请、版本/幂等及理由，不自动授实例管理员Owner，不复用明文初始秘密。暂停阻止切换与新任务，旧会话/作业提交拒绝，保留原始事实；恢复先安全复核，不自动启用OAuth/出站；禁止硬删除/强制转移。instance.tenant_create/suspend/restore仅实例资格，实例操作者与首Owner独立。验收重复创建/首Owner失败恢复、暂停竞态、恢复不解真实门禁、实例无业务权限、租户Owner无实例权、审计、目录缺权默认拒绝。

**INST-H 系统健康 /instance/health · FR-SYS-03 · PD29-INST-H**

E私有Actuator health/info及现部署健康检查仅为运维探测，不是实例管理员数据API；不公开Actuator、不代理任意诊断。N最小健康投影候选 serviceId、component、state、checkedAt:T、version?、durationMs?、reasonCode?；状态UP/DOWN/DEGRADED/UNKNOWN为候选；面板按Next/Spring/PG/Redis（按实际启用）及必要磁盘/备份验证信号，明确采样时间与覆盖；详情脱敏错误类别/操作指引，不含连接串、数据库名清单、堆栈、租户经营数据、原始日志或秘密。刷新只读，有权限的诊断走受控运维工具，不提供网页执行命令/重启/修改配置。instance.health，不授租户目录/备份/业务权限。验收DB断连、可选Redis未启用与故障区分、过期/未采集不显示UP、私有端点外网拒绝、最小字段及租户管理员无权。

**INST-B 备份恢复 /instance/backups · FR-SYS-03 · PD29-INST-B**

N受控运维/CLI与只读备份元数据投影，不预设普通浏览器备份下载或在线覆盖API。候选 backupId、scopeType、createdAt:T、schemaVersion、sizeBytes?、checksum?、encryptionState、verificationState、restoreDrillState、retentionUntil:T?；按日期/状态/范围筛选。详情仅受权清单、校验、加密/隔离密钥管理状态、最近隔离恢复结果与审计，不暴露文件路径/密钥/客户资料。创建申请明确整库高信任范围、目标受控存储、保留/加密策略与理由；恢复申请明确备份ID、隔离目标、版本兼容、完整性验证、独立批准、恢复前备份及回退方案，先隔离演练并核对租户隔离/数据守恒/登录，生产恢复另行维护者与G2/G3批准。禁止向真实持久库自动回放合成备份；RPO/RTO待签及实测，不承诺数字。instance.backup/restore分离，独立批准主体机制待设计，普通业务角色无此权，无原件下载。验收损坏/错误版本/错误目标、加密/密钥失败、无独立批准、租户间恢复泄漏、失败回退与审计、演练不等于生产许可。

### 3. 第一遍详细规格覆盖及交接

累计71/71既有候选页（含P2明确排除），10唯一PD29组。只表示每页具有详细候选合同，不是逐字段/逐按钮运行验证或维护者签收。下一轮核本提交精确CI后做全量一致性复核：以唯一71页字典和74 FR/90权限/477 API/物理数据设计为输入，验证ID/路由/名称/FR归属/权限词法及条件分支、现DTO与候选字段/状态/请求区别、源资源与审核资格、SQL可空/关联、错误码/分页/导出/语言/深链；建立可定位的缺口与验收矩阵，不自动新增权限或虚构实现。完成文档去重、冲突及签收后才进入原型；运行/浏览器及真实G1/G2/G3另行。实例目录读取权限、已有账号加入、多店grant/自定义角色、统一审计/证据/参数、会话读及实例运维投影是候选缺口。所有PD29未运行。R0 BLOCKED、R1 NOT_RUN、真实OAuth/出站/写入OFF、realizedNetProfit=null、#104 NO-GO。


## 第三十轮 · 页面一致性复核

基线 [bdf1ae924458](https://github.com/kunlong-luo/merchivra/commit/bdf1ae924458e0d474a6adffaceeb57e6f038e00)；[CI #47262534951](https://github.com/kunlong-luo/merchivra/actions/runs/47262534951) SUCCESS。唯一71页字典与71个详细规格ID/名称/路径/FR一致；72个直接FR、2横切，15组四字名称、叶子唯一；FIN-L P2隐藏。运营规则POST实际为 /operations/marketplaces/{mp}/rules/{ruleCode}，已修正字典，并消除实例/采购付款/审批权限简写歧义，不变更权限字典或业务代码。现统一FR→页面ID/PD→验收索引与15组详细缺口在[RTM](../requirements/traceability.md)；不在本文件复制。34个菜单表显式单method锚点静态匹配，不表示逐按钮/所有477 API运行验证。全部PD未逐组运行，维护者待签收。下一动作按现行计划补精确合同，真实门禁不变。


## 第三十一轮 · PD30-G01 系统设置逐动作精确合同（候选补充）

精确基线 [281183b54cad](https://github.com/kunlong-luo/merchivra/commit/281183b54cadc1273c886f79e4375beec7e79066)，[CI #47263625332](https://github.com/kunlong-luo/merchivra/actions/runs/47263625332) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）；上一首提交 #47263547032 CANCELLED。以下复用PD29-SYS各页，不增加菜单或平行权限体系。E=已核源码动作，N=候选未实现，X=扩展；接口均相对/api/v1。字段 S=字符串、U=UUID、B=布尔、I=整数、L=64位整数、T=ISO-8601时间，?可空，!必填；现行Jackson反序列化/HTTP状态未逐请求实测，不将Java primitive默认值冒称显式校验。候选写入须同源Session+CSRF、明确tenant context、当前权限/版本复验、原子审计；候选新增命令统一expectedVersion:L!（创建除外）、reason:S!（trim后10–500可打印字符）、requestKey:U!（重试相同内容同结果，不同内容409）；不声称现行所有动作均支持这些字段。候选列表limit默认50、1–100、cursor:S?绑定tenant/资源/筛选/权限版本，稳定时间+ID；409过期或范围变化后重新加载，401重登录、403无权、404不可见、400输入错误、5xx不误报成功。无新权限码/DDL批准。

### SYS-M 成员管理（PD31-M）

E GET /team/members 200 Member[]：userId:U、loginName:S、status:S（ACTIVE/REVOKED）、reviewer:B、role:S（OWNER/OPERATOR_READ）、sellerAccountId:U?；现无分页，SQL按login_name排序，角色为CASE投影，单店子查询LIMIT 1，并非完整grant列表。E GET /team/invitations 200 Invitation[]：id:U、loginName:S、status:S（PENDING/ACCEPTED/REVOKED）、expiresAt:T、role:S、sellerAccountId:U?；现按created_at DESC LIMIT 50，不能宣称全部邀请；过期PENDING由expiresAt派生显示EXPIRED，不是数据库新状态。两者no-store、现Owner gate并在Service再次requireOwner。

E POST /team/invitations 200 Issued{invitationId:U,loginName:S,token:S,expiresAt:T}；输入loginName:S!（ASCII字母数字._-，3–64字符）、role:S?（现null默认OWNER）、sellerAccountId:U?（OWNER必空、OPERATOR_READ必有同租户店铺）。24小时有效，32随机字节base64url生成43字符token，只签发时回显，库内SHA-256；不得缓存/记录/URL传播。无效角色/范围组合400、错误店铺404、已存在login或pending冲突409；旧过期pending可置REVOKED。E POST /team/invitations/{id}/revoke 204：无body，tenant锁+Owner，只有PENDING可撤销，否则409；审计INVITE_REVOKED。E POST /auth/invitations/accept 204：token:S!（43字符）、password:S!（见PD31-P），允许匿名但CSRF；按digest锁pending未过期邀请，再锁tenant/复验发起人Owner及店铺；已存在login409，不覆盖凭据；同事务创建app_user、local_credential、membership、role_binding，标ACCEPTED/consumed_at/accepted_user_id，审计INVITE_ACCEPTED。无效/过期token400，发起者失权403；现invitation与tenant锁顺序和invite清理路径不同，需隔离库并发测试，不直接断言死锁已发生。E POST /team/members/{id}/revoke 204：无body、target用户UUID，拒绝自撤销403，非active目标404，最后有效Owner保护409；membership转REVOKED、删除该租户SECURITY_REVIEWER绑定、审计OWNER_REVOKED，非删除全局用户或密码；其他角色行可能保留，不能以角色行存在判断有效权限。

X 目标邀请显式roleId:U!，grant草稿列表至少1、固定scope，默认无Owner、现有账号加入走已认证主体和绑定身份匹配，复用邀请而不新建密码；不得用公开login查重泄漏跨租户账号存在。N suspend/restore按API-001路径，expectedVersion/reason/requestKey，返回membership状态及version；SUSPENDED仅候选，恢复需重新验证grant、不得自动恢复曾撤角色。目标member.read/invite/update/revoke与role.grant/revoke可委派检查分别满足，邀请接受时再次校验；全局login、角色模板不代替权限。V2/3/15/16：membership PK(tenant_id,user_id)，role_binding复合FK、NULL全局绑定部分唯一，login全局唯一、pending login全局部分唯一，invite状态及accepted字段一致性CHECK；后续扩展须保留旧历史且评审全局pending约束。测试锚点LocalTeamServiceTest.badInvitationLoginFailsWithoutTouchingDb、inviteTokenAndPasswordAreStrictlyValidatedBeforeDatabase；补同账号跨租户、并发accept/revoke、最后Owner、超范围邀请及失效任务正反例（未运行）。

### SYS-R 角色管理（PD31-R）

E POST /team/members/{id}/reviewer 204：ReviewerChange{enabled:B}，Java primitive缺失与false的实际JSON行为待验；Owner+tenant锁，启用禁止自授403、target须active Owner否则404；insert ON CONFLICT DO NOTHING或delete SECURITY_REVIEWER，当前重复命令仍写审计，不冒称幂等审计；独审角色不等于通用角色编辑。
N GET /permissions 200 Permission[]{code:S,domain:S,action:S,description:S,fieldGroup:S?,delegable:B}仅返回已注册90码中有权查看部分；GET /roles 200 Page<Role>{id:U,name:S,type:S,permissionCodes:S[],version:L,state:S,memberCount:L}，计数按范围；POST /roles 201 输入name:S!（1–100 trim、租户唯一，候选）、description:S?（≤500）、permissionCodes:S[]!（去重、逐码验证可委派）、requestKey:U!，创建DRAFT不自动grant；PATCH /roles/{id} 200同字段+expectedVersion/reason/requestKey，先影响预览再提交，引用中的角色停用须检查最后Owner及撤权，不物理删。候选GET /roles/{id}详情、POST /roles/{id}/preview只读预览（明确role.read且对应变更资格）及停用动作具体路径待签；预置模板不可任意改系统门禁。DRAFT→ACTIVE→DISABLED为候选角色生命周期，不新增隐式激活；激活需要明确审批/role.update与相应委派资格。目标role.read/create/update与role.grant/revoke分离，同租户、无自提权、同版本提交、撤权同步旧任务/下载；未知码400、超委派403、同名/旧版本409。现role_binding只有五列，V2/3/16不足以表达自定义角色、动作/字段/版本；复用身份模型，候选role目录、权限关联及版本化grant，类型化FK另G2审批，不新建平行用户库。测试LocalTeamServiceTest.neverEnableReviewerInOwnAccountViaClientInput；补模板只读、重复审计/过期版本、禁用引用、越权和角色拼接。

### SYS-S 授权范围（PD31-S）

E GET /auth/me 200 Viewer{userId:S,activeTenantId:S,availableTenantIds:S[],isOwner:B}；POST /auth/active-tenant 200 {activeTenantId:S}，输入tenantId:U!，只允许当前readableTenants。TenantAccessService每次查询active user/membership/tenant；Owner currentTenant与readable currentReadTenant分别选择合法列表首项作为旧选择失效时回退。**关键风险候选修正：** 当前active read tenant可能仅OPERATOR_READ，Owner端点currentTenant可能回退到另一可写tenant；静态源码证明存在回退行为，不证明已发生错误写入。目标任何有副作用请求须绑定前端明确tenant context及授权版本，旧上下文不自动改归；失效409/403并清空敏感表单、重选，不依赖客户传tenantId授予权限。需先复现双租户读/写混合及两个标签页竞态。
N GET /team/members/{id}/grants 200 Page<Grant>；POST同路径201：GrantInput{roleId:U!,resources:ResourceScope[]!,fieldCodes:S[]!,purpose:S!,delegable:B!,validUntil:T?,expectedVersion:L!,requestKey:U!,reason:S!}；ResourceScope{type:S!,ids:U[]!}，固定已授权集合、禁止空ids作为全范围；按资源类型化校验shop/site/warehouse/shared SKU/cost/evidence归属，跨域关联校验，禁止无约束多态UUID。Grant{grantId:U,memberId:U,roleId:U,resources,fieldCodes,purpose,delegable,validFrom:T,validUntil:T?,version:L,state:S}；POST /team/grants/{id}/revoke 200返回新version/REVOKED，独立紧急撤权资格不依赖旧grant仍有效；候选ACTIVE/EXPIRED/REVOKED，过期自动禁止使用，不删除审计。role.read+member.read查看，role.grant/revoke且可委派范围完整；单动作不得拼接不同grant，多必要动作分别同grant校验。field.cost_read/funds_read/profit_read/pii_read独立且最小用途，敏感原密钥永不返回。底层复用role_binding与membership、seller_account复合FK，新增类型化scope/版本待G2，不把V126全局凭据版本当租户授权版本。测试TenantAccessServiceTest.onlyAllowsSwitchToAuthorizedTenant、revocationDoesNotTrustCachedSessionSelection、selectedTenantMustBeInCurrentAllowedList；补上述回退、跨标签页、失权worker提交、缓存/导出及同grant反例。

### SYS-P 个人安全（PD31-P）

E POST /auth/password 204 no-store：currentPassword:S!非空、Java length≤128；newPassword:S!至少16 Unicode code points、UTF-8≤72字节、非全空白/无NUL/拒绝畸形UTF-16，不trim/normalize；确认密码仅前端。LocalCredentialPrincipal与currentReadTenant必需，旧凭据版本复验；LocalPasswordService锁c/u，校验旧密码正确且新旧不同，CAS递增credential_version并写local_password_audit同事务，随后invalidate当前session。401身份失效、403无可读租户、400无效口令、409版本冲突、数据库异常500，Controller对上述错误空body/no-store；提交后session store异常不声称分布式原子性，旧version后续请求拒绝。E POST /auth/logout 204由SecurityConfig处理；GET /auth/csrf按协议，GET /auth/me仅当前身份。CLI恢复仅active Owner、目标login及版本重验，不开放网页管理员改他人密码。V126 credential_version BIGINT NOT NULL DEFAULT 1 CHECK≥1；全局audit PK(target_user_id,credential_version)，SELF_CHANGE/LOCAL_RECOVERY，无tenant_id/secret/IP/session token，不得直接混入跨租户审计。N GET /auth/sessions 200 Page<SessionSummary>{sessionRef:U,createdAt:T,lastSeenAt:T?,current:B,state:S}，sessionRef非原session ID；POST /auth/sessions/{id}/revoke 204，仅本人、CSRF、确认，安全会话登记/并发/保留/全局撤销机制待G2。无安全记录时UNKNOWN不伪造。测试LocalPasswordPolicyTest.enforcesMinimumAndExactBcryptByteBoundary、rejectsNullBlankNulAndMalformedUnicode；CredentialVersionFilterTest.outdatedVersionInvalidatesSessionAndNeverInvokesApplication、currentVersionPassesButDatabaseFailureDoesNot；PersonalSecurityErrorResponseTest.expectedRejectionsPreserveStatusAndSuppressBody、databaseFailureIsNotMisreportedAsAuthenticationFailure。尚缺专属运行HTTP/Redis/CLI并发验收，不改SEC-PASSWORD-01状态。

### SYS-C 参数配置（PD31-C）

E 域设置不复制：OPS-C GET /operations/marketplaces/{mp}/rules、POST /operations/marketplaces/{mp}/rules/{ruleCode}；证据容量见PD31-E，库存/补货沿原域接口。N GET /settings/dictionaries、GET /settings/parameters 200 Page<Config>；Config{namespace:S,key:S,type:S,value:typed JSON,labelZh:S,labelEn:S,enabled:B,version:L,effectiveAt:T?,updatedAt:T}，仅注册键、类型、枚举/数值边界及域权限；列表禁止secret/任意环境变量/连接串。N写入路径建议POST /settings/dictionaries（创建201）、PATCH /settings/dictionaries/{id}、PATCH /settings/parameters/{key}（200），仅批准命名空间白名单；输入key:S!（1–64、稳定机器码）、labels:S!各1–100、sortOrder:I、enabled:B、typed value、expectedVersion/reason/requestKey；参数不得任意新增键或切换真实门禁。DRAFT/ACTIVE/DISABLED为候选可配置项状态；有效引用不物理删，影响预览、版本CAS+审计，未知键/类型400、超范围403、引用/并发409。settings.read/configure及各源域同grant；财务计价、汇率、分摊、关账保持独立DEC/G1。现ops_rule_setting、erp_local_stock_policy及容量阈值是专项事实；统一目录只读投影，通用字典表/命名空间模型待G2。补非法键、密钥泄漏、引用、双语、并发及真实开关不可通过本页改变验收。

### SYS-A 操作审计（PD31-A）

E local_team_audit写入字段id,tenant_id,actor_user_id,subject_user_id?,invitation_id?,event_code,occurred_at；V15同租户membership及invitation FK，事件固定六种，不存在该表通用读API。E local_password_audit全局身份如PD31-P，不构造tenant归属。领域读复用证据history/page及其他已定位接口，不以Owner审计推导敏感字段权限。
N GET /settings/audit 200 Page<AuditEvent>（路径候选）：eventId:S（源域+原ID稳定身份）、sourceDomain:S、actorRef:S?、resourceType:S、resourceRef:S?、action:S、outcome:S、occurredAt:T、requestRef:S?、redactedDiff:JSON?、sourceRef:S；查询from/to:T、domain/action/outcome、actorRef?、limit/cursor；范围授权先于count/分页，事件与时间/ID稳定排序，不拼接不同租户；未采集字段NULL，历史不造假。详情候选GET /settings/audit/{id}同投影；导出复用PROF-E/report.export并重验下载；audit.read+源动作/范围/字段及用途，个人密码审计单独本人投影待批，实例运维另壳。不可编辑、删除或补造原事件，禁止token/hash/原件、未授权资源存在性；访问自身审计、失败拒绝事件、保留策略及跨域统一投影待G2。补跨租户同ID、未知字段/脱敏、撤权后分页/导出、日志注入与审计失败阻断。旧审计缺失不是成功证明。

### SYS-E 证据管理（PD31-E）

沿PD29-SYS-E的P=/purchasing/lot-disposition-proofs、F=/purchasing/lot-proof-files、G=/purchasing/lot-proof-governance。现Controller使用currentTenant Owner门禁，目标证据动作权限不能降低现有资格。E GET P/warehouses/{warehouseId} 200 Proof[]；POST P 201 Submit{requestKey:U!,dispositionId:U!,proofKind:S!（DISPOSAL_CERTIFICATE/SUPPLIER_RETURN_RECEIPT）、evidenceReference:S!（4–120可打印）、documentSha256:S?（64小写hex）、explanation:S!（5–300可打印）}；实物处置须已报告、类型匹配方法，重复key不同内容/同处置另证据409。POST P/{id}/decision 200 Decision{decision:S!（REVIEW/REJECT）,reason:S!（5–300可打印）}，PENDING_REVIEW→METADATA_REVIEWED/REJECTED，禁止submitter/executor自审，来源变化409，结果非外部签发证明。返回Proof字段沿PD29。
E POST F/{proofId} 201 multipart file!+requestKey:U!，实读字节4–2MiB（Controller错误文案1 byte与Service最小4字节不一致，应按有效合同显示4字节下限）；magic识别PDF/PNG/JPEG、AV、SHA、PENDING_REVIEW，重放仅同actor/原proof/requestKey/类型/长度/摘要，异内容409。GET F/{proofId} 200 FileInfo；GET F/{proofId}/download 200 application/octet-stream、attachment、nosniff、no-store；重验长度/SHA、AV、持久审计后返回，失败不出字节。现metadata/upload Controller未显式no-store，候选需统一私有缓存门禁（非断言实际响应可缓存）；下载不能从read推导。
E GET G/{proofId} 200 Governance；GET G/{proofId}/history/page 200 Page<HistoryEvent> limit默认50，cursor绑定tenant/proof/timestamp/id，稳定游标，无字节；GET G/capacity 200 Capacity{fileCount:L,originalBytes:L,heldFiles:L,retentionUnsetFiles:L,pendingRetentionFiles:L,reviewedDisposalFiles:L}；GET G/capacity-alert 200 Alert{status:S,warningBytes:L?,originalBytes:L,fileCount:L,advisoryOnly:B=true}；POST G/capacity-threshold 200 Change{action:S!（SET/DISABLE）,warningBytes:L?（SET必填1MiB–1TiB，DISABLE必空）,reason:S!（10–500可打印）}，同租户锁+审计、相同值409；UNCONFIGURED/NORMAL/WARNING，>=阈值WARNING，仅建议不等于quota/磁盘/通知/删除。完整容量需全租户权限，写另settings.configure。
E POST G/{proofId}/commands 200 Command{action:S!,reason:S!（10–500可打印）,retentionUntil:T?}；仅PROPOSE_RETENTION接受expiry，实际严格晚于now+1day且不超过now+100years（更正PD29“未来”过宽表述）。七动作精确前置/结果：PLACE_HOLD非held→held并清处置；REQUEST_HOLD_RELEASE held且无requester→记录requester；APPROVE_HOLD_RELEASE held且有requester、actor不同→解除hold且清处置；PROPOSE_RETENTION无pending且不缩短原期限→记录proposal并清处置；APPROVE_RETENTION有pending、actor≠proposer/uploader→生效并清pending/处置；REQUEST_DISPOSAL无hold/无pending/状态NONE且已到期→REQUESTED；REVIEW_DISPOSAL仍符合上述保留条件、状态REQUESTED且actor≠requester/uploader→REVIEWED_NO_DELETE。非法输入400、不可见404、违反状态/独立性409，tenant锁、persist与audit同事务。没有删除、自动处置或清理作业；不得给审核按钮附加删除语义。
目标evidence.read/upload/download/manage/review/approve分别匹配完整原处置/仓/供应商/批次/用途及源域资格，审计另audit.read；统一证据目录候选GET /settings/files仅元数据，不扩大原件可见性；未实现通用上传/审批。实际表erp_local_lot_disposition_proof、erp_local_lot_disposition_proof_file、erp_local_lot_proof_file_download_audit、erp_lot_proof_file_governance、erp_lot_proof_file_governance_audit、erp_lot_proof_file_capacity_threshold及其_audit，原件/治理独立、tenant/proof/file一致性及审计同事务；逐FK/保留期限/备份验收待G2。测试LotProofBinaryServiceTest.scannerFailureMustRefuseProofBeforeAnyTenantQueryOrByteInsert、auditWriteFailureMustBlockBinaryDelivery、tamperedOriginalIsNotAuditedOrReturned；LotProofGovernanceServiceTest.samePersonCannotApproveHoldRelease、retentionNeedsIndependentNonUploaderOwner、independentDisposalReviewIsNoDeleteStateOnly；LotProofCapacityMonitorV140Test.sameThresholdIsNotDoubleAudited、missingAuditRefusesToConfirmCapacityChange；LotProofGovernanceHistoryV140Test.incorrectPageLimitOrCursorScopeOrDatesRejectBeforeSql。补跨仓字段权限、版本/竞态、保留日期边界、全域容量、上传/下载缓存及真实外部证据验收。

本轮PD31-M/R/S/P/C/A/E共7个唯一组，源代码/关键V2/3/15/16/126迁移及9测试类静态复核，不执行新测试，不将候选接口视为实际端点。系统设置设计细化完成待评审（DESIGN_DRAFTED），G01运行/审批仍OPEN；实例目录read码、角色/会话/通用配置审计证据的实际迁移和端点、权限负例仍待实现/验收。源表/DTO全字段最终schema与实际PG18 catalog/HTTP未核，尤其文件相关逐FK待后续；不得宣称关闭所有设计缺口。下一动作按现行计划G02实例管理，仅在本次精确CI完成后领取。76/100、R0 BLOCKED/R1 NOT_RUN、真实OAuth/出站/写入OFF、realizedNetProfit=null、#104 NO-GO不变。


## 第三十二轮 · PD30-G02 实例管理逐动作精确合同（候选补充）

精确基线 [1613f46cb1b2](https://github.com/kunlong-luo/merchivra/commit/1613f46cb1b204c9fd6548dee25fb1bc398aebc4)，[CI #47264350480](https://github.com/kunlong-luo/merchivra/actions/runs/47264350480) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。沿用PD31字段类型、错误码、候选版本/幂等/分页和默认拒绝约定；实例资源作用域I不是tenant_id，也不是任意跨租户通行证。E现有静态入口，N目标未实现。独立实例授权及身份登记/引导方式仍须G2和维护者批准；实例会话不能借用Owner身份，也不能通过租户切换得到实例资格。90码不变，不新增已运行API、Orval或DDL。

### INST-T 租户管理（PD32-T）

E LocalAdminBootstrap（ApplicationRunner而非HTTP）：同事务pg_advisory_xact_lock(746289001)，以local_credential count>0直接返回；双空username/password仅warn，否则校验login ASCII 3–64字符、密码按LocalPasswordPolicy（16 code points/72 UTF-8 bytes等）、tenantName非空且Java length≤200；创建tenant/app_user/local_credential/membership/OWNER global binding。实际以凭据是否存在为判据，并非验证整库空白，不能将已有tenant但无凭据等异常数据视为安全重新引导；须先只读审计，候选增加状态冲突拒绝，保留已有数据。并发启动保护不等于可创建多个租户的服务，不是一次性随机令牌实现；dev公开默认值不适用真实环境，首启后清除bootstrap密码环境输入。现AuthController只返本人可读租户；V2 tenant ACTIVE/SUSPENDED，membership ACTIVE/REVOKED，V3 login全局唯一，V15/16邀请与同租户FK；实例身份/版本/暂停审计无现合同。

N GET /instance/tenants、GET /instance/tenants/{id} 200（候选）：TenantSummary{tenantId:U,displayName:S,lifecycleState:S,createdAt:T,version:L,firstOwnerSetupState:S}；q:S?（≤200）、state:S?、from/to:T?、limit/cursor（PD31），禁止在未授权集合上搜索/count；不返店铺、SKU、收入、用户凭据、外部授权或真实业务。现90码缺独立instance.tenant_read，目录及详情默认拒绝，须先批准专码/独立受控入口，不能借instance.health、member.read或tenant_create扩大。无读取资格时不提供租户目录入口；单独已授权创建者只获本次操作最小结果，不借此列全目录。详情候选操作审计只按实例scope，不能读取租户业务审计。

N POST /instance/tenants 201 CreateTenant{name:S!（trim后1–200，候选；不假设现name唯一）、firstOwnerLogin:S!（3–64 ASCII同PD31-M）、requestKey:U!,reason:S!}；仅instance.tenant_create且明确实例权限，响应{tenantId:U,lifecycleState:S,firstOwnerSetupState:S,version:L,requestRef:U}，不返回初始密码/原始token；首Owner邀请通过单独受保护、一次性秘密交付，发起者与接受者独立，24小时有效为沿用现邀请的候选值，已有账号须本人认证且匹配，不能覆盖凭据。现V15要求invited_by为本租户membership且LocalTeamService requireOwner，故不能由实例操作者直接调用旧邀请伪造Owner；需单独首Owner引导授权/受保护记录与审计，复用凭据验证及一次性秘密机制。候选生命周期PROVISIONING→ACTIVE（首Owner接受且至少一有效Owner）或PROVISIONING_FAILED（保留受控恢复，失败不开放业务），引导等待INVITE_PENDING/EXPIRED/ACCEPTED，重发/撤销原邀请须独立受控运维动作，具体端点待签。不得把候选状态直接写入V2 CHECK；G2新增明确状态/引导实体，现tenant表不改历史。重复requestKey相同输入返回同操作引用而非新租户/新token，异内容409；无资格403、非法400、全局身份冲突统一失败提示不泄露其他租户。

N POST /instance/tenants/{id}/suspend 200、/restore 200：LifecycleCommand{expectedVersion:L!,reason:S!,requestKey:U!}，返回{tenantId:U,lifecycleState:S,version:L,changedAt:T,operationRef:U}。分别instance.tenant_suspend/tenant_restore；ACTIVE→SUSPENDED，SUSPENDED→ACTIVE须确认有效Owner、隔离/完整性与恢复资格；停用不删除业务、凭据、成员、证据或外部原始事实。事务锁tenant+版本CAS+实例审计；先持久停用并fence授权/任务提交，已在途外部调用不可假称撤回，旧结果禁止提交或重归，待清理状态可见；恢复不复活旧job/grant或自动开启真实OAuth/出站/写入。与PD31-S一起解决currentTenant自动回退：副作用请求固定原tenant/context/revision，失效409/403而非回退。禁止暂停/恢复隐式改变全局用户密码、其他租户资格或执行硬删除。目标实例操作版本与credential_version、Seller授权版本分开，授权版本重验点覆盖HTTP、worker、下载/导出。候选实例审计{operationRef,instanceRef,actorRef,action,targetTenantRef,expected/resultVersion,outcome,occurredAt,redactedReason}不含业务原件，原子写；错误状态/过期版本409、不可见404，失败不伪报ACTIVE。

测试锚点：TenantAccessServiceTest.onlyAllowsSwitchToAuthorizedTenant/revocationDoesNotTrustCachedSessionSelection及LocalTeamServiceTest（PD31-M），不覆盖独立实例身份。新增候选：并发首次bootstrap及凭据空但租户非空、实例角色无业务权/Owner无实例权、无目录read、首Owner已有账号/过期/重放/失败重试、最后有效Owner与恢复、双租户暂停竞态及旧job结果、重复key/版本、停用期间导出下载、恢复不启真实门禁。未执行。

### INST-H 系统健康（PD32-H）

E /api/v1/ping公开最小服务身份、/actuator/health及/info在Spring Security permitAll，application.yml仅暴露health/info且health.show-details=never；必须由部署网络/代理保持私有Actuator，不把permitAll误认为已鉴权实例API。apps/web/healthcheck.cjs固定内部两跳：Next 127.0.0.1:3000/api/v1/ping须200 JSON service=merchivra/status=ok/stage=M0；Spring server:8080/actuator/health须200及受支持JSON媒体类型且status=UP。每次fetch timeout=3000ms、manual redirect、no-store，任何失败exit1；不是可显示每个组件的详细结果，不推导Redis/DB细分状态、生产SLO或真实业务连接。脚本scripts/test_next_health_v153.mjs 30个离线情形（DB DOWN即使200、错误媒体类型、重定向、401/503、畸形JSON等），本轮读源码不重跑。

E scripts/collect_pg18_disk_v141.sh在真实PGDATA所在PG18 host/container采集{source:postgres18_local_pgdata,totalBytes:L,availableBytes:L,walDataBytes:L}，固定df/du，不含凭据；scripts/pg18_ops_probe_v141.py以固定只读SQL与磁盘/备份JSON、显式阈值组合，生产/合成mode分离，缺权限/值或采集不可验证→UNKNOWN；archive_mode=off→PITR阻塞，历史archive失败计数不能单凭非零认定当前失败；独立采集目标同一性须人工确认；productionApproved=false、alertReceiverVerified=false始终不由脚本放行。可选Prometheus规则不是已运行监控/通知。证据容量V140是附件字节量，不当作PG实际磁盘用量。详见[V141运维规范](../operations/v141-pg18-physical-capacity-wal-backup-restore.md)。

N GET /instance/health 200（候选，与私有Actuator不同）：HealthSnapshot{snapshotId:U,checkedAt:T,overallState:S,components:ComponentHealth[],freshnessState:S,productionApproved:B=false}；ComponentHealth{component:S,required:B,enabled:B,state:S,checkedAt:T?,durationMs:L?,version:S?,reasonCode:S?,source:S}；组件固定allowlist NEXT/SPRING/POSTGRES/REDIS，磁盘/WAL/备份验证仅有合法采集才提供聚合项。state=UP/DOWN/DEGRADED/UNKNOWN/NOT_CONFIGURED（未启用的可选依赖，不是UP或DOWN）；必需依赖未配置或过期/缺采样不能整体UP；UP只表示被检查的依赖在指定时刻成功，不代表业务就绪。采样时间/过期阈值和轮询周期为待签参数；默认没有已批准采集时UNKNOWN，不合成版本/耗时/磁盘数字。若身份/采集服务本身失败401/403/5xx，不返伪健康；503与候选200状态语义由实际实现评审，不能混淆底层Actuator状态和页面投影。

候选GET /instance/health?component=...或固定组件详情投影（同一读取合同），刷新只重读受控观测，不接受URL/命令/任意host、端口或SQL，不暴露Actuator全文/堆栈/连接串/配置秘密/数据库清单/租户指标。instance.health仅实例scope，不能访问目录/备份原件/业务；诊断通过既有受控运维工具，禁止页面重启、清库、执行命令或无授权外部探测。测试：实际断PG、Next/Spring单独失败、HTTP200错误身份、Redis按启用与必需性区分、数据过期/时间漂移/目标不符/未知采集、私有端点外部拒绝、租户Owner无实例健康权、健康UP仍#104 NO-GO；依赖真实采集及代理/HTTPS运行验收，未执行。

### INST-B 备份恢复（PD32-B）

E scripts/smoke_pg_restore_v68.sh仅disposable本地Mock PG18：明确disposable标记、host 127.0.0.1、指定DB_NAME/DB_USER、Demo=true且Seller/ OAuth false等守卫；pg_dump -Fc --no-owner --no-acl，pg_restore --list，创建独立临时库、--single-transaction --exit-on-error --no-owner --no-privileges恢复，比对public每表行数/内容指纹、Flyway成功记录数、约束/索引数及重点索引，trap清临时库及文件；可输出V141合成元数据，绝不上传archive。该脚本含createdb/dropdb，不可针对现有共享真实spark-postgres/merchivra执行；环境变量/loopback守卫不是物理隔离证明，不得给应用低权限角色额外createdb。不是生产backup agent、ACL/所有权全量验证或PITR。真实库只按[本机部署指南](../deployment/local-spark-db.md)与[V141](../operations/v141-pg18-physical-capacity-wal-backup-restore.md)经批准的独立运维流程；单库备份范围仅Merchivra，集群级物理快照/WAL/PITR可能涉及其他项目，必须由高信任DBA另行评估/隔离，不默认获得同集群其他数据库或Redis权限、不清理共用卷。PG17→18升级备份见[升级指南](../deployment/postgresql-18-upgrade.md)，不冒称当前PG18需再次迁移。

E V141受控attestation字段source（ci_disposable_v68_verified/operator_attested_restore）、archiveBytes:L、archiveSha256:S（64 hex）、backupCompletedAt:T、restoreVerifiedAt:T、restoredTables:L、restoreVerified:B、schemaVerified:B；生产来源为操作者自述证明而非独立签名认证，解析/时间/阈值及schema通过不等于实际目标可恢复。文件含V52 BYTEA原件、凭据hash及可能加密外部授权；必须密钥与备份分开、独立访问和保留审查、私有加密存储，应用/UI不得取回原始备份/密钥或跨项目数据；Session/Redis不作为业务事实备份，恢复后旧session/job/授权须重新fence，禁自动恢复真实授权或重放出站。恢复旧credential_version/tenant revision可能使旧会话或在途job重新有效，候选切换前强制全部相关会话失效与执行身份/版本重建（不清空共享Redis），保留审计并验证原始证据一致性，不擅改会计事实。

N 只读备份元数据工作台（未选HTTP形态）：BackupSummary{backupId:U,scopeType:S（MERCHIVRA_DB；其他范围须独立审批）,sourceTargetRef:U,createdAt:T,completedAt:T?,pgMajor:I?,schemaVersion:S?,archiveBytes:L?,archiveSha256:S?,encryptionState:S,verificationState:S,restoreDrillState:S,retentionUntil:T?,attestationSource:S?}；列表from/to、verificationState/restoreDrillState、limit/cursor依PD31，稳定ID、无真实文件路径、密钥、连接串、其他项目身份。读取须明确实例备份元数据用途授权，现instance.backup仅候选受控操作，不自动授全目录读取/原件；读资格具体拆分待批，默认拒绝，无第91码。恢复申请者仅可见已批准选择及本人受权操作投影，不能借restore读任意备份目录。页面可先展示合法运维导入的脱敏摘要，不自动将operator_attested_restore标成独立核证。

N 受控运维命令合同（非公开HTTP）：BackupRequest{requestKey:U!,sourceTargetRef:U!,storagePolicyRef:U!,retentionPolicyRef:U!,reason:S!}；以预注册Merchivra目标/存储/保留策略、已授权独立服务身份执行，禁止任意路径/命令/外部URL。instance.backup独立实例资格；REQUESTED→RUNNING→ARCHIVE_CREATED→VERIFIED（仅校验/清单）或FAILED/QUARANTINED，状态及时间/失败类别/版本审计，VERIFIED不等于RESTORE_VERIFIED。保留期/加密方案、实际调度及RPO/RTO待批准；删除/自动清理由独立保留与证据合法性审批决定，当前无页面删除动作。
N RestoreDrillRequest{requestKey:U!,backupId:U!,isolatedTargetRef:U!,expectedBackupVersion:L!,reason:S!,recoveryPoint:T?}；恢复点只在已配置且验证PITR方案时允许，不将逻辑dump当WAL回放。候选DRILL_REQUESTED→APPROVAL_PENDING→APPROVED→RUNNING→VERIFIED_ISOLATED或FAILED；审批{operationRef:U!,expectedVersion:L!,decision:S!（APPROVE/REJECT）,reason:S!}，maker≠checker且独立资格，拒绝→REJECTED，变更目标/源摘要/版本则旧批准失效；当前90码没有专用恢复审批码，不能以持有instance.restore本身证明独立审核资格，待G2选择独立运维审批主体/策略，不新增码。目标必须受控且独立于原持久库、拒绝相同目标或其他项目；验证解密/摘要、PG major/schema/Flyway、全部表/原件、FK/约束/所有权及权限、租户隔离/登录/财务数量金额守恒、证据不可变，记录可核验RPO/RTO实际结果（无批准阈值不标达标）。未验证留在FAILED/QUARANTINED，保留原库、隔离失败目标，禁止在线覆盖、自动切换或删原卷。
生产恢复只在独立真实备份核证、已完成隔离演练、批准维护窗口、停写/任务fence、恢复前可回退备份、目标身份/连接/ACL确认、独立G2/G3与维护者签署后另行运维；本轮不设计网页生产restore端点，不执行实际命令。目标实现需恢复后全面鉴权及安全复核、撤销旧会话/授权、记录前后差异，未经签收不重新开启业务及真实OAuth；回退方案明确切回原经确认实例、保留中间事实，防止双写。
错误合同：输入/非法目标400，无实例授权403，不可见404，重复key异内容/版本变化/证据缺失/审批冲突409，运维/存储异常FAILED及脱敏原因，重试不生成重复恢复或覆盖其他目标。操作状态持久化、独立实例审计、备份清单/审批/执行身份的物理模型及保留待G2，不强造tenant_id，不复用普通报表导出当备份。现有V68/V141脚本与监控证据不替代运行时权限测试；补损坏/错误版本/错误库/跨项目、密钥缺失、审批重放、恢复后旧凭据版本及worker、备份缺证/过期、真实PITR和RPO/RTO、独立签收。未执行。

本轮PD32-T/H/B三组精确候选合同，已读LocalAdminBootstrap、SecurityConfig/application.yml、healthcheck.cjs、30情形测试脚本、V68/V141实际运维脚本及已有运维规范；未执行新脚本、未采集本机数据库/磁盘/凭据，未建实例API/权限/DDL。G02 DESIGN_DRAFTED（运行与签收OPEN），累计2/15设计细化、0/15运行关闭。实例目录/备份元数据读取资格及独立恢复审批、真实备份策略与RPO/RTO、运行代理边界、状态/版本/数据物理约束待维护者与G2/G3；不宣称全设计缺口关闭。下一组G03成本核算，须核本次精确CI后领取；76/100、R0 BLOCKED/R1 NOT_RUN、真实OAuth/出站/写入OFF、realizedNetProfit=null、#104 NO-GO不变。


## 第三十三轮 · PD30-G03 成本核算逐动作精确合同（候选补充）

精确基线 [a9d4a1b680e9](https://github.com/kunlong-luo/merchivra/commit/a9d4a1b680e91c846be3b68b3d069d9f49d1f6a9)，[CI #47267607051](https://github.com/kunlong-luo/merchivra/actions/runs/47267607051) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。五页复用PD26与[财务规则](../product/finance-rulebook.md)，E现行源码、X扩展、N候选；F=/finance/marketplaces/{marketplaceId}，C=F/cost-sources/{sourceId}，路径相对/api/v1。D为十进制字符串（不是JS浮点数），现正费用14位整数+最多6位小数、DB NUMERIC(20,6)；参考单价允许0，费用声明/分摊要求>0，未知NULL与有证0分开。不得将正数手工费用接口作为负数冲销、零费用证明或任意跨币购入入口。现大部分控制器Owner+Session/CSRF，不冒称90码已执行；目标完整同grant覆盖源站/店铺/共享SKU/订单/仓/收货/证据/用途，cost.read+field.cost_read为金额基础，具体写、分摊、独审、更正、资金、利润、审计、导出另授权；完整DTO无批准的遮罩时默认拒绝。沿用PD31候选版本/分页/错误约定，现接口未实现的requestKey/expectedVersion不冒称必填。任何来源未核、币种混合、覆盖缺失、冲突或政策未签均不得确认实际COGS/净利润。

### COST-H 商品成本（PD33-H）

E GET /catalog/skus/{skuId}/costs 200 Cost[]：id:S,productSkuId:S,unitCost:D,currency:S,effectiveFrom:Day,effectiveTo:Day?,createdAt:T；实际UUID序列化字符串；SQL tenant+sku，effective_from DESC LIMIT 500，无全量分页/无显式SKU存在性检查，不得把空列表当已证0成本或存在性证明。E POST同路径201 NewCost{unitCost:D!,currency:S!,effectiveFrom:Day!}；金额非负、格式[0-9]{1,14}与可选1–6小数、currency三大写字母（非已验证ISO币种目录）、日期必填。现未禁止未来日期，允许非站点原币参考值；不自动换算。SkuCostService锁ACTIVE SKU（错误404），锁单开放版本，新起始日必须严格晚于旧起始日，否则409；关闭旧开放区间再插入新版本，事务原子；无开放版本检查已有effective_from>=新日期，不能据此证明所有已关闭区间不重叠。V19 unit_cost NUMERIC(20,6) CHECK>=0，tenant+sku+effective_from唯一、同租户SKU/创建者FK、effective_to>effective_from及单开放部分唯一；[from,to) DATE解释，非全历史排斥约束，旧封闭区间需只读诊断。实际返回不包含采购收货、审批、证据或来源版本；不是实际COGS。当前Controller无显式no-store，真实HTTP缓存头待核；cost.write与cost.read+field.cost_read分别匹配共享SKU范围，禁止从店铺可读推导全部成本。目标X分页历史列表、来源/批次证据、币种合法性、成本变更预览与追加更正，优先复用现表/采购事实；候选expectedVersion、requestKey、reason及独审，未核先不启用。现参考历史不改写冻结报告；不能用今天的单位成本补以前订单。测试：现有V19约束和Service锁静态核对；补前/后边界、未来起始、封闭区间重叠、同日并发、0与未知、非法币种及跨授权、冻结前后结果对比，未执行。
E GET F/purchase-receipts/{receiptId}/cost-composition-candidate 200见PD33-G（复用，不另造成本表或API）。

### COST-E 费用归集（PD33-E）

E CostSourceReviewController GET F/cost-sources 200 Source[]（no-store，business_date DESC,id DESC LIMIT 50）；POST同路径200、POST F/cost-sources/batch 200 Source[]。Draft{category:S!,sourceKind:S!,sourceKey:S!,documentSha256:S!,businessDate:Day!,amount:D!,currency:S!}；实际category限定V162八枚举 ADS_SPEND/INBOUND_FREIGHT/FBA_STORAGE/FBM_SHIPPING/RETURN_HANDLING/IMPORT_DUTY/PAYMENT_AND_FX/OTHER_OPERATING（不是所有采购/平台费用类型）；sourceKind限定MANUAL_INVOICE/MANUAL_CARRIER/MANUAL_OTHER；sourceKey首位字母数字，其余字母数字._:/-，总8–128字符；SHA-256小写64hex且不可全0，仍为用户自述非文件认证；amount>0，currency必须等于实际Marketplace币种，否则409。Source{id:S,marketplaceId:S,category,sourceKind,sourceKey,documentSha256,businessDate:S,amount:D,currency:S,origin:S,state:S,createdBy:S,reviewedBy:S?,reviewedAt:T?}。批量1–20，同一批重复键400，先校验整批并锁站点，同immutable payload按(tenant,marketplace,sourceKind,sourceKey)返回原记录，变更事实409；不冒称仅凭SHA或不同键即可去重。V91来源不改写，STAGED→REVIEWED_UNVERIFIED/REJECTED；POST C/review 200 Decision{accept:B,reason:S!（trim后≥10，原长≤500，无CR/LF）}，现primitive缺失与false反序列化待测；不同Owner≠source maker，403自审，非STAGED409；GET C/audit 200 Audit[]{action:S,actorId:S,occurredAt:T}最近100，非全量审计；内部复核不是真实第三方核证，不提供V91直接负数/0冲销、原件认证或采购跨币归集。候选全量分页/跨站点有权来源投影、费用真实来源接入、源原币与获批FX分开；未签政策时原币并列，不强制将CNY采购映射成USD站点V91金额。

E 复用PD26-COST-E的identity-check、shared-settlement-lines、settlement-attribution、external-proof-dossier、audit-integrity、collision-cases/scan及GET cases/audit。碰撞case审查 POST C/collision-cases/{caseId}/review 以disposition:S!、reason:S!；允许ESCALATED_NEEDS_PROOF/POTENTIAL_DUPLICATE/NOT_SAME_CHARGE_UNVERIFIED，独立于source maker及case opener；结算证据 POST C/settlement-line-links 输入reportId:U!,lineNumber:I!（1–10000），GET同路径最近100；POST C/settlement-line-links/{linkId}/review 允许ESCALATED_NEEDS_PROOF/POTENTIAL_DUPLICATE_UNVERIFIED/NOT_SAME_CHARGE_UNVERIFIED（注意与collision case枚举不同，不共用错误枚举），reason同10–500单行、不同source maker/link recorder；GET /{linkId}/composite-identity及audit，旧捕获不存在不能补造。V94/95/102/165/181约束及逐DTO以API-003和PD26为锚，本轮未逐个重读全部碰撞/报告Controller及SQL。跨来源冲突不证明双扣，独审不解除真实hold；后续报告必须重扫新出现冲突。候选多维费用来源树仅分类/导航，平台原始佣金/履约费、采购/物流实际发票、Ads实际账单、收付手续费分别沿事实域，不能重复录入V91冒真。目标cost.write、cost.review分开，扫描须完整源读及全部关联scope，结算行另finance.read/field.funds_read按返回和用途，审计另audit.read；无完整scope显示未知/拒绝，不显示无重复。测试锚点CostSourceReviewServiceTest.acceptsOnlyPositiveOriginalCurrencyAmountAndHonestManualEvidence、batchRejectsMissingActorBoundsDuplicatesAndInvalidDraftBeforeDatabase、reviewerMustBeIndependentAndDecisionMustHaveAuditableReason、CostSettlementLineIdentityV181Test.databaseChecksScopeAndFreezesCompositeAndReportMetadata/identityCaptureMustBeInTheSameTransactionAsV94AndAudit；补真实账单重叠、跨币、同源键并发、枚举差异、权限与过期，未执行。

### COST-A 费用分摊（PD33-A）

E GET C/allocations 200 Plan[]（最近50）；POST同路径200 Draft{requestKey:U!,targetKind:S!,currency:S!,lines:Line[]!（1–100）}；Line{skuId:U?,orderId:U?,periodAfter:Day?,periodBefore:Day?,amount:D!}，只允许SKU/ORDER/PERIOD一种维度，SKU需active同tenant，ORDER同tenant/Marketplace，PERIOD须before>after且不超过after+92日，目标其他字段必空；原币与source一致、每行正金额、重复目标拒绝，总额≤source。PERIOD两个不同区间可重叠，现唯一目标键不证明互斥期间，候选跨期治理待DEC-07。Plan{id:S,sourceId:S,requestKey:S,targetKind:S,state:S,proposedBy:S,reviewedBy:S?,reviewedAt:T?,summary,lines,sourceExternallyVerified:B,recognizedProfitAllowed:B}；Summary{state:S,currency:S,sourceAmount:D,allocatedAmount:D,unallocatedAmount:D,lineCount:I,fullyAllocated:B,externalCostVerified:B,recognizedProfitAllowed:B}，6小数精度无舍入，FULLY_ASSIGNED_UNVERIFIED/PARTIAL_WITH_REMAINDER仅算术覆盖，两个外证/利润布尔恒false。源须REVIEWED_UNVERIFIED；锁源，requestKey相同且规范化明细一致重放，否则409；**同一来源仅一个PENDING_REVIEW或APPROVED_UNVERIFIED方案**，现不允许多个活动方案追加余额，未分摊余额单列且不能重建新来源绕过。V92 active部分唯一、source+requestKey唯一、NULLS NOT DISTINCT目标唯一、复合FK、line_no 1–100及不可变触发器、source/Marketplace/币种和独审及总额校验。V112唯一(tenant,source)收货费用计划与活动V92排斥，独立触发器锁源、正金额、原币/收货约束，不能将同费用同时分给期间与收货批次。此处修正PD26“多个活动批次”误解；V112不是新增通用网页写API，具体现入口按API-003，未定位写入不开放。

E POST C/allocations/{allocationId}/decision 200 Decision{accept:B,reason:S!}同PD33-E理由限制；PENDING_REVIEW一次性决策→APPROVED_UNVERIFIED或REJECTED，审者≠来源maker且≠方案proposer，批准实时检查潜在重叠及金额守恒；非pending、源复核失效、碰撞、金额冲突409；GET C/allocations/{allocationId}/periodization-preview 200仅PERIOD（其他409），V185只读REPEATABLE_READ月度敏感度不入账，GET .../audit最近100以内按实际Service（本轮未核具体limit不承诺全量）。X规则预览/自动分摊候选输入basisKind（数量/重量/体积/采购金额/销售额等）、ruleVersion、sourceRevision、目标原始分母/证据、残差规则、requestKey；正式分母/分摊规则待DEC-07，不选默认算法；分母缺失/零或不完整scope拒绝，不平均摊、不自动归任意SKU。分摊与资本化/期间费用互斥，已计COGS部分不能再扣期间费用。算术示例（合成，不是会计政策）：同币100、合法目标60和30，剩余10仍待分配，不得显示100已核。V246实际receipt range算法6位累计前缀向下舍入，share=floor6(total*to/basis)-floor6(total*from/basis)，相邻半开区间可望远镜求和；basis>0、最多1000 ranges、唯一claimId/范围0≤from<to≤basis且不重叠，允许0候选receipt amount，不代表正式库存计价。示例100/3份为33.333333、33.333333、33.333334；仅确定性参考算术，不代替实际外证或选定FIFO。测试CostAllocationEngineTest.partialAndCompleteOriginalCurrencyExpensesMustConserveMoney、failOnOverAllocationDuplicatesAndMixedDimensions、receiptPartitionMatchesIndependentIntegerMicroUnitOracle、separateSourceAndAllocationOwnersMustReview；补并发V92/V112互斥、旧版本/权限、残差及跨期/资本化重复负例，未执行。

### COST-G 销售成本（PD33-G）

E GET F/orders/{orderId}/cost-readiness 200参考OrderCostEngine.Preview（字段见PD26-COST-G，现SQL按历史映射版本、DATE半开成本区间及当前item，最多1001候选行读取，不冒称全量订单或实际批次）；历史成本映射缺失/币种不符/数量未知不补0。E GET F/purchase-receipts/{receiptId}/cost-composition-candidate 200 ReceiptCostCandidateV252{marketplaceId:S,purchaseReceiptId:S,state:S,originalCurrency:S?,receiptCandidateCost:D?,allocatedCandidateCost:D?,unallocatedCandidateCost:D?,components:SourceSummary[],saleShares:SaleShare[],blockerCodes:S[],completeExternalCostCoverage:B=false,actualBatchCogsVerified:B=false,actualBatchCogs:D?=null,postingAllowed:B=false,realizedNetProfit:D?=null}；SourceSummary{sourceId:S,category:S,originalCurrency:S,basisQuantity:I,allocatedQuantity:I,unallocatedQuantity:I,receiptCandidateAmount:D,allocatedCandidateAmount:D,unallocatedCandidateAmount:D}；SaleShare{claimId:S,candidateCost:D}。实际Controller先currentReadTenant再isOwner，明确防只读租户被自动切换到另一Owner租户（PD31-S风险已有该端点局部防护）；no-store。V249候选按采购收货数量/原币/单价一致及V106 sale claim、V117 range、V112组件，完整来源及重复冲突检查；全体销售claim范围/收货接受与实收数量不一致、超限或缺range不返回部分总额冒完整。内部每组件范围可能最多51×1000，V252压缩响应，不复制所有组合；现不确认actualBatchCogs。V113 epoch/ABA、V216完整性及V249检查以现源码合同保留，不将当前可读视图当完整独立外证。
E GET F/refund-cost-readiness periodStart:Day!,periodEndExclusive:Day!,beforeAt:T?,beforeId:U?（cursor成对、UTC；精确可接受窗口须以Service实际校验为准，不能将其他报表92天上限直接移植）；固定PAGE_SIZE=50、SQL LIMIT51、posted_at/id DESC，返回Page{marketplaceId,periodStartUtc,periodEndExclusiveUtc,buckets[],events[],hasMore,nextBeforeAt?,nextBeforeId?,allFinancesRefundsCovered,bankReconciled,actualCogsReversalsVerified,realizedNetProfitVerified}；bucket按currency、sourceEventCount、signedProductRefundAmount、completeRefundCoverage、verifiedCogsReversal；event金额、证据当前性、历史参考成本/claimedRestockCostSensitivity与actualCogsReversalAllowed/actualCogsReversal及cogsReversalBlockerCodes分开。匹配手工restock证据仍只敏感度，V197来源改变则STALE；V210跨期全订单守恒、V212批次血缘、V213跨订单全收货容量、V214原始成本来源只读风险合同沿PD26路径，不将局部页面过滤后金额作全局结论；签名不证明真实实物或外部签发。目标X统一销售出库与退款回转视图，来源原始订单/订单行/原批次及已发货数量、真实收货/处置、原始币种金额、获批计价策略、独立外证、版本及全局剩余容量均需核证；退款收入事件只扣一次，实际成本回转≤原销售数量/成本，不能以退款金额直接等于COGS或把报废/未收到货自动回转。DEC-06/07/08未签，物理FIFO/FEFO不等于会计FIFO，实际回转、actual COGS及realizedNetProfit继续NULL。目标order.read+inventory.read+purchase.read+cost.read+field.cost_read及适用finance/evidence/field完整范围，退款金额另field.funds_read，利润另field.profit_read；聚合全局需有权完整来源，缺权阻断而不是过滤后继续确认。测试ReceiptCostCompositionV249Test.purchaseAndEachReceiptExpenseConserveOriginalAmount/missingCostOrCollisionOrCrossMarketplaceCannotReturnPartialTotal、ReceiptCostCompositionControllerV252Test.staffInSelectedTenantCannotReadEvenIfOwnerElsewhere/ownerGetsCompactCandidateNoStoreNeverAccountingTruth、RefundCostReadinessServiceV197Test.matchingReviewedManualEvidenceCanShowSensitivityButNotReversal、RefundGlobalReceiptCapacityV213Test.competingOrderClaimsCannotExceedOriginalAcceptedUnits/noLocalReceiptCanNeverAuthenticateZeroCostOrNetProfit。补跨批次/站点/期间、重复退款、实际收货/处置、旧证据版本与独立外部认证，未执行。

### COST-C 成本更正（PD33-C）

E 现identity-check/audit-integrity/external-proof-dossier/cost-profit-readiness为只读诊断，复用PD33-E/A，不提供通用财务冲正。V123实际SQL finance_refund_compensation_proposal_v123/approval_v123：canonical_payload 1–32768及SHA匹配、review_revision>0与review_sha256，tenant/Marketplace/event/order复合FK、item同tenant、proposal唯一(tenant,proposal_sha256,requested_by)，审批请求者≠批准者、两表immutable trigger；是局部退款补偿提案/批准证据，不等于真正过账或有通用公开POST端点。API-003未直接检出compensation公开方法，不能用候选路径宣称已实现。V119原始成本基础/退款slice与V121/122历史revision及V113 epoch继续阻断历史缺证，冻结原报表不覆盖。
N 候选GET /cost/corrections、GET /cost/corrections/{id}（API相对/api/v1，与前端路由同名不代表现后端）；Page<Correction>{correctionId:U,sourceType:S,sourceId:U,sourceVersion:S,originalCurrency:S,originalAmount:D?,proposedAmount:D?,delta:D?,evidenceRefs:U[],affectedScope,affectedReportVersions:S[],state:S,version:L,createdBy:S,reviewedBy:S?,appliedAt:T?}；候选POST /cost/corrections 201 Create{sourceType:S!（类型白名单而非任意表名）,sourceId:U!,expectedSourceVersion:S!,reason:S!,evidenceRefs:U[]!,proposedAmount:D?,currency:S!,requestKey:U!}；POST /{id}/submit、/{id}/decision、/{id}/apply暂定200，expectedVersion:L!/requestKey/reason，decision APPROVE/REJECT；DRAFT→SUBMITTED→APPROVED/REJECTED→APPLIED仅候选，不启用真实过账，若政策或源证据未齐保留blocked原因（不得以APPROVED自动进入APPLIED）。目标完整source scope及同原币、变更差额可独立重算、版本/源摘要/影响范围固定、独立审核≠creator/submitter且沿原域排除来源作者；cost.correct与cost.review分离，实际apply授权/执行者资格待审批，不能借report.run授权财务写；冻结期间finance.reopen及G1另批准，尚未定义正式关账则不伪造关账。追加调整事实、链接原始来源与旧报表版本、幂等同请求不重复冲销，异内容/旧revision/新碰撞/旧授权409，重新批准并重算候选；原件/旧成本/账单行与冻结报告永不直接覆盖或删除。新报表独立版本、同筛选与原始证据对比，未知保持NULL。物理模型复用现V123/原源及report_audit，不新增平行账簿；通用调整类型、符号/精度、会计归属/审批/DDL待DEC及G2。补源失效、独审、重复冲销、源跨租户、并发授权、冻结前后及退款原事实重放负例，未执行。

本轮PD33-H/E/A/G/C五组，已读取现SkuCost/CostSource/CostAllocation/结算及碰撞Service、V252/V249及退款只读源码摘录、V19/92/112/123约束与7测试类方法；没有逐读所有引用Controller/DTO/SQL或实际HTTP/PG18，没有选择计价/FX/分摊政策，候选路径和版本字段未实现。G03 DESIGN_DRAFTED（运行/签收OPEN），累计3/15设计细化（15/71页）、0/15运行关闭。真实收费/供应商与3PL/Ads/PingPong证据、资金归属、DEC-06/07/08、独立财务签署与G1/G2/G3均待核。76/100、R0 BLOCKED/R1 NOT_RUN、OAuth/出站/写入OFF、realizedNetProfit=null、#104 NO-GO不变。下一组G04财务管理，核本次精确CI后领取。


## 第三十四轮 · PD30-G04 财务管理逐动作精确合同（候选补充）

精确基线 [6e38f322fb64](https://github.com/kunlong-luo/merchivra/commit/6e38f322fb640174d6d93946919aec5a3433b328)，[CI #47268453275](https://github.com/kunlong-luo/merchivra/actions/runs/47268453275) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。复用PD26与[财务规则](../product/finance-rulebook.md)，E现源码、X扩展、N未实现、P2排除；F=/finance/marketplaces/{marketplaceId}，R=F/reports/{reportId}，ST=F/settlements/{statementId}，相对/api/v1。类型沿PD31/33，D精确十进制字符串，原币和正负方向保留，通常NUMERIC(20,6)；银行FX另见PD34-B。当前Owner+Session/CSRF为事实，目标finance.read+field.funds_read及同grant完整source/marketplace/account/order/period/用途，其他动作分别授权；成本/利润/evidence/audit字段不隐含，未知/遮罩不能补0。未签DEC-06/07/08及G1，不过账、不自动转账、不启真实OAuth。候选版本/幂等/分页按PD31；现行接口不假称已有expectedVersion或requestKey。

### FIN-T 财务交易（PD34-T）

E GET F/events 200 Event[]（非Page）：limit:I默认50范围1–100，beforeAt:T?与beforeId:U?须成对；按posted_at/id DESC稳定键集，当前只按tenant/Marketplace、无时间/类别/币种等业务筛选，不提供完整总数/nextCursor；UI不得对首屏过滤后称全量。Event{id:S,marketplaceId:S,sourceFamily:S,eventKey:S,dataOrigin:S,category:S,amount:D,currency:S,postedAt:T,externalOrderId:S?,sourceType:S,reviewStatus:S,reviewedOrderId:S?}。GET F/buckets 200 Bucket[]{dataOrigin:S,currency:S,category:S,amount:D,eventCount:L}为站点全部事件按来源/币种/类别聚合，不是当前列表页统计或已核利润。E GET F/events/{eventId}/breakdowns、/references、/classification-preview沿PD26，父级与叶子不重复加总；未核全量叶子/关联不显示已对账。FinanceController当前无显式no-store，实际全局头待核；敏感响应目标统一no-store。

E POST /finance/manual-events 201 ManualRecord{marketplaceId:U!,eventKey:S!,category:S!,amount:D!,currency:S!,postedAt:T!,externalOrderId:S?,sourceType:S!}；eventKey ASCII首字母数字、后字母数字._:/-，8–200；sourceType同字符集1–120，**实际必填**；externalOrderId空白→null，否则1–160；category六值PRODUCT_SALES/PRODUCT_REFUND/AMAZON_FEE/FBA_FEE/ADJUSTMENT/UNCLASSIFIED，amount允许负/0/正，14整数位+最多6小数，不按category自动改符号；currency三大写字母（非完整ISO目录），postedAt必填OffsetDateTime。V21 MANUAL/MANUAL_UNVERIFIED与SPAPI_FINANCES/LIVE分离，源唯一(tenant,marketplace,family,eventKey)，同事实重放/冲突不得覆盖；同币种同类别也不能合并手工与LIVE。真实Finances写入有授权角色与Seller scope重验，手工路径不赋予LIVE。E POST /finance/events/{eventId}/review 200 ReviewBody{marketplaceId:U!,orderId:U?}，返回{eventId:S,state:S,orderId:S?}；默认REVIEW_REQUIRED投影→MATCHED/UNMATCHED，锁event，订单同tenant/Marketplace，不存在404；已有退款行review时更改或解除订单关联409，须先按ORD-R专项撤回并保留审计，不能绕过V63/121。现upsert关联与append audit同事务，非独立maker/checker，也非不可变归属版本；目标扩展明确decision+reason/expectedVersion并独立复核，不把MATCHED当真实金额或退款COGS核证。V21 review PK(tenant,event)、复合FK与MATCHED iff order非空；V60退款分配另专项，跨站点Service核验保留。

E GET F/classification-rules 200最多500；POST同路径200 RuleBody{sourceType:S!,category:S!}，DELETE /{ruleId}返回失活Rule非物理删除；GET /{ruleId}/audit最近100。Service sourceType非blank≤160并有字符校验，类别以实际allowlist为准；站点锁、revision、ACTIVE/INACTIVE及审计，现upsert直接形成当地解释规则并非批准会计政策，不能改变原始事件；目标分类草稿→独审→生效、旧版本冲突409及报表快照绑定，实际候选权限settings.configure+finance.reconcile+finance.read/field及独立finance.review，不能借分类改变DEC或激活外部授权。X全量筛选与稳定游标绑定筛选/权限版本、来源覆盖与币种分组；目标finance.import vs reconcile vs review分别授权，涉及订单另order.read，退款/客户PII仅必要用途。补签名金额、manual/live重放冲突、父子金额守恒、无sourceType、游标/范围、已有退款撤回、分类历史及独审测试；现未逐核V28 SQL/全部DTO或执行。

### FIN-R 结算对账（PD34-R）

E 两类不同对象：平台报告R与本地声明ST。GET F/reports 200最近50，GET R/lines 200前100（不可全量汇总）、GET R/category-types全量聚合并有类型上限（查询201用于检测>200），expectedRows/actualRows及mappingApproved/bankVerified分别显示；GET R/review为行汇总非独审，GET R/finance-comparison对照reportedNet/reportLinesNet/financesNet及原先PD26覆盖字段，净额相等不证明同订单/方向/叶子/唯一结算归属。报告/文档/行身份不覆盖，source report只读staging，当前无通用用户上传真实平台报告的批准。完整scope/金额及evidence.read，涉及订单另order.read；三金额不是三笔收入。

E POST R/category-comparison-preview 200、POST R/category-mapping-drafts 200接受Mapping[]（1–200）{reportType:{transactionType:S!,amountType:S?,amountDescription:S?},category:S!}；transactionType/amountType≤100，description≤160，非空字段不得blank且字符集[A-Za-z0-9 _./+()连字符]，nullable类型为明确tuple的一部分，重复tuple400；仅PRODUCT_SALES/PRODUCT_REFUND/AMAZON_FEE/FBA_FEE/ADJUSTMENT五类（与FIN-T六类不同，UNCLASSIFIED不允许映射）。V273必须先SOURCE_AMOUNTS_AGREE_UNVERIFIED，人口双方完整且≤30000，按orderRef/category/amount.signum逐桶比较，禁止净额互抵隐藏方向差异；未映射报告行/Finances叶子、未使用映射均阻断，完整映射后才出categoryTotals[]{category,direction:I,reports:D?,finances:D?}；Preview{state,sourceState,currency,unmappedReportRows:I,unmappedFinanceLeaves:I,unusedMappings:I,mismatchedBuckets:I,categoryTotals,mappingApproved:B=false,bankVerified:B=false,ledgerPosted:B=false,realizedNetProfit:D?=null}，blocked时0计数为未评估路径不能称0缺口。V274 canonical有序tuple、null标识、payload≤85000与SHA；GET R/category-mapping-drafts/{mappingSha256}、/preview 200，保存后仍草稿不可变，证据digest结合tenant/mp/report、mapping/source/rules哈希，旧证据不得重新归属。
E GET R/category-mapping-drafts/{mappingSha256}/reviews/{evidenceSha256} 200、POST同基础/request和/approve 200 Reason{reason:S!}（10–500非敏感理由按Service校验）；当前owner资格、精确双SHA及LOCAL_CATEGORY_AMOUNTS_AGREE_UNVERIFIED重验、approval不得是申请者或草稿创建者，精确同actor/reason重放才幂等，异内容/漂移409；V124 PK(tenant,report,mappingSHA)且payload digest CHECK，V125请求/批准复合PK/FK及不同申请批准者CHECK、immutable触发器。Review{mappingSha256,evidenceSha256,state,requestedBy?,approvedBy?,mappingActivated:B,bankVerified:B,ledgerPosted:B,realizedNetProfit:D?}，批准仍不激活分类、不入账；当前此组无/reject端点，不画可用拒绝按钮。候选finance.reconcile保存、finance.submit申请、finance.review独审及原资格不降级；拒绝/激活待独立政策和API批准。
E GET R/source-review 200、POST /request、/approve、/reject 200 Reason，GET /audit/page另audit.read；NOT_REQUESTED派生，PENDING→APPROVED/REJECTED，重开新version、SHA重验，源漂移及非pending409、同人403；V56 PK(tenant,report)，审核者与请求者CHECK、version>0、审计REQUESTED/REOPENED/APPROVED/REJECTED，不能以本地核对替代银行；原Reviewer资格及实际源证据前置保留。当前返回字段沿PD26，不以外层APPROVED推导evidenceCurrent=true。

E GET F/settlements（最近50）、GET F/settlements/page 200 Page<Statement>{items,nextCursor?,hasMore,pageSize}；POST F/settlements 201 Create{reference:S!,periodStart:T!,periodEnd:T!,reportedNet:D!,currency:S!}，reference ASCII 8–160、from<until且实际Duration≤92天（V30 DB CHECK 93日不是应用放宽依据），signed net允许0/负，站点币种须一致否则409；evidenceOrigin=MANUAL_UNVERIFIED，同tenant/mp/reference唯一，重复冲突不能伪称重放。GET ST/candidates（最多100）、/candidates/page，按match rank及postedAt/id键集，候选窗口/币种、LIVE SPAPI_FINANCES及引用线索；POST ST/events/{eventId} 204，无body，锁statement、校验LIVE同tenant/mp/currency，已有同statement幂等、另一statement409；**当前link Service没有直接复验候选查询的期间窗口或reference匹配，不能假称提交拒绝窗口外事件**，现Preview会报告期间异常；候选修正提交前明确期间/归属验证，合法跨期政策例外须单独批准，不依赖前端筛选。DELETE同路径204删除关联而非原event、未关联404并审计EVENT_UNLINKED；候选独立更正授权/原因/版本。V30 UNIQUE(tenant,event)保证单结算关联，复合FK和审计；GET ST/preview 200只读同币签名金额/差额及异常，GET ST/audit及/audit/page；不确认实际到账。补跨期直接POST、同币不同站点、重复关联/并发、未知源与非0、账单三金额方向偏移、映射覆盖/旧SHA/独立批准；测试SettlementReconciliationEngineTest.eventsOutsideDeclaredStatementPeriodAreExceptions/duplicateSourceCannotBeDoubleCounted、SettlementReportComparisonServiceTest.equalTotalsCannotHideOrderReferenceDifferences/netEqualityDoesNotProveGrossDirectionOrLeafCoverage、SettlementCategoryPreviewV273Test.detectsSameDirectionCategoryOffsetDespiteEqualGrossAndNet、SettlementCategoryReviewV276Test.staleEvidenceStopsBeforeWriting/independentReviewerCannotBeMakerOrDraftCreator、SettlementSourceReviewServiceTest.rejectsSelfApprovalAndUnusableRationalesBeforeDatabaseAccess。本轮未运行或复现窗口外写入、未逐核所有报告导入/对比SQL。

### FIN-P 往来款项（PD34-P）

N通用应收/应付/核销，不重复创建PD25-PO-PAY采购付款事实。E采购单/手工回款观察只是来源锚，不能从已收货/结算报告或银行内部复核直接生成已核账款。API-001候选GET /finance/payables、GET /finance/receipts（应收投影与收款事件路径区分待定）、/finance/payments（付款记录）与PO-PAY候选/purchasing/invoices、/payables、/supplier-payments统一领域Service/身份，不开两套写入；GET应收专属路径待批，不以缺失端点假造菜单按钮。候选AccountItem{accountItemId:U,counterpartyType:S,counterpartyId:U,sourceType:S,sourceId:U,invoiceRef:S?,direction:S(RECEIVABLE/PAYABLE),currency:S,originalAmount:D,verifiedSettledAmount:D?,outstandingAmount:D?,dueDate:Day?,state:S,evidenceState:S,version:L}；列表日期/对象/方向/币种/到期/状态/limit/cursor，归属与完整权限先于余额/账龄，账龄基准/到期时区及政策待签；无明确到期或证据时UNKNOWN，不标逾期或已清。
N登记收付候选POST /finance/payments或/receipts 201（形态待签）Register{requestKey:U!,counterpartyId:U!,sourceRef:S!,currency:S!,amount:D! (>0,明确方向),occurredAt:T!,evidenceRef:U!,expectedVersion:L?}；返回Payment{paymentId:U,state,version,originalAmount,currency,allocatedAmount:D?,unallocatedAmount:D?,sourceEvidenceState}。申请核销/冲正动作候选POST /finance/payments/{id}/allocations及同receipts域，Allocation{requestKey:U!,expectedVersion:L!,lines:[{accountItemId:U!,expectedItemVersion:L!,amount:D!}],reason:S!}，候选独立submit/decision（路径与实际执行资格待审批）；同方向、同主体/合法关系、同币种、有明确证据及同grant完整源/目标范围；正金额、分配总额≤资金事件、累计已核≤合法账款，预付/未分配单列；原币不跨币直接核销，若FX另走获批双腿。候选DRAFT→PENDING_REVIEW→APPROVED_UNVERIFIED/REJECTED，已核状态仅EXTERNAL_VERIFIED及POLICY_ELIGIBLE且金额守恒；PARTIAL/SETTLED为核证后派生，不允许手工改状态。并发锁资金事件与账款稳定顺序、版本CAS、唯一source身份/幂等、同事务分配与审计，源不可覆盖/删，反向调整关联原分配并限制未冲余额；错误400/403/404/409沿PD31。finance.import/reconcile/submit、独立finance.review、finance.read+field.funds_read及原purchase/order/field.cost_read按用途；不新增权限或自动付款。现无专属表/正式DDL，复用原始采购/银行事实，候选账款/收付/分配及冲正复合FK、唯一身份和数量金额守恒待G2；补多发票一付款、部分预付、重复凭证/超分、跨主体/站点/错币/撤权/独审，未执行。

### FIN-B 回款核对（PD34-B）

E GET F/bank-payout-imports 200最近50；POST F/bank-payout-imports/{statementRef} 201 consumes text/plain byte[]（非JSON/multipart）Import{id:U,marketplaceId:U,statementRef:S,fileSha256:S,lineCount:I,sourceOrigin:S,importedBy:S,importedAt:T}沿PD26；GET F/bank-payout-imports/{batchId}/entries 200 Payout[]（≤50）；no-store。BankPayoutCsv实际严格UTF-8（可BOM）、LF/CRLF、1–65536字节、1–50数据行，固定7列精确header: entry_id,settlement_id,value_date,currency,credit_amount,withheld_fee,fx_rate；不接受引号/额外PII列/中间空行/控制字符；entry_id、settlement_id、statementRef均ASCII首字母数字后._:/-等8–160，批内entry_id唯一，日期2000-01-01～2100-12-31，币种三大写字母，credit>0、withheld_fee必填≥0、fx_rate可空否则>0，金额最多14整数/6小数，FX parser最多14整数/8小数，但DB NUMERIC(20,8)仅12整数位，候选前置校验统一至数据库可存范围；当前未运行验证超长FX的HTTP错误映射。未知手续费不能擅填0以满足固定格式，缺证不导入为已核记录。禁止导入银行账号、IBAN、姓名或其他隐私；原始文件摘要非独立银行认证。V57批次tenant/mp/statementRef及fileSHA唯一、观察tenant/mp/entryRef唯一、行数约束；V59 tenant+mp+batch复合FK补齐，导入事务同批一致重放，异事实409，状态MANUAL_UNVERIFIED不因复核改变。目标finance.import及read/funds、账户/证据范围，不能用site权限推导所有资金账户。
E GET R/bank-comparison 200 Result沿PD26；实际候选查询LIMIT3，candidateCount是有界歧义检测不是全量，>1即AMBIGUOUS_BANK_ENTRY；重复报告、无记录、源复核未批准/失效、金额缺失均阻断。唯一同币候选时FX为空或1、credit+fee=declaredNet→MANUAL_AMOUNT_MATCH_UNVERIFIED，其他SAME_CURRENCY_RATE_CONFLICT/AMOUNT_DIFFERENCE；异币缺率FX_RATE_REQUIRED（expectedGross/sourceDifference null），有声明率仅比较credit+fee与declaredNet×rate，匹配MANUAL_FX_MATCH_UNVERIFIED，不能作为获批汇率或资金核证。bankVerified/ledgerPosted恒false。
E GET R/manual-bank-review 200 Status{state,comparisonState,requestedBy?,reviewedBy?,version:I,evidenceCurrent:B,bankVerified:B=false,ledgerPosted:B=false}，POST /request、/approve、/reject 200 Reason，同PD34-R；源报告复核与候选唯一性、双方摘要、金额、币种、source review version/evidenceCurrent构成fingerprint。PENDING→REVIEWED/REJECTED，审批actor≠申请人及导入者；接受仅MANUAL_AMOUNT_MATCH_UNVERIFIED（同币），异币匹配不可approve，旧摘要/旧version/非pending409；V58唯一(tenant,payout_entry_id)、报告与payout同mp复合FK、version及独立申请人CHECK，审计同事务；GET /audit/page另audit.read。当前不支持同结算多次到账或多结算一次付款核销；不在页面自动合并候选或显示已到账。X目标PingPong资金事件类型SETTLEMENT_CREDIT/RESERVE_HOLD/RESERVE_RELEASE/FEE/FX_DEBIT/FX_CREDIT/WITHDRAWAL/BANK_CREDIT（名称候选），FundEvent{eventId:U,accountRef:U,issuerRef:S,sourceRef:S,type:S,occurredAt:T,currency:S,signedAmount:D,relatedRef:S?,evidenceRef:U?,state,version}；账户/合法数据获取方式和独立签发者未确认。候选/finance/fund-transfers、receipts与PD34-P核销共享唯一资金事实，转移双腿/多对多分配，逐账户币种守恒、冻结/保留非费用、提款非第二次收入；真实换汇两腿与手续费分别核证，未匹配余额不补0、不同账户不泄漏，资金链不可证则不确认利润。不得凭自述CSV开银行/PingPong真实连接或自动出金。测试BankPayoutCsvTest.rejectsExtraPiiColumnAndDuplicateEntries/rejectsOversizedFilesAndMixedUtf8Invalidity、BankPayoutComparisonServiceTest.classificationIsAlwaysManualAndConservative、BankPayoutManualReviewServiceTest.bankerMakersAndRequestersCannotApproveTheirOwnEvidence；补FX parser/DB精度边界、重复文件/跨站、未知手续费、拆并及唯一核销、撤权/摘要漂移、实际签发主体，未执行。

### FIN-X 汇率管理（PD34-X）

N独立历史汇率API/表及批准政策，E PD34-B declaredFxRate仅人工声明不可直接复用利润折算。候选GET /finance/fx-rates、GET /finance/fx-rates/{id} 200 Page/Rate（与前端/finance/fx不同），Rate{rateId:U,baseCurrency:S,quoteCurrency:S,rateDate:Day,rate:D,sourceRef:S,sourceVersion:S,policyVersion:S,precision:I,roundingMode:S,state:S,version:L,approvedBy:S?}；列表币对/日期/来源/状态/版本，详情来源原文引用及适用时间轴；候选POST同路径201 Draft{baseCurrency:S!,quoteCurrency:S!,rateDate:Day!,rate:D!,sourceRef:S!,sourceVersion:S!,policyVersion:S!,requestKey:U!,reason:S!}，必须不同币对、正数、无科学计数及隐式1；精度/舍入/日期/来源allowlist待DEC-08，不套用手工银行8位声明。提交/批准/停用独立命令路径待签，DRAFT/PENDING_REVIEW/APPROVED/RETIRED为候选，独立审核、固定来源摘要、审批版本及适用期；更正追加新版本不覆盖旧报表；未批准/缺率/日期不符返回NULL与reason，不自动前推节假日或取实时值。finance.read/import/review仅API-001候选组合，具体汇率写/审批范围须IAM批准，不从settings.configure或普通财务导入推导；成本/利润/资金字段按用途分别授权。
候选展示折算{originalAmount,currency,convertedAmount:D?,targetCurrency,rateRef:U?,policyVersion:S?,state,roundingResidual:D?}，定义1 base=rate quote，逆向必须按获批反向政策及精度，不同时直接累加双币报表；例如合成USD100与假设7 CNY/USD表示同一事实CNY700，不是两笔收入；不是实际汇率。实际FX损益需要真实双腿、费用、确认日期及获批政策，银行差额不能反推成已获批率。物理候选唯一币对+日期+来源+版本、原币不覆盖、引用冻结rate版本，新增DDL待G2；补方向、舍入/负数、缺率、历史版本、日期时区、独审、双视图守恒，未执行。

### FIN-C 期间结账（PD34-C）

N正式关账/重开；E ProfitReportJob与现成本/退款/结算/证据readiness均只读或报表计算，不是关账，沿PROF-E及PD33。候选GET /finance/periods、GET /finance/periods/{id} 200；Period{periodId:U,scopeVersion:S,marketplaceRefs:U[],startDay:Day,endExclusiveDay:Day,timezone:S,currency:S,sourceManifestRef:U?,policyVersions:S[],reportVersionRefs:S[],missingEvidenceCount:L?,holdCount:L?,status:S,version:L,requestedBy:S?,approvedBy:S?,closedAt:T?}；期间范围/币种/状态筛选，timezone IANA及边界获批后转换UTC，跨币独立或批准折算，不默认自然月/时区；完整授权才展示全期覆盖，未知缺口计数NULL。候选POST /finance/periods创建草稿及/{id}/submit、/{id}/close、/{id}/reopen、/{id}/corrections与recompute（具体命令形态/审批流程待批准，未实现），Create{scopeVersion:S!,marketplaceRefs:U[]!,startDay:Day!,endExclusiveDay:Day!,timezone:S!,currency:S!,requestKey:U!,reason:S!}；变更{expectedVersion:L!,sourceManifestRef:U!,policyVersions:S[]!,requestKey:U!,reason:S!}，独立申请/批准、不可重叠的已关账范围待G2约束。OPEN→PENDING_REVIEW→CLOSED，重开先REOPEN_PENDING经独立批准生成新期间版本；拒绝保留原版本/状态审计，后到事实触发缺口/候选更正而非自动改写。close须finance.close及独立finance.review，reopen须finance.reopen和独立审批，完整原始订单/费用/退款COGS/库存计价/结算/资金与字段权限；当前G1/DEC-06/07/08、真实外证未齐，正式动作默认禁用，不能以无hold局部聚合或报表job成功判定CLOSED。冻结清单固定范围、源版本/epoch、政策、来源摘要、汇率与报表快照；提交时事务复核全范围变化，旧版本/待审/不完整/重复409，审核失败保留旧事实。物理候选期间/版本/源清单/审批/重开及审计、有效区间排斥与锁待G2，不重复现report job事实；不创建会计总账。补跨时区、重叠、后到事件、并发/撤权、部分覆盖、退款跨期、旧报表可复算、G1阻断，未执行。

### FIN-L 会计总账（PD34-L）

P2排除，不设计首发可用按钮/接口/DDL或额外权限码，不纳入本次6个可用目标页面。保留PD26概念科目、分录、借贷、原币及本位币、期间锁、冲正/审计；未来必须获批范围、会计专业政策和独立测试，V91/V92、匹配、报表或内部批准不自动生成会计凭证。验收仅验证首发菜单/路由无虚假入口、不会通过权限绕开或误报已支持总账；将来另立P2任务。不得因本轮覆盖FIN-L边界而宣称会计功能完成。

本轮PD34-T/R/P/B/X/C/L七组（其中FIN-L为P2排除），静态复核交易/分类、结算/报告及V273–276、银行CSV/对比/审核源码摘录、V21/30/56/57/58/59/124/125约束及8测试类方法；未逐读所有分类/报告/审计DTO及SQL，未验证实际HTTP或运行新测试；未接通PingPong/真实银行或选定汇率/账期政策，未批准候选路径、权责及DDL。G04 DESIGN_DRAFTED（运行/签收OPEN），累计4/15组、22/71页规格覆盖（含1个P2排除）、0/15运行关闭。真实签发、资金归属、退款COGS、DEC-06/07/08与G1/G2/G3仍待核。76/100、R0 BLOCKED/R1 NOT_RUN、OAuth/出站/写入OFF、realizedNetProfit=null、#104 NO-GO不变。下一组G05利润报表，核本次精确CI后领取。


## 第三十五轮 · PD30-G05 利润报表逐动作精确合同（候选补充）

精确基线 [faa7d29b4716](https://github.com/kunlong-luo/merchivra/commit/faa7d29b4716f0d1f6b246643522a2dd2768de7b)，[CI #47269470795](https://github.com/kunlong-luo/merchivra/actions/runs/47269470795) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。沿PD24/31/33/34与[财务规则](../product/finance-rulebook.md)，保留PROF/PROF-D/PROF-P/PROF-I/PROF-E五个四字菜单，不新增重复订单/SKU利润页；PROF-D维度切换。F=/finance/marketplaces/{marketplaceId}，J=F/profit-reports，P=/purchasing，路径相对/api/v1；E现源码、X扩展、N未实现，D精确十进制字符串，非JS浮点计算。候选完整权限profit.read/report.read、field.profit_read以及原order/finance/cost/read、field.cost_read/funds_read、evidence.read按实际范围和用途，完整同grant匹配每项必要动作；report.run不隐含导出，report.export/download不隐含利润/源字段；现Owner/Session/CSRF不变，不能把90码宣称已执行。禁止未知→0、币种混加、局部page冒整期、未核敏感度冒实际利润、手工或银行转移冒收入；任何获批实际管理利润需DEC-06/07/08、G1、真实费用/资金/退款COGS，当前realizedNetProfit=null。完整DTO无已批准遮罩时拒绝；区分真实不存在、未采集、缺权限、冲突、未核、明确零（仅有证），不用缺值算排名、利润率或同比。现有接口不假称已有expectedVersion/细粒度grant。

### PROF 利润总览（PD35-O）

E GET F/cost-profit-readiness 200 no-store按既有Controller合同，输入periodStart:Day!,periodEndExclusive:Day!,beforeDate:Day?,beforeId:U?；Service要求半开区间1–366天、cursor成对且date在窗口内，400无效；站点不可见404；SQL business_date DESC,id DESC LIMIT51，展示50源，buckets/evidenceBarriers基于整期而非页。Page{marketplaceId:S,periodStart:S,periodEndExclusive:S,buckets:Bucket[],sources:Source[],hasMore:B,nextBeforeDate:S?,nextBeforeId:S?,evidenceBarriers:EvidenceBarriers,categoriesWithoutVerifiedExternalCoverage:S[],fullCostCovered:B,bankReconciled:B,realizedNetProfitVerified:B,realizedNetProfit:D?}；Bucket{category,currency,sourceCount:L,independentlyReviewedMetadataCount:L,claimedAmount:D,reviewedUnverifiedAmount:D,approvedUnverifiedAllocationAmount:D?,approvedUnverifiedUnallocatedAmount:D?,sharedLineSourceCount:L,externallyVerified:B,allowedToDeductFromProfit:B}；Source{sourceId,businessDate,category,currency,claimedAmount,metadataReviewState,activeAllocationState,approvedUnverifiedAllocationAmount?,approvedUnverifiedUnallocatedAmount?,localIdentityStatus,approvalHeld,linkedSettlementLineCount:L,sharedSettlementLineCount:L,localAttributionStatus,localAttributionReasonCodes:S[],frozenIdentityCount:L,missingCaptureCount:L,independentReviewAuditComplete,externallyVerified,allowedToDeductFromProfit}；EvidenceBarriers含sourceCount、metadataReviewPendingSourceCount、noSettlementAssociationSourceCount、missingFrozenCaptureSourceCount、sharedSettlementLineSourceCount、pendingLineReviewSourceCount、missingLineAuditSourceCount、multipleLineClaimsSourceCount、externallyUnverifiedSourceCount（L）、blockerCodes及eligibleForV162OrV64Profit。现全部外核/利润资格未取得；没有结算关联是诊断信号，不要求每笔实际独立运输或采购费用必有Amazon结算行。365/366日成本诊断不等于V64支持年度利润。目标有权完整scope的独立费用覆盖卡，不以有记录比例当金额覆盖或把CLAIMED与APPROVED_UNVERIFIED相加重复扣费。

E V188 GET F/cost-waterfall-preview/{jobId} 200 no-store；先 scoped V64 status + V194 profitBaselineAllowed，失败409；REPEATABLE_READ内组合冻结订单捕获与当次V91/V92/V165/V168/V186/V187本地成本读，不是全源冻结。Preview含marketplaceId,reportJobId,periodStart,periodEndExclusive,currency,ruleVersion,dateBasis,sourceSnapshotBasis,jobState,totalOrders:I,eligibleOrders:I,blockedOrders:I,manualCostSourceCount:L,potentialCollisionSourceCount:L,sharedSettlementLineSourceCount:L,eligibleSignedSales:D?,eligibleSignedAmazonFees:D?,eligibleSignedFbaFees:D?,eligibleProvisionalCogs:D?,eligibleContribution:D?,approvedUnverifiedLocalCostExposure:D?,unverifiedCostSensitivityContribution:D?,sensitivityState,costLines[],categoriesWithoutSourceClaims[],blockerCodes[]及financeFeesExcludedFromAdditionalCosts、additionalCostExternallyVerified、accountingPolicyApproved、refundCogsReversalVerified、fxConversionApproved、bankSettlementVerified、ledgerPosted、realizedNetProfitVerified、realizedNetProfit。CostLine按category/currency/primaryDimension与sourceCount、approved/pending/unassigned/missingApprovalAudit计数、claimedAmount、approvedUnverifiedAllocatedAmount?、approvedUnverifiedRemainderAmount?。只有完整订单基线、同原币、实际有来源、无本地碰撞、所有已观察来源分配与审核完整且无剩余时输出UNVERIFIED_COST_SENSITIVITY_ONLY，算术为已知贡献−批准未核分配，不是实际利润；即使缺八类之一仍可能给敏感度并带缺口，不能以此称全成本。状态ORDER_FINANCIAL_BASELINE_INCOMPLETE/ADDITIONAL_COST_SOURCES_UNKNOWN/MIXED_ORIGINAL_CURRENCY_BLOCKED/CROSS_SOURCE_COLLISION_BLOCKED/V92_UNVERIFIED_COST_DISTRIBUTION_INCOMPLETE时敏感度NULL；Controller前置V194可直接409。dateBasis=V64_ORDER_UTC_V91_COST_SOURCE_BUSINESS_DATE，sourceSnapshotBasis=V64_IMMUTABLE_ORDER_EXTRACTS_V91_V92_V165_V168_LIVE_READ；UI分别显示观察/捕获时点及口径，不把V188实时成本叠层当冻结CSV。目标X总览指标DTO（路径待批准）scope/period/timezone/currency/sourceManifest/policyVersion/coverage/blockerCodes、netSales?、actualCogs?、refundCogsReversal?、grossProfit?、knownContribution?、expenses[]、actualOperatingProfit?、profitMargin?；每值附state/provenance，分母非正或不完整利润率NULL，按获批同一口径比较。财务公式以rulebook为准，不另立公式或选择DEC；禁止双扣签名负费用、资本化成本和期间费用同时计入。测试PeriodProfitWaterfallV188Test.fullCostWaterfallIsArithmeticSensitivityNotRecognizedNetProfit/zeroOrdersOrUnknownExpenseIsNotZeroRealCost/localCollisionAndOtherCurrenciesBlockProfitProjection，补实时成本变化与冻结基线区别、全期分页一致性、无权字段、缺类别仍阻断实际利润。

### PROF-D 利润明细（PD35-D）

E GET F/orders/{orderId}/contribution-preview 200 no-store OrderContributionEngine.Preview{readiness:S,currency:S,reviewedEventCount:I,pendingOrderLinks:I,signedSales:D?,signedAmazonFees:D?,signedFbaFees:D?,provisionalUnitCost:D?,estimatedContribution:D?,financialSourceComplete:B=false,bankSettlementVerified:B=false}。provisionalUnitCost字段实际承载OrderCostEngine.provisionalCost（订单参考成本合计，不能标为单件成本）；条件参考COGS_READY_PREVIEW、同币、无截断、无待匹配、已有RECONCILED_UNVERIFIED审过LIVE来源且含PRODUCT_SALES；reviewed≤100且eventId唯一。计算signedSales+signedAmazonFees+signedFbaFees−provisionalCost，费用符号原样（不可再减负费用），不使用Orders估算销售额或银行/报告重复加。存在退款、调整、未分类、跨币、缺成本/收入/关联时金额全部NULL，readiness为UNIT_COST_NOT_READY/SOURCE_RESULT_TRUNCATED/ORDER_LINKS_AWAITING_REVIEW/NO_REVIEWED_LIVE_FINANCES/FINANCES_CLASSIFICATION_INCOMPLETE/CURRENCY_MISMATCH/REFUND_COST_REVERSAL_UNVERIFIED/ADJUSTMENT_ATTRIBUTION_UNVERIFIED/UNKNOWN_FINANCES_CATEGORY/PRODUCT_SALES_NOT_REVIEWED等；成功仅REVIEWED_SOURCE_CONTRIBUTION_PREVIEW，不是实际净利。候选详情回钻订单、原始财务事件、批次/参考成本、缺证原因，退款成本沿PD33-G，未知不是亏损0。

E GET F/sku-profit-preview 200 no-store输入after:Day!,before:Day!,offset:I默认0，UTC订单创建时间窗口[after,before)，1–92日、after≥2000-01-01、before≤当前UTC日+1，offset 0–3000且30倍数，否则400。LIVE order按order_time/id ASC，LIMIT31 OFFSET，PAGE_SIZE=30指订单而非SKU；periodTruncated=hasMore||offset>0，末页也不是整期。Preview{periodAfter,periodBefore,timezone=UTC,offset,pageSize,hasMore,periodTruncated,unverifiedAdsSpendReference:D,unverifiedAdsRecordCount:L,adsSourceOrigin=MANUAL_UNVERIFIED,totals,skuRows[],orders[]}；Totals{scannedOrders,eligibleOrders,blockedOrders,multiSkuOrders,sourceEvents,currency,sales:D?,amazonFees:D?,fbaFees:D?,cogs:D?,contribution:D?,completePeriod,financialSourceComplete,bankVerified,ledgerPosted}；SkuRow{sku,orderCount:I,units:I,currency,sales,amazonFees,fbaFees,cogs,contribution}；OrderRow{orderId,externalOrderId,orderedAt,sku:S?,units:I,readiness,currency,reviewedEventCount:I,sales?,amazonFees?,fbaFees?,cogs?,contribution?}。即时页只读REPEATABLE_READ，每页不同读时点，OFFSET跨页可能漂移；不可拼接宣称冻结全期。manual Ads为整个日期窗口同币人工金额及计数，不是当前页费用，跨页不可重复加；count=0的COALESCE 0表示未观察记录而非实际广告零。单SKU完整映射才归属全订单，多SKU须MultiSkuContributionService独立Finances item分配及金额守恒，缺/旧/不平衡则MULTI_SKU_UNALLOCATED或具体阻断，不把订单额重复给各SKU，SKU orderCount之和不等于唯一订单数。完整同币、费用/成本/利润字段及各订单/共享SKU范围，X统一订单/SKU/ASIN/店铺站点维度与筛选、服务端全期聚合和ASIN历史映射，非SKU名称直接拼接；ASIN或其他scope不完整不冒称全店结果。E 同路径/export.csv 200 UTF-8 BOM，attachment merchivra-provisional-sku-profit-page.csv，实际重新计算当前页而非冻结所见页面，行粒度ORDER（不是SKU汇总表），含日期/offset/hasMore、readiness及false flags，不含实时净利润；候选明确按钮“导出本页订单”，用户需要完整历史报告转PROF-E，禁止未核或实时导出冒历史复现。测试OrderContributionEngineTest.signedFeesDoNotGetSubtractedTwice/refundsRequireInventoryCostReversalEvidence/duplicateFinancialEventCannotIncreaseContribution；SkuProfitPreviewServiceTest.rejectsBadDateAndUnsafeOffsetWithoutQueryingSources；SkuProfitMultiSkuTest.approvedMultiSkuIsCountedOnceAndBothSkuRowsConserveAmount/pendingMultiSkuDoesNotLeakPartialSkuAmounts。补即时导出与页面竞态、末页、offset3000、跨币/ASIN映射/授权、真实零与未知。

### PROF-P 期间损益（PD35-P）

X经营损益及资金流分别投影，E V64冻结订单贡献（PD35-E）与V188敏感度（PD35-O）、F/period-refund-profit-guard/{jobId} 200 V211只读检查、F/bank-payout-imports、R/bank-comparison等现有回款对照（PD34-B），不将其拼成正式利润表。V211明确posted_at UTC退款与order_time UTC cohort两个时间轴，旧订单当期退款、当期订单窗口外退款、无匹配/多匹配事件、重叠其他job、重复订单及V210全订单退款核验均为阻断或诊断，refundAdjustedContribution/realizedNetProfit不自动确认；原退款一次性扣减与真实成本回转独立，不按订单日期隐藏后到事实。候选期间ReportView{scopeId,fromDay,toExclusiveDay,timezone,currency,periodGranularity,metricDateBasis,sourceManifestRef,policyVersion,knownContribution:D?,actualProfit:D?,expenseBuckets[],unallocatedAmounts[],coverageState,blockerCodes}；资金CashView按真实结算/保留/收款/FX/提现/银行事件及归属（PD34-B），另field.funds_read，不以提款作为第二次销售收入；业务日期、订单时间、退款发生、结算及到账各自明确，不合计不同时间轴。X日/周/月/年度与跨店，日期窗口/站点/币种选项必须由完整已批准聚合支持才开放。超过92日或5000订单/1000 SKU限额时分段只为候选，不能简单拼多个job或为同日超限无限重试；manifest需明确各站点及不交叠的UTC窗口、冻结订单/原事件身份唯一、政策/版本/原币/FX一致、所有分段成功且完整资格、重叠或遗漏/版本漂移拒绝；同一日超限需新经批准稳定cohort分页合同而非现日期分割。期中成本/退款/到账按各实际时间轴与唯一事实去重，跨期归属待DEC。年度缺段或任何一站不可见则标不完整，不以0补齐；不允许把部分损益当年利润，也不替代FIN-C正式关账。候选报表导出复用PROF-E，统一DTO和路径待批；实际损益、资金核证及双币未实现。测试PeriodRefundProfitGuardV211Test.twoPeriodsTwoCurrenciesAndRepeatedSnapshotAreNeverExtraProfit/orphanAndOutOfCohortRefundSourcesMustNotDisappearFromPeriod/afterSnapshotRefundChangeDisablesWholePeriodEvidence，补跨站/段遗漏/重叠/同日超限、晚到退款/资金拆并及历史版本。未执行。

### PROF-I 库存报表（PD35-I）

E GET P/warehouse-stock/page 200 Page<Stock>{items,nextCursor?,hasMore,pageSize}，warehouseId:U!、limit:I默认50、search:S默认空、cursor:S?，Stock{warehouseId:S,productSkuId:S,internalSku:S,recordedReceivedQuantity:L,onHandQuantity:L}；GET P/warehouse-stock/item?warehouseId=U&productSkuId=U精确数量读取，不从分页遗漏推断0。E GET P/released-lots/warehouses/{warehouseId}/positions/page 200 Page<Position>，limit默认50、cursor可空、绑定tenant+warehouse；Position{id:S,receiptId:S,warehouseId:S,productSkuId:S,binId:S,binCode:S,lotCode:S,placedQuantity:I,remainingQuantity:I,expiryDate:S?,createdAt:T}；GET P/released-lots/receipts/{receiptId}/allocation提供accepted/placed/remaining数量；数量事实不等同金额或全部FBA库存。以上实际no-store分页，精确search/库存游标/其他DTO限制按原INV/PO合同（本轮未逐核）；E F/purchase-receipts/{receiptId}/cost-composition-candidate沿PD33-G，只是候选收货成本，不能直接乘仓库总数量当实际库存价值。目标N/X统一库存价值查询（路径待批准）InventoryValuation{warehouseId,marketplaceId?,productSkuId,lotId?,asOf:T,stockKind:S,quantity:L?,currency:S?,purchaseBasis:D?,landedCostCandidate:D?,verifiedValue:D?,valuationState,sourceVersionRefs[],policyVersion:S?,blockerCodes[]}，库存类别明确本地/在途/FBA可售/不可售、归属和同一实物转移去重；不能把PO未到货当已收资产或把FBA在途与本地库存重复计入。当前stock为观察时点数量，历史日期快照无现通用API，不用当前余额填历史；候选历史通过已批准完整流水/批次清单冻结并验证起始余额、转移两腿、退货/报废及数量守恒，缺证UNKNOWN。DEC-06未选FIFO/移动平均/实际批次，物理拣货不等于财务计价；原币购入及实际头程组件分列，未签FX不跨币合计，资金占用与实际应付另FIN-P；报表权限report.read+inventory.read+purchase.read+cost.read+field.cost_read及全部仓/SKU/收货/来源范围，字段和用途另审，实际价值NULL。候选物理模型复用warehouse ledger/position/receipt及V19/V112/V117/119/V113，不建平行库存账；全量快照/历史估值、精确金额算法及DDL待DEC/G2，导出权限同PROF-E。测试锚点ReleasedLotPositionsPageV133Test、ReceiptCostCompositionV249Test（PD33-G）；补跨仓转移、在途重复、未知初始余额、历史变更、部分权限、成本原币/批次与报表守恒，未执行。

### PROF-E 报表导出（PD35-E）

E POST J 200 Create{requestKey:U!,after:Day!,before:Day!}（同PD35-D日期约束）；actor/key必填，tenant/mp/key重放同窗口返回原任务，异窗口409；REPEATABLE_READ冻结LIVE订单id及cohort_position、初始同币manual Ads观察（不是真实扣费），最多5000订单（创建>5000→422）；创建检查当前READY/RETRY/PAUSED数≥3→409，但源码为COUNT后INSERT、未见串行化站点锁，不能保证并发严格3，需PG18并发负例/候选锁；不改变当前限额。空cohort直接SUCCEEDED，不能显示实际利润0或导出已核财务。GET J 200 Job[]最近20；Job字段沿PD24（manualAdsCount:L、total/processed/eligible/blocked/retry:I、createdAt/completedAt?、failureCode?、manualAdsReference:D、cohortFrozen=true、globalSourceSnapshot/financialSourceComplete/bankVerified/ledgerPosted=false）。V62唯一tenant/mp/requestKey、0..5000订单、窗口92天、状态READY/RETRY/PAUSED/SUCCEEDED、completed_at与成功一致、processed=total才可成功；order state PENDING/ELIGIBLE/BLOCKED、cohort position 0..4999唯一、job/order同tenant FK及sku父行FK/行算术；V103防删job/订单、冻结捕获后禁止变更/迟到SKU，audit append-only；V104版本化capture pair、V105修复NULL绕CHECK，不回填历史旧摘要。

E POST J/{jobId}/step 200无body：FOR UPDATE SKIP LOCKED、REQUIRES_NEW/REPEATABLE_READ每批最多10订单、原子写捕获order/SKU及进度审计；失败整批回滚再记脱敏SOURCE_CONFLICT/BATCH_EVALUATION_FAILED，retry最多5、前4次RETRY（1–4分钟scheduler delay）、第5次PAUSED；成功批次清retry，状态READY或SUCCEEDED。**实际step在PAUSED/SUCCEEDED或已被锁时可无操作后返回当前状态，不假称409或成功推进；manual step不检查next_retry_at，自动scheduler才按到期选任务**。候选UI只显示合法推进按钮、并发状态重读、重试限制由服务器实施。最后批次distinct SKU>1000触发内部422、被step捕获为失败重试/暂停，不是创建或step必然HTTP422，必须显示SOURCE_CONFLICT及需缩短窗口的有证提示；不可重复resume假装解决超限。E POST J/{jobId}/resume 200仅PAUSED→READY清retry、failure、next_retry，其他状态409；锁竞争可能查无行404，目标区分冲突待改。现无主动取消/删除/覆盖完成任务的API。ProfitReportScheduler仅配置scheduler-enabled=true启用，default delay15秒且initial15秒、每tick due(3)，只推进已有任务；不是自动新建每日/月度报告。due检查active tenant/时间但未见创建者/当前grant完整复验，目标任务委托/权限revision、同上下文以及执行/提交/导出重验，停用/撤权后禁止旧任务提交；不能将Owner会话授权永久传给worker，实际运行竞态待验。

E GET J/{jobId}?offset=I默认0，0..5000且100倍数，否则400；Report{job,totals,skus,orders,orderOffset,hasMore}，order page 100（LIMIT101），totals整期字段沿PD24；GET F/capture-verification/{jobId} 200 Summary{capturedOrders:I,locallyVerifiedOrders:I,historicalLegacyOrders:I,fingerprintMismatchOrders:I,pendingOrders:I,localEvidenceComplete:B,profitBaselineAllowed:B,blockerCodes:S[]}。V194从冻结行重新计算V1 order/SKU fingerprint、SKU逐订单金额守恒、cohort/状态/数量一致、拒绝legacy、mismatch、pending；SKU行校验上限100000，超限409。profitBaselineAllowed必须local complete+SUCCEEDED+total>0+无blocked+eligible=total，才出整期Totals金额及SKU rollup（最多1000）。**不通过时Totals金额全部NULL、skus空，仍返回冻结订单行（含该行捕获金额/状态），不能把这些行在前端汇总绕过全期门禁；目标界面诊断与可用整期结果明确分开**。V194局部完整仅说明本地捕获一致性，不认证第三方费用/退款/银行或保证全源同一时间。GET J/{jobId}/audit 200最近100 Audit{action,processedOrders,failureCode?,occurredAt}，audit.read独立。即时冻结cohort与按批capture不同时间；历史快照不可编辑，重算新requestKey/新job，新旧独立版本关联候选。

E GET J/{jobId}/export.csv 200 UTF-8 BOM，attachment merchivra-period-contribution-snapshot.csv，实际双前置SUCCEEDED及V194 profitBaselineAllowed，任何legacy/mismatch/pending/blocked/空cohort失败409；不是“所有SUCCEEDED都可导出”。只读REPEATABLE_READ从冻结report各页，不重新取实时Finances；同CSV含kind SKU及ORDER两种粒度，不能跨kind合计双算，固定17列，含原币、签名销售/费用、provisional_cogs、estimated_contribution、UTC期间、extract_sha256、financial_source_complete/bank_verified/ledger_posted=false；null空cell，文本引号转义/首字符=+-@前置apostrophe及CR/LF/tab替换，需补前导空白/控制字符/表格软件注入边界与数字类型兼容测试，不声称覆盖所有CSV注入。当前下载是会话Owner读取，目标report.export+report.download及完整源/利润字段、任务scope和授权版本重验、下载审计另待实现；不将静态按钮禁用代替API。候选导出清单{reportId,jobId,scopeVersion,filterDigest,cohortManifestRef,captureRuleVersion,sourceCutoffs,policyVersions,originalCurrency,kind,coverage,generatedAt,checksum,downloadExpiry?}，固定快照与文件身份、复算/审计、保留/过期策略待签，无新公开下载URL或xlsx API。日报/月报/年度自动计划为候选，不能改变现15s worker逻辑。测试ProfitReportJobServiceTest.rejectsInvalidDateWindowsAndUnboundedFuturePeriodsBeforeDatabaseAccess/exportRejectsUnfinishedJobsAndNeverQueriesLiveFinances、ProfitCaptureFingerprintV194Test.legacyOnlyHashNeverBecomesNewEvidence/interruptedAndBlockedCohortsCannotYieldProfitBaseline、ProfitSnapshotImmutabilityV193Test.allFourV64FinancialEvidenceTablesHaveDatabaseMutationGuards；补并发3活跃、5001/1001SKU、SKIP LOCKED/手工retry、worker撤权/暂停、空cohort/旧摘要导出409、两种kind/即时导出区别、CSV注入、同日超限/冻结复算、真实PG18。

本轮PD35-O/D/P/I/E五组，静态核对订单贡献/多SKU/即时页、V188/V194/V211及V64 job/CSV/调度、库存数量入口、V62/103/104/105约束及8测试类方法；未逐读所有来源/DTO/SQL/权限运行，未执行新测试。G05 DESIGN_DRAFTED（运行/签收OPEN），累计设计5/15组、27/71页规格覆盖（含FIN-L P2排除）、运行关闭0/15；纠正step非活动状态无操作、导出V194完整资格、SKU即时页ORDER粒度、1000 SKU及并发活跃限额/旧worker授权缺口。候选统一利润/估值/年度清单及实际政策/DDL待签，不提前重构。76/100，R0 BLOCKED/R1 NOT_RUN、OAuth/出站/写入OFF、realizedNetProfit=null、#104 NO-GO不变。下一组G06店铺管理，核本次精确CI后领取。
