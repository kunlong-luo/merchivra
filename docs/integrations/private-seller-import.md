# INT-005 · 私有 Seller 自授权导入与真实只读联调（V19 / V291）

**CURRENT · 2026-12-03。维护者确认本机只用现有 merchivra 库与6379 Redis；R0 数据审计/备份、宿主 JDBC/Redis 与安全启动待验证；R1 NOT_RUN。** 当前不授权出站、不修改默认配置，V291 BLOCKED、#104 NO-GO。旧 V19 说明及旧 Compose 命令见 [精确历史快照](https://github.com/kunlong-luo/merchivra/blob/7dd29280438be1d53d3788b400e5cfc4b523ec0c/docs/integrations/private-seller-import.md)，旧命令不得照抄。现行 Spring 环境变量无 MERCHIVRA_ 前缀（Compose 宿主输入另有映射）。

## 1. 已有实现和真实阻塞

- 私有应用通过 Amazon Solution Provider Portal / Developer Central 自授权得到 LWA Refresh Token，而非公有网站 OAuth，不需要公网 Login/Redirect URI。官方 [开发者入门](https://developer-docs.amazon.com/sp-api/docs/onboarding-overview)、[私有开发者注册](https://developer-docs.amazon.com/sp-api/docs/register-as-a-private-developer)、[LWA 凭证](https://developer-docs.amazon.com/sp-api/docs/viewing-your-application-information-and-credentials)、[区域端点](https://developer-docs.amazon.com/sp-api/docs/sp-api-endpoints)（本轮核对）。
- `PrivateSellerImportConfiguration` / `PrivateSellerGrantService` 一次性服务端导入，AES-256-GCM 加密，按 tenant/account/Seller 绑定，初始 `PENDING_VERIFICATION` / `AUTHORIZATION_PENDING`，成功退出；没有浏览器 Token 输入或读取 API。只允许新 LOCAL/UNCONFIGURED 或已撤销的同 Seller/Region；需至少一个本地 Marketplace。不要 SQL 伪造已核验状态。
- `SpApiConfiguration` 要求真实 endpoint 必须启用 Redis 配额，否则启动拒绝；Redis 失败时限流失败封闭。以前共享 Redis PONG 验收不证明实际配额。先用隔离实例/受审查 ACL 与专用配置，允许实际 Lua/TIME/TTL 操作；不得 FLUSHDB 或修改 spark-iot 的共享 Redis；Session Redis 可继续 OFF，burst 为空。
- `SellerVerificationController` 共用 `POST /api/v1/seller-accounts/{accountId}/oauth/verify`，即使 public OAuth OFF 也可在 private+verification enabled 时注册。Sellers v1 `getMarketplaceParticipations` 验证配置站点参与状态，不独立返回 Seller ID，不证明 Orders/Finance 角色；全部通过后 VERIFIED/CONNECTED，24h 内有效。
- **实际代码限制：** `LocalSellerSetupService.MARKETPLACES` 与 `apps/web/src/lib/setup.ts` 目前只支持 US(NA)、DE(EU)、JP(FE)。若真实站点不是三者之一，先报告站点/区域，添加正确官方 Marketplace ID、币种、时区和正反测试；不能假选美国或直接插库。Amazon 支持更多站点不等于项目已经支持。
- `SpApiSellerGrantVault` 的 Orders/Listing/FBA 门禁要求 `Inventory and Order Tracking` 的真实外部审批证据与独立 Reviewer；Finances 要求 `Finance and Accounting` 独立审核，不能复用前者。单独一个 Owner 无法自审。实际调用前须明确项目本地受控出站审批及 Amazon 应用角色范围；无真实资料不得开启。Ads 不属于此 SP-API 私有授权，另行联调。

## 2. R0：现有单库与私有配置（真实网络 OFF）

维护者最新六项未决回执见 [DEC-001](../governance/decision-register.md)：3PL、Ads独立授权、PingPong数据获取、库存计价、汇率及独立审核均未决定。R0 只处理本机认证/隔离/配置/登录，不等待上述事项。R1 仍需 R0 PASS 与受控出站批准；站点核验与独立应用角色审核分开。Orders/Listing/FBA 及 Finances 不可跳过独立角色复核；未安排审核人员则保持这些步骤 BLOCKED，不模拟审批。不为此重复建库或切换现有端口。

2026-12-02 维护者确认：个人自用（self-hosted）、美国站单店铺、FBA+FBM、SKU 不超过100、日订单不超过100，本机只使用现有 `merchivra` 数据库（2026-12-03 更新；真实接入前须审计/备份）。规模是维护者给出的规划范围，不是硬编码业务上限、实测 SLO 或生产许可。 2026-11-28 报告 US/NA、LWA 三项准备完毕、四项 Amazon 角色已获批准；不再重复询问。历史旧 R1 库认证问题不再作为当前连接要求，旧库保留原状。维护者最新纠正仅现有6379 Redis；原专用实例记录不再作为当前事实，实际隔离、凭据与 Spring 限流仍待核。R1 NOT_RUN。

### A. 现有 merchivra 库认证、审计与备份（待核验）

2026-12-03 维护者最新决定：本机仅使用现有 `merchivra` PostgreSQL 库及同名低权限角色（5432），唯一日常本机 Profile 为 dev（local/r1 已退役），不再要求 `merchivra_us_r1`。统一使用 `DB_PASSWORD`（dev 未设置时为空），不再读取旧 R1_DB_PASSWORD；既有库、角色和数据不删除、不合并、不迁移。真实接入前须先审计现有库及凭证、验证安全备份、确认无合成污染；真实数据进入后不在持久库执行合成/破坏性测试，CI 使用 disposable 库。真实开关保持 OFF、R0 BLOCKED、R1 NOT_RUN。

停止旧 Merchivra 进程及同步任务，不停止其他项目。宿主机交互验证现有角色及库，不重置密码：

```bash
psql -X -h 127.0.0.1 -p 5432 -U merchivra -d merchivra -W -c 'SELECT current_database(), current_user;'
```

若宿主未装 psql，可在 spark-postgres 容器内执行等价检查，仍须验证宿主 JDBC。管理员只读检查角色权限、其他项目 CONNECT/PUBLIC，不批量修改授权。审计所有既存店铺、订单、费用、授权及样本来源，确认无合成污染；私有备份使用 PG18 pg_dump -Fc，目录700/文件600，独立临时库恢复演练；仅 pg_restore --list 不等于恢复成功。不得自行删除或迁移历史数据，未核验不得开启真实授权。历史双库检查不再作为现行前置；旧证据见 Git 历史。

### B. 复用现有 Redis（当前下一动作）

2026-12-03 维护者纠正：本机只有一个 spark-redis（127.0.0.1:6379），不新增 Redis 容器；dev 默认 Redis DB0（需确认索引未被其他项目使用，可用 REDIS_DATABASE 覆盖），共用现有密码（REDIS_PASSWORD）。PostgreSQL 只使用现有 merchivra 库/角色/密码。Redis 逻辑库不等于安全隔离，仅允许无真实材料、无出站 R0 检查，Session/限流默认 OFF，不清空或修改共享服务。真实 R1 仍须原有独立安全凭据、隔离、noeviction、实际应用限流与受控出站批准；共享实例是否满足真实门禁须独立审查，未批准不得开启。此前披露密码视为已暴露，暂不轮换不等于通过安全验收。

在本机用 `docker ps --filter name=spark-redis` 确认宿主端口；使用 `redis-cli -h 127.0.0.1 -p 6379 --askpass` 进行 PING 与只读 `INFO keyspace` / `CONFIG GET databases`（若获授权）。核对选用 DB 索引是否已分配给其他项目；空库不代表未预留。不清空、迁移、轮换或修改共享实例。只有无真实数据/无出站的 R0 检查可以继续；真实接入仍需独立安全审查，不能以逻辑库替代权限隔离。

### C. 项目内私有配置（IDEA 直接启动）

2026-12-03 维护者确认：dev 的 DB_PASSWORD、REDIS_PASSWORD、BOOTSTRAP_USERNAME/PASSWORD 默认空，REDIS_DATABASE 默认0；取消 LOCAL_ 兼容变量，不修改服务认证或提交真实密码。已有密码仍须显式注入。test 保留隔离地址及合成默认值，prod 保留无默认密码及安全门禁。

本机凭据：IDEA Run → Edit Configurations → Environment variables，填现有库的 `DB_PASSWORD` 和 `REDIS_PASSWORD`（dev 未设置时为空；有认证的现有服务仍须提供正确私有密码）。Redis 默认 DB0，可用 REDIS_DATABASE 覆盖，先核对索引归属。空库首次登录才设置 `BOOTSTRAP_USERNAME` / `BOOTSTRAP_PASSWORD`，密码至少16位，登录后清除两项；已有 OWNER 不重置。若使用私有 YAML，显式设置 `SPRING_CONFIG_ADDITIONAL_LOCATION=file:/绝对路径/apps/server/config/private/dev.yml`，文件600/目录700，Git/Docker 排除。旧 local/r1 私有文件不自动加载、不删除；核对连接目标后人工迁移必要秘密，删除旧 Active profiles=local/r1 和旧外部配置路径。真实密码不得进入 Git、聊天或命令行参数。

R0 不需要 LWA/Vault；批准后通过 `LWA_CLIENT_ID`、`LWA_CLIENT_SECRET`、`SPAPI_OAUTH_ENCRYPTION_KEY_BASE64` 或显式外部 YAML 注入，Vault Key 固定安全备份。不填写 refresh token 或一次性 import 四项。R1 不继承公开测试密码，真实出站 OFF；Redis 当前密码仅限无真实数据 R0，正式接入前须满足原有独立未披露凭据及隔离安全门禁。不自动加载旧 home YAML/us-r1.env。

### D. R0 本机启动

2026-12-03 维护者批准 dev/test/prod：dev 为本机默认（8081/3001，现有 merchivra PostgreSQL 5432、Redis6379）；test 隔离合成测试必须显式 TEST_DB_URL（否则127.0.0.1:1/merchivra_test），TEST_REDIS_HOST/PORT 默认不可用端口1；prod 为正式运行候选（8080/3000，私有凭据、Secure Cookie、非 Demo、AV 必需、写入关闭）。内置合成 Compose test、共享 spark-db Compose dev（8080）、生产覆盖 prod。V222 用 test+显式开关及原精确 CI 身份核验。Profile 不新增服务、不代表生产许可；真实授权默认 OFF，R0/R1 为业务验收阶段。

R1 认证及隔离确认后，停止测试 IDEA/Next 进程并退出旧会话。只使用 Gradle 运行配置 `Merchivra Dev (spark-db)`；R1 仍是业务验收阶段，不是 Spring Profile。终端命令等价；git pull 前先检查本地 next-env.d.ts 和 .serena，不 reset/clean：

```bash
cd ~/Projects/github/merchivra
git pull --ff-only
git rev-parse HEAD
./apps/server/gradlew -p apps/server --no-daemon bootRun
```

前端另一个终端 `cd apps/web; pnpm dev`，访问 127.0.0.1:3001。核验 PostgreSQL Hikari、Flyway validate、后端8081、Redis 健康及已有安全 OWNER 登录。若已有 US LOCAL 店铺/站点，复用经核对的合格记录；若没有才通过“核心业务数据 → 本地店铺配置与测试工具”创建 NA、US/ATVPDKIKX0DER，不重复创建。仅在已登录本机查看 `/api/v1/auth/me` activeTenantId 和 `/api/v1/seller-accounts` 的 id，保留本机，不发给聊天。待完整 R0 PASS（包含独立安全凭据、旧密码拒绝、隔离与实际限流验证）与受控出站审批明确后执行 R1；没有审批先取合法 E1 原件，不开启真实请求。

## 3. R1：获明确受控只读批准后，仅 US 站点核验

先确认 R0、Amazon DPP/AUP 和受控出站安全批准，私有应用 Seller ID 与实际主体匹配。仅在本机私有 YAML 中填写 `merchivra.spapi.lwa-client-id`、`lwa-client-secret`、`oauth.encryption-key-base64`（或 keyring 二选一）真实值；默认开关保持 OFF，公有 OAuth、write、scheduler、所有同步保持 false。以下命令使用 Spring **实际属性名** 的非敏感 CLI 参数覆盖私有 YAML 直接值，仅在获批独立进程生效；不把秘密作为 CLI 参数。初次导入停常驻后端及 Worker，核对库为 `merchivra` 且完成审计/备份、确认无合成污染，不重复导入已存在 grant：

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
  ./apps/server/gradlew -p apps/server --no-daemon --console=plain bootRun --args="--spring.profiles.active=dev --server.address=127.0.0.1 --server.port=0 --merchivra.spapi.enabled=true --merchivra.spapi.private.enabled=true --merchivra.spapi.private-import.enabled=true --merchivra.spapi.verification.enabled=false --merchivra.spapi.sandbox=true"
)
```

导入自身不发真实请求，sandbox=true 且 verification=false；一次性 Runner 完成后进程退出。真实 token 只在短生命周期子 shell 环境中，由 base YAML 四项 import 占位解析；不得在私有 YAML/IDEA 覆盖这四项直接值。环境仍可能被同权限进程读取，受控本机执行、不调试/录屏/上传日志。失败时保持 OFF，核对 scope 与状态，不删密文或绕过保护。随后常驻 R1 进程仅站点核验，使用相同库及 Vault Key：

```bash
cd ~/Projects/github/merchivra
(
  set +x
  unset SPAPI_PRIVATE_IMPORT_TENANT_ID SPAPI_PRIVATE_IMPORT_ACCOUNT_ID
  unset SPAPI_PRIVATE_IMPORT_SELLER_ID SPAPI_PRIVATE_IMPORT_REFRESH_TOKEN
  ./apps/server/gradlew -p apps/server --no-daemon bootRun --args="--spring.profiles.active=dev --merchivra.spapi.enabled=true --merchivra.spapi.sandbox=false --merchivra.spapi.private.enabled=true --merchivra.spapi.private-import.enabled=false --merchivra.spapi.rate-limit.enabled=true --merchivra.spapi.verification.enabled=true --merchivra.spapi.oauth.enabled=false --merchivra.spapi.allow-writes=false"
)
```

确认无其他高优先级配置、所有同步/角色审核/Reports/scheduler 均 OFF。前端“卖家授权”选 US 店铺，预期 PRIVATE_SELF/PENDING_VERIFICATION；人工点击“手动验证 Marketplace”一次，预期 VERIFIED/CONNECTED 与 verifiedMarketplaceCount=1。Sellers v1 不独立证明 Seller ID/其他角色；失败只回传脱敏状态、错误枚举，不重复快速点击。结束停止该进程，常驻 dev IDEA 启动恢复 R0 OFF（切换模式须停旧进程、退出旧会话并确认现有库；真实数据进入后禁止在该库运行合成测试）；不把获批 R1 临时参数保存到常驻 dev 运行配置。以上命令按代码及 Spring 配置优先级设计，未在维护者机器实际运行，不把方案写成验收。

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
- 现有数据库审计/备份及 OWNER 安全配置：PASS/FAIL/UNKNOWN；Redis 隔离与限流预检：PASS/FAIL/UNKNOWN；真实受控只读批准：PASS/FAIL/UNKNOWN；实际应用角色：Inventory and Order Tracking / Finance and Accounting 分别 PASS/FAIL/UNKNOWN。
- 若 R1 已在获批环境执行，仅记录本机 SHA、PRIVATE_SELF、导入/站点核验 PASS/FAIL/NOT_RUN、固定错误代码、核验站点数量，禁止回传 Seller ID、UUID、LWA 值、真实响应体、买家信息。
- 没有批准或材料则 NOT_RUN。E1–E5 仍独立，不把成功连接等同于真实财务签署。

精确基线 [`7dd29280438be1d53d3788b400e5cfc4b523ec0c`](https://github.com/kunlong-luo/merchivra/commit/7dd29280438be1d53d3788b400e5cfc4b523ec0c) [快 CI #46005938792](https://github.com/kunlong-luo/merchivra/actions/runs/46005938792) SUCCESS：Next #140528987913、Java #140528988203、Compose #140528988268；PG18 #140528990185、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。完整 A3 仍对应 efe94b5841b05dfa14de6fea0167a0bb3badebd2，7/7。 本轮核查与方案编写不调用 Amazon，不导入 Token，不运行实际商家数据。新文档 SHA CI 另核。

精确基线 [`ffc599896a55f08a6461d8ac7543b32dd5118c5b`](https://github.com/kunlong-luo/merchivra/commit/ffc599896a55f08a6461d8ac7543b32dd5118c5b) [快 CI #46101466457](https://github.com/kunlong-luo/merchivra/actions/runs/46101466457) SUCCESS：Java #140844637319、Next #140844637491、Compose #140844637545 成功；PG18 #140844638203、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 新回执及 R0/R1 本地配置尚未在维护者机器执行验证；本轮未调用 Amazon 或修改实际配置。

精确基线 [`afe0ca692c4594c0bd826d38ec1852797d6d1d00`](https://github.com/kunlong-luo/merchivra/commit/afe0ca692c4594c0bd826d38ec1852797d6d1d00) [快 CI #46102271154](https://github.com/kunlong-luo/merchivra/actions/runs/46102271154) SUCCESS：Next #140847142211、Java #140847142517、Compose #140847142592；PG18 #140847143594、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 历史方案及提交保留；2026-12-03 最新决定以本页第2节单库方案为准。

精确基线 [`73041d6172134459a8677f12f7b1ec3ab7b6a91a`](https://github.com/kunlong-luo/merchivra/commit/73041d6172134459a8677f12f7b1ec3ab7b6a91a) [快 CI #46838308918](https://github.com/kunlong-luo/merchivra/actions/runs/46838308918) SUCCESS：Next #143312151879、Java #143312152453、Compose #143312152625；PG18 #143312154389、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 双库独立配置启动命令尚未在维护者本机执行，R1 NOT_RUN。本轮不改运行时代码、实际数据库或秘密。

精确基线 [`3f8cf832f0d530a543125cc81c90d7f296feb7bc`](https://github.com/kunlong-luo/merchivra/commit/3f8cf832f0d530a543125cc81c90d7f296feb7bc) [快 CI #46839222098](https://github.com/kunlong-luo/merchivra/actions/runs/46839222098) SUCCESS：Compose #143315240803、Java #143315241252、Next #143315241313；PG18 #143315242994、JaCoCo、完整 Next HTTP 按快 CI 范围跳过。 本轮改用项目内私有配置、R1 profile 与 IDEA 运行配置；新增隔离加载/缺失文件拒绝测试。未执行维护者本机认证/实际出站；新 SHA CI 待核。
