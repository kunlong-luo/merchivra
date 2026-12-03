#!/usr/bin/env python3
"""SEC-PASSWORD-01: destructive, isolated CI-only HTTP and JAR/Docker TTY smoke."""
import concurrent.futures
import errno
import http.cookiejar
import json
import os
import pty
import secrets
import select
import signal
import subprocess
import time
import re
import ipaddress
import tempfile
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, build_opener, HTTPCookieProcessor

assert os.environ.get("GITHUB_ACTIONS") == "true", "CI only"
assert os.environ.get("COMPOSE_PROJECT_NAME") == "sec-password-ci", "Disposable project only"
assert os.environ.get("SEC_PASSWORD_DISPOSABLE") == "true"
sha = os.environ["GITHUB_SHA"]
redis = os.environ["SEC_PASSWORD_REDIS"] == "true"
compose = ["docker", "compose", "--env-file", ".env", "-f", "deploy/compose.yaml", "--profile", "optional-cache"]
def run(*args):
    return subprocess.run([*compose, *args], check=True, capture_output=True, text=True).stdout.strip()

cid = run("ps", "-q", "server")
assert cid and subprocess.check_output(["docker", "inspect", "--format",
    '{{index .Config.Labels "org.opencontainers.image.revision"}}', cid], text=True).strip() == sha
pg = run("ps", "-q", "postgres")
mounts = json.loads(subprocess.check_output(["docker", "inspect", "--format", "{{json .Mounts}}", pg], text=True))
assert any(m["Type"] == "volume" and m["Name"] == "sec-password-ci_pgdata18" for m in mounts)
assert all(m["Type"] != "bind" for m in mounts)
def sql(statement):
    return run("exec", "-T", "postgres", "psql", "-X", "-v", "ON_ERROR_STOP=1", "-U", "merchivra", "-d", "merchivra", "-Atc", statement)
assert sql("SELECT current_database() || ':' || current_setting('server_version_num')").startswith("merchivra:18")
user = "sec-password-ci-owner"
original = os.environ["MERCHIVRA_BOOTSTRAP_PASSWORD"]
def password():
    return secrets.token_urlsafe(30)
def state():
    return sql("SELECT c.credential_version || ':' || (SELECT count(*) FROM local_password_audit a WHERE a.target_user_id=c.user_id) FROM local_credential c WHERE c.login_name='sec-password-ci-owner'")
assert state() == "1:0", "Fresh account required"
base = "http://127.0.0.1:3000/api/v1/auth/"
def client():
    return build_opener(HTTPCookieProcessor(http.cookiejar.CookieJar()))
