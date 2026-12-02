# DEC-001 · 设计决策与开放问题登记

**状态：开放**。暂定项并非用户已认可的实际业务规则；没有对应负责人确认的决策不得标为 Accepted。

| 决策号 | 议题 | 建议默认/候选 | 当前状态 | 影响文件 | 关闭证据 |
|---|---|---|---|---|---|
| DEC-01 | 产品用户范围 | 自有店铺个人自托管，单店100 SKU/日100单以内 | 维护者已确认产品范围；非G1签署 | PRD, IAM | 产品负责人确认 |
| DEC-02 | 首发 Marketplace/Region | US/NA 单店 | 维护者已确认目标；真实站点待核 | SP-API, UI, 数据模型 | 实际试点站点清单 |
| DEC-03 | FBA/FBM | FBA海运 + FBM美国3PL；首次只读 | 业务需求已确认；3PL能力/实际验收待核 | 业务流程, 库存 | 卖家运营确认 |
| DEC-04 | 租户角色与组织模型 | tenant + account scope + RBAC | 待确认 | IAM, ERD, API | 技术/产品评审 |
| DEC-05 | 商品 SKU 映射 | 内部 SKU 独立，映射允许版本化和待处理 | 待确认 | SKU、订单、库存 | 脱敏映射示例 |
| DEC-06 | 商品成本口径 | CNY/USD采购原币 + 实际批次证据；FIFO/移动平均/实际批次待选 | 未决定、未签署 | 财务、ERD | 财务确认 |
| DEC-07 | 经营利润与费用 | 全成本利润目标，Ads/海运/3PL/PingPong费用分列，贡献与到账隔离 | 需求确认；费用公式、独立财务签署待定 | FIN、DATA、UI | 公式例子验算 |
| DEC-08 | 汇率 | USD/CNY双币展示；保留原币，汇率来源/日期/精度/舍入待选择 | 展示需求确认；政策未签署 | FIN、报表 | 财务确认 |
| DEC-09 | Auth/自举 | 早期本地实现采用环境变量首次 Owner 初始化 + Session/CSRF；正式 OIDC/MFA/RBAC 待确认 | 实施中，**未正式签署** | IAM、安全、API | 安全 ADR + 集成验证 |
| DEC-10 | 技术架构 | **已实施工程基线**：模块化单体、Java 25 / Spring Boot 4.1.2 / Gradle、React 19、PostgreSQL 18，Redis 8 可选（不用 Vue/Maven） | 工程已实施，**ADR 仍待正式签署** | ARCH、部署 | 技术负责人 Accept + 生产评审 |
| DEC-11 | 共享 Schema 租户隔离 | 租户字段 + 强制查询作用域 | Proposed ADR-0002 | ERD、安全 | 隔离威胁评审 |
| DEC-12 | 财务事实不可变 | 追加更正事件，利润投影可重算 | Proposed ADR-0003 | FIN、DATA | 财务/技术签署 |
| DEC-13 | 授权类型与操作权限 | 私有Seller US；4项角色报告已获批；Ads独立授权、3PL/PingPong权限未知 | 外部证明与受控批准待核 | INT | 注册/角色状态证明（不得贴密钥） |
| DEC-14 | 容量和备份 | 个人自托管、全部合法历史、30分钟增量目标；RPO/RTO待确认 | 待确认 | NFR、OPS | 运行需求确认 |
| DEC-15 | 开源协议与文档语言 | Apache-2.0、中英文入口及UI双语切换 | UI需求确认；正式许可/签署边界不变 | README、治理 | Maintainer 确认 |

## 第三轮 G1 选项和评审建议（并非批准）

