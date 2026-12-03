# Merchivra · V231 独立成熟度重新评分（2026-11-24）

**当前统一评分：76/100（UI-QUALITY-01 真实截图复评，见本页末尾）。**

**V231 历史评分：76/100（V230 [75/100](project-scorecard-v230-2026-11-24.md) → +1）。** 原六维满分不改，也不追溯修改旧 [V229 74](project-scorecard-v229-2026-11-24.md)、[V228 73](project-scorecard-v228-2026-11-24.md) 和 [V200 70](project-scorecard-v200-2026-11-22.md)；评分是内部产品/工程**定性成熟度**，**不是**生产可用率、真实利润可信度或实际 Amazon ERP 上线完成率。

## 按原评分模型复评

| 维度 | V230 | V231 | 满分 | 证据、为何加分或不加分 |
| --- | ---: | ---: | ---: | --- |
| 架构与技术 | 18 | **18** | 20 | Java25/Spring Boot4.1.2/Gradle/PostgreSQL18，React19/Next16.4.5/Node24/pnpm12.20.0 保持；V231 未独立证明目标生产环境，不加分 |
| **业务功能完整性** | 17 | **18** | 20 | **+1**：V230 原币手工来源只列“原始文件字节仍未核验”；V231 现在可由操作者在同一来源 UUID 下选择合法持有的原文件，在**本地浏览器**按**真实字节**重算 SHA-256，对比 V91 用户原有 `documentSha256` 声明，明确显示 **MATCH 仅本地自述一致 / MISMATCH 阻断**，更换来源重置；1 B–8 MiB、安全 Crypto/格式/变化长度处理、没有文件上传。已通过精确 SHA 的 5 项新增 Vitest，完整前端 94 文件/461 项，Next/Chromium 合成回归成功。解决“原手工摘要甚至未对照文件内容”的一个真实可用操作缺口；并未新增可信外部签发人或真实利润，所以**仅此项 +1** |
| **全成本/真实净利润真实性** | 10 | **10** | 25 | 仍无独立 Amazon Seller/Ads/银行/货代/报关/WMS 第三方原始签发身份证明，缺真实物流/退款 COGS 与 DEC-06/07/08、G1 正式签署；WebCrypto `MATCH` 是**同一用户自述 SHA 的局部内容一致性**，不是源系统认证、支付核证或允许入账。所有外部 truth flags 仍 false，`realizedNetProfit=null`，绝不能加分 |
| 安全与可信数据 | 14 | **14** | 15 | 本地字节不上传、明示敏感边界与 fail-closed；既有安全分已包括来源不可变、Session、跨租户/审计阻断，未验收生产 IAM/KMS/第三方主体，不重复加分 |
| 前端与交互体验 | 9 | **9** | 10 | 在 Next 财务证据清单新增本地文件选择/重算，不显示文件名也不保留 File state；缺真实最终用户手动/可访问性与移动端专项验收，不独立追加一分 |
| 测试、运营与发布 | 7 | **7** | 10 | V231 强化了目录/文档守卫，完整 A3/源码/CI 都成功；但真实目标 TLS、PITR/RPO/RTO、KMS、外部告警接收、人工用户体验/生产上线签署缺失，仍不加分 |
| **合计** | **75** | **76** | **100** | **唯一新增分数归于可操作的文件字节校验，非文档数量，也非财务真实性** |

非“全成本/真实净利润”五项合计 **66/75（88%）**，利润真实性仍 **10/25（40%）**。这个拆分**不能称为生产就绪度**；产品在真正合法账单与会计审计未完成前仍 pre-alpha / **NO-GO**。

## 精确代码、独立正反测试与仓库裁剪事实