def call(c, path, data=None, token=None, form=False):
    headers = {"Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/x-www-form-urlencoded" if form else "application/json"
        if token is not None:
            headers["X-CSRF-TOKEN"] = token
    body = (urlencode(data) if form else json.dumps(data)).encode() if data is not None else None
    try:
        with c.open(Request(base+path, data=body, headers=headers), timeout=25) as response:
            code, raw = response.status, response.read()
    except HTTPError as err:
        code, raw = err.code, err.read()
    try:
        return code, json.loads(raw)
    except (ValueError, UnicodeError):
        return code, {}
def csrf(c):
    code, body = call(c, "csrf")
    assert code == 200, ("csrf", code)
    return body["token"]
def login(raw, expected=200):
    c = client()
    code, _ = call(c, "login", {"username":user,"password":raw}, csrf(c), True)
    assert code == expected, ("login", code, expected)
    return c
def change(c, old, new, token):
    return call(c, "password", {"currentPassword":old,"newPassword":new}, token)[0]
def expect_code(label, actual, expected):
    assert actual == expected, (label, "actual_http", actual, "expected_http", expected)
a, b = login(original), login(original)
expect_code("session A before CSRF",call(a,"me")[0],200)
expect_code("session B before CSRF",call(b,"me")[0],200)
ta, tb = csrf(a), csrf(b)
missing_csrf = change(a, original, password(), None)
# Record only status/version/count; never response body or cookie/token.
assert state() == "1:0", ("Missing CSRF must not mutate credential/audit",missing_csrf)
expect_code("missing CSRF",missing_csrf,403)
expect_code("session A after missing CSRF",call(a,"me")[0],200)
expect_code("wrong current password",change(a, password(), password(), ta),400)
expect_code("session A after wrong password",call(a,"me")[0],200)
expect_code("72 byte boundary",change(a, original, "密"*25, ta),400)
expect_code("same password",change(a, original, original, ta),400)
assert state() == "1:0"
# Inject an audit insert failure on this disposable database only.
sql("CREATE FUNCTION sec_password_ci_fail_audit() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'synthetic audit failure'; END $$; CREATE TRIGGER sec_password_ci_fail BEFORE INSERT ON local_password_audit FOR EACH ROW EXECUTE FUNCTION sec_password_ci_fail_audit()")
try:
    assert change(a, original, password(), ta) >= 500
    assert state() == "1:0"
    assert call(a,"me")[0] == 200
finally:
    sql("DROP TRIGGER sec_password_ci_fail ON local_password_audit; DROP FUNCTION sec_password_ci_fail_audit()")
p1,p2=password(),password()
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    futures=[pool.submit(change,a,original,p1,ta),pool.submit(change,b,original,p2,tb)]
    codes=[f.result() for f in futures]
assert sorted(codes) in ([204,401],[204,409],[204,403]), ("concurrent result",codes)
winner=p1 if codes[0]==204 else p2
assert state()=="2:1"
expect_code("old session A",call(a,"me")[0],401)
expect_code("old session B",call(b,"me")[0],401)
login(original,401)
c,d=login(winner),login(winner)
assert call(c,"me")[0]==200
# Without a TTY the exact runtime JAR must refuse before accessing the DB.
command=["exec","server","java","-jar","/app/app.jar","reset-password"]
non_tty=subprocess.run([*compose,"exec","-T","server","java","-jar","/app/app.jar","reset-password"],stdin=subprocess.DEVNULL,capture_output=True,timeout=30)
assert non_tty.returncode!=0 and b"interactive terminal" in non_tty.stderr+non_tty.stdout
assert state()=="2:1"
def tty(inputs, expected, invocation=None, environment=None):
    master,slave=pty.openpty()
    process=subprocess.Popen(invocation or [*compose,*command],stdin=slave,stdout=slave,stderr=slave,
        start_new_session=True,env=environment)
    os.close(slave)
    transcript=bytearray()
    deadline=time.monotonic()+75
    def read_until(marker):
        offset=len(transcript)
        # A marker may already be in the previous chunk after the prior prompt.
        while marker not in transcript[max(0,offset-1024):]:
            remaining=deadline-time.monotonic()
            assert remaining>0, "TTY prompt timeout"
            ready,_,_=select.select([master],[],[],min(remaining,1))
            if ready:
                try: data=os.read(master,8192)
                except OSError as e:
                    if e.errno==errno.EIO: data=b""
                    else: raise
                assert data, "TTY closed before prompt"
                transcript.extend(data)
    try:
        for prompt,value in inputs:
            read_until(prompt.encode())
            os.write(master,(value+"\n").encode())
        while process.poll() is None and time.monotonic()<deadline:
            ready,_,_=select.select([master],[],[],0.5)
            if ready:
                try: transcript.extend(os.read(master,8192))
                except OSError as e:
                    if e.errno!=errno.EIO:raise
                    break
        rc=process.wait(timeout=max(1,deadline-time.monotonic()))
        assert (rc==0)==expected, "Unexpected TTY exit status"
        for prompt,value in inputs:
            if "password" in prompt.lower():
                assert value.encode() not in transcript, "Secret echoed in terminal"
        assert b"Starting MerchivraApplication" not in transcript
        assert b"Tomcat started" not in transcript and b"Flyway" not in transcript
    finally:
        if process.poll() is None:
            os.killpg(process.pid,signal.SIGKILL)
            process.wait()
        os.close(master)
def prefix(login_name=user):
    return [("Type the database name","merchivra"),("Existing active OWNER login",login_name)]
tty([("Type the database name","wrong-db")],False)
tty(prefix("unknown-ci-account"),False)
x,y=password(),password()
tty(prefix()+[("New password (",x),("Confirm new password",y)],False)
tty(prefix()+[("New password (",x),("Confirm new password",x),("Type YES","")],False)
assert state()=="2:1"
if redis:
    run("stop","redis")
    code=call(c,"me")[0]
    assert code in (401,403,500,502,503,504), ("Redis outage",code)
replacement=password()
tty(prefix()+[("New password (",replacement),("Confirm new password",replacement),("Type YES","YES")],True)
assert state()=="3:2"
if redis:
    run("up","-d","--wait","--wait-timeout","90","redis")
    for _ in range(30):
        if call(client(),"csrf")[0]==200:break
        time.sleep(2)
assert call(d,"me")[0]==401
login(winner,401)
assert call(login(replacement),"me")[0]==200
assert sql("SELECT string_agg(action,',' ORDER BY credential_version) FROM local_password_audit")=="SELF_CHANGE,LOCAL_RECOVERY"
# Use the exact built runtime JAR on the runner JVM, not Gradle or source.
# The ephemeral Docker bridge DB is accessible only inside this isolated CI runner.
pg_ip=subprocess.check_output(["docker","inspect","--format",
    "{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}",pg],text=True).strip()
assert ipaddress.ip_address(pg_ip).is_private
host_replacement=password()
with tempfile.TemporaryDirectory(prefix="sec-password-jar-") as temp:
    jar=str(Path(temp)/"app.jar")
    subprocess.run(["docker","cp",cid+":/app/app.jar",jar],check=True,capture_output=True)
    env={**os.environ,"SPRING_PROFILES_ACTIVE":"test",
        "TEST_DB_URL":"jdbc:postgresql://"+pg_ip+":5432/merchivra",
        "DB_USER":"merchivra","DB_PASSWORD":os.environ["MERCHIVRA_DB_PASSWORD"]}
    tty(prefix()+[("New password (",host_replacement),("Confirm new password",host_replacement),
        ("Type YES","YES")],True,["java","-jar",jar,"reset-password"],env)
assert state()=="4:3"
login(replacement,401)
print("PASS SEC-PASSWORD-01 HTTP, rollback, concurrent change, Docker and native JAR TTY (Redis="+str(redis)+")",flush=True)
browser_replacement=password()
# Pipe synthetic credentials to the localhost CDP smoke, never command-line arguments.
result=subprocess.run(["node","scripts/smoke_personal_password_browser.mjs"],
    input=json.dumps({"username":user,"current":host_replacement,"next":browser_replacement}),
    text=True,capture_output=True,timeout=210)
if result.returncode!=0:
    # Allow only enumerated, secret-free stage labels from the browser smoke.
    match=re.search(r"Personal security browser smoke failed at stage: (chrome startup|real login|mobile keyboard open|mobile dialog bounds|mobile initial focus|mobile forward tab cycle|mobile reverse tab cycle|mobile escape and focus return|desktop form and mismatch|actual password mutation and cache boundary)",result.stderr)
    raise AssertionError("Real browser personal security journey failed at "+(match.group(1) if match else "startup/unknown"))
assert "PASS personal security real Chromium" in result.stdout
assert state()=="5:4"
login(host_replacement,401)
assert call(login(browser_replacement),"me")[0]==200
assert sql("SELECT string_agg(action,',' ORDER BY credential_version) FROM local_password_audit")=="SELF_CHANGE,LOCAL_RECOVERY,LOCAL_RECOVERY,SELF_CHANGE"
print("PASS SEC-PASSWORD-01 HTTP, rollback, concurrent change, old sessions, Docker and native JAR TTY, real Chromium and audit (Redis="+str(redis)+")")
