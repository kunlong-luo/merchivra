# 部署与卸载指南：内置 PostgreSQL 18 或复用 spark-db

> **本地默认 Next.js 16（2026-11-21）**：`deploy/compose.yaml` 与 `deploy/compose.spark-db.yaml` 的 `web` 已切到 React 19 / Next.js 16 独立 Node（本地 `127.0.0.1:3000`）。原有 Vite/Nginx 认证回退服务已删除，隔离切换演练使用两个 Next 实例。切换**仅限本地与隔离测试**，尚未代表真实目标环境 HTTPS、审计、人工 G1/G2/G3 签署或生产放行；#104 NO-GO，Amazon Seller/Ads OAuth/真实写入仍关闭。`compose.production.yaml` 只是配置覆盖层，不能直接公网部署。

## 维护者固定本机方案（2026-12-02）

2026-12-03 维护者最新决定：本机仅使用现有 `merchivra` PostgreSQL 库及同名低权限角色（5432），唯一日常本机 Profile 为 dev（local/r1 已退役），不再要求 `merchivra_us_r1`。统一使用 `DB_PASSWORD`（dev 未设置时为空），不再读取旧 R1_DB_PASSWORD；既有库、角色和数据不删除、不合并、不迁移。真实接入前须先审计现有库及凭证、验证安全备份、确认无合成污染；真实数据进入后不在持久库执行合成/破坏性测试，CI 使用 disposable 库。真实开关保持 OFF、R0 BLOCKED、R1 NOT_RUN。 本指南保留通用 Compose/隔离测试方式；仅现有 spark-redis 6379，不新增容器。详见 [INT-005](../integrations/private-seller-import.md) 第2节。

### 独立账号与权限隔离（维护者确认）

每项目独立数据库及低权限角色；本机仅复用 `merchivra`。管理员核对角色 LOGIN、无 superuser/createdb/createrole/replication/bypassrls、无非必要角色成员关系及其他项目 CONNECT/PUBLIC 权限；不得修改其他项目 ACL。Flyway 仅管理授权库内 schema。旧双库检查作为历史工具保留，不再作为当前单库启动前置。

宿主机可交互执行 `psql -X -h 127.0.0.1 -p 5432 -U merchivra -d merchivra -W -c 'SELECT current_database(), current_user;'` 核对连接；不得将密码写入命令或日志。

2026-12-03 维护者批准 dev/test/prod：dev 为本机默认（8081/3001，现有 merchivra PostgreSQL 5432、Redis6379）；test 隔离合成测试必须显式 TEST_DB_URL（否则127.0.0.1:1/merchivra_test），TEST_REDIS_HOST/PORT 默认不可用端口1；prod 为正式运行候选（8080/3000，私有凭据、Secure Cookie、非 Demo、AV 必需、写入关闭）。内置合成 Compose test、共享 spark-db Compose dev（8080）、生产覆盖 prod。V222 用 test+显式开关及原精确 CI 身份核验。Profile 不新增服务、不代表生产许可；真实授权默认 OFF，R0/R1 为业务验收阶段。

## 一、架构与运行服务数

Merchivra 目前是 **三层服务**，而不是三个必须独立采购的数据库/中间件：

| 层 | 容器/进程 | 用途 | 本地端口 |
| --- | --- | --- | --- |
| 前端 | `web`（React 19 + Next.js 16 Node standalone） | App Router、同源 `/api` 转发 | `127.0.0.1:3000` |
| 后端 | `server`（Java 25 / Spring Boot 4.1.2） | 登录、业务 API、Flyway、模拟工作流 | `127.0.0.1:8080` |
| 数据库 | `postgres` **或**现有 `spark-postgres` | PostgreSQL **18**，库存、订单、审计和证明文件 | 内置不发布端口；spark-db 原有 `127.0.0.1:5432` |

