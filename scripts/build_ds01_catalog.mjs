#!/usr/bin/env node
import assert from 'node:assert/strict'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { recordLinks, samples } from '../docs/design/prototypes/ds-01/page-samples.mjs'

const design = new URL('../docs/design/', import.meta.url)
const prototype = new URL('prototypes/ds-01/merchivra-ds-01.html', design)
const aliases = new Map([
 ['DASH',['dash','Dashboard']], ['ORD',['ord','All orders']], ['PO-O',['po','Purchase orders']],
 ['PROF',['profit','Profit overview']], ['INST-H',['instance','System health']]
])
const p1 = new Set(['CAT-C','CAT-I','LOG-C','ADS-A','PROF-I','OPS-N','DATA-L','SYS-C'])
const statuses = new Set(['active','observed','draft','review','pending','stale','blocked'])
const source = await readFile(new URL('navigation-and-page-states.md', design),'utf8')
const rows = [...source.matchAll(/^\| ([A-Z][A-Z0-9-]*) (\/\S+) (.*?) ([LWFP]\d*) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/gm)]
const contracts = new Map()

for (const file of (await readdir(design)).filter(name => /^pages-\d\d-.*\.md$/.test(name))) {
 const content = await readFile(new URL(file, design),'utf8')
 for (const [,id,pd] of content.matchAll(/^### ([A-Z][A-Z0-9-]*) .+?（(PD[^）]+)）$/gm)) {
  assert(!contracts.has(id), `Duplicate page contract: ${id}`)
  contracts.set(id,pd)
 }
}

assert.equal(rows.length,71,'Expected 71 page contracts including the hidden ledger')
assert.equal(new Set(rows.map(row=>row[1])).size,71,'Page IDs must be unique')
assert.equal(new Set(rows.map(row=>row[2])).size,71,'Candidate paths must be unique')
assert(rows.some(row=>row[1]==='FIN-L'&&row[4]==='P2'),'Ledger must remain hidden')
const admitted = new Set(rows.filter(row=>row[1]!=='FIN-L').map(row=>row[1]))
const entries = rows.filter(row=>row[1]!=='FIN-L').map(([,id,path,fr,layout,menu])=>{
 const [group,zh] = menu.split('／').map(value=>value.trim())
 const pd = contracts.get(id)
 const custom = aliases.get(id)
 const example = samples[id]
 assert(pd && fr && group && zh, `Missing contract information for ${id}`)
 assert(Boolean(custom)!==Boolean(example), `Expected exactly one page implementation for ${id}`)
 if (example) {
  assert(example.rows.length>=2, `Missing example records for ${id}`)
  assert(example.columns.every(value=>value.includes('|')||['SKU','ASIN','Seller SKU','FNSKU','ACOS','HTTP','Profile','Seller ID'].includes(value)), `Missing column translation: ${id}`)
  assert.equal(new Set(example.rows.map(row=>row[0])).size,example.rows.length,`Duplicate records for ${id}`)
  for(const row of example.rows) assert(row.length===example.columns.length+1&&statuses.has(row.at(-1)),`Invalid sample row for ${id}: ${row[0]}`)
  for(const related of example.related) assert(admitted.has(related)&&related!==id,`Invalid related page for ${id}: ${related}`)
  if(example.draft) assert(example.draft.length===3&&example.draft.every(value=>value.includes('|')||['SKU','Seller SKU'].includes(value)),`Invalid draft labels for ${id}`)
 }
 return {id,key:custom?.[0]??id.toLowerCase(),zh,en:custom?.[1]??example.title,group,path,fr,pd,layout,priority:p1.has(id)?'P1':'P0',example:example??null,records:recordLinks[id]??{}}
})
for (const [id,links] of Object.entries(recordLinks)) {
 assert(samples[id], `Record links require a catalog example: ${id}`)
 for (const [record,targets] of Object.entries(links)) {
  assert(samples[id].rows.some(row=>row[0]===record), `Link source not found: ${id}/${record}`)
  for (const [target,reference] of targets) {
   assert(admitted.has(target)&&target!==id,`Invalid record link: ${id}/${record} → ${target}`)
   assert(samples[target]?.rows.some(row=>row[0]===reference)||['ORD','PO-O'].includes(target),`Link target not found: ${target}/${reference}`)
  }
 }
}
assert.equal(entries.length,70)
assert.equal(entries.filter(entry=>entry.priority==='P1').length,8)
assert.equal(new Set(entries.map(entry=>entry.group)).size,15)
assert.equal(Object.keys(samples).length,65)
const html = await readFile(prototype,'utf8')
const block = /(<script id="page-catalog" type="application\/json">)[\s\S]*?(<\/script>)/
assert(block.test(html),'Missing inline page catalog block')
const json = '[\n'+entries.map(entry=>JSON.stringify(entry).replaceAll('<','\\u003c')).join(',\n')+'\n]'
const updated=html.replace(block,(_,start,end)=>`${start}\n${json}\n${end}`)
if(process.argv.includes('--check')) assert.equal(updated,html,'The inline page catalog is stale. Run node scripts/build_ds01_catalog.mjs')
else if(updated!==html) await writeFile(prototype,updated)
console.log('PASS DS-01 catalog: 70 pages, 62 P0, 8 P1, 15 groups; FIN-L hidden')
