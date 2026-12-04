# UX-001 / UX-002 · 导航与页面状态参考

**现行候选导航总纲 / 非实现清单**。前置 UX-001/UX-002 为历史参考；第二十三轮唯一菜单字典与共用合同保留，PD24–29前序补充及PD31–45精确合同已按下方索引拆分。历史检查点不代表当前运行或签收；具体动作以各G组精确候选为准，差异待复核，不擅自批准。实际 Next.js 页面以 [根设计规范](../../DESIGN.md)、[当前事实](../current-status.md) 和 [现行计划](../roadmap/current-plan.md) 为准。不得把原草图的页面、指标、移动端优先级或计划中的交付物解释成当前实现或批准决策。真实净利润未知，不因显示而确认。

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
- 列表 L：标题与说明→必要指标（带时间、币种、完整度）→筛选工具条→批量操作（仅已授权行）→服务端分页表→详情抽屉。默认每页20、可选50/100为通用目标候选；现有API的limit/default/上限以模块精确合同为准，服务端未支持不得冒充可配置，排序稳定（业务时间+唯一ID），不得将前100条当全集。默认本业务最近30天（无日期对象不限），默认全部授权scope内状态；日期按站点时区且明确时区；查询词trim、拒绝控制字符；清空恢复默认，URL保存非敏感筛选。行点击只查看详情；按钮执行独立动作。表格列顺序以下面规格为默认候选，实际DTO/类型见各模块精确合同；未定位/冲突项保留候选、实施逐动作验收。
- 详情 D：基本资料、明细、关联对象、状态/审计时间线、证据质量；原始来源只读；跨对象回钻重验。复杂编辑/审批用独立路由或对话框，不在窄抽屉堆叠大型表单。表单注明必填、默认、版本；实体ID由受权选择器提供；金额十进制原币、数量按合法单位，非负/符号按事件类型校验，不自动四舍五入或填0；提交防重复、幂等键、冲突409重新读取不覆盖、取消不写、离开未保存提示。确认含对象/范围/影响/原因，执行结果回读；取消不回滚已提交事实。
- 权限：下表列的是候选最小动作，读权限始终附加，实际精确AND/动态分支/源资源/字段/独立审核以API-003及IAM-001为准；不以本表放宽。金额字段按 field.cost_read/funds_read/profit_read；PII默认不返回；无批准DTO投影则拒绝而非先拉全量再前端隐藏。导出需report.export、下载需report.download与底层权限/字段，逐次重验；独立审核不自审。无操作权限隐藏或无泄漏禁用，状态不适用禁用并解释。
- 全页状态：未配置展示本页独立空态+有权配置CTA；空数据显示0条但未知金额为UNKNOWN/null，禁止零值替代；LOADING保留布局，ERROR带requestId/重试；REDACTED与UNKNOWN区分；PARTIAL/STALE标来源截止与覆盖；租户撤权清除缓存、选择、表单、下载，旧标签页/任务不重新归属；无权不请求业务数据、不暴露统计。网络失败不提示“身份无效”。中英切换不改变URL/时区/金额或未保存数据。桌面与窄屏、键盘focus/读屏、横向表格、长文本与溢出逐页验收。
- 记号：下表均为目标页面ID及候选路径（相对根）；FR列省略FR-；L=列表+上述D详情，W=分析工作台+回钻，F=受控表单/配置。E=API-003已有静态入口（给出代表method/path或精确Controller名，非运行/全字段/逐按钮覆盖），X=现有能力需扩展，N=待定位或新增设计；无E的动作不能假装可执行。mp=marketplaceId；API路径相对/api/v1。每行状态名称为目标显示语义，不等于已实现枚举；状态机、字段类型/必填/错误码及逐按钮精确method仍需下一轮逐域签收。

### 3. 逐页面初版功能清单（唯一候选四字菜单字典；具体动作见模块精确合同）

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

横切 FR-UI-01、FR-API-01 适用全部页面；完整74 FR归属以RTM为准。订单/FBA/FBM，库存出入库/调拨/盘点、利润不同粒度、资金流/损益为受控预设或子路由，必须显式标题、筛选与查询条件；不能借此复制事实或返回同默认内容。导出任务跨模块统一投影，入口深链同一任务。表格列、路由及默认时间/页大小为本轮设计决定，需维护者评审；未验证实际字段、完整状态机及所有按钮请求，此前逐核心页展开任务已覆盖15组，当前静态复核及未关闭差距见RTM PD47；未签收前不原型/重构。

### 4. 页面验收与交接

