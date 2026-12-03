# ARCH-002 · 领域模块、职责与依赖

**PROPOSED · PRODUCT-DESIGN-01** 目标逻辑架构。维持模块化单体，不要求每个逻辑领域独立Java module或微服务。实际端点以[API](../api/README.md)为准，旧设计可在[原基线](https://github.com/kunlong-luo/merchivra/blob/d4ac0323cef7620b82dad543602a95a6b95ed017/docs/architecture/modules.md)追溯。

| 领域 | 拥有的事实与职责 | 依赖及禁止 |
|---|---|---|
| identity / authorization | 用户、租户、成员、角色、授权绑定、版本及审计 | 所有业务调用统一作用域策略，禁止各模块另造权限 |
| marketplace / integration | 店铺、站点、Seller/Ads连接、凭据引用、外部能力 | 不回显秘密；不计算利润 |
| catalog | 商品、SKU、分类、单位、Listing映射 | 保留映射版本，不能改历史订单 |
| orders | 订单/行、履约与退款事实 | 引用catalog和店铺；不推断实收/实发 |
| purchasing | 供应商、采购计划、单据、交付、质检、应付线索 | 通过inventory契约生成收货流水，不直接修改利润 |
| inventory / warehouse | 仓库、货位、批次、收发/调拨/盘点、分配、余额 | 本地流水与FBA/3PL外部快照独立 |
| logistics / fba / fbm | 海运、货件、3PL履约、费用来源、差异 | 显式关联采购、批次与订单，不推断实物证据 |
| ads | Profile、广告报表、归因、费用来源 | 独立授权，归因不等于实际收费 |
| cost | 原币成本、分摊、COGS、回转、版本及审核 | 引用采购/库存/物流/订单/Ads/财务事实；缺证hold |
| finance / settlement | 原始交易、应付、收付、结算、PingPong、FX、期间 | 预计/入账/到账独立；来源不可重复归属 |
| reporting | 授权只读投影、经营指标、利润与导出 | 不修改源事实；保留计算版本 |
| operations | 补货建议、异常、待办、通知 | 根据质量及权限生成建议，不自动写平台 |
| sync / import | Stream/Run/Lease、调度、文件staging、任务 | 经领域服务写入，不修改业务语义或绕过权限 |
| system / audit | 字典、配置、文件、日志、健康、备份 | 实例维护与租户业务隔离；禁止任意SQL及秘密读取 |

```mermaid
flowchart TD
 UI[Next Web] --> API[REST / application services]
 API --> IAM[Identity and authorization]
 API --> CAT[Catalog / Orders]
 API --> PO[Purchasing / Inventory / Logistics]
 API --> FIN[Cost / Finance / Settlement]
 API --> OPS[Operations / Reporting]
 API --> SYNC[Sync / Import]
 SYNC --> ADAPTER[Seller / Ads / File adapters]
 SYNC --> CAT
 SYNC --> PO
 SYNC --> FIN
 CAT --> FIN
 PO --> FIN
 CAT --> OPS
 PO --> OPS
 FIN --> OPS
 IAM --> PG[(PostgreSQL)]
 CAT --> PG
 PO --> PG
 FIN --> PG
 SYNC --> PG
```

箭头表示逻辑依赖/事实流，不允许任意跨表写入。同库事务保证本地单据、库存流水、审计和页提交原子性；远端调用不置于长事务，持久任务/幂等/fencing/补偿负责恢复。禁止第二套库存/费用事实库。详见[一致性](consistency-boundaries.md)、[数据模型](data-model.md)、[IAM](tenant-bootstrap.md)。

## 前端与API

Next App Router 独立业务路由及共享工作台，菜单由服务端权限投影；租户/店铺/站点选择、URL、数据区和权限一致。复用组件不共享业务页选中状态。按[FR](../requirements/functional.md)定义职责，不按Controller或内部版本号生成菜单。Springdoc/OpenAPI、Orval、Zod、TanStack与Base UI保持；服务端分页、过滤、错误码、字段裁剪与范围判断。原型确认后再细化路由、API及Flyway差异，不虚构已存在端点。
