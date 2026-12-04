# Merchivra 文档中心 · 唯一现行入口

> **CURRENT · 文档导航。** 实时任务见 [现行计划](roadmap/current-plan.md)，事实与评分见 [当前事实](current-status.md)。main / Java25 / Gradle / PostgreSQL18 / React19 / Next.js16 / pnpm；pre-alpha，realizedNetProfit=null，Seller/Ads OAuth OFF，#104 NO-GO。

## 新会话入口

先读 [AGENTS.md](../AGENTS.md)、[任务队列](roadmap/current-plan.md)、[当前事实](current-status.md)，核实 main 和 Actions；不依赖旧聊天。详细交接规则见 [GOV-001](governance/document-control.md)。

## PRODUCT-DESIGN-01 · 产品与架构设计入口

[产品需求](requirements/mvp.md) → [功能总清单](requirements/functional.md) → [架构](architecture/overview.md) / [模块](architecture/modules.md) / [数据模型](architecture/data-model.md) / [IAM与权限](architecture/tenant-bootstrap.md) → [业务流程](product/core-flows.md) → [非功能](requirements/nonfunctional.md) / [验收](requirements/acceptance.md) / [追踪](requirements/traceability.md)。维护者已批准范围及原型准入，见[DEC-PD-02](governance/decision-register.md)；[统一设计系统与原型约束](../DESIGN.md)，原型另签后才重构，不把设计视为已实现。

[DS-01 交互原型](design/prototypes/ds-01/merchivra-ds-01.html)可直接在本地浏览器打开，用合成数据体验经营看板、订单、采购和利润页面。[评审证据](design/prototypes/ds-01/evidence.md)

## 先读这些权威文档

| 你要解决的问题 | 仅采用这个现行入口 |
| --- | --- |
| 项目实际实现了什么，哪些验收与生产阻断还存在 | [当前事实与精确 SHA](current-status.md) |
| 下一阶段哪些 P0 应先做，完成标准是什么 | [唯一现行计划](roadmap/current-plan.md) |
| 最新项目成熟度、为什么不是 90 分 | [当前事实](current-status.md) · [评分记录](governance/project-scorecard-v231-2026-11-24.md) |
| 代理/工程实现应遵守的强制规则 | [唯一 AGENTS.md](../AGENTS.md) · [ENG-001 工程实施规范](governance/engineering-standards.md) |
| 文档状态、为何保留旧 CI/PR/失败记录以及何时能称 VERIFIED | [GOV-001 文档控制](governance/document-control.md) · [DOC-196 审计](governance/docs-audit-2026-11-22.md) · [V191 历史审计](governance/docs-audit-v191.md) |
| 本地如何运行以及 Session HTTP 500 的友好处理 | [开发和诊断](development.md) · [独立 spark-db/Compose 安全](deployment/local-spark-db.md) |
| 按什么测试矩阵验收 Java/Next/PG18/浏览器 | [分层 CI/A3](testing/ci-policy.md) · [生产门禁（历史）](testing/release-readiness-v68.md) |
| 如何贡献、设计 UI、报告安全问题 | [贡献指南](../CONTRIBUTING.md) · [设计规范](../DESIGN.md) · [安全披露](../SECURITY.md) |

**注意：** `docs/roadmap.md` 和 `roadmap/mvp-freeze-release-v108.md` 是已明确标记 **历史归档**的旧计划，保留真实 A3、失败/复验及当时 P0 语义以便追溯，但**不再指导开发**。旧 `Agent.md` 兼容别名已删除，只有根 [AGENTS.md](../AGENTS.md) 生效。

## 按领域保留的文档目录（每个目录的用途）

