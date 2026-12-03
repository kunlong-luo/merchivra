#!/usr/bin/env node
// Real localhost Next/Spring/PG18 personal-security smoke; synthetic CI secrets
// arrive only on stdin and are never printed, persisted or screenshotted.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {portFromChromeStderr} from './chrome_devtools_port.mjs'
assert.equal(process.env.GITHUB_ACTIONS,'true')
assert.equal(process.env.COMPOSE_PROJECT_NAME,'sec-password-ci')
assert.equal(process.env.SEC_PASSWORD_DISPOSABLE,'true')
let raw=''
for await(const chunk of process.stdin)raw+=chunk
const credentials=JSON.parse(raw)
raw=''
const directory=await mkdtemp(join(tmpdir(),'sec-password-chrome-'))
const chrome=spawn(process.env.CHROME_BIN,[
 '--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu',
 '--disable-extensions','--disable-background-networking','--no-first-run','--no-default-browser-check',
 '--remote-debugging-address=127.0.0.1','--remote-debugging-port=0',
 '--user-data-dir='+directory,'about:blank'
],{stdio:['ignore','ignore','pipe']})
let stderr='',socket
chrome.stderr.on('data',chunk=>{stderr=(stderr+String(chunk)).slice(-20000)})
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function until(fn,ms=30000){
 const end=Date.now()+ms
 while(Date.now()<end){const value=await fn();if(value)return value;await sleep(150)}
 throw new Error('Timed out waiting for browser state')
}
let stage='chrome startup'
try{
 const port=await until(async()=>{
  try{const text=await readFile(join(directory,'DevToolsActivePort'),'utf8');return Number(text.split('\n')[0])}
  catch{return portFromChromeStderr(stderr)}
 },60000)
 const target=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page')
 assert.ok(target?.webSocketDebuggerUrl)
 socket=new WebSocket(target.webSocketDebuggerUrl)
 await new Promise((resolve,reject)=>{
  socket.addEventListener('open',resolve,{once:true})
  socket.addEventListener('error',reject,{once:true})
 })
 let serial=0
 const pending=new Map()
 socket.addEventListener('message',event=>{
  const msg=JSON.parse(String(event.data))
  const item=pending.get(msg.id)
  if(item){pending.delete(msg.id);clearTimeout(item.timer);msg.error?item.reject(new Error('CDP command failed')):item.resolve(msg.result)}
 })
 const command=(method,params={})=>new Promise((resolve,reject)=>{
  const id=++serial
  const timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP command timed out'))},15000)
  pending.set(id,{resolve,reject,timer})
  socket.send(JSON.stringify({id,method,params}))
 })
 async function evaluate(expression){
  const result=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})
  if(result.exceptionDetails)throw new Error('Browser expression failed')
  return result.result.value
 }
 const query=s=>evaluate('Boolean(document.querySelector('+JSON.stringify(s)+'))')
 const wait=s=>until(()=>query(s))
 const click=s=>evaluate('document.querySelector('+JSON.stringify(s)+').click(); true')
 async function fill(s,value){
  await evaluate(`(()=>{const input=document.querySelector(${JSON.stringify(s)});
   Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(value)});
   input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));return true})()`)
 }
 const key=async(key,shift=false)=>{
  const windowsVirtualKeyCode={Tab:9,Escape:27,Enter:13}[key]
  assert.ok(windowsVirtualKeyCode)
  const fields={key,code:key,windowsVirtualKeyCode,nativeVirtualKeyCode:windowsVirtualKeyCode,
   modifiers:shift?8:0}
  const text=key==='Enter'?String.fromCharCode(13):''
  await command('Input.dispatchKeyEvent',{type:text?'keyDown':'rawKeyDown',...fields,text,unmodifiedText:text})
  await command('Input.dispatchKeyEvent',{type:'keyUp',...fields})
 }
 const focused=selector=>evaluate('document.activeElement === document.querySelector('+JSON.stringify(selector)+')')
 const focusWithin=()=>evaluate("Boolean(document.querySelector('.personal-security-dialog')?.contains(document.activeElement))")
 stage='real login'
 await command('Page.enable')
 await command('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
 await command('Page.navigate',{url:'http://127.0.0.1:3000/core'})
 await wait('#auth-username')
 await fill('#auth-username',credentials.username)
 await fill('#auth-password',credentials.current)
 await click('.auth-card button[type=submit]')
 await wait('.personal-security-trigger')
 stage='mobile keyboard open'
 await command('Page.bringToFront')
 await command('Emulation.setFocusEmulationEnabled',{enabled:true})
 await until(()=>evaluate('document.hasFocus()'),5000)
 await evaluate("document.querySelector('.personal-security-trigger').focus();true")
 await until(()=>focused('.personal-security-trigger'))
 await key('Enter')
 await wait('.personal-security-dialog')
 stage='mobile dialog bounds'
 assert.ok(await evaluate(`(()=>{const r=document.querySelector('.personal-security-dialog').getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1})()`))
 stage='mobile initial focus'
 await until(()=>focused('#personal-current-password'),5000)
 const order=['#personal-current-password','#personal-new-password','#personal-confirm-password',
  '.personal-security-actions button:first-child','.personal-security-actions button[type=submit]']
 stage='mobile forward tab cycle'
 for(let i=1;i<=order.length;i++){
  await key('Tab')
  await until(()=>focused(order[i%order.length]),3000)
  assert.ok(await focusWithin())
 }
 stage='mobile reverse tab cycle'
 await key('Tab',true)
 await until(()=>focused(order[order.length-1]),3000)
 assert.ok(await focusWithin())
 stage='mobile escape and focus return'
 await key('Escape')
 await until(async()=>!(await query('.personal-security-dialog')))
 await until(()=>focused('.personal-security-trigger'),5000)
 stage='desktop form and mismatch'
 await command('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false})
 await click('.personal-security-trigger')
 await wait('.personal-security-dialog')
 await fill('#personal-current-password',credentials.current)
 await fill('#personal-new-password',credentials.next)
 await fill('#personal-confirm-password',credentials.next+'x')
 await click('.personal-security-form button[type=submit]')
 await until(()=>evaluate("document.querySelector('.personal-security-form [role=alert]')?.textContent.includes('两次新密码不一致')"))
 assert.ok(await evaluate("[...document.querySelectorAll('.personal-security-form input')].every(i=>i.value==='')"))
 stage='actual password mutation and cache boundary'
 await fill('#personal-current-password',credentials.current)
 await fill('#personal-new-password',credentials.next)
 await fill('#personal-confirm-password',credentials.next)
 await click('.personal-security-form button[type=submit]')
 await wait('#auth-username')
 assert.ok(await evaluate("document.querySelector('.setup-hint')?.textContent.includes('密码已修改')"))
 assert.ok(await evaluate("!document.querySelector('.workspace')"))
 assert.ok(await evaluate("document.querySelector('#auth-password').value === ''"))
 console.log('PASS personal security real Chromium: mobile focus, desktop mismatch, successful change and fresh login')
}catch{
 // Never print an expression, browser console, URL containing secret data, or body.
 console.error('Personal security browser smoke failed at stage: '+stage)
 process.exitCode=1
}finally{
 if(socket)socket.close()
 chrome.kill('SIGTERM')
 await new Promise(resolve=>{if(chrome.exitCode!==null||chrome.signalCode!==null)resolve();else chrome.once('exit',resolve)})
 await rm(directory,{recursive:true,force:true})
}