- 每页至少有：已授权正常/未配置/空/错误/无权/撤权/部分与过期（适用）截图及语义断言；以标题、表格列、mock fixture专属实体、网络调用、无无关组件验证菜单切换，不能只查URL/高亮。尤其 /core、/catalog、/orders：空站点下三个不同标题、独立空态与按钮，配置仅有权链接；非Owner按授权目标设计，不沿用静默回退。刷新/深链/前进后退/多标签切换重验；未知路径404。
- 表单：逐必填/格式/合法值/边界/版本/重复提交/CSRF/错误回滚；审批验证maker≠checker且底层权限完整；批量动作全范围预检，不静默跳过未授权对象。金额权限缺失不请求原DTO，UNKNOWN非0；真实利润缺口不因原型或导出变为数值。
- 原型交接门禁：所有首发页字段名、类型、单位、可空/默认、枚举、按钮→精确method/path→权限→错误码→验收ID逐项签收，RTM与API-003关联；待建API单独登记不混实际。先核心页面（商品/订单/库存/利润），再采购物流、财务证据、广告、运营数据、IAM，最后审查整体导航、重复文档与维护者评审。确认后才制作高保真，原型通过后才重构Next；不实施业务或开启真实OAuth。
- 本轮静态核对3个Next入口文件及现有API/FR/IAM索引；未完成逐子组件、逐按钮精确API/DTO、浏览器、PG18或原型验收。AC-ARCH及AC-PD仍NOT_VERIFIED；PRODUCT-DESIGN-01 IMPLEMENTED_PENDING_VERIFICATION。生产#104 NO-GO、R0 BLOCKED、R1 NOT_RUN、realizedNetProfit=null。

## 精确合同索引（PRODUCT-DESIGN-01）

