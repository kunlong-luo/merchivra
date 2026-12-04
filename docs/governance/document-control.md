# GOV-001 · 当前文档控制与决策管理

**状态：CURRENT · 2026-11-22 / DOC-196。** 文档分类、优先级、审阅与证据格式在此统一。历史 [V109 文档审计](docs-audit-v109.md) 和 [V191 收敛记录](docs-audit-v191.md) 仅为当时事实；本轮核查见 [DOC-196](docs-audit-2026-11-22.md)。

## 唯一入口与优先级

| 类别 | 权威入口 | 用途 | 何时更新 |
| --- | --- | --- | --- |
| **Current facts / 当前事实** | [current-status.md](../current-status.md) | 实际代码、已通过验证、真实未知和 NO-GO；事实须引用精确 SHA/运行 | 每次实现/验证改变 |
| **Current plan / 唯一计划** | [current-plan.md](../roadmap/current-plan.md) | 未来 P0 顺序、阻塞原因、下一验收 | 任务完成/优先级改变 |
| **Execution policy / 工程规范** | [AGENTS.md](../../AGENTS.md) · [ENG-001](engineering-standards.md) | 技术栈、工作流、安全与测试规则 | 维护者改变规范或升级技术 |
| **Operating guides / 操作指引** | [开发](../development.md) · [CI](../testing/ci-policy.md) · [部署](../deployment/local-spark-db.md) · [API](../api/README.md) | 可执行命令/状态码、配置、运行验证 | 代码或配置接口改变 |
| **Proposed / 待批准** | [决策登记](decision-register.md) · G1/G2/ADR | 候选产品、财务和安全政策 | 正式审查/签署 |
| **Evidence / 历史证据** | 各领域 Vxxx、历史 A3/PR/SHA、[文档审计](docs-audit-v191.md) | 证明**那次**实现和验证，不作当前指令 | 仅追加勘误、记录被替代 |

出现冲突：先核实实现/真实配置和用户已批准的现行决策；当前事实纠正客观内容，现行规范修订可执行要求，开放决策在 G1/G2/ADR 登记；不得让历史记录覆盖现行指令，也不得用成功的 CI 冒充正式签署。

## 产品设计权威入口（2026-12-04）

[PRD](../requirements/mvp.md)为产品范围及非目标；[FR](../requirements/functional.md)唯一功能编号与验收合同；[ARCH](../architecture/overview.md)、[IAM](../architecture/tenant-bootstrap.md)为目标架构/授权；[QA](../requirements/acceptance.md)验收设计；RTM与当前事实保留实际证据。候选设计、已确认范围、代码实现、合成验证和独立外证不得混用。PRODUCT-DESIGN-01优先，维护者审核功能后自行设计原型；未经原型确认不得启动正式重构。

## 仓库文件删留判定与目录治理

**当前仓库目录与正式用途以 [根中文 README](../../README.zh-CN.md) / [英文 README](../../README.md) 为准**，完整删留审计见 [V231 清理报告](../finance/v231-local-byte-claim-check-and-repository-pruning.md)。删除前须核对 Git Tree、现行入口、代码/CI 脚本/业务域文档引用与财务/数据库证据的不可替代性；优先移除已证实的重复待验收旧草稿和不再承担功能的别名。删除时保留 Git SHA/历史可追溯，不靠重建同名占位符“掩盖”旧链接。**禁止**为了减少文件数删除 Flyway、Spring/Next 业务实现、受控 Vite 回退、Compose/监控、审计证据、历史失败 A3 或未签署 G1/DEC 资料。

V231 删除两份确认冗余文件：旧 `Agent.md` 兼容别名和 V120 旧 PR 待验收短稿；独立正式 V120 文档、可追溯的旧 Git 原文、全部目录功能类别均保留。旧的 [DOC-196](docs-audit-2026-11-22.md) 要求暂留兼容别名属于**历史时点**，已经在其顶部追加更新说明，不改变原历史。当前唯一 Agent 规则为根 [AGENTS.md](../../AGENTS.md)，唯一计划为 [current-plan.md](../roadmap/current-plan.md)，只追加符合原始证据的精确 SHA CI 状态。

V235 起 README 仅承担产品入口、目录用途、启动和开发导航；文档中心仅承担分类导航，版本验收集中 current-status/专项证据，不得跨入口重复完整流水账。文档守卫要求最新评分链接，不强制在 README 继续引用过时评分；保留历史证据的原链接或 Git 精确 SHA。