当前仓库**已经实现可选 Redis 8 集成**：经配置可用于共享 Spring Security Session/CSRF 与分布式 SP-API 额度准入，而不是仅仅“未来缓存预留”；默认关闭，单实例本地开发无需 Redis 也能启动。内置 Compose 仅在 `--profile optional-cache` 时启动 Redis。复用 spark-db 的 `spark-redis` 时需显式配置，且现有 `allkeys-lru` 不适合作为生产 Session/限流的可靠存储，必须评审 noeviction 或独立实例；不能误将 Redis 缓存作为 PostgreSQL 的业务事实。详见 [Redis 8 已实现功能与风险](redis-session-spapi-v53.md)。用户原有 InfluxDB/Explorer 不由 Merchivra 启停或删除。

## 二、方式 A：一条命令启动三个独立容器（内置数据库）

适用于没有现成数据库的开发机，要求 Docker Engine + Docker Compose v2：

```bash
git clone https://github.com/kunlong-luo/merchivra.git
cd merchivra
cp .env.example .env
# 修改 .env 的 MERCHIVRA_DB_PASSWORD，设置独立强密码；
# 配置 MERCHIVRA_BOOTSTRAP_USERNAME 与 16 位以上管理员密码。
docker compose --env-file .env -f deploy/compose.yaml config -q
docker compose --env-file .env -f deploy/compose.yaml up -d --build
docker compose --env-file .env -f deploy/compose.yaml ps
```

- 访问 `http://127.0.0.1:3000`，使用首次初始化的账号登录。后端直接健康检查：`http://127.0.0.1:8080/api/v1/ping` 或 `/actuator/health`。
- 后端首次连接空 PostgreSQL **18** 时由 Spring Flyway 自动创建数据库内的表。该方式 `deploy/compose.yaml` 固定数据库名为 `merchivra`，运行时内部主机名 `postgres`。
- 默认仅 `postgres`、`server`、`web` 三个容器。若确实需要调试预留缓存，再使用 `docker compose --env-file .env -f deploy/compose.yaml --profile optional-cache up -d`；这不会自动配置 Spring Boot 使用 Redis。
- 日志与重启：`docker compose --env-file .env -f deploy/compose.yaml logs -f server`，或 `docker compose --env-file .env -f deploy/compose.yaml restart server web`。
- **不要**为了“重装”执行 `down -v`，它会删除内置数据库数据卷。

## 三、方式 B：**推荐给已有 spark-db 的用户**，只启动两个 Merchivra 容器

你的 `spark-db` Compose 已提供：

- PostgreSQL **18 + PostGIS 3.6**：容器名 `spark-postgres`；位于 Docker external network **`spark-iot-net`**；宿主机端口通常仅 `127.0.0.1:5432`。
- 原数据库默认是 `iot_farm`，数据库管理员角色可能为 `root`。**Merchivra 必须使用新建的独立 `merchivra` 数据库与低权限 `merchivra` 角色**。不要让 Flyway 在已有 `iot_farm` 中建表，不要直接使用 PostgreSQL 管理员 `root` 给应用连接。
- 原实例可能有 `pg_cron`、`pg_stat_statements`，但 Merchivra 当前不依赖这些扩展，不要修改现有 `cron.database_name` 或 `shared_preload_libraries`。
- **无需**复制或移动 `spark-db` 的数据卷，且 `deploy/compose.spark-db.yaml` 不会启动任何新的 PostgreSQL、Redis 或 InfluxDB。

### B1. 确认已有 spark-db 实际在线

先在你原有的 `spark-db` 工作目录用它自己的 Compose 命令启动它（需要你已有的外部 `spark-iot-net` 和 `spark-iot-internal-net` 网络）：

```bash
# 在 spark-db 的原目录执行：
docker compose up -d postgres
# 从任意目录验证：
docker network inspect spark-iot-net
docker inspect spark-postgres --format '{{json .NetworkSettings.Networks}}'
docker exec spark-postgres psql -U root -d postgres -Atc 'SHOW server_version;'
```

