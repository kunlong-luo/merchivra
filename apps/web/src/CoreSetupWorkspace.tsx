import {useEffect,useState} from 'react'
import {useQuery} from '@tanstack/react-query'
import SellerSetup from './SellerSetup'
import SandboxReplay from './SandboxReplay'
import OrdersSyncPanel from './OrdersSyncPanel'
import {coreStatusLabel} from './lib/core-view'
import {fetchCoreMarketplaces} from './lib/core'

// Owner configuration workspace, not a second copy of the catalog.
export default function CoreSetupWorkspace({tenantId}:{tenantId:string}){
 const [marketplaceId,setMarketplaceId]=useState('')
 const marketplaces=useQuery({queryKey:['core','marketplaces',tenantId],queryFn:fetchCoreMarketplaces,staleTime:30000,retry:1})
 useEffect(()=>{if(!marketplaces.data?.some(m=>m.id===marketplaceId))setMarketplaceId(marketplaces.data?.[0]?.id??'')},[marketplaces.data,marketplaceId])
 const active=marketplaces.data?.find(m=>m.id===marketplaceId)
 return <div className="core-workspace" data-business-module="setup">
  <div className="core-intro"><strong>店铺与站点配置</strong><p>管理当前租户的本地基础资料、配置审计及隔离测试工具。不自动开启 Amazon 授权。</p></div>
  {marketplaces.isPending?<div className="state-panel" role="status">正在加载可访问的 Marketplace…</div>:
   marketplaces.isError?<div className="state-panel error-panel" role="alert"><h2>Marketplace 读取失败</h2><p>{marketplaces.error instanceof Error?marketplaces.error.message:'请检查登录会话'}</p><button className="refresh-button" onClick={()=>void marketplaces.refetch()}>重试</button></div>:
   <>
    <section className="panel" aria-label="本地站点目录"><div className="panel-heading"><div><h2>已配置站点</h2><p>当前会话有权读取的站点；连接状态不代表真实来源已核验。</p></div><button type="button" className="refresh-button" onClick={()=>void marketplaces.refetch()}>刷新</button></div>
     {!marketplaces.data?.length?<div className="workspace-empty"><h3>尚未配置 Marketplace</h3><p>在下方创建本地店铺并添加站点。</p></div>:
      <div className="table-scroll business-directory" role="region" tabIndex={0} aria-label="站点配置目录"><table><thead><tr>{['Marketplace','区域','币种','时区','连接状态'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{marketplaces.data.map(m=><tr key={m.id}><td className="strong-cell">{m.marketplaceId}</td><td>{m.region}</td><td>{m.currency}</td><td>{m.timezone}</td><td>{coreStatusLabel(m.connectionStatus)}</td></tr>)}</tbody></table></div>}
    </section>
    <div className="core-onboarding"><SellerSetup tenantId={tenantId}/></div>
    {marketplaces.data?.length? <details className="core-tools" data-setup-tools=""><summary><strong>本地测试工具</strong><span>隔离 Mock 回放 · 不代表 Amazon 业务数据</span></summary>
      <div className="core-tools-content"><div className="core-controls"><label className="shop-filter"><span>测试站点</span><select aria-label="切换受保护 Marketplace" value={marketplaceId} onChange={e=>setMarketplaceId(e.target.value)}>{marketplaces.data.map(m=><option key={m.id} value={m.id}>{m.marketplaceId} · {m.region} · {m.currency}</option>)}</select></label></div>
       {active?.connectionStatus==='UNCONFIGURED'&&<OrdersSyncPanel key={'mock-'+active.id} tenantId={tenantId} marketplaceId={active.id} isLive={false}/>}
       {active&&<SandboxReplay key={active.id} tenantId={tenantId} marketplaceId={active.id} marketplaceCode={active.marketplaceId} connectionStatus={active.connectionStatus}/>}
      </div></details>:null}
   </>}
 </div>
}
