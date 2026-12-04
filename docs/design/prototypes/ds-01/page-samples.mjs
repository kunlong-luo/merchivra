// Local prototype fixtures. Each example uses fictional records and original-currency text.
// Columns use Chinese|English. A value can use the same bilingual format when needed.
const sample = (title, columns, rows, related, draft = null) => ({ title, columns, rows, related, draft })

export const samples = {
 'DASH-T': sample('My tasks', ['事项|Task','来源模块|Source','优先级|Priority','截止时间 PST|Due PST'], [
  ['TASK-004','采购订单|Purchase orders','高|High','12-05 17:00','review'],
  ['TASK-007','退款退货|Returns','中|Medium','12-06 12:00','pending']
 ], ['PO-O','ORD-R','OPS-E']),
 SHOP: sample('Store directory', ['店铺|Store','Seller ID','区域|Region','站点数|Marketplaces'], [
  ['Ridge Commerce','DEMO••418','NA','1','active'],
  ['Cedar Supply','DEMO••725','NA','1','draft']
 ], ['SHOP-M','SHOP-C'], ['新增店铺样例|New store sample','店铺名称|Store name','区域|Region']),
 'SHOP-M': sample('Marketplaces', ['站点|Marketplace','店铺|Store','原币|Currency','时区|Time zone'], [
  ['Amazon US','Ridge Commerce','USD','America/Los_Angeles','active'],
  ['Amazon CA','Cedar Supply','CAD','America/Toronto','pending']
 ], ['SHOP','SHOP-C']),
 'SHOP-C': sample('Seller authorization', ['连接|Connection','店铺|Store','能力|Capability','最后验证|Last verification'], [
  ['SELLER-DEMO-US','Ridge Commerce','订单读取|Order read','待核|Pending','blocked'],
  ['SELLER-DEMO-CA','Cedar Supply','库存读取|Inventory read','—','draft']
 ], ['SHOP-M','DATA-T']),
 'SHOP-A': sample('Ads authorization', ['广告 Profile|Ads profile','店铺|Store','站点|Marketplace','授权来源|Authorization source'], [
  ['ADS-PROFILE-19','Ridge Commerce','Amazon US','合成配置|Synthetic configuration','blocked'],
  ['ADS-PROFILE-27','Cedar Supply','Amazon CA','未连接|Disconnected','draft']
 ], ['SHOP','ADS-R']),
 'CAT-P': sample('Product catalog', ['内部 SKU|Internal SKU','品名|Product','规格|Variant','基本单位|Base unit'], [
  ['PK-CUBE-04','旅行收纳袋|Packing cubes','4 件套|4-pack','套|Set','active'],
  ['DESK-MAT-GR','灰色桌垫|Gray desk mat','600 × 300 mm','件|Unit','active'],
  ['CABLE-TIE-12','理线带|Cable ties','12 件装|12-pack','包|Pack','draft']
 ], ['CAT-L','CAT-M','COST-H'], ['新增商品草稿|New product draft','内部 SKU|Internal SKU','商品名称|Product name']),
 'CAT-L': sample('Marketplace listings', ['Seller SKU','ASIN 样例|Sample ASIN','内部 SKU|Internal SKU','观察来源|Observation'], [
  ['US-PACK-04','ASIN-DEMO-04','PK-CUBE-04','12-03 18:00 PST','observed'],
  ['US-DESK-GR','ASIN-DEMO-19','DESK-MAT-GR','12-03 18:00 PST','observed'],
  ['US-CABLE-12','ASIN-DEMO-22','未知|Unknown','12-02 18:00 PST','pending']
 ], ['CAT-M','CAT-P','DATA-T']),
 'CAT-M': sample('Listing mappings', ['映射记录|Mapping','Seller SKU','内部 SKU 候选|Candidate internal SKU','版本|Version'], [
  ['MAP-024','US-PACK-04','PK-CUBE-04','v3','active'],
  ['MAP-029','US-CABLE-12','CABLE-TIE-12','v1','review']
 ], ['CAT-P','CAT-L','COST-H'], ['提出关联草稿|Propose a mapping','Seller SKU','内部 SKU|Internal SKU']),
 'CAT-C': sample('Categories and units', ['分类或单位|Category or unit','父级或基准|Parent or basis','换算或引用|Conversion or reference','版本|Version'], [
  ['CAT-TRAVEL','旅行用品|Travel accessories','3 个 SKU|3 SKUs','v2','active'],
  ['UNIT-PACK12','件|Unit','1 包 = 12 件|1 pack = 12 units','v1','review']
 ], ['CAT-P','CAT-I'], ['新增分类草稿|New category draft','分类名称|Category name','父级名称|Parent name']),
 'CAT-I': sample('Product imports', ['导入批次|Import batch','模板版本|Template','有效行 / 错行|Valid / invalid','来源|Source'], [
  ['CAT-IMPORT-41','catalog-v2','19 / 1','合成商品表|Synthetic product table','blocked'],
  ['CAT-IMPORT-38','catalog-v1','8 / 0','合成商品表|Synthetic product table','review']
 ], ['CAT-P','DATA-I'], ['预览导入批次草稿|Draft an import preview','批次名称|Batch name','模板版本|Template version']),
 'ORD-R': sample('Customer returns', ['退款事件|Refund event','原订单|Order','数量|Quantity','退款原币|Original refund','成本回转|COGS reversal'], [
  ['RET-1048','DEMO-1048','1','USD 12.00','未知|Unknown','review'],
  ['RET-1079','未知|Unknown','未知|Unknown','USD 24.00','未知|Unknown','pending']
 ], ['ORD','INV-S','COST-G','PROF'], ['提出原行关联|Propose an order-line link','退款事件编号|Refund event ID','订单行引用|Order line reference']),
 'PO-S': sample('Supplier directory', ['供应商|Supplier','编码|Code','采购原币|Purchase currency','账期|Terms'], [
  ['青川包装|Qingchuan Packaging','SUP-QC','CNY','NET 30','active'],
  ['远岸织造|Farshore Textiles','SUP-YA','USD','NET 15','active']
 ], ['PO-P','PO-O','PO-PAY'], ['新增供应商样例|New supplier sample','供应商名称|Supplier name','采购原币|Original currency']),
 'PO-P': sample('Purchase plans', ['采购计划|Plan','SKU','建议量|Suggested quantity','供应商|Supplier','预计到货|Expected'], [
  ['PLAN-821','PK-CUBE-04','240','青川包装|Qingchuan Packaging','12-18','review'],
  ['PLAN-822','DESK-MAT-GR','120','远岸织造|Farshore Textiles','12-12','draft']
 ], ['OPS-R','PO-S','PO-O'], ['提出采购计划草稿|Draft a purchase plan','内部 SKU|Internal SKU','建议数量|Suggested quantity']),
 'PO-R': sample('Receiving and QC', ['收货批次|Receipt lot','采购单|Purchase order','仓库|Warehouse','实收 / 合格|Received / accepted','库存处理|Stock disposition'], [
  ['LOT-321','PO-DEMO-003','美国西部 3PL|US West 3PL','48 / 未知|48 / Unknown','隔离|Quarantine','review'],
  ['LOT-318','PO-DEMO-001','FBA 海运备货区|FBA staging','160 / 160','放行样例|Sample released','observed']
 ], ['PO-O','INV-B','PO-T'], ['登记收货候选草稿|Draft a receipt candidate','采购单编号|Purchase order ID','拟登记数量|Proposed quantity']),
 'PO-T': sample('Supplier returns', ['退货争议|Return case','采购 / 批次|Purchase / lot','申请数量|Requested quantity','原币退款|Original refund'], [
  ['SUP-RET-012','PO-DEMO-003 / LOT-321','2','未知|Unknown','review'],
  ['SUP-RET-016','PO-DEMO-001 / LOT-318','1','CNY 46.25','pending']
 ], ['PO-R','PO-O','FIN-P']),
 'PO-PAY': sample('Purchase payments', ['采购付款|Purchase payment','采购单|Purchase order','发票参考|Invoice reference','原币应付|Original payable','已核实付|Verified paid'], [
  ['PP-303','PO-DEMO-003','INV-DEMO-303','USD 960.00','未知|Unknown','pending'],
  ['PP-301','PO-DEMO-001','INV-DEMO-301','CNY 7,400.00','未知|Unknown','review']
 ], ['PO-O','FIN-P','FIN-B']),
 'INV-F': sample('FBA inventory', ['Seller SKU','FNSKU','可售 / 预留|Available / reserved','在途|Inbound','观测时间 PST|Observed PST'], [
  ['US-PACK-04','FN-DEMO-04','146 / 9','80','12-03 18:00','observed'],
  ['US-DESK-GR','FN-DEMO-19','0 / 7','未知|Unknown','12-02 18:00','stale']
 ], ['CAT-L','LOG-F','INV-L']),
 'INV-W': sample('Warehouse directory', ['仓库编码|Warehouse code','仓库名称|Warehouse','类型|Type','样例货位|Sample location'], [
  ['WH-USW','美国西部 3PL|US West 3PL','海外仓|3PL','A-02','active'],
  ['WH-FBA-STAGE','FBA 海运备货区|FBA staging','备货区|Staging','F-01','active']
 ], ['INV-B','INV-L'], ['新增仓库样例|New warehouse sample','仓库编码|Warehouse code','仓库名称|Warehouse name']),
 'INV-B': sample('Stock lots and locations', ['批次|Lot','SKU','货位|Location','批次余额|Lot balance','来源|Source'], [
  ['LOT-321','DESK-MAT-GR','WH-USW / A-02','48','PO-DEMO-003','review'],
  ['LOT-318','DESK-MAT-GR','WH-FBA-STAGE / F-01','160','PO-DEMO-001','observed']
 ], ['PO-R','INV-W','INV-S']),
 'INV-L': sample('Stock balances', ['SKU','库存归属|Stock owner','现存 / 可用|On hand / available','预留 / 隔离|Reserved / held','来源|Source'], [
  ['DESK-MAT-GR','WH-USW','48 / 未知|48 / Unknown','0 / 48','LOT-321','review'],
  ['PK-CUBE-04','Amazon US FBA','未知 / 146|Unknown / 146','9 / 未知|9 / Unknown','FBA snapshot','observed']
 ], ['INV-F','INV-3','INV-M']),
 'INV-M': sample('Stock movements', ['库存流水|Movement','类型|Type','货位或仓|Location','批次|Lot','数量|Quantity'], [
  ['MOV-452','实收登记|Receipt','WH-USW / A-02','LOT-321','+48','observed'],
  ['MOV-453','盘点候选|Count candidate','WH-FBA-STAGE / F-01','LOT-318','未知|Unknown','draft']
 ], ['INV-B','INV-L'], ['拟登记库存动作|Draft a stock action','SKU 或批次|SKU or lot','动作与数量|Action and quantity']),
 'INV-A': sample('Stock alerts', ['SKU','仓库或平台|Warehouse or platform','阈值|Threshold','观察可用量|Observed availability','可售天数|Days of cover'], [
  ['US-DESK-GR','Amazon US FBA','20','0','未知|Unknown','stale'],
  ['PK-CUBE-04','WH-FBA-STAGE','100','86','9','pending']
 ], ['OPS-R','INV-L','OPS-E']),
 'INV-S': sample('Lot allocations', ['订单行|Order line','SKU','候选出库批次|Candidate lot','出库数量|Issued quantity','成本证据|Cost evidence'], [
  ['DEMO-1048-L1','PK-CUBE-04','未知|Unknown','未知|Unknown','原销售批次缺失|Sale lot missing','blocked'],
  ['DEMO-1044-L1','DESK-MAT-GR','LOT-318','1','待独立核证|Independent review pending','review']
 ], ['ORD','INV-B','COST-G']),
 'INV-3': sample('Overseas inventory', ['外部仓 SKU|3PL SKU','内部 SKU|Internal SKU','仓库|Warehouse','外部观察|External observation','费用核对|Fee verification'], [
  ['3PL-DESK-GR','DESK-MAT-GR','WH-USW','48 件待质检|48 pending QC','未知|Unknown','review'],
  ['3PL-CABLE-12','未知|Unknown','WH-USW','未映射|Unmapped','未知|Unknown','pending']
 ], ['INV-W','INV-L','LOG-B']),
 'LOG-F': sample('FBA inbound shipments', ['货件号|Shipment','站点|Marketplace','SKU','计划 / 发运 / 实收|Planned / shipped / received','目标仓|Destination'], [
  ['FBA-DEMO-381','Amazon US','PK-CUBE-04','240 / 80 / 未知|240 / 80 / Unknown','ONT-DEMO','review'],
  ['FBA-DEMO-382','Amazon US','CABLE-TIE-12','100 / 0 / 未知|100 / 0 / Unknown','LAX-DEMO','draft']
 ], ['PO-O','INV-F','LOG-H'], ['创建货件草稿|Draft a shipment','货件名称|Shipment name','目标仓|Destination']),
 'LOG-H': sample('Ocean freight', ['船次或提单|Voyage or bill','货件|Shipment','起讫|Route','原币费用|Original charge','分摊证据|Allocation evidence'], [
  ['BOL-DEMO-88','FBA-DEMO-381','Yantian – Los Angeles','USD 520.00','未核|Unverified','review'],
  ['BOL-DEMO-96','FBA-DEMO-382','Ningbo – Long Beach','未知|Unknown','无原件|Document missing','blocked']
 ], ['LOG-F','LOG-C','COST-E']),
 'LOG-B': sample('FBM last mile', ['配送记录|Delivery','订单|Order','仓库|Warehouse','跟踪样例|Tracking sample','费用|Fee'], [
  ['FBM-DEMO-1047','DEMO-1047','WH-USW','未实发|Dispatch unverified','未知|Unknown','pending'],
  ['FBM-DEMO-1044','DEMO-1044','WH-USW','TRK-DEMO-44','USD 6.80','review']
 ], ['ORD','INV-3','COST-E']),
 'LOG-C': sample('Carrier directory', ['承运商|Carrier','模式|Mode','覆盖区域|Coverage','追踪来源|Tracking source'], [
  ['Harbor Sample Logistics','海运|Ocean','CN → US','证据样例|Sample evidence','active'],
  ['West Sample Parcel','尾程|Last mile','US West','未连接|Disconnected','draft']
 ], ['LOG-H','LOG-B'], ['新增承运商草稿|New carrier draft','承运商名称|Carrier name','运输方式|Transport mode']),
 'ADS-R': sample('Ads reports', ['报表号|Report','Profile','归因窗口|Attribution window','观察花费|Observed spend','收费核证|Charge verified'], [
  ['AD-RPT-119','ADS-PROFILE-19','7 日|7 days','USD 189.40','未知|Unknown','review'],
  ['AD-RPT-123','ADS-PROFILE-19','14 日|14 days','USD 204.50','未知|Unknown','review']
 ], ['SHOP-A','ADS-A','COST-E']),
 'ADS-A': sample('Advertising analytics', ['观察窗口|Window','曝光|Impressions','点击|Clicks','归因销售|Attributed sales','观察花费|Observed spend','ACOS'], [
  ['11-27 – 12-03 / 7d','12,408','320','USD 1,047.00','USD 189.40','18.09%','observed'],
  ['12-04 / incomplete','未知|Unknown','未知|Unknown','未知|Unknown','USD 16.20','未知|Unknown','stale']
 ], ['ADS-R','PROF','COST-E']),
 'COST-H': sample('Product cost history', ['成本版本|Cost version','SKU','生效时间|Effective','候选原币单价|Candidate unit cost','来源批次|Source lot'], [
  ['COST-PACK-V3','PK-CUBE-04','2026-12-01','CNY 62.00','采购候选|Purchase candidate','review'],
  ['COST-MAT-V2','DESK-MAT-GR','2026-11-24','USD 8.00','LOT-321','pending']
 ], ['CAT-P','PO-O','COST-G'], ['新增成本候选草稿|Draft a cost candidate','SKU','原币单价与币种|Unit cost and currency']),
 'COST-E': sample('Expense sources', ['费用来源|Expense source','类型|Type','原币观察金额|Observed original amount','发生日期|Event date','核证|Verification'], [
  ['SRC-FRT-88','海运|Ocean freight','USD 520.00','2026-12-01','原件待核|Document pending','review'],
  ['SRC-ADS-119','广告报告|Ads report','USD 189.40','2026-12-03','账单未知|Billing unknown','blocked']
 ], ['LOG-H','ADS-R','COST-A'], ['暂存费用来源草稿|Draft an expense source','来源参考|Source reference','原币金额与币种|Amount and currency']),
 'COST-A': sample('Cost allocations', ['候选分摊|Allocation','费用来源|Source','拟分摊原币|Proposed amount','对象|Target','规则签署|Policy approval'], [
  ['ALLOC-081','SRC-FRT-88','USD 160.00','FBA-DEMO-381','未签|Unsigned','blocked'],
  ['ALLOC-083','SRC-ADS-119','未知|Unknown','ADS-PROFILE-19','未签|Unsigned','draft']
 ], ['COST-E','COST-G','PROF']),
 'COST-G': sample('Sales COGS', ['订单行|Order line','SKU','原销售批次|Original lot','实际 COGS|Actual COGS','退货回转|Return reversal'], [
  ['DEMO-1048-L1','PK-CUBE-04','未知|Unknown','未知|Unknown','未知|Unknown','blocked'],
  ['DEMO-1044-L1','DESK-MAT-GR','LOT-318','未知|Unknown','无退款观察|No refund observed','review']
 ], ['INV-S','ORD-R','PROF-D']),
 'COST-C': sample('Cost corrections', ['更正申请|Correction','原记录|Original record','原因|Reason','候选差额原币|Candidate delta','基线版本|Base version'], [
  ['CORR-036','COST-PACK-V3','补充采购凭证|Missing purchase document','未知|Unknown','v3','draft'],
  ['CORR-038','SRC-FRT-88','重复费用待核|Possible duplicate','USD 12.00','v1','review']
 ], ['COST-H','COST-E','SYS-A'], ['申请更正草稿|Draft a correction','原记录编号|Original record ID','更正原因|Correction reason']),
 'FIN-T': sample('Financial transactions', ['交易观察|Event','类型|Type','关联订单|Order','原币金额|Original amount','入账观察日|Observed posted date'], [
  ['EVENT-441','商品退款|Product refund','DEMO-1048','USD −12.00','2026-12-03','review'],
  ['EVENT-442','平台费用|Platform fee','DEMO-1046','USD −2.45','2026-12-03','observed']
 ], ['ORD','ORD-R','FIN-R']),
 'FIN-R': sample('Settlement reconciliation', ['结算报告|Settlement report','期间|Period','原币报告总额|Reported total','核证差异|Verified difference','归属|Attribution'], [
  ['STMT-DEMO-71','11-27 – 12-03','USD 7,432.10','未知|Unknown','待核|Pending','review'],
  ['STMT-DEMO-68','11-20 – 11-26','USD 6,981.18','未知|Unknown','证据缺失|Evidence missing','blocked']
 ], ['FIN-T','FIN-B','FIN-C']),
 'FIN-P': sample('Receivables and payables', ['往来单据|Open item','关联方|Counterparty','金额方向|Direction','原币应收应付|Original amount due','已核|Verified'], [
  ['AP-DEMO-303','远岸织造|Farshore Textiles','应付|Payable','USD 960.00','未知|Unknown','pending'],
  ['AR-DEMO-071','Amazon US','应收|Receivable','USD 7,432.10','未知|Unknown','review']
 ], ['PO-PAY','FIN-R','FIN-B']),
 'FIN-B': sample('Payout matching', ['回款参考|Payout reference','关联结算|Settlement','报告原币|Reported amount','银行入账|Bank receipt','差异|Difference'], [
  ['PPG-DEMO-071','STMT-DEMO-71','USD 7,432.10','未知|Unknown','未知|Unknown','review'],
  ['PPG-DEMO-068','STMT-DEMO-68','USD 6,981.18','未知|Unknown','未知|Unknown','blocked']
 ], ['FIN-R','FIN-X','FIN-P']),
 'FIN-X': sample('FX rates', ['币对|Currency pair','日期|Date','候选汇率|Candidate rate','来源|Source','政策|Policy'], [
  ['USD → CNY','2026-12-03','7.1200','合成参考|Synthetic reference','未签|Unsigned','blocked'],
  ['CNY → USD','2026-12-03','未知|Unknown','无批准来源|No approved source','未签|Unsigned','draft']
 ], ['FIN-B','PROF-P']),
 'FIN-C': sample('Period close', ['关账范围|Close candidate','期间|Period','原币|Currency','未决证据|Open evidence','冻结版本|Frozen version'], [
  ['PERIOD-US-NOV','2026-11','USD','结算与成本|Settlement and cost','未知|Unknown','blocked'],
  ['PERIOD-US-DEC','2026-12','USD','期间未结束|Period still open','—','draft']
 ], ['FIN-R','FIN-B','PROF-P']),
 'PROF-D': sample('Profit details', ['订单行|Order line','SKU','净销售原币|Original net sales','已知贡献|Known contribution','实际净利润|Realized net profit'], [
  ['DEMO-1048-L1','PK-CUBE-04','USD 27.90','未知|Unknown','未知|Unknown','blocked'],
  ['DEMO-1046-L1','CABLE-TIE-12','USD 16.50','USD 6.18','未知|Unknown','review']
 ], ['ORD','COST-G','PROF-E']),
 'PROF-P': sample('Period performance', ['期间口径|Period view','净销售原币|Original net sales','已知贡献|Known contribution','核证到账|Verified cash received','实际净利润|Realized net profit'], [
  ['11-27 – 12-03 / USD','USD 18,480.00','USD 5,720.00','未知|Unknown','未知|Unknown','review'],
  ['12-04 / incomplete','未知|Unknown','未知|Unknown','未知|Unknown','未知|Unknown','stale']
 ], ['PROF-D','FIN-B','FIN-C']),
 'PROF-I': sample('Inventory reports', ['库存报告行|Report line','仓库或平台|Warehouse or platform','批次或 SKU|Lot or SKU','采购参考原币|Original purchase reference','核准计价|Approved valuation'], [
  ['INV-RPT-318','WH-FBA-STAGE','LOT-318','CNY 7,400.00','未知|Unknown','review'],
  ['INV-RPT-381','Amazon US FBA','PK-CUBE-04','未知|Unknown','未知|Unknown','blocked']
 ], ['INV-L','PO-O','COST-H']),
 'PROF-E': sample('Report exports', ['导出任务|Export job','范围|Scope','冻结版本|Snapshot version','到期|Expires','下载状态|Download state'], [
  ['EXPORT-DEMO-08','Amazon US / USD','v1','12-07 18:00 PST','合成元数据|Synthetic metadata','observed'],
  ['EXPORT-DEMO-09','Amazon US / USD','未冻结|Not frozen','—','不可用|Unavailable','blocked']
 ], ['PROF-D','PROF-P'], ['创建导出候选草稿|Draft an export request','范围说明|Scope description','输出格式|Output format']),
 'OPS-R': sample('Replenishment', ['SKU','覆盖|Coverage','现存 / 在途|On hand / inbound','建议量|Suggested quantity','前置期|Lead time'], [
  ['PK-CUBE-04','14 日|14 days','146 / 80','240','32 日|32 days','review'],
  ['DESK-MAT-GR','不足|Incomplete','未知 / 0|Unknown / 0','未知|Unknown','未知|Unknown','blocked']
 ], ['INV-A','PO-P','OPS-C']),
 'OPS-E': sample('Exception handling', ['异常编号|Exception','来源|Source','严重性|Severity','负责人|Assignee','待处理原因|Reason'], [
  ['INC-081','退款成本|Refund COGS','高|High','DEMO-CHECKER','原批次缺失|Original lot missing','pending'],
  ['INC-085','平台库存|FBA stock','中|Medium','未分配|Unassigned','来源过期|Stale observation','stale']
 ], ['ORD-R','INV-A','OPS-A'], ['记录处理草稿|Draft a resolution','异常编号|Exception ID','处理说明|Resolution note']),
 'OPS-C': sample('Operations rules', ['规则|Rule','范围|Scope','阈值样例|Threshold sample','版本|Version','最后运行|Last run'], [
  ['RULE-REPL-02','Amazon US / PK-CUBE-04','20 件|20 units','v3','12-03 18:00 PST','active'],
  ['RULE-STALE-07','Amazon US / Inventory','24 h','v1','未运行|Not run','draft']
 ], ['OPS-R','OPS-E'], ['编辑规则草稿|Draft a rule change','规则编号|Rule ID','阈值与单位|Threshold and unit']),
 'OPS-A': sample('Approval center', ['审批任务|Review','原域申请|Source request','提交人|Maker','版本|Version','独立复核|Independent review'], [
  ['REVIEW-004','PO-DEMO-004','DEMO-MAKER','v1','待处理|Pending','review'],
  ['REVIEW-081','ALLOC-081','DEMO-MAKER','v2','政策未签|Policy unsigned','blocked']
 ], ['PO-O','COST-A','SYS-A']),
 'OPS-N': sample('Notifications', ['通知|Notification','关联资源|Resource','时间 PST|Time PST','类别|Category'], [
  ['NOTICE-DEMO-12','INC-081','12-03 18:05','退款证据|Refund evidence','pending'],
  ['NOTICE-DEMO-08','REVIEW-004','12-03 16:50','审批提醒|Review reminder','observed']
 ], ['OPS-E','OPS-A']),
 'DATA-S': sample('Sync schedules', ['同步计划|Schedule','店铺 / 站点|Store / marketplace','数据流|Stream','规划频率|Planned interval','下次运行|Next run'], [
  ['SYNC-ORD-US','Ridge Commerce / US','Orders','30 min','真实出站关闭|Live outbound off','blocked'],
  ['SYNC-INV-US','Ridge Commerce / US','Inventory','30 min','未启用|Disabled','draft']
 ], ['DATA-T','DATA-B','SHOP-C']),
 'DATA-T': sample('Sync tasks', ['任务|Task','数据流|Stream','范围|Scope','安全水位|Safe watermark','尝试|Attempt'], [
  ['RUN-DEMO-032','Orders','Amazon US','12-03 17:30 PST','1','observed'],
  ['RUN-DEMO-033','Finances','Amazon US','未推进|Not advanced','2','blocked']
 ], ['DATA-S','DATA-L','DATA-B']),
 'DATA-B': sample('Historical backfill', ['回补窗口|Backfill window','站点|Marketplace','候选时间区间|Proposed range','历史下限|Earliest eligible','缺口|Coverage gap'], [
  ['BACKFILL-DEMO-01','Amazon US','11-01 – 11-26','待授权核对|Authorization pending','24 天|24 days','draft'],
  ['BACKFILL-DEMO-02','Amazon US','10-01 – 10-31','未知|Unknown','未评估|Unassessed','blocked']
 ], ['DATA-T','ORD','SHOP-C'], ['规划回补草稿|Draft a backfill window','候选开始日期|Proposed start date','候选结束日期|Proposed end date']),
 'DATA-I': sample('Data imports', ['批次|Batch','数据域|Domain','通过 / 错误|Valid / rejected','隔离或校验|Staging or validation','内容摘要|Content digest'], [
  ['IMPORT-DEMO-883','结算报告|Settlement report','56 / 2','隔离预览|Staging preview','SHA 样例|Sample SHA','review'],
  ['IMPORT-DEMO-884','商品|Catalog','19 / 1','校验拦截|Validation blocked','SHA 样例|Sample SHA','blocked']
 ], ['CAT-I','FIN-R','SYS-E'], ['填写导入预检草稿|Draft an import preflight','数据域|Domain','合成批次参考|Synthetic batch reference']),
 'DATA-L': sample('API logs', ['请求编号|Request ID','数据流|Stream','耗时|Duration','HTTP','脱敏结果|Redacted result'], [
  ['REQ-DEMO-442','Orders','481 ms','200','合成成功|Synthetic success','observed'],
  ['REQ-DEMO-447','Finances','1,318 ms','429','等待退避|Awaiting backoff','pending']
 ], ['DATA-T','SYS-A','PROF-E']),
 DEMO: sample('Synthetic data scenarios', ['演示场景|Scenario','范围|Scope','样例数量|Sample records','数据类型|Data kind'], [
  ['DEMO-BASE-US','Amazon US','128','完全虚构|Synthetic only','active'],
  ['DEMO-PARTIAL-US','Amazon US','76 条纳入贡献|76 qualifying','完全虚构|Synthetic only','review']
 ], ['DASH','ORD','PROF']),
 'SYS-M': sample('Members', ['成员|Member','角色|Role','授权范围|Scope','邀请期限|Invitation expiration'], [
  ['demo-owner','Owner','Ridge Commerce / US','—','active'],
  ['demo-checker','Reviewer','采购审批样例|Sample purchase review','12-07 18:00 PST','review']
 ], ['SYS-R','SYS-S','SYS-A'], ['邀请候选草稿|Draft an invitation','样例账号名|Sample account name','角色名称|Role name']),
 'SYS-R': sample('Roles', ['角色|Role','类型|Type','候选动作数|Candidate actions','成员|Members','版本|Version'], [
  ['Owner','内置|Built-in','按范围核对|Scope-specific','1','v2','active'],
  ['Purchase reviewer','自定义候选|Custom candidate','3','1','v1','draft']
 ], ['SYS-M','SYS-S'], ['新增角色草稿|Draft a new role','角色名称|Role name','职责说明|Responsibilities']),
 'SYS-S': sample('Authorization scopes', ['授权绑定|Grant','主体|Member','资源范围|Resource scope','字段授权|Field scope','版本|Version'], [
  ['GRANT-DEMO-02','demo-checker','Ridge Commerce / US','采购参考额|Purchase reference amount','v2','review'],
  ['GRANT-DEMO-07','demo-operator','WH-USW','最小库存投影|Minimum stock view','v1','active']
 ], ['SYS-M','SYS-R','SYS-A']),
 'SYS-P': sample('Personal security', ['本人状态|Personal security','观察范围|Scope','样例结果|Sample result','最近观察 PST|Last observation PST'], [
  ['SESSION-DEMO-11','仅本人|Self only','样例会话|Sample session','12-04 09:00','observed'],
  ['PASSWORD-POLICY','仅本人|Self only','变更需验证旧密码|Current password required','—','blocked']
 ], ['SYS-A']),
 'SYS-C': sample('Configuration dictionary', ['参数|Parameter','业务域|Domain','样例值|Sample value','版本|Version'], [
  ['display.locale','界面|Interface','zh-CN','v1','active'],
  ['reading.page-size','列表|Lists','20','v2','draft']
 ], ['SYS-A','DATA-S'], ['变更参数草稿|Draft a setting change','参数名称|Parameter name','候选值|Candidate value']),
 'SYS-A': sample('Audit trail', ['审计编号|Audit event','操作人|Actor','资源|Resource','动作|Action','时间 UTC|Time UTC'], [
  ['AUDIT-DEM-097','demo-maker','PO-DEMO-004','提交|Submit','12-04 01:10','observed'],
  ['AUDIT-DEM-098','demo-checker','GRANT-DEMO-02','查看|View','12-04 01:12','observed']
 ], ['SYS-S','SYS-E','OPS-A']),
 'SYS-E': sample('Evidence records', ['证据记录|Evidence','用途|Purpose','来源|Source','指纹状态|Digest status','隔离|Quarantine'], [
  ['EVID-DEMO-301','退款原批次|Refund sale lot','内部样例|Internal sample','尚未取得|Unavailable','隔离待核|Pending review','blocked'],
  ['EVID-DEMO-318','采购实收|Purchase receipt','合成收货记录|Synthetic receipt','样例指纹|Sample digest','待复核|Awaiting review','review']
 ], ['SYS-A','COST-G','PO-R']),
 'INST-T': sample('Tenant directory', ['租户标识|Tenant ID','最小名称|Minimum name','创建日期|Created','生命周期|Lifecycle'], [
  ['TENANT-DEMO-A','Sample tenant A','2026-11-20','活动候选|Sample active','active'],
  ['TENANT-DEMO-B','Sample tenant B','2026-12-01','暂停候选|Sample paused','blocked']
 ], ['INST-H','INST-B']),
 'INST-B': sample('Backups and restore', ['备份标识|Backup','生成时间 UTC|Created UTC','最小范围|Minimum scope','恢复验证|Restore validation'], [
  ['BK-DEMO-20261203','12-03 22:00','本地合成快照|Local synthetic snapshot','待演练|Rehearsal pending','review'],
  ['BK-DEMO-20261202','12-02 22:00','本地合成快照|Local synthetic snapshot','审批未取得|Approval missing','blocked']
 ], ['INST-H','INST-T'])
}