数据库版本应为 **18.x**，网络输出中必须存在 **spark-iot-net**；若原项目重命名网络、服务容器名，先对应调整 `deploy/compose.spark-db.yaml` 的 `spark_db.name` 和 `DB_HOST`。

**注意：** `spark-postgres` 容器内的 `localhost`、Merchivra `server` 容器内的 `localhost` 和本机 `127.0.0.1` 是不同的网络命名空间。两个容器通过 `spark-iot-net` 通信时，应使用 **`spark-postgres:5432`**，而不是 `127.0.0.1:5432`。

### B2. 只在 spark-postgres 内初始化 Merchivra 专用角色与数据库（一次性）

**请先检查是否已经存在**：此手工步骤只适用于**新集群 / 尚不存在 merchivra 数据库和角色**的情况。若已有任一对象，脚本会拒绝执行；必须先检查其当前权限和使用状态，**不要重新创建、删除、重命名、改 owner 或覆盖密码**，更不要接触 `iot_farm`。

在仓库根目录、管理员已经确认目标 `spark-postgres` 为授权 PostgreSQL 18 集群，并已确认库/角色均不存在的前提下，手动执行：

```bash
# 只查询，不改变任何数据库状态；确认是正确的容器和维护库
docker exec spark-postgres psql -X -U root -d postgres \
  -c "SELECT current_database(), current_user, current_setting('server_version');"
docker exec spark-postgres psql -X -U root -d postgres \
  -c "SELECT rolname,rolcanlogin FROM pg_roles WHERE rolname='merchivra';"
docker exec spark-postgres psql -X -U root -d postgres \
  -c "SELECT datname FROM pg_database WHERE datname='merchivra';"

# 仅管理员手动运行一次；每条语句 autocommit，首个错误立即停止。
# 不要添加 -1/--single-transaction；不要交给 bootRun、CI 或 Compose 启动。
docker exec -i spark-postgres psql -X -v ON_ERROR_STOP=1 \
  -U root -d postgres < apps/server/scripts/provision-merchivra-database.sql
```

[查看纯 SQL 一次性初始化脚本](../../apps/server/scripts/provision-merchivra-database.sql)。其中先在 `postgres` 维护库做超级用户和不存在性检查，再用 `NOLOGIN` 创建非超级用户 `merchivra` 与独立库、撤销数据库级 PUBLIC 默认权限。**没有任何明文密码、`ALTER ROLE ... LOGIN` 或 Flyway 表迁移**。途中失败时可能部分初始化（例如角色已建立、数据库尚未创建），重跑会拒绝；请人工检查 `pg_roles`、`pg_database`，不得自动修复。

**初始化成功后，再由管理员单独完成密码与 LOGIN**：

1. 在 DataGrip / IntelliJ IDEA / pgAdmin 的受保护角色属性界面设置 `merchivra` 专用强 SCRAM 密码；**或者**打开互动 `psql`（`docker exec -it spark-postgres psql -X -U root -d postgres`），先检查 `SHOW password_encryption;` 确认是 `scram-sha-256`，再使用 psql 的 `\password merchivra` 交互命令。`\password` 是 **psql 元命令，不能在 JDBC SQL 编辑器执行**，更不能放入 SQL 脚本或 shell 历史中。
2. 在密码确实已设置之后，再在管理员 SQL 编辑器（或 psql 提示符）**单独执行** `ALTER ROLE merchivra LOGIN;`；未设置密码时绝不先启用 LOGIN。
3. 在宿主机测试专用角色的真实 TCP 密码认证（使用 `-W` 提示输入，不把密码嵌入命令行或 Git）：

```bash
psql "host=127.0.0.1 port=5432 dbname=merchivra user=merchivra" -W \
  -c "SELECT current_database(), current_user, current_setting('server_version');"
```

