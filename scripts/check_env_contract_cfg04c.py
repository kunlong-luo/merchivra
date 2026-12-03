#!/usr/bin/env python3
"""CFG-04C: static template coverage and actual Compose model, never starts services."""
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
FILES = ("compose.yaml", "compose.spark-db.yaml", "compose.production.yaml",
         "compose.next.yaml", "compose.v146-synthetic-https.yaml")
template = (ROOT / ".env.example").read_text()
active = set(re.findall(r"^([A-Z][A-Z0-9_]*)=", template, re.M))
optional = set(re.findall(r"^#\s*([A-Z][A-Z0-9_]*)=", template, re.M))
used = set()
for name in FILES:
    used.update(re.findall(r"\$\{([A-Z][A-Z0-9_]*)(?=[:}])",
                           (ROOT / "deploy" / name).read_text()))
assert not active - used, "Unused active template inputs: " + ", ".join(sorted(active - used))
assert not used - active - optional, "Missing template inputs: " + ", ".join(sorted(used - active - optional))

# No actual user .env, Compose override, or inherited project-secret inputs.
env = {k: v for k, v in os.environ.items()
       if not k.startswith(("MERCHIVRA_", "COMPOSE_", "EVIDENCE_AV_"))}
timing = {
    "OPS_SCAN_INTERVAL_MS": "123456",
    "OPS_LOW_STOCK_THRESHOLD": "7",
    "CATALOG_SYNC_SCHEDULER_MS": "22000",
    "FINANCES_SYNC_SCHEDULER_MS": "45000",
}
fixed = {
    "DEMO_ENABLED", "TEAM_ENABLED", "BOOTSTRAP_TENANT_NAME",
    "REDIS_SESSIONS_ENABLED", "SPAPI_RATE_LIMIT_ENABLED", "SPAPI_ENABLED",
    "SPAPI_SANDBOX", "SPAPI_ALLOW_WRITES", "SPAPI_OAUTH_ENABLED",
    "ORDERS_SYNC_ENABLED", "ORDERS_SYNC_MODE", "ORDERS_SYNC_LIVE_APPROVED",
    "ORDERS_SYNC_SCHEDULER_ENABLED", "OPS_SCHEDULER_ENABLED",
    "CATALOG_SYNC_ENABLED", "CATALOG_SYNC_SCHEDULER_ENABLED",
    "FINANCES_SYNC_ENABLED", "FINANCES_SYNC_SCHEDULER_ENABLED",
}

def model(envfile, files, overrides=None, optional_cache=False):
    args = ["docker", "compose", "--env-file", str(envfile)]
    for name in files:
        args += ["-f", "deploy/" + name]
    if optional_cache:
        args += ["--profile", "optional-cache"]
    result = subprocess.run(args + ["config", "--format", "json"], cwd=ROOT,
                            env=env | (overrides or {}), capture_output=True, text=True,
                            timeout=30)
    # Do not emit rendered configuration or subprocess output.
    assert result.returncode == 0, "Compose config failed: " + ", ".join(files)
    services = json.loads(result.stdout)["services"]
    server = services["server"]["environment"]
    assert not any(key.startswith("MERCHIVRA_") for key in server)
    assert not any(key.startswith("SPAPI_PRIVATE_IMPORT_") for key in server)
    return services, server

