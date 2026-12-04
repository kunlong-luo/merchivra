# QA-001 · MVP 验收方案（Given / When / Then）

**前提**：先运行 Fake/Mock provider，不要求真实 Amazon 权限；只有已被 Amazon 授权的试点数据才能用于真实接入测试。

| 用例 ID | 需求 | Given / When / Then |
|---|---|---|
| AC-01 | FR-SYS-01 | 租户 A 用户登录；访问租户 B 订单 ID；返回无权/不可见且没有记录泄露 |
| AC-02 | FR-SHOP-01 | 授权到期；执行同步；连接转失效且任务记录安全错误类型 |
| AC-03 | FR-CAT-02 | 1 个内部 SKU 对应两站点 Listing；导入后仍保持正确多对一映射 |
| AC-04 | FR-ORD-01 | 同一页订单连续同步 3 次；订单与订单项记录数、金额不变 |
| AC-05 | FR-ORD-01 | 首次同步在第 3 页网络故障；重新执行；从安全检查点/窗口补偿 |
| AC-06 | FR-ORD-03 | 先同步退款、后同步订单；退款最终匹配且金额未重复计入 |
| AC-07 | FR-INV-01 | 快照分别为 12、9 件；第二次同步后当前可售为 9，历史均保留 |
| AC-08 | FR-INV-02 | 库存快照过期；告警显示「数据过期」而不虚报断货 |
| AC-09 | FR-COST-01 | 商品成本在 6 月 1 日变更；5 月订单仍采用历史版本 |
| AC-10 | FR-FIN-01 | 相同财务事件从两个分页窗口出现；仅 1 次入账 |
| AC-11 | FR-FIN-02 | 缺少广告费/采购成本；报告明确「预估/不完整」，不显示已实现净利润 |
| AC-12 | FR-SYNC-01 | 模拟 HTTP 429 + Retry-After；任务退避后恢复，不无限重试 |
| AC-13 | FR-SYNC-02 | 同范围重复手动触发；任务不发生竞争重复写入 |
| AC-14 | FR-DASH-01 | USD 与 EUR 订单混合；未选汇率时不产生无标识合计 |
| AC-15 | FR-MOCK-01 | 全新克隆、无 SP-API 凭证；启动 Mock，能完成浏览操作 |
| AC-16 | FR-SYS-02 | 未登录访问私有 API；全部拒绝（健康检查例外且仅暴露必要信息） |
| AC-17 | NFR-SEC-02 | 提交和运行日志扫描；不存在 token、buyer PII、密钥和真实数据文件 |

## 第二轮新增的跨模块验收

| 用例 ID | 需求 | Given / When / Then |
|---|---|---|
| AC-18 | FR-ORD-04 | 已发货订单出现部分退款；查看详情；履约仍 SHIPPED 且 refundStatus PARTIAL |
| AC-19 | FR-CAT-03 | Seller SKU 未映射；订单/FBA 来源记录仍入库；映射后可重新关联且审计版本 |
| AC-20 | FR-ORD-04 | 较旧 UNSHIPPED 通知晚于 SHIPPED 到达；已知更晚平台状态不被倒序覆盖 |
| AC-21 | FR-INV-03 | 上游未返回库存桶；报告 UNKNOWN 而不是 0；明确观测 0 才能显示 ZERO |
| AC-22 | FR-FIN-03 | Orders 预计 40、Finances 交易 38；分别呈现，不合计为 78，也不由发货推断结算 |
| AC-23 | FR-SYNC-03 | 不同日期创建多个 run；均从同一 stream 安全高水位推进而非丢游标 |
| AC-24 | FR-FIN-03 | 财务无匹配订单或来源唯一键不可靠；进入待判定池且不自动双计 |
| AC-25 | FR-SYNC-03 | 第三页宕机、分页 Token 过期、旧 Worker 复活；回扫无重复且过期租约不能提交 |
| AC-26 | FR-API-01 | 未认证/越租户/重复任务/授权失效；得到一致的脱敏错误码、HTTP/任务状态 |
| AC-27 | FR-SYS-03 | 新实例首次初始化一次成功，再次初始化失败；无默认管理员密码 |

详见 [端到端场景](../testing/end-to-end-scenarios.md)。

## 第三轮补齐的主数据与查询验收

| 用例 ID | 需求 | Given / When / Then |
|---|---|---|
| AC-28 | FR-SHOP-02 | Seller 账户绑定不属于指定 API Region 的 Marketplace；应拒绝不一致的站点配置并提供脱敏错误 |
| AC-29 | FR-CAT-01 | 同一租户两次创建相同 internal SKU；第二次返回冲突；其它租户可以使用相同 SKU |
| AC-30 | FR-ORD-02 | 运营按站点/日期/状态/SKU 检索订单；分页稳定；未请求 PII 的接口和导出均不出现买家字段 |

## G1 产品业务规则验收（新增入口）

第三轮产品评审有 [15 条 G1 手工验收](g1-business-acceptance.md)，验证 FBA/FBM 边界、SKU、折扣/部分退款、费用完整度、防重复计费和成本时点。**G1-AC 不是系统运行通过记录**；实现时仍须将其映射到 Mock / API / UI 的可执行测试。

## G2 架构约束验收入口

新增 [G2-QA-001：16 条约束级评审用例](g2-architecture-acceptance.md)，覆盖租户外键、来源金额、同步原子性、旧 Worker fencing、OpenAPI 错误语义等。**所有用例仍为设计规格，未执行，不能视为通过。**

## 各层测试

- 领域测试：SKU 映射、状态迁移、利润公式、成本有效区间。
- 适配器契约测试：相同 Mock 结构，Amazon DTO 映射不外泄到领域。
- DB 集成测试：Flyway migrations、唯一键、事务/锁、跨租户拒绝、恢复导入。
- API 测试：鉴权、越权、分页/错误结构、限流行为。
- UI 测试：主要用户旅程、空状态、错误反馈、金额与时区展示。
- 运维测试：备份恢复、密钥轮换、任务重放和告警。

## 发布前退出条件

没有 Blocker/Critical 未解决安全问题；G1/G2 决策签署；P0 验收用例有执行证据；Docker 与文档匹配；禁用未实现的生产入口。实际通过情况将在实施后记录，不在此预填。

## PRODUCT-DESIGN-01 · 产品/原型验收合同

每个[FR](functional.md)最后一列为专属验收条件；实施前映射具体测试，旧AC保留。产品功能评审通过后由维护者设计原型，原型签收后才开发。以下仅设计用例，未执行。

| 用例 | 范围 | Given / When / Then |
|---|---|---|
| AC-PD-01 | SYS/SHOP | 两租户各两店、多站点、同SKU；混合角色切换；列表/计数/详情/导出仅授权范围，旧缓存表单清除 |
| AC-PD-02 | SYS | S1写及S2读；试S2写、跨租户委派；全部拒绝，不拼接授权 |
| AC-PD-03 | SYS | 已有账号接受邀请、撤销邀请、禁用、最后Owner；不覆盖密码，最后Owner拒绝，旧会话/任务/下载重验 |
| AC-PD-04 | SYS/FIN | Owner与审核同一主体审核本人费用；拒绝，独立审核仅见所需证据 |
| AC-PD-05 | SHOP/SYNC | 多店授权失效、旧任务复活、新授权；拒绝旧scope提交、不改报告归属 |
| AC-PD-06 | PO/INV/LOG | 分批采购质检、调拨、退货、海运/FBA差异；数量守恒，未审不自动确认库存成本 |
| AC-PD-07 | ORD/INV | FBA/FBM销售、部分退款未退货和实际退货；保留履约事实，未证批次不确认COGS |
| AC-PD-08 | COST/FIN/PROFIT | Ads与Finances同费用、混币、分摊缺证；保留原币、不双扣、净利润null |
| AC-PD-09 | FIN | 结算→PingPong拆并/FX/手续费→银行；不重复营收，差异待核 |
| AC-PD-10 | SYNC | 历史回补、30分钟增量、429及重启；水位独立、防重复、覆盖缺口可见 |
| AC-PD-11 | ALL | 各业务模块唯一职责，正常/空/加载/错误/无权/详情/编辑/审核，桌面移动/键盘/缩放；核对真实内容 |
| AC-PD-12 | ALL | 每FR映射原型/操作、角色范围、API/领域、测试、SHA和真实验收；未实现标缺口，不预填通过 |