后端使用该非超级用户执行 Flyway，**只在独立 `merchivra` 数据库里建表**。宿主机直接运行 Spring Boot/IntelliJ 必须设置 `DB_PASSWORD`；Docker Compose `deploy/compose.spark-db.yaml` 使用 `.env` 中 `MERCHIVRA_DB_PASSWORD` 并传入后端。两者是不同的配置入口。自带数据库的 `deploy/compose.yaml` 使用 PostgreSQL 官方容器初始化环境变量，**不运行此脚本**。图形 SQL 工具务必将脚本设为每条语句自动提交、错误即停止、顺序执行，不能将 `CREATE DATABASE` 包装进单一事务。

### B3. 启动复用数据库的 Merchivra 前后端

在 **Merchivra 仓库根目录**：

```bash
cp .env.example .env
# 配置：
# MERCHIVRA_DB_NAME=merchivra
# MERCHIVRA_DB_USER=merchivra
# MERCHIVRA_DB_PASSWORD=<B2 中为 merchivra 角色设置的专用密码>
# MERCHIVRA_BOOTSTRAP_USERNAME=<你的本地管理员账号>
# MERCHIVRA_BOOTSTRAP_PASSWORD=<至少 16 位的管理员密码>
# shared dev 固定 Demo OFF，不提供普通 .env 开启开关

docker compose --env-file .env -f deploy/compose.spark-db.yaml config -q
docker compose --env-file .env -f deploy/compose.spark-db.yaml up -d --build
docker compose --env-file .env -f deploy/compose.spark-db.yaml ps
```

- 只新建 **`merchivra-server-1`、`merchivra-web-1`** 两个容器，数据库继续使用已有 `spark-postgres`。这就是 **三层服务，两个新增容器** 的结构。
- `server` 同时接入项目自己的默认内部网络（供 `web` 的 Nginx 使用）及 `spark-iot-net`（仅供连接共享 PostgreSQL）；`web` 不直接连接共享数据库网络。
- 首次启动时 Spring Boot 对 **`merchivra` 数据库** 自动执行 现有 Flyway 迁移（实际迁移版本以 `apps/server/src/main/resources/db/migration/` 和运行时 `flyway_schema_history` 为准，旧 V59 不是版本上限）。启动完成后访问 `http://127.0.0.1:3000`，登录后查看业务模块。
- 当前 Compose 仍只在 `127.0.0.1` 公开 Web/API 调试端口，不具备公网 TLS 入口。你可以在 `.env` 使用 `MERCHIVRA_WEB_PORT` / `MERCHIVRA_API_PORT` 调整端口，避免占用其他项目的 3000/8080。

排错：

```bash
docker compose --env-file .env -f deploy/compose.spark-db.yaml logs --tail=120 server
docker compose --env-file .env -f deploy/compose.spark-db.yaml logs --tail=120 web
docker exec spark-postgres psql -U root -d merchivra -Atc \
  "SELECT max(installed_rank) FROM flyway_schema_history WHERE success=true;"
```

如果出现连接失败，先确认 `spark-db` 的 PostgreSQL 容器在线、网络 `spark-iot-net` 存在、该容器实际在此网络上、角色密码正确且 `merchivra` 数据库存在；不要用 `down -v`“修复”登录错误。

### B4. 使用独立前后端进程进行开发（共享同一数据库）

需要 Java **25**、Gradle Wrapper **9.2.1**、Node.js **24.11+**、**pnpm 12.23.0**（以及正在运行的 spark-db PostgreSQL 18）：

在终端 A 配置后端环境（变量仅供示例，密码请在本地安全注入）：

```bash
export DB_HOST=127.0.0.1 DB_PORT=5432
export DB_NAME=merchivra DB_USER=merchivra
# 将下方值换成本地真正的 merchivra 角色密码；不要提交到 Git
export DB_PASSWORD='your-dedicated-database-password'
export BOOTSTRAP_USERNAME=your_admin
export BOOTSTRAP_PASSWORD='your-unique-16-plus-character-password'
export DEMO_ENABLED=false
(cd apps/server && ./gradlew bootRun --args='--spring.profiles.active=dev --server.port=8080')
```

终端 B：

