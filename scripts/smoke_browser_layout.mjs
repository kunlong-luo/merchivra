#!/usr/bin/env node
// Chromium layout smoke using built-in Node 24 WebSocket/CDP and a synthetic localhost API.
// No Amazon calls, production credentials, Playwright, or new npm dependencies.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdtemp, readFile, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { portFromChromeStderr } from './chrome_devtools_port.mjs'

// Only the real Next App Router is a supported authenticated browser target.
const nextTarget=process.env.MERCHIVRA_BROWSER_NEXT_URL??'http://127.0.0.1:3355'
const directDev=process.env.MERCHIVRA_NAVIGATION_ONLY==='1'
const fixturePort=directDev?3357:0
const output = resolve(process.argv[2] ?? 'browser-smoke-artifacts')
const tenant = '11111111-1111-4111-8111-111111111111'
const account = '22222222-2222-4222-8222-222222222222'
const market = '33333333-3333-4333-8333-333333333333'
// Separate, synthetically authorized second Marketplace for V106 scope tests.
const v106OtherMarket = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
const v106FinanceQueries=[]
const v106FinanceRows=Array.from({length:51},(_,i)=>({
  id:'96969696-9696-4969-8969-'+String(i+1).padStart(12,'0'),
  marketplaceId:market,
  sourceFamily:i%2?'SPAPI_FINANCES':'MANUAL',
  eventKey:'FIN-V106-'+String(i).padStart(3,'0'),
  dataOrigin:i%2?'LIVE':'MANUAL_UNVERIFIED',
  category:i%2?'AMAZON_FEE':'PRODUCT_SALES',
  amount:i%2?'-2.500000':'12.300000',currency:'USD',
  postedAt:new Date(Date.UTC(2026,10,8,12,0)-i*60_000).toISOString(),
  externalOrderId:null,
  sourceType:i%2?'SPAPI_FINANCES':'MANUAL_ENTRY',
  reviewStatus:'REVIEW_REQUIRED',reviewedOrderId:null
}))
const v106OtherEvent={
  ...v106FinanceRows[0],id:'97979797-9797-4979-8979-000000000001',
  marketplaceId:v106OtherMarket,eventKey:'FIN-V106-EU-ONLY',
  currency:'EUR',amount:'23.000000'
}

const v180Ids=['90909090-9090-4090-8090-909090909091','90909090-9090-4090-8090-909090909092']
const v180Jobs=v180Ids.map(id=>({
 id,state:'SUCCEEDED',after:'2026-09-01',before:'2026-10-01',
 currency:'USD',totalOrders:2,processedOrders:2,eligibleOrders:1,
 blockedOrders:1,retryCount:0,failureCode:null,manualAdsReference:'12.00',
 manualAdsCount:1,createdAt:'2026-11-01T00:00:00Z',
 completedAt:'2026-11-01T00:01:00Z',cohortFrozen:true,
 globalSourceSnapshot:false,financialSourceComplete:false,
 bankVerified:false,ledgerPosted:false
}))
const v180Report=(id)=>{
 const old=id===v180Ids[1]
 return {job:v180Jobs.find(x=>x.id===id),
  totals:{currency:'USD',eligibleOrders:1,blockedOrders:1,reviewedEvents:2,
   signedSales:old?'100.00':'101.10',signedAmazonFees:'-10.00',
   signedFbaFees:'-2.00',provisionalCogs:'-50.00',
   contribution:old?'38.00':'39.10'},
  skus:[],orders:[
   {orderId:'90909090-9090-4090-8090-909090909101',position:0,
    state:'ELIGIBLE',readiness:'READY',currency:'USD',
    sales:old?'100.00':'101.10',fees:'-10.00',fba:'-2.00',
    cogs:'-50.00',contribution:old?'38.00':'39.10',
    extractedAt:'2026-11-01T00:02:00Z',extractSha256:'a'.repeat(64)},
   {orderId:'90909090-9090-4090-8090-909090909102',position:1,
    state:'BLOCKED',readiness:'V180_SYNTHETIC_COST_MISSING',
    currency:'USD',sales:null,fees:null,fba:null,cogs:null,
    contribution:null,extractedAt:'2026-11-01T00:03:00Z',
    extractSha256:'b'.repeat(64)}
  ],orderOffset:0,hasMore:false}
}
const v180Cost={
 sourceId:'90909090-9090-4090-8090-909090909103',
 businessDate:'2026-11-01',category:'ADS_SPEND',currency:'USD',
 claimedAmount:'19.25',metadataReviewState:'REVIEWED_METADATA_ONLY',
 activeAllocationState:'APPROVED_UNVERIFIED',
 approvedUnverifiedAllocationAmount:'11.00',
 approvedUnverifiedUnallocatedAmount:'8.25',
 localIdentityStatus:'SHARED_REFERENCE_UNVERIFIED',approvalHeld:true,
 linkedSettlementLineCount:2,sharedSettlementLineCount:1,
 // V183 synthetic fixture must satisfy the real strict Zod contract.
 // Local conflict status is NOT a verified duplicate or profit eligibility.
 localAttributionStatus:'CONFLICT_EVIDENCE',
 localAttributionReasonCodes:[
  'SHARED_SETTLEMENT_LINE_CLAIM',
  'INDEPENDENT_EXTERNAL_CHARGE_PROOF_NOT_AVAILABLE'
 ],
 frozenIdentityCount:1,missingCaptureCount:1,
 independentReviewAuditComplete:false,
 externallyVerified:false,allowedToDeductFromProfit:false
}
// V218: isolated V216/V217 original-receipt read contract. These are
// synthetic local identities, never Amazon invoices or actual COGS.
const v218Receipt='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa18'
const v218Plan='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb18'
const v218Source='cccccccc-cccc-4ccc-8ccc-cccccccccc18'
const v218Queries=[]
const v254Queries=[]
let v254Status=200
function v254Candidate(marketplaceId) {
 const found=marketplaceId===market
 const source=(category,sourceId,total,allocated,remaining)=>({
  category,sourceId,originalCurrency:'USD',basisQuantity:3,allocatedQuantity:2,unallocatedQuantity:1,
  receiptCandidateAmount:total,allocatedCandidateAmount:allocated,unallocatedCandidateAmount:remaining
 })
 return {
  marketplaceId,purchaseReceiptId:v218Receipt,
  state:found?'LOCAL_PO_FREIGHT_DUTY_CANDIDATE_UNVERIFIED':'LOCAL_COST_COMPOSITION_HOLD',
  originalCurrency:found?'USD':null,receiptCandidateCost:found?'45.000000':null,
  allocatedCandidateCost:found?'30.000000':null,unallocatedCandidateCost:found?'15.000000':null,
  components:found?[
   source('PURCHASE_PO_REFERENCE',null,'30.000000','20.000000','10.000000'),
   source('INBOUND_FREIGHT',v218Source,'10.000000','6.666667','3.333333'),
   source('IMPORT_DUTY',v218Plan,'5.000000','3.333333','1.666667')
  ]:[],
  saleShares:found?[{claimId:v218Plan,candidateCost:'14.999999'},
   {claimId:v218Source,candidateCost:'15.000001'}]:[],
  blockerCodes:found?['EXTERNAL_COST_COVERAGE_UNPROVEN','QC_DENOMINATOR_AND_G1_UNAPPROVED']:
   ['CROSS_MARKETPLACE_RECEIPT_SCOPE_UNRESOLVED','EXTERNAL_COST_AND_G1_UNAPPROVED'],
  completeExternalCostCoverage:false,actualBatchCogsVerified:false,actualBatchCogs:null,
  postingAllowed:false,realizedNetProfit:null
 }
}
let v218ResponseStatus=200
const v218BaseBlockers=[
  'V112_LOCAL_MANUAL_PROPOSAL_IS_NOT_EXTERNAL_LANDED_COST',
  'G1_CAPITALIZATION_FX_AND_REFUND_POLICY_NOT_APPROVED',
  'PHYSICAL_SALE_RETURN_ORIGINAL_LOT_NOT_EXTERNALLY_VERIFIED',
  'SOURCE_COLLISION_ABSENCE_DOES_NOT_PROVE_COMPLETE_COVERAGE'
]
function v218Response(marketplaceId) {
  const found=marketplaceId===market
  return {
    marketplaceId,purchaseReceiptId:v218Receipt,
    ruleVersion:'V216_RECEIPT_V112_V91_V92_V165_READ_GATE_V1',
    sourceBasis:'V112_RECEIPT_EXACT_V91_V92_SOURCE_AND_V165_LOCAL_COLLISION_UNVERIFIED',
    localPlanCount:found?1:0,
    plans:found?[{
      planId:v218Plan,sourceId:v218Source,state:'APPROVED_UNVERIFIED',
      originalCurrency:'USD',localReceiptCandidateAmount:'40.000000',
      localAllReceiptsCandidateAmount:'95.000000',globalReceiptCount:2,
      crossSourceIdentitySignalCount:0,sharedSettlementLineCount:0,
      integrityState:'LOCAL_RECEIPT_ALLOCATION_INTACT_UNVERIFIED',
      blockerCodes:[],independentlyVerifiedLandedCost:false,
      actualLandedCost:null
    }]:[],
    blockerCodes:found?v218BaseBlockers:[...v218BaseBlockers,
      'NO_LOCAL_RECEIPT_COST_PROPOSAL_UNKNOWN_NOT_ZERO'],
    completeExternalCostCoverage:false,receiptLandedCostVerified:false,
    actualBatchCogsVerified:false,actualBatchCogs:null,
    postingAllowed:false,realizedNetProfit:null
  }
}
let mode = 'guest'
const uiEntryWrites=[],uiEntryWarehouses=[],uiEntrySuppliers=[]
// V104: mutable synthetic local PO for cancel/confirm without live operations.
const v104Order={
  id:'84222222-2222-4222-8222-222222222222',
  orderNumber:'PO-V104-CONFIRM-SYNTHETIC',
  supplierId:'22222222-2222-4222-8222-222222222222',
  status:'DRAFT',currency:'USD',
  createdBy:'11111111-1111-4111-8111-111111111111',
  approvedBy:null,notes:null,updatedAt:'2026-11-08T00:00:00Z'
}
let v104CancelWrites=0
let v104Cancelled=false
// V107: isolated procurement + warehouse ledger test records; these do NOT
// represent a production order, stock movement or Amazon inventory.
const v107WarehouseId='81818181-8181-4181-8181-818181818181'
const v107SkuId='82828282-8282-4282-8282-828282828282'
const v107OtherOrder={
 id:'83838383-8383-4383-8383-838383838383',
 orderNumber:'PO-V107-APPROVED-LOCAL',
 supplierId:'22222222-2222-4222-8222-222222222222',
 status:'APPROVED',currency:'USD',
 createdBy:'22222222-2222-4222-8222-222222222222',
 approvedBy:'11111111-1111-4111-8111-111111111111',
 notes:null,updatedAt:'2026-11-07T23:00:00Z'
}
const v107Suppliers=[
 {id:'22222222-2222-4222-8222-222222222222',
  code:'SUP-V107',name:'V107 Synthetic Supplier',status:'ACTIVE'},
 {id:'84848484-8484-4484-8484-848484848484',
  code:'SUP-V107-ARCHIVE',name:'V107 Archived Synthetic Supplier',status:'ARCHIVED'}
]
const v107Ledger=[
 {id:'85858585-8585-4585-8585-858585858585',
  warehouseId:v107WarehouseId,productSkuId:v107SkuId,
  internalSku:'V107-LOCAL-SKU',purchaseReceiptId:null,
  operationId:'86868686-8686-4686-8686-868686868686',
  inspectionId:null,quantity:-1,movementType:'TRANSFER_OUT',
  reason:'V107 synthetic transfer audit',createdAt:'2026-11-08T04:05:00Z'},
 {id:'87878787-8787-4787-8787-878787878787',
  warehouseId:v107WarehouseId,productSkuId:v107SkuId,
  internalSku:'V107-LOCAL-SKU',purchaseReceiptId:'88888888-8888-4888-8888-888888888888',
  operationId:null,inspectionId:null,quantity:3,
  movementType:'PURCHASE_RECEIPT',reason:null,
  createdAt:'2026-11-08T04:00:00Z'}
]
// V282: wholly synthetic category workbench; real HTTP/PG18 lives in V278/V280.
const v282Report='28428428-4284-4284-8284-284284284284'
const v282Mapping='a'.repeat(64),v282Evidence='b'.repeat(64),v282NewEvidence='c'.repeat(64)
const v282Root='/api/v1/finance/marketplaces/'+market+'/reports'
const v282Path=v282Root+'/'+v282Report
const v282Draft=v282Path+'/category-mapping-drafts'
const v282Types=[
 {transactionType:'Order',amountType:'ItemFees',amountDescription:'Commission',rowCount:1},
 {transactionType:'Order',amountType:'ItemPrice',amountDescription:'Principal',rowCount:100}
]
const v282Mappings=v282Types.map(({rowCount,...reportType},i)=>({reportType,
 category:i===0?'AMAZON_FEE':'PRODUCT_SALES'}))
const v282Blocked={mappingApproved:false,bankVerified:false,ledgerPosted:false,realizedNetProfit:null}
let v282Revision=false,v282Saved=false,v282Requested=false
const v282Writes=[]
const v282Requests=[]
let v105RequestedOpsFilter=null
const respond = (res, value, code = 200) => {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(value))
}
const mock = new Map([
  ['/api/v1/seller-marketplaces', [{
    id: market, sellerAccountId: account, marketplaceId: 'ATVPDKIKX0DER',
    region: 'NA', currency: 'USD', timezone: 'America/Los_Angeles',
    connectionStatus: 'UNCONFIGURED'
  }]],
  ['/api/v1/seller-marketplaces/' + market + '/listings', [
    { id: '44444444-4444-4444-8444-444444444444', sellerSku: 'TEST-SKU-100',
      asin: 'B000TEST00', fnsku: null, mappingStatus: 'ACTIVE',
      internalSku: 'CORE-100', sourceUpdatedAt: '2026-10-30T12:00:00Z', dataOrigin: 'MOCK' },
    { id: '44444444-4444-4444-8444-444444444445', sellerSku: 'TEST-SKU-200',
      asin: null, fnsku: null, mappingStatus: 'UNMAPPED',
      internalSku: null, sourceUpdatedAt: null, dataOrigin: 'UNVERIFIED' }
  ]],
  ['/api/v1/seller-marketplaces/' + market + '/orders', [
    { id: '55555555-5555-4555-8555-555555555555',
      externalOrderId: 'TEST-ORDER-100', itemCount: 2,
      fulfillmentStatus: 'SHIPPED', refundStatus: 'NONE',
      financialStatus: 'NOT_OBSERVED', sourceUpdatedAt: null, dataOrigin: 'MOCK' }
  ]],
  ['/api/v1/seller-marketplaces/' + market + '/inventory/fba', [
    { id: '66666666-6666-4666-8666-666666666666', sellerSku: 'TEST-SKU-100',
      quality: 'UNKNOWN', fulfillable: null, reserved: 0,
      observedAt: null, ingestedAt: '2026-10-30T12:00:00Z', dataOrigin: 'UNVERIFIED' }
  ]]
])
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css',
  '.svg':'image/svg+xml', '.png':'image/png', '.ico':'image/x-icon', '.woff2':'font/woff2' }