| 路径 | 内容、保留理由 | 入口或代表性证据 |
| --- | --- | --- |
| `finance/` | **最高 P0**：真实收入、各类原币费用、重复收费、结算行和实际批次/退款 COGS，V91–V231 本地/第三方缺口、原始文件字节核对和版本阻断 | [V230 八类费用外部证据缺口](finance/v230-external-source-proof-dossier-and-owner-workflow.md) · [V229 原始来源审计](finance/v229-source-review-audit-integrity-and-external-proof-hold.md) · [V182 归属复核](finance/v182-settlement-attribution-evidence.md) |
| `roadmap/` | **现行**单一 P0 顺序与旧 A3/发布计划证据 | [current-plan.md](roadmap/current-plan.md) |
| `governance/` | [文档控制](governance/document-control.md)、DEC/ADR/财务 G1、现行工程规范、独立评分/历史审计 | [决策登记](governance/decision-register.md) · [工程规范](governance/engineering-standards.md) |
| `testing/` | 真 PostgreSQL18、Flyway、Chrome、合成 HTTP/安全边界与首次失败保留 | [ci-policy.md](testing/ci-policy.md) |
| `deployment/` | Compose、spark-db PostgreSQL18、备份、只读公开展示、隔离部署验证 | [local-spark-db.md](deployment/local-spark-db.md) |
| `api/` | 实际 Springdoc/OpenAPI/Orval 合同与本地 Seller API 操作 | [api/README.md](api/README.md) |
| `architecture/` | Spring/Next/PG18 架构、Mermaid 图纸、ADR 与模板、历史技术取舍 | [架构总览](architecture/overview.md) · [图纸索引](architecture/diagram-index.md) · [ADR 模板](architecture/adrs/template.md) |
| `requirements/` | 功能、非功能、业务验收与双向追踪 | [需求与实现追踪](requirements/traceability.md) |
| `product/` | 经营范围、SKU、核心业务流程、G1 规则、竞品与场景 | [业务流程](product/core-flows.md) · [利润会计规则（待批准）](product/finance-rulebook.md) |
| `purchasing/`, `inventory/`, `catalog/` | 供应商/采购、实物入库、批次、Listing/SKU 的实现与历史合成证据 | [正式供应商退货 V120](purchasing/supplier-followup-return-traces-v120.md) |
| `operations/`, `analytics/` | 经营来源质量、异常工单、运维手册与运营证据 | [运维手册](operations/operations.md) · [V89 经营来源质量](analytics/business-source-quality-v89.md) |
| `security/`, `integrations/` | Session/CSRF/tenant、Seller OAuth、SP-API/Ads 限流与访问边界 | [授权设计](security/seller-oauth.md) · [SP-API](integrations/amazon-sp-api.md) |
| `design/` | 唯一导航字典、通用状态、15组页面精确合同、前序补充及Next视觉参考 | [导航总纲与模块索引](design/navigation-and-page-states.md) |

不存在单纯为了“目录看起来少”而删除活动代码、测试、历史迁移、回退资产或可核查的版本证据的理由。详见根 [README 中文版](../README.zh-CN.md) 和 [英文版](../README.md) 的**仓库目录用途表**。

## 文档维护与财务证据

目录的保留与删除由 [GOV-001 文档控制](governance/document-control.md) 统一管理；实际版本、CI 成败与外部未核证边界只在 [当前事实](current-status.md) 和对应领域证据维护，下一阶段只在 [现行 P0](roadmap/current-plan.md) 维护。V231 的删除记录与本地文件摘要限制见 [专项证据](finance/v231-local-byte-claim-check-and-repository-pruning.md)。不再在文档中心复制完整版本流水账。

财务 G1/DEC 未签署、第三方真实原件未核证时，不得把本地摘要匹配、授权版本或合成 CI 当成真实费用或净利润；`realizedNetProfit=null`，#104 NO-GO。

产品设计详细候选：[逐FR矩阵](requirements/traceability.md) · [页面合同](design/navigation-and-page-states.md) · [物理约束](architecture/physical-data-design.md) · [Flyway 源码数据字典](architecture/physical-data-dictionary.md)（精确基线的静态证据索引，非最终实库结构） · [实际API端点索引](architecture/api-endpoint-inventory.md)（非运行时/授权签收）。