export const recordLinks = {
 'DASH-T': {'TASK-004':[['PO-O','PO-DEMO-004']],'TASK-007':[['ORD-R','RET-1048']]},
 'ORD-R': {'RET-1048':[['ORD','DEMO-1048'],['COST-G','DEMO-1048-L1']]},
 'PO-P': {'PLAN-821':[['PO-O','PO-DEMO-004'],['OPS-R','PK-CUBE-04']]},
 'PO-R': {'LOT-321':[['PO-O','PO-DEMO-003'],['INV-B','LOT-321']],'LOT-318':[['PO-O','PO-DEMO-001'],['INV-B','LOT-318']]},
 'INV-B': {'LOT-321':[['PO-R','LOT-321']],'LOT-318':[['PO-R','LOT-318']]},
 'INV-S': {'DEMO-1048-L1':[['ORD','DEMO-1048'],['COST-G','DEMO-1048-L1']]},
 'LOG-F': {'FBA-DEMO-381':[['PO-O','PO-DEMO-004'],['LOG-H','BOL-DEMO-88']]},
 'ADS-R': {'AD-RPT-119':[['COST-E','SRC-ADS-119']]},
 'COST-E': {'SRC-FRT-88':[['LOG-H','BOL-DEMO-88'],['COST-A','ALLOC-081']]},
 'FIN-T': {'EVENT-441':[['ORD','DEMO-1048'],['ORD-R','RET-1048']]},
 'FIN-B': {'PPG-DEMO-071':[['FIN-R','STMT-DEMO-71']],'PPG-DEMO-068':[['FIN-R','STMT-DEMO-68']]},
 'PROF-D': {'DEMO-1048-L1':[['ORD','DEMO-1048'],['COST-G','DEMO-1048-L1']]},
 'OPS-A': {'REVIEW-004':[['PO-O','PO-DEMO-004']],'REVIEW-081':[['COST-A','ALLOC-081']]},
 'DATA-L': {'REQ-DEMO-442':[['DATA-T','RUN-DEMO-032']],'REQ-DEMO-447':[['DATA-T','RUN-DEMO-033']]},
 'SYS-A': {'AUDIT-DEM-097':[['PO-O','PO-DEMO-004']],'AUDIT-DEM-098':[['SYS-S','GRANT-DEMO-02']]}
}
