# Merchivra — evidence-first Amazon Seller ERP

**Open-source, self-hosted, pre-alpha ERP.** Its central goal is **auditable, complete SKU/order/period net profit**, not a plausible-looking profit number with missing costs. The project is usable for **isolated development and synthetic tests only**; it is **not approved for production**.

**Verified baseline (2026-11-24).** Java 25, Spring Boot 4.1.2, **Gradle** (no Maven), PostgreSQL 18/Flyway; React 19, **Next.js 16.4.5** App Router, Node 24 and **pnpm 12.23.0 only** (not npm). Next.js is the sole authenticated ERP frontend. Vite is retained only for synthetic GitHub Pages and test tooling.

- Independent maturity: see the [current assessment](docs/current-status.md) and [score history](docs/governance/project-scorecard-v231-2026-11-24.md). Not a production-readiness percentage.
- **True profit is not verified**: `realizedNetProfit=null`; Amazon Seller/Ads live OAuth is **OFF**; independent bank, freight, customs, WMS and refund COGS evidence plus G1/DEC accounting approval are missing. Production [#104](https://github.com/kunlong-luo/merchivra/issues/104) remains **NO-GO**.

[简体中文](README.zh-CN.md) · [Actual status](docs/current-status.md) · [Current P0 plan](docs/roadmap/current-plan.md) · [Documentation index](docs/README.md) · [Development](docs/development.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

## Current maintainer scope

As confirmed on 2026-12-02: personal self-hosted use, one US store, FBA + FBM, up to 100 SKUs and 100 orders/day as a planning range, not a hard limit or verified SLO. Prioritize actual operational and profit workflows, not commercial SaaS infrastructure. Retain tenant boundaries, independent role/accounting review and all security gates. Updated 2026-12-03: reuse only the existing `merchivra` database and one Redis at 6379 for native operation, using the default `dev` Spring profile (test is disposable; prod is a gated deployment configuration). Audit and back up existing data before real integration; synthetic/destructive tests use disposable databases only. Do not delete or merge historical data. See [development](docs/development.md) and [private integration](docs/integrations/private-seller-import.md). Production remains NO-GO.

Current operating requirements: China sourcing in CNY/USD, ocean freight FBA, US 3PL FBM, dual USD/CNY reporting, Ads, PingPong reconciliation, all legally accessible order history, 30-minute incremental sync and Chinese/English UI. See the [requirements and implementation gap audit](docs/requirements/mvp.md) and [current plan](docs/roadmap/current-plan.md). Inventory valuation and FX policies remain unsigned; none of these requirements establishes live access or production readiness.

## Start a new task session

Read [AGENTS.md](AGENTS.md), [current task queue](docs/roadmap/current-plan.md), and [current facts](docs/current-status.md). Recheck the actual main SHA and Actions. Resume the current unfinished task; only proceed after verification. Before ending the session, persist the handoff. See [document control](docs/governance/document-control.md). No chat history is required.

## What the repository directories actually do

These are the **retained, tracked, functional directories**. Do **not** delete a directory because it happens to contain legacy version names: data migrations, rollback artifacts and failed CI evidence may be essential.

| Directory | What uses it / why it stays | Maintenance boundary |
| --- | --- | --- |
| `apps/server/` | Spring Boot 4.1.2 ERP API, Java domain logic, Session/CSRF, Gradle Wrapper, **forward-only Flyway Vxxx migrations** and tests | **Required runtime**, no Maven; never delete/modify historic Flyway migrations |
| `apps/web/` | React 19, **Next.js App Router** pages, finance/Core workspaces, Orval OpenAPI snapshots/generated clients, Zod, Vitest and pnpm lock | **Required runtime**. `index.html` and `vite.config.ts` are public synthetic Pages assets only, never authenticated ERP |
| `deploy/` | Local PostgreSQL18/Next/Spring Compose, separate `spark-db`, production reference and isolated TLS regression overlays | **Required operation/test files**. Never mix alternative base Compose files or run destructive volume commands on real data |
| `ops/` | Monitoring, operational scripts and release evidence/checklists | **Retained operational controls**, not demo-only code |
| `scripts/` | CI contract, documentation, generated-client, browser, database and **disposable-only** HTTP/PG18 regression tests | **Required verification**. Synthetic data-damaging scripts must never run on real customer databases |
| `.github/` | Actions CI, full A3, browser/Pages workflows and dependency maintenance | **Required automation**, not disposable PR remnants |
| `.run/` | Reviewed shared IDEA Gradle launch configuration `Merchivra Dev (spark-db)` | **Developer convenience**; private launch settings and credentials stay untracked |
| `docs/` | Current documentation, operating guides, decisions, per-version immutable evidence and archived historical plans | **Required audit history**. See the classification below; don't confuse archived proposals with current policy |

Root-level `.env.example`, `.gitignore`, `.editorconfig` configure safe local development; `AGENTS.md` is the **sole authoritative agent instruction file**, `DESIGN.md` defines UI practice, `CONTRIBUTING.md` contributions, `SECURITY.md` responsible disclosure, and `LICENSE` licensing. **The obsolete mixed-case `Agent.md` duplicate has been deleted**; no second agent policy should be recreated.

### Tracked files versus local files

- Keep Gradle Wrapper (including its JAR), the pnpm lockfile, OpenAPI snapshots, four tracked Orval client groups, source, migrations, tests, shared launch template, Compose, and version-specific evidence. The three reproducible purchasing/manual-cost/personal-security client groups are ignored and regenerated by `api:ensure`.
- Root [.gitignore](.gitignore) is the single Git ignore policy. Keep private configuration, IDE caches (including `apps/server/bin/` and local `.serena/` state), generated output, local backups and raw evidence outside Git; Docker contexts also exclude private and regenerated files. Never put real credentials in the shared launch template. Four exact V209 public synthetic certificate fixtures remain trackable, not arbitrary PEM files.
- Run `python3 scripts/check_repository_hygiene.py` from a checkout; CI checks ignored and retained paths and refuses tracked ignored files. Ignore rules do not untrack already committed files or erase history; inspect and remediate such cases separately. Never use indiscriminate `git clean -fdx` or delete database volumes.

### Which documentation directories are kept, and why

| Directory under `docs/` | Purpose / classification |
| --- | --- |
| `roadmap/` | **Only current execution plan:** [`current-plan.md`](docs/roadmap/current-plan.md); older V108/A3 plans are **historical evidence**. The root [`docs/roadmap.md`](docs/roadmap.md) is explicitly archived, **not another active plan** |
| `governance/` | [Decision/document control](docs/governance/document-control.md), [engineering standards](docs/governance/engineering-standards.md), exact-version scorecards, open G1/DEC approvals and historic audits |
| `finance/` | Original-currency source audits, refund/lot/settlement attribution and actual-profit blockers; [V230 source proof requirements](docs/finance/v230-external-source-proof-dossier-and-owner-workflow.md) |
| `testing/`, `deployment/`, `api/` | CI/A3 policies, PG18/bootstrap/restore safety, real Springdoc/OpenAPI and Orval interface references |
| `architecture/` | Architecture, [diagram index](docs/architecture/diagram-index.md), ADRs and [ADR template](docs/architecture/adrs/template.md) |
| `requirements/`, `product/` | Business acceptance, [core business flows](docs/product/core-flows.md), still-unsigned financial decisions and scope |
| `purchasing/`, `inventory/`, `catalog/`, `operations/`, `analytics/` | Domain implementations, purchasing/FBA, catalog, operational runbooks and business-data quality evidence |
| `security/`, `integrations/` | Session/CSRF/tenant security and Seller/Ads/SP-API integration boundary documentation |
| `design/` | Next UI design, navigation and page-state reference |

**Deletion policy:** remove proven obsolete duplicate drafts and unused aliases; retain deployed code, rollback mechanisms, migration history, policies and version-specific A3/PG18/financial evidence. Git history preserves deleted drafts. The previously duplicated pending-PR V120 supplier note was removed; the canonical [completed V120 supplier trace](docs/purchasing/supplier-followup-return-traces-v120.md) remains. See [the documentation map](docs/README.md) and [document-control rules](docs/governance/document-control.md).

### Directory maintenance

The 17 retained documentation domains are listed above. [Navigation and 15 module contracts](docs/design/navigation-and-page-states.md) provide one page dictionary and direct module-level access; prior candidate details remain traceable. Retired paths: `docs/ops/` → [operations](docs/operations/operations.md), `docs/ux/` → [design](docs/design/navigation-and-page-states.md), `docs/diagrams/` → [architecture](docs/architecture/diagram-index.md), `docs/processes/` → [product](docs/product/core-flows.md), `docs/templates/` → [ADR template](docs/architecture/adrs/template.md). Removed duplicates and original versions remain recoverable from Git. The root `ops/` is executable tooling, not retired. V240 consolidates V181/V181B in [settlement identity](docs/finance/v181-immutable-settlement-line-identity.md), TEST-001 into [CI policy](docs/testing/ci-policy.md), and the early API adoption note into [dependency adoption](docs/architecture/dependency-adoption.md). Historical originals are linked by exact Git SHA from their canonical replacements. [Document control](docs/governance/document-control.md) governs deletions; the CI guard rejects retired paths and undocumented documentation directories.

## Quick start — isolated local PostgreSQL 18

Requires Docker Engine + Compose v2. In the repository root:

```bash
git clone https://github.com/kunlong-luo/merchivra.git
cd merchivra
cp .env.example .env
# Set a dedicated MERCHIVRA_DB_PASSWORD
# Set MERCHIVRA_BOOTSTRAP_USERNAME and a strong (>=16-character) password
docker compose --env-file .env -f deploy/compose.yaml config -q
docker compose --env-file .env -f deploy/compose.yaml up -d --build
```

Local Next UI: **http://127.0.0.1:3000**; Spring API health **http://127.0.0.1:8080/api/v1/ping**. Local-only ingress does not make the app production approved. With an independently managed PostgreSQL 18 `spark-db`, follow [the separate-role bootstrap guide](docs/deployment/local-spark-db.md) and use **only** `deploy/compose.spark-db.yaml` instead. Never merge the two base Compose files or use `down -v` on retained data.

## Local development and validation

Start the native Spring API on `127.0.0.1:8081` with PostgreSQL18 and the dev profile (see [development guide](docs/development.md)); in a separate terminal:

```bash
cd apps/web
corepack enable
pnpm install --frozen-lockfile
pnpm dev         # Next.js 16, 3001 -> Spring 8081
pnpm api:check   # reviewed Orval-generated contracts
pnpm typecheck
pnpm test
pnpm build
```

For an isolated backend on 8080, explicitly run `PORT=3000 MERCHIVRA_API_INTERNAL_URL=http://127.0.0.1:8080 pnpm dev`. Compose remains 3000/8080. `pnpm typecheck` generates Next route types and checks both TypeScript configurations; `pnpm build:pages` is only the public synthetic showcase.

Backend tests use `./apps/server/gradlew -p apps/server --no-daemon test`. CI documentation/structure checks use `python3 scripts/check_docs_consistency_v109.py` and `python3 scripts/check_ci_cadence_v108.py`. Full A3 may create **disposable synthetic** database data only in its protected GitHub main workflow; never run PG18 fixture mutations against a personal/production tenant.

All normal development goes directly to **`main`**, no routine feature branches/PRs. Every code change requires the right level of exact-SHA regression evidence; **CI passing never proves external Amazon/Ads/bank authenticity or authorizes production**.

[Public GitHub Pages showcase](https://kunlong-luo.github.io/merchivra/) is **synthetic-only** (no real Seller login, bank or financial posting).

For the first private real settlement sample, use the operator-local Gradle `checkLocalSettlementSample` task, with [V60/V270 instructions](docs/finance/manual-bank-payout-v60.md). No upload, database or OAuth is needed by the checker; equality is not external verification.

