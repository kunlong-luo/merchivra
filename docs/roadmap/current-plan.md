# Merchivra · 唯一现行 P0 执行计划

**CURRENT · 2026-12-02 · 单任务会话队列。** 以 [AGENTS.md](../../AGENTS.md) 为规则，[当前事实](../current-status.md) 为验收事实；main / Gradle / pnpm，#104 NO-GO，realizedNetProfit=null。优先级不代表生产授权。

## REPO-HYGIENE-01 · 全仓整理（已关闭合成范围）

**VERIFIED (synthetic)**：精确 `61af03c8296938f69d5e8abe9b3480bc1e0eb455` [CI #47257606930](https://github.com/kunlong-luo/merchivra/actions/runs/47257606930) SUCCESS，Java/Next/Compose PASS、完整PG18 SKIPPED；DOC-196、Git守卫36/23/0、V122及两套Compose检查实际通过。原始失败/修复与范围见[GOV-001](../governance/document-control.md)。不删除业务/迁移/本机文件，不声称实际Docker上下文及语义重复全验。恢复PRODUCT-DESIGN-01；CFG-06只补剩余实际构建/本机验收，不重复本轮静态工作。

## PRODUCT-DESIGN-01 · 产品与架构文档优先（维护者 2026-12-04）

当前优先项 **IMPLEMENTED_PENDING_VERIFICATION（文档候选待评审与CI）**。先完善需求/架构，再由维护者设计原型；正式多租户、多用户、多店铺和权限。暂停新增业务及UI局部补丁；UI-QUALITY-01、SEC-PASSWORD-01保留原状态，CFG-06未领取；V291财务主任务仍BLOCKED，真实门禁不变。

交付：[PRD](../requirements/mvp.md)、[FR](../requirements/functional.md) 14模块/74项唯一需求、[架构](../architecture/overview.md)、[模块](../architecture/modules.md)、[概念数据模型](../architecture/data-model.md)、[IAM](../architecture/tenant-bootstrap.md)、[权限执行](../security/tenant-enforcement.md)、[流程](../product/core-flows.md)、[非功能](../requirements/nonfunctional.md)、[QA](../requirements/acceptance.md)、[RTM](../requirements/traceability.md)。静态源码入口抽样，不是逐FR实现证明；验收：编号唯一、旧ID保留、职责/权限/来源/状态/正反例覆盖、链接一致、待决策明确、精确文档CI和维护者评审。第二十二轮精确CI [#47248443205](https://github.com/kunlong-luo/merchivra/actions/runs/47248443205) SUCCESS。第二十三轮[页面合同](../design/navigation-and-page-states.md)已提交：71唯一候选页面/路径，实际11 view顶层挂载，72业务FR直接归属+2横切FR，90权限/477端点索引；逐字段/按钮精确契约未完成。第二十三轮最终精确CI [#47249947858](https://github.com/kunlong-luo/merchivra/actions/runs/47249947858) SUCCESS。第二十四轮[页面合同](../design/navigation-and-page-states.md)深化20/71既有页面（CAT5/ORD2/INV8/PROF5）与20唯一PD24验收组；现DTO与候选字段、筛选、主要动作/API/权限及错误区分，仍有SQL可空、专项写入、状态与浏览器待核。第二十四轮最终精确CI [#47254724825](https://github.com/kunlong-luo/merchivra/actions/runs/47254724825) SUCCESS。第二十五轮[页面合同](../design/navigation-and-page-states.md)采购6/物流4，累计30/71详细候选及10唯一PD25验收组，明确现有与待建合同。第二十五轮精确 `80fe70f6ce402777021fe82157364da27748c639` [CI #47258273288](https://github.com/kunlong-luo/merchivra/actions/runs/47258273288) SUCCESS。维护者要求中文四字菜单，15组/71页候选字典并入同一页面表，PD-NAV-01静态长度及唯一性通过、原型/运行待验，不改业务ID/路由/权限。四字菜单精确 `22e0ea8c51c57a6c47ba4ff427c02f397c19c166` [CI #47258693987](https://github.com/kunlong-luo/merchivra/actions/runs/47258693987) SUCCESS（PG18 SKIPPED）。第二十六轮[页面合同](../design/navigation-and-page-states.md)成本5/财务7，累计42/71（含P2明确排除），12唯一PD26验收组，静态DTO/动作/权限与财务来源边界；通用更正/应收应付/FX/关账/总账无完整现合同。第二十六轮精确 `e313f4844fe5e92ad4dbb5b44b65fe4e4f3c3731` [CI #47259688479](https://github.com/kunlong-luo/merchivra/actions/runs/47259688479) SUCCESS（PG18 SKIPPED）。第二十七轮[页面合同](../design/navigation-and-page-states.md)店铺4/广告2，累计48/71（含P2排除），6唯一PD27组，静态核店铺及站点、Seller与Ads独立授权、本地广告费用/有限列表与独立复核，明确真实Ads/完整绩效及生命周期缺口。第二十七轮精确 `770f8cbc8d2fb40c622b8b8fa6c7dfe3c0dd0f33` [CI #47260370519](https://github.com/kunlong-luo/merchivra/actions/runs/47260370519) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第二十八轮经营总览2/运营5/数据6，累计61/71（含P2排除），13唯一PD28组；候选统一待办/审批/通知、持久30分钟调度、独立回补、通用导入与安全日志不冒称实现。第二十八轮精确 `ff079d414dafbedc966d9d50b53f5b36b48ae5fc` [CI #47261835059](https://github.com/kunlong-luo/merchivra/actions/runs/47261835059) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第二十九轮系统7/实例3，累计71/71详细候选（含P2排除），10唯一PD29组；旧Owner/单店邀请、个人改密、证据治理静态核对，自定义RBAC/多店grant、实例目录读取权限、统一投影与运维仍缺。第二十九轮精确 `bdf1ae924458e0d474a6adffaceeb57e6f038e00` [CI #47262534951](https://github.com/kunlong-luo/merchivra/actions/runs/47262534951) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第三十轮全量静态一致性复核：71页/71 PD、74 FR（72直接+2横切）、90码/477端点、331 Java及123迁移blob不变、209表/124引用表/53验收码一致；修正运营规则POST路径及权限歧义，合并RTM入口与验收索引，15组缺口矩阵见[RTM](../requirements/traceability.md)。第三十轮最终精确 `281183b54cadc1273c886f79e4375beec7e79066` [CI #47263625332](https://github.com/kunlong-luo/merchivra/actions/runs/47263625332) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）；首提交 [CI #47263547032](https://github.com/kunlong-luo/merchivra/actions/runs/47263547032) CANCELLED。第三十一轮PD30-G01系统设置7页PD31-M/R/S/P/C/A/E精确候选合同，设计细化1/15组、运行关闭0/15；现Owner回退/默认Owner邀请/单店投影、证据保留>now+1day及容量动作边界，角色/会话/统一目录待建。第三十一轮精确 `1613f46cb1b204c9fd6548dee25fb1bc398aebc4` [CI #47264350480](https://github.com/kunlong-luo/merchivra/actions/runs/47264350480) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第三十二轮PD30-G02实例管理3页PD32-T/H/B候选精确合同，累计设计2/15组、运行关闭0/15；bootstrap非整库空白证明、实例目录/备份读取与独立恢复审批待批、私有Actuator与V68/V141边界、恢复旧session/job隔离。第三十二轮精确 `a9d4a1b680e91c846be3b68b3d069d9f49d1f6a9` [CI #47267607051](https://github.com/kunlong-luo/merchivra/actions/runs/47267607051) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第三十三轮PD30-G03成本核算5页PD33-H/E/A/G/C候选精确合同，累计设计3/15组（15/71页）、运行关闭0/15；V19历史500、V91八类正数站点原币/批量20、V92单活动方案及V112互斥、V252只读成本与退款风险、V123非通用冲正。第三十三轮精确 `6e38f322fb640174d6d93946919aec5a3433b328` [CI #47268453275](https://github.com/kunlong-luo/merchivra/actions/runs/47268453275) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第三十四轮PD30-G04财务管理7页PD34-T/R/P/B/X/C/L候选精确合同（FIN-L P2排除），累计设计4/15组（22/71页含P2）、运行关闭0/15；交易sourceType必填、V273映射双SHA、结算link期间复验缺口、银行CSV/同币独审及FX精度、应收/PingPong/FX/关账未实施。第三十四轮精确 `faa7d29b4716f0d1f6b246643522a2dd2768de7b` [CI #47269470795](https://github.com/kunlong-luo/merchivra/actions/runs/47269470795) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第三十五轮PD30-G05利润报表5页PD35-O/D/P/I/E候选精确合同，累计设计5/15组（27/71页含P2）、运行关闭0/15；即时30订单/ORDER CSV、V188未核敏感度、V64冻结5000订单/1000SKU及V194导出资格、step无操作/并发活跃/worker撤权缺口、年度估值未实施。第三十五轮精确 `7ce3a08b8faa03359cc5ed34b9f30fab4c57f469` [CI #47270282617](https://github.com/kunlong-luo/merchivra/actions/runs/47270282617) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第三十六轮PD30-G06店铺管理4页PD36-S/M/C/A候选精确合同，累计设计6/15组（31/71页含P2）、运行关闭0/15；Owner目录/站点100、UNCONFIGURED添加、tenant内Seller唯一、OAuth最终提交重验/method隔离缺口、V116报告双revision/独立角色、Ads未授权。第三十六轮精确 `8e2a6814fcb6e27259c265585d01ddf5e797454b` [CI #47271164506](https://github.com/kunlong-luo/merchivra/actions/runs/47271164506) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第三十七轮PD30-G07商品管理5页PD37-P/L/M/C/I候选精确合同，累计设计7/15组（36/71页含P2）、运行关闭0/15；SKU/Listing分页、归档仅active mapping/无CAS、历史区间、ASIN NULL/未知源时间与旧grant fence、分类单位/原子导入未实现。第三十七轮精确 `6ccdcca4c29f74ea4a4a4117fb8880b11e0474f5` [CI #47275809880](https://github.com/kunlong-luo/merchivra/actions/runs/47275809880) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第三十八轮PD30-G08订单管理2页PD38-O/R候选精确合同，累计设计8/15组（38/71页含P2）、运行关闭0/15；三状态/金额投影/24h初窗/水位/PAUSED/旧观察与grant ABA、V34/V35/V63/V171/V172/WMS/QC分离、V121/V99及真实COGS未核。第三十八轮精确 `32e5096e8bb9fcb3485b4c25c41a4a9842e4207b` [CI #47276817726](https://github.com/kunlong-luo/merchivra/actions/runs/47276817726) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第三十九轮PD30-G09采购管理6页PD39-S/P/O/R/T/PAY候选精确合同，累计设计9/15组（44/71页含P2）、运行关闭0/15；供应商绩效/补货、PO/收货缺幂等/审批取消/ASN承诺风险、V46与legacy QC、退货索赔及付款未实施。第三十九轮精确 `0df52d0070f7007bfb70e2944bdddfbf25095a88` [CI #47279088750](https://github.com/kunlong-luo/merchivra/actions/runs/47279088750) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第四十轮PD30-G10库存管理8页PD40-F/W/B/L/M/A/S/3候选精确合同，累计设计10/15组（52/71页含P2）、运行关闭0/15；FBA最新来源、账簿0/搜索、分件/拣货、V40直接COUNT/V50独审、即时转移/待签收可售、V203/204与3PL未核。第四十轮精确 `4f46a7e4cd708ea714c2832f54464e344c7c1386` [CI #47296213197](https://github.com/kunlong-luo/merchivra/actions/runs/47296213197) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第四十一轮PD30-G11物流管理4页PD41-F/H/B/C候选精确合同，累计设计11/15组（56/71页含P2）、运行关闭0/15；FBA发运仅拦pending、有限收货/在途/异常、整行采购关联、V92非航段计价、V204签名非实发、真实3PL/承运目录未建。第四十一轮精确 `0108a25c3f9880cbdbac0cebe31dbd1818fcfa96` [CI #47297211593](https://github.com/kunlong-luo/merchivra/actions/runs/47297211593) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第四十二轮PD30-G12广告管理2页PD42-R/A候选精确合同，累计设计12/15组（58/71页含P2）、运行关闭0/15；V64有限查询/语义SHA/重叠，V36手工归属缺独审/CAS、舍入/ABA及统一收费身份，真实绩效/扣费未核。第四十二轮精确 `7c7b8b4b568eac8778987731bbb7b0ed4bc063a9` [CI #47299074631](https://github.com/kunlong-luo/merchivra/actions/runs/47299074631) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第四十三轮PD30-G13经营总览2页PD43-D/T候选精确合同，累计设计13/15组（60/71页含P2）、运行关闭0/15；V89全租户质量/最新报告/CSV另取，V95实时队列/snoozed交集、责任人/版本及跨域投影缺口。第四十三轮精确 `721bb07ba2845b332f979ea2052b2a61322c374b` [CI #47300748672](https://github.com/kunlong-luo/merchivra/actions/runs/47300748672) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第四十四轮PD30-G14运营管理5页PD44-R/E/C/A/N候选精确合同，累计设计14/15组（65/71页含P2）、运行关闭0/15；V22严格阈值/V70需求/V74非全承诺、跨观测防重、scan停用CLEARED/DONE抑制/截断、规则与调度、统一审批/通知未建。第四十四轮精确 `39aab27dd022e28a0f22959000401fca90ac1986` [CI #47302237394](https://github.com/kunlong-luo/merchivra/actions/runs/47302237394) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED）。第四十五轮PD30-G15数据管理6页PD45-S/T/B/I/L/M候选精确合同，累计设计15/15组（71/71页含P2排除）、运行关闭0/15；worker非周期、start/retry差异、Reports双revision/部分页、监控有限、回补/通用导入/日志与Demo物理隔离未建。精确提交 `docs: complete data management action contracts` 待CI。唯一下一动作：核本提交精确CI后执行PRODUCT-DESIGN-01文档治理及合同一致性复核（按GOV-001先核Git Tree/目录用途/权威入口、重复冲突与引用，建立可验证删留清单；仅删除确证冗余，保留原始SHA、迁移及证据），维护者签收后才原型/重构。第二十二轮[DATA-003](../architecture/physical-data-design.md)74 FR实体追踪、123迁移blob一致、209表字典复用、16重点SQL/8 Service，AC-ARCH-DM01静态子项已核，DM02–08未验；逐表权限/敏感/保留期、Spring运行mapping、隔离PG18完整Flyway与catalog/升级仍缺，本地守卫未执行；AC-ARCH-01–05 NOT_VERIFIED，维护者签收后才原型，真实门禁不变。

## 配置维护子队列（维护者批准，2026-12-02）

V291 财务任务仍 BLOCKED，R0 本机验收及外部材料依赖不变。本队列仅维护工程配置及维护者批准的基础账号安全，不领取 V292、不启用真实出站/授权、不改变财务门禁；每次只执行一个 CFG，核实该提交 CI 后才领取下一项。V291 的 Task/State 字段仍是业务主任务；CFG 的状态独立记录。

| 编号 | 单任务范围 | 验收 | 状态 |
| --- | --- | --- | --- |
| CFG-01 | 统一 Next.js dev/build/start/typecheck 命令；保留 Pages | 本机 3001→8081、CI/Compose 3000→8080；两套 TS 检查及生成前置钩子；CI、Docker、文档引用一致 | VERIFIED (synthetic) |
| CFG-02 | 合并 Orval 配置与生成机制 | 六模块合同、生成差异、缓存和安全 mutator 回归 | VERIFIED (synthetic) |
| CFG-04 | 后端配置、环境变量契约及秘密注入、Gradle 配置 | 官方属性核对、单库低权限与测试隔离、缺秘密拒绝、不打开导入门禁、依赖仓库与工具链 | VERIFIED (synthetic) |
| CFG-04A | Gradle 仓库集中管理 | 实际 Settings 模型默认/镜像选择、test/bootJar、Docker build | VERIFIED (synthetic) |
| CFG-04B | Spring Boot 配置绑定及 prod 空秘密校验 | 正反配置绑定、真实安全门禁不变 | VERIFIED (synthetic) |
| CFG-04C | 环境变量与 Compose 契约 | 模板、实际容器变量、安全固定值核查 | VERIFIED (synthetic) |
| CFG-03 | 整理 TypeScript 和 Next.js 配置 | Next 默认 tsconfig、Pages/测试覆盖、干净构建 | VERIFIED (synthetic) |
| CFG-05 | Dockerfile、Compose 与健康检查 | 两套基础模式、canary/TLS、数据库健康及会话边界回归 | VERIFIED (synthetic) |
| LOG-01 | 后端原生日志集中配置（维护者临时优先项） | 实际 YAML 配置、默认 stdout、可选滚动文件、敏感日志级别 | VERIFIED (synthetic) |
| SEC-PASSWORD-01 | 原生交互式 CLI 密码恢复与网页个人安全设置 | JAR/Docker TTY、密码策略、旧会话失效、审计及完整安全回归 | IMPLEMENTED_PENDING_VERIFICATION |
| UI-QUALITY-01 | 实际本机 UI/布局专项（维护者临时优先） | 全局壳、空租户、11 路由/表单/错误状态/响应式/截图签收 | IMPLEMENTED_PENDING_VERIFICATION |
| CFG-06 | Git Ignore 与 Docker Ignore | 干净 checkout 生成、秘密/构建产物排除 | PLANNED |
| CFG-07 | scripts 分类 | 先查引用，迁移调用者，保留所有有效验收 | PLANNED |
| CFG-08 | README、AGENTS、规范与集中回归 | 目录与命令索引一致、精确 SHA 快 CI/适用 A3，不冒充真实验收 | PLANNED |

CFG-01 VERIFIED (synthetic)：精确代码 `380f44d97d4aa9e7535a54dff9e0acc7f6cd6d7f`；[CI #46858197269](https://github.com/kunlong-luo/merchivra/actions/runs/46858197269) Java/Next/Compose PASS，PG18 与完整 HTTP SKIPPED；[Chromium #46858197280](https://github.com/kunlong-luo/merchivra/actions/runs/46858197280)、[Pages #46858197354](https://github.com/kunlong-luo/merchivra/actions/runs/46858197354)、[Redis #46858197543](https://github.com/kunlong-luo/merchivra/actions/runs/46858197543) PASS（均 attempt=1）。统一 dev/build/start/typecheck，保留 Pages、Orval 与两套 TS 检查；本机未验收。唯一 CFG 下一动作：CFG-02 合并 Orval 配置与生成机制。V291/R0 BLOCKED，评分78/100，NO-GO 不变。

CFG-02 VERIFIED (synthetic)：精确代码 `b7ca9ae815acc68bd18983d2922a393bef859302`；[CI #46871063916](https://github.com/kunlong-luo/merchivra/actions/runs/46871063916) Java/Compose/Orval缓存/生成漂移/TS/Vitest/Next构建 PASS，PG18/完整HTTP SKIPPED；[Pages #46871063937](https://github.com/kunlong-luo/merchivra/actions/runs/46871063937) PASS。前两轮失败及修复见[历史快照](https://github.com/kunlong-luo/merchivra/blob/b7ca9ae815acc68bd18983d2922a393bef859302/docs/current-status.md)。CFG-04 已验收，CFG-03 已验收。 上一单 Redis 配置精确提交 `25d7c8742f892b555aba36fd283e0f2dd6cd60fd` [CI #46992713613](https://github.com/kunlong-luo/merchivra/actions/runs/46992713613) SUCCESS。单库配置 `b6595ecdf02c791e3ac6f457ead0dee6a6adab82` [CI #46993709583](https://github.com/kunlong-luo/merchivra/actions/runs/46993709583) SUCCESS。退役 r1 精确提交 `6b3e02f4bd63eed13ce662c8f112193264c47047` [CI #46994826711](https://github.com/kunlong-luo/merchivra/actions/runs/46994826711) 与 [Redis #46994826720](https://github.com/kunlong-luo/merchivra/actions/runs/46994826720) SUCCESS。dev/test/prod 精确代码 `14de5ddec51d8f2a98f54dc50264f9db5773f81a` [CI #46996138127](https://github.com/kunlong-luo/merchivra/actions/runs/46996138127) Java/Next/Compose PASS，PG18及完整HTTP SKIPPED；[Redis #46996138097](https://github.com/kunlong-luo/merchivra/actions/runs/46996138097) PASS（均 attempt=1）。完整 A3 `5a474ede6acb2cb70f14bbd8570e299677f733d3` [#46996633118](https://github.com/kunlong-luo/merchivra/actions/runs/46996633118) FAILURE（attempt=1，6/7），PG18 实际 V222 PASS，V223 因旧 ci-v222 断言失败；后续未执行。最新 `ef28c3fd9301c52c2e9e40a4e2e18a3aa4525907` [CI #46999235676](https://github.com/kunlong-luo/merchivra/actions/runs/46999235676) FAILURE：Java/Next PASS、Compose cadence 守卫失败、PG18 SKIPPED；[Pages #46999235749](https://github.com/kunlong-luo/merchivra/actions/runs/46999235749) PASS。此次修复 V223–227/V229–230 的 test+精确 TEST_DB_URL 门禁及类型检查命令守卫，保留原测试，并按维护者要求简化 dev 密码变量。精确代码 `afc0f3345d3e7892d348a3a166d0705ec0ab3820` [快 CI #47001184724](https://github.com/kunlong-luo/merchivra/actions/runs/47001184724) FAILURE；[A3 r2 #47001184751](https://github.com/kunlong-luo/merchivra/actions/runs/47001184751) FAILURE（6/7，PG18/Compose/Chromium/Next 全 PASS，唯一 Java 单测 LocalConnectionConfigTest:47 使用旧 LOCAL_ 变量）。本轮修复该断言，公共 YAML 移除公开密码及默认管理员，未知 Profile 默认无业务连接（端口1），合成管理员仅 test；dev/prod 端口不变。Profile VERIFIED (synthetic)：精确代码 `01ed3966dbfa2a38d3fbdee95522a91771dda084` [快 CI #47020407639](https://github.com/kunlong-luo/merchivra/actions/runs/47020407639) SUCCESS（Java/Next/Compose PASS，完整 PG18/HTTP SKIPPED）；[Redis #47020407763](https://github.com/kunlong-luo/merchivra/actions/runs/47020407763) SUCCESS；[完整 A3 r3 #47020407650](https://github.com/kunlong-luo/merchivra/actions/runs/47020407650) SUCCESS 7/7，PG18 job #143960397489 SUCCESS（均 attempt=1）。文档交接 `91f15d783ca7596d69ae037ee0007730afc56286` [快 CI #47021263239](https://github.com/kunlong-luo/merchivra/actions/runs/47021263239) SUCCESS，完整 PG18/HTTP SKIPPED。 CFG-04A VERIFIED (synthetic)：精确代码 `0172dc32fe921321b655f3b477ddf6a032166a96` [快 CI #47023820440](https://github.com/kunlong-luo/merchivra/actions/runs/47023820440) SUCCESS（Java #143971753472 实际默认/离线镜像 Settings 检查、test/bootJar PASS，Next/Compose PASS，PG18/完整 HTTP SKIPPED）；[Redis #47023820442](https://github.com/kunlong-luo/merchivra/actions/runs/47023820442) SUCCESS（#143971753212 真实当前镜像构建、Redis quota、Session、故障拒绝，均 attempt=1）。离线镜像检查不证明镜像下载。 CFG-04B VERIFIED (synthetic)：精确代码 `51a3911f6934cb7cf76bd88f7a179678860779a6` [快 CI #47025854729](https://github.com/kunlong-luo/merchivra/actions/runs/47025854729) SUCCESS（Java/Next/Compose PASS，PG18/完整 HTTP SKIPPED）；[完整 A3 #47025854736](https://github.com/kunlong-luo/merchivra/actions/runs/47025854736) attempt=1 Maven Central 429（未启动应用），attempt=2 SUCCESS 7/7（PG18 #143985247770 SUCCESS）。文档提交 `a680451b031edd0c10e6bdc897c35f1bacf9daf5` [CI #47028083850](https://github.com/kunlong-luo/merchivra/actions/runs/47028083850) SUCCESS。 CFG-04C / CFG-04 VERIFIED (synthetic)：精确代码 `a22e7cc3c33c979b92ef7ddc9566e6d13369cf15` [快 CI #47029157253](https://github.com/kunlong-luo/merchivra/actions/runs/47029157253) SUCCESS（Java、实际 Compose 环境契约、Next PASS，完整 PG18/HTTP SKIPPED）；[Redis #47029157142](https://github.com/kunlong-luo/merchivra/actions/runs/47029157142) SUCCESS；[完整 A3 #47029157213](https://github.com/kunlong-luo/merchivra/actions/runs/47029157213) SUCCESS 7/7（均 attempt=1）。文档提交 `b7d7740cf4e27f5fb36cdb805d3d659645428479` [CI #47029773441](https://github.com/kunlong-luo/merchivra/actions/runs/47029773441) SUCCESS。 CFG-03 VERIFIED (synthetic)：精确代码 `a9db0fc05081ae19ab660a010af4c07c406d0629` [快 CI #47030889134](https://github.com/kunlong-luo/merchivra/actions/runs/47030889134) SUCCESS（Java/Next/Compose PASS，PG18/完整 HTTP SKIPPED）；[Pages #47030889202](https://github.com/kunlong-luo/merchivra/actions/runs/47030889202) SUCCESS；[完整 A3 #47030889121](https://github.com/kunlong-luo/merchivra/actions/runs/47030889121) SUCCESS（均 attempt=1）。 CFG-05 VERIFIED (synthetic)：精确修复 SHA `669927661a19be5a5bffc589ee8edba91e9bcbf0`，[快 CI #47066295852](https://github.com/kunlong-luo/merchivra/actions/runs/47066295852) SUCCESS（完整 PG18/HTTP 在快 CI SKIPPED），[Redis #47066295800](https://github.com/kunlong-luo/merchivra/actions/runs/47066295800) SUCCESS，[完整 A3 #47066295816](https://github.com/kunlong-luo/merchivra/actions/runs/47066295816) SUCCESS（均 attempt=1）；首轮失败见[历史快照](https://github.com/kunlong-luo/merchivra/blob/669927661a19be5a5bffc589ee8edba91e9bcbf0/docs/current-status.md)。 LOG-01 基础日志修复精确 SHA `63f9663433206814027aad947f3d461a50104a97` [快 CI #47074391710](https://github.com/kunlong-luo/merchivra/actions/runs/47074391710) SUCCESS（完整 PG18/HTTP SKIPPED）、[Redis #47074391737](https://github.com/kunlong-luo/merchivra/actions/runs/47074391737) SUCCESS；首轮 YAML OFF 失败见[历史快照](https://github.com/kunlong-luo/merchivra/blob/63f9663433206814027aad947f3d461a50104a97/docs/current-status.md)。维护者反馈 IDEA 颜色丢失，原自定义 console 未保留 %clr。LOG-01 颜色修复 VERIFIED (synthetic)：精确 SHA `8780f8ef841804fe157c34276d25f9039ec5aed0`，[快 CI #47075339110](https://github.com/kunlong-luo/merchivra/actions/runs/47075339110) SUCCESS（Java/Next/Compose PASS，完整 PG18/HTTP、JaCoCo SKIPPED），[Redis #47075338986](https://github.com/kunlong-luo/merchivra/actions/runs/47075338986) SUCCESS（当前镜像、隔离 PG18/Redis、认证/CSRF、重启、故障拒绝）。公共 ANSI ALWAYS 与 %clr 恢复，test/prod NEVER、文件纯文本、标准环境变量可覆盖；不改日志级别/文件滚动/秘密/业务。三 Profile console encoder 测试随快 CI 通过，本机 IDEA 未实测。维护者批准新增 SEC-PASSWORD-01，SEC-PASSWORD-01 已领取，VERIFIED 后再领取 CFG-06。V291/R0 BLOCKED，78/100，NO-GO。 原功能变更及部署契约见下方和[原提交](https://github.com/kunlong-luo/merchivra/commit/d2a6da35584b50d4826cbeccb16e6ae86c2731a7)。 实现范围见[精确提交](https://github.com/kunlong-luo/merchivra/commit/a22e7cc3c33c979b92ef7ddc9566e6d13369cf15)。 原实现和范围见[精确代码](https://github.com/kunlong-luo/merchivra/commit/51a3911f6934cb7cf76bd88f7a179678860779a6)；生产 Redis 认证/真实连接未验收。 维护者已明确旧 Redis 容器名 merchivra-redis-us-r1（6381），删除由维护者本机执行，未验证删除结果；保留 spark-redis/spark-postgres。

2026-12-03 维护者批准 dev/test/prod：dev 为本机默认（8081/3001，现有 merchivra PostgreSQL 5432、Redis6379）；test 隔离合成测试必须显式 TEST_DB_URL（否则127.0.0.1:1/merchivra_test），TEST_REDIS_HOST/PORT 默认不可用端口1；prod 为正式运行候选（8080/3000，私有凭据、Secure Cookie、非 Demo、AV 必需、写入关闭）。内置合成 Compose test、共享 spark-db Compose dev（8080）、生产覆盖 prod。V222 用 test+显式开关及原精确 CI 身份核验。Profile 不新增服务、不代表生产许可；真实授权默认 OFF，R0/R1 为业务验收阶段。2026-12-03 维护者确认：dev 的 DB_PASSWORD、REDIS_PASSWORD、BOOTSTRAP_USERNAME/PASSWORD 默认空，REDIS_DATABASE 默认0；取消 LOCAL_ 兼容变量，不修改服务认证或提交真实密码。已有密码仍须显式注入。test 保留隔离地址及合成默认值，prod 保留无默认密码及安全门禁。 既有库和数据不删除、迁移或合并；真实数据前审计/备份、独立审批及无合成污染。V291/R0 BLOCKED，78/100，NO-GO。

### SEC-PASSWORD-01 · 私有部署账号安全与密码恢复（2026-12-03 维护者批准）

- State: IMPLEMENTED_PENDING_VERIFICATION；Priority: P0；依赖 LOG-01 合成验收已关闭。先核对实际 main HEAD、代码、现有身份/凭证/Session/审计/密码策略及适用 CI；不得将计划当成实现。
- 当前交接：SEC-PASSWORD-01 IMPLEMENTED_PENDING_VERIFICATION（自动化验收全部通过，仅缺维护者本机回执）：精确代码 `4ce3d6f3299afc08df8a921d205ff748f7051f25` [快 CI #47087845228](https://github.com/kunlong-luo/merchivra/actions/runs/47087845228) SUCCESS（attempt=1，Java/Next/Compose PASS，完整 PG18 SKIPPED）；[专项 #47087845167](https://github.com/kunlong-luo/merchivra/actions/runs/47087845167) SUCCESS（attempt=2，local job 144190337124 实际完整 PASS HTTP/回滚/并发/旧会话/Docker与宿主 JAR TTY/真实 Chromium/审计，Redis attempt=1 job 144188586241 同样完整 PASS，首次 local job 144188586710 startup/unknown 失败原因未证实，同 SHA 复跑成功，不改代码或跳过用例）。[完整 A3 #47087845064](https://github.com/kunlong-luo/merchivra/actions/runs/47087845064) SUCCESS（attempt=1，7/7，原始 PG18 job 144188839330 实际 V68 备份恢复及 V250/V254/V255/V269/V280 非跳过 marker；Compose job 144188838995 V144/V122/V146 PASS；Chromium job 144188838976 V254/V285/V286/V289 PASS）。纯文档 `daabb0c78d49286382e53a1a4a5f9a205aeb99ae` [快 CI #47088597228](https://github.com/kunlong-luo/merchivra/actions/runs/47088597228) SUCCESS（attempt=1，PG18 SKIPPED，文档守卫34入口/655相对链接）；compare 确认仅4个 docs 文件改变。早期失败见[精确快照](https://github.com/kunlong-luo/merchivra/blob/daabb0c78d49286382e53a1a4a5f9a205aeb99ae/docs/current-status.md)。本轮仅记录终态、提供[本机验收回执](../security/local-auth.md)，不改业务或 CI 代码。唯一下一动作：维护者在安全备份及只读库身份核验后按回执操作并报告实际结果；本机 NOT_RUN，不替代签署，不重复跑已通过专项/A3。核对本次纯文档快 CI 后，全部条件满足才 VERIFIED 并领取 CFG-06（Git Ignore/Docker Ignore）。78/100、R0 BLOCKED、R1 NOT_RUN、realizedNetProfit=null、OAuth OFF、NO-GO 不变。
- 早期文档失败保留在[精确快照](https://github.com/kunlong-luo/merchivra/blob/d29346067709e6c941160193084fd15ffead296a/docs/current-status.md)。旧轮次完整 A3/Redis/本机未执行；当前精确验收以本节交接为准。
- CLI：正式 Spring Boot JAR 支持原生交互式 reset-password；Docker TTY 使用同一入口，不依赖 Gradle 或源码。不启动 Web、业务 Bean/调度、Amazon API、管理员初始化、Flyway；明确显示实际目标库及已有账号，双次隐藏输入及默认否确认；无终端、错误目标、错误账号、取消及失败时安全退出，不通过参数/环境/日志传递新密码，不输出哈希，不新建账号或改角色/业务数据。
- 网页：现有 Next.js 个人设置增加修改密码；复用 Spring Security、Session/CSRF、OpenAPI/Orval、Base UI、TanStack；当前密码验证、最少16字符，核实 BCrypt UTF-8 72字节边界并防止截断；目标 BCrypt strength=12，先核对现行编码器和兼容性，不另建认证体系。修改成功后的当前会话策略需明确，所有旧凭证会话必须失效；本地与 Redis 模式均覆盖，阻断并发旧密码登录及已建立会话继续访问。密码与审计事务一致，跨 Redis 失败须 fail-closed，不宣称分布式原子事务。
- 验收：隔离 disposable PG18，验证 JAR/TTY Docker 正反例、没有 Web/Flyway/调度/出站、密码边界、错误当前密码/CSRF/租户、会话并发及失效、Redis 不可用、事务回滚、审计脱敏、真实 HTTP/浏览器及移动端键盘；使用精确 SHA 快 CI、Redis、适用完整 A3，真实本机由维护者确认。持久库先审计备份，不在其上运行合成或破坏性测试。
- 不做员工管理员重置、邮箱找回、YAML 启动覆盖、手动 SQL 作为正常入口，不增加依赖或数据库/Redis 实例；保留真实授权 OFF、财务及生产门禁。VERIFIED 后唯一维护下一动作 CFG-06。

### UI-QUALITY-01 · 真实本机 UI 质量专项（2026-12-03）

- 前序导航及采购证据见[精确快照](https://github.com/kunlong-luo/merchivra/blob/0d8f31a437c3cded22dbaa83fdab460b810204b1/docs/roadmap/current-plan.md)。维护者反馈 `/core`、`/catalog`、`/orders` 内容相同。源码确认 Owner core/catalog 默认 listings，同一 CoreWorkspace 在无站点时重复挂载 SellerSetup。`c53cf8f726311011b56e5e3a13909e50d26aad87` 独立 Owner CoreSetupWorkspace（站点目录/店铺配置/审计/隔离Mock工具），专属 catalog/orders/inventory 不再挂载配置/跨模块tab，按需加载原有表与业务工具，正式订单同步仅订单页，空站点独立标题和配置CTA，Staff原受限core本地tab保留。后端/API/权限/依赖/财务门禁未变。`511f686e69be476fe590722af8e6e2c438fc682d` 补prod/dev同一会话空库菜单真实点击、内容互斥、配置CTA；原有测试迁到相应业务路由、保留实际表格/来源/同步等正反例。前序 [#47212179277](https://github.com/kunlong-luo/merchivra/actions/runs/47212179277)、[#47212346702](https://github.com/kunlong-luo/merchivra/actions/runs/47212346702) 均在inventory断言失败，核对FbaInboundPanel/ReplenishmentWorkspace仍合法使用core-tools CSS类，非配置区重复；修复专属data-setup-tools选择器。最新精确 `bb59da1104e839d52db9cb76f39daf68df72d27e` [快CI #47212497269](https://github.com/kunlong-luo/merchivra/actions/runs/47212497269) in_progress（终态待核）（完整PG18按快CI跳过），[Chromium #47212496705](https://github.com/kunlong-luo/merchivra/actions/runs/47212496705) in_progress（终态待核）。前轮导航精确 1082885880f5c74ab418993663ffbc2d77085a94 [Chromium #47125399850](https://github.com/kunlong-luo/merchivra/actions/runs/47125399850) SUCCESS、纯文档 #47125800400 SUCCESS。新页面仍需精确回归和维护者本机核对，不提前VERIFIED；下一动作核实CI，处理实际失败，再继续采购草稿/财务按需录入。 76/100（UI7/10）。
- 顺序：首批、第二批及平板追加重点截图已核对，第三批采购弹窗合成回归通过，继续逐页验收经营总览、核心数据、订单、商品、库存、采购、运营、财务、授权、团队、模拟同步；空/加载/错误/权限/有数据状态分别记录。360/390/768/1280/1440/1920px、短桌面、200% 缩放、键盘、可访问性及实际交互不得用溢出断言代替。重用现有 Base UI/TanStack，不重新设计 API 或改业务数据。全局 CSS 合并须单独验证，不能盲删样式。用户本机前端验收回执与自动化证据独立；任务未关闭前不领取 CFG-06；SEC-PASSWORD-01 仍待本机完整回执。真实授权 OFF，R0 BLOCKED、R1 NOT_RUN、NO-GO 不变。

### 官方配置规范专项（2026-12-03，维护者要求后端优先、再前端）

Profile A3 已完成；CFG-04（后端）优先于 CFG-03（前端），不改变业务主任务 V291；每项独立验证，避免一次性批量重构。官方建议为设计依据，不将项目特定安全策略冒称框架强制规范。

| 优先级 | 文件/配置 | 核查与目标 |
| --- | --- | --- |
| P0 | application*.yml | 公共配置无公开密码、无默认管理员、无隐式业务连接；dev/test/prod 独立连接；保留 dev 空密码与现有端口、Flyway validate、私有 Actuator、Cookie/CSRF 与真实授权门禁。VERIFIED (synthetic)，完整 A3 7/7 |
| P0 | CFG-04 / Spring 配置绑定 | 核对原生属性元数据、短名占位符与实际 @ConfigurationProperties/@Value、prod 空秘密拒绝、测试地址及变量优先级；复用框架校验而非新增自制配置系统 |
| P1 | CFG-04 / Gradle | Java toolchain、Wrapper 校验、仓库在 settings.gradle 集中声明；默认 Maven Central，地区镜像明确 opt-in；配置缓存、依赖校验/锁定独立验证，不机械开启或升级 |
| P1 | CFG-03 / Next.js、TypeScript | 默认 tsconfig.json 面向 Next App Router（Next plugin、生成类型、strict、noEmit、Bundler、incremental）；分离 Vite Pages/Vitest 专属配置、保留两套类型覆盖；清理 next.config.ts 中自定义 tsconfigPath 前先验证 |
| P1 | CFG-03 / pnpm、Orval | 保留唯一锁文件、packageManager、冻结安装、生成类型钩子；明确 server-only API 地址，不引入 NEXT_PUBLIC 秘密；不重写已验证生成器 |
| P2 | CFG-05/06/07/08 | Compose/环境模板映射、Docker secrets/context、健康检查、Ignore、脚本、文档收尾；不移除有用验证 |

参考：[Spring Boot 外部化配置](https://docs.spring.io/spring-boot/reference/features/external-config.html)、[Profiles](https://docs.spring.io/spring-boot/reference/features/profiles.html)、[Actuator endpoints](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)、[Gradle 仓库集中管理](https://docs.gradle.org/current/userguide/centralizing_repositories.html)、[Gradle toolchains](https://docs.gradle.org/current/userguide/toolchains.html)、[Next TypeScript](https://nextjs.org/docs/app/api-reference/config/typescript)、[Next CLI](https://nextjs.org/docs/app/api-reference/cli/next)、[pnpm Docker](https://pnpm.io/docker)。保留既有技术版本，不因官方文档存在可选项便启用。

#### CFG-04 后端实施契约（A/B/C 已验收）

调整前：Gradle Wrapper 固定 9.2.1、校验 distribution SHA，Java toolchain 25；原 `settings.gradle` 只声明插件仓库，原 `build.gradle` 的 Aliyun 镜像虽然注释称可选，却实际上每次优先解析。CFG-04A 已消除此默认镜像行为。现有 `gradle.properties` 已启用 build cache、单项目 parallel=false、2 GiB 堆。Docker bootJar 依赖现有 Wrapper，已有仅针对 HTTP 429/502/503/504 的有界重试。LocalAdminBootstrap 与 SpApiConfiguration 仍有 @Value；前者已拒绝不合法的部分凭据，后者含授权条件和密钥验证，不应为统一风格而直接改写全部 Bean。

- CFG-04A：在 settings.gradle 使用 dependencyResolutionManagement + FAIL_ON_PROJECT_REPOS；默认 Maven Central，Aliyun 仅显式 opt-in（Gradle 属性 `-PuseAliyunMirror=true`，默认 false；不能自动按地区或网络失败切换）。插件仓库继续独立管理。保留依赖版本、Java toolchain、Wrapper checksum 和 bootJar 名称；验证默认及 opt-in 仓库选择、Gradle test/bootJar、Docker 构建。先核查项目/插件没有额外仓库注入。官方：[仓库集中声明](https://docs.gradle.org/current/userguide/centralizing_repositories.html)、[仓库安全](https://docs.gradle.org/current/userguide/securing_repositories.html)。
- CFG-04B：分组核查 Spring 原生属性与实际绑定；新/复杂成组业务属性优先 @ConfigurationProperties + @Validated，但必须保留已有条件化授权 Bean 和禁用状态允许空密钥的语义；不对所有 @Value 做无收益批量替换。检查 prod 缺失/显式空 DB 密码、需要 Redis 时的空密码，使用框架绑定和现有检查实现 fail-closed；不把占位符可解析当作非空验证。test 仍用隔离地址；保留 Hikari、Flyway、序列化、Actuator、Cookie、CSRF 的现有行为，变动必须有正反例。官方：[Spring Boot 外部化配置](https://docs.spring.io/spring-boot/reference/features/external-config.html)。
- CFG-04C：对照 Compose 输入和应用短名，明确有意固定的安全开关，补模板/测试遗漏；不默认启用远程同步。保持 build cache；configuration cache 仅在验证现有插件/任务兼容及第二次命中后再考虑默认启用，不为单项目机械打开并行。官方：[Build cache](https://docs.gradle.org/current/userguide/build_cache.html)、[Configuration cache 采用指南](https://docs.gradle.org/current/userguide/configuration_cache_adoption.html)。

CFG-04A/B/C 已验收。CFG-04 分小步交付但整体须按精确 SHA 完成适用验证才关闭；CFG-03 在其后。

#### CFG-04C 历史预审清单与实施结果

在 `51a3911f6934cb7cf76bd88f7a179678860779a6` 上对 .env.example 和三套实际 Compose 的插值变量做集合差异核查：

| 问题 | 处理要求 |
| --- | --- |
| 6 个模板中已声明但未被 Compose 插值使用的变量 | MERCHIVRA_EVIDENCE_AV_REQUIRED、MERCHIVRA_SPAPI_PRIVATE_IMPORT_ENABLED：有意不开放为普通 Compose 开关（扫描在 prod 强制、one-shot import 仅受控短名注入）；不得接通以追求变量覆盖。MERCHIVRA_OPS_SCAN_INTERVAL_MS、MERCHIVRA_OPS_LOW_STOCK_THRESHOLD、MERCHIVRA_CATALOG_SYNC_SCHEDULER_MS、MERCHIVRA_FINANCES_SYNC_SCHEDULER_MS：评估明确映射及生效 Profile，保留调度器关闭 |
| 3 个 Compose 插值变量未在模板出现 | MERCHIVRA_BUILD_REVISION、MERCHIVRA_REDIS_HEALTH_ENABLED、MERCHIVRA_FINANCES_SYNC_ENABLED：补安全默认/用途，区分 release builder 输入与应用属性 |
| 8 个已注释的可选输入 | SPAPI app id、redirect URI、origins、加密 key/keyring、LWA id/secret、active key version：已具模板注释，不算缺失；不填实际秘密、不默认开启 |
| shared dev 的部分短名环境变量被 Profile 字面安全值覆盖 | 明示哪些属于有意 fail-closed；不要通过移除 dev 固定值激活真实访问。核对 DEMO、TEAM、Redis sessions、quota、同步、tenant-name、keyring、AV；保留用户已批准的无出站 R0 |
| prod 继承 bundled 无 AUTH Redis | CFG-04B 已增加条件非空凭据约束，不能把共享密码注入到无 AUTH 服务就称认证成功；CFG-04C 先明确不支持该真实组合和实际安全依赖，若需部署改造进入 CFG-05，未验证不得开放 |
| 验收 | 检查真实 docker compose config JSON（合成输入且不输出秘密）+ Spring ConfigData 有效属性，区分环境映射与 Profile 最终生效，正反例覆盖有意固定安全门禁，禁止对持久库跑测试 |

上述为变更前预审。现已按本轮提交完成上述模板/映射/测试：五份 Compose 插值覆盖，无活跃模板孤项；共享 dev 固定项不传递，prod 覆盖层明确候选开关默认 OFF；保留已存在的可选凭据映射但 R0 禁止注入真实凭据。prod 不能把 bundled 无认证 Redis 当真实可用实例；不改认证部署，留 CFG-05。CFG-04C 实际 CI 已验收，见精确记录。

#### CFG-03 前端实施范围（已验收）

实际基线 `a22e7cc3c33c979b92ef7ddc9566e6d13369cf15`：默认 tsconfig.json 的 types 是 vite/client，include 为 src/**/*.ts/tsx；tsconfig.next.json extends 默认配置，覆盖 types 为 node/react/react-dom，include 为 App Router 与生成声明；next.config.ts 显式指定 typescript.tsconfigPath；src/env.d.ts 还全局引用 vite/client。package.json typecheck 串行执行 next typegen 与两次 tsc；next-env.d.ts 已不追踪且 Git ignore，Docker context 已排除 .next 与 *.tsbuildinfo。Vite 只用于 PagesDemo/main.tsx 和 Vitest（共用 vite.config.ts）；Orval 前置钩子、pnpm allowBuilds 与锁文件已集中。Dockerfile.next 使用冻结安装和 pnpm build；不得改变 standalone 输出目录、API 私有代理或编译时后端地址。

本轮实施范围：
- 将共同编译选项集中到 tsconfig.base.json（strict、noEmit、Bundler、ES2022、JSX 及已用选项），默认 tsconfig.json 继承并加入 Next plugin、node/react/react-dom 类型、next-env.d.ts、App Router 与 .next/types/.next/dev/types；同时覆盖实际 Next 入口、配置及共享依赖。检查框架要求的 jsx、esModuleInterop 等选项，避免 Next 首次运行改写已提交配置。
- 将 tsconfig.next.json 退役；另设 tsconfig.pages.json 继承共同选项，覆盖原 src 全部代码、Pages 与 Vitest 测试（确保原检查范围不缩小）。将 Vite 环境声明隔离到 Pages/测试专属声明，先核对实际 import.meta/env 使用与 CSS 声明，避免 Next 默认配置无意引入 vite/client。不要靠 exclude 隔离被 import 的源码。若 Next 启动仍拉入 Vite 特定源码，实际修正引用而不放宽 strict。
- 统一 pnpm typecheck 为 next typegen + 默认 tsc + Pages/测试 tsc；不修改已固定依赖及生成器。移除 next.config.ts 的自定义 tsconfigPath，保持 standalone、outputFileTracingRoot、同源 rewrites、不暴露 Actuator。保留 next-env.d.ts 自动生成、忽略、未追踪。更新 scripts/check_next_runtime_v122.py 的精确命令守卫及受影响文档；如有 Vite/TS 配置引用再按实际调用者调整。
- 干净 checkout 冻结安装、Orval 生成/漂移、两套类型检查、Vitest、Next build、Pages build 及静态产物安全检查；断言 next typegen/build 后 tsconfig 不产生非预期修改。现有真实 Next HTTP/浏览器、Compose/Docker 镜像与私有健康契约回归按 CI 策略执行。不以源码配置或旧 SHA 成功冒充新验收。

官方依据：[Next TypeScript](https://nextjs.org/docs/app/api-reference/config/typescript)、[Next CLI](https://nextjs.org/docs/app/api-reference/cli/next)、[TypeScript extends](https://www.typescriptlang.org/tsconfig/extends.html)。本轮已实施；Vite 客户端类型直接由 Pages 配置 types 声明，无需另建环境声明文件。实际 TS 图、快 CI、Pages 及完整 A3 已通过，见上方精确证据。

#### CFG-05 部署契约（已验收）

- 前后端均使用各自标准 Dockerfile；原 Next 专用命名退役，保留构建目录、OCI revision、独立 Node 运行用户、JRE 用户10001、Java/Node/PG/Redis 版本。Compose shared 也传入 revision，仍仅源码声明，不替代 image ID 或签名。
- Docker BuildKit 使用带锁的 Gradle/pnpm 下载缓存；保留 Wrapper checksum、Central 默认、冻结锁文件与现有有界重试，不用缓存命中宣称供应链完整性或镜像变小。缓存仅构建阶段；运行层只拷 JAR/standalone/static/健康脚本，不复制依赖缓存。基础镜像 tag 尚未改为 digest，真实 release builder 必须核验不可变镜像 ID。
- Java Dockerfile 私有本机 /actuator/health 只接受 HTTP 200；JRE 采用 eclipse-temurin:25-jre-noble；构建时通过 apt 同层更新/安装最小 curl、清除 apt lists，再检查命令存在；探针禁用代理，仅访问容器本机；Next 主站/canary/共享模式使用同一随镜像拷贝的 healthcheck.cjs，必须经同源 Spring identity 及直接私有 Actuator 的有效 JSON UP，保留30用例；web/next-web 采用 service_healthy 等待 backend 初始就绪，不把健康状态当成自动重启或外部告警。Compose 暂保留显式健康命令与原参数以便实际 JSON 验收，未引入公开 Actuator。
- 两套基础 Compose 仍互斥；bundled optional-cache 无 AUTH 仅 disposable test；prod overlay 若试图用该 Redis 启用 Session/限流/health，仍无密码并被 CFG-04B 拒绝，不用共享密码伪造 AUTH。shared dev 只复用现有 spark-redis；prod overlay 的共享密码映射不证明 noeviction、AUTH/TLS/ACL 或实际隔离，不启动真实生产、不加新 Redis 实例。生产实际认证仍需 R0/R1/G1–G3 独立证据。
- 新验收：实际 Compose 模型及统一脚本30用例、原 Next HTTP/Chromium、真实 Docker mock chain/Redis 故障、PG18 全回归。官方：[Docker 构建最佳实践](https://docs.docker.com/build/building/best-practices/)、[构建缓存](https://docs.docker.com/build/cache/optimize/)、[Compose 启动顺序](https://docs.docker.com/compose/how-tos/startup-order/)、[Redis security](https://redis.io/docs/latest/management/security/)。

## 当前任务

### V291 · 单一真实订单/批次/结算财务证据闭环

- Task: V291
- State: BLOCKED
- Priority: P0
- Basis: V290 精确候选 `f5c42fa4669cf8089363ddcb6c7d884c414d0aae` [快 CI #45812139153](https://github.com/kunlong-luo/merchivra/actions/runs/45812139153) 与 [完整 A3 #45812139166](https://github.com/kunlong-luo/merchivra/actions/runs/45812139166) SUCCESS（run_attempt=1，7/7），已 VERIFIED (synthetic)，见[当前事实](../current-status.md)。此后配置与前端维护不等于 V291 外部材料验收。
- 目标：对单一合法、可独立复算的真实订单/批次/结算，按 E1–E5 核验签发主体、原始字节、原币费用、货物与退款 COGS、银行归属和正式会计批准。
- 范围：只在合法本地/受控环境取得证据并复用已有模型；仅针对真实样本证明的缺口设计最小改动和正反例。
- 不做：上传原件、凭据或隐私到 Git；擅自开启真实 Seller/Ads OAuth、银行过账或实际利润；重复合成 UI、越界 V292、批准生产。
- 依赖/阻塞：维护者提供合法真实样本、授权与独立财务批准；尚未取得。E1–E5、DEC-06/07/08、G1 未证。
- 验收：按下列 E1–E5 的真实材料与可复算条件逐项取得独立证据，记录脱敏证据索引、范围、原币、归属、覆盖、未知项与签署状态；样本不等于完整期间，不解除生产 #104 NO-GO。
- 2026-11-28 维护者回执：本人私有应用，US/NA（ATVPDKIKX0DER）；LWA Client ID/Secret/Refresh Token 已备；Product Listing、Amazon Fulfillment、Finance and Accounting、Inventory and Order Tracking 报告已获批。未提交真实值、审批原件或 Seller ID；实际 Seller ID、独立环境、Redis 配额、受控出站批准及真实核验仍待确认。
- 2026-12-02 维护者确认：个人自用（self-hosted）、美国站单店铺、FBA+FBM、SKU 不超过100、日订单不超过100，本机只使用现有 `merchivra` 数据库（2026-12-03 更新；真实接入前须审计/备份）。规模是维护者给出的规划范围，不是硬编码业务上限、实测 SLO 或生产许可。
- 唯一下一动作：按 INT-005 第2节使用现有 merchivra 库及6379 Redis 做无真实数据/出站 R0 启动检查；先审计/备份既存数据，核验宿主 JDBC、Flyway、Redis health、安全 OWNER 登录。真实材料/出站须另获批准并证明无合成污染；R0 BLOCKED、R1 NOT_RUN。
- 精确基线 [`73041d6172134459a8677f12f7b1ec3ab7b6a91a`](https://github.com/kunlong-luo/merchivra/commit/73041d6172134459a8677f12f7b1ec3ab7b6a91a) [快 CI #46838308918](https://github.com/kunlong-luo/merchivra/actions/runs/46838308918) SUCCESS：Next #143312151879、Java #143312152453、Compose #143312152625；PG18 #143312154389、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 本机实际工具/资源快照见[开发指南](../development.md)，不重复收集。
- 精确基线 [`afe0ca692c4594c0bd826d38ec1852797d6d1d00`](https://github.com/kunlong-luo/merchivra/commit/afe0ca692c4594c0bd826d38ec1852797d6d1d00) [快 CI #46102271154](https://github.com/kunlong-luo/merchivra/actions/runs/46102271154) SUCCESS：Next #140847142211、Java #140847142517、Compose #140847142592；PG18 #140847143594、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。
- 精确基线 [`ffc599896a55f08a6461d8ac7543b32dd5118c5b`](https://github.com/kunlong-luo/merchivra/commit/ffc599896a55f08a6461d8ac7543b32dd5118c5b) [快 CI #46101466457](https://github.com/kunlong-luo/merchivra/actions/runs/46101466457) SUCCESS：Java #140844637319、Next #140844637491、Compose #140844637545 成功；PG18 #140844638203、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。
- 精确基线 [`3f8cf832f0d530a543125cc81c90d7f296feb7bc`](https://github.com/kunlong-luo/merchivra/commit/3f8cf832f0d530a543125cc81c90d7f296feb7bc) [快 CI #46839222098](https://github.com/kunlong-luo/merchivra/actions/runs/46839222098) SUCCESS：Compose #143315240803、Java #143315241252、Next #143315241313；PG18 #143315242994、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 项目内配置已实现：local/r1 独立 Profile 与 Git/Docker 忽略私有目录；新提交 CI 待核，用户本机仍需填入真实库密码并验证，R1 NOT_RUN。
- 精确基线 [`da317d1c54d1fcea70b23f5c731ffcf1b4f4c179`](https://github.com/kunlong-luo/merchivra/commit/da317d1c54d1fcea70b23f5c731ffcf1b4f4c179) [快 CI #46840093536](https://github.com/kunlong-luo/merchivra/actions/runs/46840093536) SUCCESS：Java #143318201319、Compose #143318201478、Next #143318201652；PG18 #143318202818、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 项目内配置快 CI 成功。用户要求 pnpm12.23.0，对齐 pin/引导锁及检查，业务依赖不变；新 SHA 快 CI 待核。R0 认证仍为下一动作。
- 交接核验：精确基线 [`d66e9942074184e15930fb86ae9dac73643b4652`](https://github.com/kunlong-luo/merchivra/commit/d66e9942074184e15930fb86ae9dac73643b4652) [快 CI #46005594115](https://github.com/kunlong-luo/merchivra/actions/runs/46005594115) SUCCESS：Next #140527812894、Compose #140527813341、Java #140527813459 成功；PG18 #140527815372、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 完整 A3 精确候选 `efe94b5841b05dfa14de6fea0167a0bb3badebd2` [#46004710175](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175) SUCCESS（run_attempt=1，7/7）。本轮核查真实 job 原始日志：[Compose #140524895041](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524895041) 实际 PASS V144/V122（11 路由、真实 Spring Session/CSRF、退出失效）、V146（合成 CA 验证、双 Next 同一 Cookie 切换及返回、拒绝伪造 Host、Secure Session）；[PG18 #140524895440](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524895440) 实际 PG18.7、PASS V250/V254/V255–V269/V278/V280 对应非跳过 JUnit marker（成本、退款证据、并发及分类审核）；[Chromium #140524894832](https://github.com/kunlong-luo/merchivra/actions/runs/46004710175/job/140524894832) 实际 PASS V254/V285/V286/V289。此为隔离合成工程验收，不证明真实旧版本镜像回滚、目标 TLS、真实 Amazon 或银行认证。 历史维护见[当前事实](../current-status.md)。
- 维护者本地验收回执（2026-11-27，执行人：维护者；精确本地 SHA、用例输入、逐项日志/截图未提供）：管理员登录/退出、左侧菜单滚动及视觉、商品与 SKU、供应商与采购、仓库及库存、订单与退款、FBA 货件、财务报表及利润页面、Redis 本机认证，9/9 报告通过，无报告缺陷。记录为维护者功能级验收，不声称逐操作覆盖、独立重算或当前 SHA 自动化验证；Redis 认证不等于本机启用 Redis Session/限流。 本机启动已获日志，不重复建库/重置管理员或重复九项验收，除非发生回归。V291 未 VERIFIED 前不得领取 V292；不得仅为回填自身文档 CI 反复提交。

- 私有应用方案已按当前代码及 Amazon 官方文档核对：实际 SP-API 强制 Redis 限流、仅 US/DE/JP 预设、独立角色双人审核。精确基线 [`7dd29280438be1d53d3788b400e5cfc4b523ec0c`](https://github.com/kunlong-luo/merchivra/commit/7dd29280438be1d53d3788b400e5cfc4b523ec0c) [快 CI #46005938792](https://github.com/kunlong-luo/merchivra/actions/runs/46005938792) SUCCESS：Next #140528987913、Java #140528988203、Compose #140528988268；PG18 #140528990185、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。完整 A3 仍对应 efe94b5841b05dfa14de6fea0167a0bb3badebd2，7/7。 无真实样本或批准；先准备，不开启真实开关，后续按 INT-005 R1→R6 逐步受控联调，不重复本地九项或完整 A3，不新增 V292。

### V291 本地 E1 操作清单（维护者执行）

历史本机功能回执9/9，不证明当前 SHA。现在先审计/备份既有 merchivra 库，完成无真实数据/出站 R0；真实材料须使用经过批准的安全配置与受控环境。

1. 在本地 `git switch main`、`git pull --ff-only`、`git rev-parse HEAD`；记录精确 SHA。按[开发指南](../development.md)及[数据库指南](../deployment/local-spark-db.md)按 INT-005 使用现有 merchivra 库/同名角色（先审计备份；破坏性测试仅隔离 disposable 库），Java25/Gradle 与 Next16/pnpm；已有 spark-db 可用 `deploy/compose.spark-db.yaml`，不要和内置 Compose 合并。内置 `deploy/compose.yaml` **强制 Demo=true**，只能测试虚构数据，禁止导入真实材料。真实证据先在应用外的受控本地目录保存，不上传到应用或 Git。
2. 非 Demo 本地配置 `DEMO_ENABLED=false`，保持 `SPAPI_ENABLED=false`、`SPAPI_OAUTH_ENABLED=false`、`SPAPI_ALLOW_WRITES=false`、真实同步和 Seller/Ads OAuth 均关闭；数据库密码和首次管理员密码只在本地注入（管理员密码至少16位）。共存本机使用 IDEA 的 dev profile 或 `./apps/server/gradlew -p apps/server --no-daemon bootRun --args='--spring.profiles.active=dev'`（8081）；前端 `cd apps/web`、`pnpm install --frozen-lockfile`、`pnpm dev`（3001）。若走独立 Compose/普通开发，按对应指南使用 8080/3000，不混用。`curl -i http://127.0.0.1:8081/api/v1/ping` 与 `curl -i http://127.0.0.1:3001/api/v1/ping` 应200且 Spring 身份一致，匿名 `curl -i http://127.0.0.1:3001/api/v1/auth/me` 应401。使用已有 OWNER 本地登录、打开财务/订单/库存/采购、退出后再次检查会话401；短窗口滚动到导航底部并确认轨道隐藏；共享 Redis 不清空、不修改、不启用共享 Session/限流；仅使用现有6379 Redis（逻辑库需核对，真实安全门禁待验）。公开测试默认密码仅用于一次性数据库，非一次性/真实材料环境必须以私有配置覆盖，并更换已创建测试账号密码，不把密码/Session 写入验收记录。不得用关闭鉴权解决5xx。
3. 通过维护者合法授权的 Seller Central/Ads 官方渠道、供应商、货代、报关、WMS、银行等独立来源在应用外取得单一真实订单相关原始文件；按原始字节计算 SHA-256（Linux `sha256sum`、macOS `shasum -a 256`、Windows PowerShell `Get-FileHash -Algorithm SHA256`）。保存可验证的签发来源、账户/站点、报告版本、行键、授权与更正链；仅哈希匹配不证明签发者。
4. 仅回传脱敏索引：样本代号、来源类别、币种、期间、文件/行数量、摘要核验结果、签发主体及授权核验 PASS/FAIL/UNKNOWN、独立复核状态、缺失或冲突项；禁止上传真实文件、凭据、银行账号或客户信息。E1 通过后继续同一 V291 的 E2–E5，未证保持 UNKNOWN/hold。样本闭环不代表整期或生产放行。

### V291 E1 回执及 V270 既有工具（当前唯一执行项）

**先只选一个真实订单、一个 Marketplace 和一种结算原币；不得为凑齐材料而编造记录。** 若暂时没有合法 Seller 资料，只反馈 `E1=UNKNOWN（未取得材料）`，不重复已通过的九项本机测试。此阶段无需开启 Merchivra Seller/Ads OAuth；可从本人已获授权的官方后台导出，并从供应商、货代、仓储及银行各自合法渠道取证。不要将真实资料导入当前公开测试密码环境；先采用独立受控环境、私有强密码、最小权限。

| 原件类别（按样本适用性） | 本地独立检查 |
| --- | --- |
| Amazon 订单、退款及结算/费用原报告 | 同一账户、站点、订单/行键、结算期和原币；原始字节、签发渠道和授权可追溯 |
| Ads 费用（仅适用时） | 官方实际收费/报表、适用期间及分配依据；未取得不得按0 |
| 采购发票、收货/出库、物流/关税 | 原采购与实际销售批次、数量及原币费用唯一归属 |
| 退款及仓库实际处置（如有） | 原销售批次、返仓/质检/处置、数量守恒；退款 COGS 未证不得回转 |
| 结算对应银行真实回单/流水 | 账户归属和原币实际到账、费用及差异；银行原件在本地留存 |

在私有目录保留原文件及原始字节 SHA-256；不要上传原件、摘要原文、真实订单号、金额、账号、凭据或签署件。V230 [缺口清单](../finance/v230-external-source-proof-dossier-and-owner-workflow.md) 的本地审计结果、V231 [浏览器摘要对照](../finance/v231-local-byte-claim-check-and-repository-pruning.md) 与 V270 本地金额一致都不是独立签发证明。V231 的浏览器上限为8 MiB；更大的原件使用受控本机散列，不绕过边界。

**如已取得符合 V270 合同的同币种、单一正向结算及唯一对应银行条目**，复用[现有结算样本工具](../finance/manual-bank-payout-v60.md#v270--首笔真实结算样本本地核对代码待-a3真实材料-blocked)，不用启动 Spring 或数据库，不新增 API。先离线准备标准化银行 CSV（派生文件，不是银行原件），在仓库根执行，以下路径仅占位：

```bash
export MERCHIVRA_SAMPLE_REPORT=/private/path/settlement.tsv
export MERCHIVRA_SAMPLE_BANK=/private/path/normalized-bank.csv
export MERCHIVRA_SAMPLE_PRIVATE_DETAILS=false
# 原报告为 gzip 时才设置 MERCHIVRA_SAMPLE_GZIP=true，否则 false
export MERCHIVRA_SAMPLE_GZIP=false
./apps/server/gradlew -p apps/server --offline --no-daemon --console=plain checkLocalSettlementSample
unset MERCHIVRA_SAMPLE_REPORT MERCHIVRA_SAMPLE_BANK MERCHIVRA_SAMPLE_GZIP MERCHIVRA_SAMPLE_PRIVATE_DETAILS
```

仅回传状态码，不转发完整 Gradle 输出。 `LOCAL_SAMPLE_AMOUNTS_AGREE_UNVERIFIED` 只说明有限算术一致；输入不支持、分拆合并、跨币种、冲正、差异保持 UNKNOWN/HOLD，不能强行修数据。无材料则 NOT_RUN。E1 签发及授权须由合法渠道与独立复核人员判定，V270 不能代替 E1/E2–E5。

**脱敏回执（复制填写，UNKNOWN/NOT_RUN 为初始值，不是假通过）：**

```text
样本代号：SAMPLE-01（自拟）
本机代码 SHA：
Marketplace 范围：单站点/UNKNOWN
结算原币：UNKNOWN
原件类别及数量：UNKNOWN
原始字节重算：UNKNOWN
独立签发来源核验：UNKNOWN
合法授权与更正链：UNKNOWN
独立复核状态：UNKNOWN
V270 状态：NOT_RUN
缺失/冲突类别：
E1：UNKNOWN
```

只有实际授权、原始材料及独立验证均满足才由维护者确认 E1；再推进同一 V291 的 E2–E5。DEC-06/07/08 尚待正式确认，见[决策登记](../governance/decision-register.md)，不自行签署或改变利润状态。

## 维护者实际经营差距及有序验收（2026-12-02）

维护者业务需求回执（2026-12-02）：中国供应商、采购原币 CNY/USD、FBA 海运头程、FBM 美国第三方海外仓、USD/CNY 双币报表、库存计价方法尚未决定、Amazon Ads 正在使用、PingPong 收款、全部合法可获取历史订单、每30分钟自动增量同步、中英双语切换。既有个人自用、US单店、FBA+FBM、100 SKU/日100单以内及单库本机方案（2026-12-03 更新）。此为产品需求确认，不是财务政策、第三方接口授权、真实测试或生产批准。 复用 [PRD差距审计](../requirements/mvp.md)、[FR](../requirements/functional.md) 与 [决策登记](../governance/decision-register.md)，本节是 V291 的真实样本检查范围和后续候选顺序，不新增并行 V 编号，不提前领取 V292。

| 顺序 | 目标 | 验收/前置 |
| --- | --- | --- |
| 0 | R0 启动检查（无真实数据、无出站） | 现有库审计/备份；本机既有库凭据、现有Redis认证、宿主JDBC、OWNER；轮换/受控批准仍为真实门禁；不得重复建库 |
| 1 | R1 Marketplace 及 R2–R5 逐项只读 | 真实独立角色、单站点、手动单页、授权有效与幂等；E1可从合法官方后台取得 |
| 2 | V291 E1–E5 首笔实际样本 | 中国采购CNY/USD、海运/3PL、Ads实际收费、PingPong资金链按实际适用性核对；缺独立来源、库存方法/FX/G1不关账；只对已证缺口最小实现 |
| 3 | 扩大FBA与FBM、双币与真实利润覆盖 | 分批/费用守恒、3PL退款/质检、Ads去重、PingPong拆并/冲正/FX；USD/CNY折算须签署；完整期间仍另验 |
| 4 | 历史回补与30分钟同步 | 完整合法可获取日期范围/缺口、分页/恢复/不污染增量水位；独立定时启动与续页循环，按限流/角色和授权控制；只读自动同步经批准 |
| 5 | 中英切换及经营体验 | 复用成熟i18n、界面/错误/导出完整翻译、原币及数值不变；不为展示提前解除门禁 |

顺序3–5 是候选后续工作，必须经现行单任务交接核定，不声称 V291 完成或更改 #104 NO-GO。2026-12-02 维护者补充回执：美国3PL服务商暂未确定；Ads独立API授权 UNKNOWN；PingPong 数据获取方式 UNKNOWN（文件/API 均未确认）；库存计价候选 UNKNOWN；汇率政策候选 UNKNOWN；独立审核安排 UNKNOWN。六项均明确未决定，不等于拒绝、不适用、已获授权或0费用；原已确认经营目标不变。 详见 [DEC-001](../governance/decision-register.md) 六项关闭条件。不要再次收集同一组 UNKNOWN，也不在此阶段开发未确认厂商接口。当前唯一下一动作仍 R0 项目配置及宿主无真实数据启动检查，Redis 轮换延后但真实门禁不变；E1 合法原件可在应用外独立准备。R0 不需六项决策；R1 仅在 R0 PASS 且明确受控出站批准后做 Marketplace 核验；R2–R5 角色独立复核仍待安排。G1/DEC-06/07/08 与真实费用/资金/退货 COGS 未证，realizedNetProfit=null。

精确基线 [`ee3f2a5111fe96fd165e10933e1904bd5273ac2e`](https://github.com/kunlong-luo/merchivra/commit/ee3f2a5111fe96fd165e10933e1904bd5273ac2e) [快 CI #46840810163](https://github.com/kunlong-luo/merchivra/actions/runs/46840810163) FAILURE：Next #143320648762、Java #143320662560 SUCCESS；Compose #143320649224 在 V109 文档守卫失败（三处仍硬编码 pnpm12.20.0：packageManager/AGENTS/engineering），PG18 #143320651403 SKIPPED；[Pages #46840810266](https://github.com/kunlong-luo/merchivra/actions/runs/46840810266) SUCCESS。此次修正 scripts/check_docs_consistency_v109.py 的旧版本断言，不降低其他门禁；新 SHA CI 待核。

精确基线 [`ad29fde97a3f2530d961467a6442bd4a361b0b35`](https://github.com/kunlong-luo/merchivra/commit/ad29fde97a3f2530d961467a6442bd4a361b0b35) [快 CI #46841621855](https://github.com/kunlong-luo/merchivra/actions/runs/46841621855) SUCCESS：Next #143323428713、Compose/文档守卫 #143323429137、Java #143323429155 成功；PG18 #143323431254、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。上一轮 pnpm12.23.0 文档守卫故障已修复；不继承此绿灯到新 SHA。

精确基线 [`bd4b648c0342f0318fe576b0675672ea1d1cb190`](https://github.com/kunlong-luo/merchivra/commit/bd4b648c0342f0318fe576b0675672ea1d1cb190) [快 CI #46844613936](https://github.com/kunlong-luo/merchivra/actions/runs/46844613936) SUCCESS：Compose #143333592364、Next #143333592770、Java #143333592922；PG18 #143333596100、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 新增无网络的项目内配置初始化入口；新 SHA CI 待核，未改变 R0/R1 门禁。

精确基线 [`c9ec3d3feb46689f4707625f5d6180818cc2d509`](https://github.com/kunlong-luo/merchivra/commit/c9ec3d3feb46689f4707625f5d6180818cc2d509) [快 CI #46845422667](https://github.com/kunlong-luo/merchivra/actions/runs/46845422667) FAILURE：Java #143336349110、Next #143336349551 SUCCESS；Java 原始日志确认 `PASS native setup: separate profiles, private permissions, no overwrite`，两套配置创建/700/600/重跑保护实际通过。Compose #143336349616 仅 V109 文档守卫失败（current-status 24081 UTF-8 bytes 超24000），PG18 #143336351531 SKIPPED；[独立 Redis #46845422834](https://github.com/kunlong-luo/merchivra/actions/runs/46845422834) SUCCESS（合成，不是本机）。 本轮补充共享 PostgreSQL 双库账号隔离只读检查，并压缩现行事实，完整历史见[压缩前快照](https://github.com/kunlong-luo/merchivra/blob/c9ec3d3feb46689f4707625f5d6180818cc2d509/docs/current-status.md)。当时下一动作仍为 R0；未修改真实权限。

2026-12-02 维护者本机回执：MERCHIVRA_PAIR_ISOLATION=PASS，八项检查均 t；other_connect_pairs=2 已通过实际查询确认仅 `merchivra → postgres`、`merchivra_us_r1 → postgres`，未发现其他非模板业务库 CONNECT。随后 `docker exec -it spark-postgres psql -X -h 127.0.0.1 -U merchivra_us_r1 -d merchivra_us_r1 -W -c 'SELECT current_database(), current_user;'` 成功，返回数据库与角色均 merchivra_us_r1。容器内 TCP 密码认证已通过，不是宿主机 JDBC 或完整 R0 通过；不重复建库、检查或重置正确密码。未取得密码强度/轮换、当前本机 SHA、Redis 密码轮换或实际应用启动证据。

精确基线 [`71c5b1eb13f4c25276f165f1f34bc7b8d52f6f29`](https://github.com/kunlong-luo/merchivra/commit/71c5b1eb13f4c25276f165f1f34bc7b8d52f6f29) [快 CI #46846143862](https://github.com/kunlong-luo/merchivra/actions/runs/46846143862) SUCCESS：React 19 / Next.js 16 #143338804151 SUCCESS；Java 25 / Gradle tests #143338804554 SUCCESS；Docker Compose / three-service and spark-db modes #143338804645 SUCCESS；PostgreSQL 18 / real Flyway migrations #143338807021 SKIPPED。 本次仅更新回执；R0 继续，详见 INT-005 A；新 SHA CI 待核。

精确基线 [`09bcf01115f620698ac2c59ff42a19eef22d5394`](https://github.com/kunlong-luo/merchivra/commit/09bcf01115f620698ac2c59ff42a19eef22d5394) [快 CI #46847042579](https://github.com/kunlong-luo/merchivra/actions/runs/46847042579) SUCCESS：Java 25 / Gradle tests #143341865806 SUCCESS；Docker Compose / three-service and spark-db modes #143341866251 SUCCESS；React 19 / Next.js 16 #143341866354 SUCCESS；PostgreSQL 18 / real Flyway migrations #143341868151 SKIPPED。 维护者已实际通过双库权限、额外 CONNECT 归属及容器内 R1 密码认证；后续专用 Redis 与配置/宿主应用启动。新 SHA CI 待核。

2026-12-03 维护者纠正：本机只有一个 spark-redis（127.0.0.1:6379），不新增 Redis 容器；dev 默认 Redis DB0（需确认索引未被其他项目使用，可用 REDIS_DATABASE 覆盖），共用现有密码（REDIS_PASSWORD）。PostgreSQL 仅使用现有 merchivra 库/角色/密码。Redis 逻辑库不等于安全隔离，仅允许无真实材料、无出站 R0 检查，Session/限流默认 OFF，不清空或修改共享服务。真实 R1 仍须原有独立安全凭据、隔离、noeviction、实际应用限流与受控出站批准；共享实例是否满足真实门禁须独立审查，未批准不得开启。此前披露密码视为已暴露，暂不轮换不等于通过安全验收。

精确基线 [`7f5dc12f4ed3e5e5bbd1ae4d16e640c2f1e91cf5`](https://github.com/kunlong-luo/merchivra/commit/7f5dc12f4ed3e5e5bbd1ae4d16e640c2f1e91cf5) [快 CI #46847840580](https://github.com/kunlong-luo/merchivra/actions/runs/46847840580) SUCCESS：React 19 / Next.js 16 #143344582024 SUCCESS；Java 25 / Gradle tests #143344582342 SUCCESS；Docker Compose / three-service and spark-db modes #143344582507 SUCCESS；PostgreSQL 18 / real Flyway migrations #143344583909 SKIPPED。 当前只更新文档；新 SHA CI 待核。

精确基线 [`10b3f71ebea52b3cea903d216998738a45e128e4`](https://github.com/kunlong-luo/merchivra/commit/10b3f71ebea52b3cea903d216998738a45e128e4) [快 CI #46849228754](https://github.com/kunlong-luo/merchivra/actions/runs/46849228754) SUCCESS：Compose #143349291138、Java #143349291363、Next #143349291470；PG18 #143349293254 SKIPPED。 历史配置决策（已被本轮原生 active profile 方案取代）：`application.yml` 采用 Spring Boot 原生 `spring.profiles.default: r1`；无显式 active profile 时本机直接运行默认 r1，工作目录 apps/server，仍必需 Git/Docker 排除的私有 r1.yml。测试显式选 local（8081/3001）；普通基础/容器显式选 default（8080/3000），Dockerfile 和两套 Compose 固定 default，测试资源默认 default，完整 PG18 CI 保留 ci-v222。不是强制 active，不启用真实请求，不提交真实密码。 新 SHA CI 待核；当前唯一下一动作仍为本机 R0 无真实材料启动检查。

## 后续队列（一次只领取一项）

| ID | 状态 | 前置 | 验收标准 |
| --- | --- | --- | --- |
| V289 | VERIFIED | V287 | 快 CI、独立 Chromium、Pages 全部成功，见当前事实 |
| V290 | VERIFIED | V289 VERIFIED | 精确候选 SHA 完整 A3 7/7、登录退出/缓存隔离及非法路由回归通过；仅 RC 工程验收 |
| V291 | BLOCKED | 维护者提供合法真实样本/授权 | E1–E5 单一真实订单/批次/结算及独立复算、G1/DEC 批准；未证不激活 |
| V292 | BLOCKED | 目标环境及负责人 | G2/G3 实际安全、备份恢复及告警签署；#104 独立发布决定 |

### V232 执行顺序及真实验收（BLOCKED：未取得外部原件/签署）

停止以新增只读缺口 UI、本地摘要、自述证明或同类审批作为 V232 的主要成果。按一条合法、脱敏、可独立复算的真实订单/批次/结算闭环先验收，再扩大到完整期间；样本通过不等于期间完整。

| 关卡 | 必须取得的独立材料 | 可复算的通过条件 |
| --- | --- | --- |
| E1 签发与原件 | 授权维护者本地取得 Seller/Ads 原始响应或原始报告；货代、供应商、报关、银行、WMS 的独立官方渠道或可验证签章原件 | 保密保存原字节，独立重算 SHA-256；通过可信渠道绑定签发主体、账户/站点、报告版本与行键；验证授权范围及有效期、撤销与更正链。单方声明/自签公钥不算 |
| E2 费用与付款 | 原币账单行、发票/贷项通知、实际支付或结算明细 | 复用 V91/V94/V102/V165/V182/V229/V230；按来源行、币种、符号与业务归属排除重复扣款；对非 Amazon 费用使用其合法支付证据，不强求 Amazon 结算行 |
| E3 货物与退款 COGS | 实际采购发票、原收货批次、运输/关税账单、原出库领用、真实外仓返仓/QC/处置 | 复用 V106/V112 与原销售批次认领；原币/数量/费用分配守恒，退款冲回不超过可追溯原销售成本；不可售、销毁、未返仓或归属不明分别按已签会计政策处理，未知不置零 |
| E4 资金归属 | 原结算报告、实际银行到账/扣款、银行费用、外汇与调整记录 | 独立复核结算与付款的多对多归属及原币金额；待结算、跨期、预留、冲销、手续费和汇兑差额单独解释，不强行归零，不将银行到账重复当收入 |
| E5 会计与完整期间 | 财务/产品/运营授权负责人正式签署 G1 与 DEC-06/07/08，保留批准版本、生效日期、适用范围和撤销条件 | 对已签规则独立复算收入、退款、费用、COGS、退款成本回转与资金对账；逐项核对整期覆盖、原币和更正链，任一缺口继续 UNKNOWN/hold；只有批准范围内完整证据才允许讨论实现真实利润，生产发布仍须独立 G2/G3 |

**执行约束**：维护者尚未提供合法真实材料；不得在公开 Git 中保存发票、银行流水、客户信息、令牌或签署原件，不得擅自开启 Seller/Ads OAuth。先核对已有适配器/证据模型，仅针对真实样本揭示的可验证缺口追加最小代码和负例（签发方不可信/撤销、原件改动、跨租户、重复行、退款超量、结算差异、会计批准缺失）。无样本时可做合成契约回归，但不能宣称 E1–E5 已完成，不能自动把内部复核升级为外部核证。

**评分闸门**：工程成熟度依据独立新验收证据调整；真实利润10/25仅凭真实财务证据调整。评分不得替代 G1/G2/G3，保持 realizedNetProfit=null、Seller/Ads OAuth OFF、#104 NO-GO。

## 任务生命周期与文档规则

READY → IN_PROGRESS → IMPLEMENTED_PENDING_VERIFICATION → VERIFIED；FAILED/BLOCKED 可续同一 ID。会话结束必须记录当前任务状态、代码 SHA（或可确定的最后任务提交）、测试运行/失败/跳过、未完成项和唯一下一动作。只有全部验收 VERIFIED 才称任务完成。未完成也可以关会话，下一会话恢复同一 ID。不要将提交成功视为任务关闭。
现行事实、现行队列与长期规范分开；历史证据保留领域文档或精确 Git 快照。详细见 [文档控制](../governance/document-control.md)。

2026-12-02 维护者报告 ConfigData 缺失错误（启动目录为仓库根）；本轮按确认切换原生 active r1，取消强制私有导入与初始化任务，隔离 local/R1 秘密输入，新增 ConfigData 回归；保留旧私有文件和显式原生外部 YAML。前序精确 main `f60ec1502bd208435f62a961444a47b87b905a22` [快 CI](https://github.com/kunlong-luo/merchivra/actions/runs/46852616983) 与 [Redis CI](https://github.com/kunlong-luo/merchivra/actions/runs/46852616869) SUCCESS；本次新提交 CI 待核，未执行本机启动，R0 BLOCKED、R1 NOT_RUN、评分78/100、NO-GO 不变。
