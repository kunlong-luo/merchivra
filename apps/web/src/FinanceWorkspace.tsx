import {useEffect,useState,type FormEvent} from 'react'
import FinancesSyncPanel from './FinancesSyncPanel'
import FinanceClassificationPanel from './FinanceClassificationPanel'
import OrderCostReadinessPanel from './OrderCostReadinessPanel'
import OrderContributionPanel from './OrderContributionPanel'
import RefundReviewPanel from './RefundReviewPanel'
import AdSpendPanel from './AdSpendPanel'
import AdsReportsPanel from './AdsReportsPanel'
import SettlementWorkspace from './SettlementWorkspace'
import SettlementReportsPanel from './SettlementReportsPanel'
import SkuProfitPanel from './SkuProfitPanel'
import PeriodProfitReportPanel from './PeriodProfitReportPanel'
import CostProfitReadinessPanel from './CostProfitReadinessPanel'
import ManualCostBatchPanelV228 from './ManualCostBatchPanelV228'
import RefundCostReadinessPanel from './RefundCostReadinessPanel'
import ReceiptCostIntegrityPanelV217 from './ReceiptCostIntegrityPanelV217'
import ItemAllocationPanel from './ItemAllocationPanel'
import FinanceExceptionQueuePanel from './FinanceExceptionQueuePanel'
import FinanceEventsTable from './components/FinanceEventsTable'
import FinanceMarketplaceFilter from './components/FinanceMarketplaceFilter'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {fetchCoreMarketplaces} from './lib/core'
import CoreMarketplacePicker from './CoreMarketplacePicker'
import {createManualFinanceEvent,fetchFinanceBuckets,fetchFinanceEvents,
 reviewFinanceEvent,fetchFinanceBreakdowns,type FinanceEvent} from './lib/finance'

const categories={
 PRODUCT_SALES:'销售入账分类',PRODUCT_REFUND:'退款',AMAZON_FEE:'平台费用',
 FBA_FEE:'FBA 费用',ADJUSTMENT:'其他调整',UNCLASSIFIED:'未分类'
} as const
function displayCategory(value:string){return categories[value as keyof typeof categories]??value}
function displayOrigin(value:string){return value==='LIVE'?'SP-API 来源（待独立授权验证）':
 '人工录入，未经过 Amazon 核验'}
type FinanceCursor={beforeAt:string;beforeId:string}

