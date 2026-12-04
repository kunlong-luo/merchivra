#!/usr/bin/env node
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const prototype = new URL('../docs/design/prototypes/ds-01/merchivra-ds-01.html', import.meta.url)

function verifyPrototype() {
 const find = selector => {
  const node = document.querySelector(selector)
  if (!node) throw new Error(`Missing ${selector}`)
  return node
 }
 const check = (condition, message) => {
  if (!condition) throw new Error(message)
 }
 const route = async fragment => {
  if (location.hash === fragment) return
  await new Promise(resolve => {
   window.addEventListener('hashchange', resolve, { once: true })
   location.hash = fragment
  })
 }
 const result = document.createElement('pre')
 result.id = 'ds01-smoke-result'
 result.hidden = true
 void (async () => {
  try {
   check(find('h1').textContent === '经营看板', 'Opening the file should display the dashboard')
   check(document.documentElement.scrollWidth <= innerWidth, 'Dashboard overflows the viewport')

   await route('#ord')
   const order = [...document.querySelectorAll('[data-action="order:DEMO-1048"]')].find(button => button.getClientRects().length)
   check(order, 'Visible sample order is missing')
   order.click()
   check(document.activeElement === find('#dialog-body .detail-summary'), 'Order drawer should focus its summary')
   check(find('.detail-amount strong').textContent === 'USD 39.90', 'Order drawer should preserve the original currency')
   check(find('#dialog-body').textContent.includes('结算归属'), 'Order drawer should show the settlement field')
   find('dialog[open] [data-action=close]').click()

   await route('#ord?state=denied')
   check(find('main [role=status] h2').textContent === '你无权访问此页面', 'Denied order state is missing')
   check(!document.querySelector('main table, main .rowcard'), 'Denied order state contains records')
   find('[data-action=feedback]').click()
   const note = find('#feedback-form textarea')
   check(document.activeElement === note, 'Feedback should focus the note field')
   note.value = 'DS-01 smoke review'

   let feedback
   let filename
   const createObjectURL = URL.createObjectURL
   const clickAnchor = HTMLAnchorElement.prototype.click
   try {
    URL.createObjectURL = blob => {
     feedback = blob
     return createObjectURL(blob)
    }
    HTMLAnchorElement.prototype.click = function () { filename = this.download }
    find('#feedback-form').requestSubmit()
    check(filename === 'merchivra-ds-01-feedback.txt' && feedback, 'Feedback download is missing')
   } finally {
    URL.createObjectURL = createObjectURL
    HTMLAnchorElement.prototype.click = clickAnchor
   }
   const text = await feedback.text()
   for (const field of ['PD38-O', '#ord?state=denied', 'zh-CN', 'CSS px', note.value]) {
    check(text.includes(field), `Feedback does not include ${field}`)
   }
   check(!text.includes('file://'), 'Feedback includes a local file path')
   find('dialog[open] [data-action=close]').click()

   await route('#po?state=error')
   find('main [role=alert] [data-action=restore]').click()
   check(location.hash === '#po' && document.querySelector('main table'), 'Recovering the sample should restore orders')
   const purchase = [...document.querySelectorAll('[data-action="po:PO-DEMO-004"]')].find(button => button.getClientRects().length)
   check(purchase, 'Visible sample purchase is missing')
   purchase.click()
   check(find('.detail-amount strong').textContent === 'CNY 14,880.00', 'Purchase drawer contract amount is incorrect')
   check(find('[data-action="approval:PO-DEMO-004"]').disabled, 'Purchase maker should not be able to approve')
   find('[data-action="actor:PO-DEMO-004"]').click()
   check(!find('[data-action="approval:PO-DEMO-004"]').disabled && document.activeElement.dataset.action === 'actor:PO-DEMO-004', 'Reviewer action or focus is incorrect')
   find('dialog[open] [data-action=close]').click()

   await route('#design')
   const sampleState = find('#design-state')
   sampleState.value = 'error'
   sampleState.dispatchEvent(new Event('change', { bubbles: true }))
   check(location.hash === '#design' && find('#design-state-sample [role=alert]'), 'Design sample should preview the error in place')
   find('#design-state-sample [data-action=design-restore]').click()
   check(sampleState.value === 'normal' && document.activeElement === sampleState, 'Design sample did not recover focus and state')
   sampleState.value = 'denied'
   sampleState.dispatchEvent(new Event('change', { bubbles: true }))
   const fullPage = new Promise(resolve => window.addEventListener('hashchange', resolve, { once: true }))
   find('#design-preview-form').requestSubmit()
   await fullPage
   check(location.hash === '#ord?state=denied' && !document.querySelector('main table'), 'Full example did not open the selected order state')

   await route('#profit?evidence=returns')
   check(find('dialog[open] h2').textContent === '退款 COGS 回转', 'Refund link should open the evidence drawer')
   check(find('#dialog-body').textContent.includes('未知'), 'Unverified refund amount should remain unknown')
   await route('#profit?state=denied&evidence=returns')
   check(!document.querySelector('dialog[open], main .metric'), 'Denied profit state contains evidence or metrics')

   const catalog = JSON.parse(find('#page-catalog').textContent)
   check(catalog.length === 70 && catalog.filter(entry => entry.priority === 'P0').length === 62, 'Unexpected prototype scope')
   await route('#directory')
   check(document.querySelectorAll('main [data-page-id]').length === 70, 'Page directory should include all admitted pages')
   const priority = find('#directory-priority')
   priority.value = 'P1'
   priority.dispatchEvent(new Event('change', { bubbles: true }))
   check(document.querySelectorAll('main [data-page-id]').length === 8, 'P1 directory filter count is incorrect')
   await route('#/catalog/products')
   check(find('h1').textContent === '商品档案', 'Candidate path does not resolve')
   find('[data-action=catalog-draft]').click()
   find('[name=field-0]').value = 'SKU-DEMO-NEW'
   find('[name=field-1]').value = '样例商品'
   find('#catalog-draft-form').requestSubmit()
   check(find('main').textContent.includes('SKU-DEMO-NEW'), 'Domain draft was not saved within the session')

   await route('#inst-t')
   check(find('main').textContent.includes('你无权访问此页面') && !find('header').textContent.includes('Amazon US'), 'Tenant directory must be denied by default in the instance shell')
   await route('#fin-l')
   check(find('h1').textContent === '原型页面未找到', 'Hidden ledger route should not open')
   await route('#ops-a?record=REVIEW-004')
   check(find('dialog[open] h2').textContent === 'REVIEW-004', 'Approval record deep link is missing')
   const approvalTarget = new Promise(resolve => window.addEventListener('hashchange', resolve, { once: true }))
   find('dialog [data-action="go:po?record=PO-DEMO-004"]').click()
   await approvalTarget
   check(find('dialog[open] h2').textContent === 'PO-DEMO-004' && find('[data-action="approval:PO-DEMO-004"]').disabled, 'Approval drill-down lost the source record or bypassed independent review')
   await route('#fin-b?record=PPG-DEMO-071&state=redacted')
   check(!document.querySelector('dialog[open],main table'), 'Restricted deep link exposes payout evidence')
   await route('#prof-p')
   find('[data-action="period-view:cash"]').click()
   check(find('main').textContent.includes('银行核证到账') && !document.querySelector('main table'), 'Cash flow and performance views must stay separate')

   let stateChecks = 0
   for (const entry of catalog) {
    await route('#'+entry.key+(entry.id==='INST-T'?'?state=normal':''))
    check(find('h1').textContent === entry.zh, `Wrong title for ${entry.id}`)
    check(document.documentElement.scrollWidth <= innerWidth, `Horizontal page overflow: ${entry.id}`)
    if (entry.example) {
     check(find('[data-prototype-page]').dataset.prototypePage === entry.id, `Wrong content for ${entry.id}`)
     check(find('main').textContent.includes(entry.example.rows[0][0].split('|')[0]), `Missing domain record: ${entry.id}`)
     const record = [...document.querySelectorAll('main [data-action="catalog-record:0"]')].find(button => button.getClientRects().length)
     check(record, `Missing visible detail action: ${entry.id}`)
     record.click()
     check(find('dialog[open] h2').textContent === entry.example.rows[0][0].split('|')[0], `Wrong detail drawer: ${entry.id}`)
     find('dialog[open] [data-action=close]').click()
    }
    for (const state of ['empty','setup','loading','error','denied','partial','stale','redacted']) {
     const control = find('#scenario')
     control.value = state
     control.dispatchEvent(new Event('change', { bubbles: true }))
     const notice = state==='error'?'main [role=alert]':state==='partial'||state==='stale'?'main .notice':'main [role=status]'
     check(document.querySelector(notice), `Missing ${state} state: ${entry.id}`)
     if (!['partial','stale'].includes(state)) check(!document.querySelector('main table, main .metric, main .catalog-card'), `Hidden state exposes content: ${entry.id}`)
     stateChecks++
    }
   }
   check(!performance.getEntriesByType('resource').some(entry=>/^https?:/.test(entry.name)), 'Prototype made an external resource request')
   result.textContent = `PASS DS-01 local open, state routes, recovery, evidence and feedback; ${catalog.length} pages, ${stateChecks} page states`
  } catch (error) {
   result.textContent = `FAIL ${error.message}`
  }
  document.body.append(result)
 })()
}

