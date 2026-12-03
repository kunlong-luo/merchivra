// V153/V154/V155: one fail-closed probe for all Next containers.
// Fixed internal endpoints only; no credentials or public Actuator proxy.
const options = {signal: AbortSignal.timeout(3000),
redirect: 'manual', cache: 'no-store'};
fetch('http://127.0.0.1:3000/api/v1/ping', options)
.then(async response => {
if (response.status !== 200
|| !response.headers.get('content-type')?.toLowerCase().includes('application/json'))
return false;
const ping = await response.json();
if (!ping || ping.service !== 'merchivra'
|| ping.status !== 'ok' || ping.stage !== 'M0') return false;
const health = await fetch('http://server:8080/actuator/health', options);
const media = health.headers.get('content-type')?.toLowerCase().split(';', 1)[0].trim();
if (health.status !== 200
|| !(media === 'application/json'
|| media === 'application/vnd.spring-boot.actuator.v3+json'
|| media === 'application/vnd.spring-boot.actuator.v2+json'))
return false;
const state = await health.json();
return state && state.status === 'UP';
})
.then(ok => process.exit(ok ? 0 : 1))
.catch(() => process.exit(1));
