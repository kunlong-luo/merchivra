> **UI-PROTOTYPE-01 · 2026-12-04 维护者已批准原型准入（非视觉签收）**：见[DEC-PD-02](docs/governance/decision-register.md)，唯一功能/菜单合同见[页面总纲](docs/design/navigation-and-page-states.md)，执行顺序见[现行计划](docs/roadmap/current-plan.md)。首发P0优先、P1随后、FIN-L P2隐藏；未批准财务/安全/真实授权保持UNKNOWN/阻断，原型另签后才能正式Next重构。下文旧视觉规则与UI-QUALITY-01证据按历史范围保留，后者暂缓，不是当前任务。

**中文导航命名（维护者 2026-12-04）**：一级和二级菜单统一使用简短、常用、易念的四个汉字；页面ID、路由、权限、英文翻译、业务术语不受字符数限制。唯一候选菜单字典及PD-NAV-01见 [导航与页面状态](docs/design/navigation-and-page-states.md) 第二十三轮表，禁止在不同组件复制或自行改名；页面标题可按业务限定，菜单/面包屑/导航搜索必须使用同一本地化key。原型确认后再落实代码及键盘、响应式、语言切换、真实路由内容回归。

# Merchivra · UI Design System

> **当前设计系统（V191 / 2026-11-21）**：A+B 已应用于 React 19 / **Next.js 16.4.5 默认本地工作台**，组件采用 Base UI、TanStack Table、Orval。前端唯一包管理器为 pnpm 12.23.0，Vite 只用于 Pages 虚构展示和测试工具链，旧 ERP 已退役。Next 左侧导航隐藏滚动条轨道/滑块但保留原生滚动与焦点可达性。下文 V99/V100/V109 迭代内容保留历史时态；可对照 [当前事实基线](docs/current-status.md)、[现行 P0](docs/roadmap/current-plan.md) 与 [V191 合成 A3](https://github.com/kunlong-luo/merchivra/actions/runs/44882890834)。真实财务核销与生产 #104 仍 NO-GO。

Status: 2026-10-31 manual implementation of public design-review methods (Impeccable-inspired). **Impeccable is not installed or executed.** Reference: https://impeccable.style/docs/audit/ and https://impeccable.style/docs/polish/.

## UI-QUALITY-01 · 2026-12-03 真实本机反馈（暂缓，历史验收证据）

精确 UI 候选 `ce0e2295f5396988d1f9db9e01c587769e2d2b23` [快 CI #47094348532](https://github.com/kunlong-luo/merchivra/actions/runs/47094348532) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED），[Chromium #47094348541](https://github.com/kunlong-luo/merchivra/actions/runs/47094348541) SUCCESS（attempt=1，job 144211223862 实际 390/1440px `PASS UI-QUALITY`，截图 artifact 15712304518）；实际本机截图：经营总览无站点空状态、财务无站点仍展示不可用表单、采购表单全宽、导航/顶栏离开当前视口。源码核对确认 scroll:false、非固定顶栏、full-panel 固定最小高度、团队表单复用及财务无站点挂载；截图不足以证明侧栏消失的唯一根因。第一批修复 sticky shell、提交路由滚动归零、空状态 CTA、采购/财务响应式表单、实际 empty tenant Chromium 正反例；未更改后端/API/财务。下一动作：人工核对已生成截图及本机更新后的效果；按 [DESIGN](DESIGN.md) 完成11路由状态/视觉验收，不宣称已全量修复。

不再把仅编译/无横向溢出/操作流程通过视为视觉通过。每个已认证模块必须验证导航固定、当前项可见、路由切换滚动归零、空状态有行动且无不可用表单、标签与控件统一、表单列宽合理、按钮不无谓全宽、表格局部滚动、可读字号和间距、加载/错误/权限状态区分。逐页截图签收（桌面1440/1920、平板768、移动360/390、短视口与200%缩放），明确自动化/人工范围；保留业务来源、未核验、币种、权限和财务边界。版本号、内部工程术语移入帮助或可展开证据，不删必要业务状态。首批自动化及上述8张重点截图已人工查看；不是本机验收。第二批 `dcee14af41ba3603d295c5bd3f5f1b6fa2e58a63` [快 CI #47095608071](https://github.com/kunlong-luo/merchivra/actions/runs/47095608071)、[Chromium #47095608066](https://github.com/kunlong-luo/merchivra/actions/runs/47095608066) 待核终态。已实际下载人工检查[首批截图](https://github.com/kunlong-luo/merchivra/actions/runs/47094348541#artifacts)（artifact 15712304518：经营总览/财务1440/390、采购1440/390、Core1280、团队360、运营360；桌面壳与引导正确，团队窄列折字/按钮拥挤、采购与运营首屏密度过低）。第二批修复团队局部滚动/邀请可用性、卖家配置入口、Core Owner/员工无站点分流、模拟同步404明确未启用、移动采购流程与运营卡片密度。新增360/768/1440/1920×11路由矩阵、Core 503/403与团队404负例，保留首批测试；采购/团队保留合成业务记录，非全空库。未改后端、权限、API、财务，未添加依赖。唯一下一动作：核对第二批精确快CI/Chromium实际 marker，下载并逐页人工检查新截图，按实证修复；补加载/有数据/权限与短桌面、200%缩放、键盘回归及本机签收。

## Product and users

An open-source, self-hosted Amazon Seller ERP for operations staff. Prioritize operator comprehension, predictable decisions and traceability over decorative visuals. The current product has an authenticated tenant-scoped **Core** workbench plus separate fictional **Demo/Mock** pages. Never imply that mocked metrics are real, that connected API means connected Amazon, or that an unavailable finance metric equals zero.

## Visual foundation

- Existing brand: sober midnight/navy sidebar, cool-blue interactive accent, clear white data surfaces, pale gray canvas. Avoid gradients on every card, glassmorphism, giant empty hero banners, stacked nested cards and ornamental status chips.
- Type: native UI Chinese + Latin stack. Page title 26–35px; section heading 16px; body 13–14px; tables 12px. Numeric financial/quantity cells use tabular numerals; status uses text **plus** color.
- Spacing: 4/8/12/16/24/32px rhythm, 8–12px corner radius, very subtle shadow, borders separating tables. Apply `--ui-*` tokens in `apps/web/src/style.css` when touching existing declarations.
- Semantics: distinguish `0`, unknown, missing, pending authorization, stale and Mock. Never convert missing values to zero. Keep currency per Marketplace.
- Color: interactive blue is not used to suggest verified Seller connection. The green connectivity dot in the top bar only indicates **API health**, not Amazon.
- Density: ERP data tables must remain scannable; avoid inflated paddings, oversized feature cards, and hardcoded row heights. Numeric columns line up visually.

## Interaction and state rules

- Keyboard: all interactive controls need visible `:focus-visible`, explicit accessible labels, and a skip-to-content link for authenticated pages. Do not hide focus outlines.
- Empty/loading/error states are distinct and say what actually happened. Error feedback uses `role=alert`; operations that succeed use `role=status` without printing secrets.
- Buttons: primary action only for the current task; destructive operations require clear outcomes; disabled means genuinely unavailable. Touch controls target 40–44px where possible; avoid horizontal page scrolling, allowing **table-local** horizontal scroll if needed.
- Respect `prefers-reduced-motion`; transitions are enhancements, not required to interpret system state.
- Never blur the trust boundary of the Core workbench (session-verified tenant resources) versus Mock fictional datasets. Sidebar environment copy must follow active view.
- Make navigation/task hierarchy explicit: selected view, selected Marketplace and currently selected Core data subtype. Label each filter in text; do not rely on an icon.
- Preserve existing React 19 + TypeScript source, real auth/session, CSRF, API contracts, field semantics and test behaviors. V99 introduces a Next.js 16.4.5 App Router bridge without cutting over the Vite production site until verified.

## Reviewed 2026-10-31

Code-only design review, **not** a browser screenshot inspection or automated Impeccable detector run.

| Finding | Severity | Change |
|---|---|---|
| Sidebar always says local Demo even when viewing session-scoped Core | High | Copy now tracks active view; API health explicitly labeled |
| No keyboard skip-to-main action | Medium | Added skip link and focusable main target |
| Low-contrast secondary text, table headers and status pills | Medium | Raised contrast and standardized information hierarchy |
| Mobile touch areas and narrow-page header could be clearer | Medium | 40–44px controls, adaptive topbar and wrapped heading actions |
| No consistent keyboard focus / reduced-motion handling | Medium | Unified focus indicator and reduced-motion CSS |
| No common visual design guidelines for agents | Medium | This document plus AGENTS.md guardrails |

## Acceptance checks

Run `pnpm install --frozen-lockfile`, `pnpm run build` and the existing Vitest/typecheck workflow. At M3/M4, manually check at 360/390/768/1280px, keyboard traversal, screen-reader descriptions, zoom to 200%, dark-mode expectations and browser screenshots; **these manual checks have not been completed in this pass**. Do not claim real Lighthouse or WCAG AA verification based solely on code changes.

## Working without an Impeccable plugin

Read the publicly available `critique`, `audit`, `typeset` and `polish` documentation for techniques, then inspect existing components and commit small changes through normal repo tools. Do **not** install npm packages, import Impeccable hooks or ship Impeccable binaries/assets unless the maintainer explicitly opts in. Changes must remain reviewable in a normal Git diff.


## Iteration 2 · Core workbench (2026-10-31)

Second manual code audit using the public Impeccable audit/polish criteria (no Impeccable runtime or detector run):

- P1 · Core Orders had seven table headers but only six body cells: the **Source** cell was missing and timestamps appeared under the wrong header. Fixed the column alignment and explicit MOCK/UNVERIFIED provenance.
- P1 · "No connected Marketplace" wrongly described an initial **unconfigured** tenant. The onboarding state now asks for local shop and Marketplace configuration, while explicitly noting that this is not Amazon authorization.
- P2 · Local shop form and Mock replay overshadowed the read-only data task. Data is now first when a site exists, with setup/replay in native keyboard-accessible `details`. Initial tenant onboarding continues to show the setup form directly.
- P2 · Introduced on-page-only search for loaded Listing / Order / FBA rows with visible `filtered / loaded` counts. At that 2026-10-30 stage, filtering was client-side over the first 50 server rows. This is **historical**; current Core Orders/Listing/FBA use server-side keyset retrieval. Query resets on Marketplace or category change.
- P2 · Loading, empty, no-match, error/retry feedback now distinguishes upstream availability from missing records. Unknown FBA quantity remains unknown; statuses retain unrecognized upstream codes rather than inventing meanings.
- P2 · Added table-local keyboard scroll, text status labels, FBA mock-page progress, semantic column headers, and a proper setup audit loading state. Tests cover pure filtering and provenance/time formatting.

**Historical iteration-2 acceptance note (superseded):** current quick CI uses React 19, TypeScript/Vitest/Vite and Next typecheck; [V108 full milestone](https://github.com/kunlong-luo/merchivra/actions/runs/42448160593) runs both React/Vite and Next Chromium synthetic screenshots. Manual keyboard, screen-reader and WCAG acceptance are still pending.


## Iteration 3 · Responsive CSS and Chromium smoke (2026-10-31)

- Core, Seller Setup, Sandbox and Demo table containers are keyboard-focusable
  and explicitly labelled. All column header cells have `scope="col"`.
  Native table semantics are retained; Core category selectors remain buttons
  with `aria-pressed` instead of incorrectly claiming WAI tab keyboard behavior.
- At 360/390px, the Core table uses local horizontal scrolling; the full
  page should not overflow. Controls remain readable and touchable.
- New opt-in [TEST-005](docs/testing/browser-ui.md) checks real Chrome-rendered
  login/Core layouts at 360, 390, 768 and 1280 CSS pixels, table column counts,
  source labels and UNKNOWN vs zero. It captures screenshots for manual review.
  The test uses only localhost fixtures and Chrome installed on the runner;
  no Impeccable/Playwright install or live Amazon/network Seller data.
- Treat screenshot capture and CDP assertions as a **limited UI smoke**, not
  manual aesthetic approval, 200% zoom, WCAG, assistive-technology or
  cross-browser acceptance. Only claim passing after a completed workflow run.


## Verified acceptance · Responsive Chromium smoke, 2026-10-31

The [TEST-005 browser smoke](docs/testing/browser-ui.md) successfully ran
against the then-current frontend build under Chrome 156 on GitHub Actions
([Chrome run](https://github.com/kunlong-luo/merchivra/actions/runs/41150873626) /
[fast CI](https://github.com/kunlong-luo/merchivra/actions/runs/41150873629)).
Generated 360/390/768/1280 synthetic UI captures were saved as workflow
artifacts. The 360px Listing, Orders and FBA table-region screenshots and
1280px Listing view have been manually inspected for visible Chinese copy and
layout/scroll boundaries. Noto CJK fonts exist **in the test runner only**.

This is a small, actual browser-based acceptance step, not completion of a
multi-browser matrix, screen-reader assessment, focus order review or WCAG AA.


## V10 · Operations triage workspace (2026-10-31)

New left-nav "运营自动化" sits beside Core data instead of the fictional
Commerce Intelligence pages. It provides compact rule counts, an explicit
manual scan, a text- and source-labelled table, action feedback and an audit-safe
triage state transition. It does not imply Amazon real data or automatic writes.

Chrome synthetic navigation to this page and layout at 360px passed:
[run 41151964910](https://github.com/kunlong-luo/merchivra/actions/runs/41151964910).
The browser checks only explicitly exercised DOM rules; screen-reader,
multi-browser and full keyboard path acceptance remain pending.

## 2026-10-31 React implementation

Component framework is React TSX (React 19.3), replacing Vue SFC. Preserve existing semantic class names, layout, 360px mobile tables, labels, source-origin indicators and CSRF-backed actions. Historical Vue-specific guidance is superseded. See [React ADR](docs/architecture/react-migration-2026-10-31.md).

## V99 · A+B 视觉系统与 Next.js 迁移纪律（2026-11-07）

已选择 A+B：A 的企业级、高信息密度工作台结构 + B 的精致留白、视觉层级与轻量组件质感。设计基础以已交付的 Penpot 兼容 SVG 原型包为参考，不要求先生成 Penpot/Figma 可交互原型即可实施代码。

Next.js 初期 **仅作为迁移试运行 App Router**，复用真实 `src/Root.tsx`、`src/App.tsx` 和已实现的 React 业务模块，而非再做一套没有真实 API 的假页面。Next 专属样式见 `apps/web/app/design-system.css`；测试通过前不得直接覆盖 Vite 生产和 GitHub Pages 静态演示。

品牌令牌：导航 `#14243B`、主操作 `#315FEA`、画布 `#F6F8FC`、表面 `#FFFFFF`、边框 `#E5EBF3`、正文 `#1A2A40`、成功 `#159F78`、警告 `#C7820B`、风险 `#DA5362`。卡片半径约 14px，间距按 4/8/12/16/24/32px，数据表保留分页、行操作和出处/状态，避免装饰性巨卡损害操作密度。

**金融和来源守则高于视觉设计**：未知 ≠ 0；原币不混算；MANUAL_UNVERIFIED 不表示银行到账；静态公开演示不能加载业务 API/真实 Session；Amazon Seller OAuth/远程写入仍维持禁用。

每次页面迁移需做真实 Next TS/生产编译、服务端路由 HTTP 200/404、登录会话/CSRF 代理测试和关键业务截图比较；这些门槛未达成前不得宣称生产 Next 全量替换。

## V100 · Next A+B real workbench routing and layout

Next App Router now groups navigation into 经营与商品 / 供应链与对账 /
协作与设置; operators see real source-labelled PostgreSQL data instead
of mock Gateway samples for Orders, Catalog and FBA. Selected route,
browser navigation, keyboard focus, table-local scroll and mobile header
must remain comprehensible. A+B CSS is scoped to `.next-workbench`;
the legacy Vite and public static Pages visuals remain separate.


### UI-QUALITY-01 第二批终态及平板追加修复

第二批 `dcee14af41ba3603d295c5bd3f5f1b6fa2e58a63` [快 CI #47095608071](https://github.com/kunlong-luo/merchivra/actions/runs/47095608071) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED），[Chromium #47095608066](https://github.com/kunlong-luo/merchivra/actions/runs/47095608066) SUCCESS（attempt=1，job 144215626442 实际44组 `ui-matrix`、`PASS UI-QUALITY-02`，artifact 15713490628）。已下载并人工查看44张矩阵首屏及团队表格/404、Core 503/403重点图：团队列宽/移动采购和运营密度改善，768顶栏折行、禁用Demo残留空选择器/提示仍有缺陷。追加 `380dfdb0ec5af11c5854f187273e0d7dbc28977b` 修复平板壳及禁用Demo控件，新增单行/边界及无无效控件断言；[快 CI #47096174248](https://github.com/kunlong-luo/merchivra/actions/runs/47096174248)、[Chromium #47096174244](https://github.com/kunlong-luo/merchivra/actions/runs/47096174244) 待核。仅前端，权限/API/财务/依赖不变。唯一下一动作：核对追加精确CI及新截图，完成有数据/加载/权限矩阵、短桌面/200%缩放/键盘及维护者本机签收；仍非全量验收。


### UI-QUALITY-01 第三批 · 采购目录优先与按需录入

第三批精确代码 `8b9433b1a97ba6b5ff7f923d4b9365ab9e7bd1be` [快 CI #47097218682](https://github.com/kunlong-luo/merchivra/actions/runs/47097218682) SUCCESS（Java/Next/Compose PASS、PG18 SKIPPED），[Chromium #47097218576](https://github.com/kunlong-luo/merchivra/actions/runs/47097218576) SUCCESS（job 144221273752 原始 `PASS UI-QUALITY`、`PASS UI-QUALITY-02`、`PASS UI-QUALITY-03`；artifact 15713329040）。复用 Base UI BusinessEntryDialog，采购仓库/供应商目录优先，新建操作按需弹窗；取消零写入、Escape焦点恢复、保存中不可关闭、403保留输入、成功刷新目录，合成接口精确三次显式提交；人工查看采购桌面/移动首屏、弹窗、403与成功首屏六图。仓库目录仍为现有最多200条加载结果，明确非全库总数；业务选择器仍服务器全库搜索。未改后端、权限、API、财务或依赖。上轮平板 `380dfdb0ec5af11c5854f187273e0d7dbc28977b` Chromium #47096174244 SUCCESS（artifact 15713866267，实际查看5张平板/禁用Demo重点图确认单行及无空选择器），快CI #47096174248 cancelled；纯文档 #47096326298 SUCCESS。下一动作：继续同一任务，将采购草稿及财务人工待核对录入按现有门禁重构为按需操作，检查复杂模块分组导航与统一样式，再补加载/有数据/权限、短桌面/200%缩放/键盘及本机签收。
设计规则：默认展示目录/表格、查询和主要操作入口；短录入使用可复用 Dialog，局部错误、待保存状态、成功回执、焦点恢复和窄屏单列必须有证据。禁止将取消当作写入或把未核对来源伪装成实际财务记录。此次尚未改造采购草稿、财务表单及全部复杂子页面；弹窗和主页面按钮主题仍须统一。


### UI-QUALITY-01 · 菜单与实际内容同步回归

维护者报告菜单切换右侧内容不更新；源码发现手动拦截路由、Core本地section、OAuth root query及FBA focus有冲突路径（未证实本机唯一根因）。修复原生 Next Link、以已提交路径为准、Core 按路由重建并受控 section、离开清理FBA焦点、OAuth root query一次性转 canonical connections、staff在core内切换只读tab。未改后端/API/依赖/授权。精确 `1dac3baf202fce741fe5b17791e585a9175ecd2b` [Chromium #47125151559](https://github.com/kunlong-luo/merchivra/actions/runs/47125151559) SUCCESS：生产预览及真实 next dev 直连同源（API经现有rewrite至隔离fixture）各26次1440/390连续可见菜单真实指针切换，共52次，原始双 `PASS UI-QUALITY-MENU`，URL/标题/选中项/核心表格、历史前后、OAuth离开、staff本地tab、文档不重载均通过；既有 UI-QUALITY-03 保留，artifact 15730359338。早期 #47124374005、#47124831532 生产通过但代理dev callback超时；直接访问dev复验成功，不证明用户本机已通过。#47125151290 快CI Java/Next PASS、PG18 SKIPPED、V108触发白名单失败；最新 `1082885880f5c74ab418993663ffbc2d77085a94` 仅同步精确路由/守卫触发规则及CI策略（不放宽门禁），[快CI #47125399853](https://github.com/kunlong-luo/merchivra/actions/runs/47125399853) SUCCESS、[Chromium #47125399850](https://github.com/kunlong-luo/merchivra/actions/runs/47125399850) in_progress（终态待核）。前轮文档快CI #47097775416 Node下载校验文件网络reset，非产品缺陷。唯一下一动作：核对最新精确CI、维护者 pull/restart dev 后正常菜单切换回执，仍异常取脱敏URL/右侧标题及控制台错误；确认后继续采购草稿/财务录入，其他视觉验收仍待。
设计规范：禁止独立的Next菜单选中状态覆盖已提交路径；Core真实数据区须与路由/选中tab一致。Staff本地受权tab不跳Owner路径。生产preview与next dev实际菜单旅程均须验证，不能用直接URL矩阵代替。

### UI-QUALITY-01 · 业务页面职责分离

维护者反馈 `/core`、`/catalog`、`/orders` 内容相同。源码确认 Owner core/catalog 默认 listings，同一 CoreWorkspace 在无站点时重复挂载 SellerSetup。`c53cf8f726311011b56e5e3a13909e50d26aad87` 独立 Owner CoreSetupWorkspace（站点目录/店铺配置/审计/隔离Mock工具），专属 catalog/orders/inventory 不再挂载配置/跨模块tab，按需加载原有表与业务工具，正式订单同步仅订单页，空站点独立标题和配置CTA，Staff原受限core本地tab保留。后端/API/权限/依赖/财务门禁未变。`511f686e69be476fe590722af8e6e2c438fc682d` 补prod/dev同一会话空库菜单真实点击、内容互斥、配置CTA；原有测试迁到相应业务路由、保留实际表格/来源/同步等正反例。前序 [#47212179277](https://github.com/kunlong-luo/merchivra/actions/runs/47212179277)、[#47212346702](https://github.com/kunlong-luo/merchivra/actions/runs/47212346702) 均在inventory断言失败，核对FbaInboundPanel/ReplenishmentWorkspace仍合法使用core-tools CSS类，非配置区重复；修复专属data-setup-tools选择器。最新精确 `bb59da1104e839d52db9cb76f39daf68df72d27e` [快CI #47212497269](https://github.com/kunlong-luo/merchivra/actions/runs/47212497269) in_progress（终态待核）（完整PG18按快CI跳过），[Chromium #47212496705](https://github.com/kunlong-luo/merchivra/actions/runs/47212496705) in_progress（终态待核）。前轮导航精确 1082885880f5c74ab418993663ffbc2d77085a94 [Chromium #47125399850](https://github.com/kunlong-luo/merchivra/actions/runs/47125399850) SUCCESS、纯文档 #47125800400 SUCCESS。新页面仍需精确回归和维护者本机核对，不提前VERIFIED；下一动作核实CI，处理实际失败，再继续采购草稿/财务按需录入。
Owner 的核心业务数据负责基础资料，不再复制商品目录；独立订单、商品、FBA页面只展示本模块专有业务及来源提示。无站点仅展示本模块引导和跳转，不复制配置表单。公共CSS类不能作为业务模块唯一识别标记。Staff权限及本地tab保持。

## UI-PROTOTYPE-01 · 设计系统与高保真原型工作基线（DS-01 初稿待评审）

首批设计成果见 [DS-01 v0.1 高保真原型](docs/design/prototypes/ds-01/merchivra-ds-01.html)和[评审证据](docs/design/prototypes/ds-01/evidence.md)。统一 token 候选采用冷灰画布 #F2F5F9、白色表面、深蓝导航 #14283F、主操作蓝 #224FC3，系统 CJK 字体与等宽数字，间距 4/8/12/16/24/32 px，圆角 6/10/16 px，桌面表格行高 56 px。以桌面 Web 为主，在同一页面复核窄屏布局。生产 CSS 迁移以视觉签收为前提。

原型的「设计系统」页可直接打开各模板的实际示例，并从「页面状态样板」切换四个经营页面的九种状态。状态样板复用正式评审页的提示组件，可就地操作错误恢复，也可打开对应状态的完整页面。模板复用布局与交互，页面按合同提供字段、来源、权限和动作。

| 模板 | 已使用页面 | 复用部分 |
|---|---|---|
| 分析工作台 | 经营看板、利润总览 | 指标区、分区面板、带状态或操作的提示行 |
| 记录列表与详情 | 全部订单、采购订单；看板最近订单复用记录列表 | 筛选、分页、桌面表格、手机卡片、详情抽屉 |
| 服务状态面板 | 实例管理 | 区块标题、服务状态行、总体状态，置于独立实例壳 |

页面、侧栏、抽屉和溢出表格共享滚动条样式。浅色工作区和深色导航分别使用有对比度的轨道与滑块，高对比度模式交给系统配色。保留浏览器的滚动行为及键盘、触屏操作。

#### 复用组件与页面接入

| 组件 | 共用行为 | 页面提供 |
|---|---|---|
| 摘要面板、指标卡、状态行 | 一致的标题层级、说明、状态和操作位置 | 指标口径、原币、来源范围及允许的回钻 |
| 响应式记录列表 | 从同一组记录生成带列头的桌面表格和手机卡片，末列金额右对齐 | 列顺序、窄屏优先字段、详情入口、分页和筛选条件 |
| 下拉选择 | 共用外观、选项渲染和选中态，保留可访问名称、键盘操作和表单校验 | 可选值及其本地化标签、初始值、必填与不可用条件 |
| 状态面板 | 全页异常和列表空结果共享标题、说明及恢复动作。错误用警报语义，加载标记忙碌 | 区分未配置、无数据、无匹配、无权限和来源受限，提供适用的恢复动作 |
| 详情抽屉、确认弹窗 | 共用标题、关闭、Esc 和焦点回归。详情抽屉从金额摘要进入分区，操作条停靠在底部，窄屏显示同一套内容 | 业务字段、来源证据、权限判断、金额口径与操作确认文案 |

接入页面时，先从[页面总纲](docs/design/navigation-and-page-states.md)找对应合同，再选择模板并核对桌面表格与手机卡片的主操作和必读字段。页面的来源、权限、财务语义以各自合同为准。DS-01 在单个离线 HTML 内组织组件函数，浏览器可从文件系统直接打开；正式 Next 组件映射按[现行计划](docs/roadmap/current-plan.md)执行。

评审入口记录页面、预览状态及证据位置。下载评审意见时附上页面合同、地址片段、语言和视口宽度，方便复现布局或状态问题。片段格式见 [DS-01 本地评审路径](docs/design/prototypes/ds-01/evidence.md#本地评审路径)，回归命令和维护者回执见 [可重复验收](docs/design/prototypes/ds-01/evidence.md#可重复验收)。

### 现有组件与token审查

精确基线 `50e991d043112a0b5c2644cee6c851efc1d03091`：实际读取 [package.json](apps/web/package.json)、[Next layout](apps/web/app/layout.tsx)、[旧样式](apps/web/src/style.css)、[Next design-system.css](apps/web/app/design-system.css)、[视觉覆盖](apps/web/src/visual-refresh.css)、[导航](apps/web/src/components/NextWorkbenchNavigation.tsx)、[业务录入弹窗](apps/web/src/components/BusinessEntryDialog.tsx)。Next样式顺序style.css → design-system.css → visual-refresh.css，存在--ui-*、--mv-*、--mv2-*三组token及重复响应式覆盖；例如交互蓝#245f9f/#315fea/#365be8、canvas #f3f6fa/#f6f8fc/#f4f6f9。此为静态CSS声明，未测实际computed style、视觉对比或全部组件状态。目标统一语义token映射，而非继续追加第四套覆盖；待视觉稿确认才迁移代码。复用Next16/React19/TypeScript、Base UI 1.9.0 Dialog/Select及可用原语、TanStack Query/Table、Lucide、Orval/Zod与原生语义HTML；不引入Vue、额外框架、外部字体或未批准付费依赖。现导航11 view，不冒称71页已实现。

### 首批设计产物与标准

| 产物 | 必须包含 |
|---|---|
| 统一视觉规范板 | A+B专业、克制、数据优先；统一canvas/surface/text/border/accent/focus与success/warning/danger/unknown/disabled语义；字阶、字重、数字等宽、4/8/12/16/24/32间距、圆角、表格密度、对比度候选；颜色不单独传达状态 |
| App shell与组件样板 | 独立实例壳/经营壳；15组菜单、固定活动租户与授权店铺/站点、面包屑、单h1、主操作、顶部固定及侧栏独立滚动；移动导航抽屉、键盘focus/ESC、长中文/英文；可复用按钮、筛选、表格、分页、状态标识、详情抽屉、表单、确认/审批及反馈 |
| 首批代表性高保真设计 | DASH经营看板（W）、ORD全部订单（L+D）、PO-O采购订单（L+录入/独审）、PROF利润总览（W+来源/缺项回钻）；正常/无数据/未配置/加载/错误/无权/部分/过期适用分支，体现各页独立职责与同scope深链；仅虚构示例，实际利润NULL/未知 |
| 可审查交付 | 可打开的实际视觉稿及组件/交互可审查原型；保留pageId/PD/FR链接、版本及截图；1440桌面为基准，1920/768/360/390、短桌面和200%缩放、键盘/焦点/读屏另验；交付方式允许直接设计稿或隔离合成交互原型，不强制Figma/Penpot，不混入业务代码与认证ERP |

视觉方向、具体色板、布局尺寸及原型媒介均为待评审设计选择；无真实数据、网络调用、登录或写入能力，不覆盖用户实际应用。原型中对N/X和未签决策展示禁用/未知/待批准，不以视觉假装权限生效；未知金额不可写0或伪造增长率。完整原型交付及逐页视觉签收遵循现行计划，不在本节维护任务队列。