71个唯一候选页，15组；FIN-L会计总账唯一P2隐藏排除，不作为首发页。此表只导航，唯一菜单ID/路径/中文名称仍见上方字典，具体字段/动作/权限/错误/证据见各组文件。前序PD24–29见[历史详细补充](page-contract-baseline.md)；保留独有布局/交互候选，冲突以一致性复核记录解决，不自动覆盖安全边界。完整拆分前原文：[精确快照](https://github.com/kunlong-luo/merchivra/blob/9870f63cfdb17555dc3b27c053dbe2b310885e57/docs/design/navigation-and-page-states.md)。运行关闭0/15；维护者未签收。

| 组 | 精确合同 | 页数 | 页面ID | 验收编号 |
|---|---|---:|---|---|
| G01 | [系统设置](pages-01-system.md) | 7 | SYS-M、SYS-R、SYS-S、SYS-P、SYS-C、SYS-A、SYS-E | PD31 |
| G02 | [实例管理](pages-02-instance.md) | 3 | INST-T、INST-H、INST-B | PD32 |
| G03 | [成本核算](pages-03-cost.md) | 5 | COST-H、COST-E、COST-A、COST-G、COST-C | PD33 |
| G04 | [财务管理](pages-04-finance.md) | 7 | FIN-T、FIN-R、FIN-P、FIN-B、FIN-X、FIN-C、FIN-L | PD34 |
| G05 | [利润报表](pages-05-profit.md) | 5 | PROF、PROF-D、PROF-P、PROF-I、PROF-E | PD35 |
| G06 | [店铺管理](pages-06-shops.md) | 4 | SHOP、SHOP-M、SHOP-C、SHOP-A | PD36 |
| G07 | [商品管理](pages-07-catalog.md) | 5 | CAT-P、CAT-L、CAT-M、CAT-C、CAT-I | PD37 |
| G08 | [订单管理](pages-08-orders.md) | 2 | ORD、ORD-R | PD38 |
| G09 | [采购管理](pages-09-purchasing.md) | 6 | PO-S、PO-P、PO-O、PO-R、PO-T、PO-PAY | PD39 |
| G10 | [库存管理](pages-10-inventory.md) | 8 | INV-F、INV-W、INV-B、INV-L、INV-M、INV-A、INV-S、INV-3 | PD40 |
| G11 | [物流管理](pages-11-logistics.md) | 4 | LOG-F、LOG-H、LOG-B、LOG-C | PD41 |
| G12 | [广告管理](pages-12-ads.md) | 2 | ADS-R、ADS-A | PD42 |
| G13 | [经营总览](pages-13-dashboard.md) | 2 | DASH、DASH-T | PD43 |
| G14 | [运营管理](pages-14-operations.md) | 5 | OPS-R、OPS-E、OPS-C、OPS-A、OPS-N | PD44 |
| G15 | [数据管理](pages-15-data.md) | 6 | DATA-S、DATA-T、DATA-B、DATA-I、DATA-L、DEMO | PD45 |

## 第三十轮 · 页面一致性复核

基线 [bdf1ae924458](https://github.com/kunlong-luo/merchivra/commit/bdf1ae924458e0d474a6adffaceeb57e6f038e00)；[CI #47262534951](https://github.com/kunlong-luo/merchivra/actions/runs/47262534951) SUCCESS。唯一71页字典与71个详细规格ID/名称/路径/FR一致；72个直接FR、2横切，15组四字名称、叶子唯一；FIN-L P2隐藏。运营规则POST实际为 /operations/marketplaces/{mp}/rules/{ruleCode}，已修正字典，并消除实例/采购付款/审批权限简写歧义，不变更权限字典或业务代码。现统一FR→页面ID/PD→验收索引与15组详细缺口在[RTM](../requirements/traceability.md)；不在本文件复制。34个菜单表显式单method锚点静态匹配，不表示逐按钮/所有477 API运行验证。全部PD未逐组运行，维护者待签收。下一动作按现行计划补精确合同，真实门禁不变。

## 旧章节迁移导航

保留轮次标题供旧链接定位；逐页标题及正文已迁到对应模块，原始锚点可在上方精确Git快照查阅。

## PRODUCT-DESIGN-01 · 第二十四轮核心页面详细合同（PROPOSED）

前序补充正文已迁至[PD24–29](page-contract-baseline.md)，保留原始历史与候选。

## PRODUCT-DESIGN-01 · 第二十五轮采购及物流详细合同（PROPOSED）

前序补充正文已迁至[PD24–29](page-contract-baseline.md)，保留原始历史与候选。

## PRODUCT-DESIGN-01 · 第二十六轮成本及财务详细合同（PROPOSED）

前序补充正文已迁至[PD24–29](page-contract-baseline.md)，保留原始历史与候选。

## PRODUCT-DESIGN-01 · 第二十七轮店铺及广告详细合同（PROPOSED）

前序补充正文已迁至[PD24–29](page-contract-baseline.md)，保留原始历史与候选。

## PRODUCT-DESIGN-01 · 第二十八轮经营、运营及数据详细合同（PROPOSED）

前序补充正文已迁至[PD24–29](page-contract-baseline.md)，保留原始历史与候选。

## PRODUCT-DESIGN-01 · 第二十九轮系统与实例详细合同（PROPOSED）

前序补充正文已迁至[PD24–29](page-contract-baseline.md)，保留原始历史与候选。

## 第三十一轮 · PD30-G01 系统设置逐动作精确合同（候选补充）

完整逐动作正文见[系统设置精确合同](pages-01-system.md)。

## 第三十二轮 · PD30-G02 实例管理逐动作精确合同（候选补充）

完整逐动作正文见[实例管理精确合同](pages-02-instance.md)。

## 第三十三轮 · PD30-G03 成本核算逐动作精确合同（候选补充）

完整逐动作正文见[成本核算精确合同](pages-03-cost.md)。

## 第三十四轮 · PD30-G04 财务管理逐动作精确合同（候选补充）

完整逐动作正文见[财务管理精确合同](pages-04-finance.md)。

## 第三十五轮 · PD30-G05 利润报表逐动作精确合同（候选补充）

完整逐动作正文见[利润报表精确合同](pages-05-profit.md)。

## 第三十六轮 · PD30-G06 店铺管理逐动作精确合同（候选补充）

完整逐动作正文见[店铺管理精确合同](pages-06-shops.md)。

## 第三十七轮 · PD30-G07 商品管理逐动作精确合同（候选补充）

完整逐动作正文见[商品管理精确合同](pages-07-catalog.md)。

## 第三十八轮 · PD30-G08 订单管理逐动作精确合同（候选补充）

完整逐动作正文见[订单管理精确合同](pages-08-orders.md)。

## 第三十九轮 · PD30-G09 采购管理逐动作精确合同（候选补充）

完整逐动作正文见[采购管理精确合同](pages-09-purchasing.md)。

## 第四十轮 · PD30-G10 库存管理逐动作精确合同（候选补充）

完整逐动作正文见[库存管理精确合同](pages-10-inventory.md)。

## 第四十一轮 · PD30-G11 物流管理逐动作精确合同（候选补充）

完整逐动作正文见[物流管理精确合同](pages-11-logistics.md)。

## 第四十二轮 · PD30-G12 广告管理逐动作精确合同（候选补充）

完整逐动作正文见[广告管理精确合同](pages-12-ads.md)。

## 第四十三轮 · PD30-G13 经营总览逐动作精确合同（候选补充）

完整逐动作正文见[经营总览精确合同](pages-13-dashboard.md)。

## 第四十四轮 · PD30-G14 运营管理逐动作精确合同（候选补充）

完整逐动作正文见[运营管理精确合同](pages-14-operations.md)。

## 第四十五轮 · PD30-G15 数据管理逐动作精确合同（候选补充）

完整逐动作正文见[数据管理精确合同](pages-15-data.md)。

## PD47 · 首发页面范围与优先级解释

[FR-001](../requirements/functional.md)为优先级唯一来源，[RTM PD47](../requirements/traceability.md)为复核证据。按每页直接FR最高优先级派生62 P0候选页、8仅P1页（分类单位、商品导入、承运商库、广告分析、库存报表、消息通知、接口日志、参数配置）、1 P2隐藏会计总账。混合P0/P1页面中的P1子功能仍为P1；全部页面遵循FR-UI-01/FR-API-01横切约束。此范围及优先P0、后P1、暂不实施P2已由维护者签收（[DEC-PD-02](../governance/decision-register.md)），不等于已实现或已验收。目标通用表格/表单/导航可复用，不强行覆盖既有API差异；未定位N或无权、状态不适用不得呈现可执行按钮。原型准入已批准；具体视觉、待决策及正式重构另行签收，见[DEC-001](../governance/decision-register.md)。