| DEC | 默认候选 A（推荐评审） | 可选 B | 必须记录的业务证据 |
|---|---|---|---|
| DEC-01 | 自托管开源，自有卖家先试点 | 一开始提供他人 OAuth 公共服务 | 使用对象与授权责任 |
| DEC-02 | 首发 US/NA，一账号一站试点 | US+EU/JP 或多账号同时验收 | 目标站点与量级 |
| DEC-03 | FBA 订单/库存 + FBM 订单只读 | FBA-only 或 FBM 履约全流程 | 实际 FBA/FBM 业务比例 |
| DEC-05 | 内部 SKU 独立，冲突需确认 | 直接沿用 Seller SKU 主键 | 5 条虚构 SKU / 变体映射示例 |
| DEC-06 | 历史有效期成本（按订单时期） | 仅当前成本 | 历史成本修正/退货原则 |
| DEC-07 | “预估订单贡献额”，含明确已知交易/履约费用 | 仅“商品毛利”；或完整净利润（不建议首版） | [虚构账例](../product/business-scenarios.md) S-01/S-02 的财务审阅 |
| DEC-08 | 原币种并列，跨币合并暂禁用 | 交易日/月底换汇 | 汇率来源、日期和舍入策略 |
| DEC-15 | Apache-2.0，UI 中文优先 | 其他协议/全双语首发 | 维护者批准 |

正式选择需将选项 A/B/自定义、理由、审阅者、时间记录在 Issue #15；本表是待办，不是默认同意。参见 [G1 评审结果](g1-review-2026-10-30.md)。

## 第四轮 G2 关键待批准选型

| DEC | 需要签署的技术选择 | 推荐候选（尚未批准） | 影响 |
|---|---|---|---|
| DEC-04 | tenant + account 细粒度授权 | Tenant Membership + Role Binding + Account Scope | [SEC-002](../security/tenant-enforcement.md) |
| DEC-09 | API 身份认证 | 同源 Web 采用 HttpOnly Session + CSRF 防护，OIDC 后续可选；机器可读 OpenAPI 当前 bearerAuth 仅占位 | [ADR-0005](../architecture/adrs/0005-api-authentication-tradeoffs.md) |
| DEC-11 | PostgreSQL 租户隔离 | 复合 FK + service 强制过滤，RLS 作为可选纵深防御 | [DATA-003](../architecture/physical-data-design.md) |
| DEC-12 | 财务事实一致性 | 不变财务事实 + 版本化投影 + 事件关联证据 | [ARCH-003](../architecture/consistency-boundaries.md) |
| DEC-13 | SP-API 真实字段、角色和来源唯一键 | 仅 Mock 模式通过设计；取得权限后逐操作验证 | [INT-003](../integrations/amazon-data-contract.md) |
| DEC-14 | 历史数据留存/备份/吞吐 | 在试点负载明确后定 RPO/RTO/归档策略 | [NFR](../requirements/nonfunctional.md) |

注意：本地登录（SEC-003）已作为开发期最小实施，但不代表 DEC-09 获得生产安全签署。G1 仍未批准的 SKU/成本/税费口径决定表结构，因此 G2 的物理字段与 OpenAPI 不能直接转为 Accepted。

## 优先级与顺序

1. **G1 业务冻结**：DEC-01/02/03/05/06/07/08/15。
2. **G2 架构冻结**：DEC-04/09/10/11/12/13/14。
3. **G3 开发就绪**：正式 OpenAPI、物理 ERD 与 AC 测试计划必须落实，不依赖全部 P1 决策。

## 如何提交决定

每个决定在 GitHub Issue 留下：决定编号、所选方案、业务动机、拒绝的备选、影响文件、负责人、日期和审查状态。设计文档里提到的默认方案**不能替代签字**。如果业务事实改变，创建新 ADR/决策版本而不是静默覆盖。

## 维护者 2026-12-02 业务回执与未决项

维护者业务需求回执（2026-12-02）：中国供应商、采购原币 CNY/USD、FBA 海运头程、FBM 美国第三方海外仓、USD/CNY 双币报表、库存计价方法尚未决定、Amazon Ads 正在使用、PingPong 收款、全部合法可获取历史订单、每30分钟自动增量同步、中英双语切换。既有个人自用、US单店、FBA+FBM、100 SKU/日100单以内及双库隔离不变。此为产品需求确认，不是财务政策、第三方接口授权、真实测试或生产批准。 旧 G1 候选表保留为历史评审，不再视为现行未确认的业务偏好；上述需求回执不是 Issue #15 正式 G1/G2 关账。DEC-06/07/08 仍需选择、样例复算与独立批准。另待确认：3PL供应商及合法文件/API字段、Ads独立授权状态/广告类型、PingPong可获取的流水/提现/FX文件字段（不含账户/真实值）、可获取历史最早日期、备份RPO/RTO及独立审核安排。不得将未确定项自动设为默认。
