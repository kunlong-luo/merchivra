# INT-005 · 私有 Seller 自授权导入与真实只读联调（V19 / V291）

**CURRENT · 2026-12-02。维护者确认个人自用与双库隔离；R0 双库目录权限及容器内认证通过，宿主 JDBC/Redis 与安全启动待验证；R1 NOT_RUN。** 当前不授权出站、不修改默认配置，V291 BLOCKED、#104 NO-GO。旧 V19 说明及旧 Compose 命令见 [精确历史快照](https://github.com/kunlong-luo/merchivra/blob/7dd29280438be1d53d3788b400e5cfc4b523ec0c/docs/integrations/private-seller-import.md)，旧命令不得照抄。现行 Spring 环境变量无 MERCHIVRA_ 前缀（Compose 宿主输入另有映射）。

## 1. 已有实现和真实阻塞

- 私有应用通过 Amazon Solution Provider Portal / Developer Central 自授权得到 LWA Refresh Token，而非公有网站 OAuth，不需要公网 Login/Redirect URI。官方 [开发者入门](https://developer-docs.amazon.com/sp-api/docs/onboarding-overview)、[私有开发者注册](https://developer-docs.amazon.com/sp-api/docs/register-as-a-private-developer)、[LWA 凭证](https://developer-docs.amazon.com/sp-api/docs/viewing-your-application-information-and-credentials)、[区域端点](https://developer-docs.amazon.com/sp-api/docs/sp-api-endpoints)（本轮核对）。
- `PrivateSellerImportConfiguration` / `PrivateSellerGrantService` 一次性服务端导入，AES-256-GCM 加密，按 tenant/account/Seller 绑定，初始 `PENDING_VERIFICATION` / `AUTHORIZATION_PENDING`，成功退出；没有浏览器 Token 输入或读取 API。只允许新 LOCAL/UNCONFIGURED 或已撤销的同 Seller/Region；需至少一个本地 Marketplace。不要 SQL 伪造已核验状态。
- `SpApiConfiguration` 要求真实 endpoint 必须启用 Redis 配额，否则启动拒绝；Redis 失败时限流失败封闭。以前共享 Redis PONG 验收不证明实际配额。先用隔离实例/受审查 ACL 与专用配置，允许实际 Lua/TIME/TTL 操作；不得 FLUSHDB 或修改 spark-iot 的共享 Redis；Session Redis 可继续 OFF，burst 为空。
- `SellerVerificationController` 共用 `POST /api/v1/seller-accounts/{accountId}/oauth/verify`，即使 public OAuth OFF 也可在 private+verification enabled 时注册。Sellers v1 `getMarketplaceParticipations` 验证配置站点参与状态，不独立返回 Seller ID，不证明 Orders/Finance 角色；全部通过后 VERIFIED/CONNECTED，24h 内有效。
- **实际代码限制：** `LocalSellerSetupService.MARKETPLACES` 与 `apps/web/src/lib/setup.ts` 目前只支持 US(NA)、DE(EU)、JP(FE)。若真实站点不是三者之一，先报告站点/区域，添加正确官方 Marketplace ID、币种、时区和正反测试；不能假选美国或直接插库。Amazon 支持更多站点不等于项目已经支持。
- `SpApiSellerGrantVault` 的 Orders/Listing/FBA 门禁要求 `Inventory and Order Tracking` 的真实外部审批证据与独立 Reviewer；Finances 要求 `Finance and Accounting` 独立审核，不能复用前者。单独一个 Owner 无法自审。实际调用前须明确项目本地受控出站审批及 Amazon 应用角色范围；无真实资料不得开启。Ads 不属于此 SP-API 私有授权，另行联调。

## 2. R0：固定双库与私有配置（真实网络 OFF）

维护者最新六项未决回执见 [DEC-001](../governance/decision-register.md)：3PL、Ads独立授权、PingPong数据获取、库存计价、汇率及独立审核均未决定。R0 只处理本机认证/隔离/配置/登录，不等待上述事项。R1 仍需 R0 PASS 与受控出站批准；站点核验与独立应用角色审核分开。Orders/Listing/FBA 及 Finances 不可跳过独立角色复核；未安排审核人员则保持这些步骤 BLOCKED，不模拟审批。不为此重复建库或切换现有端口。

2026-12-02 维护者确认：个人自用（self-hosted）、美国站单店铺、FBA+FBM、SKU 不超过100、日订单不超过100，长期保留两套独立数据库：`merchivra` 日常测试、`merchivra_us_r1` 真实只读联调。规模是维护者给出的规划范围，不是硬编码业务上限、实测 SLO 或生产许可。 2026-11-28 报告 US/NA、LWA 三项准备完毕、四项 Amazon 角色已获批准；不再重复询问。维护者报告 `merchivra_us_r1` 已创建并 psql 登录成功，后续 Spring bootRun 日志 28P01（该用户密码认证失败）；**不将该故障当作原 merchivra 的认证失败**。另报告专用 Redis PONG/noeviction、SET NX PX 成功与重放 nil、Lua TIME 通过。最新用户 docker ps 已确认专用实例宿主127.0.0.1:6381映射；密码轮换及实际 Spring 限流仍待核。R1 NOT_RUN。

### A. 已建真实联调库目录权限及容器内认证（维护者报告通过）

2026-12-02 维护者本机回执：MERCHIVRA_PAIR_ISOLATION=PASS，八项检查均 t；other_connect_pairs=2 已通过实际查询确认仅 `merchivra → postgres`、`merchivra_us_r1 → postgres`，未发现其他非模板业务库 CONNECT。随后 `docker exec -it spark-postgres psql -X -h 127.0.0.1 -U merchivra_us_r1 -d merchivra_us_r1 -W -c 'SELECT current_database(), current_user;'` 成功，返回数据库与角色均 merchivra_us_r1。容器内 TCP 密码认证已通过，不是宿主机 JDBC 或完整 R0 通过；不重复建库、检查或重置正确密码。未取得密码强度/轮换、当前本机 SHA、Redis 密码轮换或实际应用启动证据。

```sql
SELECT CASE WHEN d.datname = 'postgres' THEN 'maintenance' ELSE 'other_business' END AS scope,
       count(*) AS connect_pairs
FROM pg_roles r CROSS JOIN pg_database d
WHERE r.rolname IN ('merchivra','merchivra_us_r1')
  AND d.datallowconn AND NOT d.datistemplate
  AND d.datname NOT IN ('merchivra','merchivra_us_r1')
  AND has_database_privilege(r.oid,d.oid,'CONNECT')
GROUP BY 1 ORDER BY 1;
```

若仅 maintenance=2，表示两角色对默认维护库 postgres 有目录级 CONNECT，非两套业务库互通；仍非全实例安全证明。若 other_business 非0，管理员核对具体授权及合法使用者后单独评估，不擅自修改其他项目。

原 `merchivra` 保留日常测试及原有数据；`merchivra_us_r1` 为真实联调专属，使用同名角色、独立强密码、独立 OWNER/Vault，不导入旧测试数据。已报告建库和 psql 登录成功，不重新建库。停止现有 Merchivra 后端/同步任务，不停止 spark-iot。先从宿主机（若安装 psql）按实际密码交互测试；否则使用容器内 psql 测试并在后续 Spring 启动确认宿主路径：

```bash
psql -X -h 127.0.0.1 -p 5432 -U merchivra_us_r1 -d merchivra_us_r1 -W -c 'SELECT current_database(), current_user;'
```

```bash
docker exec -it spark-postgres psql -X -h 127.0.0.1 -U merchivra_us_r1 -d merchivra_us_r1 -W -c 'SELECT current_database(), current_user;'
```

如果认证失败，经授权进入 `docker exec -it spark-postgres psql -X -U root -d postgres`，先单独执行 `SET password_encryption = 'scram-sha-256';`，然后单独一行 `\password merchivra_us_r1`，输入两次新独立密码、等提示符返回。不能把后续 SQL 与 psql 元命令整段粘贴。不得重置测试角色密码来修复真实角色。只读检查两个库及角色（仓库根目录，已授权管理员）：

```bash
docker exec -i spark-postgres psql -X -U root -d postgres -v ON_ERROR_STOP=1 < scripts/check_local_database_isolation.sql
```

只回传布尔检查与状态行。脚本不修改权限；PASS 只证明两库的当前目录权限，`other_connect_pairs` 非0 提示还有其他非模板库 CONNECT，需另外评估，不自动修改其他项目。密码认证仍须单独测试。

应各自为同名 owner、LOGIN/非 superuser/createdb/createrole，两个跨库 CONNECT 均 false。若 PUBLIC 或额外授予使其可跨库访问，先核对现有合法使用者，由管理员审查后仅对这两个库撤销不必要 CONNECT，不改其他库/集群配置；禁止以伪造角色或 superuser 绕过。两套库已有数据均不删除；R1 如有既存记录，先只读审计并备份，确认无 Mock/测试凭证污染再真实导入。私有安全备份使用 PG18 pg_dump -Fc，目录700/文件600；pg_restore --list 不是恢复成功，恢复演练在独立临时库执行。当前不搬迁、不清理原测试库。测试环境旧公开密码也应独立轮换；R1 绝不使用公开密码，已有 OWNER 不会被 BOOTSTRAP_PASSWORD 重置，必须通过经验证的安全账户流程轮换并失效旧 Session。

### B. 保留专用 Redis（当前下一动作）

2026-12-02 维护者选择：本机暂不轮换 Redis 密码，测试与 R1 可复用同一现有 Redis 密码（实际一致性未核实），保留 6379 spark-redis 与 6381 merchivra-redis-us-r1 两个实例，保留各自 PostgreSQL 独立账号/密码。只允许在无真实材料、无真实出站、loopback 本地 R0 启动检查范围临时使用；不复制/写入公开密码，不修改 Redis 实例、不清空数据、不降低现有角色/会计门禁。此前披露的 Redis 密码仍视为已暴露，R1 真实材料/出站与正式生产安全批准前须使用未披露的专用强密码并验证旧密码拒绝；当前选择不视作该门禁通过。

当前直接使用现有密码验证 PING/noeviction；若成功即可继续 C/D 的无真实材料启动检查，不必先轮换。不要向聊天发送密码。下述轮换流程保留为真实接入前的未完成安全检查。

专用实例 `merchivra-redis-us-r1` 已报告基本预检通过，不重建、不 FLUSHDB。执行 `docker ps --filter name=merchivra-redis-us-r1 --format 'table {{.Names}}\t{{.Ports}}\t{{.Status}}'`，预期宿主映射 `127.0.0.1:6381->6379/tcp`，非外网绑定。曾披露过专用密码，先停 Merchivra、使用私有编辑器轮换该容器自己的配置 `requirepass`（保留持久数据/原策略，不打印秘密），按实际挂载方式安全重启该专用实例并更新本机配置；确保配置实际生效，旧密码拒绝。不能修改 spark-redis 或其他容器。用 `docker exec -it merchivra-redis-us-r1 redis-cli --askpass` 验证 PING、CONFIG GET maxmemory-policy、随机短期 SET NX PX 重放及 EVAL TIME；只回传 PASS/FAIL。应用限流和 GCRA 尚待实际验证。原创建流程见 [历史快照](https://github.com/kunlong-luo/merchivra/blob/afe0ca692c4594c0bd826d38ec1852797d6d1d00/docs/integrations/private-seller-import.md#b-专用-redis建议-6381先检查端口和容器名未占用)；不为每轮联调建新实例。

### C. 项目内私有配置（IDEA 直接启动）

两种 Profile 各自导入后端模块下的私有文件，工作目录必须为 `apps/server`。测试 `local` 可选导入 `config/private/local.yml`；真实 `r1` **必须**导入 `config/private/r1.yml`。公共 Profile 配置固定不同数据库、R1 专用 Redis、端口及默认 OFF 门禁；不读取旧 home YAML。在 IDEA 选择 **Merchivra Init R1 Config** 点击 Run（首次即可；已有配置原样保留），自动按700/600权限创建项目内文件。不会启动后端、数据库或调用 Amazon。终端等价：

```bash
./apps/server/gradlew -p apps/server --no-daemon initR1Config
```

只生成公开模板内容，不自动猜测/重置密码，不读旧配置。

在 IDEA 打开 `apps/server/config/private/r1.yml`，填写已验证的 R1 数据库密码、专用 Redis 当前密码（仅无真实数据 R0 启动检查；正式接入前替换为未披露的专用密码）。若确实空库，设置独立 bootstrap 账号及至少16位密码，首次登录后两项置空；既有 OWNER 不会自动重置。R0 无须 LWA/Vault；获批准后才填，Vault Key 固定安全备份。不填 refresh token 或一次性 import 四项。不要修改公共 profile 为真实值，不使用 `src/main/resources` 存储秘密。私有目录已 Git 忽略并从 Docker context 排除，禁止强制添加。不要 source 旧 us-r1.env；审查旧 IDEA/环境/CLI 参数冲突，旧配置仅本机保留，必要秘密手工迁移。R1 默认空密码、空 bootstrap、实际出站 OFF，不继承公开测试密码。

### D. R0 本机启动

维护者确认：`application.yml` 采用 Spring Boot 原生 `spring.profiles.default: r1`；无显式 active profile 时本机直接运行默认 r1，工作目录 apps/server，仍必需 Git/Docker 排除的私有 r1.yml。测试显式选 local（8081/3001）；普通基础/容器显式选 default（8080/3000），Dockerfile 和两套 Compose 固定 default，测试资源默认 default，完整 PG18 CI 保留 ci-v222。不是强制 active，不启用真实请求，不提交真实密码。

R1 认证及隔离确认后，停止测试 IDEA/Next 进程并退出旧会话。选择仓库新增 Gradle 运行配置 `Merchivra Real (R1)`；普通测试仍用 `Merchivra Local (spark-db)`。终端命令等价；git pull 前先检查本地 next-env.d.ts 和 .serena，不 reset/clean：

```bash
cd ~/Projects/github/merchivra
git pull --ff-only
git rev-parse HEAD
./apps/server/gradlew -p apps/server --no-daemon bootRun
```

前端另一个终端 `cd apps/web; pnpm dev:local`，访问 127.0.0.1:3001。核验 PostgreSQL Hikari、Flyway validate、后端8081、Redis 健康及已有安全 OWNER 登录。若已有 US LOCAL 店铺/站点，复用经核对的合格记录；若没有才通过“核心业务数据 → 本地店铺配置与测试工具”创建 NA、US/ATVPDKIKX0DER，不重复创建。仅在已登录本机查看 `/api/v1/auth/me` activeTenantId 和 `/api/v1/seller-accounts` 的 id，保留本机，不发给聊天。待完整 R0 PASS（包含未披露的专用 Redis 密码及旧密码拒绝验证）与受控出站审批明确后执行 R1；没有审批先取合法 E1 原件，不开启真实请求。

## 3. R1：获明确受控只读批准后，仅 US 站点核验

先确认 R0、Amazon DPP/AUP 和受控出站安全批准，私有应用 Seller ID 与实际主体匹配。仅在本机私有 YAML 中填写 `merchivra.spapi.lwa-client-id`、`lwa-client-secret`、`oauth.encryption-key-base64`（或 keyring 二选一）真实值；默认开关保持 OFF，公有 OAuth、write、scheduler、所有同步保持 false。以下命令使用 Spring **实际属性名** 的非敏感 CLI 参数覆盖私有 YAML 直接值，仅在获批独立进程生效；不把秘密作为 CLI 参数。初次导入停常驻后端及 Worker，核对库为 `merchivra_us_r1`，不重复导入已存在 grant：

```bash
cd ~/Projects/github/merchivra
(
  set +x
  set -eu
  read -r -s -p 'Local tenant UUID: ' SPAPI_PRIVATE_IMPORT_TENANT_ID; echo
  read -r -s -p 'Local seller account UUID: ' SPAPI_PRIVATE_IMPORT_ACCOUNT_ID; echo
  read -r -s -p 'Amazon Seller ID: ' SPAPI_PRIVATE_IMPORT_SELLER_ID; echo
  read -r -s -p 'LWA refresh token: ' SPAPI_PRIVATE_IMPORT_REFRESH_TOKEN; echo
  export SPAPI_PRIVATE_IMPORT_TENANT_ID SPAPI_PRIVATE_IMPORT_ACCOUNT_ID
  export SPAPI_PRIVATE_IMPORT_SELLER_ID SPAPI_PRIVATE_IMPORT_REFRESH_TOKEN
  ./apps/server/gradlew -p apps/server --no-daemon --console=plain bootRun --args="--spring.profiles.active=r1 --server.address=127.0.0.1 --server.port=0 --merchivra.spapi.enabled=true --merchivra.spapi.private.enabled=true --merchivra.spapi.private-import.enabled=true --merchivra.spapi.verification.enabled=false --merchivra.spapi.sandbox=true"
)
```

导入自身不发真实请求，sandbox=true 且 verification=false；一次性 Runner 完成后进程退出。真实 token 只在短生命周期子 shell 环境中，由 base YAML 四项 import 占位解析；不得在私有 YAML/IDEA 覆盖这四项直接值。环境仍可能被同权限进程读取，受控本机执行、不调试/录屏/上传日志。失败时保持 OFF，核对 scope 与状态，不删密文或绕过保护。随后常驻 R1 进程仅站点核验，使用相同库及 Vault Key：

```bash
cd ~/Projects/github/merchivra
(
  set +x
  unset SPAPI_PRIVATE_IMPORT_TENANT_ID SPAPI_PRIVATE_IMPORT_ACCOUNT_ID
  unset SPAPI_PRIVATE_IMPORT_SELLER_ID SPAPI_PRIVATE_IMPORT_REFRESH_TOKEN
  ./apps/server/gradlew -p apps/server --no-daemon bootRun --args="--spring.profiles.active=r1 --merchivra.spapi.enabled=true --merchivra.spapi.sandbox=false --merchivra.spapi.private.enabled=true --merchivra.spapi.private-import.enabled=false --merchivra.spapi.rate-limit.enabled=true --merchivra.spapi.verification.enabled=true --merchivra.spapi.oauth.enabled=false --merchivra.spapi.allow-writes=false"
)
```

确认无其他高优先级配置、所有同步/角色审核/Reports/scheduler 均 OFF。前端“卖家授权”选 US 店铺，预期 PRIVATE_SELF/PENDING_VERIFICATION；人工点击“手动验证 Marketplace”一次，预期 VERIFIED/CONNECTED 与 verifiedMarketplaceCount=1。Sellers v1 不独立证明 Seller ID/其他角色；失败只回传脱敏状态、错误枚举，不重复快速点击。结束停止该进程，共享 R1 IDEA 启动恢复 R0 OFF（切回测试须停 R1、退出旧会话并确认测试库）；不把 R1 参数保存到常驻共享运行配置。以上命令按代码及 Spring 配置优先级设计，未在维护者机器实际运行，不把方案写成验收。

## 4. 分步扩大读权限（首轮通过且分别获批后）

| 阶段 | 当前代码入口/开关 | 条件与验证 |
| --- | --- | --- |
| R1 | Seller verification | 仅上述首轮；配置站点全部活跃，独立核对 Seller ID |
| R2 | TEAM_ENABLED、SPAPI_ORDERS_ROLE_REVIEW_ENABLED | 两位真实独立 OWNER，其中审核者有 SECURITY_REVIEWER；[团队配置](../security/team-v15.md)、[V14](orders-role-review-v14.md)，使用真实批准材料，不能自审或造摘要 |
| R3 | CATALOG_SYNC_ENABLED | [V24](catalog-fba-live-sync-v24.md) LISTINGS/FBA start/step 单页，同一站点，核对来源 LIVE、SKU/数量及重复处理；不修改 Amazon 商品/库存 |
| R4 | ORDERS_SYNC_ENABLED、ORDERS_SYNC_MODE=LIVE、ORDERS_SYNC_LIVE_APPROVED | 另行明确部署批准，已核验站点及 Orders 角色；[V11](orders-worker-v11.md)，初始窗口、单页、重放、水位；不请求 BUYER/RECIPIENT，不确认发货 |
| R5 | SPAPI_FINANCES_ROLE_REVIEW_ENABLED、FINANCES_SYNC_ENABLED | 独立 Finance and Accounting 角色审核；listTransactions 只读，按原币/行键核对，无真实付款/利润确认 |
| R6 | SPAPI_REPORTS_ENABLED 暂保持 false | 先使用 Seller Central 官方下载已有结算报告，按 [E1/V270](../roadmap/current-plan.md) 私有核对。Reports createReport 是远程创建任务，不混入首次只读许可；后续单独检查既有报告读取、下载和操作门禁 |

全部 scheduler 保持 OFF，一次只放一个阶段。只读指 Amazon 不修改订单、价格、库存、Feeds、退款、付款等；本地 PostgreSQL 会写入授权/审计/同步数据。每轮校验独立角色、授权新鲜度、站点一致、原币、分页及幂等、429/5xx 正确退避。404 核查功能开关及 scope，401 核查本地 Session 或 Amazon 授权（勿混淆），403 核查角色/CSRF，409 核查状态与证据，429 等待重试，不调大配额。停止时关闭所有业务同步、verification/egress 开关；如需撤销先用私有授权 revoke 清除本地密文，再在 Amazon 官方后台独立撤权；本地撤销不是远程撤权，不保证已开始请求被瞬间取消。已失效角色/站点不得继续使用。

## 5. 脱敏回执（只提交准备状态）

- 私有应用已注册：YES/NO/UNKNOWN；目标站点：国家或站点代号；LWA三项已在本机准备：YES/NO；Seller ID 已备：YES/NO。
- 独立数据库/OWNER 安全配置：PASS/FAIL/UNKNOWN；独立 Redis 限流预检：PASS/FAIL/UNKNOWN；真实受控只读批准：PASS/FAIL/UNKNOWN；实际应用角色：Inventory and Order Tracking / Finance and Accounting 分别 PASS/FAIL/UNKNOWN。
- 若 R1 已在获批环境执行，仅记录本机 SHA、PRIVATE_SELF、导入/站点核验 PASS/FAIL/NOT_RUN、固定错误代码、核验站点数量，禁止回传 Seller ID、UUID、LWA 值、真实响应体、买家信息。
- 没有批准或材料则 NOT_RUN。E1–E5 仍独立，不把成功连接等同于真实财务签署。

精确基线 [`7dd29280438be1d53d3788b400e5cfc4b523ec0c`](https://github.com/kunlong-luo/merchivra/commit/7dd29280438be1d53d3788b400e5cfc4b523ec0c) [快 CI #46005938792](https://github.com/kunlong-luo/merchivra/actions/runs/46005938792) SUCCESS：Next #140528987913、Java #140528988203、Compose #140528988268；PG18 #140528990185、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。完整 A3 仍对应 efe94b5841b05dfa14de6fea0167a0bb3badebd2，7/7。 本轮核查与方案编写不调用 Amazon，不导入 Token，不运行实际商家数据。新文档 SHA CI 另核。

精确基线 [`ffc599896a55f08a6461d8ac7543b32dd5118c5b`](https://github.com/kunlong-luo/merchivra/commit/ffc599896a55f08a6461d8ac7543b32dd5118c5b) [快 CI #46101466457](https://github.com/kunlong-luo/merchivra/actions/runs/46101466457) SUCCESS：Java #140844637319、Next #140844637491、Compose #140844637545 成功；PG18 #140844638203、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 新回执及 R0/R1 本地配置尚未在维护者机器执行验证；本轮未调用 Amazon 或修改实际配置。

精确基线 [`afe0ca692c4594c0bd826d38ec1852797d6d1d00`](https://github.com/kunlong-luo/merchivra/commit/afe0ca692c4594c0bd826d38ec1852797d6d1d00) [快 CI #46102271154](https://github.com/kunlong-luo/merchivra/actions/runs/46102271154) SUCCESS：Next #140847142211、Java #140847142517、Compose #140847142592；PG18 #140847143594、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 历史单库复用方案已被最新双库决定取代，历史提交保留。

精确基线 [`73041d6172134459a8677f12f7b1ec3ab7b6a91a`](https://github.com/kunlong-luo/merchivra/commit/73041d6172134459a8677f12f7b1ec3ab7b6a91a) [快 CI #46838308918](https://github.com/kunlong-luo/merchivra/actions/runs/46838308918) SUCCESS：Next #143312151879、Java #143312152453、Compose #143312152625；PG18 #143312154389、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 双库独立配置启动命令尚未在维护者本机执行，R1 NOT_RUN。本轮不改运行时代码、实际数据库或秘密。

精确基线 [`3f8cf832f0d530a543125cc81c90d7f296feb7bc`](https://github.com/kunlong-luo/merchivra/commit/3f8cf832f0d530a543125cc81c90d7f296feb7bc) [快 CI #46839222098](https://github.com/kunlong-luo/merchivra/actions/runs/46839222098) SUCCESS：Compose #143315240803、Java #143315241252、Next #143315241313；PG18 #143315242994、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 本轮改用项目内私有配置、R1 profile 与 IDEA 运行配置；新增隔离加载/缺失文件拒绝测试。未执行维护者本机认证/实际出站；新 SHA CI 待核。