G1/DEC-06/07/08、真实Seller/Ads/3PL/PingPong能力、R0/R1、G2/G3、#104 NO-GO不变；设计或合成CI通过不能解除。


## 第三轮 IAM/SHOP 定向候选验收

补充 AC-PD-01～05 的具体反例，非已执行测试；基线实际测试方法及缺口见[RTM第三轮](traceability.md)。

| ID | Given / When / Then |
|---|---|
| AC-IAM-01 | 用户可访问A/B，原A失效、B仍有效；发A旧表单/GET/POST；拒绝或明确重新选择，不回退为B写入/读取 |
| AC-IAM-02 | 两标签页同一Session，A页编辑、B页切换到B；A旧上下文提交；409/拒绝，无跨租户写与缓存泄漏；另测并发提交边界 |
| AC-IAM-03 | 现有全局账号加入第二租户；本人认证并接受有效token；原密码及A权限不变，重放/错误身份/过期/撤销拒绝 |
| AC-IAM-04 | 邀请未显式角色、授超范围、发起人撤权后接受；拒绝，不能自动Owner；同租户已有成员不重复创建 |
| AC-IAM-05 | 两管理员并发撤销最后Owner、修改同角色版本、旧grant导出或排队任务；保持有效Owner、版本冲突拒绝、旧任务不提交 |
| AC-IAM-06 | 一个角色S1写、另一个S2读；直接API尝试S2写/成本字段/导出/聚合；同一grant匹配，拒绝，不泄漏计数 |
| AC-IAM-07 | 店铺创建同key重放及不同payload；同region多站点、错region、外租户ID；幂等成功或明确拒绝；店铺停用后历史保留、旧任务不改归 |
| AC-IAM-08 | Seller与Ads连接独立；撤销一种连接、旧回调重放或Profile越权；不得复用凭据/改归；合成成功不代表真实授权 |
| AC-IAM-09 | 实例管理员/租户管理员/独立审核员尝试租户财务、自审、跨租户审计；默认拒绝，拒绝审计脱敏 |
| AC-IAM-10 | 账号密码变更与租户授权撤销分别发生；旧凭据Session失效，成员撤权不误删其他租户资格；会话/下载/任务均重验 |

需在disposable PG18验证服务层、真实HTTP/CSRF、多浏览器标签页、Redis与本地Session、授权竞态、迁移/回填及前端状态；执行时绑定精确SHA、测试路径与run attempt。未签署G1/G2/G3、R0/R1及生产门禁不变。


## 第四轮商品/订单/库存/同步候选验收

以下测试尚未运行，现有测试方法证据见[RTM第四轮](traceability.md)。

| ID | Given / When / Then |
|---|---|
| AC-CORE-01 | 两租户/各两店同Seller SKU和内部SKU；映射、改名、停用、跨店访问；来源不混淆，复合归属与版本生效、历史保留 |
| AC-CORE-02 | 批量模板有重复/无权/错误单位、预览后版本或授权变化；拒绝无效提交并保留逐行错误，重放不重复写 |
| AC-CORE-03 | 已发货后部分退款、退款早到、取消、迟到/等时冲突事件；履约/退款/财务分列，不倒退来源、不重复扣减 |
| AC-CORE-04 | 两站点FBA快照零/缺失/过期/冲突；不累加观测，不把UNKNOWN当零或缺货，分页和总数同权限 |
| AC-CORE-05 | 分批质检、放行、跨仓调拨/盘点、同时拣货、重复请求；双端授权，数量守恒、隔离批次不可售、失败无部分写 |
| AC-CORE-06 | FBM拣货未实发、FBA在途未实收、3PL退货签名但数量不符；库存分列不重复、COGS阻断、差异待核 |
| AC-CORE-07 | 两个连续30分钟计划slot、长任务跨slot、重启、并发调度；只生成符合资格的新run，续页频率不冒充周期，重放不重启重复任务 |
| AC-CORE-08 | 历史范围超过可访问期、部分窗失败、与增量重叠；覆盖缺口可见，重放去重，增量水位不倒退 |
| AC-CORE-09 | 429、token过期、旧lease恢复、授权撤销后返回旧页；有界退避、同窗回扫，旧worker不写/不推进，取消不改已提交事实 |
| AC-CORE-10 | 导入/导出过期scope、恶意附件、无权字段及任务日志；staging隔离、AV/大小限制、下载重验、不泄漏秘密/PII/他店计数 |

需隔离PG18真实HTTP、并发/重启、Mock适配器及UI测试；真实第三方独立核证另行签收。新增候选不等于测试通过，真实门禁不变。


## 第五轮采购/物流/FBA/Ads候选验收

以下为设计用例，未执行；现有测试入口见[RTM第五轮](traceability.md)。

| ID | Given / When / Then |
|---|---|
| AC-SUP-01 | 同SKU多仓需求、MOQ/箱规及报价更新；创建计划、重复转换、陈旧建议；仅有效计划转一个采购草稿，不自动向供应商下单 |
| AC-SUP-02 | 草稿/未审PO、自审、跨租户供应商、旧版本、已收货修订；拒绝非法操作，历史与已执行事实保留 |
| AC-SUP-03 | CNY采购、USD运费、部分预付/尾款、两发票共一付款、缺汇率/凭证；原币保留，应付与实付分列，未知不折算或认定付款，不重复核销 |
| AC-SUP-04 | ASN分批收货、超量、重复请求、质检不守恒、隔离批次未放行；拒绝无效，数量及流水原子，放行才可售 |
| AC-SUP-05 | 同批供应商退货重复发运、实际退款未到账、贷项与现金退款重复；实物及资金独立，拒绝重复，保留冲正 |
| AC-SUP-06 | 供应商样本不足、混币采购额、无权仓库；不造分数或无标识合计，回钻同scope |
| AC-SUP-07 | FBA计划/实发/在途/部分实收/短缺核对，未认证手工来源；数量分阶段不重复，未核实不升格平台实收 |
| AC-SUP-08 | 两货件共享同提单、运费/保险/税费分配，来源行重复或币种不一致；分摊金额守恒、唯一归属，未批策略/外证阻断实际成本 |
| AC-SUP-09 | FBM平台已发但3PL无实发凭证，尾程账单重复、退货未签收；不认定实发/COGS，不重复计费，不自动回传 |
| AC-SUP-10 | Ads与Finances相同收费、部分缺报表、Profile错店、撤权、归因窗口不同、分母0；不重复扣费、不把UNKNOWN当0或伪造ACOS/TACOS，拒绝跨scope |

执行时绑定精确SHA、测试路径、disposable PG18/HTTP/UI与合成来源；真实发票/付款/物流/Ads收费独立证据另行验收。不得因内部审核或CI绿灯解除生产门禁。


## 第六轮成本/财务/利润报表候选验收

新增合同未执行；现有测试方法见[RTM第六轮](traceability.md)。

| ID | Given / When / Then |
|---|---|
| AC-FIN-01 | 多批CNY/USD采购、成本版本换日、历史订单及不同站点同SKU；原币/生效期/批次独立，未批计价不生成真实COGS |
| AC-FIN-02 | Ads报表与Finances收费同一费用、重复结算行/共享SHA、混币分摊；唯一归属、守恒、冲突hold，未知非0 |
| AC-FIN-03 | 头程/关税同时出现在批次和期间；获批政策下仅一次计入，不重复扣COGS与期间费；自审/越权拒绝 |
| AC-FIN-04 | 部分退款、退货未到、真实报废/可售处置、原批次数量重复或跨期；退款收入一次、实际回转须独立实收与政策，缺项null |
| AC-FIN-05 | Orders预估、Finances事件、结算报告及银行金额不同；分层对账不相加，无法证明权属hold，差额回钻 |
| AC-FIN-06 | 汇率缺失、方向相反、跨期、精度与历史重算；不默认1、保留原币，未批不换算，实际FX与展示折算分开 |
| AC-FIN-07 | PingPong入账/保留/手续费/换汇/部分提现与银行拆并、重复付款/退款；资金各币守恒、核销不重复、无证不确认到账 |
| AC-FIN-08 | 多店多SKU/ASIN共享费用、部分订单阻断或未分配；统计范围一致，不能把已知子集当整期利润，费用不重复聚合 |
| AC-FIN-09 | V64跨批来源变化、历史legacy、捕获指纹篡改/遗漏SKU、来源ABA；显示实际冻结级别，独立复算失败阻断，不补造外证 |
| AC-FIN-10 | 跨期更正、已冻结版本、未签G1关账；追加新版本且原报表可追溯，不覆写，不正式过账 |
| AC-FIN-11 | 即时/冻结CSV、公式注入、撤权后下载、字段级和跨租户scope、未知金额；拒绝越权、CSV安全、null保留，冻结导出不查实时来源 |
| AC-FIN-12 | 合成全部局部校验通过但真实费用/资金/退款证据或DEC缺失；realizedNetProfit仍null，#104 NO-GO；P2法定总账不提前交付 |