- V231 **真实代码与仓库目录清理的精确提交 SHA**：[**`9ff02147de17996d28ec95875a4eaa6445e1c197`**](https://github.com/kunlong-luo/merchivra/commit/9ff02147de17996d28ec95875a4eaa6445e1c197)，对应 [完整 A3 **#45373462870，run_attempt=1，7/7 SUCCESS**](https://github.com/kunlong-luo/merchivra/actions/runs/45373462870) 和 [精确同 SHA 快速 CI **#45373462897 SUCCESS**](https://github.com/kunlong-luo/merchivra/actions/runs/45373462897)。
- Java25/Gradle、Next16/pnpm/Orval、Chromium 布局、Compose/spark-db、mock-chain 与真实 PostgreSQL18 7 个 A3 目标均成功；前端 `local-document-digest-v231.test.ts` **5项 PASS**，总计 **94 个测试文件、461 项测试全部 PASS**。测试包含标准 `abc` SHA、不同原始字节、错误/全零摘要、空文件、超过 8MiB 在读取前拒绝、读长度与文件 `size` 不一致、清除临时字节缓冲和零 `fetch` 调用；**它们全是合成数据，不代表第三方真实发票已取得**。
- 真 PG18/Spring Job **#138373426010** 复核 V229 本地 V91 审计 1/0/2、V230 类别化证据清单和跨来源冲突、租户401/404及原币财务阻断，真实日志包含 `PASS V229` 和 `PASS V230`。V231 没有新的数据库表、上传 API 或实际原始外部签发数据；不能宣称 PG18 单独验证了用户实际文件来源。
- 同一 A3 的 Compose Job **#138373425952** 执行 `python3 scripts/check_docs_consistency_v109.py`，输出 **`PASS DOC-196 documentation: 26 entry docs; 504 relative local links; current runtime/release boundaries`**。额外手动校验了 10 份权威入口的 214 个本地链接无缺失。
- 已直接从 `main` 删除冗余大小写 `Agent.md` 兼容别名（[删除提交](https://github.com/kunlong-luo/merchivra/commit/ae3dbca6cc81874dd4f1a9ee8ae7ffcc711d5017)）和停留在“等待 PR/PG18”的旧 V120 重复短稿（[删除提交](https://github.com/kunlong-luo/merchivra/commit/829dc5f31390530e757ff2f1307e88284ad24cb0)）；仍保留唯一 `AGENTS.md` 和内容完整的 [V120 退货追踪文档](../purchasing/supplier-followup-return-traces-v120.md)。原始文件历史未抹除，doc guard 会拒绝重新创建这两个已淘汰路径。
- 旧仓库按 Git Tree 盘点 1,432 个 tracked 文件；未发现跟踪 node_modules/.next/dist/build、npm/yarn lock、pom.xml 或临时日志。**没有发现可直接整目录删除而不破坏业务/回退/证据的目录**；真实代码目录、`deploy/`、`ops/`、`.github/`、`scripts/` 和 `docs/` 历史证据保留。根中英文 README 清楚说明每个目录及子领域作用；大幅精简了 `docs/README.md`、`docs/current-status.md`、`docs/roadmap/current-plan.md` 的版本流水账，旧详细来源仍可从精确 Vxxx 文档、旧标记 ARCHIVE 的路线与 Git 历史查阅。
- **不能把 A3 全绿等同于真实业务可上线。** 生产 [#104](https://github.com/kunlong-luo/merchivra/issues/104) 仍 NO-GO，Seller/Ads OAuth OFF，`realizedNetProfit=null`。

## 下一阶段怎样真正显著提高分数

[V232 真实财务验收关卡](../roadmap/current-plan.md) 应围绕合法第三方签发来源、独立授权/撤销、原始字节身份、费用行原币与订单/批次唯一归属、真实入库/退货 COGS 与 DEC-06/07/08/G1 共同签署，在**取得真实外部资料**后独立验证。不要再因为整理 README 或增加同类只读缺口卡片自动加分；在外部证据和会计决策完成之前，**真实利润 10/25 不得调整**。

本次文档-only 后续提交的快速 CI 是另外的精确 SHA；不能拿上述代码 A3 给尚未验证的新提交“继承”测试结果。


## V279 复评补充（2026-11-26，不改 V231 历史评分）

V277 完整 A3 通过，V278 快 CI 通过、完整 A3 待核，V279 实际工作台待验收；维持六维 76/100，真实利润 10/25。工程证据不能替代真实 E1–E5/G1/G2/G3；生产 NO-GO。当前发布分层与具体阻塞见 [V143 生产准入](../operations/v143-production-release-preflight.md)。


V278 [代码 a36377ae452c](https://github.com/kunlong-luo/merchivra/commit/a36377ae452ccd928d5ebe7b671b1f9d91953353) [快 CI #45741837204 SUCCESS](https://github.com/kunlong-luo/merchivra/actions/runs/45741837204) [完整 A3 #45741837209 SUCCESS 7/7](https://github.com/kunlong-luo/merchivra/actions/runs/45741837209)，实际 PG18 job #139648487996 日志确认 PASS V278 actual category review HTTP JUnit marker verified (not skipped)。V279 [代码 f1994297ab75](https://github.com/kunlong-luo/merchivra/commit/f1994297ab754597b1a3b2b47358336605f392c2) [快 CI #45742309207 SUCCESS](https://github.com/kunlong-luo/merchivra/actions/runs/45742309207) [只读 Pages #45742309241 SUCCESS](https://github.com/kunlong-luo/merchivra/actions/runs/45742309241)，未单独 A3 或专项分类 UI Chromium 验收。

## V280 复评（2026-11-26）

沿用原六维定性成熟度：架构18/20、**业务19/20（+1）**、真实全成本/净利润10/25、安全14/15、前端9/10、测试运维7/10，合计 **77/100**。唯一加分基于 V278 精确 SHA 的完整 A3 7/7 及 PG18 JUnit 非跳过 marker，证明两位独立 Owner 可以经真实 Spring HTTP 完成分类保存、预检、申请、批准、规则修订后拒绝旧证据的本地业务闭环；V279 快 CI 和 Pages 已通过，但不额外加前端分，V280 待验收不计分。真实 E1–E5、DEC/G1 会计签署、G2/G3 目标证明仍缺，#104 OPEN/BLOCKED；`realizedNetProfit=null`、OAuth OFF。受控本地/隔离测试可进行，私有预生产仅有条件验证，正式生产 NO-GO；评分不是上线许可。


## V281 复评（2026-11-26）

维持 V280 **77/100**：架构18/20、业务19/20、真实全成本及净利润10/25、安全14/15、前端9/10、测试运维7/10。V280 r2 快 CI/Pages 成功但完整 A3 尚未核实；V281 定位历史 Redis 构建429并强化验收，但未取得独立运行通过证据，不加分。生产 [#104](https://github.com/kunlong-luo/merchivra/issues/104) 仍 OPEN/BLOCKED。受控本地及隔离合成测试可进行；私有预生产只用于有条件验证，不能真实生产运营。真实 E1–E5 与 DEC/G1、G2/G3 目标独立签署未完成，`realizedNetProfit=null`、Seller/Ads OAuth OFF；评分不是上线批准。


## V282 复评（2026-11-26）

原六维 **78/100**：架构18/20、业务19/20、真实全成本及净利润10/25、安全14/15、前端9/10、**测试运维8/10（+1）**。唯一新增分值基于 V281 精确 SHA 已完成且日志可核的独立 Redis 8 运行验收，消除长期未运行的 Session/配额专项证据缺口；不是生产环境证明。V280 r2 A3 与 V282 浏览器尚待核，不加分。真实 E1–E5、DEC/G1、G2/G3 目标环境签署仍缺；#104 OPEN/BLOCKED、realizedNetProfit=null、Seller/Ads OAuth OFF。可受控本地/隔离测试，有条件私有预生产验证，不批准商业生产。


V281 [代码 cb9bb88eea15](https://github.com/kunlong-luo/merchivra/commit/cb9bb88eea150384fa87a121c60e2a11d4bf42cf) [快 CI #45743424984 SUCCESS](https://github.com/kunlong-luo/merchivra/actions/runs/45743424984)，[独立 Redis smoke #45743425032](https://github.com/kunlong-luo/merchivra/actions/runs/45743425032) [job #139653656144 SUCCESS](https://github.com/kunlong-luo/merchivra/actions/runs/45743425032/job/139653656144) 实际日志 redis_version:8.10.1、GCRA PASS、真实登录/CSRF、重启后同一 userId/tenantId、断 Redis 后旧 cookie 不授权均通过；无生产凭据。V280 r2 [完整 A3 #45742981332](https://github.com/kunlong-luo/merchivra/actions/runs/45742981332) 核查时5项通过，PG18及完整 HTTP 尚运行。


## V283 复评（2026-11-26）

维持 **78/100**：架构18/20、业务19/20、真实全成本及净利润10/25、安全14/15、前端9/10、测试运维8/10。V280 r2 完整 A3 与101行真实 HTTP 合成回归通过，确认此前技术闭环但业务评分已19/20；V282 发现新浏览器回归失败，V283 尚未通过，不增加前端或运维分。不以工程合成数据证明实际利润。#104 仍 OPEN/BLOCKED，真实 E1–E5、DEC/G1、目标 G2/G3 未验收；realizedNetProfit=null、Seller/Ads OAuth OFF。受控本地/隔离合成测试可以；私有预生产仅有条件验证；正式商业生产 NO-GO。


## V284 复评（2026-11-26）

维持 **78/100**：架构18/20、业务19/20、真实全成本及净利润10/25、安全14/15、前端9/10、测试运维8/10。V283 快 CI 失败已修复并通过、Pages 成功，但专门 Next 分类旅程仍失败，V284 修复未验收，不提高评分。当前主线不应称发布候选已通过。#104 OPEN/BLOCKED；真实 E1–E5、DEC/G1、G2/G3 目标证据及签署未完成，realizedNetProfit=null、Seller/Ads OAuth OFF。可以使用已验收基线在受控本地/隔离合成环境试用；私有预生产仅有条件验证；正式生产 NO-GO。下一个可验证目标是独立 Chromium 全绿及精确发布 SHA 完整验收，随后真实财务与目标基础设施；评分不替代上线批准。


## V285 复评（2026-11-26）

维持 **78/100**：架构18/20、业务19/20、真实全成本及净利润10/25、安全14/15、前端9/10、测试运维8/10。V284 快 CI 成功但 Next 分类专项失败；V285 修复重复工作台结构尚未通过专项及精确 SHA 完整 A3，不提高分值。评分为定性成熟度而非生产准入。#104 OPEN/BLOCKED；真实 E1–E5、DEC/G1、G2/G3 目标证据与签署未完成，realizedNetProfit=null、Seller/Ads OAuth OFF。已验收基线可受控本地/隔离合成试用，私有预生产仅有条件验证，最新主线不能宣称 RC 已通过，正式商业生产 NO-GO。


## V286 复评（2026-11-26）

维持 **78/100**：架构18/20、业务19/20、真实全成本及净利润10/25、安全14/15、前端9/10、测试运维8/10。V285 快 CI/Pages 成功但浏览器专项失败；V286 新提交待验收，不增加分值。#104 OPEN/BLOCKED；真实 E1–E5、DEC/G1、G2/G3 目标证明及签署未完成，realizedNetProfit=null、Seller/Ads OAuth OFF。已验收基线可受控本地/隔离合成试用，最新主线未获得 RC 完整验收；私有预生产仅限有条件验证，正式生产 NO-GO。评分是定性成熟度而不是上线许可。


## V287 复评（2026-11-26）

维持 **78/100**：架构18/20、业务19/20、真实全成本及净利润10/25、安全14/15、前端9/10、测试运维8/10。V286 快 CI/Pages 成功但浏览器失败；V287 已定位并修复确定的同级 key 缺陷，未取得运行验证，不加分。#104 OPEN/BLOCKED；真实 E1–E5、DEC/G1、G2/G3 目标证明及签署未完成，realizedNetProfit=null、Seller/Ads OAuth OFF。已验收基线可受控本地/隔离合成试用，最新主线未获 RC 完整验收，私有预生产仅限有条件验证，正式商业生产 NO-GO。评分为定性成熟度而非生产授权。


## V289 复评（2026-11-26）

维持 **78/100**：架构18/20、业务19/20、真实全成本及净利润10/25、安全14/15、前端9/10、测试运维8/10。V289 [精确代码 `6583c63e57cfc0c7279e2f64dd1989719d23696b`](https://github.com/kunlong-luo/merchivra/commit/6583c63e57cfc0c7279e2f64dd1989719d23696b) 的 [快 CI #45809305462](https://github.com/kunlong-luo/merchivra/actions/runs/45809305462)、[独立 Chromium #45809305581](https://github.com/kunlong-luo/merchivra/actions/runs/45809305581)、[只读 Pages #45809305362](https://github.com/kunlong-luo/merchivra/actions/runs/45809305362) 全部 SUCCESS（run_attempt=1）；实际日志确认 AST 1 项及完整 V289 浏览器旅程 marker。消除已知回归但恢复既有能力，不新增评分，完整 A3/PG18 尚未验收。V290 READY，见 [当前事实](../current-status.md) 与 [当前任务](../roadmap/current-plan.md)。真实 E1–E5、DEC/G1、目标 G2/G3 缺失，#104 OPEN / NO-GO，`realizedNetProfit=null`、Seller/Ads OAuth OFF；受控本地/隔离合成验证可用，私有预生产仅限有条件验证，不批准正式商业生产。评分不是上线许可。


## V290 待验收复评（2026-11-26）

维持 **78/100**：架构18/20、业务19/20、真实全成本及净利润10/25、安全14/15、前端9/10、测试运维8/10。领取时 main `7a2471e1fe4d2982d4a3e45bfaa9f10ee5cdb1f3` [快 CI #45809895628](https://github.com/kunlong-luo/merchivra/actions/runs/45809895628) SUCCESS（run_attempt=1；PG18、JaCoCo、完整 Next HTTP 跳过）；V290 只更新既有 A3 验收标识及交接，候选新快 CI、完整 A3 和专项日志尚待核实，不新增评分。候选定位及唯一下一动作见[当前事实](../current-status.md)与[当前任务](../roadmap/current-plan.md)。真实 E1–E5、DEC/G1、目标 G2/G3 缺失，#104 OPEN / NO-GO，realizedNetProfit=null、Seller/Ads OAuth OFF；已验收基线可受控本地及隔离合成验证，私有预生产仅有条件验证，正式商业生产 NO-GO。评分不是上线许可。

## V290 完成验收复评（2026-11-27）

维持原六维 **78/100**：架构18/20、业务19/20、真实全成本及净利润10/25、安全14/15、前端9/10、测试运维8/10。V290 候选精确 SHA [`f5c42fa4669cf8089363ddcb6c7d884c414d0aae`](https://github.com/kunlong-luo/merchivra/commit/f5c42fa4669cf8089363ddcb6c7d884c414d0aae)，run_attempt=1；[快 CI #45812139153](https://github.com/kunlong-luo/merchivra/actions/runs/45812139153) SUCCESS，Java25/Gradle、Next/Vite/Orval/TypeScript/Vitest、Compose 与 cadence/文档守卫成功；PG18 job、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。[完整 A3 #45812139166](https://github.com/kunlong-luo/merchivra/actions/runs/45812139166) SUCCESS 7/7：基线 #139882418732、Compose/mock-chain #139882455787、Chromium #139882456008、Next/React #139882456066、Compose 静态 #139882456115、Java/JaCoCo #139882456169、实际 PG18/Flyway #139882456626 均成功；仅失败诊断步骤跳过，无失败 job。

原始日志：基线 MILESTONE=V290-A3-release-candidate；[HTTP/Compose job](https://github.com/kunlong-luo/merchivra/actions/runs/45812139166/job/139882455787) PASS V144（11 routes、真实 Spring Session/CSRF、匿名隔离、退出失效）、V122、V146；[Chromium job](https://github.com/kunlong-luo/merchivra/actions/runs/45812139166/job/139882456008) PASS V286 committed route, persistent session root, history back/forward, no retained category selection or replay；PASS V289 finance reconciliation and full category browser journey, including unique history re-entry。[PG18 job](https://github.com/kunlong-luo/merchivra/actions/runs/45812139166/job/139882456626) PostgreSQL 18.7、PASS V144、实际 PITR/Alertmanager、非跳过 PG18 JUnit marker；[Next job](https://github.com/kunlong-luo/merchivra/actions/runs/45812139166/job/139882456066) PASS unknown-route 404。精确源码 scripts/smoke_next_session_csrf_v101.py 确认 no-store、11 路由 SSR 无私密数据、独立匿名客户端、非法路由404及退出后401断言。全部为隔离合成证据。

恢复并确认现有 RC 工程能力，不新增业务或生产环境证明，故不重复计分。已验收候选可受控本地及隔离合成验证；私有预生产仅有条件验证，不批准商业生产。真实 E1–E5、DEC/G1 与目标 G2/G3 未证；#104 OPEN / NO-GO，realizedNetProfit=null，Seller/Ads OAuth OFF。V291 BLOCKED，待维护者合法本地提供真实证据包。交接文档的快 CI 独立核验结果见下，不继承 V290 候选。评分不是上线许可。

## V291 阻塞复核（2026-11-27）

维持 **78/100**：架构18/20、业务19/20、真实全成本及净利润10/25、安全14/15、前端9/10、测试运维8/10。精确核验 HEAD [`d98f9601ddf2b32e2707bd5daba9ac515a164e86`](https://github.com/kunlong-luo/merchivra/commit/d98f9601ddf2b32e2707bd5daba9ac515a164e86)，[快 CI #45931034746](https://github.com/kunlong-luo/merchivra/actions/runs/45931034746) SUCCESS（run_attempt=1）：Java/Gradle #140283452228、Compose/cadence/文档与生产门禁守卫 #140283452063、Next/Vite/Orval/TypeScript/单元测试 #140283452319 成功；PG18 #140283453728、JaCoCo、完整 Next HTTP 按快 CI 范围跳过；无失败 job。与 V290 候选相比仅三份权威文档变更（3 commits），完整 A3 7/7 仅属于 V290 候选。该 SHA 的 CostProfitReadinessService.java 285–320 行仍 false/false/false/null，check_production_gate_v143.py 232–253 行仍禁止生产批准和部署；#104 OPEN，NO-GO。 没有新增真实证据或能力，不加分。受控本地/隔离合成验证可用；私有预生产仅有条件验证；正式生产 NO-GO、Seller/Ads OAuth OFF、realizedNetProfit=null。真实 E1–E5、DEC/G1、目标 G2/G3 未证；唯一下一动作见[当前计划](../roadmap/current-plan.md)。本轮仅回填已独立核实的快 CI 与明确本地 E1 操作步骤，不改业务代码、迁移或工作流。提交标题 `docs(v291): record verified handoff and local E1 checklist`，parent 为 `d98f9601ddf2b32e2707bd5daba9ac515a164e86`。执行环境 DNS 无法解析 GitHub，无法克隆并运行提交前文档/cadence 守卫；新提交快 CI 尚待按精确 SHA 核对，不继承已有绿灯。无真实材料继续 BLOCKED；不得仅为回填自身文档 CI 反复提交，下一次可在提供真实材料时合并记录。

[前次 V291 评分复核原文（不可变快照）](https://github.com/kunlong-luo/merchivra/blob/d98f9601ddf2b32e2707bd5daba9ac515a164e86/docs/governance/project-scorecard-v231-2026-11-24.md)。


### 2026-11-27 · 本机启动与 Next-only 维护复评

精确基线 [`5bebad3e773161edacc2b1b03becd430686c45fd`](https://github.com/kunlong-luo/merchivra/commit/5bebad3e773161edacc2b1b03becd430686c45fd) [快 CI #46002940789](https://github.com/kunlong-luo/merchivra/actions/runs/46002940789) SUCCESS：Next #140518916953、Java #140518916955、Compose #140518917216 成功；PG18 #140518918768、JaCoCo、完整 Next HTTP 跳过，无失败 job。前一代码 SHA `2e58a59ba8e8155aac2a1b12b447310892b21b2c` 的 [Chromium #46002602282](https://github.com/kunlong-luo/merchivra/actions/runs/46002602282)、[Pages #46002602307](https://github.com/kunlong-luo/merchivra/actions/runs/46002602307)、[Redis #46002602506](https://github.com/kunlong-luo/merchivra/actions/runs/46002602506) SUCCESS；随后只修复退役 Dockerfile 测试引用和文档。 维护者本机日志证明 PG18.7、122 项 Flyway、8081 与 OWNER 初始化成功；真实登录/业务和外部证据未验收。维持 **78/100**（架构18/20、业务19/20、真实利润10/25、安全14/15、前端9/10、运维8/10）。新完整 A3 待核；不加分，不将双 Next 合成切换当真实版本回滚。E1–E5、DEC/G1、G2/G3 仍缺，#104 OPEN / NO-GO，realizedNetProfit=null，OAuth OFF。


### 2026-11-27 · 本地功能验收回执复评

维护者本地验收回执（2026-11-27，执行人：维护者；精确本地 SHA、用例输入、逐项日志/截图未提供）：管理员登录/退出、左侧菜单滚动及视觉、商品与 SKU、供应商与采购、仓库及库存、订单与退款、FBA 货件、财务报表及利润页面、Redis 本机认证，9/9 报告通过，无报告缺陷。记录为维护者功能级验收，不声称逐操作覆盖、独立重算或当前 SHA 自动化验证；Redis 认证不等于本机启用 Redis Session/限流。 精确基线 [`efe94b5841b05dfa14de6fea0167a0bb3badebd2`](https://github.com/kunlong-luo/merchivra/commit/efe94b5841b05dfa14de6fea0167a0bb3badebd2) [快 CI #46004710153](https://github.com/kunlong-luo/merchivra/actions/runs/46004710153) SUCCESS：Next #140524860211、Java #140524860489、Compose #140524860757；PG18 #140524862581、JaCoCo、完整 Next HTTP 跳过。 [完整 A3 #46004710175](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175) run_attempt=1，核查时 IN_PROGRESS，6/7 成功：#140524861405 success、#140524894832 success、#140524895041 success、#140524895375 success、#140524895440 in_progress、#140524895605 success、#140524895685 success；完整结论以该 run 为准。 维持 **78/100**（架构18/20、业务19/20、真实利润10/25、安全14/15、前端9/10、运维8/10）：新增维护者实测回执增强可用性信心，但无可独立复核的具体测试输入、完整覆盖或真实利润证据，不自动加分。无报告缺陷，不虚构修复项。E1–E5、DEC/G1、G2/G3 未证，#104 NO-GO、realizedNetProfit=null、OAuth OFF。下一步按现行计划准备单一合法原件及脱敏索引。


### 2026-11-27 · V291 实际取证操作复核

精确基线 [`563fdd83b8ffa3fe926aa356032bd40e0c8ea10b`](https://github.com/kunlong-luo/merchivra/commit/563fdd83b8ffa3fe926aa356032bd40e0c8ea10b) [快 CI #46005205927](https://github.com/kunlong-luo/merchivra/actions/runs/46005205927) SUCCESS：Java #140526526124、Next #140526526495、Compose #140526526527 成功；PG18 #140526528662、JaCoCo、完整 Next HTTP 按快速范围跳过。完整 A3 属于 `efe94b5841b05dfa14de6fea0167a0bb3badebd2` [#46004710175](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175) run_attempt=1，核查时 SUCCESS，7/7 成功（#140524861405 success、#140524894832 success、#140524895041 success、#140524895375 success、#140524895440 success、#140524895605 success、#140524895685 success）。 已核对既有 V230/V231/V270 与 DEC-06/07/08 待确认状态；仅补齐真实样本私有执行及脱敏回执，无新真实证据、无业务代码变更。维持 **78/100**（18/20、19/20、10/25、14/15、9/10、8/10）；E1–E5、DEC/G1 与 G2/G3 仍未证，#104 NO-GO、realizedNetProfit=null、OAuth OFF。


### 2026-11-27 · Next-only 原始日志复核

精确基线 [`d66e9942074184e15930fb86ae9dac73643b4652`](https://github.com/kunlong-luo/merchivra/commit/d66e9942074184e15930fb86ae9dac73643b4652) [快 CI #46005594115](https://github.com/kunlong-luo/merchivra/actions/runs/46005594115) SUCCESS：Next #140527812894、Compose #140527813341、Java #140527813459 成功；PG18 #140527815372、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 完整 A3 精确候选 `efe94b5841b05dfa14de6fea0167a0bb3badebd2` [#46004710175](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175) SUCCESS（run_attempt=1，7/7）。本轮核查真实 job 原始日志：[Compose #140524895041](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524895041) 实际 PASS V144/V122（11 路由、真实 Spring Session/CSRF、退出失效）、V146（合成 CA 验证、双 Next 同一 Cookie 切换及返回、拒绝伪造 Host、Secure Session）；[PG18 #140524895440](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524895440) 实际 PG18.7、PASS V250/V254/V255–V269/V278/V280 对应非跳过 JUnit marker（成本、退款证据、并发及分类审核）；[Chromium #140524894832](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524894832) 实际 PASS V254/V285/V286/V289。此为隔离合成工程验收，不证明真实旧版本镜像回滚、目标 TLS、真实 Amazon 或银行认证。 维护者本机9/9回执仍有效（精确本地 SHA、详细覆盖未提供）；无新业务缺陷或真实财务材料。维持 **78/100**（18/20、19/20、10/25、14/15、9/10、8/10），不重复计入已证明能力，真实 E1–E5、DEC/G1、G2/G3 未证，#104 OPEN / NO-GO、realizedNetProfit=null、OAuth OFF。此后没有新证据/实际缺陷不得重复评分和仅为回填自身 CI 提交。


### 2026-12-03 · SEC-PASSWORD-01 领取及基础实现

维持 **78/100**（18/20、19/20、10/25、14/15、9/10、8/10）。基线 `771fb18a31895050131b4799fcf5c59e91c646e6` [快 CI #47078854013](https://github.com/kunlong-luo/merchivra/actions/runs/47078854013) FAILURE（Java/Next PASS，Compose 文档守卫失败，PG18 SKIPPED）。本次仅统一新密码策略并增加未运行单测；CLI、网页改密、会话版本与审计未完成，不加分。SEC-PASSWORD-01 IN_PROGRESS，V291/R0 BLOCKED、R1 NOT_RUN、realizedNetProfit=null、OAuth OFF、#104 NO-GO 不变。


### 2026-12-03 · SEC-PASSWORD-01 凭证事务及会话版本候选

SEC-PASSWORD-01 IN_PROGRESS：基线 `d29346067709e6c941160193084fd15ffead296a` [快 CI #47079817442](https://github.com/kunlong-luo/merchivra/actions/runs/47079817442) SUCCESS（Java/Next/Compose PASS，PG18 SKIPPED）。本轮追加 V126 凭证版本与全局脱敏审计、版本化 Spring Security principal、登录成功与已认证请求数据库复核、旧会话拒绝、同事务自助改密与本地 OWNER 恢复、原生 JAR CLI（ConfigData 无应用上下文）、个人密码 HTTP 端点、边界单测；新提交尚无验收结论。当前会话亦失效；已在重置提交前通过权限检查的在途请求不能被撤回；Redis 删除失败不允许旧版本再次授权。无真实环境操作。下一动作：核实精确 SHA CI、实现 Next 个人安全设置与 OpenAPI/Orval、补齐 disposable PG18/TTY/Redis 并发与回滚及浏览器验收；未 VERIFIED 不领取 CFG-06。
维持 **78/100**（18/20、19/20、10/25、14/15、9/10、8/10）；未验收不加分。V291/R0 BLOCKED、R1 NOT_RUN、realizedNetProfit=null、OAuth OFF、#104 NO-GO 不变。


### 2026-12-03 · SEC-PASSWORD-01 前后端实现候选

SEC-PASSWORD-01 IMPLEMENTED_PENDING_VERIFICATION：在前序共享密码策略基础上，V126、凭证版本与审计、CLI 和自助改密 API 候选见 `8f67ea72db075cfe35463917bb316472ad2e7cb7` [快 CI #47083745735](https://github.com/kunlong-luo/merchivra/actions/runs/47083745735)（核查时 Compose PASS、PG18 SKIPPED，Java/Next 运行中）。本轮补齐 Next 顶栏 Base UI 个人安全设置、专用 Springdoc/OpenAPI/Orval 生成契约、客户端 Unicode 边界校验、成功后的会话/业务缓存清理，不在 TanStack mutation cache 保存密码；加入本地/Redis disposable PG18 JAR/Docker TTY/HTTP 专项 CI 并触发完整 A3。未获精确 SHA 全部验收，尤其 CLI、并发、审计回滚、移动键盘/浏览器和真实本机均不称通过。唯一下一动作：核实本次精确 SHA 快 CI、专项与 A3，补足真实浏览器/并发/本机证据及修复实际失败；VERIFIED 后才领取 CFG-06。78/100、R0 BLOCKED、R1 NOT_RUN、NO-GO 不变。
维持 **78/100**（18/20、19/20、10/25、14/15、9/10、8/10）；realizedNetProfit=null、OAuth OFF、#104 NO-GO；未验收不加分。


### 2026-12-03 · SEC-PASSWORD-01 精确安全验收候选补充

SEC-PASSWORD-01 IMPLEMENTED_PENDING_VERIFICATION：后端 `8f67ea72db075cfe35463917bb316472ad2e7cb7` [快 CI #47083745735](https://github.com/kunlong-luo/merchivra/actions/runs/47083745735) SUCCESS（Java/Next/Compose PASS，PG18 SKIPPED）；前后端候选 `70e23b40f16464b2d39058b4f877964295213802` [快 CI #47084347893](https://github.com/kunlong-luo/merchivra/actions/runs/47084347893)、[双模式专项 #47084348169](https://github.com/kunlong-luo/merchivra/actions/runs/47084348169)、[A3 #47084347946](https://github.com/kunlong-luo/merchivra/actions/runs/47084347946)、[Redis #47084349526](https://github.com/kunlong-luo/merchivra/actions/runs/47084349526) 核查时均在运行，Pages #47084347892 SUCCESS；不能继承到新 SHA。本轮补齐 CLI 拒绝覆盖及日志保护、旧 BCrypt 登录快照确定性负例、同一容器 JAR 宿主 Java25 TTY 与真实 Next/Chromium 移动键盘/桌面改密专项；新候选待核全部 CI，未在持久库测试。唯一下一动作：复核新精确 SHA 快 CI、双模式专项和 A3 的真实 marker/失败/跳过，修复实际失败并完成维护者本机安全回执；VERIFIED 后才领取 CFG-06。78/100、R0 BLOCKED、R1 NOT_RUN、NO-GO 不变。
维持 **78/100**（18/20、19/20、10/25、14/15、9/10、8/10）；realizedNetProfit=null、OAuth OFF、#104 NO-GO；未验收不加分。


### 2026-12-03 · SEC-PASSWORD-01 专项实际失败及候选修复

SEC-PASSWORD-01 IMPLEMENTED_PENDING_VERIFICATION：`70e23b40f16464b2d39058b4f877964295213802` [快 CI #47084347893](https://github.com/kunlong-luo/merchivra/actions/runs/47084347893) SUCCESS、[Redis #47084349526](https://github.com/kunlong-luo/merchivra/actions/runs/47084349526) SUCCESS；[专项 #47084348169](https://github.com/kunlong-luo/merchivra/actions/runs/47084348169) FAILURE（local 实际 PASS HTTP/回滚/并发/Docker TTY，Redis 缺 CSRF 状态未等于403、日志未保留实际状态）；[A3 #47084347946](https://github.com/kunlong-luo/merchivra/actions/runs/47084347946) FAILURE 6/7（PG18/Compose/Java/Next PASS，Chromium 无 CDP 端点）。`dcb442b401c984c6f6d7a81e4ac5acb622eeb4db` [快 CI #47084938482](https://github.com/kunlong-luo/merchivra/actions/runs/47084938482) SUCCESS（完整 PG18 SKIPPED），[专项 #47084938517](https://github.com/kunlong-luo/merchivra/actions/runs/47084938517) FAILURE（local 到真实浏览器前的宿主 JAR 步骤已通过，浏览器失败阶段未记录；Redis 同一缺 CSRF 断言失败），[A3 #47084938483](https://github.com/kunlong-luo/merchivra/actions/runs/47084938483) 待核。本轮保留严格403与无状态变更断言，增加脱敏状态/浏览器阶段诊断，安全 API 直接返回拒绝状态避免 /error 二次分派，Chrome 启动等待有界60s、无跳过；原因尚未证实，新 SHA 待核。唯一下一动作：核对最新精确 SHA 双模式专项、快 CI、A3；修复实际失败并完成本机安全回执。VERIFIED 后才领取 CFG-06。78/100、NO-GO 不变。
维持 **78/100**（18/20、19/20、10/25、14/15、9/10、8/10），V291/R0 BLOCKED、R1 NOT_RUN、realizedNetProfit=null、OAuth OFF、#104 NO-GO。未验收不加分。


### 2026-12-03 · SEC-PASSWORD-01 实际专项诊断续办

SEC-PASSWORD-01 IMPLEMENTED_PENDING_VERIFICATION：精确基线 `e5710a3e155027e5d3b8b44b0647437985691e85` [快 CI #47085551182](https://github.com/kunlong-luo/merchivra/actions/runs/47085551182) SUCCESS（Java/Next/Compose PASS、完整 PG18 SKIPPED），[独立 Chromium #47085551086](https://github.com/kunlong-luo/merchivra/actions/runs/47085551086) SUCCESS；[专项 #47085550963](https://github.com/kunlong-luo/merchivra/actions/runs/47085550963) FAILURE（local job 144180512092 PASS HTTP/回滚/并发/Docker及宿主 JAR TTY，真实 Chromium mobile keyboard and focus 失败；Redis job 144180512609 缺 CSRF 403且未写库已通过，错误当前密码期望400实际401）。[A3 #47085551052](https://github.com/kunlong-luo/merchivra/actions/runs/47085551052) FAILURE；前序 `dcb442b401c984c6f6d7a81e4ac5acb622eeb4db` [A3 #47084938483](https://github.com/kunlong-luo/merchivra/actions/runs/47084938483) SUCCESS 7/7，仅属前序。历史见[精确快照](https://github.com/kunlong-luo/merchivra/blob/e5710a3e155027e5d3b8b44b0647437985691e85/docs/current-status.md)。本轮代码：`60995dec0f1981578dc810fd1f4cce8b273dc16c` Base UI 初始/返回焦点，`bfe0fd347e54b745b650d770a3a3284c8982a50b` 改密 Controller 预期业务/数据库错误直接无正文响应，`5db1169e9d2725d568b42064d129d027ca0b3cc6` 实际键盘循环及会话负例诊断；新 SHA 尚未通过专项，不将推测当根因。唯一下一动作：复核最新精确 SHA 快 CI、local/Redis 专项及完整 A3，修复实际失败、完成维护者本机安全回执后 VERIFIED 才领取 CFG-06。78/100、R0 BLOCKED、R1 NOT_RUN、NO-GO 不变。
维持 **78/100**（18/20、19/20、10/25、14/15、9/10、8/10）；realizedNetProfit=null、OAuth OFF、#104 NO-GO；未验收不加分。


### SEC-PASSWORD-01 A3 负例兼容补充

 补充：e5710a3e 的 A3 6/7 FAILURE，PG18 job 144182670457 实际完成 V243 等后退出1，后续匿名接口断言无状态输出；尚不能确认具体断言。候选将直接403限制到个人改密端点，其余恢复既有拒绝分派，原有401断言不变并增加脱敏诊断。专项触发补齐安全单测/契约路径，同一提交触发快 CI/专项/A3；不修改财务或数据库迁移。
维持 **78/100**、#104 NO-GO；新候选必须完整验证，不继承前序 A3。


### SEC-PASSWORD-01 双模式后端通过、浏览器待验收

SEC-PASSWORD-01 IMPLEMENTED_PENDING_VERIFICATION：精确候选 `3e8d52eba9ee3b3d6701fb6501d7847d876e99fc` [快 CI #47087021641](https://github.com/kunlong-luo/merchivra/actions/runs/47087021641) SUCCESS（attempt=1，Java/Next/Compose PASS，完整 PG18 SKIPPED）；[双模式专项 #47087021496](https://github.com/kunlong-luo/merchivra/actions/runs/47087021496) FAILURE（attempt=1，job 144185707168 local 与 144185705932 Redis 均实际输出 PASS HTTP/回滚/并发/Docker及宿主 JAR TTY，但真实 Chromium 均失败于 mobile keyboard open）；[A3 #47087021464](https://github.com/kunlong-luo/merchivra/actions/runs/47087021464) 核查时6/7成功、PG18运行中。前序 `9115800d0ff7aa6d4d22a3ef165a410816192a7e` A3 #47086731789 FAILURE 5/7（Compose pnpm registry连接超时；PG18失败日志暂不可取）；早期状态、失败与修复提交见[精确快照](https://github.com/kunlong-luo/merchivra/blob/3e8d52eba9ee3b3d6701fb6501d7847d876e99fc/docs/current-status.md)。`7bc1dbbf3af74b1b1ce7b5df60307905d7f6fcb0` 仅调整 CDP Enter 字符事件及页面焦点仿真，不跳过真实键盘/改密用例，原因尚未证实，最新验收待核。本交接补足专用 CI 共享 CDP helper 触发及 A3 标签，同一新 SHA 触发快 CI/专项/A3。唯一下一动作：核对最新精确 SHA 双模式专项、快 CI、A3；仅修实际浏览器失败及其余已证失败，维护者本机安全回执完成后 VERIFIED 才领取 CFG-06。78/100、R0 BLOCKED、R1 NOT_RUN、NO-GO 不变。
维持 **78/100**（18/20、19/20、10/25、14/15、9/10、8/10）；realizedNetProfit=null、OAuth OFF、#104 NO-GO；未验收不加分。


### SEC-PASSWORD-01 Redis 真实浏览器通过、同 SHA 本地复验

SEC-PASSWORD-01 IMPLEMENTED_PENDING_VERIFICATION：精确代码候选 `4ce3d6f3299afc08df8a921d205ff748f7051f25` [快 CI #47087845228](https://github.com/kunlong-luo/merchivra/actions/runs/47087845228) SUCCESS（attempt=1，Java/Next/Compose PASS，完整 PG18 SKIPPED）；[双模式专项 #47087845167](https://github.com/kunlong-luo/merchivra/actions/runs/47087845167) attempt=1 FAILURE（Redis job 144188586241 原始日志完整 PASS HTTP/回滚/并发/旧会话/Docker与宿主 JAR TTY/真实 Chromium/审计；local job 144188586710 后端 PASS、浏览器 startup/unknown，原因未证实），已仅重跑失败 jobs，attempt=2 本地 job 144190337124 待核，保留首次成功/失败，不修改产品代码、不跳过用例。[A3 #47087845064](https://github.com/kunlong-luo/merchivra/actions/runs/47087845064) 核查时6/7 PASS、PG18运行中；前序 `3e8d52eba9ee3b3d6701fb6501d7847d876e99fc` [A3 #47087021464](https://github.com/kunlong-luo/merchivra/actions/runs/47087021464) SUCCESS 7/7，原始 PG18 日志确认 V68 restore、V250/V254/V255/V269/V280 非跳过 marker，仅属前序。历史失败见[精确快照](https://github.com/kunlong-luo/merchivra/blob/4ce3d6f3299afc08df8a921d205ff748f7051f25/docs/current-status.md)。本轮只更新文档，不触发新的产品候选 A3；文档提交仍需自己的快 CI。唯一下一动作：核对上述精确代码 SHA 的专项 attempt=2 及 A3 终态；若失败按实际证据修复，不重做已证后端；维护者本机安全回执未取得，持久库先审计备份，全部条件完成后 VERIFIED 才领取 CFG-06。78/100、R0 BLOCKED、R1 NOT_RUN、NO-GO 不变。
维持 **78/100**（18/20、19/20、10/25、14/15、9/10、8/10）；realizedNetProfit=null、OAuth OFF、#104 NO-GO；未验收不加分。


### 2026-12-03 · SEC-PASSWORD-01 自动化验收全绿，本机回执待签

SEC-PASSWORD-01 IMPLEMENTED_PENDING_VERIFICATION（自动化验收全部通过，仅缺维护者本机回执）：精确代码 `4ce3d6f3299afc08df8a921d205ff748f7051f25` [快 CI #47087845228](https://github.com/kunlong-luo/merchivra/actions/runs/47087845228) SUCCESS（attempt=1，Java/Next/Compose PASS，完整 PG18 SKIPPED）；[专项 #47087845167](https://github.com/kunlong-luo/merchivra/actions/runs/47087845167) SUCCESS（attempt=2，local job 144190337124 实际完整 PASS HTTP/回滚/并发/旧会话/Docker与宿主 JAR TTY/真实 Chromium/审计，Redis attempt=1 job 144188586241 同样完整 PASS，首次 local job 144188586710 startup/unknown 失败原因未证实，同 SHA 复跑成功，不改代码或跳过用例）。[完整 A3 #47087845064](https://github.com/kunlong-luo/merchivra/actions/runs/47087845064) SUCCESS（attempt=1，7/7，原始 PG18 job 144188839330 实际 V68 备份恢复及 V250/V254/V255/V269/V280 非跳过 marker；Compose job 144188838995 V144/V122/V146 PASS；Chromium job 144188838976 V254/V285/V286/V289 PASS）。纯文档 `daabb0c78d49286382e53a1a4a5f9a205aeb99ae` [快 CI #47088597228](https://github.com/kunlong-luo/merchivra/actions/runs/47088597228) SUCCESS（attempt=1，PG18 SKIPPED，文档守卫34入口/655相对链接）；compare 确认仅4个 docs 文件改变。早期失败见[精确快照](https://github.com/kunlong-luo/merchivra/blob/daabb0c78d49286382e53a1a4a5f9a205aeb99ae/docs/current-status.md)。本轮仅记录终态、提供[本机验收回执](../security/local-auth.md)，不改业务或 CI 代码。唯一下一动作：维护者在安全备份及只读库身份核验后按回执操作并报告实际结果；本机 NOT_RUN，不替代签署，不重复跑已通过专项/A3。核对本次纯文档快 CI 后，全部条件满足才 VERIFIED 并领取 CFG-06（Git Ignore/Docker Ignore）。78/100、R0 BLOCKED、R1 NOT_RUN、realizedNetProfit=null、OAuth OFF、NO-GO 不变。
维持 **78/100**（18/20、19/20、10/25、14/15、9/10、8/10）；自动化通过是实质进展，但任务规定本机确认尚未完成，不自动加分；真实财务和生产门禁不变。


### 2026-12-03 · UI-QUALITY-01 真实本机视觉问题复核

精确 UI 候选 `ce0e2295f5396988d1f9db9e01c587769e2d2b23` [快 CI #47094348532](https://github.com/kunlong-luo/merchivra/actions/runs/47094348532) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED），[Chromium #47094348541](https://github.com/kunlong-luo/merchivra/actions/runs/47094348541) SUCCESS（attempt=1，job 144211223862 实际 390/1440px `PASS UI-QUALITY`，截图 artifact 15712304518）；实际本机截图：经营总览无站点空状态、财务无站点仍展示不可用表单、采购表单全宽、导航/顶栏离开当前视口。源码核对确认 scroll:false、非固定顶栏、full-panel 固定最小高度、团队表单复用及财务无站点挂载；截图不足以证明侧栏消失的唯一根因。第一批修复 sticky shell、提交路由滚动归零、空状态 CTA、采购/财务响应式表单、实际 empty tenant Chromium 正反例；未更改后端/API/财务。下一动作：人工核对已生成截图及本机更新后的效果；按 [DESIGN](../../DESIGN.md) 完成11路由状态/视觉验收，不宣称已全量修复。
此前 **78/100（UI 9/10）** 是历史评分；真实截图已证明 UI 尚未达到可验收状态，UI 分数须在本专项逐页复评，不以本次提交恢复或提高评分。财务真实证据仍缺，#104 NO-GO。


### 2026-12-03 · UI 真实截图复评：76/100

第二批 `dcee14af41ba3603d295c5bd3f5f1b6fa2e58a63` [快 CI #47095608071](https://github.com/kunlong-luo/merchivra/actions/runs/47095608071)、[Chromium #47095608066](https://github.com/kunlong-luo/merchivra/actions/runs/47095608066) 待核终态。已实际下载人工检查[首批截图](https://github.com/kunlong-luo/merchivra/actions/runs/47094348541#artifacts)（artifact 15712304518：经营总览/财务1440/390、采购1440/390、Core1280、团队360、运营360；桌面壳与引导正确，团队窄列折字/按钮拥挤、采购与运营首屏密度过低）。第二批修复团队局部滚动/邀请可用性、卖家配置入口、Core Owner/员工无站点分流、模拟同步404明确未启用、移动采购流程与运营卡片密度。新增360/768/1440/1920×11路由矩阵、Core 503/403与团队404负例，保留首批测试；采购/团队保留合成业务记录，非全空库。未改后端、权限、API、财务，未添加依赖。唯一下一动作：核对第二批精确快CI/Chromium实际 marker，下载并逐页人工检查新截图，按实证修复；补加载/有数据/权限与短桌面、200%缩放、键盘回归及本机签收。
按原六维重新评估 18/20、19/20、10/25、14/15、**7/10**、8/10 = **76/100**。此前UI9/10高估：真实本机截图暴露全局导航/表单问题，首批合成截图又发现移动端表格压缩与密度缺陷；部分已修复，但新版本未完成逐页人工签收。此为定性成熟度复评，不是测试覆盖率；其他维度未因本次UI变动加减分。#104 NO-GO、真实OAuth OFF、realizedNetProfit=null 不变。


### UI-QUALITY-01 第二批终态及平板追加修复

第二批 `dcee14af41ba3603d295c5bd3f5f1b6fa2e58a63` [快 CI #47095608071](https://github.com/kunlong-luo/merchivra/actions/runs/47095608071) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED），[Chromium #47095608066](https://github.com/kunlong-luo/merchivra/actions/runs/47095608066) SUCCESS（attempt=1，job 144215626442 实际44组 `ui-matrix`、`PASS UI-QUALITY-02`，artifact 15713490628）。已下载并人工查看44张矩阵首屏及团队表格/404、Core 503/403重点图：团队列宽/移动采购和运营密度改善，768顶栏折行、禁用Demo残留空选择器/提示仍有缺陷。追加 `380dfdb0ec5af11c5854f187273e0d7dbc28977b` 修复平板壳及禁用Demo控件，新增单行/边界及无无效控件断言；[快 CI #47096174248](https://github.com/kunlong-luo/merchivra/actions/runs/47096174248)、[Chromium #47096174244](https://github.com/kunlong-luo/merchivra/actions/runs/47096174244) 待核。仅前端，权限/API/财务/依赖不变。唯一下一动作：核对追加精确CI及新截图，完成有数据/加载/权限矩阵、短桌面/200%缩放/键盘及维护者本机签收；仍非全量验收。
维持 **76/100（18/20、19/20、10/25、14/15、7/10、8/10）**；44组为首屏布局合成检查，不自动加分；真实授权 OFF、realizedNetProfit=null、#104 NO-GO。


### UI-QUALITY-01 第三批 · 采购目录优先与按需录入

第三批精确代码 `8b9433b1a97ba6b5ff7f923d4b9365ab9e7bd1be` [快 CI #47097218682](https://github.com/kunlong-luo/merchivra/actions/runs/47097218682) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED），[Chromium #47097218576](https://github.com/kunlong-luo/merchivra/actions/runs/47097218576) SUCCESS（job 144221273752 原始 `PASS UI-QUALITY`、`PASS UI-QUALITY-02`、`PASS UI-QUALITY-03`；artifact 15713329040）。复用 Base UI BusinessEntryDialog，采购仓库/供应商目录优先，新建操作按需弹窗；取消零写入、Escape焦点恢复、保存中不可关闭、403保留输入、成功刷新目录，合成接口精确三次显式提交；人工查看采购桌面/移动首屏、弹窗、403与成功首屏六图。仓库目录仍为现有最多200条加载结果，明确非全库总数；业务选择器仍服务器全库搜索。未改后端、权限、API、财务或依赖。上轮平板 `380dfdb0ec5af11c5854f187273e0d7dbc28977b` Chromium #47096174244 SUCCESS（artifact 15713866267，实际查看5张平板/禁用Demo重点图确认单行及无空选择器），快CI #47096174248 cancelled；纯文档 #47096326298 SUCCESS。下一动作：继续同一任务，将采购草稿及财务人工待核对录入按现有门禁重构为按需操作，检查复杂模块分组导航与统一样式，再补加载/有数据/权限、短桌面/200%缩放/键盘及本机签收。
维持 **76/100（18/20、19/20、10/25、14/15、7/10、8/10）**；本轮通过合成验收，整体视觉、真实业务和维护者本机未完整签收，不自动加分。真实授权 OFF、realizedNetProfit=null、#104 NO-GO。


### UI-QUALITY-01 · 菜单与实际内容同步回归

维护者报告菜单切换右侧内容不更新；源码发现手动拦截路由、Core本地section、OAuth root query及FBA focus有冲突路径（未证实本机唯一根因）。修复原生 Next Link、以已提交路径为准、Core 按路由重建并受控 section、离开清理FBA焦点、OAuth root query一次性转 canonical connections、staff在core内切换只读tab。未改后端/API/依赖/授权。精确 `1dac3baf202fce741fe5b17791e585a9175ecd2b` [Chromium #47125151559](https://github.com/kunlong-luo/merchivra/actions/runs/47125151559) SUCCESS：生产预览及真实 next dev 直连同源（API经现有rewrite至隔离fixture）各26次1440/390连续可见菜单真实指针切换，共52次，原始双 `PASS UI-QUALITY-MENU`，URL/标题/选中项/核心表格、历史前后、OAuth离开、staff本地tab、文档不重载均通过；既有 UI-QUALITY-03 保留，artifact 15730359338。早期 #47124374005、#47124831532 生产通过但代理dev callback超时；直接访问dev复验成功，不证明用户本机已通过。#47125151290 快CI Java/Next PASS、PG18 SKIPPED、V108触发白名单失败；最新 `1082885880f5c74ab418993663ffbc2d77085a94` 仅同步精确路由/守卫触发规则及CI策略（不放宽门禁），[快CI #47125399853](https://github.com/kunlong-luo/merchivra/actions/runs/47125399853) SUCCESS、[Chromium #47125399850](https://github.com/kunlong-luo/merchivra/actions/runs/47125399850) in_progress（终态待核）。前轮文档快CI #47097775416 Node下载校验文件网络reset，非产品缺陷。唯一下一动作：核对最新精确CI、维护者 pull/restart dev 后正常菜单切换回执，仍异常取脱敏URL/右侧标题及控制台错误；确认后继续采购草稿/财务录入，其他视觉验收仍待。

维持 **76/100（UI 7/10）**，未取得本机签收、不提高评分。真实 OAuth OFF、realizedNetProfit=null、#104 NO-GO。


### UI-QUALITY-01 · 业务页面职责分离

维护者反馈 `/core`、`/catalog`、`/orders` 内容相同。源码确认 Owner core/catalog 默认 listings，同一 CoreWorkspace 在无站点时重复挂载 SellerSetup。`c53cf8f726311011b56e5e3a13909e50d26aad87` 独立 Owner CoreSetupWorkspace（站点目录/店铺配置/审计/隔离Mock工具），专属 catalog/orders/inventory 不再挂载配置/跨模块tab，按需加载原有表与业务工具，正式订单同步仅订单页，空站点独立标题和配置CTA，Staff原受限core本地tab保留。后端/API/权限/依赖/财务门禁未变。`511f686e69be476fe590722af8e6e2c438fc682d` 补prod/dev同一会话空库菜单真实点击、内容互斥、配置CTA；原有测试迁到相应业务路由、保留实际表格/来源/同步等正反例。前序 [#47212179277](https://github.com/kunlong-luo/merchivra/actions/runs/47212179277)、[#47212346702](https://github.com/kunlong-luo/merchivra/actions/runs/47212346702) 均在inventory断言失败，核对FbaInboundPanel/ReplenishmentWorkspace仍合法使用core-tools CSS类，非配置区重复；修复专属data-setup-tools选择器。最新精确 `bb59da1104e839d52db9cb76f39daf68df72d27e` [快CI #47212497269](https://github.com/kunlong-luo/merchivra/actions/runs/47212497269) in_progress（终态待核）（完整PG18按快CI跳过），[Chromium #47212496705](https://github.com/kunlong-luo/merchivra/actions/runs/47212496705) in_progress（终态待核）。前轮导航精确 1082885880f5c74ab418993663ffbc2d77085a94 [Chromium #47125399850](https://github.com/kunlong-luo/merchivra/actions/runs/47125399850) SUCCESS、纯文档 #47125800400 SUCCESS。新页面仍需精确回归和维护者本机核对，不提前VERIFIED；下一动作核实CI，处理实际失败，再继续采购草稿/财务按需录入。

维持 **76/100（UI7/10）**；本机报告暴露新缺陷，修复未完成最终验收，不提高评分。真实OAuth OFF、realizedNetProfit=null、#104 NO-GO。
