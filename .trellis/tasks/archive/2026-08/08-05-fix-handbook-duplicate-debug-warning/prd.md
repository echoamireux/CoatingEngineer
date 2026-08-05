# 修复名词库重复渲染与调试器忽略提示

## Goal

修复涂布名词库下滑后出现重复条目的问题，并确认微信开发者工具中关于
`.trellis/scripts/common/__pycache__` 的提示是否需要产品代码处理。

## Requirements

- 保持现有名词库搜索、词条弹窗、返回和主题样式行为不变。
- 定位重复条目的真实来源，优先检查词条数据注册、分类拼接、列表 key 和页面生命周期，不能通过隐藏后半段内容规避重复。
- 如果调试器提示只是 `.gitignore` 对 Trellis Python 缓存目录的正常提示，保留产品运行逻辑不变，并记录判断依据；只有确认会导致编译或运行失败时才修改配置。
- 不接入云函数、MES、CMS、云数据库或新的内容服务。

## Acceptance Criteria

- [x] 名词库连续滚动到底部后，任一词条只出现一次，条目总数与注册数据一致。
- [x] 名词库搜索、词条查找和弹窗数据逻辑回归通过；本修复未改 WXML/WXSS，微信开发者工具原生编译显示 0 个问题。
- [x] 微信开发者工具提示已分类：真实错误必须修复；正常忽略提示不引入无关代码修改。
- [x] `node tests/unit.test.js`、变更 JS 语法检查和 `git diff --check` 通过。
- [x] 修复和必要的规范/任务记录按中文详细提交独立提交，可单独回退。

## Notes

- Keep `prd.md` focused on requirements, constraints, and acceptance criteria.
- Lightweight tasks can remain PRD-only.
- For complex tasks, add `design.md` for technical design and `implement.md` for execution planning before `task.py start`.
