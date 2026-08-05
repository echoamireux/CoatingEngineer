# Git Commit Guidelines

> Purpose: make every project and Trellis bookkeeping commit searchable without
> opening the diff first.

## Required Format

Every commit uses a Conventional Commit prefix with a Chinese subject:

```text
<type>: <中文标题>

1. <主要变更>
2. <原因、设计选择或范围约束>
3. <验证方法和结果>
4. <回退影响、兼容性或剩余风险>
```

Allowed prefixes include `feat`, `fix`, `docs`, `refactor`, `test`, `chore`,
and scoped forms such as `chore(task)`. The prefix remains English for tooling;
the subject and body are Chinese.

## Content Rules

1. A title-only commit is forbidden, including small task archive and journal commits.
2. Use exactly one blank line between the subject and body.
3. Number body items with `1.`, `2.`, `3.`, `4.`. Add further numbered items
   only when they improve retrieval; do not replace them with hyphen bullets.
4. State concrete modules, contracts, formulas, migrations, or UI paths. Avoid
   vague wording such as `优化代码` or `处理问题`.
5. Record commands and results accurately. If native WeChat verification was
   not run, say so explicitly instead of treating Node tests as equivalent.
6. Describe the useful rollback boundary. For a self-contained child task,
   state that reverting this commit removes only that child deliverable.

## Command Template

```bash
git commit \
  -m "feat: 中文功能标题" \
  -m $'1. 主要变更\n2. 原因与约束\n3. 验证结果\n4. 回退影响或剩余风险'
```

For longer messages, create a temporary message file outside the repository
and use `git commit -F <message-file>`.

## Examples

### Product Work

```text
feat: 扩充高分子与胶黏研发基础

1. 增加分子量、模量、黏弹性、界面粘接和涂布流变知识条目。
2. 所有新条目使用统一来源、适用性和限制条件契约。
3. 手册数据契约、搜索回归和全量单元测试通过。
4. 回退本提交只移除该批内容，不影响手册基础架构。
```

### Trellis Task Archive

```text
chore(task): 归档高分子与胶黏研发基础任务

1. 将已验收子任务移入当月归档目录。
2. 更新任务状态、完成日期和父任务进度。
3. 归档前已确认工作提交和质量门完成。
4. 本提交仅变更 Trellis 任务记录，不修改产品代码。
```

## Trellis Bookkeeping

`.trellis/config.yaml` sets `session_auto_commit: false` because the bundled
archive and journal auto-commit paths only provide a short title. During
wrap-up, run the archive and session-record commands, inspect their exact dirty
paths, then create separate archive and journal commits using this format.

Do not combine product work, task archive, and session journal changes in one
commit. Keeping these boundaries separate preserves straightforward rollback
and history lookup.