后续disposable PG18真实HTTP、独立重算、并发/迁移、浏览器与文件验收绑定精确SHA；真实第三方凭证和财务签署另验。当前设计不代表测试或生产通过。


## 第七轮经营/运营/通用能力候选验收

新增验收未执行，当前测试方法及缺口见[RTM第七轮](traceability.md)。

| ID | Given / When / Then |
|---|---|
| AC-OPS-01 | 多租户/多店及不同字段grant，筛选总览和导出/回钻；同权限集合、原币分列、实际利润null，不泄漏未授权计数 |
| AC-OPS-02 | 趋势无上期/缺数据/跨时区，切换日期或站点；显示真实覆盖与不可计算，不造增长率，卡片回钻一致 |
| AC-OPS-03 | 规则更新、陈旧观测、重复建议或两管理员并发确认；有界版本和幂等，缺数据不生成采购，不自动平台写 |
| AC-OPS-04 | 异常认领/暂缓/重新出现/完成、撤权及Maker自审；状态审计与来源一致，认领不扩权，底层证据未核不关闭财务门禁 |
| AC-OPS-05 | 同一异常反复扫描、订阅开关、接收人失权；去重、本人已读状态，撤权后不展示通知内容或计数 |
| AC-OPS-06 | 真实持久库的LOCAL未配置账号、隔离test、Pages虚构、故障回放；仅disposable允许合成写入，不污染真实库，不出站，不伪装真实利润 |
| AC-OPS-07 | 字典未知状态、关键政策改动、恶意附件、跨租户/撤权下载；受控枚举、版本审批及AV/hash/权限阻断，不执行任意SQL或回显秘密 |
| AC-OPS-08 | 每个菜单/深链/刷新/前进后退/快速切换，断言唯一页面标题、内容、主要API及授权，而非只断言路径；桌面与窄屏不重叠 |
| AC-OPS-09 | zh-CN/en切换、长标签、键盘/焦点、空/加载/401/403/409/5xx及未知状态；翻译完整，币种/站点/筛选不随意改变，秘密不回显 |
| AC-OPS-10 | OpenAPI/Orval差异、手写客户端、错误码/requestId、204/CSV、跨origin、缺CSRF、旧scope cursor和幂等冲突；生成与实际HTTP匹配，安全失败不截断 |

全量74FR编号核对不等于AC通过。后续须针对实际实现绑定测试路径、精确SHA、disposable PG18、浏览器及真实外证，完成模型/权限/API/QA交叉复核及维护者审批。真实门禁保持关闭。


## 第八轮 · 设计交叉复核与准入（候选，未执行）

| ID | 验收事项 |
|---|---|
| AC-ARCH-01 | 从123份版本SQL按顺序合成有效schema，空库及代表性旧库disposable PG18迁移，pg_catalog核对每张表的列、PK/UQ/FK/CHECK、索引、触发器及权限；不改历史文件，V29/32/33无文件不补号 |
| AC-ARCH-02 | 现有实际表与逻辑别名一一对应，不建重复交易/库存/成本表；跨租户及同tenant不同站点引用、NULL唯一性、有效期、并发守恒、epoch/lease、冻结报表正反例 |
| AC-ARCH-03 | 每候选动作注册唯一permission；端点按method确定AND/OR及资源/字段同grant；旧角色保守迁移、最后Owner、复合操作双边校验、撤权与独立审核不降级 |
| AC-ARCH-04 | 每FR候选页面→实际路由/组件/API/服务/表/验收；浏览器断言业务内容而非仅URL；独立实例壳、授权过滤、双语与各状态 |
| AC-ARCH-05 | 每实际端点与候选扩展分栏；OpenAPI、Orval/手写消费、错误、分页、幂等、版本、权限和条件开关逐项匹配，未实现明确缺口 |
| AC-ARCH-06 | V62 92天/5000订单约束、分期覆盖及原币聚合；不可将已知子集、V188敏感度、V194本地指纹当真实利润；未签DEC/G1或缺外证仍null |
| AC-ARCH-07 | 74FR及各候选用例追踪一致，历史优先级/角色/概念表名不覆盖当前；真实证据、待批准政策、未执行测试清晰区分 |
| AC-ARCH-08 | 维护者签收产品范围、信息架构、物理模型、权限及接口候选后才进入高保真原型；原型签收后才开发；真实G1/G2/G3及生产#104另行门禁 |

旧AC-xx表保留历史，新增合同优先于旧编号所指旧需求；逐FR候选用例索引见[RTM第八轮](traceability.md)。索引只关联设计场景，尚未补齐所有独立测试方法及实际SHA结果。全部验收仍NOT_VERIFIED。


### AC-ARCH-01/02 · 第九轮验收证据进度

[DATA-005](../architecture/physical-data-dictionary.md)已覆盖123份源码读取、字节长度对照及209个不同建表定义，识别2224个静态列名、101条ALTER、191条显式索引、78条显式触发器及V113动态45条规则。上述仅静态索引，不将源码计数等同于catalog。AC-ARCH-01/02整体仍NOT_VERIFIED：隔离PG18空库/代表旧库Flyway、列/类型/默认/非空/约束/索引/函数/视图/权限目录、动态DDL及回填、业务跨租户/站点、守恒、并发和不可变负例仍未执行；实际DDL差异须有精确证据才确定迁移方案。禁止将真实业务库作破坏性测试库。


### AC-ARCH-03/04/05 · 第十轮验收证据进度

[API-003](../architecture/api-endpoint-inventory.md)覆盖110个Controller命名文件、111类、475个唯一显式method/path，七份生成输入185个operation逐路径/动词匹配；非运行时或schema验证。69个方法初步目标权限候选，406待细化，83码字典未改变。需补齐域能力、精确scope/field、独立审核、Service/SQL事务、表/FR/页面真实调用、错误/幂等/游标及独立测试。必须通过运行时mapping与OpenAPI导出对照、实际HTTP/浏览器和隔离PG18正反例；当前AC-ARCH-01–05仍NOT_VERIFIED。不能以路径存在或现行Owner gate证明目标RBAC、页面行为或真实财务验收。

### 第十一轮 · 财务授权补充验收（候选，未执行）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-F01 | 同tenant不同店铺source/SKU/order/期间/report/line/payout错配；读写审核及返回金额分别完整授权，拒绝grant拼接 |
| AC-ARCH-F02 | maker/proposer/opener/recorder/requester/importer以另一角色自审；拒绝，独立主体仍须scope/field/状态/版本 |
| AC-ARCH-F03 | 批次重放变更、混币、超额、V92/V112重复归属；原币/幂等/守恒，不确认真实费用 |
| AC-ARCH-F04 | 重复扫描部分覆盖、报告行漂移；明确不足/拒绝，不假报无重复，不将SHA视为外证 |
| AC-ARCH-F05 | 银行batch/entry跨scope、report/payout错配、指纹漂移、FX未知或不同币；拒绝approve，不默认1，不确认到账 |
| AC-ARCH-F06 | 审计分页/POST返回敏感金额、撤权、旧cursor；字段/底层读写独立、审计脱敏、无跨scope回显 |

[API-003](../architecture/api-endpoint-inventory.md)29方法对应源码测试入口仅静态读取。新测试未执行；AC-ARCH-01～05仍NOT_VERIFIED，真实门禁不变。

### 第十二轮 · 利润/退款/批次授权与一致性验收（候选，未执行）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-P01 | 只有report.read无report.run，创建/step/resume拒绝；有run但cohort或字段缺权仍拒绝；撤权/切租户/重放任务不得改归新scope，执行身份审计 |
| AC-ARCH-P02 | 半开窗口超92天、超过5000 LIVE订单、并发/重放、暂停恢复；原限制/幂等，跨批捕获非全局源快照；不完整不展示整期利润 |
| AC-ARCH-P03 | 未完成/legacy/指纹篡改/撤权后CSV、公式型SKU；冻结导出仅COMPLETED及授权原范围，null保留；实时预览不同合同 |
| AC-ARCH-P04 | 数量/金额证据保存/撤回、重建相同值但V121 revision不同、自审/来源作者审核、旧复核；拒绝复用或明确STALE，保留原事件及审计 |
| AC-ARCH-P05 | 同一退款重复跨事件/订单/期间、未匹配事件、共享receipt容量不足或无权；不重复扣收入、不超量/漏算，未知不当0，actual COGS仍阻断 |
| AC-ARCH-P06 | 签名正确但无真实WMS/实收、批次成本源混币或V92/V112冲突、epoch漂移/原basis区间重复；拒绝或未验证，不确认实际批次COGS/库存实收 |
| AC-ARCH-P07 | GET候选成本不授内部写/退款预留；角色重叠不能自审，所有必要仓库/订单/源及字段grant独立，未签DEC/G1仍null |

