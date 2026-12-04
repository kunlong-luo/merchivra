#!/usr/bin/env python3
"""V122 static fail-closed review of opt-in Next Node deployment.

With --compose, read effective docker-compose JSON from stdin. Never connects
to databases, injects credentials or deploys an internet-accessible service.
"""
import argparse
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
parse = argparse.ArgumentParser()
parse.add_argument("--compose", action="store_true")
parse.add_argument("--production", action="store_true")
args = parse.parse_args()

node = (ROOT / "apps/web/Dockerfile").read_text()
ignore = (ROOT / "apps/web/.dockerignore").read_text().splitlines()
overlay = (ROOT / "deploy/compose.next.yaml").read_text()
next_config = (ROOT / "apps/web/next.config.ts").read_text()
assert not (ROOT / "apps/web/Dockerfile.next").exists()
server_image = (ROOT / "apps/server/Dockerfile").read_text()
assert "HEALTHCHECK " in server_image and "/actuator/health" in server_image
assert "USER 10001" in server_image
assert "FROM eclipse-temurin:25-jre-noble" in server_image
assert "apt-get install -y --no-install-recommends curl" in server_image
assert "rm -rf /var/lib/apt/lists/*" in server_image
assert "curl --noproxy '*' --fail --silent --show-error --max-time 3" in server_image
assert server_image.index("apt-get install") < server_image.index("USER 10001")
assert "--write-out '%{http_code}'" in server_image and '= 200' in server_image
assert "sharing=locked" in server_image and "sharing=locked" in node
assert "HEALTHCHECK " in node and "/workspace/apps/web/healthcheck.cjs" in node
assert "COPY --from=build --chown=nextjs:nextjs /workspace/apps/web/healthcheck.cjs" in node
program = (ROOT / "apps/web/healthcheck.cjs").read_text()
assert not (ROOT / "apps/web/nginx.conf").exists()
for exact in (
    "FROM node:24-alpine AS deps",
    "FROM node:24-alpine AS runtime",
    "pnpm install --frozen-lockfile",
    "pnpm run build",
    ".next/standalone",
    ".next/static",
    "USER nextjs",
    'CMD ["node", "server.js"]',
):
    assert exact in node, f"Unsafe/invalid Next runtime: missing {exact}"
manifest=json.loads((ROOT / "apps/web/package.json").read_text())
assert manifest["scripts"]["dev"] == "MERCHIVRA_API_INTERNAL_URL=${MERCHIVRA_API_INTERNAL_URL:-http://127.0.0.1:8081} next dev --hostname 127.0.0.1 --port ${PORT:-3001}"
assert manifest["scripts"]["typecheck"] == "next typegen && tsc --noEmit && tsc --noEmit --project tsconfig.pages.json"
assert manifest["scripts"]["start"] == "next start --hostname 127.0.0.1 --port ${PORT:-3000}"
assert manifest["scripts"]["build"] == "next build"
assert not any(key.endswith(":vite") for key in manifest["scripts"])
assert manifest["scripts"]["build:pages"] == "vite build"
assert "./Root" not in (ROOT / "apps/web/src/main.tsx").read_text()
assert "MERCHIVRA_API_INTERNAL_URL=http://server:8080" in node
assert "MERCHIVRA_API_INTERNAL_URL" in next_config
assert "output:'standalone'" in next_config
assert "tsconfigPath" not in next_config and "ignoreBuildErrors" not in next_config
assert not (ROOT / "apps/web/tsconfig.next.json").exists()
assert not (ROOT / "apps/web/src/env.d.ts").exists()
next_ts = json.loads((ROOT / "apps/web/tsconfig.json").read_text())
pages_ts = json.loads((ROOT / "apps/web/tsconfig.pages.json").read_text())
base_ts = json.loads((ROOT / "apps/web/tsconfig.base.json").read_text())
assert next_ts["extends"] == pages_ts["extends"] == "./tsconfig.base.json"
assert base_ts["compilerOptions"]["strict"] and base_ts["compilerOptions"]["noEmit"]
assert {"next-env.d.ts", ".next/types/**/*.ts", ".next/dev/types/**/*.ts"} <= set(next_ts["include"])
assert {"src/**/*.ts", "src/**/*.tsx"} <= set(pages_ts["include"])
assert "vite/client" not in next_ts["compilerOptions"]["types"]
assert "vite/client" in pages_ts["compilerOptions"]["types"]
assert "source:'/api/:path*'" in next_config
assert "/actuator/health" not in next_config, "Actuator must remain private to backend DNS"
assert not any(secret in overlay for secret in (
    "LWA_CLIENT_SECRET",
    "MERCHIVRA_LWA_CLIENT_SECRET",
    "SPAPI_OAUTH_ENCRYPTION_KEY_BASE64",
    "MERCHIVRA_SPAPI_OAUTH_ENCRYPTION_KEY_BASE64",
    "MERCHIVRA_DB_PASSWORD=",
))
# Docker ignores trailing slashes when matching directory patterns. For sensitive
# files, require the stronger recursive rule, including the context root.
# This is a static policy check, not a general Docker pattern interpreter.
web_rules = {line.strip().rstrip("/") for line in ignore
             if line.strip() and not line.lstrip().startswith("#")}
