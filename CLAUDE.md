# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Pre-implementation. The only source of truth so far is [PRD Backlog Task Report pane for Claude Code.md](PRD%20Backlog%20Task%20Report%20pane%20for%20Claude%20Code.md). There is no package manifest, build script or test suite yet, and the folder is not a git repository. When scaffolding, add the real build/test commands to this file.

## What is being built

**backlog-report**: a Claude Code mod (TypeScript, Claude Code mods API) that docks a "Task Report" pane showing the Backlog.md task Claude is currently working on: AC progress, current step, a "Needs you" banner and a running log. All report data lives in the Backlog.md task file, so it survives the session and is versioned in git.

Load the `plugin-authoring` skill before writing mod code: the mods API (`$.tool.register`, `$.ui.open`, `$.ui.status`, `$.ui.toast`, `prompt.compose`, `$.process`) is early access and changes between releases.

## Architecture (from the PRD)

Three parts, all redrawing from the task file rather than trusting in-memory state:

1. **`report_progress` tool**: inputs `taskId`, `step`, `note?`, `checkAc?` (AC numbers), `state` (`working` | `blocked` | `awaiting-approval` | `done`). Translates into a single `backlog task edit <id> --check-ac … --append-notes "…"` call.
2. **Prompt section**: tells Claude to call `report_progress` at task start, at each AC met, when blocked, and on finish.
3. **Watcher + pane**: `backlog task list --json --watch` triggers refreshes; each refresh reads `backlog task <id> --json` and builds a view model for the pane. Must update within 2 s of a file change.

Keep pure functions separate from engine calls so they test without Claude Code:

- `parseLog(notes)`: extracts log entries from implementation notes.
- `toViewModel(taskJson)`: task JSON → pane view model.
- `buildEditArgs(report)`: tool input → CLI argument array.

All engine/mods-API calls go through one thin adapter module.

## Hard constraints

- **CLI only.** Never parse or write the Markdown task files directly; all reads use `backlog … --json`, all writes use `backlog task edit` so Backlog.md's own validation applies (e.g. an out-of-range AC index is refused; note 1.57.4 does **not** refuse Done while AC are open, see tests/fixtures/backlog-1.57.4/README.md). The mod must not integrate through the Backlog.md MCP server, which is removed in the 2.0 line.
- **Log line format** in implementation notes: `- [YYYY-MM-DD HH:MM] <state> · <step> — <note>` (local time, for example `- [2026-12-18 14:05] working · Running tests`; see decision-1). Only lines matching this format appear in the log; hand-written notes must be ignored.
- **`schemaVersion`**: the JSON is expected at `schemaVersion: 1`, the value backlog.md 1.57.4 emits (decision-2; the PRD said 2). On any other version, 2 included, show a version error and draw no task data.
- **Active task selection**: the task in the configured "In Progress" status; if several, the one last set by `report_progress` or `/report <id>`; if none, an empty state naming the command.
- **Coexistence with backlog-pane**: no shared state; this mod's command is `/report`, never `/backlog`.
- **No token cost**: drawing the pane must make no model calls.
- **Errors**: missing `backlog` on PATH, no Backlog.md project, or a failed watch each show a plain message plus a Retry button.
- **Surfaces**: terminal, desktop, VS Code and mobile; mobile uses a compact layout (header, banner, current step).

Target CLI: backlog.md 1.57.4 on npm (pin the tested version in the README).

## Scope by release

- **v0.1** = the PRD's "Must" rows (FR-1 to FR-9). Do not build Should/Could items (status line, elapsed time, Done card, Definition of Done, workspaces) until v0.1's acceptance criteria pass.
- Explicit non-goals: kanban/task editing, external tracker sync, multi-agent dashboards, cost meters, ETA.

## Testing

Test-first: write a failing test for each acceptance criterion in the PRD before implementing it. Tests run with `claude plugin test` against a **fake `backlog` CLI that returns recorded JSON**, so no real Backlog.md project is needed. Layers:

1. Unit tests on the pure functions (the bulk of the tests).
2. Mod tests: render the pane from seeded state and check the tree; call the tool and assert the CLI arguments sent to the fake process.
3. Manual smoke test on a real Backlog.md project (terminal and desktop) before each release.

<!-- BACKLOG.MD GUIDELINES START -->
<!-- backlog.md-instructions-version: 1.57.4 -->
<CRITICAL_INSTRUCTION>

## Backlog.md Workflow

This project uses Backlog.md for task and project management.

**At the beginning of each conversation in this project, run `backlog instructions overview` before answering or taking action. Re-read it only if you have not read it yet in the current conversation.**

Use the overview to decide whether to search, read, create, or update Backlog tasks.

Before task lifecycle actions, read the matching detailed guide:
- `backlog instructions task-creation` before creating or splitting tasks
- `backlog instructions task-execution` before planning, changing status or assignee, adding a plan or implementation notes, or implementing task work
- `backlog instructions task-finalization` before checking acceptance criteria, writing final summaries, or moving tasks to terminal statuses

Use `backlog <command> --help` before running unfamiliar commands. Help shows options, fields, and examples.

Do not edit Backlog task, draft, document, decision, or milestone markdown files directly. Use the `backlog` CLI so metadata, relationships, and history stay consistent.

</CRITICAL_INSTRUCTION>
<!-- BACKLOG.MD GUIDELINES END -->