新增45方法的授权与证据静态复核见[API-003](../architecture/api-endpoint-inventory.md)，并非已运行测试。AC-ARCH-01–05仍NOT_VERIFIED；实库与外证未完成。

### 第十三轮 · 采购、库存与FBA基础授权验收（候选，未执行）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-W01 | 无成本字段权限访问Detail/PendingReceipt或写返回unitCost；拒绝或批准的数量专用DTO；不补0；目录/label/游标只在有效授权范围 |
| AC-ARCH-W02 | PO创建人以多角色approve；已批准取消无独立资格；错供应商/SKU；状态锁及原有冲突保留，候选审批不得绕过 |
| AC-ARCH-W03 | PO/ASN/仓库一端无权、外站/外租户、超余量/缺QC-HOLD或并发重放；拒绝且PO/receipt/QC批次/审计原子；补幂等契约，不直接成为可售 |
| AC-ARCH-W04 | TRANSFER仅源或目的授权、SKU越权、余额漂移、重放换actor/授权、已定位批次；无部分流水，双向守恒；recent双端字段不越权 |
| AC-ARCH-W05 | COUNT只有count或adjust、无独立审批、审批人等于盘点人；候选拒绝执行，批准后重验余额/版本；现行直接调整不得冒称已过 |
| AC-ARCH-W06 | FBA跨Marketplace/SKU、pending PO链接、收货键变更、creator/receipt作者自审、未核差异；拒绝，状态有序，Amazon核证和入库false |
| AC-ARCH-W07 | FBA dispatch/review/reconcile撤权、旧授权重放及缺执行主体；补actor/授权版本/审计；分页、证据引用与聚合不泄漏，非真实远程写 |

[API-003](../architecture/api-endpoint-inventory.md)本批35项源码及测试入口静态核查，未执行新候选验收。AC-ARCH-01–05仍NOT_VERIFIED。

### 第十四轮 · 质检、批次、货位与采购关联验收（候选，未执行）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-L01 | 新QC accepted+rejected不守恒、legacy余额不足/缺独立批准、部分piece grade绕过；拒绝，pending不增减可售，legacy仅扣拒收量 |
| AC-ARCH-L02 | inspector或参与grade者自审、无approve/receive、未检或重复release；候选拒绝自审/越权，已批准数量一次入账，零接受无流水 |
| AC-ARCH-L03 | split/move错仓/非QC_HOLD、grading后改件、旧bin或重复键换主体；拒绝且数量守恒，不写可售流水 |
| AC-ARCH-L04 | putaway未放行/超批次容量、过期位置、FIFO/FEFO超过500位置、余额漂移/缺候选范围；原子拒绝或完成全部位置及OUTBOUND，不改财务计价 |
| AC-ARCH-L05 | ASN超PO承诺、未关联receipt被重复承诺、取消已有receipt、ETA漂移、重放越权；拒绝或按原事实重放，不证明实发 |
| AC-ARCH-L06 | FBA跨站/仓/PO/ASN错配、部分授权容量、超量、proposer确认、dispatch后改链接；拒绝，保留撤回原规则，内部关联非实收或成本证明 |
| AC-ARCH-L07 | 全租户扫描由部分范围角色调用、findings状态更新越权、DONE误作实物/财务完成；拒绝或显式scope，审计和汇总不泄漏 |
| AC-ARCH-L08 | grade finalize重放、旧cursor、release/ASN历史回包撤权、跨资源字段；候选重验actor/version及完整授权，不能用0代替未知 |

[API-003](../architecture/api-endpoint-inventory.md)58个方法及测试入口静态核查；新增候选未执行，AC-ARCH-01–05仍NOT_VERIFIED。

### 第十五轮 · 批次对账与证据治理验收（候选，未执行）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-E01 | MOVE跨仓、TRANSFER仅单端授权/过期批次、COUNT_OBSERVATION冒用调整、隔离无独立批准；拒绝或按原事务，不重复流水 |
| AC-ARCH-E02 | observer/submitter自审、快照/余额漂移、盈余无原释放来源、短缺原子扣减；盈余不增加签名库存，审批不得跳过adjust资格 |
| AC-ARCH-E03 | 目的ack同operator、超量、重放改证据、目的仓无权；无第二次入账，MISMATCH独立纠正，未确认可售风险单独评审 |
| AC-ARCH-E04 | 处置无已扣源、重复计划、proposer/quarantine actor自审、approver自报执行；拒绝；已执行报告不再扣或确认退款 |
| AC-ARCH-E05 | 退货错供应商/超量/dispatcher自证、proofKind错配、executor/submitter自审；本地报告及元数据审阅不提升外证 |
| AC-ARCH-E06 | 元数据读者/报表导出者下载原件、文件scope/内容字段越权、同键不同actor、已审新增附件、错误magic/size/hash/AV；拒绝并不泄漏字节 |
| AC-ARCH-E07 | download旧原件/篡改/AV失效/审计失败/授权撤回；拒绝交付，成功需durable访问记录及attachment/no-store/nosniff |
| AC-ARCH-E08 | hold释放自审、retention缩短/上传者批准、未到期/hold下处置、处置自审、任意自动DELETE；拒绝或REVIEWED_NO_DELETE，原件保留 |
| AC-ARCH-E09 | capacity部分授权、阈值越权/审计失败、旧history cursor或跨仓引用；拒绝或批准投影，容量只预警不清理 |

[API-003](../architecture/api-endpoint-inventory.md)40项静态源码及测试入口已读，新候选未执行，AC-ARCH-01–05仍NOT_VERIFIED。

### 第十六轮 · 供应商与补货验收（候选，未执行）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-P01 | 交付全量分页/汇总与局部授权、旧列表截断、QC未知；拒绝越权或批准明确范围，不以ASN/待检作可售 |
| AC-ARCH-P02 | PO/ASN差异旧快照、同creator review、错source/重复/超数量索赔；拒绝，无库存或款项入账 |
| AC-ARCH-P03 | claim动态action权限、creator/候选submitter自审、已批准取消、关闭缺理由；拒绝或按原状态，CREDIT_REQUEST非到账 |
| AC-ARCH-P04 | 供应商不足3 ASN或3 QC、分子分母非法、部分权限扫描；评分null/拒绝，现行60/40仅provisional，DONE非履约 |
| AC-ARCH-P05 | 报价读无cost字段、错币/版本/MOQ/pack超限、规则变更后转单；拒绝或原币整箱草稿，历史不可覆盖 |
| AC-ARCH-P06 | 本地同SKU跨仓未完PO/plan、FBA同观测不同键、跨来源并发承诺、撤权重放；现有规则保持，候选统一承诺防重，不自动下单 |
| AC-ARCH-P07 | 无ledger/负余额、过期/未来/缺失FBA观测、500条截断、tenant/SKU未交PO重复分摊各仓；UNKNOWN非0，来源数量分列 |
| AC-ARCH-P08 | 7/28日缺覆盖/缺行、MOCK/LIVE混源、显式0与未知、无订单权限；不给误导需求率或补货量，历史信号非预测 |
| AC-ARCH-P09 | 旧Listing映射/新观测/报价/策略变化、同键换主体、无金额权限Detail、无approve直接实下单；拒绝或本地唯一DRAFT |

[API-003](../architecture/api-endpoint-inventory.md)49个方法与测试入口静态核查；新增候选未执行，AC-ARCH-01–05仍NOT_VERIFIED。