目录合并记录以根 README 的迁移映射为准：V236 运维、V238 UI/UX、V239 架构图纸/产品流程/ADR 模板归入已有领域。原文件可在迁移前 Git 精确 SHA 追溯；评审编号、原图、需求关联和可复用模板保留，不将历史草案当作现行 P0。自动守卫统一检查全部已退役目录、根与 docs 内 Markdown 相对链接，以及每个实际 docs 子目录在中英文 README 和文档中心是否有明确分类。根 ops/ 为实际工具，不在退役范围。

V240 起同一功能的补充规范归入原领域契约，不另建只重复验收结果的 Vxxx 文件；CI 策略只维护执行规则，历史流水账使用精确 Git 快照和领域证据。已归并文件的原文 SHA 与迁移映射必须可追溯，守卫禁止重建旧文件。原阶段事实不回写为当前技术栈。

### REPO-HYGIENE-01 · 2026-12-04 全树整理与忽略边界

维护者要求保留有用途文件、删除确证冗余、适当归位并完善忽略规则。基线 [68cb965834b7](https://github.com/kunlong-luo/merchivra/tree/68cb965834b7a89f1f997bf5b32d4664f68909c6) [CI #47254724825](https://github.com/kunlong-luo/merchivra/actions/runs/47254724825) SUCCESS。递归 Git Tree 未截断：1500 blob 路径，后端659、前端399、docs285；未见跟踪的node_modules/.next/build/.gradle/日志/私人IDE目录，未发现相同blob SHA的重复文件。此为路径/字节身份检查，不等于全部源码语义及动态引用审计。

本轮保留已分类目录及全部现有领域证据（包括明确标注归档的旧路线图），不以文件年龄、版本号或搜索无匹配判删除。共享 `.run/` 配置被开发指南引用；Vite/ Vitest 仍服务公开合成 Pages；四组跟踪 Orval 与三组可重建忽略客户端按生成器合同分开；四个V209合成PEM为测试夹具，精确例外。根忽略规则与两端Docker上下文整理，CI增加只读Git忽略正反例/必留文件/已跟踪忽略路径守卫；无文件删除、移动或业务修改。Git未跟踪及ignored本机文件不在远程树内，未扫描、未清理，也不声称已做秘密历史扫描。

下一阶段仅在找到明确候选后逐批核对源码/动态加载/CI/所有相对链接及历史证据，再删除/迁移；语义重复须确定唯一合同与原始SHA，不为制造数量变化重命名大量测试脚本或迁移。忽略规则不自动untrack已入库内容；新模板或合成fixture需精确审核例外，不使用全局白名单。维护者本机可先只读检查 `git status --short --ignored` 与 `git ls-files -ci --exclude-standard`；不执行破坏性clean。文件保留与忽略索引见根中英文README。

补充复核：首轮 [CI #47255888285](https://github.com/kunlong-luo/merchivra/actions/runs/47255888285) 因current-status超过24000 UTF-8字节失败（Java/Next通过、PG18与新增守卫跳过）；合并 ef205ff03cb50afbcb44a9514c818fc90af183fd 保留首轮树但未保留维护者 c6a7bbdda456d7aa2e6c3e70975b3c2ae50d3768 的bin/.serena规则。本轮恢复 `apps/server/bin/`（IDE编译复制资源）及 `.serena/`（本地Agent配置与缓存），后端Docker排除同步，新增正例和跨平台空设备；不取消跟踪或删除本机文件。旧事实原文见[精确快照](https://github.com/kunlong-luo/merchivra/blob/ef205ff03cb50afbcb44a9514c818fc90af183fd/docs/current-status.md)；压缩入口而非放宽守卫，新的精确CI仍待核。

验收补记：精确 `7d74392f602bea8b3136d5b67836b8b9b96a2c37` [CI #47257136956](https://github.com/kunlong-luo/merchivra/actions/runs/47257136956) FAILURE，Compose [job #144787154274](https://github.com/kunlong-luo/merchivra/actions/runs/47257136956/job/144787154274) 原始日志确认 DOC-196 34入口/765链接 PASS，Git hygiene 36忽略/23必留/0错误跟踪 PASS，V122 `node_modules` 精确文本断言与目录末斜线不兼容；Java/Next PASS、完整PG18 SKIPPED。V122修订静态策略守卫：目录末斜线规范化；递归私密文件规则必需；禁止前端负向例外，后端仅4个精确合成证书例外；校验三组可再生Orval产物与后端bin/.serena。保留原运行时、健康、非root、Compose、秘密隔离检查，实际Git/Docker忽略不变。静态守卫不是Docker匹配器或真实构建证明，新精确CI仍待核。

闭环：精确 `61af03c8296938f69d5e8abe9b3480bc1e0eb455` [CI #47257606930](https://github.com/kunlong-luo/merchivra/actions/runs/47257606930) SUCCESS。原始 [Compose job #144788765284](https://github.com/kunlong-luo/merchivra/actions/runs/47257606930/job/144788765284) PASS DOC-196 34/765、Git守卫36/23/0、V122、CFG-04C、V68/V137及两套部署模式；Java/Next通过、完整PG18跳过。REPO-HYGIENE-01 VERIFIED (synthetic)，仅规定静态/快CI范围；实际Docker上下文、全语义重复、本机未跟踪数据未独立验收。不重新领取同一忽略任务；CFG-06与此范围重合，后续配置队列仅补实际Docker/本机验收差距。

## 状态词（文档和 CI 不得混用）

- **DRAFT**：未完成提案；**PROPOSED**：可评审方案，尚未批准；**ACCEPTED**：明确记录批准人、日期、范围与依据的决定。
- **IMPLEMENTED**：实际代码与对应的回归测试路径存在；不是外部真实性或上线证明。
- **VERIFIED (synthetic)**：精确 SHA、GitHub Actions run、run_attempt、完成/失败/跳过的 job 范围都已记录；只能证明隔离合成场景。
- **EXTERNAL VERIFIED**：独立、授权取得的第三方来源和批准证据；不能因内部签名或人工复核自动获得。
- **SUPERSEDED / ARCHIVE**：保留旧文本用于审计，开头醒目标记替代的当前入口，不允许再作为执行计划。
- **NO-GO**：生产 [#104](https://github.com/kunlong-luo/merchivra/issues/104) 仍禁止；G1/G2/G3 没有真实签署或外部核验不能写成 GO。

## 必须记录的验证证据

每个新版本记录应说明：需求/变更边界、变更过的真实代码文件/迁移、精确 `main` SHA、CI/PG18/HTTP/Chromium/Compose 的各项验证 URL 与 run_attempt、**失败和跳过项**、测试是否合成、原币与租户边界、残余风险、外部未证事项。不允许只写“测试已通过”而没有精确目标；新提交不能继承旧 SHA 的验证。

## 直接 main 的文档维护流程

1. 核对 [文档索引](../README.md)、真实 `main` HEAD、相关实现文件和现有版本资料；先定位旧信息，不复制第二个“当前计划”。
2. 编辑受影响的权威入口和版本证据文档，保持链接可追踪；遵守 [工程规范](engineering-standards.md)。日常直接提交 `main`，**不再以 PR 为必须步骤**，但并发更新必须校验 HEAD，不能 force push。
3. 对纯文档先跑 `python3 scripts/check_docs_consistency_v109.py`、`python3 scripts/check_ci_cadence_v108.py`；提交后检查该 SHA 的快速 CI。变更影响资金/权限/DB 的代码，按 [分层 CI](../testing/ci-policy.md) 另加对应 A3。
4. 涉及未签署经营范围、税费、成本/利润、角色或真实接入时，保留 **PROPOSED** 并记录待审批人；不得擅自将其标记 **ACCEPTED**。

## 责任与正式签署

产品/财务 Owner 负责 G1 和 DEC-06/07/08，Tech lead 负责架构/ADR，Security lead 负责 IAM/凭据/发布风险，Maintainer 负责代码/文档索引与 CI；同一人可有多个角色，**不意味着自己提交代码就自动签署财务/生产决定**。决策在 [DEC 登记](decision-register.md) 记录所选方案、反例/替代、审批人、日期、影响文件与关闭证据。

本轮只定工程和文档规则，不完成真实 Seller/Ads OAuth、银行证明、退款 COGS 回转、G1/G2/G3 或生产 GO。

## V288 单任务会话与交接（现行规范）

- 任务队列唯一来源为 current-plan；验收事实和当前交接唯一来源为 current-status。README/文档中心仅作导航，不再硬编码分数与历史运行结果。评分记录保留原评分文件及最新复评。
- 每个任务包含 ID、优先级、状态、基线、目标、范围/非目标、依赖、可执行验收、阻塞、下一动作。READY 可领取；IN_PROGRESS 正实施；IMPLEMENTED_PENDING_VERIFICATION 已提交待验收；FAILED 已知失败需续办；BLOCKED 缺外部前置；VERIFIED 该精确代码 SHA 的规定验收全部成功；QUEUED 未满足顺序。状态不等于生产批准。
- 新会话必须核对 main HEAD、任务提交及 GitHub Actions，优先复用已有实现；一个会话只办理当前任务，验收未完成可交接关闭会话但任务不关闭。所有新 CI 成败都应回填事实；提交自身 SHA 无法写入自身内容时用唯一任务提交标题与 parent/差异定位，后续事实更新写精确 SHA，不伪造。
- 完成条件：代码/测试/必要文档已提交，精确 SHA 验收通过，无未处置范围内阻塞，队列及状态一致，唯一下一动作明确。外部签署不能由代理替代。无需要更新的规范不修改；旧事实压缩时先以不可变 Git 链接保全，不删除代码、迁移、原始证据。

### PRODUCT-DESIGN-01 · 第四十六轮文件删留与合同治理

基线 [9870f63cfdb1](https://github.com/kunlong-luo/merchivra/tree/9870f63cfdb17555dc3b27c053dbe2b310885e57) [CI #47303492393](https://github.com/kunlong-luo/merchivra/actions/runs/47303492393) SUCCESS；Java/Next/Compose PASS、完整PG18 SKIPPED。递归树未截断，1501 blob、apps 1058（后端/前端）、docs 285、scripts 132、.github 8、deploy 5、ops 2、.run 1、根文件10；17 docs领域，0同blob重复。此为远程已跟踪快照，不含本机未跟踪/ignored或运行时动态依赖。上一轮REPO-HYGIENE-01已核Git忽略策略，本轮未发现足以修改忽略或删除独立文件的证据，保留原规则与全部运行、历史、迁移、测试、合成Pages文件。

| 对象 | 判定/唯一用途 |
|---|---|
| navigation-and-page-states.md | 保留唯一71页字典、通用状态/路由/布局及模块索引；旧轮次标题作为迁移导航，不复制正文 |
| page-contract-baseline.md | 新的同目录前序补充：PD24–29正文原文保留，历史非现行操作合同；独有候选及差异待复核 |
| pages-01-system.md ～ pages-15-data.md | 15个按模块精确合同，逐组原文迁移，无新目录或页面、同目录相对链接不变；维护时只更新本组 |
| RTM/QA/API contracts | 保持唯一追踪、验收与接口职责，链接直达模块；RTM旧逐轮总结移至不可变原文 |
| current-status/current-plan | 事实/任务唯一入口，压缩重复历史并纠正历史78分、dev默认及试点/目标措辞；V291仍BLOCKED |
| 根中英文README/docs中心 | 导航及目录用途；不复制评分/CI流水账 |
| .gitignore/Dockerignore/代码/DDL/测试及证据 | 保留；不因缺乏字节重复而断言全语义审计完成，不删除本机文件 |

拆分前完整[页面原文](https://github.com/kunlong-luo/merchivra/blob/9870f63cfdb17555dc3b27c053dbe2b310885e57/docs/design/navigation-and-page-states.md)、[RTM](https://github.com/kunlong-luo/merchivra/blob/9870f63cfdb17555dc3b27c053dbe2b310885e57/docs/requirements/traceability.md)、[计划](https://github.com/kunlong-luo/merchivra/blob/9870f63cfdb17555dc3b27c053dbe2b310885e57/docs/roadmap/current-plan.md)、[事实](https://github.com/kunlong-luo/merchivra/blob/9870f63cfdb17555dc3b27c053dbe2b310885e57/docs/current-status.md)均以完整SHA保全。15个精确区块及PD24–29正文迁移时逐字比较；71 ID/路径/四字名、组数与模块标题匹配（成本5/财务7含P2，不按早期答复错计）。导航总纲由432910字节降至52775字节。现有文档守卫扩展检查全部16拆分文件的本地链接、唯一菜单与组ID、路径/名称/PD/FIN-L P2一致、索引可达，不放宽历史规则。未独立运行本地Python守卫或验证所有外部历史锚点；精确CI待核。仅治理文档及只读守卫，未改运行代码或真实授权。下一动作按现行计划做合同内容一致性复核及签收，不将拆分视为运行验收。

第四十六轮治理精确 `bbafddfcfe229719b7bfd0a954234b4a14e89ded` [CI #47304930761](https://github.com/kunlong-luo/merchivra/actions/runs/47304930761) SUCCESS（Java/Next/Compose PASS、完整PG18 SKIPPED）；仅静态文档及快CI范围。第四十七轮的复核证据集中[RTM PD47](../requirements/traceability.md)，签收集中[DEC-001](decision-register.md)，现行计划只保留唯一下一动作。
