# SEC-003 · 本地账号 / Session 登录与租户隔离（首批实施）

**实施状态：M2/M3 开发阶段的最小安全基线，仍为 Pre-alpha。** 技术方案采用 Spring Security 3.5 管理的 Spring Security 6 生态、服务端 Session + CSRF、BCrypt 密码哈希。该实现尚未通过 PostgreSQL 集成测试、渗透测试或生产安全签审，**不得与已完成生产认证混同**。

## 首次本地启动

1. 在仓库根目录复制 `.env.example` 为 `.env`，将数据库密码改成强密码。
2. 设置 `MERCHIVRA_BOOTSTRAP_USERNAME`（3–64 位，允许字母数字和 `._-`）和 `MERCHIVRA_BOOTSTRAP_PASSWORD`（**至少 16 个字符、必须自己生成**）；可修改 `MERCHIVRA_BOOTSTRAP_TENANT_NAME`。
3. 在本机执行 `docker compose --env-file .env -f deploy/compose.yaml up --build`，打开 `http://localhost:3000` 输入刚设定的账号密码。
4. 登录后仅可浏览固定虚构 Mock 数据；另有 `GET /api/v1/seller-accounts` 返回当前真实登录租户下的已建店铺（首次新租户通常为空）。
5. 首次成功初始化后建议**从运行环境删除 Bootstrap Password**，重启不会覆盖或重置已有密码。

**没有内置默认管理员密码。** 两个初始化变量皆空时应用可以启动但**不能首次登录**；只填写一部分或设置过短密码且尚无任何本地用户，会拒绝初始化，不会创建弱凭证。不要把真实密码提交到 Git 或在 Issue 中贴出。

## 安全实现与权限

| 组件 | 已实现 | 注意 |
|---|---|---|
| Flyway V3 | `local_credential(user_id,login_name,password_hash)` 和全租户角色绑定部分唯一索引 | 与 `app_user` FK 关联，口令只储存 BCrypt hash |
| 初始 Owner | 在 PostgreSQL 事务和 advisory lock 下，仅**当前还没有本地凭证时**创建 1 个租户/Owner | 不是远程开放的匿名初始化 API；不支持重新设置管理员密码 |
| Session | Spring Security 登录成功迁移会话 ID、`JSESSIONID` HttpOnly、SameSite=Strict | 本地 HTTP 为 `Secure=false`；**公网/HTTPS 必须启用 Secure 和可信 TLS 代理** |
| CSRF | `GET /api/v1/auth/csrf` 返回存在服务端 Session 的 Token；写操作通过 `X-CSRF-TOKEN` 请求头提交 | Token 不保存在 localStorage；登录、模拟同步、切换租户、退出均校验 |
| 租户作用域 | 权限从服务端认证 UUID + ACTIVE Membership + OWNER role 查询得出；活动租户在 Session 内 | 客户端不可用 `tenantId` 直接读取其他租户；角色变更后下次访问会重新校验 |
| 业务 API | `GET /api/v1/seller-accounts` 与按当前租户查询 Marketplace/Listing/订单/FBA；本地配置 POST 经 CSRF | 新增的是只创建 `UNCONFIGURED` 店铺/站点的开发期安全配置，不接受真实 Amazon 凭证 |
| Mock 工作台 | `/api/v1/demo/**` 除需显式开关外还要求登录 | 继续只处理固定虚构数据，不代表真实 Amazon 授权 |

## 当前认证端点

| 方法 | 路径 | 请求 | 结果 |
|---|---|---|---|
| GET | `/api/v1/auth/csrf` | 无须登录 | `{token,headerName:"X-CSRF-TOKEN"}`；建立/复用 Session |
| POST | `/api/v1/auth/login` | form `username` + `password`，含 CSRF header | 200 JSON；凭据错误 401 |
| GET | `/api/v1/auth/me` | 已登录 Cookie | `{userId, activeTenantId, availableTenantIds}` |
| POST | `/api/v1/auth/active-tenant` | `{"tenantId":"..."}` + CSRF | 仅当有 ACTIVE OWNER 权限允许切换，否则 403 |
| POST | `/api/v1/auth/logout` | CSRF header | 204，撤销浏览器 Session |
| GET | `/api/v1/seller-accounts` | 已登录 Cookie | 服务端根据 Session/Owner 作用域过滤店铺 |
| GET | `/api/v1/ping` | 无 | 仍开放用于本地存活检查 |