### 第十七轮 · FBA异常与数据同步验收（候选，未执行）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-S01 | 旧FBA默认FULL迁移、缺VIEW、REVIEW冒用RESOLVE、grant超委托/自改、并发撤权；默认拒绝且不降原六能力，审计与版本重验 |
| AC-ARCH-S02 | 100货件有界/部分scope、跨PO/ASN差异误认损失；明确truncated/未知，不确认Amazon库存或财务损失 |
| AC-ARCH-S03 | 批量重复/跨站/跨仓/无assignee授权、指纹或版本漂移、预检后撤权、无confirmed；原子拒绝，RESOLVED非外证 |
| AC-ARCH-S04 | Catalog LISTINGS/FBA分支权限、错Seller/region/授权版本、过期lease/token及重试；禁止MOCK覆盖，页commit原子，不写物理入库 |
| AC-ARCH-S05 | Orders mode混用、缺角色/撤权、过期epoch、分页中断、完整末页；不提前水位、不误称30min增量或全部历史 |
| AC-ARCH-S06 | Finances发起主体/后台委托失效、权限/凭证漂移、重复页；不提交越权事件、不确认利润或过账 |
| AC-ARCH-S07 | Ads跨Profile/币/来源、金额字段越权、同importer自审、重叠日期/活动、假LIVE；拒绝或REVIEWED_UNVERIFIED，Seller OAuth不复用 |
| AC-ARCH-S08 | Demo/Sandbox在prod/真实库开启、LOCAL-混合真实事实、重放换actor/旧授权、busy page；候选拒绝，原真实数据不变，合成源隔离 |
| AC-ARCH-S09 | job status越权/泄露token、后台重试未经委托、局部扫描误全量；拒绝、只返回批准最小DTO、审计可追溯 |

[API-003](../architecture/api-endpoint-inventory.md)42项静态源码及代表测试入口已读，新增候选未执行，AC-ARCH-01–05仍NOT_VERIFIED。

### 第十八轮 · 财务核心验收（候选，未执行）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-F01 | 同源键事实改变/换actor重放、手工冒LIVE、错订单/退款行仍关联；拒绝或仅原回执，保留原始事件及审计 |
| AC-ARCH-F02 | 叶子缺失/异币/未知分类/父子双计、规则更新历史漂移；不发布虚假分类总额，不正式过账 |
| AC-ARCH-F03 | 分摊不守恒/跨订单行/同maker审批/旧digest/重开历史；拒绝或新版本保留审计，不确认COGS |
| AC-ARCH-F04 | 广告重复SKU/跨店共享SKU未授权/basisPoints超10000/舍入残差/同费跨源；拒绝或未核归属与余量，不重复扣费 |
| AC-ARCH-F05 | 报告列表或100行可见截断、资金/订单/原件越权；完整聚合先授权，未知不填0，不泄露原件 |
| AC-ARCH-F06 | 三方净额相等但缺声明/行/异币/多结算/共享报告/方向或叶子差异；阻断SOURCE_AMOUNTS_AGREE_UNVERIFIED |
| AC-ARCH-F07 | 映射POST预览无写、草稿SHA变更、同申请人/创建者批准、OWNER_REVOKED、旧evidence；拒绝或NOT_ACTIVATED回执 |
| AC-ARCH-F08 | 来源review自审/指纹漂移/重复结算报告/版本CAS失败；拒绝，APPROVED不等于bank/ledger |
| AC-ARCH-F09 | 手工账单跨币/同事件双链接/无真实期间及归属证明/越权解除；拒绝或内部审计关系，非到账 |
| AC-ARCH-F10 | Reports凭证/角色版本撤销/旧lease/重启主体变更、partialScan空异常、无字段权限聚合；失败封闭，不解锁G1/实际净利润 |

[API-003](../architecture/api-endpoint-inventory.md)57项候选及代表测试入口静态审查；旧索引漏录已补2条，全量重新扫描及Spring mapping待核；新增验收未执行，AC-ARCH-01–05仍NOT_VERIFIED。

### 第十九轮 · 费用证据、退款与外部角色验收（候选，未执行）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-X01 | 费用冲突集合部分无权、同结算行/跨源同键、V102历史捕获缺失、审计重复；拒绝或HOLD，未匹配非无重复 |
| AC-ARCH-X02 | 期间/币/归属维度重复扣减、样本截断、缺费用类别或外部原件；原币及唯一来源、UNKNOWN非0，无实际费用确认 |
| AC-ARCH-X03 | V171旧claim、包裹跨仓/重复/超总数量、maker或V34/V35作者自审；拒绝，不写库存/COGS |
| AC-ARCH-X04 | V1/V2跨协议重复回执、旧key/错scope/签名内容改变、差异与QC三主体冲突；拒绝或quarantine hold，不认物理收货 |
| AC-ARCH-X05 | key possession过期/重复/限频/自证/撤销；不通过或KEY_POSSESSION_ONLY，不授机构身份 |
| AC-ARCH-X06 | 托管dossier旧出库/自审，原件错SHA/类型/AV/重复，scope前置及提交撤权；拒绝或仅本地一致，无COGS |
| AC-ARCH-X07 | metadata未授权、容量局部范围、保留提案/审核冲突、到期或legal hold释放请求；拒绝或审计保留，不删不下载 |
| AC-ARCH-X08 | issuer key撤销/签名漂移、离线PKIX/CRL过期及非授权信任锚；技术就绪不等于外部身份/接货/平台履约 |
| AC-ARCH-X09 | Orders/Finances请求人与审核人相同、缺SECURITY_REVIEWER、grant变更/7日过期、紧急revoke并发；拒绝/STALE/撤销，不自动授权 |
| AC-ARCH-X10 | 全量索引含全限定映射、同文件多类、隐式/过滤器入口边界，候选词典/同grant/字段/独审复查；静态完成不冒称运行时授权 |

[API-003](../architecture/api-endpoint-inventory.md)53项静态核查，新增候选未执行；AC-ARCH-01–05仍NOT_VERIFIED。

### 第二十轮 · 全局架构一致性验收（候选）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-G01 | 静态全主源码扫描含全限定注解及同文件多类；477条显式注解行一致，本轮通过静态子项；运行时按profile/condition/Filter/代理核实际mapping仍NOT_RUN |
| AC-ARCH-G02 | 七份生成输入185唯一method/path全部匹配，本轮通过静态子项；运行时DTO/schema、HTTP、实际页面调用待验 |
| AC-ARCH-G03 | 90权限码字典、75种词法出现、15未直接出现、0未注册，8协议例外；静态子项通过，未使用码FR/角色/候选API追踪及动态AND/OR评审待验 |
| AC-ARCH-G04 | Ads import权限冒用review、自审、跨Profile/重叠来源；拒绝，独立review及原证范围，无LIVE/利润升级 |
| AC-ARCH-G05 | 局部店铺或缺旧FBA能力调用全租户ops scan、撤权调度；拒绝，不清除其他范围finding |
| AC-ARCH-G06 | OrderItemView金额无field、reference未知/PII用途不符、搜索/缓存/导出泄漏、金额缺失伪0；拒绝或批准最小投影，旧staff兼容性须验 |

AC-ARCH-G01–03仅上述静态子项已核，其余未执行，AC-ARCH-01–05仍NOT_VERIFIED。[API-003](../architecture/api-endpoint-inventory.md)记录基线和限制。

### 第二十一轮 · 角色、授权用途与投影验收（候选）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-M01 | 90唯一字典码×10模板全部900格为B/E/—，实例无业务、Owner/只读无默认敏感权限；本轮静态计数核对通过，实际授权未执行 |
| AC-ARCH-M02 | 15未直接引用码全部对应已存在FR及候选操作，实例目录缺专用读权限保持拒绝；本轮静态追踪通过，待决策未签署 |
| AC-ARCH-M03 | 复合grant、共享SKU、调拨双仓、未来新增店铺、空scope、旧context；任一必要动作或范围不足拒绝，不拼接扩权 |
| AC-ARCH-M04 | role.grant/revoke不同purpose、Q外部角色审核冒用成员委派、自授审核者、撤销最后Owner及紧急撤销；拒绝或受控恢复，不产生隐形授权 |
| AC-ARCH-M05 | 同一actor通过多角色/任务身份自审，批量审批证据/版本变化；拒绝，保留原独立主体/资质 |
| AC-ARCH-M06 | 动态action/stream/type未知、混合权限差量只具单侧资格、全局scan部分scope；拒绝，不写其他范围 |
| AC-ARCH-M07 | 菜单可见但按钮缺权、无金额字段、PII用途不符、直接API/导出/缓存/下载泄漏；拒绝或批准最小投影，REDACTED非UNKNOWN/0 |
| AC-ARCH-M08 | 实例管理员业务访问、未批准目录GET、备份恢复目标错配、恢复后自动OAuth、未签关账；拒绝，真实门禁保持 |