with tempfile.TemporaryDirectory(prefix="merchivra-cfg04c-") as directory:
    envfile = Path(directory) / "synthetic.env"
    envfile.write_text("MERCHIVRA_DB_PASSWORD=cfg04c-disposable-only\n"
                       "MERCHIVRA_REDIS_PASSWORD=cfg04c-synthetic-redis\n"
                       "MERCHIVRA_REDIS_DATABASE=4\n")
    overrides = {"MERCHIVRA_" + k: v for k, v in timing.items()}
    for base, profile in (("compose.yaml", "test"), ("compose.spark-db.yaml", "dev")):
        services, server = model(envfile, [base], overrides)
        assert server["SPRING_PROFILES_ACTIVE"] == profile
        assert services["web"]["build"]["dockerfile"] == "Dockerfile"
        assert services["web"]["depends_on"]["server"]["condition"] == "service_healthy"
        assert services["web"]["healthcheck"]["test"] == ["CMD", "node", "/workspace/apps/web/healthcheck.cjs"]
        assert services["server"]["build"]["args"]["MERCHIVRA_BUILD_REVISION"] == ""
        assert services["web"]["build"]["args"]["MERCHIVRA_BUILD_REVISION"] == ""
        assert all(str(server.get(k)) == v for k, v in timing.items())
        assert server["DB_PASSWORD"] == "cfg04c-disposable-only"
        if profile == "dev":
            assert set(services) == {"server", "web"}
            assert server["DB_HOST"] == "spark-postgres"
            assert server["REDIS_HOST"] == "spark-redis"
            assert server["REDIS_PASSWORD"] == "cfg04c-synthetic-redis"
            assert str(server["REDIS_DATABASE"]) == "4"
            # Challenge .env switches: they must not even enter shared dev's container.
            challenge = {"MERCHIVRA_" + key: "true" for key in fixed}
            _, challenged = model(envfile, [base], overrides | challenge)
            assert not fixed.intersection(challenged), "Inert shared-dev variables reintroduced"
        else:
            assert set(services) == {"postgres", "server", "web"}
            assert server["DEMO_ENABLED"] == "true"
            assert server["EVIDENCE_AV_REQUIRED"] == "false"
            assert server["REDIS_PASSWORD"] == ""
    for base in ("compose.yaml", "compose.spark-db.yaml"):
        services, server = model(envfile, [base, "compose.production.yaml"],
                                 overrides, optional_cache=(base == "compose.yaml"))
        assert server["SPRING_PROFILES_ACTIVE"] == "prod"
        for key in ("DEMO_ENABLED", "SPAPI_ENABLED", "SPAPI_OAUTH_ENABLED",
                    "SPAPI_ALLOW_WRITES", "SPAPI_PRIVATE_ENABLED", "SPAPI_VERIFICATION_ENABLED",
                    "REDIS_SESSIONS_ENABLED", "SPAPI_RATE_LIMIT_ENABLED",
                    "ORDERS_SYNC_ENABLED", "ORDERS_SYNC_LIVE_APPROVED",
                    "ORDERS_SYNC_SCHEDULER_ENABLED", "OPS_SCHEDULER_ENABLED",
                    "CATALOG_SYNC_ENABLED", "CATALOG_SYNC_SCHEDULER_ENABLED",
                    "FINANCES_SYNC_ENABLED", "FINANCES_SYNC_SCHEDULER_ENABLED"):
            assert server.get(key) == "false", "Unsafe production default: " + key
        assert server["SESSION_COOKIE_SECURE"] == server["EVIDENCE_AV_REQUIRED"] == "true"
        assert all(str(server.get(k)) == v for k, v in timing.items())
        if base == "compose.yaml":
            assert server["REDIS_PASSWORD"] == "", "Bundled synthetic Redis must not be advertised as authenticated"
            # An operator-supplied shared password must never be mapped to bundled no-AUTH Redis.
            _, challenged = model(envfile, [base, "compose.production.yaml"],
                                  {"MERCHIVRA_REDIS_SESSIONS_ENABLED": "true",
                                   "MERCHIVRA_REDIS_PASSWORD": "synthetic-not-auth"}, optional_cache=True)
            assert challenged["REDIS_SESSIONS_ENABLED"] == "true"
            assert challenged["REDIS_PASSWORD"] == ""  # prod guard refuses startup
        else:
            assert server["REDIS_PASSWORD"] == "cfg04c-synthetic-redis"
            assert server["REDIS_HOST"] == "spark-redis"  # mapping, not proof of AUTH/isolation
print("PASS CFG-04C: template coverage, actual Compose mappings and fixed dev/prod boundaries")
