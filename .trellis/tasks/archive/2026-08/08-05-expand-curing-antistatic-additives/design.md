# 技术设计

## 交付边界

- 修改唯一注册入口 `pages/handbook/data/materials.js`，在材料模块新增固化、抗静电和配方助剂分类。
- 继续使用现有 `reviewedArticle` 工厂、CommonJS 数据结构和详情页章节白名单，不新增云函数、数据库、供应商 API 或采购配方。
- 不修改未注册的历史 `pages/handbook/data/adhesive.js`，避免出现“文件有内容但页面不可达”的第二入口。

## 稳定条目

新增以下稳定 ID：

- `cure-crosslinkers`：按丙烯酸、PU、环氧、硅胶和 UV 体系比较固化剂/交联路线。
- `cure-catalysts`：催化剂、抑制剂、适用期、温湿度和后熟化。
- `antistatic-routes`：迁移型、永久型、离子液体、PEDOT:PSS、碳系、金属纳米线和 ITO/ATO 路线。
- `additive-toolbox`：润湿流平、消泡、分散、偶联、增粘、增塑、抗氧、UV 稳定和消光助剂。
- `additive-selection`：按性能目标、光学/粘接/耐久折衷和验证顺序做选型矩阵。

## 内容契约

每个条目均使用 `reviewedArticle`，显式提供来源、适用体系、条件、限制和相关测试入口。内容只记录机理、选型逻辑、加入顺序、相容性/副作用和验证项目；不写脱离体系的固定添加量，不复制标准全文，不给出供应商采购或 SDS 之外的安全结论。

## 兼容与回退

- 保留现有材料分类和 ID；新增分类会使材料分类数增加 1，测试应从注册数据验证而非隐藏硬编码。
- 新条目使用现有 `text/table/list/tip/analysis-block` 类型，不要求改 WXML。
- 若内容或包体回归失败，可整体回退本任务提交；不影响计算页和本地历史。