for private in (
    "node_modules", ".next", ".pnpm-store", ".vercel",
    "**/.env", "**/.env.*", "**/.envrc", "**/*.pem", "**/*.key",
    "**/*.p12", "**/*.pfx", "**/*.jks", "**/*.keystore",
    "**/*.local.yml", "**/*.local.yaml", "**/*.local.properties",
    "src/generated/purchasing-v114.ts", "src/generated/purchasing-models",
    "src/generated/.purchasing-v114-hash",
    "src/generated/manual-cost-v228.ts", "src/generated/manual-cost-models",
    "src/generated/.manual-cost-v228-hash",
    "src/generated/personal-security.ts", "src/generated/personal-security-models",
    "src/generated/.personal-security-hash",
):
    assert private in web_rules, f"Next build context missing private/generated-file guard: {private}"
# No web exceptions are needed; a later negation could reinclude a private file.
assert not any(rule.startswith("!") for rule in web_rules), "Unexpected Next build context exception"
server_rules = {
    line.strip().rstrip("/")
    for line in (ROOT / "apps/server/.dockerignore").read_text().splitlines()
    if line.strip() and not line.lstrip().startswith("#")
}
for private in ("config/private", "bin", ".serena", ".gradle", "build",
                "**/.env", "**/.env.*", "**/*.pem", "**/*.key",
                "**/*.p12", "**/*.pfx", "**/*.jks", "**/*.keystore"):
    assert private in server_rules, f"Server build context missing private-file guard: {private}"
assert {rule for rule in server_rules if rule.startswith("!")} == {
    "!src/test/resources/v209/synthetic-current.crl.pem",
    "!src/test/resources/v209/synthetic-leaf.pem",
    "!src/test/resources/v209/synthetic-revoked.crl.pem",
    "!src/test/resources/v209/synthetic-root.pem",
}, "Only the four reviewed public synthetic certificate fixtures may be re-included"
# Reviewed inputs and tracked generated clients must remain in the build context.
assert web_rules.isdisjoint({"src", "src/generated", "openapi", "pnpm-lock.yaml", "*.ts", "**/*.ts"})
assert server_rules.isdisjoint({"src", "gradle", "gradlew", "*.jar", "**/*.jar"})
assert "127.0.0.1:" in overlay
assert "http://server:8080" in overlay