const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1')
  // Disposable browser-only writes; never forward to Next or a real database.
  if(mode==='ui-entry'&&req.method==='POST'&&['/api/v1/purchasing/warehouses','/api/v1/purchasing/suppliers'].includes(url.pathname)){
    if(req.headers['x-csrf-token']!=='V104_DISPOSABLE_BROWSER_CSRF_ONLY_12345')return respond(res,{error:'CSRF fixture denied'},403)
    let raw='';for await(const chunk of req)raw+=chunk
    const body=JSON.parse(raw),warehouse=url.pathname.endsWith('/warehouses')
    const code=warehouse?body.warehouseCode:body.supplierCode
    uiEntryWrites.push({warehouse,code,name:body.displayName})
    if(code==='UI-DENIED')return respond(res,{error:'fixture permission denied'},403)
    if(!['UI-WH','UI-SUP'].includes(code)||body.displayName!=='UI synthetic entry')return respond(res,{error:'unexpected fixture input'},400)
    const row={id:warehouse?'91919191-9191-4191-8191-919191919191':'92929292-9292-4292-8292-929292929292',code,name:body.displayName,status:'ACTIVE'}
    await sleep(1200)
    ;(warehouse?uiEntryWarehouses:uiEntrySuppliers).push(row)
    return respond(res,row,201)
  }
  if(['empty-tenant','team-disabled'].includes(mode)&&url.pathname==='/api/v1/seller-marketplaces')return respond(res,[])
  if(mode==='market-error'&&url.pathname==='/api/v1/seller-marketplaces')return respond(res,{error:'fixture unavailable'},503)
  if(mode==='market-denied'&&url.pathname==='/api/v1/seller-marketplaces')return respond(res,{error:'fixture forbidden'},403)
  if(mode==='team-disabled'&&url.pathname.startsWith('/api/v1/team/'))return respond(res,{error:'fixture disabled'},404)
  if(mode==='empty-tenant'&&url.pathname.startsWith('/api/v1/demo/'))return respond(res,{error:'fixture disabled'},404)
  if(mode==='empty-tenant'&&url.pathname==='/api/v1/operations/summary')return respond(res,{open:0,acknowledged:0,done:0,cleared:0,snoozed:0})
  if(mode==='empty-tenant'&&url.pathname==='/api/v1/operations/findings/page')return respond(res,{items:[],nextCursor:null,hasMore:false,pageSize:50})
  if(mode==='empty-tenant'&&url.pathname==='/api/v1/business-overview')return respond(res,{
    capturedAt:'2026-12-03T00:00:00Z',sourceSnapshotFrozen:false,financialSourceComplete:false,
    bankVerified:false,ledgerPosted:false,crossCurrencyTotalsAvailable:false,mixedCurrencies:false,marketplaces:[]
  })
  // The React core screens have used V86/V87/V88 server-side pages since
  // those versions. Keep the synthetic browser fixture contract in sync; the
  // original uncapped array endpoints below remain for legacy consumers.
  const limit = Number(url.searchParams.get('limit') ?? '50')
  const search = url.searchParams.get('search') ?? ''
  const emptyCursorPage = items => ({
    items:items.slice(0,limit), nextCursor:null, hasMore:false, pageSize:limit
  })
  // Synthetic CSRF token exists only in this disposable localhost server.
  // V101 tests the real Spring Session/CSRF behavior separately.
  if(url.pathname==='/api/v1/auth/csrf')
    return respond(res,{token:'V104_DISPOSABLE_BROWSER_CSRF_ONLY_12345',
      headerName:'X-CSRF-TOKEN'})
  // V282 fixture scoped to the finance route and this exact report. The
  // visible 100 lines do not contain the Commission type at row 101.
  if(mode==='finance'&&url.pathname===v282Root){
    v282Requests.push({path:'/reports',method:req.method})
    return respond(res,[{
    id:v282Report,marketplaceId:market,reportId:'V282-SYNTHETIC-REPORT',
    documentId:'V282-SYNTHETIC-DOC',documentSha256:'d'.repeat(64),
    settlementReference:'V282-SYNTHETIC-SETTLEMENT',statementCurrency:'USD',
    declaredNet:'18.00',lineCount:101,importedAt:'2026-11-26T00:00:00Z'
  }])
  }
  if(mode==='finance'&&url.pathname.startsWith(v282Path+'/')){
    const path=url.pathname.slice(v282Path.length)
    v282Requests.push({path,method:req.method})
    if(path==='/lines')return respond(res,Array.from({length:100},(_,i)=>({
      lineNumber:i+1,transactionType:'Order',amountType:'ItemPrice',amountDescription:'Principal',
      orderId:'V282-SYNTHETIC-ORDER',signedAmount:'0.20',currency:'USD'
    })))
    if(path==='/review')return respond(res,{rowCount:101,signedLineTotal:'18.00',currency:'USD',
      distinctOrderReferences:1,bankVerified:false,reconciledToFinances:false})
    if(path==='/finance-comparison')return respond(res,{
      reportId:v282Report,settlementId:'V282-SYNTHETIC-SETTLEMENT',currency:'USD',
      reportedNet:'18.00',reportLinesNet:'18.00',financesNet:'18.00',
      financeTransactionCount:1,otherCurrencyTransactionCount:0,expectedReportLineCount:101,
      actualReportLineCount:101,foreignCurrencyReportLineCount:0,multiplyReferencedFinancesEventCount:0,
      otherReportSameSettlementCount:0,state:'SOURCE_AMOUNTS_AGREE_UNVERIFIED',reconciled:false,bankVerified:false
    })
    if(path==='/source-review')return respond(res,{state:'NOT_REQUESTED',
      sourceState:'SOURCE_AMOUNTS_AGREE_UNVERIFIED',requestedBy:null,decidedBy:null,
      requestedAt:null,decidedAt:null,version:0,evidenceCurrent:false,bankVerified:false,ledgerPosted:false})
    if(path==='/category-types')return respond(res,{reportId:v282Report,state:'REPORT_TYPES_READY',
      expectedRows:101,actualRows:101,types:v282Types,mappingApproved:false,bankVerified:false})
    const draft={...v282Blocked,reportId:v282Report,mappingSha256:v282Mapping,
      state:'LOCAL_IMMUTABLE_MAPPING_DRAFT',mappings:v282Mappings}
    const currentEvidence=v282Revision?v282NewEvidence:v282Evidence
    const review={mappingSha256:v282Mapping,evidenceSha256:currentEvidence,
      state:'LOCAL_CATEGORY_REVIEW_REQUESTED',requestedBy:account,approvedBy:null,
      mappingActivated:false,bankVerified:false,ledgerPosted:false,realizedNetProfit:null}
    if(req.method==='POST'&&path.startsWith('/category-mapping-drafts')){
      if(req.headers['x-csrf-token']!=='V104_DISPOSABLE_BROWSER_CSRF_ONLY_12345')
        return respond(res,{error:'fixture CSRF rejected'},403)
      let raw='';for await(const chunk of req)raw+=chunk
      let body;try{body=JSON.parse(raw)}catch{return respond(res,{error:'bad JSON'},400)}
      v282Writes.push({path,body})
      if(url.pathname===v282Draft){
        if(JSON.stringify(body)!==JSON.stringify(v282Mappings))
          return respond(res,{error:'fixture exact types required'},400)
        v282Saved=true;return respond(res,draft)
      }
      if(path==='/category-mapping-drafts/'+v282Mapping+'/reviews/'+currentEvidence+'/request'
          &&v282Saved&&!v282Revision&&body.reason==='V282 synthetic review rationale'){
        v282Requested=true;return respond(res,review)
      }
      if(path.endsWith('/approve'))return respond(res,{error:'self review rejected'},403)
      return respond(res,{error:'stale evidence'},409)
    }
    if(v282Saved&&path==='/category-mapping-drafts/'+v282Mapping)return respond(res,draft)
    if(v282Saved&&path==='/category-mapping-drafts/'+v282Mapping+'/preview')return respond(res,{
      mappingSha256:v282Mapping,evidenceSha256:currentEvidence,mappingApproved:false,
      preview:{...v282Blocked,state:'LOCAL_CATEGORY_AMOUNTS_AGREE_UNVERIFIED',
        sourceState:'SOURCE_AMOUNTS_AGREE_UNVERIFIED',currency:'USD',unmappedReportRows:0,
        unmappedFinanceLeaves:0,unusedMappings:0,mismatchedBuckets:0,categoryTotals:[
          {category:'AMAZON_FEE',direction:-1,reports:'-2.00',finances:'-2.00'},
          {category:'PRODUCT_SALES',direction:1,reports:'20.00',finances:'20.00'}
        ]}
    })
    if(path.includes('/reviews/'))return v282Requested&&!v282Revision&&path.endsWith(v282Evidence)?
      respond(res,review):respond(res,{error:'no current review'},409)
  }
  // V254 synthetic browser-only contract; no actual external costs.
  const v254Match=url.pathname.match(/^\/api\/v1\/finance\/marketplaces\/([^/]+)\/purchase-receipts\/([^/]+)\/cost-composition-candidate$/)
  if(v254Match){
    const [,marketplaceId,receiptId]=v254Match
    v254Queries.push({marketplaceId,receiptId,method:req.method})
    if(req.method!=='GET')return respond(res,{error:'V254 read only'},405)
    if(![market,v106OtherMarket].includes(marketplaceId)||receiptId!==v218Receipt)
      return respond(res,{error:'V254 scope mismatch'},404)
    if(v254Status!==200)return respond(res,{error:'V254 synthetic failure'},v254Status)
    return respond(res,v254Candidate(marketplaceId))
  }
  // V218 exact Owner GET fixture. A status change is controlled ONLY by
  // this disposable test, not a real credential or production server.
  const v218Match=url.pathname.match(/^\/api\/v1\/finance\/marketplaces\/([^/]+)\/purchase-receipts\/([^/]+)\/manual-cost-integrity$/)
  if(v218Match) {
    const [,marketplaceId,receiptId]=v218Match
    v218Queries.push({marketplaceId,receiptId,method:req.method})
    if(req.method!=='GET')return respond(res,{error:'V218 read only'},405)
    if(![market,v106OtherMarket].includes(marketplaceId)
      ||receiptId!==v218Receipt)return respond(res,{error:'V218 scoped not found'},404)
    if(v218ResponseStatus!==200)
      return respond(res,{error:'V218 simulated scoped hold'},v218ResponseStatus)
    return respond(res,v218Response(marketplaceId))
  }
  // V106 synthetic finance exception scan has a valid read-only response,
  // not a generic [] that falsely renders a Zod parse error on screenshot.
  if([market,v106OtherMarket].some(id=>
    url.pathname===`/api/v1/finance/marketplaces/${id}/exceptions`))
    return respond(res,{
      scannedSourceTransactions:0,scannedSettlements:0,scannedOrders:0,
      partialScan:false,issueCount:0,findings:[]
    })
  // V180: synthetic V64 frozen versions / fee-to-bill reference only.
  if(url.pathname==='/api/v1/finance/marketplaces/'+market+'/profit-reports'
     && req.method==='GET')return respond(res,v180Jobs)
  if(url.pathname.startsWith('/api/v1/finance/marketplaces/'+market+
      '/profit-reports/') && req.method==='GET'){
    const id=url.pathname.split('/').at(-1)
    return v180Ids.includes(id)?respond(res,v180Report(id)):
      respond(res,{error:'missing synthetic report'},404)
  }
  if(url.pathname==='/api/v1/finance/marketplaces/'+market+
      '/cost-profit-readiness' && req.method==='GET')
    return respond(res,{
     marketplaceId:market,periodStart:url.searchParams.get('periodStart'),
     periodEndExclusive:url.searchParams.get('periodEndExclusive'),
     buckets:[{category:'ADS_SPEND',currency:'USD',sourceCount:1,
      independentlyReviewedMetadataCount:1,claimedAmount:'19.25',
      reviewedUnverifiedAmount:'19.25',
      approvedUnverifiedAllocationAmount:'11.00',
      approvedUnverifiedUnallocatedAmount:'8.25',sharedLineSourceCount:1,
      externallyVerified:false,allowedToDeductFromProfit:false}],
     sources:[v180Cost],hasMore:false,nextBeforeDate:null,nextBeforeId:null,
     // One synthetic source with two V94 links (new V102 capture + legacy
     // missing snapshot); global blockers must include all sources, not just
     // the 50-row local page. No actual bank/Amazon expenses are certified.
     evidenceBarriers:{
      sourceCount:1,metadataReviewPendingSourceCount:1,
      noSettlementAssociationSourceCount:0,
      missingFrozenCaptureSourceCount:1,
      sharedSettlementLineSourceCount:1,
      pendingLineReviewSourceCount:1,
      missingLineAuditSourceCount:0,
      multipleLineClaimsSourceCount:1,
      externallyUnverifiedSourceCount:1,
      blockerCodes:[
       'EIGHT_COST_CATEGORIES_NOT_EXTERNALLY_ATTESTED',
       'BANK_SETTLEMENT_NOT_RECONCILED',
       'REALIZED_PROFIT_PROVENANCE_INCOMPLETE',
       'CREATION_TIME_V102_CAPTURE_GAPS',
       'SHARED_SETTLEMENT_LINE_CLAIMS'
      ],
      eligibleForV162OrV64Profit:false
     },
     categoriesWithoutVerifiedExternalCoverage:[
      'ADS_SPEND','INBOUND_FREIGHT','FBA_STORAGE','FBM_SHIPPING',
      'RETURN_HANDLING','IMPORT_DUTY','PAYMENT_AND_FX','OTHER_OPERATING'
     ],
     fullCostCovered:false,bankReconciled:false,
     realizedNetProfitVerified:false,realizedNetProfit:null
    })
  // V181 composite imported-line identity: one fresh frozen link and one
  // pre-V102 link with explicitly absent capture. All local synthetic GETs.
  const costLinks='/api/v1/finance/marketplaces/'+market+
    '/cost-sources/'+v180Cost.sourceId+'/settlement-line-links'
  const v181New='90909090-9090-4090-8090-909090909104'
  const v181Old='90909090-9090-4090-8090-909090909105'
  if(url.pathname===costLinks && req.method==='GET')
    return respond(res,[v181New,v181Old].map((id,i)=>({
      id,sourceId:v180Cost.sourceId,reportId:v180Ids[0],
      lineNumber:i+1,sourceAmount:'19.25',sourceCurrency:'USD',
      signedLineAmount:'-19.25',lineCurrency:'USD',
      similarity:'AMOUNT_ONLY_NO_IDENTITY',state:'OPEN',
      evidenceOrigin:'LOCAL_LINE_ASSOCIATION',
      recordedBy:account,recordedAt:'2026-11-20T00:00:00Z',
      reviewedBy:null,reviewedAt:null,confirmedDuplicate:false,
      financialHoldCleared:false,netProfitVerified:false
    })))
  if(url.pathname===costLinks+'/'+v181New+'/composite-identity'
    && req.method==='GET')
    return respond(res,{
      linkId:v181New,captureStatus:'FROZEN_IMPORTED_LINE_METADATA_UNVERIFIED',
      reportId:v180Ids[0],lineNumber:1,amazonReportId:'V181-MOCK-REPORT-1',
      reportDocumentId:'V181-MOCK-DOC-1',reportDocumentSha256:'a'.repeat(64),
      transactionType:'Order',amountType:'ItemFees',
      amountDescription:'Synthetic fulfillment fee',
      externalOrderId:'V181-SYNTHETIC-ORDER',
      lineSignedAmount:'-19.25',currency:'USD',
      recordedBy:account,capturedAt:'2026-11-20T00:00:00Z',
      externalChargeVerified:false,duplicateDebitVerified:false,
      bankVerified:false,netProfitEligible:false
    })
  if(url.pathname===costLinks+'/'+v181Old+'/composite-identity'
    && req.method==='GET')
    return respond(res,{
      linkId:v181Old,captureStatus:'CAPTURE_NOT_AVAILABLE',
      reportId:v180Ids[0],lineNumber:2,
      amazonReportId:null,reportDocumentId:null,
      reportDocumentSha256:null,transactionType:null,amountType:null,
      amountDescription:null,externalOrderId:null,
      lineSignedAmount:null,currency:null,recordedBy:null,capturedAt:null,
      externalChargeVerified:false,duplicateDebitVerified:false,
      bankVerified:false,netProfitEligible:false
    })
  // Finance: real 50-row server cursor shape, not a fake client paginator.
  // Every row and Marketplace is synthetic; no Amazon credentials or calls.
  if(url.pathname===`/api/v1/finance/marketplaces/${market}/events`){
    const beforeAt=url.searchParams.get('beforeAt')
    const beforeId=url.searchParams.get('beforeId')
    v106FinanceQueries.push({marketplaceId:market,beforeAt,beforeId})
    if(req.method!=='GET')return respond(res,{error:'read-only synthetic fixture'},405)
    const rows=v106FinanceRows.filter(e=>!beforeAt||e.postedAt<beforeAt)
    return respond(res,rows.slice(0,Math.min(50,limit)))
  }
  if(url.pathname===`/api/v1/finance/marketplaces/${v106OtherMarket}/events`){
    v106FinanceQueries.push({marketplaceId:v106OtherMarket,
      beforeAt:url.searchParams.get('beforeAt'),
      beforeId:url.searchParams.get('beforeId')})
    return respond(res,[v106OtherEvent])
  }
  if(url.pathname==='/api/v1/purchasing/suppliers' && req.method==='GET')
    return respond(res,mode==='ui-entry'?[...v107Suppliers,...uiEntrySuppliers]:v107Suppliers)
  // V111/V114: the real React supplier and warehouse pickers now require
  // server-scoped pages; old array mock alone silently emptied the workspace.
  if(url.pathname==='/api/v1/purchasing/suppliers/page' && req.method==='GET'){
    const status=url.searchParams.get('status')??'ALL'
    const prefix=(url.searchParams.get('prefix')??'').toUpperCase()
    return respond(res,emptyCursorPage((mode==='ui-entry'?[...v107Suppliers,...uiEntrySuppliers]:v107Suppliers).filter(x=>
      (status==='ALL'||x.status===status)&&x.code.startsWith(prefix))))
  }
  if(url.pathname==='/api/v1/purchasing/warehouses' && req.method==='GET')
    return respond(res,[{id:v107WarehouseId,code:'WH-V107',
      name:'V107 Local Warehouse',status:'ACTIVE'},...(mode==='ui-entry'?uiEntryWarehouses:[])])
  if(url.pathname==='/api/v1/purchasing/warehouses/page' && req.method==='GET'){
    const status=url.searchParams.get('status')??'ALL'
    const prefix=(url.searchParams.get('prefix')??'').toUpperCase()
    const rows=[{id:v107WarehouseId,code:'WH-V107',
      name:'V107 Local Warehouse',status:'ACTIVE'}]
      .filter(x=>(status==='ALL'||x.status===status)&&x.code.startsWith(prefix))
    return respond(res,emptyCursorPage(rows))
  }
  if(url.pathname==='/api/v1/purchasing/warehouses/item' && req.method==='GET'){
    if(url.searchParams.get('warehouseId')!==v107WarehouseId)
      return respond(res,{message:'Unknown synthetic warehouse'},404)
    return respond(res,{id:v107WarehouseId,code:'WH-V107',
      name:'V107 Local Warehouse',status:'ACTIVE'})
  }
  if(url.pathname==='/api/v1/purchasing/warehouse-stock' && req.method==='GET'
     && url.searchParams.get('warehouseId')===v107WarehouseId)
    return respond(res,[{warehouseId:v107WarehouseId,
      productSkuId:v107SkuId,internalSku:'V107-LOCAL-SKU',
      recordedReceivedQuantity:3,onHandQuantity:2}])
  if(url.pathname==='/api/v1/purchasing/warehouse-stock/page' && req.method==='GET'
     && url.searchParams.get('warehouseId')===v107WarehouseId)
    return respond(res,emptyCursorPage([{warehouseId:v107WarehouseId,
      productSkuId:v107SkuId,internalSku:'V107-LOCAL-SKU',
      recordedReceivedQuantity:3,onHandQuantity:2}]))
  if(url.pathname==='/api/v1/purchasing/warehouse-stock/item' && req.method==='GET'
     && url.searchParams.get('warehouseId')===v107WarehouseId
     && url.searchParams.get('productSkuId')===v107SkuId)
    return respond(res,{warehouseId:v107WarehouseId,
      productSkuId:v107SkuId,internalSku:'V107-LOCAL-SKU',
      recordedReceivedQuantity:3,onHandQuantity:2})
  if(url.pathname==='/api/v1/purchasing/warehouse-ledger' && req.method==='GET'
     && url.searchParams.get('warehouseId')===v107WarehouseId)
    return respond(res,v107Ledger)
  if(url.pathname==='/api/v1/purchasing/warehouse-ledger/page' && req.method==='GET'
     && url.searchParams.get('warehouseId')===v107WarehouseId){
    const movementType=url.searchParams.get('movementType')??'ALL'
    const search=(url.searchParams.get('search')??'').toUpperCase()
    return respond(res,emptyCursorPage(v107Ledger.filter(x=>
      (movementType==='ALL'||x.movementType===movementType)&&
       x.internalSku.toUpperCase().includes(search))))
  }
  // V218: provide a real V46 purchase-receipt page to drive the
  // purchasing -> V216 Owner cost query from an actual received row.
  if(url.pathname==='/api/v1/purchasing/receipt-batches/orders/'+v107OtherOrder.id+'/page'
      && req.method==='GET')
    return respond(res,emptyCursorPage([{
      receiptId:v218Receipt,warehouseId:v107WarehouseId,
      productSkuId:v107SkuId,lotCode:'V218-SYNTHETIC-RECEIPT',
      receivedQuantity:3,status:'PENDING_QC',
      inspectionId:null,acceptedQuantity:0,rejectedQuantity:0,
      inspectedBy:null,releasedBy:null,createdAt:'2026-11-08T00:00:00Z'
    }]))
  if(url.pathname==='/api/v1/purchasing/receipt-batches/orders/'+v107OtherOrder.id+'/summary'
      && req.method==='GET')
    return respond(res,{pendingReceivedUnits:3,awaitingReleaseAcceptedUnits:0,
      pendingBatchCount:1,awaitingReleaseBatchCount:0})
  // V110: purchase list status/search are handled by server, not client-side
  // filtering of the first 100 records. Fake fixture is explicitly synthetic.
  if(url.pathname==='/api/v1/purchasing/orders/page' && req.method==='GET'){
    const status=url.searchParams.get('status')??'ALL'
    const search=(url.searchParams.get('search')??'').toUpperCase()
    const size=Number(url.searchParams.get('limit')??50)
    const rows=[{...v104Order,status:v104Cancelled?'CANCELLED':'DRAFT'},
      v107OtherOrder].filter(row=>(status==='ALL'||row.status===status) &&
        row.orderNumber.toUpperCase().includes(search))
    return respond(res,{items:rows.slice(0,size),
      nextCursor:null,hasMore:false,pageSize:size})
  }
  if(url.pathname==='/api/v1/purchasing/orders' && req.method==='GET')
    return respond(res,[{...v104Order,status:v104Cancelled?'CANCELLED':'DRAFT'},
      v107OtherOrder])
  if(url.pathname===`/api/v1/purchasing/orders/${v104Order.id}/cancel`
     && req.method==='POST'){
    if(mode==='guest'||req.headers['x-csrf-token']!=='V104_DISPOSABLE_BROWSER_CSRF_ONLY_12345')
      return respond(res,{error:'synthetic CSRF guard rejected write'},403)
    v104CancelWrites++
    v104Cancelled=true
    return respond(res,{order:{...v104Order,status:'CANCELLED'},lines:[]})
  }
  if (url.pathname === '/api/v1/seller-marketplaces/' + market + '/listings/page') {
    const field = url.searchParams.get('field') ?? 'SELLER_SKU'
    const mappingStatus = url.searchParams.get('status') ?? 'ALL'
    const items = mock.get('/api/v1/seller-marketplaces/' + market + '/listings')
      .filter(x => (mappingStatus === 'ALL' || x.mappingStatus === mappingStatus)
        && (field === 'ASIN' ? x.asin ?? '' : x.sellerSku).startsWith(search))
      .map(x => ({...x,activeMappingVersion:x.mappingStatus==='ACTIVE'?1:null,
        latestMappingVersion:x.mappingStatus==='ACTIVE'?1:null}))
    return respond(res, {...emptyCursorPage(items),field,searchPrefix:search,mappingStatus})
  }
  if (url.pathname === '/api/v1/seller-marketplaces/' + market + '/orders/page') {
    const items = mock.get('/api/v1/seller-marketplaces/' + market + '/orders')
      .filter(x => x.externalOrderId.startsWith(search))
    return respond(res, {...emptyCursorPage(items),searchPrefix:search})
  }
  if (url.pathname === '/api/v1/seller-marketplaces/' + market + '/inventory/fba/page') {
    const quality = url.searchParams.get('quality') ?? 'ALL'
    const origin = url.searchParams.get('origin') ?? 'ALL'
    const items = mock.get('/api/v1/seller-marketplaces/' + market + '/inventory/fba')
      .filter(x => x.sellerSku.startsWith(search)
        && (quality==='ALL'||x.quality===quality)
        && (origin==='ALL'||x.dataOrigin===origin))
    return respond(res, {...emptyCursorPage(items),
      searchPrefix:search,quality,origin})
  }
  if (url.pathname === '/api/v1/auth/me') {
    return mode === 'guest' ? respond(res, { error:'Not authenticated' }, 401)
      : respond(res, { userId: account, activeTenantId: tenant, availableTenantIds:[tenant],
          isOwner: mode !== 'staff' })
  }
  if (url.pathname === '/api/v1/ping') return respond(res, { service:'merchivra',status:'ok',stage:'MOCK_BROWSER' })
  if (url.pathname === '/api/v1/team/members') return respond(res, [
    {userId:account,loginName:'local-smoke-admin',status:'ACTIVE',reviewer:false},
    {userId:'88888888-8888-4888-8888-888888888888',loginName:'ops-reviewer',status:'ACTIVE',reviewer:true}
  ])
  if (url.pathname === '/api/v1/team/invitations') return respond(res, [
    {id:'99999999-9999-4999-8999-999999999999',
     loginName:'another-owner',status:'PENDING',expiresAt:'2026-11-01T00:00:00Z'}
  ])
  if (url.pathname === '/api/v1/orders-sync/' + market)
    return respond(res, {
      jobId:null,state:'NOT_STARTED',committedPages:0,leaseEpoch:0,
      windowAfter:null,windowBefore:null,lastSafeWatermark:null,
      nextAttemptAt:null,lastFailureCode:null
    })
  if (url.pathname === '/api/v1/fba/marketplaces/' + market + '/purchase-reconciliation')
    return respond(res,{
      truncated:false,shipmentScope:1,
      totals:{examinedLines:1,high:0,warning:1,informational:0,
        pendingIdentity:1,unlinked:0,localVariance:0},
      lines:[{
        shipmentId:'abcd1111-1111-4111-8111-111111111111',
        shipmentReference:'V75-LOCAL-FBA',shipmentState:'DRAFT',
        shipmentOrigin:'MOCK',
        inboundLineId:'abcd2222-2222-4222-8222-222222222222',
        sellerSku:'TEST-SKU-100',plannedQuantity:12,locallyReportedQuantity:0,
        localVarianceDecision:null,
        linkId:'abcd3333-3333-4333-8333-333333333333',
        linkState:'PROPOSED',
        proofReference:'V75 synthetic proof is NOT Amazon evidence',
        purchaseOrderId:'abcd4444-4444-4444-8444-444444444444',
        purchaseOrderNumber:'PO-V75-LOCAL',purchaseOrderState:'APPROVED',
        purchaseOrderedQuantity:20,purchaseLocalReceivedQuantity:4,
        asnId:null,asnState:null,asnReportedQuantity:null,
        asnLocalReceivedQuantity:null,
        findingCode:'PENDING_IDENTITY_REVIEW',severity:'WARNING',
        recommendedAction:'SECOND_OWNER_REVIEW'
      }],amazonVerified:false,fbaStockCredited:false
    })
  if (url.pathname === '/api/v1/fba/marketplaces/' + market + '/shipments'
      || url.pathname === '/api/v1/fba/marketplaces/' + market + '/shipments/page') {
    const shipments=[{
      id:'abcd1111-1111-4111-8111-111111111111',reference:'V75-LOCAL-FBA',
      origin:'MOCK',state:'DRAFT',createdAt:'2026-11-02T00:00:00Z',
      dispatchedAt:null,reviewStartedAt:null,reconciledAt:null
    }]
    if (url.pathname.endsWith('/page')) {
      const state=url.searchParams.get('state')??'ALL'
      const items=shipments.filter(x=>x.reference.startsWith(search)
        && (state==='ALL'||x.state===state))
      return respond(res,{...emptyCursorPage(items),searchPrefix:search,state})
    }
    return respond(res,shipments)
  }
  if (url.pathname === '/api/v1/fba/marketplaces/' + market + '/shipments/in-transit')
    return respond(res,[])
  if (url.pathname === '/api/v1/fba/marketplaces/' + market +
      '/shipments/abcd1111-1111-4111-8111-111111111111')
    return respond(res,{
      shipment:{id:'abcd1111-1111-4111-8111-111111111111',
        reference:'V75-LOCAL-FBA',origin:'MOCK',state:'DRAFT',
        createdAt:'2026-11-02T00:00:00Z',dispatchedAt:null,
        reviewStartedAt:null,reconciledAt:null},
      lines:[{id:'abcd2222-2222-4222-8222-222222222222',
        sellerSku:'TEST-SKU-100',plannedQuantity:12,
        reportedReceived:0,estimatedInTransit:null,delta:-12,
        decision:null,reviewedBy:null,reviewNote:null,reviewedAt:null}],
      receipts:[],amazonVerified:false,fbaStockCredited:false
    })
  // V147 reads complete source keyset pages; keep the historical array stub
  // for legacy clients, but return real pagination metadata for /page.
  if (url.pathname === '/api/v1/fba/marketplaces/' + market +
      '/shipments/abcd1111-1111-4111-8111-111111111111/purchase-links' ||
      url.pathname === '/api/v1/fba/marketplaces/' + market +
      '/shipments/abcd1111-1111-4111-8111-111111111111/purchase-links/page') {
    const fixture=[{
      id:'abcd3333-3333-4333-8333-333333333333',
      shipmentId:'abcd1111-1111-4111-8111-111111111111',
      inboundLineId:'abcd2222-2222-4222-8222-222222222222',
      sellerSku:'TEST-SKU-100',shipmentState:'DRAFT',shipmentOrigin:'MOCK',
      inboundPlannedQuantity:12,inboundReportedReceived:0,
      purchaseOrderId:'abcd4444-4444-4444-8444-444444444444',
      purchaseOrderLineId:'abcd5555-5555-4555-8555-555555555555',
      orderNumber:'PO-V75-LOCAL',purchaseState:'APPROVED',
      poOrderedQuantity:20,localPoReceived:4,
      asnId:null,asnStatus:null,asnQuantity:null,asnLocalReceived:null,
      state:'PROPOSED',proofReference:'V75 synthetic proof is NOT Amazon evidence',
      proposedBy:'abcd6666-6666-4666-8666-666666666666',
      confirmedBy:null,createdAt:'2026-11-02T00:00:00Z',confirmedAt:null
    }]
    return respond(res,url.pathname.endsWith('/page') ? emptyCursorPage(fixture) : fixture)
  }
  if (url.pathname.endsWith('/purchase-links/lines/abcd2222-2222-4222-8222-222222222222/candidates') ||
      url.pathname.endsWith('/purchase-links/lines/abcd2222-2222-4222-8222-222222222222/candidates/page')) {
    const fixture=[{
      purchaseOrderId:'abcd4444-4444-4444-8444-444444444444',
      purchaseOrderLineId:'abcd5555-5555-4555-8555-555555555555',
      orderNumber:'PO-V75-LOCAL',supplierName:'V75 mock supplier',
      orderedQuantity:20,localReceivedQuantity:4,asnId:null,
      asnStatus:null,asnQuantity:null,asnReceivedQuantity:0
    }]
    return respond(res,url.pathname.endsWith('/page') ? emptyCursorPage(fixture) : fixture)
  }
  if (url.pathname === '/api/v1/purchasing/supplier-performance/scorecards'
      || url.pathname === '/api/v1/purchasing/supplier-performance/scorecards/page') {
    const scorecards=[{
      supplierId:'22222222-2222-4222-8222-222222222222',
      supplierName:'V73 Synthetic Supplier',
      completeAsnSampleCount:1,observedOnTimeAsnCount:1,
      inspectedReceiptSampleCount:0,acceptedQcUnits:0,inspectedQcUnits:0,
      activeVarianceCount:0,observedOnTimePercent:'100.0',
      inspectedAcceptancePercent:null,evidenceScore:null,
      scoringStatus:'INSUFFICIENT_EVIDENCE'
    }]
    return respond(res,url.pathname.endsWith('/page')
      ? emptyCursorPage(scorecards) : scorecards)
  }
  if (url.pathname === '/api/v1/purchasing/supplier-performance/followups'
      || url.pathname === '/api/v1/purchasing/supplier-performance/followups/page')
    return respond(res,url.pathname.endsWith('/page')?emptyCursorPage([]):[])
  // V123: the real V119 board uses an all-tenant summary and a separate
  // keyset page. Keep the V72 legacy response for backward compatibility.
  if (['/api/v1/purchasing/delivery/overview',
       '/api/v1/purchasing/delivery/summary',
       '/api/v1/purchasing/delivery/lines/page'].includes(url.pathname)) {
    const delivery={
      asOfDateUtc:'2026-11-02',
      totals:{lineCount:1,pendingQuantity:18,reportedUnreceivedQuantity:0,
        awaitingQcReleaseQuantity:0,warningLines:1,overdueLines:0,
        unresolvedVarianceLines:0},
      lines:[{
        orderId:'11111111-1111-4111-8111-111111111111',orderNumber:'PO-V72-MOCK',
        orderStatus:'APPROVED',supplierId:'22222222-2222-4222-8222-222222222222',
        supplierName:'V72 Synthetic Supplier',currency:'USD',
        lineId:'33333333-3333-4333-8333-333333333333',
        productSkuId:'44444444-4444-4444-8444-444444444444',
        internalSku:'TEST-SKU-100',orderedQuantity:18,receivedQuantity:0,
        remainingQuantity:18,draftAsnQuantity:0,shippedAsnQuantity:0,
        reportedUnreceivedQuantity:0,unlinkedReceiptQuantity:0,
        awaitingQcReleaseQuantity:0,releasedQcAcceptedQuantity:0,qcUnknownQuantity:0,
        unresolvedVarianceCount:0,earliestReportedEta:null,latestReportedEta:null,
        replenishmentSellerSku:null,replenishmentPricingSource:null,
        deliveryState:'NO_ASN_RECORDED'
      }]
    }
    if(url.pathname.endsWith('/summary'))
      return respond(res,{asOfDateUtc:delivery.asOfDateUtc,totals:delivery.totals})
    if(url.pathname.endsWith('/lines/page'))
      return respond(res,{items:delivery.lines,nextCursor:null,
        hasMore:false,pageSize:Number(url.searchParams.get('limit')??50)})
    return respond(res,delivery)
  }
  if (url.pathname === '/api/v1/replenishment/marketplaces/' + market + '/priorities')
    return respond(res, [{
      sellerSku:'TEST-SKU-100',stockState:'NO_OBSERVATION',
      demandStatus:'INCOMPLETE_COVERAGE',evidenceLevel:'STOCK_UNTRUSTED',
      riskCode:'STOCK_NOT_OBSERVED',priorityCode:'BLOCKED',
      stockSourceMode:null,demandSourceMode:'MOCK',observationId:null,
      policyUpdatedAt:'2026-11-02T00:00:00Z',fulfillable:null,observedAt:null,
      policyLeadTimeDays:14,observedUnits28d:null,observedDailyUnits28d:null,
      illustrativeCoverageDays:null,illustrativePolicyLeadUnits:null,
      readySupplierQuoteCount:0,shortestSupplierTermDays:null,
      longestSupplierTermDays:null,
      localDraftOrSubmittedUnits:36,localApprovedUnreceivedUnits:0,
      localReceivedUnits:0,localPendingOrderCount:1,existingLocalOrderNeedsReview:true
    }])
  if (url.pathname === '/api/v1/replenishment/marketplaces/' + market + '/supplier-quotes')
    return respond(res, [])
  if (url.pathname === '/api/v1/replenishment/marketplaces/' + market + '/demand-signals')
    return respond(res, [{
      sellerSku:'TEST-SKU-100',status:'INCOMPLETE_COVERAGE',sourceMode:'MOCK',
      windowStart:'2026-10-01T00:00:00Z',windowEnd:'2026-10-29T00:00:00Z',
      leadTimeDays:14,observedOrderCount:null,incompleteOrderCount:null,
      observedUnits7d:null,observedUnits28d:null,observedDailyUnits28d:null,
      illustrativeLeadTimeUnits:null
    }])
  if (url.pathname === '/api/v1/operations/marketplaces/' + market + '/rules')
    return respond(res, [
      {ruleCode:'UNMAPPED_LISTING',enabled:true,lowStockThreshold:null,version:0,updatedAt:null},
      {ruleCode:'INVENTORY_UNKNOWN',enabled:true,lowStockThreshold:null,version:0,updatedAt:null},
      {ruleCode:'LOW_STOCK',enabled:true,lowStockThreshold:3,version:0,updatedAt:null},
      {ruleCode:'REFUND_REVIEW',enabled:true,lowStockThreshold:null,version:0,updatedAt:null},
      {ruleCode:'FBA_INBOUND_REVIEW',enabled:true,lowStockThreshold:null,version:0,updatedAt:null},
      {ruleCode:'ADS_REPORT_REVIEW',enabled:true,lowStockThreshold:null,version:0,updatedAt:null},
      {ruleCode:'FBA_PO_EVIDENCE_CHANGED',enabled:true,lowStockThreshold:null,version:0,updatedAt:null},
      {ruleCode:'FBA_PO_EXCEPTION_OVERDUE',enabled:true,lowStockThreshold:null,version:0,updatedAt:null}
    ])
  if (url.pathname === '/api/v1/operations/marketplaces/' + market + '/rules/audit')
    return respond(res, [])
  if (url.pathname === '/api/v1/operations/summary')
    return respond(res, { open:1, acknowledged:0, done:0, cleared:0, snoozed:0 })
  if (url.pathname === '/api/v1/operations/findings'
      || url.pathname === '/api/v1/operations/findings/page') {
    const findings=[{
      id:'77777777-7777-4777-8777-777777777777',
      marketplaceId:market, ruleCode:'INVENTORY_UNKNOWN',
      sourceKey:'TEST-SKU-100', title:'FBA 库存数据不完整',
      severity:'WARNING', state:'OPEN', dataOrigin:'MOCK',
      lastSeenAt:'2026-10-31T00:00:00Z', assignedTo:null, snoozedUntil:null
    }]
    if (url.pathname.endsWith('/page')) {
      const filter=url.searchParams.get('filter')??'ACTIVE'
      v105RequestedOpsFilter=filter
      // V95 page is priority-ordered, permission-filtered, cursor-based.
      // This fixture has one visible, unsnoozed MOCK finding on the first page.
      return respond(res,emptyCursorPage(findings.filter(x=>filter==='ALL'
        || x.state==='OPEN'||x.state==='ACKNOWLEDGED')))
    }
    return respond(res,findings)
  }
  if (url.pathname.startsWith('/api/v1/')) {
    if (url.pathname === '/api/v1/seller-marketplaces' && mode === 'finance')
      return respond(res,[...mock.get(url.pathname),{
        id:v106OtherMarket,sellerAccountId:account,
        marketplaceId:'A1PA6795UKMFR9',region:'EU',currency:'EUR',
        timezone:'Europe/London',connectionStatus:'UNCONFIGURED'
      }])
    if (url.pathname === '/api/v1/seller-marketplaces' && mode === 'connected')
      return respond(res, mock.get(url.pathname).map(x=>({ ...x, connectionStatus:'CONNECTED' })))
    if (mock.has(url.pathname)) return respond(res, mock.get(url.pathname))
    if (url.pathname.endsWith('/pages')) return respond(res,
      { status:'NOT_STARTED', nextPage:0, totalPages:2, leaseEpoch:0, pages:[] })
    return respond(res, [])
  }
  if(directDev){res.writeHead(404).end('Only fixture APIs are served here');return}
  if(nextTarget){
    // Preserve the exact synthetic mock API above while forwarding only
    // document and Next static-resource requests to the local Next server.
    // Never proxy these test fixtures to a remote host/production API.
    if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(nextTarget))
      throw Error('Next smoke upstream must be local loopback')
    try {
      const forwarded=new Headers()
      // Next Router's RSC/Flight navigation depends on these request headers.
      // Forward only router protocol fields to disposable local Next; never
      // forward browser cookies, Authorization or other sensitive headers.
      for(const name of ['accept','rsc','next-router-state-tree',
        'next-router-prefetch','next-url','next-router-segment-prefetch']){
        const value=req.headers[name]
        if(typeof value==='string')forwarded.set(name,value)
      }
      const upstream=await fetch(nextTarget+url.pathname+url.search,{
        headers:forwarded
      })
      const bytes=Buffer.from(await upstream.arrayBuffer())
      res.writeHead(upstream.status,{
        'Content-Type':upstream.headers.get('content-type')??'text/plain',
        'Cache-Control':upstream.headers.get('cache-control')??'no-store'
      })
      res.end(bytes)
    } catch(error) {
      console.error('Next fixture proxy failed',String(error))
      res.writeHead(502).end('Next preview unavailable')
    }
    return
  }

})
const sleep = ms => new Promise(r => setTimeout(r, ms))
let chrome, socket, profile
async function connect(port) {
  const response = await fetch('http://127.0.0.1:' + port + '/json/new?browser-smoke',
    { method:'PUT' })
  assert.ok(response.ok, 'Chrome target failed: ' + response.status)
  const tab = await response.json()
  const ws = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise((ok, fail) => {
    ws.addEventListener('open', ok, { once:true })
    ws.addEventListener('error', fail, { once:true })
  })
  let seq = 0
  const pending = new Map()
  ws.addEventListener('message', event => {
    const msg = JSON.parse(event.data)
    if (!msg.id || !pending.has(msg.id)) return
    const item = pending.get(msg.id)
    pending.delete(msg.id)
    msg.error ? item.fail(new Error(msg.error.message)) : item.ok(msg.result)
  })
  const send = (method, params = {}) => new Promise((ok, fail) => {
    const id = ++seq
    pending.set(id, { ok, fail })
    ws.send(JSON.stringify({ id, method, params }))
  })
  return { ws, send }
}
async function evaluate(send, expr) {
  const value = await send('Runtime.evaluate', {
    expression:expr, awaitPromise:true, returnByValue:true
  })
  if (value.exceptionDetails) throw new Error(value.exceptionDetails.text)
  return value.result.value
}
async function waitFor(send, expression, label) {
  for (let i=0; i<(process.env.MERCHIVRA_NAVIGATION_ONLY==='1'?300:90); i++) {
    try { if (await evaluate(send, expression)) return } catch { /* navigating */ }
    await sleep(140)
  }
  throw new Error('Timed out: ' + label)
}
async function screenshot(send, name, table=false) {
  if (table) {
    await evaluate(send,
      "document.querySelector('.core-data-scroll')?.scrollIntoView({block:'center'})")
    await sleep(120)
  }
  const result = await send('Page.captureScreenshot', {
    format:'png', fromSurface:true, captureBeyondViewport:false
  })
  await writeFile(join(output, name), Buffer.from(result.data, 'base64'))
}
async function layout(send, width, label, hasTable=false) {
  const data = await evaluate(send, "(() => {" +
    "const t=document.querySelector('.core-data-scroll');" +
    "return {width:innerWidth, page:document.documentElement.scrollWidth," +
    "body:document.body.scrollWidth, tableWidth:t?.clientWidth??0," +
    "scrollWidth:t?.scrollWidth??0, tabbable:!!t && t.tabIndex===0," +
    "skip:!!document.querySelector('a.skip-link[href=\"#main-content\"]')};" +
    "})()")
  assert.equal(data.width, width, label+' viewport')
  assert.ok(data.page <= width+2, label+' document horizontal overflow: '+JSON.stringify(data))
  assert.ok(data.body <= width+2, label+' body horizontal overflow: '+JSON.stringify(data))
  if (hasTable) {
    assert.ok(data.tabbable && data.skip, label+' keyboard navigation unavailable')
    if (width <= 390)
      assert.ok(data.scrollWidth > data.tableWidth, label+' lacks local table scrolling')
  }
  console.log(label+': '+JSON.stringify(data))
}
async function select(send, name) {
  // Next App Router may briefly unmount the Core tabs while switching routes.
  // Wait for the requested real tab before clicking; do not weaken the
  // selected panel/fixture/source assertions that follow.
  await waitFor(send, "(() => {const b=[...document.querySelectorAll('.next-ui-sidebar .nav-link')]" +
    ".find(x=>x.textContent.trim()==="+JSON.stringify(name==='订单'?'订单管理':name)+");" +
    "if(!b||b.disabled)return false;b.click();return true;})()",
    name+' Core tab mounted and clickable')
  const panel = name === '订单' ? 'core-panel-orders' : 'core-panel-inventory'
  await waitFor(send,
    "document.querySelectorAll('#"+panel+" .core-data-scroll tbody tr').length===1",
    name+' rows')
  // Next App Router may replace the selected table after the row wait above.
  // Retry the *exact requested panel*, not an unscoped/stale Core table.
  // This fixes a DOM-remount race without weakening fixture/route assertions.
  let cols = null
  for(let attempt=0; attempt<90 && cols===null; attempt++){
    cols = await evaluate(send,
      "(() => {const t=document.querySelector('#"+panel+" .core-data-scroll table');" +
      "if(!t||t.querySelectorAll('tbody tr').length!==1)return null;" +
      "const h=t.querySelectorAll('thead th').length;" +
      "const d=t.querySelectorAll('tbody tr:first-child td').length;" +
      "return h>0&&d>0?[h,d]:null})()")
    if(cols===null)await sleep(140)
  }
  assert.ok(cols, name+' selected Core table stayed mounted long enough to inspect')
  assert.equal(cols[0], cols[1], name+' header/data columns')
}
// Exercise the actual visible menu in one authenticated document; direct URL
// loads alone cannot prove that navigation updates the content.
async function verifyMenuContent(send,base){
  mode='core'
  for(const width of [1440,390]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768})
    await send('Page.navigate',{url:base+'/connections?ui-menu=1'})
    await waitFor(send,"location.pathname==='/connections'&&document.querySelector('.workspace')?.dataset.workbenchView==='connections'&&document.querySelector('#main-content h1')?.textContent==='卖家授权'",'normal menu entry')
    await evaluate(send,"window.__uiMenuDocument=crypto.randomUUID()")
    const doc=await evaluate(send,"window.__uiMenuDocument")
    const cases=[
      ['/core','core','核心业务数据','[aria-label="本地站点目录"]','已配置站点'],
      ['/orders','orders','订单管理','#core-panel-orders','TEST-ORDER-100'],
      ['/inventory','inventory','FBA 库存','#core-panel-inventory','TEST-SKU-100'],
      ['/catalog','catalog','商品与 Listing','#core-panel-listings','TEST-SKU-100'],
      ['/purchasing','purchasing','采购与供应商','#purchase-warehouse','本地仓库'],
      ['/finance','finance','财务与对账','.finance-intro','先核对来源'],
      ['/ops','ops','运营自动化','.ops-workspace','智能运营待办'],
      ['/team','team','团队与权限','.team-workspace','管理员与安全审核员'],
      ['/connections','connections','卖家授权','.core-intro','Amazon Seller 连接管理'],
      ['/','overview','经营总览','.core-intro','数据质量总览'],
      ['/sync','sync','模拟同步','#main-content','模拟'],
      ['/orders','orders','订单管理','#core-panel-orders','TEST-ORDER-100'],
      ['/catalog','catalog','商品与 Listing','#core-panel-listings','TEST-SKU-100']
    ]
    const ready=([path,view,title,selector,copy])=>`location.pathname===${JSON.stringify(path)}&&document.querySelector('.workspace')?.dataset.workbenchView===${JSON.stringify(view)}&&document.querySelector('#main-content h1')?.textContent===${JSON.stringify(title)}&&document.querySelector(${JSON.stringify(selector)})?.textContent.includes(${JSON.stringify(copy)})`
    for(const entry of cases){
      const [path,view]=entry
      if(width<768){
        await evaluate(send,"document.querySelector('.next-ui-mobile-trigger').click()")
        await waitFor(send,"!!document.querySelector('.next-ui-nav-sheet')",'visible mobile menu')
      }
      const selector=(width<768?'.next-ui-nav-sheet':'.next-ui-sidebar')+' a[href='+JSON.stringify(path)+']'
      // Use a real pointer event at the visible link, not a hidden DOM click.
      const point=await evaluate(send,`(()=>{const link=document.querySelector(${JSON.stringify(selector)});link.scrollIntoView({block:'nearest'});const r=link.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`)
      await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point})
      await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point})
      await waitFor(send,ready(entry),'menu content '+view+' '+width)
      assert.equal(await evaluate(send,"window.__uiMenuDocument"),doc,'menu must preserve the authenticated document')
      assert.equal(await evaluate(send,"document.querySelectorAll('#main-content').length"),1,'single content region')
      assert.equal(await evaluate(send,"document.querySelector('.next-ui-sidebar [aria-current=page]')?.getAttribute('href')"),path,'active menu agrees with URL')
      if(!['orders','inventory','catalog'].includes(view))assert.equal(await evaluate(send,"!!document.querySelector('[id^=core-panel-]')"),false,'previous business table unmounted')
      else {
        assert.equal(await evaluate(send,"document.querySelectorAll('[id^=core-panel-]').length"),1,'exactly one dedicated business panel')
        assert.equal(await evaluate(send,"!!document.querySelector('.setup-panel,[data-setup-tools],.core-subtabs')"),false,'dedicated modules must not duplicate setup or tabs')
        assert.equal(await evaluate(send,"!!document.querySelector('.orders-sync-panel')"),false,'unconfigured business modules must not expose mock sync')
        const expected={catalog:'listings',orders:'orders',inventory:'inventory'}[view]
        assert.equal(await evaluate(send,"document.querySelector('[data-business-module]')?.dataset.businessModule"),expected,'distinct content module')
      }
      if(view==='core'){
        assert.equal(await evaluate(send,"!!document.querySelector('.setup-panel')"),true,'core retains setup')
        assert.equal(await evaluate(send,"!!document.querySelector('.core-table-controls,.core-subtabs')"),false,'core must not duplicate product or order tables')
      }
      console.log('UI-MENU '+width+' '+view+' PASS')
    }
    await evaluate(send,"history.back()")
    await waitFor(send,ready(cases.at(-2)),'menu history back content')
    await evaluate(send,"history.forward()")
    await waitFor(send,ready(cases.at(-1)),'menu history forward content')
    await screenshot(send,'ui-menu-content-'+(process.env.MERCHIVRA_NAVIGATION_ONLY==='1'?'dev-':'prod-')+width+'.png')
    // Match the maintainer's empty database: navigate within one authenticated
    // document and assert that no duplicate configuration form is mounted.
    mode='empty-tenant'
    await send('Page.navigate',{url:base+'/core?ui-empty-modules='+width})
    await waitFor(send,"!!document.querySelector('[data-business-module=setup] .setup-panel')&&document.querySelector('[aria-label=\\\"本地站点目录\\\"]')?.textContent.includes('尚未配置 Marketplace')",'empty setup directory')
    await evaluate(send,"window.__uiMenuDocument=crypto.randomUUID()")
    const emptyDocument=await evaluate(send,"window.__uiMenuDocument")
    for(const [path,section,heading] of [['/catalog','listings','尚无可访问的商品站点'],['/orders','orders','尚无可访问的订单站点'],['/inventory','inventory','尚无可访问的库存站点']]){
      if(width<768){
        await evaluate(send,"document.querySelector('.next-ui-mobile-trigger').click()")
        await waitFor(send,"!!document.querySelector('.next-ui-nav-sheet')",'empty module mobile menu')
      }
      const selector=(width<768?'.next-ui-nav-sheet':'.next-ui-sidebar')+' a[href='+JSON.stringify(path)+']'
      const point=await evaluate(send,`(()=>{const link=document.querySelector(${JSON.stringify(selector)});link.scrollIntoView({block:'nearest'});const r=link.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`)
      await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point})
      await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point})
      await waitFor(send,`location.pathname===${JSON.stringify(path)}&&document.querySelector('[data-business-module]')?.dataset.businessModule===${JSON.stringify(section)}&&document.querySelector('.workspace-empty h2')?.textContent===${JSON.stringify(heading)}`,'empty dedicated '+section)
      assert.equal(await evaluate(send,"window.__uiMenuDocument"),emptyDocument,'empty module menu preserves document')
      assert.equal(await evaluate(send,"!!document.querySelector('.setup-panel,[data-setup-tools],.core-subtabs,[id^=core-panel-]')"),false,'empty module cannot duplicate setup or other module content')
      await screenshot(send,'ui-module-empty-'+(directDev?'dev-':'prod-')+section+'-'+width+'.png')
    }
    await evaluate(send,"document.querySelector('.workspace-empty button').click()")
    await waitFor(send,"location.pathname==='/core'&&!!document.querySelector('[data-business-module=setup] .setup-panel')",'empty module CTA opens dedicated setup')
    assert.equal(await evaluate(send,"window.__uiMenuDocument"),emptyDocument,'setup CTA preserves document')
    assert.equal(await evaluate(send,"!!document.querySelector('[id^=core-panel-],.core-subtabs')"),false,'setup never duplicates listings')
    await screenshot(send,'ui-module-empty-'+(directDev?'dev-':'prod-')+'setup-'+width+'.png')
    console.log('PASS UI-QUALITY-MODULES '+width+' populated and empty module separation')
    mode='core'
  }
  await send('Page.navigate',{url:base+'/?amazon_oauth=pending_verification'})
  await waitFor(send,"location.pathname==='/connections'&&document.querySelector('.workspace')?.dataset.workbenchView==='connections'&&document.querySelector('#main-content h1')?.textContent==='卖家授权'",'canonical OAuth callback')
  await evaluate(send,"document.querySelector('.next-ui-sidebar a[href=\"/core\"]').click()")
  await waitFor(send,"location.pathname==='/core'&&!!document.querySelector('[data-business-module=setup] .setup-panel')",'menu leaves callback')
  mode='staff'
  await send('Page.navigate',{url:base+'/core?ui-menu-staff=1'})
  await waitFor(send,"!!document.querySelector('#core-panel-listings')",'staff core listing')
  await evaluate(send,"[...document.querySelectorAll('.core-subtab')].find(x=>x.textContent==='订单').click()")
  await waitFor(send,"location.pathname==='/core'&&document.querySelector('#core-panel-orders')?.textContent.includes('TEST-ORDER-100')",'staff orders without owner route')
  assert.equal(await evaluate(send,"document.querySelectorAll('.next-ui-sidebar .nav-link').length"),1,'staff nav stays scoped')
  console.log('PASS UI-QUALITY-MENU visible menu URL/title/data synchronization, OAuth callback, history and scoped staff tabs')
}
async function main() {
  await mkdir(output,{recursive:true})
  await new Promise(ok => server.listen(fixturePort,'127.0.0.1',ok))
  // Dev browser must talk directly to Next (including its own RSC/HMR),
  // while Next rewrites /api to the isolated loopback fixture.
  if(directDev)assert.equal(nextTarget,'http://127.0.0.1:3356','direct dev target')
  const url = (directDev?nextTarget:'http://127.0.0.1:' + server.address().port) + '/core'
  profile = await mkdtemp(join(tmpdir(),'merchivra-chrome-'))
  chrome = spawn(process.env.CHROME_BIN || 'google-chrome', [
    '--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu',
    '--disable-extensions','--disable-background-networking',
    '--no-first-run','--remote-debugging-port=0',
    '--user-data-dir='+profile,'about:blank'
  ], { stdio:['ignore','ignore','pipe'] })
  let log=''
  chrome.stderr.on('data',x => { log+=(String(x)).slice(0,2000) })
  // Chrome 157 on disposable Linux runners can announce DevTools on
  // stderr before (or without) writing DevToolsActivePort. Do not treat
  // DBus warnings or that missing file alone as a browser/layout failure:
  // the browser's own announced loopback CDP endpoint is equivalent.
  // We still exercise every existing Chromium assertion after connecting.
  let port
  // Allow bounded cold-runner Chrome startup; all browser assertions remain mandatory.
  for(let i=0;i<600;i++){
    try {
      const fromFile=Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0])
      if(Number.isInteger(fromFile)&&fromFile>0&&fromFile<=65535)port=fromFile
    }
    catch { /* Chrome may not materialize the active-port file yet. */ }
    if(!port){
      port=portFromChromeStderr(log)
    }
    if(port)break
    if(chrome.exitCode!==null)
      throw new Error('Chrome exited before announcing a CDP port: '+log.slice(-600))
    await sleep(100)
  }
  assert.ok(port,'Chrome startup failed without CDP endpoint: '+log.slice(-600))
  const conn=await connect(port)
  socket=conn.ws
  const send=conn.send
  await send('Page.enable')
  await send('Runtime.enable')
  try{await verifyMenuContent(send,new URL(url).origin)}catch(error){
    console.error('UI menu failure state:',JSON.stringify(await evaluate(send,`({path:location.pathname,view:document.querySelector('.workspace')?.dataset.workbenchView,title:document.querySelector('h1')?.textContent,selected:document.querySelector('.next-ui-sidebar [aria-current=page]')?.getAttribute('href'),panel:document.querySelector('[id^=core-panel-]')?.id})`).catch(()=>null)))
    await screenshot(send,'ui-menu-failure-'+(directDev?'dev':'prod')+'.png').catch(()=>{})
    throw error
  }
  if(directDev)return
  for(const width of [360,390,768,1280]){
    await send('Emulation.setDeviceMetricsOverride',{
      width,height:900,deviceScaleFactor:1,mobile:width<768
    })
    mode='guest'
    await send('Page.navigate',{url:url+'?guest='+width})
    await waitFor(send,"!!document.querySelector('form.auth-card #auth-username')",
      'login '+width)
    await layout(send,width,'guest-'+width)
    if(width===360)await screenshot(send,'guest-360.png')
    if(width===360) {
      mode='staff'
      await send('Page.navigate',{url:url+'?staff='+width})
      await waitFor(send,
        "document.querySelectorAll('.core-data-scroll tbody tr').length===2",
        'V16 read-only staff core data')
      assert.equal(await evaluate(send,
        "document.querySelectorAll('.nav-link').length"),1,
        'staff navigation must only show core data')
      assert.equal(await evaluate(send,
        "!!document.querySelector('.team-workspace, .core-tools, .orders-sync-panel')"),false,
        'staff must not see admin tools or sync actions')
      await layout(send,width,'scoped-staff-360')
      await screenshot(send,'scoped-staff-360.png')
    }
    mode='core'
    await send('Page.navigate',{url:new URL('/catalog?core='+width,url).href})
    await waitFor(send,"document.querySelectorAll('.core-data-scroll tbody tr').length===2",
      'listing '+width)
    await layout(send,width,'core-listings-'+width,true)
    await screenshot(send,'core-listings-'+width+'.png')
    await screenshot(send,'core-listings-table-'+width+'.png',true)
    if(width===1280){
      // A short desktop must still reach the entire navigation without a visible scrollbar.
      await send('Emulation.setDeviceMetricsOverride',{
        width,height:500,deviceScaleFactor:1,mobile:false
      })
      await waitFor(send,"(()=>{const s=document.querySelector('.next-ui-sidebar');return !!s&&s.scrollHeight>s.clientHeight})()",'short desktop sidebar overflow')
      const navigation=await evaluate(send, `(()=>{const s=document.querySelector('.next-ui-sidebar');
        const style=getComputedStyle(s);s.scrollTop=s.scrollHeight;
        const result={width:style.scrollbarWidth,overflow:style.overflowY,scrollTop:s.scrollTop};
        s.scrollTop=0;return result})()`)
      assert.equal(navigation.width,'none','hide desktop scrollbar chrome')
      assert.equal(navigation.overflow,'auto','preserve native navigation scrolling')
      assert.ok(navigation.scrollTop>0,'bottom navigation must remain reachable')
      await send('Emulation.setDeviceMetricsOverride',{
        width,height:900,deviceScaleFactor:1,mobile:false
      })
    }
    if(nextTarget&&width===360){
      await evaluate(send,
        "document.querySelector('.next-ui-mobile-trigger')?.click()")
      await waitFor(send,
        "!!document.querySelector('.next-ui-nav-sheet') && "+
        "[...document.querySelectorAll('.next-ui-nav-sheet .nav-link')]"+
        ".some(a=>a.textContent.includes('订单管理') && "+
        "a.getAttribute('href')==='/orders')",
        'V103 Base UI mobile navigation opens with native deep links')
      assert.equal(await evaluate(send,"getComputedStyle(document.querySelector('.next-ui-nav-sheet')).scrollbarWidth"),'none','hide mobile navigation scrollbar chrome')
      await screenshot(send,'v103-base-ui-mobile-navigation-360.png')
      await evaluate(send,
        "document.querySelector('.next-ui-nav-close')?.click()")
      await waitFor(send,
        "!document.querySelector('.next-ui-nav-sheet')",
        'V103 mobile dialog closes without leaving an overlay')
    }
    // V100: test actual Next App Router navigation, not history.pushState
    // on an unchanged SPA. All data below is from local synthetic API fixtures.
    if(nextTarget&&width===360){
      await evaluate(send,`(() => {const b=[...document.querySelectorAll('.nav-link')]
        .find(x=>x.textContent.includes('订单管理'));if(!b)throw Error('orders nav');b.click()})()`)
      try{
        await waitFor(send,`location.pathname==='/orders' &&
          !!document.querySelector('#core-panel-orders') &&
          document.querySelector('.core-data-scroll tbody tr')?.textContent?.includes('TEST-ORDER-100')`,
          'V100 real Core Orders route')
      }catch(error){
        const state=await evaluate(send,`(() => ({
          path:location.pathname,
          selected:document.querySelector('.core-subtab.selected')?.textContent,
          rows:document.querySelectorAll('.core-data-scroll tbody tr').length,
          title:document.querySelector('#main-content h1')?.textContent,
          nav:[...document.querySelectorAll('.nav-link')].map(x=>({
            label:x.textContent,active:x.getAttribute('aria-current')
          })),
          main:document.querySelector('#main-content')?.textContent?.slice(0,1300),
          html:document.body.innerText.slice(0,1300)
        }))()`)
        console.error('V100 Next route failure snapshot:',JSON.stringify(state))
        throw error
      }
      assert.equal(await evaluate(send,
        "!!document.querySelector('.mock-banner')"),false,
        'Next /orders must not use the separate mock Gateway')
      assert.equal(await evaluate(send,
        "document.querySelector('.mv3-evidence-strip[aria-label=\\\"当前订单页来源质量\\\"]')?.textContent?.includes('仅统计本次服务端筛选已加载的记录')"),
        true,'Next order evidence strip must disclose current-page scope')
      assert.equal(await evaluate(send,
        "document.querySelectorAll('.mv3-evidence-grid > div').length"),
        3,'Next order evidence grid must expose three scoped facts')
      await screenshot(send,'v100-next-real-orders-360.png',true)
      await evaluate(send,"history.back()")
      await waitFor(send,`location.pathname==='/catalog' &&
        !!document.querySelector('#core-panel-listings')`,
        'V100 browser back restores /catalog')
      await evaluate(send,`(() => {const b=[...document.querySelectorAll('.nav-link')]
        .find(x=>x.textContent.includes('FBA 库存'));if(!b)throw Error('FBA nav');b.click()})()`)
      await waitFor(send,`location.pathname==='/inventory' &&
        !!document.querySelector('#core-panel-inventory') &&
        document.querySelector('.core-data-scroll tbody tr')?.textContent?.includes('TEST-SKU-100')`,
        'V100 real FBA inventory route')
      assert.equal(await evaluate(send,
        "document.querySelector('.mv3-evidence-strip[aria-label=\\\"当前 FBA 页观测质量\\\"]')?.textContent?.includes('UNKNOWN 不等于 0')"),
        true,'Next FBA must distinguish unknown quantity from observed zero')
      await screenshot(send,'v100-next-real-fba-360.png',true)
      await evaluate(send,"history.back()")
      await waitFor(send,`location.pathname==='/catalog' &&
        !!document.querySelector('#core-panel-listings')`,
        'V100 browser back from FBA')
      await evaluate(send,"history.forward()")
      await waitFor(send,`location.pathname==='/inventory' &&
        !!document.querySelector('#core-panel-inventory')`,
        'V100 browser forward restores FBA')
      await send('Page.reload')
      await waitFor(send,`location.pathname==='/inventory' &&
        !!document.querySelector('#core-panel-inventory') &&
        document.querySelector('.core-data-scroll tbody tr')?.textContent?.includes('TEST-SKU-100')`,
        'V100 hard refresh preserves real FBA deep link')
      await send('Page.navigate',{url:new URL('/catalog?core=again',url).href})
      await waitFor(send,`location.pathname==='/catalog' &&
        !!document.querySelector('#core-panel-listings') &&
        document.querySelectorAll('.core-data-scroll tbody tr').length===2`,
        'V100 return to catalog baseline')
    }
    if(width===360){
      await send('Page.navigate',{url:url+'?setup=mock'})
      await waitFor(send,"!!document.querySelector('[data-setup-tools] summary')",'owner setup tools')
      await evaluate(send,
        "document.querySelector('[data-setup-tools] summary')?.click()")
      await waitFor(send,
        "document.querySelector('.orders-sync-panel')?.textContent?.includes('NOT_STARTED')",
        'V11A local sync status')
      assert.equal(await evaluate(send,
        "document.querySelector('.orders-sync-panel')?.textContent?.includes('MOCK ONLY')"),
        true, 'V11A source safety label')
      await evaluate(send,
        "document.querySelector('.orders-sync-panel')?.scrollIntoView({block:'center'})")
      await screenshot(send,'v11-local-orders-worker-360.png')
    }
    if(width===360){
      await select(send,'订单')
      // Both route and source must belong to the same concrete order row.
      // Next may remount the Core section during App Router transitions;
      // a generic row-count check alone can race with that remount.
      await waitFor(send,
        (nextTarget?"location.pathname==='/orders' && ":"")+
        "!!document.querySelector('#core-panel-orders') && "+
        "[...document.querySelectorAll('#core-panel-orders .core-data-scroll tbody tr')]"+
        ".some(row=>row.textContent.includes('TEST-ORDER-100') && "+
        "row.textContent.includes('模拟测试'))",
        'Core Orders route, fixture identity and MOCK source provenance together')
      await layout(send,width,'core-orders-360',true)
      await screenshot(send,'core-orders-360.png',true)
      await select(send,'FBA 库存')
      // Verify unknown and observed zero from separate exact cells of the
      // same SKU row, not via loose text fragments or a stale previous table.
      await waitFor(send,
        (nextTarget?"location.pathname==='/inventory' && ":"")+
        "!!document.querySelector('#core-panel-inventory') && "+
        "(() => {const row=[...document.querySelectorAll("+
        "'#core-panel-inventory .core-data-scroll tbody tr')]"+
        ".find(r=>r.textContent.includes('TEST-SKU-100'));"+
        "if(!row)return false;const cells=[...row.querySelectorAll('td')]"+
        ".map(c=>c.textContent.trim());"+
        "return cells.includes('未知')&&cells.includes('0')})()",
        'Core FBA route preserves UNKNOWN and observed 0 in one fixture row')
      await layout(send,width,'core-inventory-360',true)
      await screenshot(send,'core-inventory-360.png',true)
      await waitFor(send,
        "[...document.querySelectorAll('[aria-label=\"V74 SKU 补货风险优先级表\"] tbody tr')]" +
        ".some(x=>x.textContent.includes('TEST-SKU-100'))",
        'V74 replenishment risk view')
      assert.equal(await evaluate(send,
        "document.querySelector('[aria-label=\"V74 SKU 补货风险优先级表\"]')" +
        "?.textContent?.includes('阻断 · 不可量化')"),
        true, 'unknown stock must block numerical risk')
      assert.equal(await evaluate(send,
        "document.querySelector('[aria-label=\"V74 SKU 补货风险优先级表\"]')" +
        "?.textContent?.includes('已有 1 张进行中采购单')"),
        true, 'existing local PO must display manual dedupe review')
      await screenshot(send,'v74-replenishment-risk-360.png')
      await waitFor(send,
        "document.querySelector('[aria-label=\"V76 采购与 FBA 本地货件差异核对表\"] tbody tr')" +
        "?.textContent?.includes('PO-V75-LOCAL')",
        'V76 bounded reconciliation board')
      assert.equal(await evaluate(send,
        "document.querySelector('[aria-label=\"V76 采购 ASN FBA 本地证据差异工作台\"]')" +
        "?.textContent?.includes('第二 Owner')"),
        true,'Pending V75 proof must be visible as a V76 human-review finding')
      assert.equal(await evaluate(send,
        "document.querySelector('[aria-label=\"V76 采购 ASN FBA 本地证据差异工作台\"]')" +
        "?.textContent?.includes('不代表 Amazon 平台签收')"),
        true,'Local reconciliation must not imply official Amazon receipt')
      await screenshot(send,'v76-reconciliation-board-360.png')

      try {
      await waitFor(send,
        "Boolean(document.querySelector('[aria-label=\"货件历史表\"] tbody tr button'))",
        'V75 synthetic local shipment list')
      } catch (error) {
        console.error('V75 browser fixture diagnostic:',
          await evaluate(send,
            "({section:document.body.textContent.slice(0,1200)," +
            "tables:document.querySelectorAll('table').length})"))
        throw error
      }
      await evaluate(send,
        "document.querySelector('[aria-label=\"货件历史表\"] tbody tr button')?.click()")
      await waitFor(send,
        "document.querySelector('[aria-label=\"FBA 与采购证据关联表\"] tbody tr')" +
        "?.textContent?.includes('PO-V75-LOCAL')",
        'V75 explicit local PO identity proof')
      assert.equal(await evaluate(send,
        "document.querySelector('[aria-label=\"V75 FBA 货件与采购 ASN 明确关联\"]')" +
        "?.textContent?.includes('待另一名 Owner 确认')"),
        true,'V75 proof must distinguish proposal from independently confirmed evidence')
      assert.equal(await evaluate(send,
        "document.querySelector('[aria-label=\"V75 FBA 货件与采购 ASN 明确关联\"]')" +
        "?.textContent?.includes('绝非 Amazon')"),
        true,'V75 local proof never claims external Amazon verification')
      await screenshot(send,'v75-explicit-po-asn-link-360.png')


      await evaluate(send, "(() => {const btn=[...document.querySelectorAll('.nav-link')]" +
        ".find(b=>b.textContent.includes('运营自动化'));if(!btn)throw Error('Missing operations navigation');btn.click();})()")
      // Next's App Router may hydrate the list between successive remote
      // evaluations. Assert content after the row is present, not that the
      // first row still exists at the exact instant of the next CDP call.
      await waitFor(send,
        "[...document.querySelectorAll('.v105-ops-table tbody tr')].some(" +
        "x=>x.textContent.includes('模拟测试'))",
        'operations triage')
      try {
        await waitFor(send,
          "[...document.querySelectorAll('.v105-ops-table tbody tr')].some(" +
          "x=>x.textContent.includes('FBA 库存数据不完整'))",
          'operations rule label')
      } catch(error) {
        console.error('V126 operations provenance diagnostic:',
          await evaluate(send,
            "[...document.querySelectorAll('.v105-ops-table tbody tr')]" +
            ".slice(0,8).map(x=>x.textContent)"))
        throw error
      }
      await waitFor(send,
        "[...document.querySelectorAll('[aria-label=\"站点异常规则表\"] tbody tr')].some(x=>x.textContent.includes('库存'))",
        'V69 Marketplace rule settings')
      await layout(send,width,'operations-360')
      // V179: open the tenant-scoped finding detail without updating state.
      await evaluate(send,"document.querySelector('button[aria-label^=\\\"查看异常来源\\\"]')?.click()")
      await waitFor(send,
        "document.querySelector('.v179-evidence-drawer')?.textContent?.includes('原始来源键')",
        'V179 Base UI operations source-evidence drawer')
      assert.equal(await evaluate(send,
        "document.querySelector('.v179-evidence-warning')?.textContent?.includes('DONE')"),
        true,'V179 DONE must not certify the original business evidence')
      await screenshot(send,'v179-ops-evidence-360.png')
      await evaluate(send,"document.querySelector('.v179-evidence-close')?.click()")
      await waitFor(send,
        "!document.querySelector('.v179-evidence-drawer')",
        'V179 source drawer should dismiss and release focus')
      await screenshot(send,'operations-360.png')
      // V105: Base UI Select must change the SERVER filter, not client-side
      // re-sort the currently fetched 50 rows. Column hiding is view-only.
      assert.equal(await evaluate(send,
        "document.querySelector('.v105-filter-trigger')?.getAttribute('aria-label')"),
        '筛选运营待办状态','V105 Select has an accessible name')
      assert.equal(await evaluate(send,
        "document.querySelectorAll('.v105-ops-table thead tr th').length"),
        8,'V105 all eight finding columns are visible by default')
      await evaluate(send,"document.querySelector('.v105-filter-trigger')?.click()")
      await waitFor(send,
        "!!document.querySelector('.v105-filter-item[data-filter=\\\"ACTIONABLE\\\"]')",
        'V105 Base UI select popup opens')
      await evaluate(send,
        "document.querySelector('.v105-filter-item[data-filter=\\\"ACTIONABLE\\\"]')?.click()")
      await waitFor(send,
        "document.querySelector('.v105-filter-trigger')?.textContent?.includes('当前需要处理')",
        'V105 controlled status filter updates its trigger')
      for(let i=0;i<35&&v105RequestedOpsFilter!=='ACTIONABLE';i++)await sleep(100)
      assert.equal(v105RequestedOpsFilter,'ACTIONABLE',
        'V105 filter change must query server with ACTIONABLE')
      await waitFor(send,
        "document.querySelector('.v105-ops-table tbody tr')?.textContent?.includes('模拟测试')",
        'V105 filtered row retains MOCK provenance')
      await evaluate(send,
        "document.querySelector('.v105-column-picker summary')?.click()")
      await waitFor(send,
        "document.querySelectorAll('.v105-column-options input[type=\\\"checkbox\\\"]').length===3",
        'V105 hideable columns picker visible')
      const pickerBounds=await evaluate(send,
        "(() => {const r=document.querySelector('.v105-column-options').getBoundingClientRect();" +
        "return {left:r.left,right:r.right,width:innerWidth}})()")
      assert.ok(pickerBounds.left>=0&&pickerBounds.right<=width+2,
        'V105 in-flow column options must not clip at 360px: '+JSON.stringify(pickerBounds))
      await evaluate(send,
        "document.querySelector('.v105-column-options input[type=\\\"checkbox\\\"]')?.click()")
      await waitFor(send,
        "document.querySelectorAll('.v105-ops-table thead tr th').length===7",
        'V105 optional source key column hidden')
      assert.equal(await evaluate(send,
        "document.querySelector('.v105-ops-table thead')?.textContent?.includes('关联来源')"),
        false,'V105 source key header hidden only in view')
      assert.equal(await evaluate(send,
        "document.querySelector('.v105-ops-table tbody tr')?.textContent?.includes('模拟测试')"),
        true,'V105 data provenance must remain visible with optional column hidden')
      await evaluate(send,
        "document.querySelector('.v105-column-options input[type=\\\"checkbox\\\"]')?.click()")
      await waitFor(send,
        "document.querySelectorAll('.v105-ops-table thead tr th').length===8",
        'V105 hidden source key column restored')
      await layout(send,width,'v105-ops-filter-table-360')
      await evaluate(send,
        "document.querySelector('.v105-ops-filter')?.scrollIntoView({block:'center'})")
      await screenshot(send,'v105-ops-filter-360.png')
      await evaluate(send,
        "document.querySelector('.v105-table-toolbar')?.scrollIntoView({block:'center'})")
      await screenshot(send,'v105-ops-table-360.png')
      // V72: real React purchasing panel must preserve missing carrier ETA
      // instead of fabricating an arrival. This is a synthetic API fixture.
      await evaluate(send,
        "(() => {const b=[...document.querySelectorAll('.nav-link')]" +
        ".find(x=>x.textContent.includes('采购与供应商'));" +
        "if(!b)throw Error('Missing purchasing navigation');b.click();})()")
      await waitFor(send,
        "[...document.querySelectorAll('[aria-label=\"采购单交付追踪表\"] tbody tr')]" +
        ".some(x=>x.textContent.includes('PO-V72-MOCK'))",
        'V72 supplier delivery board')
      assert.equal(await evaluate(send,
        "document.querySelector('[aria-label=\"采购单交付追踪表\"] tbody tr')" +
        "?.textContent?.includes('已审批但没有有效供应商 ASN')"),
        true,'Missing ASN must not be reported as a shipped or late delivery')
      await waitFor(send,
        "document.querySelector('[aria-label=\"供应商履约样本评分表\"] tbody tr')" +
        "?.textContent?.includes('未评分：样本不足')",
        'V73 supplier evidence scorecard with insufficient samples')
      assert.equal(await evaluate(send,
        "document.querySelector('[aria-label=\"供应商履约评分与采购人工催办\"]')" +
        "?.textContent?.includes('手动扫描待跟进采购')"),
        true,'V73 human-only follow-up workflow must be visible')
      await layout(send,width,'supplier-delivery-360')
      await screenshot(send,'v72-local-supplier-delivery-360.png')
      // V107: loaded-record scope, visible provenance and no mutation.
      await waitFor(send,
        "document.querySelectorAll('[aria-label=\\\"供应商目录\\\"] tbody tr').length===2",
        'V107 supplier directory')
      await waitFor(send,
        "document.querySelectorAll('[aria-label=\\\"采购单列表\\\"] tbody tr').length===2",
        'V107 two local purchase states')
      assert.equal(await evaluate(send,
        "document.querySelectorAll('[aria-label=\\\"采购单列表\\\"] thead th').length"),
        4,'V107 table starts with four indispensable purchase columns')
      await evaluate(send,
        "document.querySelector('[aria-label=\\\"筛选采购单状态\\\"]')?.click()")
      await waitFor(send,
        "[...document.querySelectorAll('.v105-filter-item')].some(x=>x.textContent.includes('已审批 APPROVED'))",
        'V107 purchase Select options')
      await evaluate(send,
        "([...document.querySelectorAll('.v105-filter-item')].find(x=>" +
        "x.textContent.includes('已审批 APPROVED')))?.click()")
      await waitFor(send,
        "document.querySelectorAll('[aria-label=\\\"采购单列表\\\"] tbody tr').length===1 && " +
        "document.querySelector('[aria-label=\\\"采购单列表\\\"] tbody tr')?.textContent?.includes('PO-V107-APPROVED-LOCAL')",
        'V107 filtered locally loaded purchase rows')
      await evaluate(send,
        "document.querySelector('[aria-label=\\\"筛选采购单状态\\\"]')?.click()")
      await waitFor(send,
        "[...document.querySelectorAll('.v105-filter-item')].some(x=>x.textContent.includes('全部采购状态'))",
        'V107 purchase filter reopens')
      await evaluate(send,
        "([...document.querySelectorAll('.v105-filter-item')].find(x=>" +
        "x.textContent.includes('全部采购状态')))?.click()")
      await waitFor(send,
        "document.querySelectorAll('[aria-label=\\\"采购单列表\\\"] tbody tr').length===2",
        'V107 full loaded purchase rows')
      await evaluate(send,
        "document.querySelector('.v107-table-toolbar summary')?.click()")
      await waitFor(send,
        "document.querySelectorAll('.v107-table-toolbar .v105-column-options input').length===2",
        'V107 optional supplier and timestamp columns')
      await evaluate(send,
        "document.querySelector('.v107-table-toolbar .v105-column-options input')?.click()")
      await waitFor(send,
        "document.querySelectorAll('[aria-label=\\\"采购单列表\\\"] thead th').length===5",
        'V107 supplier column visible')
      assert.equal(await evaluate(send,
        "document.querySelector('[aria-label=\\\"采购单列表\\\"] thead')?.textContent?.includes('原币币种')"),
        true,'V107 currency remains visible')
      await evaluate(send,
        "document.querySelector('.v107-table-toolbar .v105-column-options input')?.click()")
      await evaluate(send,
        "document.querySelector('.v107-table-toolbar summary')?.click()")
      await evaluate(send,
        "document.querySelector('[aria-label=\\\"采购单列表\\\"]')?.scrollIntoView({block:'center'})")
      await layout(send,width,'v107-purchase-360')
      await screenshot(send,'v107-purchase-360.png')
      await evaluate(send,`(() => {const el=document.getElementById('warehouse-stock-select');
        if(!el)throw Error('Missing warehouse selection');
        const set=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set;
        set.call(el,'${v107WarehouseId}');
        el.dispatchEvent(new Event('change',{bubbles:true}))})()`)
      await waitFor(send,
        "document.querySelectorAll('[aria-label=\\\"仓库本地库存流水\\\"] tbody tr').length===2",
        'V107 two synthetic local audit movements')
      assert.equal(await evaluate(send,
        "document.querySelector('[aria-label=\\\"仓库本地库存流水\\\"]')?.textContent?.includes('86868686-8686-4686-8686-868686868686')"),
        true,'V107 original inventory operation ID is retained')
      await evaluate(send,
        "document.querySelector('[aria-label=\\\"筛选本地库存流水类型\\\"]')?.click()")
      await waitFor(send,
        "[...document.querySelectorAll('.v105-filter-item')].some(x=>x.textContent.includes('调拨转出'))",
        'V107 local warehouse type Select')
      await evaluate(send,
        "([...document.querySelectorAll('.v105-filter-item')].find(x=>" +
        "x.textContent.includes('调拨转出')))?.click()")
      await waitFor(send,
        "document.querySelectorAll('[aria-label=\\\"仓库本地库存流水\\\"] tbody tr').length===1 && " +
        "document.querySelector('[aria-label=\\\"仓库本地库存流水\\\"] tbody tr')?.textContent?.includes('调拨转出')",
        'V107 filtered local ledger rows')
      assert.equal(await evaluate(send,
        "document.querySelector('[aria-label=\\\"仓库本地库存流水\\\"] tbody tr')?.textContent?.includes('V107 synthetic transfer audit')"),
        true,'V107 immutable warehouse business reason retained')
      await evaluate(send,
        "document.querySelector('[aria-label=\\\"仓库本地库存流水\\\"]')?.scrollIntoView({block:'center'})")
      assert.equal(await evaluate(send,
        "document.querySelectorAll('.mv3-workflow-steps a[href^=\\\"#purchase-\\\"]').length"),
        6,'Procurement flow shortcuts must point to six sections')
      assert.equal(await evaluate(send,
        "[...document.querySelectorAll('.mv3-workflow-steps a')].every(a=>document.getElementById(a.hash.slice(1)))"),
        true,'Procurement flow links must resolve to real sections')
      await layout(send,width,'v107-warehouse-360')
      await screenshot(send,'v107-warehouse-360.png')
      assert.equal(v104CancelWrites,0,'V107 view filters cannot write to purchasing')
      // V15 Owner-only management surface must render independent reviewers,
      // never an invitation token in the list response.
      await evaluate(send,
        "(() => {const b=[...document.querySelectorAll('.nav-link')]" +
        ".find(x=>x.textContent.includes('团队与权限'));if(!b)throw Error('Missing V15 navigation');b.click();})()")
      try {
        await waitFor(send,
          "[...document.querySelectorAll('.team-workspace tbody tr')].some(x=>x.textContent.includes('ops-reviewer'))",
          'V15 team role list')
      } catch (e) {
        const state=await evaluate(send,
          "({body:document.querySelector('#main-content')?.textContent?.slice(0,1800),team:document.querySelector('.team-workspace')?.textContent?.slice(0,1200)})")
        console.error('V15 browser debug:',JSON.stringify(state))
        throw e
      }
      // Next App Router may briefly unmount the team page after the
      // member row first appears. Require the SAME mounted owner workspace
      // to contain both the reviewer and the actual invite form. This is
      // still a strict UI assertion, not removal of the V15 safety gate.
      await waitFor(send,
        "(()=>{const team=document.querySelector('.team-workspace');" +
        "const form=team?.querySelector('form.team-invite-form');" +
        "return !!form?.querySelector('button[type=submit]') && " +
        "form.textContent.includes('生成邀请') && " +
        "[...team.querySelectorAll('tbody tr')].some(x=>x.textContent.includes('ops-reviewer'))})()",
        'V15 Owner invite UI and reviewer list coexist after Next route hydration')
      await layout(send,width,'team-owner-360')
      await screenshot(send,'team-owner-360.png')
      if(nextTarget){
        // V104: Base UI requires explicit approval and returns keyboard focus.
        // A cancelled purchase action must not issue even a local synthetic POST.
        await evaluate(send,`(() => {const link=[...document.querySelectorAll('.nav-link')]
          .find(x=>x.textContent.includes('采购与供应商'));if(!link)throw Error('Missing purchasing link');link.click()})()`)
        await waitFor(send,
          "document.querySelector('[aria-label=\\\"采购单列表\\\"] tbody tr')?.textContent?.includes('PO-V104-CONFIRM-SYNTHETIC')",
          'V104 synthetic purchase order ready')
        const openCancel=`(() => {const row=[...document.querySelectorAll('[aria-label="采购单列表"] tbody tr')]
          .find(r=>r.textContent.includes('PO-V104-CONFIRM-SYNTHETIC'));
          const button=[...row.querySelectorAll('button')]
            .find(b=>b.textContent.trim()==='取消');
          if(!button)throw Error('No cancellable PO');button.click()})()`
        // Next can show the server-rendered row before its React click handler
        // hydrates. Retry only opening this non-writing dialog until it is
        // actually mounted; all zero-write, focus and explicit-approval
        // assertions below remain mandatory.
        const openCancelWhenHydrated=async label=>{
          try {
            await waitFor(send,`(() => {
              if(document.querySelector('[role="alertdialog"]')?.textContent?.includes('确认取消采购单'))
                return true;
              ${openCancel};
              return false;
            })()`,label)
          } catch(e) {
            const state=await evaluate(send,`({
              path:location.pathname,
              rows:[...document.querySelectorAll('[aria-label="采购单列表"] tbody tr')]
                .map(r=>r.textContent.slice(0,150)),
              popup:document.querySelector('[role="alertdialog"]')?.textContent?.slice(0,250)
            })`)
            console.error('V104 Next confirmation diagnostics:',JSON.stringify(state))
            throw e
          }
        }
        await openCancelWhenHydrated('V104 Base UI alert dialog visible')
        assert.equal(v104CancelWrites,0,'opening a dialog must not mutate purchase orders')
        await waitFor(send,
          "!!document.activeElement?.closest('.v104-confirm-popup')",
          'V104 action dialog should capture keyboard focus after mounting')
        await screenshot(send,'v104-purchase-confirm-360.png')
        await evaluate(send,"document.querySelector('.v104-confirm-cancel')?.click()")
        await waitFor(send,
          "!document.querySelector('[role=\\\"alertdialog\\\"]')",
          'V104 dismissal returns to purchase order')
        assert.equal(v104CancelWrites,0,'cancel action must never write')
        await openCancelWhenHydrated('V104 confirmation reopen')
        await waitFor(send,
          "!!document.querySelector('.v104-confirm-approve')",
          'V104 confirmation controls after reopening')
        await evaluate(send,"document.querySelector('.v104-confirm-approve')?.click()")
        await waitFor(send,
          "document.querySelector('.core-workspace')?.textContent?.includes('采购单状态已更新：CANCELLED')",
          'V104 confirmed local PO cancel updates status')
        assert.equal(v104CancelWrites,1,'one explicit confirmation must send one local POST')
        // V179: a purchase detail is an explicit, closeable evidence area.
        await evaluate(send,`(() => {const row=[...document.querySelectorAll('[aria-label="采购单列表"] tbody tr')]
          .find(r=>r.textContent.includes('PO-V104-CONFIRM-SYNTHETIC'));
          const btn=[...row.querySelectorAll('button')].find(b=>b.textContent.trim()==='明细');
          if(!btn)throw Error('Missing local PO detail');btn.click()})()`)
        await waitFor(send,
          "!!document.querySelector('.v179-purchase-detail-head')",
          'V179 selected purchase detail heading')
        assert.equal(await evaluate(send,
          "document.querySelector('.v179-purchase-detail-head')?.textContent?.includes('采购明细与分批收货')"),
          true,'V179 PO details remain tied to selected purchase')
        await screenshot(send,'v179-purchase-evidence-360.png')
        await evaluate(send,
          "document.querySelector('.v179-purchase-detail-head button')?.click()")
        await waitFor(send,"!document.querySelector('.v179-purchase-detail')",
          'V179 purchase detail can close without writes')
        assert.equal(v104CancelWrites,1,'V179 detail must not post another mutation')
        await layout(send,width,'v104-confirm-360')
        // V218: click one exact V46 receipt row in the existing purchasing
        // workspace. The source-marketplace picker is merely a filter; the
        // server query still owns all tenant/Marketplace authorization.
        await evaluate(send,`(() => {const row=[...document.querySelectorAll('[aria-label="采购单列表"] tbody tr')]
          .find(r=>r.textContent.includes('PO-V107-APPROVED-LOCAL'));
          const button=[...row.querySelectorAll('button')]
            .find(b=>b.textContent.trim()==='明细');
          if(!button)throw Error('V218 purchase detail button absent');button.click()})()`)
        await waitFor(send,
          "document.querySelector('section[aria-label=\\\"本地收货批次及独立质检放行\\\"] tbody tr')?.textContent?.includes('V218-SYNTHETIC-RECEIPT')",
          'V218 V46 exact purchase receipt row loads')
        assert.equal(v218Queries.length,0,'V218 purchasing must not prefetch cost')
        await evaluate(send,`(() => {const section=document.querySelector('section[aria-label="本地收货批次及独立质检放行"]');
          const button=[...section.querySelectorAll('button')]
            .find(b=>b.textContent.includes('核对本收货单的费用来源'));
          if(!button)throw Error('V218 purchase receipt audit button absent');button.click()})()`)
        await waitFor(send,
          "!!document.querySelector('section[aria-label=\\\"V217 原采购收货单人工费用与跨来源身份核对\\\"] button[aria-expanded=false]')",
          'V218 purchasing source-scoped receipt inspector mounted')
        assert.equal(v218Queries.length,0,
          'V218 selecting a purchase receipt cannot auto-fetch manual cost')
        await evaluate(send,
          "document.querySelector('section[aria-label=\\\"V217 原采购收货单人工费用与跨来源身份核对\\\"] button[aria-expanded=false]')?.click()")
        await waitFor(send,
          "document.querySelector('section[aria-label=\\\"V217 原采购收货单人工费用与跨来源身份核对\\\"]')?.textContent?.includes('USD 40.000000')",
          'V218 purchasing V216 exact synthetic local-candidate origin')
        assert.deepEqual(v218Queries.at(-1),{
          marketplaceId:market,receiptId:v218Receipt,method:'GET'})
        await screenshot(send,'v218-purchasing-receipt-cost-unverified-360.png')
        await evaluate(send,
          "document.querySelector('.v179-purchase-detail-head button')?.click()")
        await waitFor(send,
          "!document.querySelector('section[aria-label=\\\"V217 原采购收货单人工费用与跨来源身份核对\\\"]')",
          'V218 closing purchasing selection releases cost evidence UI')
        // V106: the finance scope is selected with Base UI, and rows are
        // server-cursor pages. Verify there is no cross-Marketplace mixing.
        // V285: the Next layout owns one persistent Portal and QueryClient.
        // Mark the DOM root before the route transition; hidden cached pages
        // must never create an additional authenticated workspace.
        assert.equal(await evaluate(send,"document.querySelectorAll('.next-workbench').length"),1)
        await evaluate(send,"document.querySelector('.next-workbench').dataset.v285Persistent='yes'")
        mode='finance'
        await evaluate(send,`(() => {const link=[...document.querySelectorAll('.nav-link')]
          .find(x=>x.getAttribute('href')==='/finance' && x.textContent.includes('利润与成本报表'));
          if(!link)throw Error('Missing finance link');link.click()})()`)
        await waitFor(send,
          "document.querySelectorAll('.v106-finance-events-table tbody tr').length===50",
          'V106 50-row first finance event page')
        // V218: real Next Chromium click/HTTP validation against the
        // isolated V216-shaped source-exact finance read, not mere Zod tests.
        const v218Panel='section[aria-label="V217 原采购收货单人工费用与跨来源身份核对"]'
        await waitFor(send,
          "!!document.querySelector('#v217-original-receipt-id')",
          'V218 finance original receipt input mounted')
        const v218FinanceStart=v218Queries.length
        assert.equal(v218FinanceStart,1,
          'V218 finance starts only after prior purchasing explicit receipt GET')
        // Browser's native input setter is necessary for React controlled inputs.
        const v218Enter=async value=>evaluate(send,
          "(() => {const field=document.querySelector('#v217-original-receipt-id');"+
          "const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;"+
          "setter.call(field,"+JSON.stringify(value)+");"+
          "field.dispatchEvent(new Event('input',{bubbles:true}));"+
          "field.dispatchEvent(new Event('change',{bubbles:true}));return field.value;})()")
        await v218Enter('not-a-uuid')
        await waitFor(send,
          "document.querySelector('#v217-original-receipt-id')?.getAttribute('aria-invalid')==='true'",
          'V218 unscoped UUID is rejected without a request')
        assert.equal(v218Queries.length,v218FinanceStart,'invalid V218 receipt must not emit GET')
        await v218Enter(v218Receipt)
        await waitFor(send,
          "document.querySelector('"+v218Panel+" button[type=submit]')?.disabled===false",
          'V218 exact receipt enables explicit audit')
        assert.equal(v218Queries.length,v218FinanceStart,'typing valid UUID must not prefetch audit')
        await evaluate(send,
          "document.querySelector('"+v218Panel+" button[type=submit]')?.click()")
        await waitFor(send,
          "document.querySelector('"+v218Panel+"')?.textContent?.includes('USD 40.000000')",
          'V218 approved internal but externally unverified candidate visible')
        assert.equal(v218Queries.length,v218FinanceStart+1,'V218 only one Owner audit GET after submit')
        assert.deepEqual(v218Queries.at(-1),{
          marketplaceId:market,receiptId:v218Receipt,method:'GET'})
        assert.equal(await evaluate(send,
          "document.querySelector('"+v218Panel+"')?.textContent?.includes('实际 landed cost、退款 COGS 回转与真实净利润均未核证')"),
          true,'V218 UI may not claim real COGS or verified profit')
        await screenshot(send,'v218-finance-source-unverified-360.png')
        // V254: the V253 panel must fetch only on explicit request.
        const v254Panel='section[aria-label="采购批次成本组合候选"]'
        const v254Start=v254Queries.length
        assert.equal(v254Start,0,'V254 no automatic candidate GET on receipt selection')
        const v254Click=()=>evaluate(send,"document.querySelector('"+v254Panel+" button.refresh-button')?.click()")
        const v254Has=words=>"document.querySelector('"+v254Panel+"')?.textContent?.includes("+JSON.stringify(words)+")"
        await waitFor(send,"!!document.querySelector('"+v254Panel+" button.refresh-button')",'V254 shared panel mounted')
        await v254Click()
        await waitFor(send,v254Has('USD 45.000000'),'V254 exact batch candidate shown')
        assert.ok(await evaluate(send,v254Has('USD 30.000000')))
        assert.ok(await evaluate(send,v254Has('USD 15.000000')))
        assert.ok(await evaluate(send,v254Has('实际 COGS 和真实净利润未核证')))
        assert.deepEqual(v254Queries.at(-1),{marketplaceId:market,receiptId:v218Receipt,method:'GET'})
        await evaluate(send,"document.querySelector('"+v254Panel+" details summary')?.click()")
        assert.ok(await evaluate(send,v254Has('14.999999')))
        assert.ok(await evaluate(send,v254Has('15.000001')))
        await evaluate(send,"document.querySelector('"+v254Panel+"')?.scrollIntoView({block:'start'})")
        await screenshot(send,'v254-receipt-composition-candidate-360.png')
        v254Status=409
        await v254Click()
        await waitFor(send,"!!document.querySelector('"+v254Panel+" [role=alert]')",'V254 conflict hides old result')
        assert.equal(await evaluate(send,v254Has('USD 45.000000')),false)
        v254Status=200
        await v254Click()
        await waitFor(send,v254Has('USD 45.000000'),'V254 fresh retry succeeds')
        assert.equal(v254Queries.length,v254Start+3)
        // Explicit reinspection changes the query key: an old success must
        // NEVER render while the new request fails or remains in flight.
        for(const [status,words] of [
          [409,'费用计划超出全量上限'],[403,'Owner 费用审计权限'],
          [404,'不可访问'],[401,'登录已过期']
        ]) {
          v218ResponseStatus=status
          const prior=v218Queries.length
          await evaluate(send,
            "document.querySelector('"+v218Panel+" .refresh-button')?.click()")
          await waitFor(send,
            "!!document.querySelector('"+v218Panel+" [role=alert]')?.textContent?.includes("+JSON.stringify(words)+")",
            'V218 real UI HTTP '+status+' fails closed')
          assert.equal(v218Queries.length,prior+1,'V218 explicit reinspection requires a new GET')
          assert.equal(await evaluate(send,
            "document.querySelector('"+v218Panel+"')?.textContent?.includes('USD 40.000000')"),
            false,'V218 HTTP '+status+' must hide prior success amount')
        }
        // Error -> success is a fresh complete read, not stale remembered data.
        v218ResponseStatus=200
        await evaluate(send,
          "document.querySelector('"+v218Panel+" .refresh-button')?.click()")
        await waitFor(send,
          "document.querySelector('"+v218Panel+"')?.textContent?.includes('USD 40.000000')",
          'V218 reinspection returns current bounded original-currency candidate')
        assert.ok(v218Queries.every(x=>x.method==='GET'),
          'V218 all receipt audit interactions must stay read-only')
        // Visual refresh must NOT replace the source-aware finance ledger.
        // Assert real DOM hierarchy & loaded CSS in a Chromium Next route.
        assert.equal(await evaluate(send,
          "document.querySelectorAll('.page-context-tag').length"),
          3,'navigation title preserves explicit provenance and session context')
        assert.equal(await evaluate(send,
          "document.querySelector('.finance-signal-strip')?.textContent?.includes('尚未认证')"),
          true,'finance summary cannot advertise verified net profit')
        assert.equal(await evaluate(send,
          "getComputedStyle(document.querySelector('.finance-signal-strip')).display"),
          'grid','new finance layout CSS must load in Next.js runtime')
        // V180 synthetic cost-profit evidence is not validated Amazon truth.
        // Check real Next16 V64 HTML and Base UI expense links (read only).
        await waitFor(send,
          "document.querySelector('.v180-blockers')?.textContent?.includes('V180_SYNTHETIC_COST_MISSING')",
          'V180 current-page block reason must preserve original source code')
        assert.equal(await evaluate(send,
          "document.querySelector('.v180-page-facts')?.textContent?.includes('当前页阻断')"),
          true,'V180 blockers are explicitly scoped to the loaded page')
        await waitFor(send,
          "document.querySelector('#v180-report-compare option[value=\\\"90909090-9090-4090-8090-909090909092\\\"]')!==null",
          'V180 second frozen report must be available')
        await evaluate(send,`(() => {
          const el=document.getElementById('v180-report-compare')
          const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set
          setter.call(el,'90909090-9090-4090-8090-909090909092')
          el.dispatchEvent(new Event('change',{bubbles:true}))
        })()`)
        await waitFor(send,
          "document.querySelector('[aria-label=\\\"同原币同期间报表快照差额\\\"]')?.textContent?.includes('+1.1')",
          'V180 version comparison computes precise original-currency difference')
        await screenshot(send,'v180-profit-version-360.png')
        // V183: strict Zod must accept only the current fully specified
        // whole-period evidence contract. Keep all existing V180/V181
        // drawer and composite-identity assertions after this check.
        await waitFor(send,
          "document.querySelector('section[aria-label=\\\"八类成本核算准备度\\\"]')?.textContent?.includes('全期间来源 1 条')",
          'V183 full-period proof blockers from live-shaped synthetic API')
        assert.equal(await evaluate(send,
          "document.querySelector('section[aria-label=\\\"八类成本核算准备度\\\"]')?.textContent?.includes('未获外部费用真实性认证 1 条')"),
          true,'V183 unverified full-period costs must remain blocked')
        assert.equal(await evaluate(send,
          "document.querySelector('section[aria-label=\\\"八类成本核算准备度\\\"]')?.textContent?.includes('本地归属冲突')"),
          true,'V183 source-level collision must remain visible')
        await waitFor(send,
          "document.querySelector('button[aria-label^=\\\"查看费用来源审计\\\"]')!==null",
          'V180 synthetic manual fee reconciliation link exists')
        await evaluate(send,
          "document.querySelector('button[aria-label^=\\\"查看费用来源审计\\\"]')?.click()")
        await waitFor(send,
          "document.querySelector('.v179-evidence-drawer')?.textContent?.includes('共用的账单行数量')",
          'V180 cost source drawer exposes shared line provenance')
        assert.equal(await evaluate(send,
          "document.querySelector('.v179-evidence-drawer')?.textContent?.includes('允许进入真实净利润')"),
          true,'V180 unverified fees are not eligible for real profit')
        await screenshot(send,'v180-cost-source-360.png')
        await waitFor(send,
          "document.querySelectorAll('.v181-line-option').length===2",
          'V181 V94 cost links expose both new and legacy examples')
        await evaluate(send,"document.querySelector('.v181-line-option')?.click()")
        await waitFor(send,
          "document.querySelector('.v181-line-identity-result')?.textContent?.includes('V181-MOCK-REPORT-1')",
          'V181 frozen imported report + SHA256 composite identity')
        assert.equal(await evaluate(send,
          "document.querySelector('.v181-line-identity-result')?.textContent?.includes('外部真伪未认证')"),
          true,'V181 imported line metadata is not certified external charge identity')
        await screenshot(send,'v181-frozen-line-source-360.png')
        await evaluate(send,"document.querySelectorAll('.v181-line-option')[1]?.click()")
        await waitFor(send,
          "document.querySelector('.v181-line-identity-result')?.textContent?.includes('历史 V94 关联无 V102')",
          'V181 old links are NOT silently backfilled with invented evidence')
        await screenshot(send,'v181-legacy-line-not-captured-360.png')
        await evaluate(send,"document.querySelector('.v179-evidence-close')?.click()")
        await waitFor(send,
          "!document.querySelector('.v179-evidence-drawer')",
          'V180 cost source evidence drawer must close')
        await evaluate(send,"window.scrollTo(0,0)")
        await screenshot(send,'v177-finance-command-center-360.png')
        assert.equal(await evaluate(send,
          "document.querySelectorAll('.v106-finance-events-table thead th').length"),
          7,'V106 default finance columns')
        await waitFor(send,
          "document.querySelector('[aria-label=\\\"自动财务核对异常队列\\\"]')?.textContent?.includes('发现的问题数')",
          'V106 typed local synthetic finance exception scan')
        assert.equal(await evaluate(send,
          "!!document.querySelector('[aria-label=\\\"自动财务核对异常队列\\\"] .setup-error')"),
          false,'V106 finance QA should not render a raw Zod parser error')
        assert.equal(await evaluate(send,
          "document.querySelector('.v106-finance-events-table')?.textContent?.includes('FIN-V106-000')"),
          true,'V106 initial finance events from scoped server endpoint')
        assert.equal(await evaluate(send,
          "document.querySelector('.v106-finance-events-table')?.textContent?.includes('人工未核验') && " +
          "document.querySelector('.v106-finance-events-table')?.textContent?.includes('SP-API 来源')"),
          true,'V106 manual and SP-API sources must remain distinct')
        await evaluate(send,
          "document.querySelector('.v106-column-picker summary')?.click()")
        await waitFor(send,
          "document.querySelectorAll('.v106-column-options input[type=\\\"checkbox\\\"]').length===3",
          'V106 finance optional columns')
        await evaluate(send,
          "document.querySelector('.v106-column-options input[type=\\\"checkbox\\\"]')?.click()")
        await waitFor(send,
          "document.querySelectorAll('.v106-finance-events-table thead th').length===6",
          'V106 category column toggled off without refetch')
        assert.equal(await evaluate(send,
          "document.querySelector('.v106-finance-events-table thead')?.textContent?.includes('来源') && " +
          "document.querySelector('.v106-finance-events-table thead')?.textContent?.includes('原币金额')"),
          true,'V106 mandatory financial provenance and amount remain visible')
        await evaluate(send,
          "document.querySelector('.v106-column-options input[type=\\\"checkbox\\\"]')?.click()")
        await waitFor(send,
          "document.querySelectorAll('.v106-finance-events-table thead th').length===7",
          'V106 finance category column restored')
        await evaluate(send,
          "document.querySelector('.v106-column-picker summary')?.click()")
        await evaluate(send,`(() => {const button=[...document.querySelectorAll('.v106-finance-pager button')]
          .find(b=>b.textContent.includes('尝试下一页'));
          if(!button)throw Error('Missing finance next page');button.click()})()`)
        await waitFor(send,
          "document.querySelectorAll('.v106-finance-events-table tbody tr').length===1 && " +
          "document.querySelector('.v106-finance-events-table tbody tr')?.textContent?.includes('FIN-V106-050')",
          'V106 second finance page is one record')
        assert.ok(v106FinanceQueries.some(q=>
          q.marketplaceId===market &&
          q.beforeAt===v106FinanceRows[49].postedAt &&
          q.beforeId===v106FinanceRows[49].id),
          'V106 next page must use the last REAL UUID and time from server page one')
        await evaluate(send,`(() => {const button=[...document.querySelectorAll('.v106-finance-pager button')]
          .find(b=>b.textContent.includes('上一页'));
          if(!button)throw Error('Missing finance previous page');button.click()})()`)
        await waitFor(send,
          "document.querySelectorAll('.v106-finance-events-table tbody tr').length===50 && " +
          "document.querySelector('.v106-finance-pager')?.textContent?.includes('第 1 页')",
          'V106 previous finance page restores correct 50-row dataset')
        assert.equal(await evaluate(send,"document.querySelectorAll('.next-workbench').length"),1,
          'V285 one portal across cached Next routes')
        // V287: repeated Marketplace keys on sibling React components caused
        // orphaned/duplicated panel DOM after ordinary query-driven updates.
        // Fail at the structural boundary before interacting with a selector.
        assert.equal(await evaluate(send,"document.querySelectorAll('section[aria-label=\"Amazon 结算报告来源核对\"]').length"),1,
          'V287 exactly one report panel after finance pagination and rerenders')
        assert.equal(await evaluate(send,"document.querySelectorAll('#reports-selected').length"),1,
          'V287 exactly one report selector after pagination')
        assert.equal(await evaluate(send,"document.querySelector('.next-workbench').dataset.v285Persistent"),'yes',
          'V285 layout survives client navigation without replacing session root')
        // V282 real rendered workbench: full types, save + preview, request,
        // self-approval denied, new evidence and Marketplace scope reset.
        const v282Panel='section[aria-label="费用分类核对与审核"]'
        const v282Has=value=>'document.querySelector('+JSON.stringify(v282Panel)+')?.textContent?.includes('+JSON.stringify(value)+')'
        const v282Click=async label=>waitFor(send,`(() => {
          const b=[...document.querySelectorAll(${JSON.stringify(v282Panel)}+' button')]
            .find(x=>x.textContent.trim()===${JSON.stringify(label)})
          if(!b||b.matches(':disabled'))return false
          b.click();return true
        })()`,'V282 enabled action '+label)
        const v282Set=async (selector,value,kind)=>evaluate(send,`(() => {
          const el=document.querySelector(${JSON.stringify(selector)})
          if(!el)throw Error('Missing V282 control')
          const proto=${kind==='select'?'HTMLSelectElement':'HTMLTextAreaElement'}.prototype
          Object.getOwnPropertyDescriptor(proto,'value').set.call(el,${JSON.stringify(value)})
          el.dispatchEvent(new Event(${JSON.stringify(kind==='select'?'change':'input')},{bubbles:true}))
        })()`)
        // V284: wait until the existing finance navigation and paging tests
        // complete. Next may replace the route tree during its first mount.
        // Selecting a report is read-only; repeat that exact choice only if
        // the native select has reset, never repeat a write action.
        const reportChoice=`(() => {
          if(location.pathname!=='/finance')return false
          const roots=[...document.querySelectorAll('.next-workbench')]
          if(roots.length!==1)return false
          const active=roots[0].querySelector('.workspace[data-workbench-view="finance"]')
          if(!active)return false
          const sections=[...document.querySelectorAll('section[aria-label="Amazon 结算报告来源核对"]')]
          if(sections.length!==1||!active.contains(sections[0]))return false
          const selects=[...document.querySelectorAll('#reports-selected')]
          if(selects.length!==1||!sections[0].contains(selects[0]))return false
          const el=selects[0]
          if(!el.getClientRects().length||el.closest('[hidden],[inert],[aria-hidden="true"]')
              ||!Array.from(el.options).some(o=>o.value===${JSON.stringify(v282Report)}))return false
          if(el.value!==${JSON.stringify(v282Report)}) {
            Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(el,${JSON.stringify(v282Report)})
            el.dispatchEvent(new Event('change',{bubbles:true}))
            return false
          }
          const panel=document.querySelector(${JSON.stringify(v282Panel)})
          return !!panel?.querySelector('[aria-label="完整类型覆盖"]')?.textContent?.replace(/\\s+/g,' ').includes('101 行的 2 个原始类型组合') &&
            panel.querySelectorAll('select[aria-label^="财务类别 "]').length===2
        })()`
        try {
          await waitFor(send,reportChoice,'V284 stable finance route, selected report and full type discovery')
        } catch(error) {
          console.error('V283 category fixture diagnostics',JSON.stringify({
            requests:v282Requests,dom:await evaluate(send,`(() => {
              const report=document.querySelector('section[aria-label="Amazon 结算报告来源核对"]')
              return {route:location.pathname,selected:document.querySelector('#reports-selected')?.value,
                roots:[...document.querySelectorAll('.next-workbench')].map(el=>({
                  visible:!!el.getClientRects().length,persistent:el.dataset.v285Persistent,
                  views:[...el.querySelectorAll('.workspace')].map(w=>w.dataset.workbenchView)
                })),
                sections:document.querySelectorAll('section[aria-label="Amazon 结算报告来源核对"]').length,
                selects:[...document.querySelectorAll('#reports-selected')].map(el=>({
                  value:el.value,visible:!!el.getClientRects().length,
                  hidden:!!el.closest('[hidden],[inert],[aria-hidden="true"]'),
                  view:el.closest('.workspace')?.dataset.workbenchView,
                  inPortal:!!el.closest('.next-workbench'),
                  options:[...el.options].map(o=>o.value)
                })),
                current:report?.textContent?.slice(-1600),
                panel:document.querySelector(${JSON.stringify(v282Panel)})?.textContent?.slice(0,1200)}
            })()`)
          }))
          await screenshot(send,'v283-category-discovery-failure-360.png')
          throw error
        }
        assert.equal(await evaluate(send,"document.querySelectorAll('#reports-selected').length"),1,
          'V285 report select must be unique across all DOM, including hidden routes')
        assert.equal(await evaluate(send,"document.querySelectorAll('section[aria-label=\"费用分类核对与审核\"]').length"),1,
          'V285 only one category workspace')
        assert.ok(v282Requests.some(x=>x.method==='GET'&&x.path==='/reports'),'V284 reports list requested')
        assert.ok(v282Requests.some(x=>x.method==='GET'&&x.path==='/category-types'),
          'V283 actual browser must request complete types endpoint')
        assert.equal(await evaluate(send,`document.querySelector(${JSON.stringify(v282Panel)}+' input[aria-label="原始描述 1"]').value`),'Commission')
        assert.equal(await evaluate(send,`document.querySelector(${JSON.stringify(v282Panel)}+' select[aria-label="财务类别 1"]').value`),'')
        await v282Set(v282Panel+' select[aria-label="财务类别 1"]','AMAZON_FEE','select')
        await v282Set(v282Panel+' select[aria-label="财务类别 2"]','PRODUCT_SALES','select')
        await v282Click('保存草稿并核算')
        await waitFor(send,v282Has('当前没有有效审核记录'),'V282 draft saved and previewed')
        assert.equal(await evaluate(send,v282Has('USD -2.00')),true)
        assert.equal(await evaluate(send,v282Has(v282Evidence)),true)
        await waitFor(send,`!!document.querySelector(${JSON.stringify(v282Panel)}+' fieldset:not(:disabled)')`,
          'V284 preview response and form ready')
        await v282Set('#category-review-reason','V282 synthetic review rationale','textarea')
        await v282Click('提交分类审核')
        await waitFor(send,v282Has('等待独立 Owner 审核'),'V282 request saved')
        await evaluate(send,`document.querySelector(${JSON.stringify(v282Panel)})?.scrollIntoView({block:'start'})`)
        await screenshot(send,'v282-category-request-360.png')
        await waitFor(send,`!!document.querySelector(${JSON.stringify(v282Panel)}+' fieldset:not(:disabled)')`,
          'V284 request response and form ready')
        await v282Set('#category-review-reason','V282 synthetic review rationale','textarea')
        await v282Click('独立 Owner 批准')
        await waitFor(send,`document.querySelector(${JSON.stringify(v282Panel)}+' [role="alert"]')?.textContent?.includes('独立审批人')`,
          'V282 actual self approval denial alert')
        assert.equal(await evaluate(send,v282Has(v282Evidence)),false,'old evidence cleared on rejection')
        v282Revision=true
        await v282Click('重新核算当前证据')
        await waitFor(send,v282Has(v282NewEvidence),'V282 recomputed current evidence')
        await waitFor(send,v282Has('当前没有有效审核记录'),'V282 no review on new evidence')
        assert.equal(await evaluate(send,v282Has('等待独立 Owner 审核')),false)
        assert.equal(v282Writes.length,3)
        assert.ok(v282Requests.some(x=>x.method==='GET'&&x.path.endsWith('/reviews/'+v282NewEvidence)),
          'V283 new evidence review must be fetched rather than using stale state')
        assert.deepEqual(v282Writes[0].body,v282Mappings)
        assert.deepEqual(v282Writes[1].body,{reason:'V282 synthetic review rationale'})
        assert.ok(v282Writes[2].path.endsWith('/reviews/'+v282Evidence+'/approve'))
        await evaluate(send,`document.querySelector(${JSON.stringify(v282Panel)})?.scrollIntoView({block:'start'})`)
        await screenshot(send,'v282-category-current-evidence-360.png')
        await evaluate(send,
          "document.querySelector('.v106-market-trigger')?.scrollIntoView({block:'center'})")
        await screenshot(send,'v106-finance-filter-360.png')
        await evaluate(send,"document.querySelector('.v106-market-trigger')?.click()")
        await waitFor(send,
          `!!document.querySelector('.v105-filter-item[data-marketplace="${v106OtherMarket}"]')`,
          'V106 authorized second Marketplace option available')
        await screenshot(send,'v106-finance-filter-popup-360.png')
        await evaluate(send,
          `document.querySelector('.v105-filter-item[data-marketplace="${v106OtherMarket}"]')?.click()`)
        await waitFor(send,
          "document.querySelectorAll('.v106-finance-events-table tbody tr').length===1 && " +
          "document.querySelector('.v106-finance-events-table tbody tr')?.textContent?.includes('FIN-V106-EU-ONLY')",
          'V106 switching authorized Marketplace scopes finance events')
        assert.equal(await evaluate(send,
          "document.querySelector('.v106-finance-events-table')?.textContent?.includes('FIN-V106-000')"),
          false,'V106 previous Marketplace rows must not leak into new scope')
        assert.equal(await evaluate(send,
          "document.querySelector('.v106-finance-pager')?.textContent?.includes('第 1 页')"),
          true,'V106 marketplace change resets opaque cursor history')
        assert.ok(v106FinanceQueries.some(q=>
          q.marketplaceId===v106OtherMarket&&q.beforeAt===null&&q.beforeId===null),
          'V106 second Marketplace must issue a distinct server request without stale cursor')
        await waitFor(send,'!document.querySelector('+JSON.stringify(v282Panel)+')',
          'V282 old report and category evidence unmounted on Marketplace switch')
        assert.equal(await evaluate(send,"document.querySelectorAll('.next-workbench').length"),1)
        assert.equal(await evaluate(send,"document.querySelector('.next-workbench').dataset.v285Persistent"),'yes')
        console.log('PASS V285 single persistent Next workspace; V282 Chromium category full types, exact draft/request, self approval rejection, new evidence and scope reset')
        // V218: switching Marketplace resets explicit selection AND costs.
        // There must be no new request until the operator submits again.
        const v218BeforeSwitchRequests=v218Queries.length
        await waitFor(send,
          "document.querySelector('#v217-original-receipt-id')?.value===''",
          'V218 new Marketplace has no selected receipt or old evidence')
        assert.equal(v218Queries.length,v218BeforeSwitchRequests,
          'V218 marketplace change must not proactively fetch old receipt')
        assert.equal(await evaluate(send,
          "document.querySelector('"+v218Panel+"')?.textContent?.includes('USD 40.000000')"),
          false,'V218 old Marketplace amount cannot leak across views')
        await v218Enter(v218Receipt)
        await waitFor(send,
          "document.querySelector('"+v218Panel+" button[type=submit]')?.disabled===false",
          'V218 new Marketplace accepts exact explicit receipt query')
        await evaluate(send,
          "document.querySelector('"+v218Panel+" button[type=submit]')?.click()")
        await waitFor(send,
          "document.querySelector('"+v218Panel+"')?.textContent?.includes('成本证据未知')",
          'V218 empty local source is UNKNOWN, not a zero value')
        assert.deepEqual(v218Queries.at(-1),{
          marketplaceId:v106OtherMarket,receiptId:v218Receipt,method:'GET'})
        assert.equal(await evaluate(send,
          "document.querySelector('"+v218Panel+"')?.textContent?.includes('USD 40.000000')"),
          false,'V218 original cost cannot appear in different Marketplace')
        await screenshot(send,'v218-marketplace-source-unknown-360.png')
        assert.equal(v254Queries.length,v254Start+3,'V254 scope change cannot auto-fetch')
        assert.equal(await evaluate(send,v254Has('USD 45.000000')),false)
        await v254Click()
        await waitFor(send,v254Has('成本未知 · 未生成候选金额，不等于零'),'V254 new Marketplace HOLD')
        assert.deepEqual(v254Queries.at(-1),{marketplaceId:v106OtherMarket,receiptId:v218Receipt,method:'GET'})
        assert.equal(await evaluate(send,v254Has('USD 45.000000')),false)
        assert.ok(v254Queries.every(x=>x.method==='GET'))
        await screenshot(send,'v254-receipt-composition-hold-360.png')
        console.log('PASS V254 Next Chromium candidate: explicit GET, 45/30/15, exact shares, conflict/retry, Marketplace HOLD')
        await layout(send,width,'v106-finance-360')
        await evaluate(send,
          "document.querySelector('.v106-finance-events-table')?.scrollIntoView({block:'center'})")
        await screenshot(send,'v106-finance-table-360.png')
        // V286: navigate away/back/forward via history without remounting the
        // session root; re-entering finance must not retain selected evidence.
        const goPurchasing=async()=>evaluate(send,`(() => {
          const link=document.querySelector('.next-workbench .nav-link[href="/purchasing"]')
          if(!link)throw Error('Missing V286 purchasing link')
          link.click()
        })()`)
        const routeReady=(route,view)=>`location.pathname===${JSON.stringify(route)} &&
          document.querySelectorAll('.next-workbench').length===1 &&
          document.querySelectorAll('.next-workbench .workspace').length===1 &&
          document.querySelector('.next-workbench .workspace')?.dataset.workbenchView===${JSON.stringify(view)} &&
          document.querySelector('.next-workbench')?.dataset.v285Persistent==='yes'`
        await goPurchasing()
        await waitFor(send,routeReady('/purchasing','purchasing'),'V286 committed purchasing route')
        assert.equal(await evaluate(send,"document.querySelectorAll('#reports-selected').length"),0)
        await evaluate(send,'history.back()')
        await waitFor(send,routeReady('/finance','finance'),'V286 history back to finance')
        await waitFor(send,"document.querySelectorAll('#reports-selected').length===1 && document.querySelector('#reports-selected')?.value===''",
          'V286 re-entry one report selector, no retained selection')
        assert.equal(await evaluate(send,'!!document.querySelector('+JSON.stringify(v282Panel)+')'),false)
        assert.equal(await evaluate(send,"document.querySelectorAll('section[aria-label=\"Amazon 结算报告来源核对\"]').length"),1,
          'V289 history back cannot leave an orphaned report section')
        await evaluate(send,'history.forward()')
        await waitFor(send,routeReady('/purchasing','purchasing'),'V286 history forward to purchasing')
        assert.equal(await evaluate(send,"document.querySelectorAll('#reports-selected').length"),0)
        assert.equal(v282Writes.length,3,'V286 navigation must not replay writes')
        console.log('PASS V286 committed route, persistent session root, history back/forward, no retained category selection or replay')
        console.log('PASS V289 finance reconciliation and full category browser journey, including unique history re-entry')
      }
      // Synthetic connected Marketplace must expose a LIVE-gated operations
      // panel outside the local Demo tools. This does not call Amazon.
      mode='connected'
      await send('Page.navigate',{url:new URL('/orders?connected='+width,url).href})
      await waitFor(send,
        "document.querySelector('.orders-sync-panel')?.textContent?.includes('V11C LIVE')",
        'connected Marketplace LIVE Orders panel')
      assert.equal(await evaluate(send,
        "document.querySelector('.orders-sync-panel')?.textContent?.includes('LIVE · 权限强校验')"),
        true, 'LIVE must be explicitly distinguished from MOCK')
      assert.equal(await evaluate(send,
        "document.querySelectorAll('.orders-sync-panel').length"),1,
        'LIVE checkpoint must be a single panel, not a Mock duplicate')
      await layout(send,width,'connected-live-orders-360')
      await evaluate(send,
        "document.querySelector('.orders-sync-panel')?.scrollIntoView({block:'center'})")
      await screenshot(send,'connected-live-orders-360.png')
    }
  }
  if(nextTarget){
    mode='empty-tenant'
    const base=new URL(url).origin
    for(const width of [390,1440]){
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768})
      await send('Page.navigate',{url:base+'/finance?empty='+width})
      await waitFor(send,"document.querySelector('.workspace-empty')?.textContent.includes('尚未配置财务站点')",'empty finance onboarding')
      assert.equal(await evaluate(send,"!!document.querySelector('#fin-key')"),false,'finance form must not mount without a marketplace')
      await layout(send,width,'empty-finance-'+width)
      await screenshot(send,'empty-finance-'+width+'.png')
      await send('Page.navigate',{url:base+'/?empty='+width})
      await waitFor(send,"document.querySelector('.workspace-empty')?.textContent.includes('当前租户尚未建立 Marketplace')",'empty overview onboarding')
      assert.ok(await evaluate(send,"document.querySelector('.workspace-empty').getBoundingClientRect().height<270"),'compact overview empty state')
      await screenshot(send,'empty-overview-'+width+'.png')
      await evaluate(send,"document.querySelector('.workspace-empty button').click()")
      await waitFor(send,"location.pathname==='/core'&&document.querySelector('.workspace')?.dataset.workbenchView==='core'",'onboarding opens core setup')
      await send('Page.navigate',{url:base+'/purchasing?empty='+width})
      await waitFor(send,"!!document.querySelector('#purchase-warehouse .business-entry-trigger')",'purchase entry mounted')
      assert.equal(await evaluate(send,"!!document.querySelector('#warehouse-code')"),false,'warehouse form hidden until requested')
      await evaluate(send,"document.querySelector('#purchase-warehouse .business-entry-trigger').click()")
      await waitFor(send,"!!document.querySelector('.business-entry-dialog #warehouse-code')",'purchase entry dialog mounted')
      const geometry=await evaluate(send,`(()=>{
        const a=document.querySelector('#warehouse-code').getBoundingClientRect()
        const b=document.querySelector('#warehouse-name').getBoundingClientRect()
        const button=document.querySelector('.business-entry-dialog button[type=submit]').getBoundingClientRect()
        return {sameRow:Math.abs(a.top-b.top)<2,buttonWidth:button.width,fieldWidth:a.width}
      })()`)
      assert.equal(geometry.sameRow,width>760,'purchase dialog responsive field grid')
      if(width>760)assert.ok(geometry.buttonWidth<=geometry.fieldWidth,'desktop dialog button not full width')
      await layout(send,width,'purchase-form-'+width)
      await screenshot(send,'purchase-form-'+width+'.png')
      await evaluate(send,"document.querySelector('.business-entry-dialog button[type=button]').click()")
      await waitFor(send,"!document.querySelector('.business-entry-dialog')",'purchase entry closes')
      await evaluate(send,"window.scrollTo({top:1200,behavior:'instant'})")
      await waitFor(send,"window.scrollY>200",'long purchase page scroll')
      assert.ok(await evaluate(send,"Math.abs(document.querySelector('.topbar').getBoundingClientRect().top)<2"),'topbar stays visible on scroll')
      if(width>760){
        assert.ok(await evaluate(send,"Math.abs(document.querySelector('.next-ui-sidebar').getBoundingClientRect().top)<2"),'desktop navigation stays visible on scroll')
        await evaluate(send,"document.querySelector('.next-ui-sidebar a[href=\"/finance\"]').click()")
      }else{
        await evaluate(send,"document.querySelector('.next-ui-mobile-trigger').click()")
        await waitFor(send,"!!document.querySelector('.next-ui-nav-sheet a[href=\"/finance\"]')",'mobile navigation mounted')
        await evaluate(send,"document.querySelector('.next-ui-nav-sheet a[href=\"/finance\"]').click()")
      }
      await waitFor(send,"location.pathname==='/finance'&&document.querySelector('.workspace')?.dataset.workbenchView==='finance'&&window.scrollY<2",'committed route resets scroll')
      await screenshot(send,'empty-finance-after-navigation-'+width+'.png')
    }
    console.log('PASS UI-QUALITY empty tenant, responsive business form, sticky navigation and committed route scroll')
    // A viewport capture alone is not signoff: assert the expected route and state.
    const routes=[
      ['/', 'overview','.workspace-empty'],
      ['/core','core','.core-onboarding .setup-panel'],
      ['/orders','orders','[data-business-module=orders] .workspace-empty'],
      ['/catalog','catalog','[data-business-module=listings] .workspace-empty'],
      ['/inventory','inventory','[data-business-module=inventory] .workspace-empty'],
      ['/purchasing','purchasing','#purchase-warehouse .business-entry-trigger'],
      ['/ops','ops','.mv3-ops-queue .empty-state'],
      ['/finance','finance','.workspace-empty'],
      ['/connections','connections','.workspace-empty'],
      ['/team','team','.team-workspace form.business-form'],
      ['/sync','sync','.workspace-empty']
    ]
    for(const width of [360,768,1440,1920]){
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768})
      for(const [path,view,selector] of routes){
        mode='empty-tenant'
        await send('Page.navigate',{url:base+path+'?ui-matrix='+width})
        await waitFor(send,`document.querySelector('.workspace')?.dataset.workbenchView===${JSON.stringify(view)}&&!!document.querySelector(${JSON.stringify(selector)})`,'UI matrix '+view+' '+width)
        await layout(send,width,'ui-matrix-'+view+'-'+width)
        assert.equal(await evaluate(send,"document.querySelectorAll('.workspace').length"),1,'one authenticated shell')
        if(width>760)assert.equal(await evaluate(send,"document.querySelector('.next-ui-sidebar [aria-current=page]')?.getAttribute('href')"),path,'active navigation route')
        if(width===768){
          const header=await evaluate(send,`(()=>{
            const bar=document.querySelector('.topbar'),right=bar.querySelector('.topbar-right');
            const bounds=bar.getBoundingClientRect(),items=[...right.querySelectorAll('.connection,button')];
            return {height:bounds.height,fit:items.every(el=>{const b=el.getBoundingClientRect();return b.right<=bounds.right&&b.height<=48&&getComputedStyle(el).whiteSpace==='nowrap'}),overflow:bar.scrollWidth>bar.clientWidth+1}
          })()`)
          assert.ok(header.fit&&!header.overflow&&header.height<=72,'tablet session controls must remain single-line and visible: '+JSON.stringify(header))
        }
        if(['orders','catalog','inventory'].includes(view)){
          const expected={orders:'尚无可访问的订单站点',catalog:'尚无可访问的商品站点',inventory:'尚无可访问的库存站点'}[view]
          assert.equal(await evaluate(send,"document.querySelector('.workspace-empty h2')?.textContent"),expected,'distinct empty state')
          assert.equal(await evaluate(send,"!!document.querySelector('.setup-panel,.core-subtabs,[data-setup-tools],[id^=core-panel-]')"),false,'empty dedicated module must not mount unrelated content')
        }
        if(view==='sync'){
          assert.equal(await evaluate(send,"!!document.querySelector('.heading-actions,.mock-banner')"),false,'disabled demo must not show empty store selector or active demo banner')
        }
        if(view==='team'&&width===360){
          const table=await evaluate(send,`(()=>{const t=document.querySelector('[aria-label="团队成员与角色"]');const first=t.querySelector('tbody td');return {width:t.clientWidth,scroll:t.scrollWidth,cell:first.getBoundingClientRect().width,wrap:getComputedStyle(first).overflowWrap}})()`)
          assert.ok(table.scroll>table.width&&table.cell>=150&&table.wrap==='normal','team table must scroll locally without crushing login name')
          await evaluate(send,"document.querySelector('[aria-label=\\\"团队成员与角色\\\"]').scrollIntoView({block:'center',behavior:'instant'})")
          await screenshot(send,'ui-team-table-360.png')
          await evaluate(send,"window.scrollTo({top:0,behavior:'instant'})")
        }
        await screenshot(send,'ui-matrix-'+view+'-'+width+'.png')
      }
    }
    // Negative states must not be shown as empty or writable forms.
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:true})
    for(const [fixture,copy] of [['market-error','HTTP 503'],['market-denied','没有读取权限']]){
      mode=fixture
      await send('Page.navigate',{url:base+'/core?ui-state='+fixture})
      await waitFor(send,`document.querySelector('[role=alert].error-panel')?.textContent.includes(${JSON.stringify(copy)})`,'market negative '+fixture)
      assert.equal(await evaluate(send,"!!document.querySelector('.setup-panel')"),false,'do not show setup for failed or forbidden read')
      await screenshot(send,'ui-'+fixture+'-390.png')
    }
    mode='team-disabled'
    await send('Page.navigate',{url:base+'/team?ui-state=disabled'})
    await waitFor(send,"document.querySelector('.team-workspace')?.textContent.includes('邀请功能暂不可用')",'team unavailable')
    assert.equal(await evaluate(send,"!!document.querySelector('#invite-login')"),false,'no invite form if feature unavailable')
    await screenshot(send,'ui-team-disabled-390.png')
    console.log('PASS UI-QUALITY-02 eleven-route viewport matrix, team table, setup guidance, unavailable/denied states')
    mode='ui-entry'
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
    await send('Page.navigate',{url:base+'/purchasing?ui-entry=1'})
    await waitFor(send,"document.querySelector('#purchase-warehouse .business-directory tbody tr')?.textContent.includes('WH-V107')",'warehouse directory fixture')
    assert.equal(await evaluate(send,"!!document.querySelector('#warehouse-code,#purchase-supplier-code')"),false,'entry inputs hidden by default')
    const openEntry=async(section,input)=>{
      await evaluate(send,`document.querySelector('${section} .business-entry-trigger').click()`)
      await waitFor(send,`!!document.querySelector('.business-entry-dialog ${input}')`,'entry opened '+input)
    }
    const fillEntry=async(id,value)=>evaluate(send,`(()=>{
      const field=document.querySelector(${JSON.stringify(id)});
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field,${JSON.stringify(value)});
      field.dispatchEvent(new Event('input',{bubbles:true}));
    })()`)
    const submitEntry=()=>evaluate(send,"document.querySelector('.business-entry-dialog button[type=submit]').click()")
    const escape=async()=>{
      await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27,nativeVirtualKeyCode:27})
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27,nativeVirtualKeyCode:27})
    }
    await openEntry('#purchase-warehouse','#warehouse-code')
    await fillEntry('#warehouse-code','UI-CANCEL')
    await evaluate(send,"document.querySelector('#warehouse-code').focus()")
    await escape()
    await waitFor(send,"!document.querySelector('.business-entry-dialog')&&document.activeElement===document.querySelector('#purchase-warehouse .business-entry-trigger')",'cancel restores focus')
    assert.equal(uiEntryWrites.length,0,'cancel must not write')
    await openEntry('#purchase-warehouse','#warehouse-code')
    assert.equal(await evaluate(send,"document.querySelector('#warehouse-code').value"),'','cancel clears draft')
    await fillEntry('#warehouse-code','UI-WH')
    await fillEntry('#warehouse-name','UI synthetic entry')
    await submitEntry()
    await waitFor(send,"document.querySelector('.business-entry-dialog form')?.getAttribute('aria-busy')==='true'",'pending warehouse save')
    assert.equal(await evaluate(send,"[...document.querySelectorAll('.business-entry-dialog input,.business-entry-dialog button')].every(x=>x.matches(':disabled'))"),true,'pending disables input and actions')
    await escape()
    assert.equal(await evaluate(send,"!!document.querySelector('.business-entry-dialog')"),true,'pending blocks Escape')
    await waitFor(send,"!document.querySelector('.business-entry-dialog')&&document.querySelector('#purchase-warehouse .business-directory')?.textContent.includes('UI-WH')",'warehouse success refreshes directory')
    await openEntry('#purchase-suppliers','#purchase-supplier-code')
    await fillEntry('#purchase-supplier-code','UI-DENIED')
    await fillEntry('#purchase-supplier-name','UI synthetic entry')
    await submitEntry()
    await waitFor(send,"!!document.querySelector('.business-entry-dialog [role=alert]')",'supplier forbidden error stays in dialog')
    assert.equal(await evaluate(send,"document.querySelector('#purchase-supplier-code').value"),'UI-DENIED','failure retains input')
    await screenshot(send,'ui-entry-error-390.png')
    await fillEntry('#purchase-supplier-code','UI-SUP')
    await submitEntry()
    await waitFor(send,"!document.querySelector('.business-entry-dialog')&&document.querySelector('#purchase-suppliers .v107-supplier-directory')?.textContent.includes('UI-SUP')",'supplier success refreshes directory')
    assert.deepEqual(uiEntryWrites.map(x=>[x.warehouse,x.code]),[[true,'UI-WH'],[false,'UI-DENIED'],[false,'UI-SUP']],'only explicitly submitted writes')
    await screenshot(send,'ui-entry-success-390.png')
    console.log('PASS UI-QUALITY-03 entry dialogs cancel/focus, pending dismissal, denied input retention and directory refresh')
  }
  console.log('Chromium responsive UI smoke PASS (synthetic backend only).')
}
try { await main() }
catch(e) { console.error(e);process.exitCode=1 }
finally {
  socket?.close()
  chrome?.kill('SIGTERM')
  server.close()
  if(profile)await rm(profile,{recursive:true,force:true,maxRetries:5}).catch(()=>{})
}