M01–02仅静态设计子项已核，M03–08及全部运行验证未执行；AC-ARCH-01–05仍NOT_VERIFIED。见[IAM](../architecture/tenant-bootstrap.md)。

### 第二十二轮 · 数据模型一致性验收（候选）

| ID | 场景与预期 |
|---|---|
| AC-ARCH-DM01 | 123迁移路径/blob与第九轮相同、74唯一FR均定位代表实体或非持久化/缺口、表名均存在209表索引；本轮静态子项通过 |
| AC-ARCH-DM02 | disposable PG18空库与代表旧版本迁移、Flyway validate及pg_catalog对照实际列/约束/索引/函数/trigger/视图/权限；未运行 |
| AC-ARCH-DM03 | 同UUID跨租户/同租户错站/仓/PO行、角色NULL重复、旧Owner迁移越权、最后Owner/撤权并发；拒绝、旧事实不改归 |
| AC-ARCH-DM04 | Listing/成本已封闭历史区间重叠、NULL历史receipt warehouse、缺证据revision；待核/拒绝，不补造或擅改原归属 |
| AC-ARCH-DM05 | QC隔离重复放行、并发超收超扣、调拨两端/在途及FBA/本地重复计量；数量守恒、独立事实及回归 |
| AC-ARCH-DM06 | V30同租户错站/异币/无结算归属、V92/V112互斥及费用余量、银行手工对照冒真；拒绝/HOLD，不重复扣费 |
| AC-ARCH-DM07 | V113/V116/V126不同revision、旧worker/授权/证据、历史冻结及退款补偿；失败封闭，不覆盖历史或确认利润 |
| AC-ARCH-DM08 | 前向迁移回填未知、备份恢复、RLS/连接池跨租户、运行权限/查询计划；未审批不切换，真实库禁止破坏性脚本 |

DM01静态子项通过，DM02–08及所有运行验证未执行；AC-ARCH-01–05仍NOT_VERIFIED。[DATA-003](../architecture/physical-data-design.md)保留详细依据与缺口。


### 第三十轮 · 页面设计一致性验收（候选）

| ID | 场景及状态 |
|---|---|
| PD30-C01 | 71页唯一ID/路径/四字名称，71详细标题与FR一致，74 FR含2横切，P2总账排除；静态通过 |
| PD30-C02 | 首表74 FR→页面PD组→53已登记AC、物理设计映射；静态通过，逐FR正反例/执行待核 |
| PD30-C03 | 90权限/477唯一API及75词法引用、331主源码blob复用；静态通过，运行授权与独审待核 |
| PD30-C04 | 34个菜单显式单method路径与索引匹配；逐按钮、相对路径、OpenAPI DTO/错误/分页/状态未验 |
| PD30-C05 | 123迁移blob一致、209表索引及124代表实体引用存在；静态通过，DM02～08未运行 |
| PD30-C06 | 71 PD组运行及维护者评审，AC-ARCH-01～05、G1/G2/G3；NOT_VERIFIED |

15组可定位缺口及关闭条件见[RTM](traceability.md)。C01～05仅静态子项，不改变既有AC状态；所有运行测试须按隔离环境及现有CI规范执行，不在真实持久库seed或破坏性测试。


### 第三十一轮 · 系统设置专项验收（候选，未执行）

| ID | 页面/场景与期望 |
|---|---|
| PD31-M | 邀请显式角色/同租户scope、过期与重放/撤销、已有账号不覆盖、最后Owner、并发锁顺序；不扩大权限 |
| PD31-R | 模板不自动授予、未知码与超委派拒绝、旧版本、独审不同人、重复命令不伪造审计 |
| PD31-S | 两租户一读一写、两标签页切换，旧上下文写入拒绝而非回退至另一Owner租户；同grant、撤权后worker/下载重验 |
| PD31-P | 16 code points/72 UTF-8边界、错误旧密码、版本CAS、旧session拒绝、DB异常、CLI仅有效Owner及本人会话候选 |
| PD31-C | 参数注册键、类型/引用/版本/双语、禁止密钥和真实门禁，复用专项设置 |
| PD31-A | 审计只读、源权限及字段、全局密码audit不虚构租户、脱敏、游标和导出撤权 |
| PD31-E | 文件4字节至2MiB/类型/AV/SHA、审计失败不出字节、保留>now+1day、七命令独审、容量SET/DISABLE及REVIEWED_NO_DELETE |

详细现有测试方法及候选动作见[页面规格](../design/pages-01-system.md) PD31各组。以上仅设计验收定义，未运行；不改AC-ARCH或SEC-PASSWORD验收状态。


### 第三十二轮 · 实例管理专项验收（候选，未执行）

| ID | 页面/场景与期望 |
|---|---|
| PD32-T | 并发bootstrap、已有tenant无凭据冲突；实例无业务权/Owner无实例权，目录缺read拒绝；首Owner身份匹配、过期/重放、失败引导保留；暂停/恢复版本、旧上下文/worker/下载失败封闭，恢复不启真实门禁 |
| PD32-H | 实际DB断连、错误服务身份、HTTP200但DOWN、超时/媒体/跳转、Redis未配置与故障、过期采集UNKNOWN、私有Actuator外部拒绝、健康UP不等于生产许可 |
| PD32-B | V68仅独立disposable；真实归属/加密/SHA/PG版本/独立目标及审批、恢复后旧session/worker不复活、跨项目/错误库拒绝、完整数据/权限/证据复核、真实RPO/RTO和PITR独立签收、无在线覆盖/删除 |

见[页面规格](../design/pages-02-instance.md) PD32-T/H/B及[V141](../operations/v141-pg18-physical-capacity-wal-backup-restore.md)。未执行新脚本/真实库，不改变AC-ARCH-DM08或G2/G3状态。


### 第三十三轮 · 成本核算专项验收（候选，未执行）

| ID | 页面/场景与期望 |
|---|---|
| PD33-H | 历史500条不当全量、非负参考成本/未知、半开有效期/封闭区间/并发、未来版本及冻结报告不漂移；跨币及授权不足拒绝 |
| PD33-E | V91八类正数站点原币、批量1–20原子性、来源键/SHA差异、两类碰撞审查枚举、独审和完整scope；重复疑点不确认双扣或真实外证 |
| PD33-A | 1–100行单维度、期间≤92日、原币余额、V92单活动方案/V112互斥并发、独审及重扫，V246微单位残差守恒；未签分摊与资本化不入账 |
| PD33-G | V252选定只读租户不可回退、原批次范围与全局容量、跨期退款/金额/实收处置，旧证据及不完整授权阻断；敏感度不等于COGS，实际值NULL |
| PD33-C | 源不可变、版本/证据/权限重验、独审、重复冲销拒绝、冻结报告/会计期间及G1政策门禁，V123批准不等于通用更正或过账 |

见[页面规格](../design/pages-03-cost.md) PD33-H/E/A/G/C与[财务规则](../product/finance-rulebook.md)。既有测试方法仅静态定位，本轮未执行，AC-ARCH-DM04/06/07、G1/G2/G3未关闭。


### 第三十四轮 · 财务管理专项验收（候选，未执行）

| ID | 页面/场景与期望 |
|---|---|
| PD34-T | sourceType必填、签名金额与原币、来源唯一/手工LIVE分离、键集与完整scope、已有退款关联更改阻断、分类版本及独审不改源 |
| PD34-R | 报告行限制不当全量；五类tuple、净额方向/订单差异、双SHA和独审；92日、直接link跨期、唯一事件/站点币种及审计，匹配不确认到账 |
| PD34-P | 应收应付与采购付款共享源、部分/预付、多对多核销守恒、未知账龄、跨主体/币种/重复分配、冲正独审 |
| PD34-B | 严格CSV 64KiB/50行/7列、PII拒绝、FX精度/未知费、唯一候选及同币独审、摘要漂移、PingPong双腿/拆并，银行核证仍false |
| PD34-X | 1 base=rate quote、历史来源/版本/日期/舍入、缺率NULL、双视图不重复收入、声明FX不等于政策 |
| PD34-C | 完整scope/源清单、时区/期间重叠/后到事件/撤权、独立关账及重开，G1未签不启按钮 |
| PD34-L | P2首发无菜单或可用API；不由内部匹配/报表推导总账 |

见[页面规格](../design/pages-04-finance.md) PD34各组。既有测试仅静态定位，本轮未执行；AC-PD-08/09、AC-ARCH-DM06、G1/G2/G3不关闭。


