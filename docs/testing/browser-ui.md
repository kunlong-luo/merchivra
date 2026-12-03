
# TEST-005 · Optional responsive Chromium UI smoke (synthetic data)

> **现行执行状态（2026-11-08 / V109）**：这是 React 19 / Vite 8 与 Next.js 16 App Router **双前端**的合成数据 Chromium/CDP 冒烟（不是 Vue 测试）。自 V108 起，独立工作流不再在普通 PR / main TSX 推送时自动运行，而是 [集中里程碑回归](https://github.com/kunlong-luo/merchivra/actions/workflows/milestone-validation.yml) 调用或人工运行；[V108 已通过的基线](https://github.com/kunlong-luo/merchivra/actions/runs/42448160593)。下文旧的页面路径和截图示例为历史阶段信息；不等于真实 Amazon/浏览器无障碍认证。

Status: lightweight browser-based **layout smoke**, **not** production end-to-end
testing, browser accessibility certification, or a real Amazon integration.

## UI-QUALITY-01 · 空租户与长页导航视觉回归（2026-12-03）

当前正式 ERP 仅 Next.js；Vite 只保留 Pages 虚构展示/Vitest。候选 精确 UI 候选 `ce0e2295f5396988d1f9db9e01c587769e2d2b23` [快 CI #47094348532](https://github.com/kunlong-luo/merchivra/actions/runs/47094348532) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED），[Chromium #47094348541](https://github.com/kunlong-luo/merchivra/actions/runs/47094348541) SUCCESS（attempt=1，job 144211223862 实际 390/1440px `PASS UI-QUALITY`，截图 artifact 15712304518）；实际本机截图：经营总览无站点空状态、财务无站点仍展示不可用表单、采购表单全宽、导航/顶栏离开当前视口。源码核对确认 scroll:false、非固定顶栏、full-panel 固定最小高度、团队表单复用及财务无站点挂载；截图不足以证明侧栏消失的唯一根因。第一批修复 sticky shell、提交路由滚动归零、空状态 CTA、采购/财务响应式表单、实际 empty tenant Chromium 正反例；未更改后端/API/财务。下一动作：人工核对已生成截图及本机更新后的效果；按 [DESIGN](../../DESIGN.md) 完成11路由状态/视觉验收，不宣称已全量修复。

新增 existing CDP fixture `empty-tenant`，390/1440px 下验证经营总览紧凑空状态及配置入口、财务无站点不挂载录入表单、采购仓库表单双列/单列、桌面按钮非整行、长页滚动时顶栏与桌面导航位置、切换后 scrollY 归零，并生成截图。不得用这些 DOM 断言冒充人工审图、完整无障碍或真实数据库验收。原有业务轨迹保留；后续补全部11路由加载/空/错误/权限及桌面/移动密度矩阵。

## V212 / V15 Next.js hydration regression — 2026-11-23

V212 的首次 [完整 A3 #45169687230](https://github.com/kunlong-luo/merchivra/actions/runs/45169687230) 曾在 V15 团队页面出现 `V15 invite UI should exist`：Chromium 收到租户成员行后，Next App Router 导航或客户端 hydration 在紧邻的单次读取中短暂卸载了 `.team-workspace`，返回 `undefined`。组件 `apps/web/src/TeamWorkspace.tsx` 的邀请表单始终存在，**没有为了过关而删除或隐藏邀请功能，也没有删除浏览器权限检查**。

浏览器脚本改为在同一挂载的 `.team-workspace` 中**等待 V15 成员行和实际 `form.team-invite-form button[type=submit]` 同时存在**（原严格邀请可见性要求不降低），Next/Vite 路由加载后再截图与布局检查。最终 [V212 精确 SHA `921c2e2`](https://github.com/kunlong-luo/merchivra/commit/921c2e250ad4554349fb290e777c650b279fc259) 的 [完整 A3 #45170646128](https://github.com/kunlong-luo/merchivra/actions/runs/45170646128) **7/7 SUCCESS**，Chromium 浏览器任务通过。此修复是合成浏览器异步状态的测试稳定性修正，不涉及真实客户邀请令牌或本地登录 500 的根因修复。

## What runs

The standalone GitHub Actions workflow
[Optional Chromium responsive UI smoke](../../.github/workflows/browser-layout-smoke.yml)
uses Node 24, runner-provided headless Google Chrome, and the built-in WebSocket
client to drive Chrome's DevTools Protocol. It does **not** install Impeccable,
Playwright, Selenium, a browser npm dependency, or a dedicated server library.

The script [`scripts/smoke_browser_layout.mjs`](../../scripts/smoke_browser_layout.mjs)
builds its own localhost-only HTTP stub and exercises the built **React/Vite** frontend; the milestone workflow also starts **Next 16** and reruns the synthetic fixture there.
It returns explicit synthetic Session tenant, marketplace, Listing, Orders and
FBA responses. No actual login, SP-API, Seller OAuth, real secrets, external
browser target or production data is involved.

When passing, it checks:

- Login form and authenticated Core layout at 360, 390, 768 and 1280 CSS px;
  no page-level horizontal overflow under those viewport emulations.
- A real rendered Core table can receive keyboard focus; its horizontal
  overflow is contained locally on narrow screens. Login provides a skip link.
- Switch to Orders and FBA tables at 360px, asserting matching header/data
  column counts and the explicit **MOCK provenance** for Orders.
- Inventory uses distinct "未知" for absent quantity and `0` for observed zero.
- Full-page-viewport screenshots are generated for visual inspection and
  uploaded as a short-lived GitHub Actions artifact. **Passing automated
  checks does not mean somebody visually reviewed the screenshots.**

Run manually from the workflow page, or trigger when the workflow definition
changes. The normal Java/Vue CI remains quick and **does not** run browser
smoke on every push. With a locally installed Chrome and Node 24:

```bash
cd apps/web && npm ci && npm run build && cd ../..
CHROME_BIN=google-chrome node scripts/smoke_browser_layout.mjs apps/web/dist browser-smoke-artifacts
```

## Limits and follow-up

- Browser checks use deterministic mocked HTTP JSON; they cannot validate
  PostgreSQL, session cookies, CSRF, the real API response times or real seller
  authorization. The source flags remain `MOCK`/`UNVERIFIED`.
- Actual color-contrast measurements, screen-reader announcements, keyboard
  traversal across the complete navigation, 200% zoom, different engines,
  Android/iOS browsers, WCAG AA claims and manual screenshot signoff are still
  open tasks. This script only verifies explicitly coded layout and semantics.
- Do not add this to the default CI matrix until M3/M4 needs justify it.
- If Chrome or DevTools is unavailable in the runner, mark the workflow failed;
  never replace real browser validation with a claimed successful static check.


## Confirmed run · 2026-10-31

- [Completed successful Chrome 156 / Node 24 layout run](https://github.com/kunlong-luo/merchivra/actions/runs/41150873626), commit [fdff8d62](https://github.com/kunlong-luo/merchivra/commit/fdff8d62b4b6190882f3868413c8530cf341e804).
  GitHub Actions produced 11 PNG screenshots (artifact:
  [merchivra-synthetic-browser-screenshots](https://github.com/kunlong-luo/merchivra/actions/runs/41150873626#artifacts)).
  CJK Noto fonts were installed **only in the disposable CI runner** so that Chinese strings render as Chinese characters rather than missing-glyph squares. Nothing was added to the frontend lockfile.
- [Completed successful Java 25 Maven / Vue TypeScript-Vitest-Vite CI](https://github.com/kunlong-luo/merchivra/actions/runs/41150873629), same commit.
- Manual visual inspection of these CI screenshots confirmed readable Chinese at
  360px and 1280px, plus visible **table-local** overflow at 360px
  for Listing, Orders and FBA. The FBA screen shows `未知` separately from
  the observed reserved value `0`. The fixed Orders source is also asserted
  by the browser runner against synthetic `MOCK` rows, although hidden columns
  are reached via horizontal scrolling rather than in one screenshot.
- This constitutes **limited Chromium screenshot/layout review**; real
  keyboard traversal, screen reader, WCAG contrast, 200% zoom, Safari/Firefox,
  responsive performance and live backend Amazon checks still require
  separate acceptance and are not claimed completed.


UI-QUALITY-01 已核实精确代码 ce0e2295f5396988d1f9db9e01c587769e2d2b23 的 Chromium 日志包含 390/1440px 空财务、采购表单及 `PASS UI-QUALITY empty tenant, responsive business form, sticky navigation and committed route scroll`，截图 [运行产物](https://github.com/kunlong-luo/merchivra/actions/runs/47094348541#artifacts) 已上传，未人工审图；98 个 Vitest 文件通过、Next 编译/类型通过。公开 Pages #47094348553 SUCCESS 仅为演示，不等于 ERP 视觉验收。


### UI-QUALITY-01 第二批矩阵及截图审查

第二批 `dcee14af41ba3603d295c5bd3f5f1b6fa2e58a63` [快 CI #47095608071](https://github.com/kunlong-luo/merchivra/actions/runs/47095608071)、[Chromium #47095608066](https://github.com/kunlong-luo/merchivra/actions/runs/47095608066) 待核终态。已实际下载人工检查[首批截图](https://github.com/kunlong-luo/merchivra/actions/runs/47094348541#artifacts)（artifact 15712304518：经营总览/财务1440/390、采购1440/390、Core1280、团队360、运营360；桌面壳与引导正确，团队窄列折字/按钮拥挤、采购与运营首屏密度过低）。第二批修复团队局部滚动/邀请可用性、卖家配置入口、Core Owner/员工无站点分流、模拟同步404明确未启用、移动采购流程与运营卡片密度。新增360/768/1440/1920×11路由矩阵、Core 503/403与团队404负例，保留首批测试；采购/团队保留合成业务记录，非全空库。未改后端、权限、API、财务，未添加依赖。唯一下一动作：核对第二批精确快CI/Chromium实际 marker，下载并逐页人工检查新截图，按实证修复；补加载/有数据/权限与短桌面、200%缩放、键盘回归及本机签收。
矩阵需确认每个路由 committed view、唯一工作台、桌面 active nav、页面无横向溢出及对应模块就绪；团队360实际列宽和局部滚动。单独负例检查 Core 503/403 不展示创建站点表单、团队404不展示邀请表单；仍不代表所有模块全部业务状态、人工可访问性或真实环境验收。


### UI-QUALITY-01 第二批终态及平板追加修复

第二批 `dcee14af41ba3603d295c5bd3f5f1b6fa2e58a63` [快 CI #47095608071](https://github.com/kunlong-luo/merchivra/actions/runs/47095608071) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED），[Chromium #47095608066](https://github.com/kunlong-luo/merchivra/actions/runs/47095608066) SUCCESS（attempt=1，job 144215626442 实际44组 `ui-matrix`、`PASS UI-QUALITY-02`，artifact 15713490628）。已下载并人工查看44张矩阵首屏及团队表格/404、Core 503/403重点图：团队列宽/移动采购和运营密度改善，768顶栏折行、禁用Demo残留空选择器/提示仍有缺陷。追加 `380dfdb0ec5af11c5854f187273e0d7dbc28977b` 修复平板壳及禁用Demo控件，新增单行/边界及无无效控件断言；[快 CI #47096174248](https://github.com/kunlong-luo/merchivra/actions/runs/47096174248)、[Chromium #47096174244](https://github.com/kunlong-luo/merchivra/actions/runs/47096174244) 待核。仅前端，权限/API/财务/依赖不变。唯一下一动作：核对追加精确CI及新截图，完成有数据/加载/权限矩阵、短桌面/200%缩放/键盘及维护者本机签收；仍非全量验收。


### UI-QUALITY-01 第三批 · 采购目录优先与按需录入

第三批精确代码 `8b9433b1a97ba6b5ff7f923d4b9365ab9e7bd1be` [快 CI #47097218682](https://github.com/kunlong-luo/merchivra/actions/runs/47097218682) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED），[Chromium #47097218576](https://github.com/kunlong-luo/merchivra/actions/runs/47097218576) SUCCESS（job 144221273752 原始 `PASS UI-QUALITY`、`PASS UI-QUALITY-02`、`PASS UI-QUALITY-03`；artifact 15713329040）。复用 Base UI BusinessEntryDialog，采购仓库/供应商目录优先，新建操作按需弹窗；取消零写入、Escape焦点恢复、保存中不可关闭、403保留输入、成功刷新目录，合成接口精确三次显式提交；人工查看采购桌面/移动首屏、弹窗、403与成功首屏六图。仓库目录仍为现有最多200条加载结果，明确非全库总数；业务选择器仍服务器全库搜索。未改后端、权限、API、财务或依赖。上轮平板 `380dfdb0ec5af11c5854f187273e0d7dbc28977b` Chromium #47096174244 SUCCESS（artifact 15713866267，实际查看5张平板/禁用Demo重点图确认单行及无空选择器），快CI #47096174248 cancelled；纯文档 #47096326298 SUCCESS。下一动作：继续同一任务，将采购草稿及财务人工待核对录入按现有门禁重构为按需操作，检查复杂模块分组导航与统一样式，再补加载/有数据/权限、短桌面/200%缩放/键盘及本机签收。
浏览器真实交互为合成后端：初始不挂载输入，390px Escape 取消零写入、重新打开清空、保存 pending disabled、Escape 不关闭，403保留值，成功后目录数据实际刷新。1440/390表单几何断言及44组原有矩阵保留。成功截图为首屏，目录刷新结论取实际DOM断言，不声称真实数据库验收。


### UI-QUALITY-01 · 菜单与实际内容同步回归

维护者报告菜单切换右侧内容不更新；源码发现手动拦截路由、Core本地section、OAuth root query及FBA focus有冲突路径（未证实本机唯一根因）。修复原生 Next Link、以已提交路径为准、Core 按路由重建并受控 section、离开清理FBA焦点、OAuth root query一次性转 canonical connections、staff在core内切换只读tab。未改后端/API/依赖/授权。精确 `1dac3baf202fce741fe5b17791e585a9175ecd2b` [Chromium #47125151559](https://github.com/kunlong-luo/merchivra/actions/runs/47125151559) SUCCESS：生产预览及真实 next dev 直连同源（API经现有rewrite至隔离fixture）各26次1440/390连续可见菜单真实指针切换，共52次，原始双 `PASS UI-QUALITY-MENU`，URL/标题/选中项/核心表格、历史前后、OAuth离开、staff本地tab、文档不重载均通过；既有 UI-QUALITY-03 保留，artifact 15730359338。早期 #47124374005、#47124831532 生产通过但代理dev callback超时；直接访问dev复验成功，不证明用户本机已通过。#47125151290 快CI Java/Next PASS、PG18 SKIPPED、V108触发白名单失败；最新 `1082885880f5c74ab418993663ffbc2d77085a94` 仅同步精确路由/守卫触发规则及CI策略（不放宽门禁），[快CI #47125399853](https://github.com/kunlong-luo/merchivra/actions/runs/47125399853) SUCCESS、[Chromium #47125399850](https://github.com/kunlong-luo/merchivra/actions/runs/47125399850) in_progress（终态待核）。前轮文档快CI #47097775416 Node下载校验文件网络reset，非产品缺陷。唯一下一动作：核对最新精确CI、维护者 pull/restart dev 后正常菜单切换回执，仍异常取脱敏URL/右侧标题及控制台错误；确认后继续采购草稿/财务录入，其他视觉验收仍待。


### UI-QUALITY-01 · 业务页面职责分离

维护者反馈 `/core`、`/catalog`、`/orders` 内容相同。源码确认 Owner core/catalog 默认 listings，同一 CoreWorkspace 在无站点时重复挂载 SellerSetup。`c53cf8f726311011b56e5e3a13909e50d26aad87` 独立 Owner CoreSetupWorkspace（站点目录/店铺配置/审计/隔离Mock工具），专属 catalog/orders/inventory 不再挂载配置/跨模块tab，按需加载原有表与业务工具，正式订单同步仅订单页，空站点独立标题和配置CTA，Staff原受限core本地tab保留。后端/API/权限/依赖/财务门禁未变。`511f686e69be476fe590722af8e6e2c438fc682d` 补prod/dev同一会话空库菜单真实点击、内容互斥、配置CTA；原有测试迁到相应业务路由、保留实际表格/来源/同步等正反例。前序 [#47212179277](https://github.com/kunlong-luo/merchivra/actions/runs/47212179277)、[#47212346702](https://github.com/kunlong-luo/merchivra/actions/runs/47212346702) 均在inventory断言失败，核对FbaInboundPanel/ReplenishmentWorkspace仍合法使用core-tools CSS类，非配置区重复；修复专属data-setup-tools选择器。最新精确 `bb59da1104e839d52db9cb76f39daf68df72d27e` [快CI #47212497269](https://github.com/kunlong-luo/merchivra/actions/runs/47212497269) in_progress（终态待核）（完整PG18按快CI跳过），[Chromium #47212496705](https://github.com/kunlong-luo/merchivra/actions/runs/47212496705) in_progress（终态待核）。前轮导航精确 1082885880f5c74ab418993663ffbc2d77085a94 [Chromium #47125399850](https://github.com/kunlong-luo/merchivra/actions/runs/47125399850) SUCCESS、纯文档 #47125800400 SUCCESS。新页面仍需精确回归和维护者本机核对，不提前VERIFIED；下一动作核实CI，处理实际失败，再继续采购草稿/财务按需录入。
