# Technical Design

## Delivery Boundary

父任务不直接修改产品源码。实现由六个子任务承担，父任务维护跨任务契约、顺序和最终集成检查。

```text
Calculator pages
  -> pure calculation/validation utilities
  -> formatted result + applicability status
  -> local history

Handbook pages
  -> single module registry
  -> content normalizer/validator
  -> search/category/detail renderers
  -> built-in static data
  -> local custom entries (last phase)
```

## Architecture Decisions

### Calculation Boundary

- 物理公式从 `Page` 事件编排中提取到可由 Node 直接测试的纯函数。
- 纯函数接收显式 SI/显示单位契约，返回数值、单位、流态/适用性和错误码；页面只负责输入转换、`setData`、提示与历史保存。
- 非适用流态返回结构化错误，不返回由错误模型外推的压降。
- 成本税率与物理边界通过共享工具和验证器统一，删除页面内独立的 `|| 0.13` 换算。

### Handbook Boundary

- 新建单一数据注册入口，统一替代 `pages/handbook/index.js`、分类页、详情页和 `offline-storage.js` 中各自维护的模块列表。
- 保持 CommonJS 静态数据和现有 WXML/WXSS 体系，不引入 CMS、数据库或新的前端框架。
- 内容条目采用版本化、可规范化的数据形状。现有旧条目允许通过默认值兼容；新内容必须满足更完整的来源与适用性要求。
- 详情页继续使用有限的章节类型白名单，不渲染任意 HTML。`diagram` 使用现有 `test-diagram` 组件。

### Built-In And Custom Content

- 内置内容随代码发布，只读且使用稳定 ID。
- 自定义内容使用独立本地存储键和 `user:` ID 命名空间；读取层合并展示，写入层不修改内置数据。
- JSON 文件带 `schemaVersion`、导出时间和条目数组；导入先解析、规范化、校验、预览，再一次性写入。

## Cross-Task Contracts

- `handbook-content-foundation` 产出的内容模式和注册表是全部后续手册内容与自定义知识的前置依赖。
- 后续内容子任务不自行扩展章节类型；需要新类型时回到手册基础契约统一增加并测试。
- DMA/TTS/凝胶分率的测试 SOP 归测试模块所有；研发基础和助剂条目使用稳定链接交叉引用。
- 所有新增内容均使用稳定 ID、关键词/别名、审核状态、来源和适用性字段。

执行编号以 `implement.md` 的顺序为准：手册基础首先建立契约，研发基础随后提供首批可见内容；计算修正与手册数据契约没有代码依赖，可安全调整到第三位。

## Compatibility

- 保留现有页面路由、分类 ID、条目 ID、主题和历史数据。
- 先通过规范化层兼容旧数据，再分批补齐元数据，避免一次性手工重写全部条目。
- 缓存版本在内容契约变化时提升；旧缓存失效后从内置数据安全重建。
- 自定义存储迁移失败时保留原始备份，不覆盖现有可用数据。

## Worktree And Commit Strategy

- 默认单工作树、串行子任务、每个子任务一个或多个小型逻辑提交。
- 计算和手册基础虽然文件重叠较少，但当前没有并行时效要求，不先创建工作树。
- 若未来并行，最多拆分两个 `codex/` 工作树：一个只负责计算/验证工具，一个只负责手册注册表/渲染；合并后再开始任何内容任务。
- 每个子任务完成测试、独立检查和微信开发者工具手工项后再归档，避免长分支累积。

## Rollout And Rollback

- 计算修正先以回归测试固定公式和边界，再切换页面调用；旧页面逻辑在同一提交中删除，回滚按子任务提交进行。
- 手册基础先保证现有条目数量、ID 和路由不变，再启用新元数据和搜索。
- 专业内容按模块小批量加入，出现包体或渲染问题可回滚单个内容提交。
- 自定义知识导入在写入前保留快照，失败时恢复快照并报告具体条目错误。
