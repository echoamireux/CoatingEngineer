<!-- TRELLIS:START -->
# Trellis Instructions

These instructions are for AI assistants working in this project.

This project is managed by Trellis. The working knowledge you need lives under `.trellis/`:

- `.trellis/workflow.md` — development phases, when to create tasks, skill routing
- `.trellis/spec/` — package- and layer-scoped coding guidelines (read before writing code in a given layer)
- `.trellis/workspace/` — per-developer journals and session traces
- `.trellis/tasks/` — active and archived tasks (PRDs, research, jsonl context)

If a Trellis command is available on your platform (e.g. `/trellis:finish-work`, `/trellis:continue`), prefer it over manual steps. Not every platform exposes every command.

If you're using Codex or another agent-capable tool, additional project-scoped helpers may live in:
- `.agents/skills/` — reusable Trellis skills
- `.codex/agents/` — optional custom subagents

Managed by Trellis. Edits outside this block are preserved; edits inside may be overwritten by a future `trellis update`.

<!-- TRELLIS:END -->

## Project Commit Convention

All commits created for this repository, including product work, Trellis task
archives, and session journals, must use the following format:

1. Keep the Conventional Commit prefix, then write the subject in Chinese,
   for example `feat: 建立可扩展的手册内容基础`.
2. A title-only commit is not allowed. Add a Chinese body with numbered items
   using `1.`, `2.`, `3.`, and `4.`.
3. The four body items must cover: main changes, reason or constraints,
   verification results, and rollback impact or remaining risk. Write
   `不适用` explicitly when one category genuinely does not apply.
4. Use `git commit -m "<subject>" -m "<numbered body>"` or `git commit -F
   <message-file>` so the subject and body are stored as separate paragraphs.
5. Trellis bookkeeping must follow the same rule. Keep
   `session_auto_commit: false`; review and commit task archive and journal
   changes manually with detailed Chinese messages.

The executable template and examples live in
`.trellis/spec/guides/git-commit-guidelines.md` and the required workflow is in
Phase 3.4/3.5 of `.trellis/workflow.md`.