### 第三十五轮 · 利润报表专项验收（候选，未执行）

| ID | 页面/场景与期望 |
|---|---|
| PD35-O | readiness 366日全期与50行分离，V188基线+当次成本、签名费用/原币/缺类别/重叠、无权和未知不为0，实际利润NULL |
| PD35-D | V33签名金额与退款阻断、多SKU守恒，30订单页/末页/UTC及实时CSV为ORDER粒度；不可前端拼全期或重复广告金额 |
| PD35-P | 退款posted时间与订单cohort分离，跨站/期间唯一清单、重叠/漏段/同日超限、资金转移非收入，未签不确认损益 |
| PD35-I | 当前数量非历史金额、转移/在途/批次守恒、跨币及范围授权、无获批计价不展示实际库存价值 |
| PD35-E | 92日/5000订单/1000SKU、并发3活跃、10单批、5次暂停/step无操作、worker撤权、V194 legacy/blocked/空cohort阻断整期及CSV、双粒度不合计、冻结复算/下载权限 |

见[页面规格](../design/pages-05-profit.md) PD35各组及[财务规则](../product/finance-rulebook.md)。既有测试方法只静态定位，本轮未执行；AC-PD-08/11/12及G1/G2/G3不关闭。


### 第三十六轮 · 店铺管理专项验收（候选，未执行）

| ID | 页面/场景与期望 |
|---|---|
| PD36-S | tenant/key重放、名称/region、Owner目录与OPERATOR_READ区别、跨租户Seller归属不泄漏/不迁移、生命周期fence及历史保留 |
| PD36-M | >100站点不当全量、同外部ID跨店、UNCONFIGURED添加及已连接拒绝、目录币种时区、添加/验证竞态、撤权直链与旧上下文 |
| PD36-C | 独立开关、cookie/state/allowlist/一次性code、外部交换及验证间撤权/暂停/轮换、method隔离、24h参与/7日角色/独审、V116双revision与全stream旧任务、不回显secret |
| PD36-A | Seller CONNECTED不推Ads、3–80 profile及同scope重放/错scope拒绝、MOCK/MANUAL不升级、独立撤销/旧任务和秘密隔离 |

见[页面规格](../design/pages-06-shops.md) PD36各组。仅静态定位源码及测试文件，未执行实际HTTP/PG18或真实授权；AC-PD-01/05、G2/G3不关闭。


### 第三十七轮 · 商品管理专项验收（候选，未执行）

| ID | 页面/场景与期望 |
|---|---|
| PD37-P | SKU大小写/边界/重复409、裸after与筛选、旧PATCH、归档与map并发/未完采购库存、共享SKU范围与历史保留 |
| PD37-L | 1–100/80字符/ASIN NULL、字面前缀及跨站游标、active/latest差异、MOCK/未知源时间/summary冲突、旧grant/lease/重启、非全期快照 |
| PD37-M | 同目标重放/解除204、旧version/历史区间并发与唯一候选、跨店共享SKU双边scope、历史缺证不回填/冻结不改 |
| PD37-C | 分类循环及并发、同tenant父/单位、在用引用、正倍率与维度/包装版本、历史数量守恒；政策未签不启用 |
| PD37-I | 文件/模板/行级范围、预检不写、原子commit与旧摘要/撤权/并发、重复key、恶意文件/公式/跨租户下载及过期 |

见[页面规格](../design/pages-07-catalog.md) PD37各组。既有测试方法仅静态定位，未执行新测试；AC-PD-01/11、AC-ARCH-DM04及G2/G3不关闭。


### 第三十八轮 · 订单管理专项验收（候选，未执行）

| ID | 页面/场景与期望 |
|---|---|
| PD38-O | 三维状态并存、跨站键集/80字符/1000行上限、未知/空/旧观察、金额字段/PII隔离、24h初窗/末页水位/PAUSED/重复页、授权重授ABA及旧worker；不冒称历史全量或实际利润 |
| PD38-R | 退款未匹配保留、V34跨事件数量/V35签名原币金额/撤回顺序、V63旧revision、V171/V172独审与数量/包裹唯一、note必填/分仓及处置差异、V99跨版本去重/签名和QC hold、全局原批次容量和真实COGS NULL；无实际库存或会计写入 |

见[页面规格](../design/pages-08-orders.md) PD38-O/R。既有测试仅静态定位，未执行；AC-PD-07/11及G1/G2/G3不关闭。


### 第三十九轮 · 采购管理专项验收（候选，未执行）

| ID | 页面/场景与期望 |
|---|---|
| PD39-S | 目录全量/编码唯一/租户与权限、90日历史ETA/样本阈值及无数据不100%、引用保护 |
| PD39-P | MOQ/pack和上限、旧movement/报价/政策、FBA双分支及同观察重放、跨本地/站点/直接PO重复需求、旧计划不下单 |
| PD39-O | 1–100行原币/签名精度、重复创建、creator/submitter独审、已发ASN取消/旧版本/并发收货、无权金额投影 |
| PD39-R | ASN承诺与未关联收货反向校验、幂等及响应丢失、QC-HOLD/缺仓回滚、旧NULL仓/legacy负调整、分件守恒与独立放行一次/0合格 |
| PD39-T | 退货可空reference、拒收容量、差异无body/旧快照、索赔永久唯一/独审/关闭不记款、0回执与差异、无二次扣库存 |
| PD39-PAY | 发票多PO及贷项/部分预付/多发票核销、跨币/超分/重复凭证/撤权/独审、同FIN-P唯一事实、不从PO或CLOSED推已付 |

见[页面规格](../design/pages-09-purchasing.md) PD39各组；现测试仅静态定位，未执行。AC-PD-06、AC-ARCH-DM05及G1/G2/G3不关闭。


### 第四十轮 · 库存管理专项验收（候选，未执行）

| ID | 页面/场景与期望 |
|---|---|
| PD40-F | 最新先筛、NULL/0/STALE、旧LIVE不回退、跨站游标与同步变化、不同事实不混 |
| PD40-W | 唯一编码/QC-HOLD、错仓、超过200/resolve、旧NULL仓、停用引用和权限 |
| PD40-B | 分件完整守恒、grade与release独立、上架不增余额、501批次、预览与提交版本/ABA、过期及日界 |
| PD40-L | 账簿空聚合非实物0、SKU点斜杠搜索、归档与历史、累计/余额/在途不重计 |
| PD40-M | V40直接COUNT门禁、V50独审/盘盈不增、双仓同grant、即时双腿/待签收可售、回执差异/证据冲正及处置不二扣 |
| PD40-A | 目标严格大于阈值、等阈值LOW_STOCK、缺观测NULL、未交量不重复扣、状态/扫描范围 |
| PD40-S | V203唯一历史关联/全局容量、V204签名绑定与重复、旧版本及缺外证实际COGS NULL |
| PD40-3 | 无配置/公钥不证身份、错仓/重放/乱序、期初期末守恒、外部连接/撤销与独立证据 |

见[页面规格](../design/pages-10-inventory.md) PD40各组；现测试仅静态定位，未执行。AC-PD-06/07、AC-ARCH-DM04/05及G1/G2/G3不关闭。

### 第四十一轮 · 物流管理专项验收（候选，未执行）

| ID | Given / When / Then 验收重点 |
|---|---|
| PD41-F | 错站/游标/重复key/异payload拒绝；100/500/1000边界+覆盖；MOCK与MANUAL不混；PROPOSED阻发运、无关联仍可发运的现风险须用目标批次门禁复验；PO/ASN容量并发、整行链接、独立差异复核、RECONCILED仍非实收；版本/ABA及无权限关闭拒绝；工作台旧fingerprint、批量部分失败、重复key、撤权、preflight后变化均重验 |
| PD41-H | 多货件多箱拆分与实收差异、乱序事件/未知ETA、不可覆盖提单；重复原件行、同币金额守恒、尾差、V92/V112互斥、跨币/基数/政策未签阻断；物流事件与费用确认分离，资本化候选不得自动确认真实COGS |
| PD41-B | FBA/FBM混单、拆包和多订单共享费用、错仓/claim/旧密钥、重复签名、失效来源、无真实承运商交付不得标实发；退货与出库及退款分离，不重复扣费；缺PII/金额权限不泄露；无3PL配置禁真实动作 |
| PD41-C | 同租户重复编码、跨租户不可见、编辑版本冲突、在途引用及停用/恢复、无服务能力不自动选择、连接秘密不得进入DTO/日志、历史不可硬删；N接口未实现前禁操作 |

