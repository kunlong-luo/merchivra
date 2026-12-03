// Single Orval entry; only ignored clients need a lifecycle cache.
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {existsSync,readFileSync,readdirSync,writeFileSync,mkdirSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

export const cachedProjects=[
 {project:'purchasing',spec:'openapi/purchasing-v114.json',client:'src/generated/purchasing-v114.ts',
  schemas:'src/generated/purchasing-models',stamp:'src/generated/.purchasing-v114-hash'},
 {project:'manualCostSources',spec:'openapi/manual-cost-v228.json',client:'src/generated/manual-cost-v228.ts',
  schemas:'src/generated/manual-cost-models',stamp:'src/generated/.manual-cost-v228-hash'},
 {project:'personalSecurity',spec:'openapi/personal-security.json',client:'src/generated/personal-security.ts',
  schemas:'src/generated/personal-security-models',stamp:'src/generated/.personal-security-hash'}
]
const projects=['financeProfits','fbaInbound','adsReports','operations',...cachedProjects.map(x=>x.project)]
const sharedInputs=['orval.config.ts','src/lib/merchivra-mutator.ts','package.json','pnpm-lock.yaml','scripts/ensure-orval-generated.mjs']

function digest(root,paths){
 const hash=createHash('sha256')
 for(const path of paths){
  const bytes=readFileSync(join(root,path))
  hash.update(JSON.stringify([path,bytes.length])+'\n').update(bytes)
 }
 return hash.digest('hex')
}
function schemaPaths(root,dir){
 const entries=readdirSync(join(root,dir),{withFileTypes:true})
 return entries.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0).flatMap(entry=>{
  const path=dir+'/'+entry.name
  if(entry.isDirectory())return schemaPaths(root,path)
  if(!entry.isFile())throw new Error('Unexpected generated model entry: '+path)
  return [path]
 })
}
function outputDigest(root,item){
 const files=schemaPaths(root,item.schemas)
 if(!files.some(path=>path.endsWith('.ts')))throw new Error('No generated schemas: '+item.project)
 return digest(root,[item.client,...files])
}
function inputDigest(root,item){return digest(root,[item.spec,...sharedInputs])}
function valid(root,item,input){
 try{
  const stamp=JSON.parse(readFileSync(join(root,item.stamp),'utf8'))
  return stamp.input===input && stamp.output===outputDigest(root,item)
 }catch{return false}
}

export function generateClients(root,args,run){
 const all=args.length===1&&args[0]==='--all'
 const force=args.length===1&&args[0]==='--force'
 const selected=args.length===2&&args[0]==='--project'&&projects.includes(args[1])?args[1]:undefined
 if(args.length&&!all&&!force&&!selected)throw new Error('Use --all, --force or --project <project>')
 const candidates=cachedProjects.filter(item=>!selected||item.project===selected)
 const pending=candidates.map(item=>({item,input:inputDigest(root,item)}))
  .filter(({item,input})=>all||force||selected||!valid(root,item,input))
 for(const {item} of pending){
  // Only ignored, reproducible outputs are removed. Tracked clients are never cleaned here.
  rmSync(join(root,item.stamp),{force:true})
  rmSync(join(root,item.client),{force:true})
  rmSync(join(root,item.schemas),{recursive:true,force:true})
 }
 if(all)run([])
 else if(selected)run(['--project',selected])
 else for(const {item} of pending)run(['--project',item.project])
 for(const {item,input} of pending){
  const output=outputDigest(root,item)
  if(input!==inputDigest(root,item))throw new Error('Generation inputs changed: '+item.project)
  mkdirSync(join(root,'src/generated'),{recursive:true})
  writeFileSync(join(root,item.stamp),JSON.stringify({input,output})+'\n')
 }
 if(!all&&!selected&&!pending.length)console.log('Orval generated clients are current (cache hit)')
}

const entry=fileURLToPath(import.meta.url)
if(process.argv[1]&&resolve(process.argv[1])===entry){
 const root=resolve(entry,'../..')
 const bin=join(root,'node_modules/.bin/orval'+(process.platform==='win32'?'.cmd':''))
 if(!existsSync(bin))throw new Error('Install pinned pnpm dependencies first')
 generateClients(root,process.argv.slice(2),args=>execFileSync(bin,['--config','orval.config.ts',...args],
  {cwd:root,stdio:'inherit',...(process.platform==='win32'?{shell:true}:{})}))
}