```bash
cd apps/web
pnpm install --frozen-lockfile
PORT=3000 MERCHIVRA_API_INTERNAL_URL=http://127.0.0.1:8080 pnpm dev
```

Next.js 开发模式使用 `http://127.0.0.1:3000`，上述显式变量使 `/api` 同源代理指向 `127.0.0.1:8080`。旧 Vite 开发入口已删除；共存本地开发直接使用 `pnpm dev`（3001→8081）。后端在宿主机运行时访问本地 `spark-db` 映射的 `127.0.0.1:5432`；**与容器方式不同**，不使用 `spark-postgres` 主机名。

### B5. 仅用于隔离测试的非 Demo 覆盖层

若要在具备独立 TLS 终端代理的环境禁用演示功能，可使用现有 `deploy/compose.production.yaml`：

```bash
docker compose --env-file .env \
  -f deploy/compose.spark-db.yaml -f deploy/compose.production.yaml \
  up -d --build
```

此覆盖层会关闭 Demo、强制安全 Cookie，但**不会提供 HTTPS/TLS、密钥管理、自动数据库备份、恶意文件扫描或真实 Amazon 授权**。如果浏览器只是访问 `http://127.0.0.1:3000`，不要将 `MERCHIVRA_SESSION_COOKIE_SECURE=true` 用作“可通过 HTTP 正常登录”的方案；正式 HTTPS 必须配置受信任的反向代理。所有真实 Amazon API 默认为关闭。

## 四、停止、升级、备份及卸载

### A 方案（内置 PostgreSQL）

```bash
# 停止（保留所有容器和数据）
docker compose --env-file .env -f deploy/compose.yaml stop

# 升级最新镜像/重新构建（原数据库卷保留）
docker compose --env-file .env -f deploy/compose.yaml up -d --build

# 卸载应用容器及项目网络，默认保留 pgdata18 数据卷
docker compose --env-file .env -f deploy/compose.yaml down --remove-orphans
```

**仅在你已确认无须保留内置 Merchivra 数据并完成备份时**才删除项目卷。不要在有其他项目容器共用的 Docker 上批量删除所有卷。

```bash
# ⚠️ 高风险，仅 A 方案；会永久删除内置 postgres 的 merchivra 数据
docker compose --env-file .env -f deploy/compose.yaml down -v
```

### B 方案（复用 spark-db）

```bash
# 停止 Merchivra，不停止 spark-db PostgreSQL / Redis / InfluxDB
docker compose --env-file .env -f deploy/compose.spark-db.yaml stop

# 卸载这两个 Merchivra 容器及自己的默认网络；数据库完全保留
docker compose --env-file .env -f deploy/compose.spark-db.yaml down --remove-orphans
```

不要通过 `spark-db` 的 Compose 执行 `down -v`，也不要删除 `spark-iot-net`、`postgres-data`、`redis-data`、`iot_farm` 等共享对象。

如果明确希望在 B 方案下 **单独永久销毁 Merchivra 数据**，先停掉所有 Merchivra 后端和 Worker、确认备份能恢复，再在 `spark-postgres` 容器中**人工逐条核对名称**：

```bash
# 先保存独立 merchivra 数据库的逻辑备份到当前宿主机工作目录
docker exec spark-postgres pg_dump -U root -d merchivra -Fc > merchivra-before-removal.dump
# 强烈建议将备份放到受保护的外部介质并演练恢复
docker exec -it spark-postgres psql -U root -d postgres
```

以下语句只在你确实决定删除独立 `merchivra` 数据库时于 psql 中**人工执行**；**不要**加入自动卸载脚本：

```sql
-- ⚠️ 永久删除全部 Merchivra 用户、订单、审计和私有凭据附件
DROP DATABASE merchivra WITH (FORCE);
-- 仅在确认该角色不用于任何其他数据库时才考虑：
DROP ROLE merchivra;
```

此操作不删除 `spark-db` 的数据库容器、`iot_farm`、其他数据库、PostGIS/pg_cron/Redis/InfluxDB 或其数据卷。