见[页面规格](../design/pages-11-logistics.md) PD41；现测试只静态定位，未执行专项HTTP/PG18/浏览器。AC-PD-06/07/08及G1/G2/G3不关闭。

### 第四十二轮 · 广告管理专项验收（候选，未执行）

| ID | Given / When / Then 验收重点 |
|---|---|
| PD42-R | Seller已授权/Ads OFF及Profile错scope；同reference规范化重放、变payload409、31/32日期及200/201行、字符/精度/原币/来源/重复行；50/100/500非全集、空与明确0；导入者自审批准/拒绝均403，独审并发重叠整批原子回滚、审核后不可覆盖、撤权/旧预览/报告更正版；本地摘要不证原件，已审仍未验证/未过账 |
| PD42-A | V36相同key同事实重放、不同key同收费不得自动合并、错站SKU及归因、1/10000/超100%、200/201行、微单位尾差（0.000001及两个50%）、无独审/CAS、撤回重建ABA、历史截断；广告指标零分母/未知/跨币/重叠粒度/延迟归因、先聚合后计算；Ads与Finances同收费只归一次，贷项/税费/期间/未分配余额独立，归因销售不重复计收入，未获证不确认利润，无权字段/导出拒绝 |

见[页面规格](../design/pages-12-ads.md) PD42；现测试只静态定位，未执行专项HTTP/PG18/浏览器。AC-PD-05/08及G1/G2/G3不关闭。

### 第四十三轮 · 经营总览专项验收（候选，未执行）

| ID | Given / When / Then 验收重点 |
|---|---|
| PD43-D | 0/未知/部分/过期及无观测SKU、最新NULL时间与质量时效；100/101站点，两个店铺同站点码独立、部分授权不泄露计数/金额/CSV；旧报告成功后新失败/不同期间、无ELIGIBLE贡献NULL、历史总订单不作今日销量；RR与跨请求/CSV另取区别；日界/DST、同币/跨币、退款/广告收费排重、期间及增长率零分母、聚合与排行/回钻同scope，未核净利润NULL；空/失败及键盘/移动视图 |
| PD43-T | ACTIVE含暂缓、ACTIONABLE到期恢复、ALL终态，snoozed交集不重复计；101+完整队列分页、错tenant/actor/filter游标、状态/时间/授权变化后重置；FBA VIEW过滤在分页/统计前，其他源权限不泄露；并发认领、非本人状态变更现风险、15/60/240/1440、DONE/CLEARED边界、重复/撤权/版本ABA，手工scan全租户门禁；统一source去重、审批/原单失效、到期不批准、DONE不解除财务阻断；无统一投影前不称全部我的任务 |

见[页面规格](../design/pages-13-dashboard.md) PD43；测试只静态定位，未执行专项HTTP/PG18/浏览器。AC-PD-01/11及G1/G2/G3不关闭。

### 第四十四轮 · 运营管理专项验收（候选，未执行）

| ID | Given / When / Then 验收重点 |
|---|---|
| PD44-R | target=point拒绝、48h/未来5min边界、reserved NULL不扣、无观测/过期/混源、500截断、28日覆盖与取消退款未扣、MOCK/零率、MOQ/箱规/原币、同key同actor及同观测防重、不同观测/人工PO/跨Listing承诺并发、旧政策/报价/映射/授权、取消后旧观测不重建、仅DRAFT |
| PD44-E | 复用PD43-T；tenant锁/多实例scan、失败回滚、规则停用/源消失不冒称解决、DONE源升级、部分FBA保留及跳过、30建议/30日UTC/100 actor/20复发截断、推荐非自动分配、财务limit及20/20部分扫描、无权金额与其他规则分类不泄漏 |
| PD44-C | 八规则默认version0、LOW_STOCK 0..10000及其他拒阈值、旧版本/同值/首次审计、九优先级不得降级及同值增版、理由边界、配置与scan并发、专项撤权、调度OFF及多实例不等于全局一次，不改原业务/财务 |
| PD44-A | 各原域独立maker/checker、全行scope/双仓/字段与专属角色AND、旧digest、重放/拒绝、单Owner等待、投影源漂移、通用DONE与批量批准禁止、无权原单深链及失败不确认利润 |
| PD44-N | 本人/跨人篡改、接收者有效授权、同源版本重复投递/新版本再开、批量已读范围、撤权后历史和排队抑制、通知失败不回滚业务、时区/免打扰及外部OFF、未读计数同scope、已读不关闭待办 |

见[页面规格](../design/pages-14-operations.md) PD44；未执行专项HTTP/PG18/浏览器或并发复现。AC-PD-04/06/11及G1/G2/G3不关闭。

### 第四十五轮 · 数据管理专项验收（候选，未执行）

| ID | Given / When / Then 验收重点 |
|---|---|
| PD45-S | 持久计划与poll/step/退避区分；同周期多worker、重启、时钟、429、停用及旧授权、mode隔离；活动run不重开，Orders PAUSED不可误恢复，Catalog/Finances start新generation明示 |
| PD45-T | kind/state/limit、全租户summary未筛选、hasMore无cursor、页数非百分比；lease/token/退避与末页watermark、旧worker/撤权重授ABA、Reports双revision/部分文档及checkpoint、跨站字段授权；取消不回滚、成功不确认利润 |
| PD45-B | 历史窗口N，候选逆序/未来/合法留存/未知覆盖、重叠去重、旧观察不覆盖新、增量并发水位隔离、部分/空/撤权，禁止数据库改水位 |
| PD45-I | 银行65536/50边界、UTF8/BOM/header/金额/FX/原币/重复entry/SHA/statement冲突、跨站外证；恶意文件/AV不可用/公式/权限、staging失败不入库、原域提交边界、报告原件非公开上传、有限行非全额，哈希不认证 |
| PD45-L | 错误码与HTTP分类分离、历史缺失、限流/耗时不伪造、脱敏及跨租户字段授权、同scope导出、保留及重试原任务，不重播请求 |
| PD45-M | Demo默认OFF/真实库拒seed及LOCAL-非隔离、跨租户/非LOCAL、同key同body/冲突、失败不导入、NOWAIT单页fence、真实/合成分离、公共Pages无认证数据，不自动删污染 |

见[页面规格](../design/pages-15-data.md) PD45；未执行专项HTTP/PG18/多worker/浏览器。AC-PD-05/10/11及G1/G2/G3不关闭。15/15设计覆盖非功能完成或运行验收。

### PD47 · 功能范围与原型准入（候选；未执行运行）

| 编号 | Given / When / Then | 状态 |
|---|---|---|
| PD47-C01/C02 | 74 FR/RTM及71页与15组精确标题、71专项PD对应、53 AC引用可定位；横切UI/API适用全部 | 静态检查通过，运行OPEN |
| PD47-C03/C04 | 90码与477端点索引一致；未知权限默认拒绝；按源完整method/path、DTO、动态条件、同grant、Maker/Checker逐动作验证；N不可执行、相对别名不得误报缺口 | 字典静态通过；方法级部分，运行OPEN |
| PD47-C05 | 123迁移原blob/209表静态字典/124代表表对应；隔离PG18真实Flyway、pg_catalog、约束与升级测试独立 | 静态通过；运行OPEN |
| PD47-C06 | FR优先级派生62 P0/8仅P1/1 P2隐藏；维护者确认范围、待决策与原型准入，原型通过后才重构；不替代G1/G2/G3 | 签收OPEN |

详细证据与局限见[RTM PD47](traceability.md)；产品设计签收见[DEC-001](../governance/decision-register.md)。不将快CI替代浏览器/HTTP/PG18及独立真实证据，不关闭AC-ARCH/AC-PD或G1/G2/G3。

### UI-PROTOTYPE-01 · 视觉与交互评审（候选验收，未执行）

维护者已签收PD47-C06的产品范围/原型准入部分（[DEC-PD-02](../governance/decision-register.md)），不是视觉通过。首批基线及实际组件复用见[DESIGN](../../DESIGN.md)。设计交付须有真实可查看设计稿/可审查合成原型而非仅文本；标明pageId/PD/FR、正常及适用空/加载/错误/权限/部分/过期，独立内容、过滤/详情/返回/焦点、响应式与中英、UNKNOWN/原币、状态限制；无真实业务调用。维护者另行批准设计系统及最终原型后才重构，后续真实HTTP/PG18/浏览器及G1/G2/G3不被本验收代替。
