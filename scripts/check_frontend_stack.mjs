#!/usr/bin/env node
import {readFileSync,readdirSync,statSync,existsSync} from 'node:fs'
import {join,resolve} from 'node:path'

const root=resolve(import.meta.dirname,'..')
const web=join(root,'apps','web')
const manifest=JSON.parse(readFileSync(join(web,'package.json'),'utf8'))
// CFG-01: one canonical Next lifecycle; Pages and contract generation stay separate.
const expectedScripts = {"dev":"MERCHIVRA_API_INTERNAL_URL=${MERCHIVRA_API_INTERNAL_URL:-http://127.0.0.1:8081} next dev --hostname 127.0.0.1 --port ${PORT:-3001}","build":"next build","start":"next start --hostname 127.0.0.1 --port ${PORT:-3000}","typecheck":"next typegen && tsc --noEmit && tsc --noEmit --project tsconfig.pages.json","test":"vitest run","build:pages":"vite build"}
for (const [name, command] of Object.entries(expectedScripts)) {
  if (manifest.scripts[name] !== command) throw new Error('Unexpected frontend command: '+name)
}
for (const name of ['preview','dev:local','dev:next','build:next','start:next','typecheck:next',
  'predev:local','predev:next','prebuild:next','pretypecheck:next']) {
  if (name in manifest.scripts) throw new Error('Retired frontend command: '+name)
}
for (const name of ['predev','prebuild','pretypecheck','pretest']) {
  if (manifest.scripts[name] !== 'pnpm run api:ensure') {
    throw new Error('Missing generated contract prerequisite: '+name)
  }
}
// CFG-02: preserve generation prerequisites, reject retired split configs.
const generate='node scripts/ensure-orval-generated.mjs'
const expectedOrval={
 'api:ensure':generate,
 'api:generate':generate+' --all',
 'api:generate:finance':generate+' --project financeProfits',
 'api:generate:fba':generate+' --project fbaInbound',
 'api:generate:ads':generate+' --project adsReports',
 'api:generate:ops':generate+' --project operations',
 'api:generate:purchasing':generate+' --project purchasing',
 'api:generate:manual-cost':generate+' --project manualCostSources'
}
for(const [name,command] of Object.entries(expectedOrval)){
 if(manifest.scripts[name]!==command)throw new Error('Unexpected Orval command: '+name)
}
const configs=readdirSync(web).filter(name=>/^orval(?:[.].+)?[.]config[.]ts$/.test(name))
if(configs.length!==1||configs[0]!=='orval.config.ts')throw new Error('Expected one Orval config')
if(!existsSync(join(web,'scripts','ensure-orval-generated.mjs'))||
 existsSync(join(web,'scripts','ensure-purchasing-generated.mjs'))){
 throw new Error('Unexpected Orval generation entry')
}
const lockfile=join(web,'pnpm-lock.yaml')
if(manifest.packageManager!=='pnpm@12.23.0' || !existsSync(lockfile)){
  throw new Error('Expected the pinned pnpm package manager and an installed lockfile')
}
if(existsSync(join(web,'package-lock.json'))){
  throw new Error('The retired lockfile must not be committed')
}
const lock=readFileSync(lockfile,'utf8')
if(!/^lockfileVersion:\s*['"]?9[.]0/m.test(lock) || !lock.includes('importers:')){
  throw new Error('Invalid pnpm-lock.yaml structure')
}
const forbidden=/^(vue$|vue-|@vue\/|@vitejs\/plugin-vue|@tanstack\/vue-query|pinia$|vue-router$|nuxt$)/
const deps=Object.keys({...manifest.dependencies,...manifest.devDependencies})
const locked=[...lock.matchAll(/^  ['"]?((?:@[^/\s'"]+\/)?[^@\s'":]+)@/gm)].map(x=>x[1])
function walk(dir){
  return readdirSync(dir).flatMap(entry=>{
    const path=join(dir,entry)
    return statSync(path).isDirectory()?walk(path):[path]
  })
}
const vue=walk(join(web,'src')).filter(p=>p.endsWith('.vue'))
const rejected=[...new Set([...deps,...locked].filter(x=>forbidden.test(x)))]
const relevant=[
  'apps/web/Dockerfile.next',
  '.github/workflows/ci.yml','.github/workflows/github-pages.yml',
  '.github/workflows/browser-layout-smoke.yml','scripts/check_ci_cadence_v108.py',
  'scripts/check_next_runtime_v122.py','scripts/check-orval-generated.mjs',
]
const old=[]
for(const path of relevant){
  if(/\bnpm\s+(?:ci|install|run|test)\b/.test(readFileSync(join(root,path),'utf8')))old.push(path)
}
if(rejected.length||vue.length||old.length){
  throw new Error(JSON.stringify({unwantedPackages:rejected,vueFiles:vue,oldCommands:old}))
}
console.log('PASS V191: pnpm@12.23.0 frozen-lockfile, no old lockfile/CLI or Vue dependencies')