export async function buildSmokeHtml() {
 const html = await readFile(prototype, 'utf8')
 if (!html.includes('</body>')) throw new Error('DS-01 prototype has no closing body tag')
 return html.replace('</body>', `<script>(${verifyPrototype.toString()})()</script>\n</body>`)
}

async function main() {
 const directory = await mkdtemp(join(tmpdir(), 'merchivra-ds01-'))
 try {
  const input = join(directory, 'ds01-smoke.html')
  await writeFile(input, await buildSmokeHtml())
  const { stdout } = await run(process.env.CHROME_BIN || 'google-chrome', [
   '--headless=new', '--disable-background-networking', '--no-first-run',
   `--user-data-dir=${join(directory, 'chrome')}`, '--window-size=1440,1000',
   '--virtual-time-budget=4000', '--dump-dom', pathToFileURL(input).href
  ], { timeout: 30000, maxBuffer: 2 * 1024 * 1024 })
  const result = stdout.match(/<pre id="ds01-smoke-result"[^>]*>([^<]*)<\/pre>/)?.[1]
  if (!result?.startsWith('PASS ')) throw new Error(result || 'Chromium did not return a smoke result')
  console.log(result)
 } finally {
  await rm(directory, { recursive: true, force: true })
 }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
 main().catch(error => {
  console.error(`DS-01 smoke failed: ${error.message}`)
  process.exitCode = 1
 })
}
