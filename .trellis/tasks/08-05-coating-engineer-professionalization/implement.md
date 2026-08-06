# Execution Plan

## Review Gate

- [x] 用户批准本父任务的最终规划摘要和关键取舍。
- [x] 不启动父任务本身；每次只激活一个已完成规划的子任务。

## Ordered Child Tasks

1. **P0 - `08-05-handbook-content-foundation`**
   - 建立单一注册表、内容规范化/校验、元数据和完整章节渲染。
   - 保证现有 ID、路由和搜索结果兼容。
2. **P1 - `08-05-expand-rd-fundamentals`**
   - 按概念、测量、解释、应用、限制、来源模板扩充研发基础。
   - 作为首批可见内容，完成后先由用户体验并反馈手册效果。
3. **P0 - `08-05-correct-high-risk-calculations`**
   - 固定公式、适用范围、单位和边界行为。
   - 提取可测试纯函数，修正页面、公式说明和历史输出。
   - 通过数值基准、边界回归和现有全量测试后归档。
4. **P1 - `08-05-expand-curing-antistatic-additives`**
   - 按胶系和功能体系补充固化剂、抗静电剂及配方助剂。
5. **P1 - `08-05-expand-testing-reliability`**
   - 深化 DMA/TTS/凝胶及粘接、热学、光学、电学和可靠性测试。
6. **P2 - `08-05-local-custom-knowledge`**
   - 实现本地条目 CRUD、校验和 JSON 导入/导出。

## Per-Child Quality Gate

- [ ] 开始前补齐该子任务的 `design.md`、`implement.md` 和真实 context manifests。
- [ ] 读取适用 `.trellis/spec/` 并搜索现有实现，避免重复入口。
- [ ] 新纯函数或 bug 修复有生产代码回归测试，不添加自证式测试。
- [ ] 运行 `node tests/unit.test.js` 和所有变更 JS 的 `node --check`。
- [ ] 涉及 WXML/WXSS/组件/存储/CloudBase 时列出并完成微信开发者工具手工检查。
- [ ] 由独立 Trellis check 做全范围复核后提交和归档。

## Final Integration Review

- [x] 六个子任务均已归档且提交顺序符合依赖。
- [x] 搜索、分类、详情、离线缓存和自定义条目使用同一内容契约。
- [x] 计算页、公式说明、手册知识和测试基准之间无公式/单位冲突。
- [ ] 包体、本地存储、窄屏、深浅主题和历史兼容性完成检查；源文件体量和本地容量已自动检查，原生交互待人工验收。
- [x] `node tests/unit.test.js` 全量通过；文档提交前工作区无未识别改动。

## Final Integration Record

- 自动化最终回归：`136/136` 通过；六个子任务归档目录、实现提交和父子
  依赖顺序已核对。
- 运行时代码源文件约 `2.79 MiB`，未引入 MES、ERP、云同步、新云函数或
  外部数据库；本地自定义知识包约束为 `512 KB / 200` 条。
- Computer Use 服务无法启动微信开发者工具，原生问题面板、主题、窄屏、
  键盘、文件/剪贴板、历史和存储交互仍需用户在开发者工具中统一验收。