前端由 `apps/web/src/Root.vue` 先验证 Session 再挂载 `App.vue`，登出时清理客户端 Mock 查询缓存。**前端隐藏界面不是安全边界**；后端全部业务端点必须单独校验。

## 当前不提供的能力

- 不支持注册、多管理员、邀请成员、密码重设/MFA/OIDC，也没有邮箱找回；忘记密码需后续受审核的维护恢复工具，**不能使用默认密码绕过**。
- 没有 Seller 真实 OAuth / SP-API 凭证加密或权限角色，真实 Amazon 数据**仍禁止接入**。
- 当前只实现 OWNER 全租户读与**本地店铺初始化写入**；细粒度员工/财务/店铺角色没有实现。仅 [API-004](../api/local-seller-setup.md) 具有局部配置审计，缺少全站审计、统一 API 速率限制、账户锁定/暴力破解防护、密钥管理、RLS、分布式 Session 存储、多实例一致性与正式安全扫描。
- 浏览器 Cookie 走本地 HTTP 仅是开发便利；若要 HTTPS 部署必须调整 `MERCHIVRA_SESSION_COOKIE_SECURE=true`，配置可信反向代理，并完成实际检查（当前仅绑定本地 IP）。
- 2026-10-30 的 [一次性 PostgreSQL 17 冒烟验证](https://github.com/kunlong-luo/merchivra/actions/runs/41059134533) 已验证**临时 PostgreSQL 17 上 V1–V4 的真实启动与最小登录/CSRF/本地店铺配置链路**，但没有完成浏览器 E2E、Docker Compose 正式部署、并发与生产安全验收；不代表服务器端实机安全完整。

## 后续验收

临时 PostgreSQL V1–V4 单次冒烟已通过；下一步完成 Docker Compose 联调、并发/撤销权限负例和全套生产安全审查、匿名 API 401、CSRF 缺失 403、登录错误密码 401、会话过期/注销、跨租户账号访问 403/不返回数据、权限撤销后 403 的负例。项目要求前期轻量 CI，详细运行态/浏览器测试留待 M3/M4 质量阶段，不将 E2E 添加到当前 CI。

相关：[Tenant enforcement](tenant-enforcement.md)、[ADR-0005](../architecture/adrs/0005-api-authentication-tradeoffs.md)、[实施物理表](../architecture/core-domain-foundation.md)、[候选 OpenAPI](../api/README.md)。


## SEC-PASSWORD-01 · 密码恢复（自动化验收通过，本机回执待确认）

V126 为前向迁移，正式 JAR 的 `reset-password` 仅在 TTY 下进入独立 ConfigData 模式，不创建应用上下文或启动 Web/Flyway/业务调度。必须先正常升级并备份正确数据库；CLI 不会自动迁移。使用与部署相同的 profile 和私有 DB 配置。候选仅支持简单单主机 PostgreSQL JDBC URL、公有 schema、无 Hikari 数据源重写；不符合则拒绝，不擅自切换数据库。CLI 仅允许已有 ACTIVE OWNER，显示实际数据库/角色/服务端地址、要求输入库名、现有登录名、双次隐藏输入和 YES 确认。不得将密码放在命令参数、环境或日志。

```bash
java -jar apps/server/build/libs/merchivra-server.jar reset-password
# 在已运行、已升级的正确 Compose 项目中：
docker compose --env-file .env -f deploy/compose.yaml exec server java -jar /app/app.jar reset-password
```

候选 `POST /api/v1/auth/password` 使用现有 Session/CSRF、当前凭证及当前可读租户，仅针对自身账号，不接收目标 UUID。所有新密码须至少16 Unicode码点、UTF-8 最多72字节且不同于旧密码；BCrypt(12)。哈希、凭证版本和仅 UUID/版本/动作/时间的审计在同一事务更新。认证时捕获版本、登录成功时及后续已认证请求在 PostgreSQL 复核；旧版本/升级前缺版本的 Session 无效，本地与 Redis 不依赖全库清理。改密当前会话也失效，Redis 清理失败不得恢复旧授权；重置提交前已获准执行的在途请求不保证撤回。精确代码 `4ce3d6f3299afc08df8a921d205ff748f7051f25` [快 CI #47087845228](https://github.com/kunlong-luo/merchivra/actions/runs/47087845228) SUCCESS、[双模式专项 #47087845167](https://github.com/kunlong-luo/merchivra/actions/runs/47087845167) SUCCESS（attempt=2，local job 144190337124、Redis attempt=1 job 144188586241 均有完整真实 Chromium/HTTP/回滚/并发/旧会话/JAR TTY/审计 PASS）、[完整 A3 #47087845064](https://github.com/kunlong-luo/merchivra/actions/runs/47087845064) SUCCESS（attempt=1，7/7）。首次 local 浏览器 startup/unknown 的原因未证实；同 SHA 复跑成功，历史失败保留。仅证明隔离合成验收，不代表真实部署或生产批准。前面章节为历史首批实施记录。

Next 个人安全设置候选位于工作台顶栏，Owner 与可读员工均只能改自己的密码；Base UI Dialog、专用生成契约 `apps/web/openapi/personal-security.json`、现有 CSRF mutator 与身份缓存清除。改密成功直接回登录，不用旧 Cookie 再调用退出。专项隔离验收 `scripts/smoke_personal_password.py` 仅限指定 CI Compose 项目；完整 A3 与专项目标不代表真实部署验收。

CLI 候选还拒绝可能改变有效数据源的 Hikari/JSON/JNDI/自定义类型覆盖，并关闭独立进程库日志；不会打印 JDBC URL、异常或哈希。专项在 CI 用同一容器 JAR 及宿主 Java25 TTY、真实 Next/Chromium mobile/desktop 验证，均须复核当前 SHA 结果；禁止在业务库运行专项脚本。


### 本机开发管理员密码保存（维护者偏好：固定格式）

现有管理员 `admin` 的实际密码由维护者使用 CLI 设置一次，BCrypt 哈希存入数据库。为避免忘记，可在本机 Git 忽略的 `apps/server/config/private/dev.yml` 中保留自己的密码参考（不提交公开仓库；文件权限 600）：

```yaml
merchivra:
  bootstrap:
    username: admin
    password: <自行填写本机密码>
```

该字段只用于空库首次初始化；已有账号不会因 YAML 或重启而修改密码。需要恢复时使用本节的交互式 JAR 命令。不修改 PostgreSQL/Redis 连接密码。维护者随后明确要求 dev 公共 YAML 使用固定默认值，详见 application-dev.yml；这些值视为公开开发值，不得用于真实接入或生产，prod/test 安全边界不变。已有账号仍须通过 CLI 修改一次。

### 维护者本机验收与回执（当前唯一未完成条件）

先核对 [开发指南](../development.md) 和 [本机部署安全说明](../deployment/local-spark-db.md)。本机仍使用现有 dev / PostgreSQL 5432 / Next 3001→Spring 8081；不新增、清空或重建共享库、Redis 或账号。真实授权 OFF。先确认目标库/角色/schema、当前代码 SHA、已完成受控备份并验证可恢复；没有备份/授权时仅执行只读检查，不做密码变更。不得将 CI 专项或合成/破坏性脚本用于持久业务库。

1. 从 main 更新代码并确认工作树及 `git rev-parse HEAD`；沿用原有私有配置启动，确认 Flyway V126 已成功。正常登录现有 OWNER，另开独立浏览器会话登录同账号。
2. 网页安全设置：测试错误当前密码、两次输入不一致均拒绝；以本人批准的新强密码执行正常改密，确认回到登录页，另一旧会话刷新后拒绝，旧密码不能登录，新密码可登录。密码管理器私下保存密码，不发送任何密码。
3. 若本人批准执行真实恢复，先构建原生 JAR：`./apps/server/gradlew -p apps/server --no-daemon bootJar`。在普通交互终端使用与 dev 启动完全一致的私有配置，`java -jar apps/server/build/libs/merchivra-server.jar reset-password --spring.profiles.active=dev`；核对显示的实际库名/角色/服务端，先错误库名或取消确认验证不变更，再按提示执行已授权的正常恢复，确认新密码可登录且旧会话失效。无需用命令参数传递新密码。无需为了本机验收而开启共享 Redis Session；如实际启用，报告模式，隔离 CI 已覆盖两种模式。
4. 只读核对本次审计动作/凭证版本递增，不查询或输出密码哈希；不在真实库注入审计失败或构造并发破坏性用例。记录异常及实际操作范围，不把未执行项目写成 PASS。

回执字段：执行人（维护者）、日期、精确本地 SHA、dev/实际 Session 模式、备份及库身份核对 PASS/FAIL/NOT_RUN、网页改密/错误输入/旧会话失效/CLI 恢复/审计核对各自 PASS/FAIL/NOT_RUN、脱敏问题描述。仅提供状态，不提供密码、哈希、Cookie、CSRF token、真实业务数据。当前回执 NOT_RUN；维护者确认前 SEC-PASSWORD-01 不关闭，不领取 CFG-06。
