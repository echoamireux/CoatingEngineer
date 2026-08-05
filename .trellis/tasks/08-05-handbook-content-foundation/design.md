# Technical Design

## Module Registry

建立 CommonJS 注册表，单项包含：

```js
{
  id,
  title,
  description,
  icon,
  color,
  unit,
  data
}
```

注册表提供按 ID 查询、遍历和动态计数；页面不再直接 `require` 全部数据文件并自行拼装映射。

## Content Contract

文章保留现有 `details[id].sections` 兼容层，同时规范化为：

```js
{
  id,
  title,
  brief,
  aliases: [],
  keywords: [],
  revision,
  reviewStatus,
  reviewedAt,
  sources: [{ title, organization, documentId, edition, year, url }],
  applicability: {
    substrates: [],
    adhesiveSystems: [],
    processes: [],
    testMethods: [],
    conditions: [],
    limitations: []
  },
  sections: []
}
```

- 旧条目缺字段时由规范化层补默认值，并标记为 `legacy-unreviewed`，不伪造来源。
- 新增专业条目要求至少一个可识别来源或明确标记为内部经验，并写适用性/限制。
- 章节类型使用白名单；`diagram` 复用 `components/test-diagram`，不接受任意脚本或 HTML。

## Consumers

- `pages/handbook/index.js`：从注册表生成卡片和搜索索引。
- `pages/handbook/category/index.js`：按模块 ID 获取分类和条目。
- `pages/handbook/detail/index.js`：获取规范化文章和章节。
- `pages/handbook/utils/offline-storage.js`：缓存注册表中的同一份数据，修正当前模块集合与页面集合不一致的问题。
- `pages/handbook/detail/index.wxml`：补齐 `diagram` 和未知类型分支。

## Search

- 将可搜索文本投影集中在一个纯函数，涵盖标题、简介、别名、关键词及文本型章节。
- 搜索不扫描公式内部控制字符作为主要结果，但保留参数说明等可读文字。
- 内置与未来自定义内容使用相同投影，结果携带稳定模块和条目 ID。

## Compatibility And Migration

- 第一阶段不重写所有数据文件结构；注册表/规范化层适配现有 `categories` 和 `details`。
- 提升 `CACHE_VERSION`，发现旧版本时重建内置缓存。
- 新契约测试先覆盖现有数据，后续内容任务按同一模式逐步补元数据。
