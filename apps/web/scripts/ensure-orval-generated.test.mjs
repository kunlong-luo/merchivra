import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,dirname} from 'node:path'
import {cachedProjects,generateClients} from './ensure-orval-generated.mjs'

test('ignored clients cache covers source, config, lock, transport and full schema tree',t=>{
 const root=mkdtempSync(join(tmpdir(),'merchivra-orval-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 const put=(path,value='fixture')=>{
  mkdirSync(dirname(join(root,path)),{recursive:true})
  writeFileSync(join(root,path),value)
 }
 for(const path of ['orval.config.ts','src/lib/merchivra-mutator.ts','package.json','pnpm-lock.yaml','scripts/ensure-orval-generated.mjs',...cachedProjects.map(x=>x.spec)])put(path)
 const calls=[]
 const run=args=>{
  calls.push(args)
  for(const item of cachedProjects.filter(x=>!args.length||x.project===args[1])){
   put(item.client);put(item.schemas+'/index.ts');put(item.schemas+'/model.ts')
  }
 }
 const [purchase,manual]=cachedProjects
 const check=(args,expected)=>{
  calls.length=0
  generateClients(root,args,run)
  assert.deepEqual(calls,expected)
 }
 check([], [['--project',purchase.project],['--project',manual.project]])
 check([], [])
 rmSync(join(root,purchase.schemas,'model.ts'))
 check([], [['--project',purchase.project]])
 put(manual.client,'modified')
 check([], [['--project',manual.project]])
 put(purchase.spec,'new spec')
 check([], [['--project',purchase.project]])
 for(const path of ['orval.config.ts','src/lib/merchivra-mutator.ts','package.json','pnpm-lock.yaml','scripts/ensure-orval-generated.mjs']){
  put(path,'changed')
  check([], [['--project',purchase.project],['--project',manual.project]])
 }
 check(['--all'],[[]])
 check([],[])
 check(['--project','fbaInbound'],[['--project','fbaInbound']])
 check(['--project',manual.project],[['--project',manual.project]])
 assert.throws(()=>generateClients(root,['--project','unknown'],run))
 put(purchase.spec,'failed generation')
 assert.throws(()=>generateClients(root,[],()=>{throw new Error('generator failed')}),/generator failed/)
 assert.equal(existsSync(join(root,purchase.stamp)),false)
 check([], [['--project',purchase.project]])
})
