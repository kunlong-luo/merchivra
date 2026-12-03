# Merchivra 开发指南（CURRENT · 2026-11-22 / V195）

> **2026-11-21 的当前规范**：Java 25 / Spring Boot 4.1.2 / Gradle Wrapper / PostgreSQL 18；React 19 + **Next.js 16.4.5 App Router**；Node 24 + **pnpm 12.23.0（只用这一种前端包管理器）**。默认本地 `web` 为 Next Node，不是 Vite SPA。项目处于 pre-alpha、生产 [#104](https://github.com/kunlong-luo/merchivra/issues/104) NO-GO，Seller/Ads OAuth 和真实写入禁止启用。完整状态见 [当前事实基线](current-status.md)。

## 维护者长期本机环境（最新用户回执）

个人自用、US 单店、FBA+FBM、100 SKU/日100单以内为设计参考，不是硬上限或实测 SLO。2026-12-03 维护者最新决定：本机仅使用现有 `merchivra` PostgreSQL 库及同名低权限角色（5432），唯一日常本机 Profile 为 dev（local/r1 已退役），不再要求 `merchivra_us_r1`。统一使用 `DB_PASSWORD`（dev 未设置时为空），不再读取旧 R1_DB_PASSWORD；既有库、角色和数据不删除、不合并、不迁移。真实接入前须先审计现有库及凭证、验证安全备份、确认无合成污染；真实数据进入后不在持久库执行合成/破坏性测试，CI 使用 disposable 库。真实开关保持 OFF、R0 BLOCKED、R1 NOT_RUN。

| 项目 | 维护者报告的实际环境 / 约定 |
| --- | --- |
| 本机 | Pop!_OS 24.04 LTS（noble，x86_64）；Intel Core i5-13500H，16逻辑CPU；内存31GiB（快照可用13GiB），swap31GiB；根分区98G，已用73G、可用21G（79%） |
| 工具 | IDEA；Temurin Java25.0.4 / SDKMAN 25.0.4-tem；Node24.20.0；pnpm12.23.0；Git2.56.1；Docker29.10.1 / Compose5.8.1 |
| 版本约束 | 实际 pnpm12.23.0 与本轮仓库 pin12.23.0 对齐；保持唯一锁文件及冻结安装，CI/Docker 随 packageManager 固定版本 |
| 共享服务 | spark-iot web3000/core8080、spark-postgres 5432（PG18/PostGIS3.6 镜像）、spark-redis 6379（Redis8.10.1-alpine），快照均 healthy；不启停其他项目或改其网络/数据卷/策略 |
| PostgreSQL | spark-postgres 5432 / `merchivra` 库及同名低权限角色；两个原生模式均使用现有库和密码；真实接入前审计/备份 |
| Redis | 维护者纠正：仅现有 spark-redis 6379，不新增实例；默认 DB0（先核对索引未占用，可用 REDIS_DATABASE 覆盖）；共用密码仅限无真实材料/出站 R0；真实隔离、凭据、限流和受控审批仍待核 |
| 原生端口 | 唯一原生 dev，后端8081/前端3001；启动前确认实际数据库，不运行两套同端口服务 |
| 本地 Git | 用户快照 main、afe0ca692c4594c0bd826d38ec1852797d6d1d00，`apps/web/next-env.d.ts` 修改、`.serena/` 未跟踪；不可擅自 restore/reset/clean 或提交工具私有状态，先审查 diff，再快进；非当前远端 SHA |
| 资源边界 | 根分区仅21G可用，不重复拉取大型镜像、创建全套服务或运行无关全量测试；按需检查 `df -h /`、`docker system df`，禁止未审查 prune/删卷；CPU/内存快照不代表性能压测结果 |

以上是维护者提供的点时快照；不复制无关项目列表、容器/网络全量清单、卷标识、机器专属路径或秘密到公开仓库。CI/破坏性测试仍仅独立 disposable PG18/Redis，不得使用上述持久库。私有文件目录700/文件600，R1 凭证不得出现在测试配置。切换及 R0/R1 操作仅看 [INT-005](integrations/private-seller-import.md)；无需每阶段新建数据库或重复已通过预检。

## 1. 安装和版本约束

- JDK **25**，Spring Boot **4.1.2**，使用 `apps/server/gradlew`（固定 Gradle 9.2.1，Wrapper distribution SHA 校验；不要新建 Maven/pom）。IDEA 的 Gradle JVM 选 JDK25，使用 Wrapper 而不是本机 Gradle 安装。依赖仓库统一由 settings.gradle 声明，FAIL_ON_PROJECT_REPOS；默认 Maven Central，插件仓库独立。仅确需地区镜像时执行 `./apps/server/gradlew -p apps/server -PuseAliyunMirror=true test`，或在本机 `~/.gradle/gradle.properties` 设置 `useAliyunMirror=true`（影响使用该属性的构建，勿提交）；显式选择后 Aliyun 优先、Central 仍列于后。没有自动网络失败切换。CI/Docker 保持默认 Central。镜像离线配置验收不等于镜像网络或内容完整性验证。Build cache 已开启；不默认启用尚未验收的 configuration cache。详见[现行计划](roadmap/current-plan.md)。
- Node **24.x**（`apps/web/.nvmrc`），通过 Corepack 提供 `package.json` 固定的 pnpm **12.23.0**。
- PostgreSQL **18**；使用 [内置 Compose](deployment/local-spark-db.md) 或经专有角色隔离的 spark-db；Redis 8 是可选项。
- Web 依赖只从 `apps/web/pnpm-lock.yaml` 进行冻结安装。Next 16 是 App Router，Vite 仅为公开 Pages 静态构建（非认证 ERP）；前端请求通过 Next `/api` rewrite 访问 Spring Boot。

## 2. 最简单的三容器本地环境

```bash
cp .env.example .env
# 本机编辑 .env，填数据库专用强密码和首次管理员账号/至少 16 位密码
docker compose --env-file .env -f deploy/compose.yaml config -q
docker compose --env-file .env -f deploy/compose.yaml up -d --build
docker compose --env-file .env -f deploy/compose.yaml ps
```

默认只启动 `postgres`、`server`、`web`。访问 `http://127.0.0.1:3000`（Next），后端 `http://127.0.0.1:8080/api/v1/ping`。真实 OAuth/SP-API 不启用；演示配置只可用于合成场景。退出可执行 `docker compose --env-file .env -f deploy/compose.yaml down`，**不要加 `-v`**。若需要复用独立 spark-db，必须遵循[专用角色和数据库初始化](deployment/local-spark-db.md)，基础 Compose 文件不可合并使用。

### 后端环境变量命名

宿主机 Spring Boot / IDEA 推荐按领域使用短名，避免重复项目名。Spring 原生属性和 Java 内部 `merchivra.*` 保持不变，默认值、单位和功能开关语义不变。

| 领域 | 本机推荐变量 |
| --- | --- |
| HTTP | `SERVER_ADDRESS`、`SERVER_PORT`、`SESSION_COOKIE_SECURE` |
| PostgreSQL | `DB_URL`（或 `DB_HOST/DB_PORT/DB_NAME`）、`DB_USER`、`DB_PASSWORD` |
| Redis | `REDIS_HOST`、`REDIS_PORT`、`REDIS_DATABASE`、`REDIS_PASSWORD`、`REDIS_HEALTH_ENABLED`、`REDIS_SESSIONS_ENABLED` |
| 首次启动 | `BOOTSTRAP_USERNAME`、`BOOTSTRAP_PASSWORD`、`BOOTSTRAP_TENANT_NAME`、`DEMO_ENABLED` |
| 原件扫描 | `EVIDENCE_AV_REQUIRED`、`EVIDENCE_AV_HOST`、`EVIDENCE_AV_PORT` |
| Amazon | `SPAPI_*`、`LWA_*` |
| 自动化与核证 | `OPS_*`、`ORDERS_SYNC_*`、`CATALOG_SYNC_*`、`FINANCES_SYNC_*`、`PROFIT_REPORT_*`、`EXTERNAL_ISSUER_*`、`TEAM_ENABLED`、`CONTRACT_EXPORT_ENABLED` |

后端 `application.yml` 与 `application-dev.yml` 只使用短名，不再有旧环境变量占位符；原有 IDEA/宿主机环境变量应改成上表短名，删除旧项（Spring relaxed binding 可能仍识别部分旧名，不依赖该行为）。现有 `.env.example` 是 Docker Compose 输入模板，保持已有输入名；Compose 在 server 环境中显式映射为短名，生产门禁校验实际容器环境。Next 的 `MERCHIVRA_API_INTERNAL_URL` 和隔离测试脚本自身环境变量不在本次范围。扫描 HOST 继续使用 `EVIDENCE_AV_HOST`；生产强制扫描，空主机拒绝启动，非 Demo 未启用扫描仍拒绝原件传输。所有真实 Amazon 开关保持关闭，公共配置不再保留公开测试密码或默认管理员，未知 Profile 默认连接不可用端口1；仅通过 dev/test/prod 明确配置启动，dev 的 DB_PASSWORD/REDIS_PASSWORD 默认空，不继承公开测试值；已有密码的服务仍必须提供正确私有密码；Compose 显式注入密码；仅 test 保留合成管理员默认值，Amazon 密钥仍无默认值。宿主机默认只监听 loopback；Compose 容器内部显式监听全部接口，但宿主机发布端口保持 loopback。不得将公开测试密码用于非一次性环境。

## 3. 分别启动开发进程

首先为 PostgreSQL 18 中的 `merchivra` 数据库创建独立账号（参照 [部署指南](deployment/local-spark-db.md)）；宿主机上启动 Spring：

```bash
export DB_HOST=127.0.0.1 DB_PORT=5432
export DB_NAME=merchivra DB_USER=merchivra
# 使用本地安全方式注入 DB_PASSWORD；不得提交真实凭据
export BOOTSTRAP_USERNAME=your_admin
# 使用本地安全方式注入至少 16 位的 BOOTSTRAP_PASSWORD
export DEMO_ENABLED=false
./apps/server/gradlew -p apps/server --no-daemon bootRun --args='--spring.profiles.active=dev --server.port=8080'
```

另一个终端：

```bash
cd apps/web
nvm use
corepack enable
pnpm install --frozen-lockfile
PORT=3000 MERCHIVRA_API_INTERNAL_URL=http://127.0.0.1:8080 pnpm dev
```

**Next.js 在 127.0.0.1:3000**，本地后端在 **127.0.0.1:8080**；本段显式指定 8080 后端，`next.config.ts` 将 `/api/**` 同源代理至后端。8080 不可用时前端不会凭空提供真实业务数据。普通本机 dev 直接使用 `pnpm dev`（3001→8081）；旧 Vite 认证入口已删除。

### 与 spark-iot-farm 共存：项目内 dev profile（推荐 Pop!_OS）

2026-12-03 维护者批准 dev/test/prod：dev 为本机默认（8081/3001，现有 merchivra PostgreSQL 5432、Redis6379）；test 隔离合成测试必须显式 TEST_DB_URL（否则127.0.0.1:1/merchivra_test），TEST_REDIS_HOST/PORT 默认不可用端口1；prod 为正式运行候选（8080/3000，私有凭据、Secure Cookie、非 Demo、AV 必需、写入关闭）。内置合成 Compose test、共享 spark-db Compose dev（8080）、生产覆盖 prod。V222 用 test+显式开关及原精确 CI 身份核验。Profile 不新增服务、不代表生产许可；真实授权默认 OFF，R0/R1 为业务验收阶段。 统一 DB_PASSWORD/REDIS_PASSWORD；旧 LOCAL_ 变量已退役。共享 Compose dev 保留安全关闭值，不将普通环境变量视作真实授权。

2026-12-03 维护者确认：dev 的 DB_PASSWORD、REDIS_PASSWORD、BOOTSTRAP_USERNAME/PASSWORD 默认空，REDIS_DATABASE 默认0；取消 LOCAL_ 兼容变量，不修改服务认证或提交真实密码。已有密码仍须显式注入。test 保留隔离地址及合成默认值，prod 保留无默认密码及安全门禁。

本机凭据：IDEA Run → Edit Configurations → Environment variables，填现有库的 `DB_PASSWORD` 和 `REDIS_PASSWORD`（dev 未设置时为空；有认证的现有服务仍须提供正确私有密码）。Redis 默认 DB0，可用 REDIS_DATABASE 覆盖，先核对索引归属。空库首次登录才设置 `BOOTSTRAP_USERNAME` / `BOOTSTRAP_PASSWORD`，密码至少16位，登录后清除两项；已有 OWNER 不重置。若使用私有 YAML，显式设置 `SPRING_CONFIG_ADDITIONAL_LOCATION=file:/绝对路径/apps/server/config/private/dev.yml`，文件600/目录700，Git/Docker 排除。旧 local/r1 私有文件不自动加载、不删除；核对连接目标后人工迁移必要秘密，删除旧 Active profiles=local/r1 和旧外部配置路径。真实密码不得进入 Git、聊天或命令行参数。

仅保留共享 Gradle 运行配置 `Merchivra Dev (spark-db)`；也可直接运行 Spring Boot 启动类，Active profiles 留空或填 dev。终端 `./apps/server/gradlew -p apps/server --no-daemon bootRun`。旧 local/r1 启动配置已退役。R0 尚未验收，不开启真实验证。详见 [INT-005](integrations/private-seller-import.md)。

生产 Profile 的有效配置在普通 Spring Bean 初始化前检查：`DB_PASSWORD` 或外部 YAML 中的 `spring.datasource.password` 必须非空白，显式 Hikari 密码覆盖同样检查；Redis Session、SP-API 限流或 Redis health 启用时，`REDIS_PASSWORD` 或其原生 Spring 属性必须非空白，采用 standalone host/port/password（不使用 Redis URL 覆盖）。不混用 prod/dev/test。Redis 不启用时仍按原 prod 显式输入约定配置，可明确提供空值；启用时不能使用合成 Compose 自带的无认证 Redis 作为真实生产环境。错误只报属性名。此校验不证明密码正确、TLS、数据库角色或 Redis 隔离；R0/R1 和 #104 门禁不变。ClamAV 现有 `merchivra.evidence.av-*` 由类型安全属性绑定，required=true 时必须配置非空 host 与合法端口，实际内部地址限制和扫描失败拒绝不变。

CFG-04C：`.env.example` 仅为 Docker Compose 插值模板；IDEA 不直接读取它。五份 Compose 输入均有模板声明或可选注释；已有 `.env` 的 `MERCHIVRA_*` 不必改名，容器环境使用短名。bundled test 固定 Demo ON、AV bypass 仅限合成；shared dev 固定 Demo/team/session/quota/授权/调度 OFF、MOCK、tenant-name Merchivra，移除被 Profile 覆盖的18项环境映射，不支持通过普通 `.env` 开启；prod overlay 固定非 Demo、Secure Cookie、AV required、写入关闭，候选授权/调度默认 OFF。OPS_SCAN_INTERVAL_MS、OPS_LOW_STOCK_THRESHOLD、CATALOG_SYNC_SCHEDULER_MS、FINANCES_SYNC_SCHEDULER_MS 映射至现有 Spring 属性，不会启用任务。`MERCHIVRA_REDIS_HEALTH_ENABLED` 在 Compose 默认 false，原生 dev 默认 true。`MERCHIVRA_REDIS_PASSWORD` 仅供 shared spark-db 基础模式；bundled 无 AUTH Redis 仅合成使用，prod 若依赖 Redis 必须独立提供认证部署。不要将真实 Seller secrets 写入普通 R0 `.env`，one-shot import 不提供 Compose 开关，按 INT-005 注入短名且审批。`MERCHIVRA_BUILD_REVISION` 用于 bundled/shared/canary OCI revision 构建；`MERCHIVRA_NEXT_PORT` 仅附加合成 canary；`MERCHIVRA_WEB_PORT/API_PORT` 仅 shared 基础模式。使用 `python3 scripts/check_env_contract_cfg04c.py` 检查静态模板及实际 Compose config JSON（需 Docker Compose，不启动容器、不读真实 .env），Java ConfigData 单测验证最终 Profile 语义。

dev/prod 可通过完整 `DB_URL` 或原有 `DB_HOST/DB_PORT/DB_NAME` 配置 JDBC；完整 URL 优先，用户名仍为 `DB_USER`，密码仍为 `DB_PASSWORD`（test 公开测试值仅限 disposable 库；dev 默认空，仅在服务允许空密码时可连接；已有认证必须注入正确私有密码）。Compose 与 CI 的默认 8080/3000 不变。不要将连接凭据写入共享 YAML 或 Git。

如已有其他应用占用 8080/3000，可在项目内的 `apps/server/config/private/dev.yml` 设置以下本地覆盖（真实密码自行填入；仅文件所有者可读写）：

```yaml
spring:
  datasource:
    url: jdbc:postgresql://127.0.0.1:5432/merchivra
    username: merchivra
    password: YOUR_LOCAL_DATABASE_PASSWORD
server:
  address: 127.0.0.1
  port: 8081
merchivra:
  bootstrap:
    username: admin
    password: YOUR_LOCAL_ADMIN_PASSWORD
  demo:
    enabled: false
```

仓库内置 `application-dev.yml` 默认连接 127.0.0.1:5432/merchivra 和 127.0.0.1:6379，后端只监听 127.0.0.1:8081，可通过显式 SPRING_CONFIG_ADDITIONAL_LOCATION 读取上述用户私有 YAML（设置 `chmod 700 apps/server/config/private; chmod 600 apps/server/config/private/dev.yml`）。IDEA 导入 Gradle 项目后直接选择共享运行配置 `Merchivra Dev (spark-db)`；或者在已有 Spring Boot 运行配置将 Active profiles 设为 `dev`，或执行 `./apps/server/gradlew -p apps/server --no-daemon bootRun --args='--spring.profiles.active=dev'`。删去冲突的旧启动参数（尤其是已有短密码的 BOOTSTRAP_PASSWORD 或旧私有 YAML）；dev 默认不创建测试管理员；仅 test disposable 测试配置保留公开默认值。仅空 local_credential 表会初始化，已有账号不会被重置。非一次性环境必须显式覆盖这些公开测试值。公共配置不再提供公开测试凭据；test 合成默认值不得用于非一次性环境，已有认证服务使用私有 YAML 或环境变量；默认 Session/限流关闭；不得清空/改动共享实例。保持 Seller/Ads OAuth、同步、真实写入关闭，非 Demo 未核证文件仍不能传输。

前端直接使用统一 Next 开发命令（本地 3001，自动代理 8081）：

```bash
cd apps/web
pnpm install --frozen-lockfile
pnpm dev
curl -i http://127.0.0.1:8081/api/v1/ping
curl -i http://127.0.0.1:3001/api/v1/auth/me
```

预期 ping 200、匿名 auth/me 401。上述端口为宿主机开发示例，不修改 Compose 容器内端口或生产监听方式。

### 本地启动时显示“服务暂时未就绪”

前端 `pnpm dev` **只启动 Next.js**，不会启动数据库或后端。首页先在同源代理 `GET /api/v1/auth/me` 检查 Session：**401 表示未登录（正常展示登录页）**；500/502/503/504、代理连接中断和后端异常表示无法完成检查，**不能当作密码错误，也不能绕过身份验证**。

V195 将原来的“无法验证身份 / 会话检测失败 (HTTP 500)”改为不含原始异常的友好连接状态，启动瞬时 5xx 会有限次自动重试，随后显示“重新连接”和折叠的诊断说明；真实已验证的业务数据仍需 Session 才能访问。若持续异常，按顺序检查：

```bash
# PostgreSQL 18 和 Spring Boot 均应处于运行状态
curl -i http://127.0.0.1:8081/api/v1/ping
# 再检查 Next 的同源代理（未登录时 401 是预期结果）
curl -i http://127.0.0.1:3001/api/v1/auth/me
```

- 8081（原生）或 8080（隔离/Compose）不能连接：检查 Spring 进程、数据库连接、环境变量及其启动日志（如 Flyway 迁移失败）。
- 后端正常而相应前端端口的 `/api/v1/auth/me` 失败：检查 `apps/web/next.config.ts` 的 `MERCHIVRA_API_INTERNAL_URL` 是否指向可访问的后端。修改该变量后重新启动 Next。
- 直接访问后端的 `/api/v1/auth/me` 返回 500：后端已接到请求但会话处理异常，应查看 Spring Boot 日志，不能仅通过刷新前端修复。
- 即使错误页现在更友好，也不代表数据源、权限、银行或外部 Amazon 已准备好；不要在本地为绕过这个提示关闭身份校验。


## 4. 常用命令

| 任务 | 命令 |
| --- | --- |
| Spring 单元测试 | `./apps/server/gradlew -p apps/server --no-daemon test` |
| 前端冻结安装 | `cd apps/web && pnpm install --frozen-lockfile` |
| Next 默认开发/构建/运行 | `pnpm dev`（3001→8081） / `pnpm build` / `pnpm start`（loopback 3000） |
| 隔离开发 | `PORT=3000 MERCHIVRA_API_INTERNAL_URL=http://127.0.0.1:8080 pnpm dev` |
| 类型/单元测试 | `pnpm typecheck`（Next typegen + 默认 Next tsc + Pages/测试 tsc） / `pnpm test` |
| API 生成合同与漂移核对 | `pnpm api:check` |
| 公开虚构 Pages 构建（非 ERP） | `pnpm build:pages` |
| 文档与开发节奏检查 | `python3 scripts/check_docs_consistency_v109.py`、`python3 scripts/check_ci_cadence_v108.py` |
| Next/Docker 静态安全检查 | `python3 scripts/check_next_runtime_v122.py` |
| 完整 PG18/Chromium/Compose A3 | [GitHub Actions · MVP milestone full validation](https://github.com/kunlong-luo/merchivra/actions/workflows/milestone-validation.yml)（针对精确 `main` SHA） |

Orval 六模块统一由 `apps/web/orval.config.ts` 配置。`pnpm api:generate` 全量生成；按模块用 `pnpm api:generate:finance/fba/ads/ops/purchasing/manual-cost`（分别执行对应命令）。`pnpm api:ensure` 仅重建失效的采购/手工费用忽略产物，按合同、配置、mutator、manifest、锁文件、生成脚本及完整产物哈希校验，缺失/修改模型即重建；开发、测试、类型检查和构建自动调用。四组已签入产物仍由 Git 漂移门禁检查。`api:check` 使用已审查 OpenAPI 契约和 Orval，不能将旧 G2 草案直接当生产 SDK。接口变更按 [API 合同](api/README.md) 完成 Springdoc 真实导出、规范化、Orval 生成、源码审计及漂移回归；业务服务必须保留租户/Marketplace、Owner、CSRF、金额原币与版本约束。

## 5. 测试与环境边界

- **日常**：直接提交 `main`，每次推送快速 CI（Java、pnpm、Next 构建、Orval、测试及 Compose 静态安全门禁）。不因免 PR 而不测试。
- **有资金/库存/权限/迁移风险**：同批次覆盖独立 Owner、错误租户、重复归属、无证据和原币精度负例；跨进程/PG18 或回退变更按需跑完整 A3，引用精确 SHA。
- **完全禁止**：真实 Seller/Ads 授权、写入、真实银行/买家凭据进入源码/CI/Pages；把 `UNKNOWN` 当 0、将合成费用写成已核验净利润、声称 WMS 签名等于物理实收。
- **故障排查**：确认原生 3001→8081 或隔离/Compose 3000→8080 是对应 Next/Spring 进程；如果仍有本机旧 Vite 5173 进程或旧 `vite-web` 容器，确认归属后手动停止/删除；不要操作共享数据库容器或卷。任何数据初始化/回滚操作先看 [部署卸载安全说明](deployment/local-spark-db.md)。

工程规范见 [AGENTS](../AGENTS.md) · [ENG-001](governance/engineering-standards.md) · [文档控制](governance/document-control.md)。产品/财务现行任务见 [P0 计划](roadmap/current-plan.md)，技术架构见 [ARCH-001](architecture/overview.md)，合成浏览器/PG18/恢复覆盖见 [CI 策略](testing/ci-policy.md)。历史 V6–V145 同步、采购、OpenAPI 试验说明继续保存在各自版本文档，但**不再是当前开发入口**。


### 私有 Seller 应用真实只读联调（V291）

维护者使用自有私有应用时，唯一操作入口为 [INT-005](integrations/private-seller-import.md)。US 已确认；只复用现有 merchivra 库；审计既存数据、验证备份、低权限角色和安全凭据，继续现有 Redis 无出站启动检查、核对角色批准；在获独立受控只读审批前保持全部真实开关 OFF。不要把旧 Compose `MERCHIVRA_` 输入变量直接用于宿主 Spring；INT-005 使用短名，一次性 Refresh Token 导入与常驻服务严格分离。公有 OAuth 回调保持关闭，Ads 独立授权，不做远程写入。

### CFG-03 · 前端 TypeScript 配置

`apps/web/tsconfig.base.json` 统一公共 strict、noEmit、ES2022、Bundler、JSX；`tsconfig.json` 为 Next 默认项目，含 app、生产 src、next.config.ts、next-env.d.ts、.next/types 与 .next/dev/types。`tsconfig.pages.json` 覆盖原有全部 src（包括 Vitest）和 Vite config，显式引入 vite/client；不再有 tsconfig.next.json 或全局 src/env.d.ts。IDEA 使用默认 Next 项目，运行 `pnpm typecheck` 检查两套项目，`pnpm test` 与 `pnpm build`、`pnpm build:pages` 保持原入口。`next-env.d.ts` 与 .next、tsbuildinfo 自动生成，不提交、不手改。CI 运行 `node scripts/check-tsconfig-coverage.mjs`（apps/web 内，先生成类型与 Orval），核实 TS 实际文件图及旧源码覆盖；检查 Next typegen/build 不改写配置。官方参考：[Next TypeScript](https://nextjs.org/docs/app/api-reference/config/typescript)、[TSConfig extends](https://www.typescriptlang.org/tsconfig/extends.html)。正式 ERP 仍只有 Next，Pages 只含虚构展示。前端未改变本机 3001→8081、容器 3000→8080 与私有代理。

### CFG-05 · Docker 与健康检查

前后端入口统一为 `apps/server/Dockerfile`、`apps/web/Dockerfile`（旧 Dockerfile.next 已退役）；构建使用 Docker BuildKit Gradle/pnpm 下载缓存与原冻结版本，非 root runtime 不变。Compose 的 web/next-web 等待 server healthy；Java JRE 使用 Ubuntu noble 变体，显式安装最小 curl（apt lists 清除后切换非 root），本机 Actuator 200 探针不走代理；Next 统一镜像内 `healthcheck.cjs` 检查 Spring 同源身份与私有 DB-aware Actuator UP。服务 unhealthy 不自动重启或证明生产可用。已有本机 IDEA 及 5432/6379、8081/3001 不变。共享 Redis 不增容器、不修改认证/淘汰策略；bundled 无 AUTH Redis 只用于隔离合成，prod 依赖 Redis 时必须独立验收真实认证与隔离。两套 Compose 基础文件不可混用。`MERCHIVRA_BUILD_REVISION` 也映射 shared 构建，仅源码标签，不替代签名/实际镜像 ID。详见[部署指南](deployment/local-spark-db.md)。

### LOG-01 · 后端日志

统一在 `apps/server/src/main/resources/application.yml` 使用 Spring Boot 默认 SLF4J + Logback（无需新增依赖或 XML）。默认 dev/test/prod 都输出 INFO 控制台日志，时间 Asia/Shanghai，包含线程、logger、级别、异常栈。console 使用 Spring Boot %clr，默认 dev ANSI ALWAYS（IDEA 无须启动参数），test/prod NEVER，文件纯文本；shared dev 容器若采集纯文本，可由标准 SPRING_OUTPUT_ANSI_ENABLED=NEVER 覆盖。仅本机明确需要文件时设置标准环境变量 `LOGGING_FILE_NAME=logs/merchivra-server.log`（路径相对启动工作目录，私有且可写）；按天/10MB 滚动压缩，最多保留7天、归档总量100MB。默认不写文件，Docker 继续用 stdout；文件不是业务审计。禁止全局 DEBUG/TRACE、请求体/授权头/SQL 参数及 HTTP wire 日志；级别约束不能自动脱敏业务消息或异常。诊断仅限合成数据，真实运行不打开敏感日志。日志时间不改变数据库/财务时区。官方：[Spring Boot Logging](https://docs.spring.io/spring-boot/4.1/reference/features/logging.html)。
