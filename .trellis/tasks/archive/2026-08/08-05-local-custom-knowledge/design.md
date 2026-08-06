# 技术设计

## 交付边界

- 新增 `pages/handbook/utils/custom-knowledge.js`，唯一负责自定义条目契约、ID、运行时校验、存储、导入预览、冲突合并、快照回滚和导出序列化。
- 新增 `pages/handbook/custom/index.*` 管理页和 `pages/handbook/custom-edit/index.*` 编辑页，并在 `app.json` 注册。
- `pages/handbook/data/index.js` 保持内置七模块和 `handbook_cache` 的单一来源，同时通过运行时投影加入 `custom` 模块；自定义数据不写入内置缓存。
- 复用现有详情页渲染和搜索投影；详情页新增用户自定义来源标识，不把自定义条目标记为 reviewed。

## 数据契约

独立存储键：

```js
handbook_custom_knowledge_v1 = {
  schemaVersion: 1,
  updatedAt: 'ISO-8601',
  entries: [CustomEntry]
}
```

`CustomEntry`：

```js
{
  id: 'user:<stable-id>',
  title: '非空短文本',
  category: '分类短文本',
  brief: '简介',
  keywords: ['关键词'],
  sections: [
    { type: 'text', title?: '标题', content: '正文' },
    { type: 'list', title?: '标题', items: ['要点'] },
    { type: 'formula', title?: '标题', formula: 'LaTeX', description?: '公式说明与单位' },
    { type: 'tip', tipType: 'info|warning', content: '提示' }
  ],
  reviewStatus: 'user-custom',
  revision: 1,
  createdAt: 'ISO-8601',
  updatedAt: 'ISO-8601'
}
```

导出包：

```js
{
  schemaVersion: 1,
  exportedAt: 'ISO-8601',
  entries: [CustomEntry]
}
```

仅存储 JSON 可序列化字段。未知字段在导入时拒绝，不静默保留；自定义 ID 必须以 `user:` 开头，因而不会覆盖内置 ID。

## 数据流

```text
编辑页输入
  -> custom-knowledge 规范化/校验
  -> 独立 wx 本地存储
  -> data/index 运行时投影为 custom 模块
  -> 首页卡片/搜索/统一详情页

JSON 文件或剪贴板
  -> 大小与 JSON 包络校验
  -> 每条记录与重复 ID 校验
  -> 新增/冲突/错误预览
  -> 选择保留两份或二次确认覆盖
  -> 保存快照
  -> 原子候选写入
  -> 失败恢复快照
```

## 运行时投影

- `handbookModules` 继续表示内置七模块，确保 `getHandbookDataMap()` 和缓存契约不变。
- 新增 `getHandbookModules()` 或等价内部投影，供卡片、查找和搜索按当前本地数据生成 `custom` 模块。
- `custom` 模块按 `entry.category` 分组，分类 ID 由稳定转义/序号生成，文章路由仍使用条目的 `user:` ID。
- 首页 `onShow` 重新生成卡片和搜索结果，保证从编辑页返回后立即看到变化。

## 导入与回滚

- 本地候选包、导出包和导入包统一限制为 512 KB、最多 200 条，保证成功保存的数据可完整往返；损坏 JSON、错误版本、文件内重复 ID、非法章节或字段超限均不写入。
- 预览返回 `newEntries`、`conflicts`、`errors` 和计数；错误非空时禁用导入。
- 默认 `duplicate`：冲突条目生成新 `user:` ID；`overwrite`：仅替换相同自定义 ID，且 UI 必须二次确认。
- 写入前将当前包保存到独立快照键；候选写入失败时恢复旧包。恢复失败时返回包含阶段和原始错误的结构化结果，页面不得显示成功。

## UI 与兼容

- 我的知识页提供搜索、新建、导入、导出和条目操作；删除使用现有 `confirm-modal`。
- 编辑页使用独立滚动页面，提供实时字段错误、预览和保存；不在小屏弹窗中堆叠长表单。
- 导入预览显示新增、冲突、错误数量和冲突策略；覆盖模式需要独立确认弹窗。
- 文件能力优先使用 `wx.chooseMessageFile`、文件系统和分享文件 API；能力缺失时提供剪贴板回退并显示真实提示。
- 新增路由和 WXML/WXSS 需在微信开发者工具最终统一验收中检查窄屏、深浅主题、键盘、文件选择和分享行为。

## 回退

- 本任务可整体回退，移除自定义知识入口、页面、运行时投影和存储工具，不影响内置七模块、计算页和现有 `handbook_cache`。
- 回退代码不会自动删除设备上已有的 `handbook_custom_knowledge_v1`，以后重新启用功能仍可读取；如要清理必须由用户在产品内显式操作。
