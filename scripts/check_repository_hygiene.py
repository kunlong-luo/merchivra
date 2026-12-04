#!/usr/bin/env python3
"""Read-only repository hygiene gate: actual Git ignore rules and tracked paths.

Does not open or delete private files, scan secrets, or rewrite the index.
Use a clean checkout in CI; local excludes may additionally affect check-ignore.
"""
from pathlib import Path
import os
import subprocess

ROOT = Path(__file__).resolve().parents[1]

def git(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["git", "-c", f"core.excludesFile={os.devnull}", *args],
        cwd=ROOT, text=True, capture_output=True, check=False,
    )

ignored = (
    ".env", "apps/web/.env.local", "apps/server/config/private/dev.yml",
    "apps/server/config/private/prod.yml", ".idea/workspace.xml",
    ".run/My private settings.run.xml", "apps/server/.gradle/cache.bin",
    "apps/server/build/libs/generated.jar", "apps/server/out/output.class",
    "apps/server/bin/main/application.yml", ".serena/project.yml",
    "apps/web/node_modules/example/index.js", "apps/web/.next/cache/file",
    "apps/web/.pnpm-store/store", "apps/web/.vercel/project.json",
    "apps/web/next-env.d.ts", "apps/web/test-results/result.json",
    "apps/web/playwright-report/index.html", "scripts/__pycache__/check.pyc",
    ".pytest_cache/cache", "backups/private.dump", "data/real.json",
    "secrets/private.pfx", "private/bank.json", "artifacts/browser.har",
    "apps/server/logs/app.log", "apps/server/private.keystore",
    "apps/web/src/generated/purchasing-v114.ts",
    "apps/web/src/generated/purchasing-models/sample.ts",
    "apps/web/src/generated/.purchasing-v114-hash",
    "apps/web/src/generated/manual-cost-v228.ts",
    "apps/web/src/generated/manual-cost-models/sample.ts",
    "apps/web/src/generated/.manual-cost-v228-hash",
    "apps/web/src/generated/personal-security.ts",
    "apps/web/src/generated/personal-security-models/sample.ts",
    "apps/web/src/generated/.personal-security-hash",
)
retained = (
    ".env.example", ".run/Merchivra Dev (spark-db).run.xml",
    "apps/server/config/dev.example.yml",
    "apps/server/gradle/wrapper/gradle-wrapper.jar",
    "apps/server/gradle/wrapper/gradle-wrapper.properties",
    "apps/server/gradlew", "apps/server/gradlew.bat",
    "apps/server/src/test/resources/v209/synthetic-current.crl.pem",
    "apps/server/src/test/resources/v209/synthetic-leaf.pem",
    "apps/server/src/test/resources/v209/synthetic-revoked.crl.pem",
    "apps/server/src/test/resources/v209/synthetic-root.pem",
    "apps/web/pnpm-lock.yaml", "apps/web/openapi/purchasing-v114.json",
    "apps/web/openapi/manual-cost-v228.json",
    "apps/web/openapi/personal-security.json",
    "apps/web/src/generated/fba-inbound.ts",
    "apps/web/src/generated/ads-reports.ts",
    "apps/web/src/generated/finance-profits.ts",
    "apps/web/src/generated/operations-v67.ts",
    "apps/web/vite.config.ts", "apps/web/index.html",
    "deploy/compose.yaml", "docs/current-status.md",
)
errors = []
for path in ignored + retained:
    result = git("check-ignore", "--no-index", "-q", "--", path)
    expected = 0 if path in ignored else 1
    if result.returncode != expected:
        errors.append(f"ignore expectation failed: {path} (exit {result.returncode})")
for path in retained:
    if git("ls-files", "--error-unmatch", "--", path).returncode:
        errors.append(f"required tracked file missing: {path}")
# Only repository .gitignore rules, not user-specific global/local exclusions.
tracked_ignored = git("ls-files", "-ci", "--exclude-per-directory=.gitignore")
if tracked_ignored.returncode:
    errors.append("could not enumerate tracked ignored files")
elif tracked_ignored.stdout.strip():
    errors.append("tracked ignored paths:\n" + tracked_ignored.stdout.strip())
if errors:
    raise SystemExit("\n".join(errors))
print(f"PASS repository hygiene: {len(ignored)} ignored examples, "
      f"{len(retained)} retained paths, no tracked ignored paths")