export default function FinanceWorkspace({tenantId,onOpenSetup}:{tenantId:string;onOpenSetup:()=>void}){
 const client=useQueryClient()
 const [marketplaceId,setMarketplaceId]=useState('')
 const [cursorStack,setCursorStack]=useState<Array<FinanceCursor|undefined>>([undefined])
 const cursor=cursorStack.at(-1)
 const [eventKey,setEventKey]=useState(''),[category,setCategory]=useState('UNCLASSIFIED')
 const [amount,setAmount]=useState(''),[currency,setCurrency]=useState('USD')
 const [postedAt,setPostedAt]=useState(''),[sourceType,setSourceType]=useState('MANUAL_ENTRY')
 const [orderRef,setOrderRef]=useState('')
 const [selectedEvent,setSelectedEvent]=useState(''),[selectedOrder,setSelectedOrder]=useState('')
 const [selectedCostOrder,setSelectedCostOrder]=useState('')
 const [message,setMessage]=useState(''),[failure,setFailure]=useState('')
 const markets=useQuery({queryKey:['finance','marketplaces',tenantId],
  queryFn:fetchCoreMarketplaces,retry:false})
 const currentId=markets.data?.some(m=>m.id===marketplaceId)?marketplaceId:
  (markets.data?.[0]?.id??'')
 const currentMarketplace=markets.data?.find(m=>m.id===currentId)
 const events=useQuery({queryKey:['finance','events',tenantId,currentId,cursor],
  queryFn:()=>fetchFinanceEvents(currentId,cursor),enabled:!!currentId,retry:false})
 const buckets=useQuery({queryKey:['finance','buckets',tenantId,currentId],
  queryFn:()=>fetchFinanceBuckets(currentId),enabled:!!currentId,retry:false})
 const breakdowns=useQuery({queryKey:['finance','breakdowns',tenantId,currentId,selectedEvent],
  queryFn:()=>fetchFinanceBreakdowns(currentId,selectedEvent),
  enabled:!!currentId&&!!selectedEvent,retry:false})
 useEffect(()=>{setCursorStack([undefined]);setSelectedEvent('');setSelectedOrder('');setSelectedCostOrder('')},[currentId])
 const refresh=()=>{
  void client.invalidateQueries({queryKey:['finance','events',tenantId,currentId]})
  void client.invalidateQueries({queryKey:['finance','buckets',tenantId,currentId]})
 }
 const manual=useMutation({mutationFn:()=>createManualFinanceEvent({
  marketplaceId:currentId,eventKey,category,amount,currency,
  postedAt:new Date(postedAt).toISOString(),externalOrderId:orderRef.trim()||null,sourceType
 }),onSuccess:()=>{
  setMessage('财务事件已存为人工未核验来源；不代表 Amazon 已入账')
  setFailure('');setEventKey('');setAmount('');setOrderRef('');setCursorStack([undefined]);refresh()
 },onError:(e:Error)=>setFailure(e.message)})
 const reviewed=useMutation({mutationFn:(orderId:string|null)=>
  reviewFinanceEvent(selectedEvent,currentId,orderId),onSuccess:r=>{
  setMessage(r.state==='MATCHED'?'已人工关联所选订单；不改变原始金额':'已标记为待分配/未匹配')
  setSelectedOrder('')
  setFailure('');refresh()
 },onError:(e:Error)=>setFailure(e.message)})
 function submit(e:FormEvent){e.preventDefault();if(currentId&&postedAt)manual.mutate()}
 const current:FinanceEvent|undefined=events.data?.find(e=>e.id===selectedEvent)
 const last=events.data?.at(-1)
 const next=()=>{
  // The legacy finance endpoint returns an array, not a hasMore cursor page.
  // Exactly 50 rows means a *possible* next page; never claim one exists.
  if(!events.isFetching&&events.data?.length===50&&last){
   setCursorStack(stack=>[...stack,{beforeAt:last.postedAt,beforeId:last.id}])
   setSelectedEvent('');setSelectedOrder('')
  }
 }
 const previous=()=>{
  setCursorStack(stack=>stack.length>1?stack.slice(0,-1):stack)
  setSelectedEvent('');setSelectedOrder('')
 }
 const isValid=/^-?[0-9]{1,14}(\.[0-9]{1,6})?$/.test(amount)
 return <div className="core-workspace">
  <div className="core-intro finance-intro">
   <div className="finance-kicker">FINANCIAL OPERATIONS / SOURCE-LEDGER</div>
   <strong>先核对来源，再计算贡献</strong>
   <p>订单预计销售、平台财务交易及最终结算是不同事实。
    仅在各 Marketplace 的原始币种内核算；人工录入、未经核对的费用与结算不会被当作真实到账或净利润。</p>
  </div>
  {markets.isPending?<p className="empty-state" role="status">正在读取可访问站点…</p>:
   markets.isError?<section className="panel workspace-empty" role="alert"><h2>站点读取失败</h2><p>{String(markets.error)}</p><button className="refresh-button" onClick={()=>void markets.refetch()}>重新读取</button></section>:
   !currentId?<section className="panel workspace-empty" aria-label="站点配置引导"><h2>尚未配置财务站点</h2><p>先创建本地店铺及站点，再查看财务记录或录入待核对事件。不会自动授权 Amazon。</p><button type="button" className="primary-button" onClick={onOpenSetup}>配置店铺与站点</button></section>:
   <div className="core-controls">
    <FinanceMarketplaceFilter options={markets.data} value={currentId}
     onChange={id=>{
      setMarketplaceId(id);setCursorStack([undefined])
      setSelectedEvent('');setSelectedOrder('')
     }}/>
   </div>}
  {currentId&&<>
  {currentId&&<section className="finance-signal-strip" aria-label="当前站点财务核对状态">
   <div className="finance-signal">
    <span>当前站点原币</span>
    <strong>{markets.data?.find(m=>m.id===currentId)?.currency??'—'}</strong>
   </div>
   <div className="finance-signal">
    <span>已记录来源分类组</span>
    <strong>{buckets.isError?'读取失败':buckets.isPending?'读取中…':(buckets.data?.length??0)+' 组'}</strong>
   </div>
   <div className="finance-signal">
    <span>最终可信净利润</span>
    <strong>尚未认证 · 不自动入账</strong>
   </div>
  </section>}
  {currentId&&<FinanceExceptionQueuePanel key={'exception-queue-'+currentId}
      tenantId={tenantId} marketplaceId={currentId}/>}
  {currentId&&markets.data?.find(m=>m.id===currentId)?.connectionStatus==='CONNECTED'&&
    <FinancesSyncPanel key={'finances-sync-'+currentId} tenantId={tenantId} marketplaceId={currentId}/>}
  <section className="panel full-panel">
   <div className="panel-heading"><div><h2>按来源 / 原币 / 类别统计</h2>
    <p>相同币种和同类事件才聚合。这里的金额不等于销售额、利润或到账金额。</p></div>
    <button className="refresh-button" onClick={refresh}>刷新</button></div>
   {buckets.isError?<p className="setup-error">{String(buckets.error)}</p>:
    !buckets.data?.length?<p className="empty-state">尚无财务事件记录。</p>:
    <div className="table-scroll" role="region" tabIndex={0} aria-label="财务类别金额">
     <table><thead><tr><th scope="col">来源</th><th scope="col">类别</th>
       <th scope="col">原币金额（带符号）</th><th scope="col">事件数</th></tr></thead>
      <tbody>{buckets.data.map((b,i)=><tr key={i}>
       <td>{displayOrigin(b.dataOrigin)}</td><td>{displayCategory(b.category)}</td>
       <td>{b.currency} {b.amount}</td><td>{b.eventCount}</td></tr>)}</tbody></table>
    </div>}
  </section>
  {currentId&&<SkuProfitPanel key={'sku-profit-'+currentId} tenantId={tenantId} marketplaceId={currentId}/>}
  {currentId&&<PeriodProfitReportPanel key={'period-profit-'+currentId} tenantId={tenantId} marketplaceId={currentId}/>}
  {currentId&&<CostProfitReadinessPanel key={'cost-readiness-'+currentId}
   tenantId={tenantId} marketplaceId={currentId}/>}
  {currentMarketplace&&<ManualCostBatchPanelV228
   key={'manual-cost-batch-'+currentId} tenantId={tenantId}
   marketplaceId={currentId} currency={currentMarketplace.currency}/>}
  {currentId&&<ReceiptCostIntegrityPanelV217 key={'receipt-cost-'+currentId}
   tenantId={tenantId} marketplaceId={currentId}/>}
  {currentId&&<RefundCostReadinessPanel key={'refund-cost-readiness-'+currentId}
   tenantId={tenantId} marketplaceId={currentId}/>}
  {currentId&&<SettlementReportsPanel key={'settlement-reports-'+currentId} tenantId={tenantId} marketplaceId={currentId} connected={markets.data?.find(m=>m.id===currentId)?.connectionStatus==='CONNECTED'}/>}
  {currentId&&<SettlementWorkspace key={'settlement-workspace-'+currentId} tenantId={tenantId}
     marketplaceId={currentId}
     currency={markets.data?.find(m=>m.id===currentId)?.currency??'USD'}/>}
  {currentId&&<AdsReportsPanel key={'ads-report-'+currentId} tenantId={tenantId}
     marketplaceId={currentId}
     currency={markets.data?.find(m=>m.id===currentId)?.currency??'USD'}/>}
  {currentId&&<AdSpendPanel key={'ad-spend-'+currentId} tenantId={tenantId}
     marketplaceId={currentId}
     currency={markets.data?.find(m=>m.id===currentId)?.currency??'USD'}/>}
  <section className="panel full-panel">
   <div className="panel-heading"><div><h2>录入人工待核对事件</h2>
    <p>录入的只是 ERP 未核验参考事实；不会伪装为 SP-API 回执、会计凭证或结算款。</p>
   </div></div>
   <form className="team-invite-form business-form" onSubmit={submit}>
    <div className="business-field"><label htmlFor="fin-key">来源参考编号（需稳定唯一）</label>
    <input id="fin-key" required minLength={8} maxLength={200}
      pattern="[A-Za-z0-9][A-Za-z0-9._:/-]{7,199}" value={eventKey}
      onChange={e=>setEventKey(e.target.value)} placeholder="MANUAL-2026-001"/></div>
    <div className="business-field"><label htmlFor="fin-category">分类</label>
    <select id="fin-category" value={category} onChange={e=>setCategory(e.target.value)}>
     {Object.entries(categories).map(([code,label])=><option key={code} value={code}>{label}</option>)}
    </select></div>
    <div className="business-field"><label htmlFor="fin-amount">原币金额（正负号来自原始记录；勿推测费用正负）</label>
    <input id="fin-amount" required inputMode="decimal" value={amount}
      onChange={e=>setAmount(e.target.value)}
      pattern="-?[0-9]{1,14}(\.[0-9]{1,6})?" placeholder="-2.500000"/></div>
    <div className="business-field"><label htmlFor="fin-currency">币种</label>
    <select id="fin-currency" value={currency} onChange={e=>setCurrency(e.target.value)}>
     {['USD','EUR','GBP','JPY','CAD','AUD','CNY','MXN','SGD'].map(x=><option key={x}>{x}</option>)}
    </select></div>
    <div className="business-field"><label htmlFor="fin-date">发生/入账时间（按参考来源）</label>
    <input id="fin-date" type="datetime-local" value={postedAt}
      onChange={e=>setPostedAt(e.target.value)} required/></div>
    <div className="business-field"><label htmlFor="fin-type">来源类型</label>
    <input id="fin-type" value={sourceType} maxLength={120}
      pattern="[A-Za-z0-9][A-Za-z0-9._:/-]{0,119}"
      onChange={e=>setSourceType(e.target.value)} required/></div>
    <div className="business-field"><label htmlFor="fin-order-ref">关联 Amazon 外部订单号（可选，尚未确认匹配）</label>
    <input id="fin-order-ref" value={orderRef} maxLength={160}
      onChange={e=>setOrderRef(e.target.value)}/></div>
    <button className="primary-button" type="submit" disabled={!currentId||!isValid||
     !postedAt||manual.isPending}>保存待核对事件</button>
   </form>
  </section>
  <section className="panel full-panel">
   <div className="panel-heading"><div><h2>财务事件与订单人工关联</h2>
    <p>仅显示此站点事件，不跨币种汇总；人工匹配不会修改财务原始事件。</p></div></div>
   {events.isError?<p className="setup-error">{String(events.error)}</p>:
    events.isPending?<p className="empty-state">加载事件…</p>:
    !events.data?.length?<p className="empty-state">当前页无更多事件。</p>:
    <FinanceEventsTable events={events.data} onReview={id=>{
     setSelectedEvent(id);setSelectedOrder('')
    }}/>} 
   <div className="sandbox-actions v106-finance-pager" role="navigation"
    aria-label="财务事件分页">
    <span className="setup-hint">第 {cursorStack.length} 页 · 当前页 {events.data?.length??0} 条（最多 50 条）</span>
    {cursorStack.length>1&&<button type="button" className="refresh-button"
     onClick={previous}>上一页</button>}
    {cursorStack.length>1&&<button type="button" className="text-button"
     onClick={()=>{
      setCursorStack([undefined]);setSelectedEvent('');setSelectedOrder('')
     }}>返回第一页</button>}
    {events.data?.length===50&&<button type="button" className="refresh-button"
     disabled={events.isFetching} onClick={next}>尝试下一页</button>}
   </div>
   {currentId&&<section className="panel full-panel">
    <div className="panel-heading"><div><h2>订单历史成本覆盖率</h2>
     <p>选择同一 Marketplace 的来源订单，检查每个订单项是否找到业务日对应的内部 SKU 成本；
      成本仅供核对，不直接产生利润。</p></div></div>
    <CoreMarketplacePicker key={currentId+'-cost'} tenantId={tenantId}
     marketplaceId={currentId} kind="ORDER" id="fin-cogs-order"
     label="选择成本核对来源订单" value={selectedCostOrder}
     onChange={setSelectedCostOrder}/>
    {selectedCostOrder&&<OrderCostReadinessPanel key={'order-cost-'+selectedCostOrder}
      tenantId={tenantId} marketplaceId={currentId} orderId={selectedCostOrder}/>}
    {selectedCostOrder&&<OrderContributionPanel key={'order-contribution-'+selectedCostOrder}
      tenantId={tenantId} marketplaceId={currentId} orderId={selectedCostOrder}/>}
   </section>}
   {current&&<div className="core-tools">
    <strong>当前事件：{current.eventKey}</strong>
    <p className="setup-hint">来源状态：{displayOrigin(current.dataOrigin)}。必须人工核对事件和订单是否真实相关。</p>
    <CoreMarketplacePicker key={currentId+'-match-'+selectedEvent}
     tenantId={tenantId} marketplaceId={currentId} kind="ORDER"
     id="fin-match-order" label="人工关联同站点订单" value={selectedOrder}
     onChange={setSelectedOrder}/>
    <p className="setup-hint">当前事件历史匹配订单：
     {current.reviewedOrderId??'尚未确认'}。
     重新确认关联必须从服务端当前检索页明确选择，不能盲用历史记录 UUID。
    </p>
    <h3>官方交易原始拆分（来源层级，不参与金额汇总）</h3>
    {current.dataOrigin!=='LIVE'?<p className="setup-hint">
      人工未核验财务记录没有 Amazon 原始 breakdown。</p>:
     breakdowns.isPending?<p className="empty-state">正在读取原始费用层级…</p>:
     breakdowns.isError?<p className="setup-error" role="alert">
       {String(breakdowns.error)}</p>:
     !breakdowns.data?.length?<p className="empty-state">
       此来源事件尚未取得可用 breakdown；不能据此断言费用为 0。</p>:
     <div className="table-scroll" role="region" tabIndex={0}
        aria-label="原始财务拆分层级"><table><thead><tr>
       {['路径 / 层级','来源类别','原币金额','子项状态'].map(h=>
         <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>
       {breakdowns.data.map(b=><tr key={b.path}>
        <td>{b.path}{b.parent===null?' · 根节点':''}</td>
        <td>{b.sourceType}</td>
        <td>{b.amount===null?'未知':b.currency+' '+b.amount}</td>
        <td>{b.leaf?'末级明细':'包含子项，勿重复汇总'}</td>
       </tr>)}</tbody></table></div>}
    {current.dataOrigin==='LIVE'&&<FinanceClassificationPanel
      key={'classification-'+current.id} tenantId={tenantId} marketplaceId={currentId}
      eventId={current.id} origin={current.dataOrigin}
      rawBreakdowns={breakdowns.data}/>}
    {current.dataOrigin==='LIVE'&&current.reviewStatus==='MATCHED'&&
     <ItemAllocationPanel key={'item-allocation-'+current.id} tenantId={tenantId}
      marketplaceId={currentId} eventId={current.id}/>}
    {current.dataOrigin==='LIVE'&&current.reviewStatus==='MATCHED'&&
     <RefundReviewPanel key={'refund-review-'+current.id} tenantId={tenantId}
      marketplaceId={currentId} eventId={current.id}/>}
    <div className="sandbox-actions">
     <button className="primary-button" type="button" disabled={!selectedOrder||
      reviewed.isPending} onClick={()=>reviewed.mutate(selectedOrder)}>确认关联</button>
     <button className="text-button" type="button" disabled={reviewed.isPending}
      onClick={()=>reviewed.mutate(null)}>标记未匹配</button>
    </div>
   </div>}
  </section>
  {message&&<p className="panel-caption" role="status">{message}</p>}
  {failure&&<p className="setup-error" role="alert">{failure}</p>}
  </>}
 </div>
}