if args.compose:
    data = json.load(sys.stdin)
    services = data["services"]
    assert {"postgres","server","web","next-web"} <= services.keys()
    next_web = services["next-web"]
    assert next_web["build"]["dockerfile"] == "Dockerfile"
    assert next_web["build"]["args"]["MERCHIVRA_API_INTERNAL_URL"] == "http://server:8080"
    assert next_web["environment"]["NODE_ENV"] == "production"
    assert next_web["environment"]["PORT"] == "3000"
    assert next_web["environment"]["HOSTNAME"] == "0.0.0.0"
    assert set(next_web["environment"]).isdisjoint({
        "MERCHIVRA_DB_PASSWORD", "DB_PASSWORD", "LWA_CLIENT_SECRET", "MERCHIVRA_LWA_CLIENT_SECRET",
        "SPAPI_OAUTH_ENCRYPTION_KEY_BASE64", "MERCHIVRA_SPAPI_OAUTH_ENCRYPTION_KEY_BASE64"
    }), "Next container must not receive backend secrets"
    ports = next_web.get("ports",[])
    assert len(ports) == 1
    assert ports[0]["host_ip"] == "127.0.0.1", "Next is internet-exposed"
    assert str(ports[0]["target"]) == "3000"
    # V128 readiness must exercise the actual Next same-origin rewrite to Spring,
    # not merely verify that the Node process has bound a port.
    health = next_web.get("healthcheck", {})
    probe = health.get("test", [])
    assert probe == ["CMD", "node", "/workspace/apps/web/healthcheck.cjs"], "Use the shared probe shipped in the image"
    for name in ("web", "next-web"):
        assert services[name]["depends_on"]["server"]["condition"] == "service_healthy"
    assert "http://127.0.0.1:3000/api/v1/ping" in program, "Next health must traverse Spring"
    assert "AbortSignal.timeout(3000)" in program, "Next health must be time bounded"
    # V153: HTTP 200 alone can come from a default proxy or stale SPA.
    # Readiness must verify the real Spring PingController JSON contract;
    # redirects and cacheable gateway responses cannot silently pass.
    for expected in (
        "response.status !== 200",
        "response.headers.get('content-type')",
        "application/json",
        "response.json()",
        "ping.service !== 'merchivra'",
        "ping.status !== 'ok'",
        "ping.stage !== 'M0'",
        # V154: direct backend Actuator must check DB health, NEVER expose
        # /actuator/health via public Next's /api rewrite.
        "http://server:8080/actuator/health",
        "health.status !== 200",
        "health.headers.get('content-type')",
        "media === 'application/json'",
        "media === 'application/vnd.spring-boot.actuator.v3+json'",
        "media === 'application/vnd.spring-boot.actuator.v2+json'",
        "health.json()",
        "state.status === 'UP'",
        "redirect: 'manual'",
        "cache: 'no-store'",
        "process.exit(ok ? 0 : 1)",
    ):
        assert expected in program, f"Next health must fail closed: missing {expected}"
    assert int(health.get("retries", 0)) >= 3
    assert services["web"]["build"]["dockerfile"] == "Dockerfile", "Default web must run Next"
    assert services["web"]["build"]["args"]["MERCHIVRA_API_INTERNAL_URL"] == "http://server:8080"
    assert services["web"]["ports"][0]["host_ip"] == "127.0.0.1"
    assert str(services["web"]["ports"][0]["target"]) == "3000"
    assert services["web"].get("healthcheck",{}).get("test") == probe, "Default Next lost private DB-aware health"
    assert "vite-web" not in services
    for path in ("deploy/compose.yaml", "deploy/compose.spark-db.yaml"):
        assert "vite-web:" not in (ROOT / path).read_text()
    assert services["postgres"]["image"].startswith("postgres:18-")
    if args.production:
        env = services["server"]["environment"]
        assert not any(key.startswith("MERCHIVRA_") for key in env)
        for var in (
            "DEMO_ENABLED",
            "SPAPI_ENABLED",
            "SPAPI_OAUTH_ENABLED",
            "SPAPI_ALLOW_WRITES",
        ):
            assert env.get(var,"").lower() == "false", f"Unsafe {var}"
        assert env["SESSION_COOKIE_SECURE"] == "true"

print("PASS V122/V128/V153/V154/V155: nonroot Node standalone, private API proxy, Next-only frontend "
      "and loopback-only Next container")
