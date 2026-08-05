# Technical Design

## Content Placement

- 保持现有七个首页模块不变，研发基础归属 `materials`。
- 新建 `pages/handbook/data/rd-fundamentals.js`，导出 `{ categories, details }`。
- `pages/handbook/data/materials.js` 通过明确文件路径导入并合并该子数据集；原有分类 ID 和详情 ID 不改动。
- 新增五个分类：`polymer-structure`、`polymer-viscoelasticity`、`adhesion-science`、`coating-rheology`、`adhesive-system-map`。

## Article Set

### 高分子结构与热力学（4）

- `polymer-molecular-weight`
- `polymer-tg-transitions`
- `polymer-architecture-network`
- `polymer-compatibility-phase`

### 黏弹性与力学（4）

- `viscoelastic-modulus`
- `viscoelastic-creep-relaxation`
- `viscoelastic-dma`
- `viscoelastic-tts-psa-window`

### 表界面与粘接（4）

- `adhesion-wetting-energy`
- `adhesion-mechanisms`
- `adhesion-surface-treatment`
- `adhesion-failure-diagnosis`

### 流变与涂布关联（4）

- `rheology-flow-curve`
- `rheology-thixotropy-yield`
- `rheology-viscoelasticity`
- `rheology-process-map`

### 胶黏剂体系地图（6）

- `adhesive-system-acrylic`
- `adhesive-system-pu`
- `adhesive-system-silicone`
- `adhesive-system-rubber-hotmelt`
- `adhesive-system-uv-oca`
- `adhesive-system-selection`

## Reviewed Content Construction

`rd-fundamentals.js` 使用文件内小型工厂统一补齐：

```js
reviewedArticle({
  aliases,
  keywords,
  sources,
  applicability,
  relatedArticles,
  sections
})
```

工厂只消除 `revision/reviewStatus/reviewedAt` 等重复元数据，不生成专业结论。每篇文章仍显式提供来源、适用范围、限制和正文。

优先来源包括 IUPAC 术语、Sperling、Rubinstein & Colby、Ferry、Macosko、Kinloch、Satas、ISO 6721/16014 及 ASTM D3418/D3330/D3654/D6195 等；标准只用于说明测试入口，不把典型参数冒充标准合格值。

## Related Article Contract

文章新增字段：

```js
relatedArticles: [{
  moduleId: 'testing',
  itemId: 'phys-dma',
  title: 'DMA 动态热机械',
  reason: '查看测试入口与制样参数'
}]
```

- `content-schema.js` 负责字段类型规范化和结构校验。
- `data/index.js#validateHandbook()` 在全部模块注册后验证目标文章存在。
- `detail/index.js` 将关联列表放入稳定初始状态并构造详情路由。
- `detail/index.wxml` 使用简单列表行渲染，避免嵌套卡片；`index.wxss` 提供深浅主题和窄屏规则。
- 关联标题和原因进入搜索投影，但目标正文仍由目标文章自身索引。

## Formula And Engineering Boundary

- 动态模量按测试模式分别使用 `E'/E''` 或 `G'/G''`，不混用拉伸应力/应变与剪切应力/应变。
- 对近似不可压缩橡胶网络，剪切平台模量使用 `nu_e ~= G/(RT)`；若使用拉伸模量则说明 `E ~= 3G` 后得到 `nu_e ~= E/(3RT)`。凝胶分率不等于有效交联密度。
- WLF 的 `C1=17.44`、`C2=51.6 K` 仅作为以 `Tg` 为参考温度时的常见近似；实际材料优先拟合自身移位因子。
- Dahlquist/Chang 窗口只作 PSA 初筛，并绑定频率、温度、应变和模量模式，不作为剥离/持粘合格线。

## Cache And Compatibility

- 新内容合并到既有 `materials` 数据集，因此现有首页、分类页、搜索和详情路由不变。
- 提升 `CACHE_VERSION`，使已安装用户重建本地内置手册缓存。
- 旧文章继续走 `legacy-unreviewed` 兼容层；仅新增 reviewed 条目执行严格元数据校验。
- 新数据文件使用明确文件导入，不依赖目录入口解析。

## Rollback Shape

- 关联阅读契约可单独回退，不影响基础详情章节渲染。
- 五个内容域按逻辑批次提交；回退任一内容提交只移除对应章节。
- 缓存版本和材料子数据集合并与内容提交同步回退，避免注册表引用不存在的数据。
