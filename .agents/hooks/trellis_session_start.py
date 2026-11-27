#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Antigravity 原生 SessionStart Hook：自动加载 Trellis 项目紧凑上下文简报。

协议与约束：
1. 工作目录通常为 `<repo>/.agents/`，脚本通过自身路径反向定位仓库根目录，不硬编码绝对路径。
2. 仅依赖 `<repo>/.trellis/`（只读访问，不写入任何缓存或标记文件），不依赖 `.claude/`。
3. 严格输出 Antigravity `SessionStart` JSON 协议到 stdout，stderr 保持完全干净，任何异常均安全降级。
"""

from __future__ import annotations

import warnings

# 尽早屏蔽所有 Python 警告，避免污染 stderr
warnings.filterwarnings("ignore")

import contextlib
import io
import json
import os
import subprocess
import sys
from pathlib import Path
from typing import Any

# 禁止生成 __pycache__ / .pyc 文件，确保 Hook 执行全程零磁盘副作用
sys.dont_write_bytecode = True

# 简报 UTF-8 字节上限（控制在约 1KB~2.5KB 以内，避免撑爆会话上下文）
MAX_BRIEF_BYTES = 2400
# 活跃任务列表中最多展示的条目数
MAX_ACTIVE_TASK_PREVIEW = 5
# Git 子命令超时秒数
GIT_TIMEOUT_SECONDS = 2.0


def _configure_utf8_streams() -> None:
    """在非 UTF-8 终端环境下尽量将标准输入输出流切换为 UTF-8。"""
    for stream_name in ("stdin", "stdout", "stderr"):
        stream = getattr(sys, stream_name, None)
        if stream is None:
            continue
        reconfigure = getattr(stream, "reconfigure", None)
        if callable(reconfigure):
            try:
                reconfigure(encoding="utf-8", errors="replace")
            except Exception:
                # 流重配置失败不影响主流程
                pass


def _emit_json(payload: dict[str, Any]) -> None:
    """向标准输出打印严格 JSON（UTF-8，不转义中文）。"""
    sys.stdout.write(json.dumps(payload, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def _emit_empty() -> None:
    """输出空注入结果，表示跳过注入或安全降级。"""
    _emit_json({"injectSteps": []})


def _emit_system_message(message: str) -> None:
    """按 Antigravity SessionStart 协议输出系统消息注入步骤。"""
    _emit_json(
        {
            "injectSteps": [
                {
                    "systemMessage": {
                        "systemMessage": message,
                    }
                }
            ]
        }
    )


def _is_disabled_by_env() -> bool:
    """检查环境变量是否显式禁用了 Trellis Hooks。"""
    if os.environ.get("TRELLIS_HOOKS") == "0":
        return True
    if os.environ.get("TRELLIS_DISABLE_HOOKS") == "1":
        return True
    return False


def _read_stdin_payload() -> dict[str, Any]:
    """容错读取并解析 stdin 传入的 Hook JSON 载荷，失败时优雅回退空字典。"""
    try:
        raw = sys.stdin.read()
        if not raw or not raw.strip():
            return {}
        parsed = json.loads(raw)
        return parsed if isinstance(parsed, dict) else {}
    except Exception:
        return {}


def _repo_relative(repo_root: Path, path: Path) -> str:
    """将路径转换为相对仓库根目录的 POSIX 路径字符串。"""
    try:
        return path.resolve().relative_to(repo_root.resolve()).as_posix()
    except Exception:
        return path.as_posix()


def _read_trellis_version(trellis_dir: Path) -> str:
    """读取 `.trellis/.version` 中的 Trellis 版本号。"""
    version_file = trellis_dir / ".version"
    try:
        version = version_file.read_text(encoding="utf-8").strip()
        return version or "unknown"
    except OSError:
        return "unknown"


def _run_git(repo_root: Path, args: list[str]) -> tuple[int, str]:
    """在仓库根目录执行只读 Git 命令，失败或超时时静默返回非零状态。"""
    try:
        result = subprocess.run(
            ["git", *args],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=GIT_TIMEOUT_SECONDS,
            cwd=str(repo_root),
        )
        return result.returncode, result.stdout
    except Exception:
        return 1, ""


def _collect_git_summary(repo_root: Path) -> str:
    """采集 Git 当前分支与工作区脏文件统计，格式化为单行摘要。"""
    rc_tree, out_tree = _run_git(repo_root, ["rev-parse", "--is-inside-work-tree"])
    if rc_tree != 0 or out_tree.strip().lower() != "true":
        return "not a git repository"

    rc_branch, out_branch = _run_git(repo_root, ["branch", "--show-current"])
    branch = out_branch.strip() if rc_branch == 0 else ""
    if not branch:
        rc_head, out_head = _run_git(repo_root, ["rev-parse", "--short", "HEAD"])
        short_head = out_head.strip() if rc_head == 0 else ""
        branch = f"detached@{short_head}" if short_head else "(detached)"

    rc_status, out_status = _run_git(repo_root, ["status", "--porcelain"])
    if rc_status != 0:
        return f"branch `{branch}` | status unknown"

    dirty_lines = [line for line in out_status.splitlines() if line.strip()]
    if not dirty_lines:
        return f"branch `{branch}` | clean"
    return f"branch `{branch}` | dirty ({len(dirty_lines)} uncommitted changes)"


def _has_curated_jsonl_entry(jsonl_path: Path) -> bool:
    """检查上下文清单 JSONL 是否包含至少一条带有 `file` 字段的有效条目。"""
    try:
        for line in jsonl_path.read_text(encoding="utf-8").splitlines():
            stripped = line.strip()
            if not stripped:
                continue
            try:
                row = json.loads(stripped)
            except json.JSONDecodeError:
                continue
            if isinstance(row, dict) and row.get("file"):
                return True
    except (OSError, UnicodeDecodeError):
        return False
    return False


def _read_developer_fallback(trellis_dir: Path) -> str | None:
    """当无法复用 common 模块时，直接从环境变量或 `.trellis/.developer` 读取开发者名称。"""
    env_dev = os.environ.get("TRELLIS_DEVELOPER", "").strip()
    if env_dev:
        return env_dev
    dev_file = trellis_dir / ".developer"
    try:
        for line in dev_file.read_text(encoding="utf-8").splitlines():
            if line.startswith("name="):
                return line.split("=", 1)[1].strip() or None
    except OSError:
        return None
    return None


def _resolve_spec_scope_quiet(
    is_mono: bool,
    packages: dict[str, Any],
    scope: Any,
    task_pkg: str | None,
    default_pkg: str | None,
) -> set[str] | None:
    """静默解析 Monorepo 下的 Spec 作用域包集合，不产生任何 stderr 警告。"""
    if not is_mono or not packages or scope is None:
        return None

    if isinstance(scope, str) and scope == "active_task":
        if task_pkg and task_pkg in packages:
            return {task_pkg}
        if default_pkg and default_pkg in packages:
            return {default_pkg}
        return None

    if isinstance(scope, list):
        valid = {entry for entry in scope if isinstance(entry, str) and entry in packages}
        if valid:
            return valid
        if task_pkg and task_pkg in packages:
            return {task_pkg}
        if default_pkg and default_pkg in packages:
            return {default_pkg}
        return None

    return None


def _collect_spec_indexes(trellis_dir: Path, allowed_pkgs: set[str] | None) -> list[str]:
    """扫描 `.trellis/spec/` 下各层 `index.md` 路径清单（优先列出 guides）。"""
    paths: list[str] = []
    spec_dir = trellis_dir / "spec"
    if not spec_dir.is_dir():
        return paths

    guides_index = spec_dir / "guides" / "index.md"
    if guides_index.is_file():
        paths.append(".trellis/spec/guides/index.md")

    try:
        entries = sorted(spec_dir.iterdir(), key=lambda p: p.name)
    except OSError:
        return paths

    for sub in entries:
        if not sub.is_dir() or sub.name.startswith(".") or sub.name == "guides":
            continue

        direct_index = sub / "index.md"
        if direct_index.is_file():
            paths.append(f".trellis/spec/{sub.name}/index.md")
            continue

        if allowed_pkgs is not None and sub.name not in allowed_pkgs:
            continue

        try:
            nested_entries = sorted(sub.iterdir(), key=lambda p: p.name)
        except OSError:
            continue

        for nested in nested_entries:
            if not nested.is_dir() or nested.name.startswith("."):
                continue
            nested_index = nested / "index.md"
            if nested_index.is_file():
                paths.append(f".trellis/spec/{sub.name}/{nested.name}/index.md")

    return paths


def _truncate_text(text: str, max_chars: int) -> str:
    """将单行文本安全裁剪至指定字符数以内。"""
    cleaned = " ".join(text.split())
    if len(cleaned) <= max_chars:
        return cleaned
    return cleaned[: max(0, max_chars - 1)] + "…"


def _format_current_task_section(
    repo_root: Path,
    trellis_dir: Path,
    active_task: Any,
) -> tuple[list[str], str | None]:
    """构建当前活跃 Task 区块内容，并顺带返回该任务所属 package（若存在）。"""
    lines: list[str] = ["## Current Task"]

    task_ref = getattr(active_task, "task_path", None) if active_task is not None else None
    is_stale = bool(getattr(active_task, "stale", False)) if active_task is not None else False

    if not task_ref:
        lines.append("- Status: `NO ACTIVE TASK`")
        lines.append(
            "- Next: 先判断本轮需求复杂度；简单问答或小改先确认是否创建 Trellis Task，"
            "复杂需求须征得同意创建 Task 并先完成规划再实施。"
        )
        return lines, None

    # 将任务引用解析到仓库内真实目录
    task_dir: Path | None = None
    try:
        from common.active_task import resolve_task_ref  # type: ignore[import-not-found]

        task_dir = resolve_task_ref(task_ref, repo_root)
    except Exception:
        candidate = Path(task_ref)
        if not candidate.is_absolute():
            if task_ref.startswith(".trellis/"):
                candidate = repo_root / task_ref
            else:
                candidate = trellis_dir / "tasks" / task_ref
        task_dir = candidate

    if is_stale or task_dir is None or not task_dir.is_dir():
        lines.append("- Status: `STALE POINTER`")
        lines.append(f"- Path: `{task_ref}`")
        lines.append(
            "- Next: 运行 `python3 ./.trellis/scripts/task.py finish` 清理失效指针，再确认下一步任务。"
        )
        return lines, None

    rel_path = _repo_relative(repo_root, task_dir)
    task_data: dict[str, Any] = {}
    task_json = task_dir / "task.json"
    if task_json.is_file():
        try:
            loaded = json.loads(task_json.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                task_data = loaded
        except Exception:
            task_data = {}

    title = _truncate_text(str(task_data.get("title") or task_data.get("name") or task_dir.name), 80)
    status = str(task_data.get("status") or "unknown")
    priority = str(task_data.get("priority") or "").strip()
    task_pkg = task_data.get("package") if isinstance(task_data.get("package"), str) else None

    # 扫描已有产物，并区分 JSONL 是否已填充有效条目
    artifacts: list[str] = []
    for name in ("prd.md", "design.md", "implement.md"):
        if (task_dir / name).is_file():
            artifacts.append(name)

    jsonl_ready = True
    for name in ("implement.jsonl", "check.jsonl"):
        jpath = task_dir / name
        if jpath.is_file():
            curated = _has_curated_jsonl_entry(jpath)
            artifacts.append(name if curated else f"{name}(empty)")
            if not curated:
                jsonl_ready = False

    if (task_dir / "research").is_dir():
        artifacts.append("research/")

    artifacts_text = ", ".join(artifacts) if artifacts else "(none)"
    status_badge = f"`{status}`" + (f" [{priority}]" if priority else "")

    lines.append(f"- Path: `{rel_path}`")
    lines.append(f"- Title: {title}")
    lines.append(f"- Status: {status_badge}")
    lines.append(f"- Artifacts: {artifacts_text}")

    # 根据当前状态与产物完备度给出精准下一步建议
    has_prd = (task_dir / "prd.md").is_file()
    has_design = (task_dir / "design.md").is_file()
    has_implement = (task_dir / "implement.md").is_file()

    if status in ("completed", "done"):
        next_action = (
            "运行 `trellis-finish-work` 完成收尾归档；若工作区仍有未提交变更，先完成核验与提交。"
        )
    elif status == "planning" and not has_prd:
        next_action = "加载 `trellis-brainstorm` 编写 `prd.md`，保持在规划阶段。"
    elif status == "planning":
        missing_complex = [
            name
            for name, exists in (("design.md", has_design), ("implement.md", has_implement))
            if not exists
        ]
        hints: list[str] = []
        if missing_complex:
            hints.append(
                f"轻量任务可仅凭 `prd.md` 请求评审启动；复杂任务需补齐 {', '.join(missing_complex)}"
            )
        else:
            hints.append("规划文档已就绪，待用户评审确认后再执行 `task.py start`")
        if not jsonl_ready:
            hints.append("派发子代理前请先补齐 `implement.jsonl` / `check.jsonl`")
        next_action = "；".join(hints) + "。"
    else:
        next_action = (
            "按序阅读 `jsonl -> prd.md -> design.md -> implement.md` 推进实施，"
            "完成后依次执行 `trellis-check`、`trellis-update-spec` 并提交收尾。"
        )

    lines.append(f"- Next: {next_action}")
    return lines, task_pkg


def _collect_brief(repo_root: Path, trellis_dir: Path, hook_input: dict[str, Any]) -> str:
    """从 `<repo>/.trellis/` 只读采集项目上下文并拼装紧凑简报。"""
    scripts_dir = trellis_dir / "scripts"
    if scripts_dir.is_dir() and str(scripts_dir) not in sys.path:
        sys.path.insert(0, str(scripts_dir))

    # 优先复用 .trellis/scripts/common/ 的只读能力，导入失败时平滑回退
    developer: str | None = None
    active_task: Any = None
    active_tasks_list: list[Any] = []
    all_statuses: dict[str, str] = {}
    journal_rel: str | None = None
    journal_lines = 0
    max_journal_lines = 2000
    is_mono = False
    packages: dict[str, Any] = {}
    spec_scope: Any = None
    default_pkg: str | None = None

    try:
        from common.paths import (  # type: ignore[import-not-found]
            count_lines,
            get_active_journal_file,
            get_developer,
            get_tasks_dir,
        )

        developer = get_developer(repo_root)
        journal_file = get_active_journal_file(repo_root)
        if journal_file is not None:
            journal_rel = _repo_relative(repo_root, journal_file)
            journal_lines = count_lines(journal_file)
        tasks_dir = get_tasks_dir(repo_root)
    except Exception:
        developer = _read_developer_fallback(trellis_dir)
        tasks_dir = trellis_dir / "tasks"

    try:
        from common.active_task import resolve_active_task  # type: ignore[import-not-found]

        active_task = resolve_active_task(
            repo_root,
            hook_input,
            platform="antigravity",
        )
    except Exception:
        active_task = None

    try:
        from common.tasks import children_progress, iter_active_tasks  # type: ignore[import-not-found]

        active_tasks_list = list(iter_active_tasks(tasks_dir))
        all_statuses = {t.dir_name: t.status for t in active_tasks_list}
    except Exception:
        children_progress = None  # type: ignore[assignment]
        active_tasks_list = []
        all_statuses = {}

    try:
        from common.config import (  # type: ignore[import-not-found]
            get_default_package,
            get_max_journal_lines,
            get_packages,
            get_spec_scope,
            is_monorepo,
        )

        max_journal_lines = get_max_journal_lines(repo_root)
        is_mono = is_monorepo(repo_root)
        packages = get_packages(repo_root) or {}
        spec_scope = get_spec_scope(repo_root)
        default_pkg = get_default_package(repo_root)
    except Exception:
        pass

    trellis_version = _read_trellis_version(trellis_dir)
    git_summary = _collect_git_summary(repo_root)
    current_task_lines, task_pkg = _format_current_task_section(
        repo_root,
        trellis_dir,
        active_task,
    )

    allowed_pkgs = _resolve_spec_scope_quiet(
        is_mono,
        packages,
        spec_scope,
        task_pkg,
        default_pkg,
    )
    spec_indexes = _collect_spec_indexes(trellis_dir, allowed_pkgs)

    # 拼装紧凑、高信息密度的 Markdown 简报
    lines: list[str] = [
        "<trellis-session-context>",
        "# Trellis Project Context (SessionStart)",
        "",
        "## State",
        f"- Project: `{repo_root.name}` | Trellis: `{trellis_version}` | Developer: `{developer or '(not initialized)'}`",
        f"- Git: {git_summary}",
        f"- Active Tasks: {len(active_tasks_list)} total",
    ]

    # 仅展示顶层或前若干活跃任务，控制上下文体量
    top_tasks = [t for t in active_tasks_list if not getattr(t, "parent", None)] or active_tasks_list
    for task in top_tasks[:MAX_ACTIVE_TASK_PREVIEW]:
        progress = ""
        if children_progress is not None and getattr(task, "children", None):
            try:
                progress = children_progress(task.children, all_statuses)
            except Exception:
                progress = ""
        title_text = _truncate_text(str(getattr(task, "title", task.dir_name)), 48)
        assignee = getattr(task, "assignee", "") or "-"
        lines.append(
            f"  - `{task.dir_name}/` ({task.status}){progress} {title_text} @{assignee}"
        )
    if len(top_tasks) > MAX_ACTIVE_TASK_PREVIEW:
        omitted = len(top_tasks) - MAX_ACTIVE_TASK_PREVIEW
        lines.append(
            f"  - ... (+{omitted} more; run `python3 ./.trellis/scripts/task.py list --mine`)"
        )

    if journal_rel:
        warn_suffix = " [!] approaching limit" if journal_lines > int(max_journal_lines * 0.9) else ""
        lines.append(
            f"- Journal: `{journal_rel}` ({journal_lines} / {max_journal_lines} lines){warn_suffix}"
        )
    else:
        lines.append("- Journal: (none)")

    lines.append("")
    lines.extend(current_task_lines)
    lines.append("")

    lines.append("## Spec Indexes (按需读取)")
    if spec_indexes:
        for index_path in spec_indexes:
            lines.append(f"- `{index_path}`")
    else:
        lines.append("- (no spec index.md found)")
    lines.append("")

    lines.extend(
        [
            "## Workflow & On-Demand Loading",
            "- 阶段流转：Phase 1 Plan（需求澄清/规划产物/评审确认）→ Phase 2 Execute（实施/质量检查）→ Phase 3 Finish（沉淀 Spec/提交/收尾）。",
            "- 实施读取顺序：`implement.jsonl` / `check.jsonl` → `prd.md` → `design.md` → `implement.md`。",
            "- 完整规范按需阅读 `.trellis/workflow.md`；需初始化/刷新上下文或查询阶段细则，可使用 `/trellis-start` 技能或运行 `python3 ./.trellis/scripts/get_context.py`（支持 `--mode packages` / `--mode phase --step <X.Y>`）。",
            "</trellis-session-context>",
        ]
    )

    return _enforce_byte_budget("\n".join(lines), MAX_BRIEF_BYTES)


def _enforce_byte_budget(text: str, max_bytes: int) -> str:
    """确保最终简报 UTF-8 字节数不超过预算上限，超限时按行优雅截断。"""
    encoded = text.encode("utf-8")
    if len(encoded) <= max_bytes:
        return text

    closing_tag = "\n...(truncated to fit SessionStart budget)\n</trellis-session-context>"
    budget = max(256, max_bytes - len(closing_tag.encode("utf-8")))
    kept_lines: list[str] = []
    used = 0
    for line in text.splitlines():
        if line.strip() == "</trellis-session-context>":
            continue
        piece = (line + "\n").encode("utf-8")
        if used + len(piece) > budget:
            break
        kept_lines.append(line)
        used += len(piece)

    return "\n".join(kept_lines).rstrip() + closing_tag


def main() -> int:
    """Hook 主入口：全程异常兜底，绝不阻塞 Antigravity 会话启动。"""
    _configure_utf8_streams()

    try:
        # 无论是否跳过，先安全消费 stdin，避免上游管道提前收到 SIGPIPE
        hook_input = _read_stdin_payload()

        if _is_disabled_by_env():
            _emit_empty()
            return 0

        # 脚本位于 <repo>/.agents/hooks/trellis_session_start.py，向上三级即仓库根目录
        repo_root = Path(__file__).resolve().parent.parent.parent
        trellis_dir = repo_root / ".trellis"
        if not trellis_dir.is_dir():
            _emit_empty()
            return 0

        # 隔离采集阶段可能触发的第三方/common 杂音输出，确保 stdout/stderr 绝对干净
        sink_out = io.StringIO()
        sink_err = io.StringIO()
        with contextlib.redirect_stdout(sink_out), contextlib.redirect_stderr(sink_err):
            brief = _collect_brief(repo_root, trellis_dir, hook_input)

        if not brief.strip():
            _emit_empty()
            return 0

        _emit_system_message(brief)
        return 0
    except Exception:
        # 任何未预期异常统一降级为空注入并返回 exit 0
        try:
            _emit_empty()
        except Exception:
            pass
        return 0


if __name__ == "__main__":
    sys.exit(main())
