# TEST-003 · 当前 CI / 完整 A3 验收策略（TEST-003 / DOC-196）

> **2026-11-25 · 当前维护约定**：日常开发与文档修改直接提交 `main`，不为每个 Vxxx 开发重复创建分支/PR。快速 CI 保证构建与高价值单测；PG18 全链路、Chromium/Next、真实 Docker Compose 是有条件执行的**隔离合成**里程碑验收；两者均**不是**真实 Amazon/银行核证或生产许可。见 [事实基线](../current-status.md)、[发布阻断](release-readiness-v68.md)。

## 实际 GitHub Actions 入口

| 工作流 | 触发/预算 | 通过说明 |
| --- | --- | --- |
| [`ci.yml`](../../.github/workflows/ci.yml) | 每次 `main` push，或手动/可复用工作流调用；普通 push 为快 CI | Java 25 Gradle tests、Node24/pnpm12 **冻结安装**、Orval、类型、Vitest、Next 默认生产构建、Compose 静态安全/文档检查 |
| [`milestone-validation.yml`](../../.github/workflows/milestone-validation.yml) | Actions 手动触发或修改此工作流时在 `main` 触发；按需执行完整 A3 | 精确 SHA，调用 `ci.yml(full_suite=true)` + 独立 Chromium 轨迹 + [真实合成 Compose 链路](../../.github/workflows/mock-full-chain.yml) |
| [`browser-layout-smoke.yml`](../../.github/workflows/browser-layout-smoke.yml) | A3 引用、手动或精确浏览器/导航契约路径变更 | Next App Router 的真实 Chromium 浏览器合成场景；UI-QUALITY-01 增加 next dev 直接同源菜单回归。精确 allowlist 包括 Portal、主导航、App、CoreWorkspace、路由帮助及守卫，不扩大为所有 TSX/CSS 推送 |
| [`mock-full-chain.yml`](../../.github/workflows/mock-full-chain.yml) | A3 引用或手动 | 一次性 PostgreSQL18/HTTP、Session/CSRF、Next 独立 Node、受控 HTTPS Next→备用 Next→Next、持久恢复；同版本切换不证明真实旧镜像回滚；不连接生产 |
| [`github-pages.yml`](../../.github/workflows/github-pages.yml) | `main` 前端变更或手动 | `pnpm build:pages` 虚构只读静态展示，**不是**有鉴权的 ERP 发布 |

## 何时必须增加测试