### 备份与恢复（两种方式均适用）

- 内置数据库：`docker compose --env-file .env -f deploy/compose.yaml exec -T postgres pg_dump -U merchivra -d merchivra -Fc > merchivra.backup`
- 复用 spark-db：`docker exec spark-postgres pg_dump -U root -d merchivra -Fc > merchivra.backup`
- 只在**干净且已确认为目标的独立 `merchivra` 数据库**中恢复，按需使用 `pg_restore --no-owner --no-privileges`，谨慎处理目标库已有对象，先在测试环境演练。
- V52 真实文件附件存储于 PostgreSQL BYTEA；逻辑备份会包含它们，因此应为备份设置访问控制、加密、保留周期和可恢复性检查。

## 五、验证与前端功能状态

```bash
curl -f http://127.0.0.1:8080/api/v1/ping
curl -f http://127.0.0.1:8080/actuator/health
# 业务操作需要先在 http://127.0.0.1:3000 登录
(cd apps/server && ./gradlew test)
cd apps/web && pnpm install --frozen-lockfile && pnpm run typecheck && pnpm run test && pnpm run build
```

React 19 前端**已经实现并构建成功**，有实际登录/会话、核心数据、卖家授权代码入口、运营自动化、团队权限、采购与仓储（含 V49–V52 库位、盘点、退货与凭据）、财务来源与对账页面、Mock 演示，以及宽度响应式验证。它不是空白脚手架，也不是 Vue；但目前仍是 pre-alpha，尚未完成真实 Amazon 授权后的全业务联调、外部承运商回执核验或面向公网的安全认证，因此不能承诺“前端和整套 ERP 已达到生产可用”。

最新代码技术基线：[V191 精确 main SHA 完整 A3 7/7 成功](https://github.com/kunlong-luo/merchivra/actions/runs/44882890834)（Java25/PG18、Next/Chromium、pnpm 冻结构建、Compose）。只验证隔离合成环境，不表示已连接当前用户的 spark-db、认证真实 Amazon/银行收费或获得生产批准；早期运行记录仅供追溯。

## 可选 Redis 8 接入（V54）

现在不必新增 Docker 容器即可复用 `spark-redis`：将私有 `.env` 中 `MERCHIVRA_REDIS_PASSWORD` 设置为现有密码，`MERCHIVRA_REDIS_HEALTH_ENABLED=true` 可用于 R0 连通性检查；默认 shared dev 固定 Redis Session/限流 OFF，普通 `.env` 的 `MERCHIVRA_REDIS_SESSIONS_ENABLED` / `MERCHIVRA_SPAPI_RATE_LIMIT_ENABLED` 不传入该模式，不再提供启用教程。隔离合成测试可用 bundled test 的 opt-in，真实使用须另获批准并满足独立认证、隔离、noeviction，禁止改变共享 Redis 全局策略。Redis 连接故障不得自动退回可信本机会话。完整说明和 Redis 8 实际容器验收见 [V54 Redis 指南](redis-session-spapi-v53.md)。

### CFG-05 · 镜像与健康边界（2026-12-03）

标准 Dockerfile 位于 apps/server 和 apps/web，原 Dockerfile.next 不再存在。两套基础 Compose 及 canary 使用同一 Next 健康脚本，初始 web 启动等待 server healthy。Java 的本机 Actuator 200 与 Next 的同源身份/私有 Actuator UP 独立检查，宿主端口仍只发布 loopback，不新增 Actuator 代理。健康状态不是自动重启策略。BuildKit 缓存仅影响构建；revision 是来源声明，需独立核验镜像 ID。bundled Redis 无 AUTH 仅 disposable test，prod 若启用 Redis 且缺密码会拒绝启动；共享 spark-redis 保留现有认证/策略，不自动开启实际业务、Session/配额或改变其他项目数据。生产 Redis 的真实认证/隔离/noeviction/ACL/TLS 仍需独立批准，不把生产 overlay 当正式部署授权。