1. **每次代码/文档提交**：核实快速 CI 的**该 SHA**结果，不能借前一个提交的 green 冒充新提交已验收。
2. **资金/币种/审核/库存/授权等高风险变更**：立即运行聚焦的后端/PG18/HTTP/CSRF 负例，不因集中 A3 策略拖延安全性验证。
3. **跨数据库/进程、版本化快照、Next 容器或部署回退**：按风险触发[完整 A3](https://github.com/kunlong-luo/merchivra/actions/workflows/milestone-validation.yml)；除业务绿灯外必须核对未运行/跳过的任务及 SHA。
4. **真实目标上线/卖家接入**：必须独立取得合法角色/地区/银行及第三方凭证，G1/G2/G3 人工批准、TLS/KMS/备份/PITR、外部告警送达/ACK、撤销、恢复与性能证据；**不存在**“A3 绿色就自动部署”的路径。

## 质量金字塔

1. 领域单元测试：成本有效日期、SKU 映射、金额计算、状态迁移。
2. Adapter 契约测试：Amazon DTO → 标准化 DTO，含不同站点/错误结构。
3. PostgreSQL 集成测试：Flyway、事务、唯一键、分页检查点和幂等。
4. API 安全测试：未授权、角色权限、跨租户负例和导出权限。
5. UI 端到端：管理员接入 Mock、查看订单、库存、预估利润与同步失败。
6. 运维演练：限流、Worker 崩溃、数据库恢复、凭证失效。

## Mock 数据集

- 2 个租户、2 个卖家账户、3 个 Marketplace，不包含真实卖家 ID。
- 同 ASIN 对应不同账号 Seller SKU，两个不同币种的订单。
- FBA 可售/预留/在途快照；过期、未获取与实际 0 三种场景。
- 一条先来退款、后到订单；一条重复财务事件；缺失成本/汇率案例。
- 429、401、500、分页过期、网络中断样例，不包含真实响应 PII。

## 测试记录格式

每个 AC 记录：用例编号、构建 SHA、测试环境、输入 fixture、执行人、结果、证据链接、缺陷编号。通过率不能替代高优先级缺陷清零与安全评审。


参见 [验收标准](../requirements/acceptance.md)、[需求追踪](../requirements/traceability.md)、[E2E 场景集](end-to-end-scenarios.md)。TEST-001 原早期测试计划已归并；历史 M0/M2 尚未实施 E2E 的状态不再是现行约束。

## 本地快速命令

```bash
./apps/server/gradlew -p apps/server --no-daemon test
(cd apps/web && pnpm install --frozen-lockfile && pnpm api:check && pnpm typecheck && pnpm test && pnpm build && pnpm build:pages)
python3 scripts/check_ci_cadence_v108.py
python3 scripts/check_docs_consistency_v109.py
python3 scripts/check_next_runtime_v122.py
```

**核心限制**：真实费用来源、重复扣费真实性、退款 COGS 回转、外部 WMS 物理实收、跨币种会计政策和银行结算均未因上述合成测试自动核验。不得把 `realizedNetProfit=null` 重写为已确认利润。生产 [#104](https://github.com/kunlong-luo/merchivra/issues/104) 一律 NO-GO；历史 [V108 CI 策略](../roadmap/mvp-freeze-release-v108.md) 为保留的阶段性记录，不优先于此页。

## 历史验收索引（非现行策略）

具体测试范围、成功/失败/跳过及精确 SHA 统一在 [当前事实](../current-status.md)、各领域专项证据维护；不在策略正文复制历史流水账。以下精确 Git 快照保留原 CI 策略内全部 V191–V222 叙述、首次失败及执行边界（含原有章节标题），以及原 TEST-001：

- [V239 CI 策略完整历史快照](https://github.com/kunlong-luo/merchivra/blob/2c2265036df33f0afc7269ff392eea8a5a5059e4/docs/testing/ci-policy.md)
- [TEST-001 原文](https://github.com/kunlong-luo/merchivra/blob/2c2265036df33f0afc7269ff392eea8a5a5059e4/docs/testing/test-plan.md)

原版本的验收链接与源日志仍可逐项追溯。V255 最新确认完整 A3 以及 V238–V249 快 CI、V251/V252 快 CI 结果见当前事实；新提交必须独立验收，不继承旧 SHA。

### CFG-04B · Maven Central 暂态下载失败

精确代码 `51a3911f6934cb7cf76bd88f7a179678860779a6`，完整 A3 #47025854736 attempt=1 PG18 job #143978495871 在 compileJava 的官方依赖仓库 HTTP 429 失败，未进入应用启动；快 CI 成功不能代替完整 A3。仅通过 Actions 重跑失败 jobs，原 SHA attempt=2 已 SUCCESS（7/7，PG18 #143985247770），保留每次 attempt 的记录，不新增自动镜像回退、不改依赖版本、不关闭任何测试。已确认该 SHA 最终通过，CFG-04B 关闭。若重复出现暂态故障，按实际日志评估独立、有界、仅下载阶段的重试措施；应用/迁移/断言失败不得当作仓库故障重试。

### CFG-04C · 环境变量契约双层验收

快 CI 运行 scripts/check_env_contract_cfg04c.py：静态比较 `.env.example` 与五份 Compose 插值变量，使用临时合成 .env（剔除继承项目变量）解析实际 Compose JSON，验证三种 Profile、两套 prod overlay、安全固定值、时序参数及无 AUTH Redis 边界；不启动服务、不打印配置。Java ConfigData 单测补充短名实际解析与 dev 固定项挑战。配置变动适用完整 A3，不等同真实验收。

### V251 · 完整 PG18 脚本维护

`.github/workflows/ci.yml` 完整 PG18 job 调用 [scripts/run_pg18_full_ci.sh](../../scripts/run_pg18_full_ci.sh)。长 YAML `run` 标量原命令及顺序保留，增加精确一次性 CI 数据库/主分支/授权 OFF 环境检查、退出清理、快 CI 的 `bash -n` 与关键调用守卫。V250 两个工作流失败且无 job，未获得拒绝注释，不能确定根因；外置是预防性修复。原 V236/V250 JUnit XML 的成功和不跳过条件仍强制。新验收必须核对精确 SHA 和实际日志。

V252：GitHub 表达式必须留在 YAML（`PG18_SERVICE_CONTAINER_ID` env），Bash 静态禁止 `${{`，保留原验收命令。V219 真实 Session HTTP 增成本候选 GET 空状态、401/403/404；V250 非空 PG18 Java 回归仍必须实际执行。

V253：复用 `check_manual_cost_openapi_v228.py` 检查实际 V252 GET/嵌套 DTO，与既有 Orval 生成、Vitest BigInt 守恒及 no-store/scope 回归；真实非空 HTTP 和专属浏览器场景尚待执行，不以编译代替验收。

V254：V250 同一真实 PG18 合成夹具内发起独立 Owner Cookie/CSRF HTTP，JUnit XML 必须含 V254 非空完成标记；既有 Chromium 合成轨迹额外核对 V253 面板和截图。真实 HTTP 与浏览器合成 fixture 不可混为同一外部业务验收；新 A3 待确认。

V255：复用 V250 实际 PG18 回归，要求原认领候选 scope、SHA 与退款子区间重放、价格漂移 hold 完成标记；单元测试覆盖精确尾差、重复/越界/重叠、跨作用域与 fingerprint 不一致。未持久化退款事件人口或外部物理证明。

V256：V119 实际 PG18 同 V250 fixture 验证持久化、原摘要、重复/重叠/越界和不可删除；JUnit marker 禁跳过。跨事务竞争及读时失效另行验收，不把本地 reservation 当已过账。

V257：V250 真实表双 JDBC 测试须观察 pg_blocking_pids，验证回滚、同 item 跨 claim 提交数量拒绝及读时审核/成本漂移；JUnit marker 不可跳过。

V258：V256 PG18 job #139053562401 原日志 source_amount ambiguous；追加 V120 而非修改已提交迁移，V250 真实夹具验证全部原认领/退款 event/item 完整覆盖、全退尾差及审核漂移，JUnit marker 强制。未以快 CI 或候选代替实际过账。

### CFG-03 · Next 默认 TypeScript 配置验收

前端快 CI 冻结依赖、Orval 生命周期/差异、`pnpm typecheck`（默认 Next 与 Pages/测试）、真实 TS program 覆盖/隔离检查、Vitest、Next build 与 Pages 安全构建。typegen/build 后用 Git diff 检查三份 tsconfig 不漂移。原 Next standalone HTTP、Chromium、Compose 全链路及 PG18 仍由适用完整 A3 验收；Pages 发布仍由原独立工作流负责。CFG-03 完整 A3 为配置候选的合成回归，不是实际生产验收。

### CFG-05 · 标准镜像与统一健康契约

快速 CI 验两套 Compose JSON（含 revision、service_healthy、同一镜像脚本、prod bundled Redis 密码挑战）和 V153–155 原30用例：读取实际 Compose 选中的 healthcheck.cjs 源码执行，不减少旧正反例；镜像实际拷贝与启动、真实 Next/PG18 和 HTTPS canary 由完整 A3、Redis 工作流实际验证。原有依赖 429 有界重试及冻结版本不变；不因缓存存在或源标签宣称镜像认证、生产验证。

CFG-05 r1 精确 SHA `d2a6da35584b50d4826cbeccb16e6ae86c2731a7` 的快 CI/Redis/A3 失败原因见现行计划：Temurin JRE 缺 curl（Docker 构建 exit 127），旧 `check_frontend_stack.mjs` 读取已退役路径，V160 镜像测试仍断言标准 Dockerfile 不存在。修复采用明确 Ubuntu noble 基础镜像及最小 curl 安装（[Docker 官方 apt 实践](https://docs.docker.com/build/building/best-practices/)），迁移两个实际失败的守卫，新增 shared OCI revision 断言；未取消任何验收，原 A3 r1 已通过的 PG18/Java 不算新 SHA 的证明。r2 新 SHA 验收必须实际构建两个镜像、检查非 root 与健康状态、原安全回归。
