# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

v0.1.0 (milestone m-0) and v0.2.0 (milestone m-1) are released for backlog.md 1.57.4 only. v0.3.0 (milestone m-2, "Backlog.md 2.0 support, DoD, workspaces") is released (2026-12-20, TASK-27) and supports backlog.md 1.57.4 and 2.0 side by side. Its scope is decision-9 (the user's answers D1–D9 to [Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md](Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md)); its design choices are decision-10 to decision-12 and the v0.3 amendments to decisions 3, 4, 6, 7 and 8, all accepted (decision-2 is superseded by decision-10). v0.4.0 (milestone m-3, "v0.4: several tasks and polish") is built on branch feat/v0.4 and waits for release (TASK-43): TASK-39 to TASK-42, the TASK-25 spike, its follow-up TASK-50 and TASK-51 (tested with backlog.md 2.0.6) are Done. Its design choices are decision-13 to decision-17, all accepted. TASK-44 to TASK-49 (README screenshot, GitHub topics, catalogue listings) come after the release. This repository's own Backlog.md data moved to 2.0 with TASK-38. The spec is [PRD Backlog Task Report pane for Claude Code.md](PRD%20Backlog%20Task%20Report%20pane%20for%20Claude%20Code.md); the CLI differences are in [tests/fixtures/backlog-1.57.4/README.md](tests/fixtures/backlog-1.57.4/README.md) and in the READMEs of [tests/fixtures/backlog-2.0.0](tests/fixtures/backlog-2.0.0/README.md) and [tests/fixtures/backlog-2.0.6](tests/fixtures/backlog-2.0.6/README.md). The real mods API shapes and the test approach are in Backlog doc-1.

## Commands

Requires Node 20+ and Claude Code 2.1.353 or later (`claude` on PATH). Run `npm install` once.

- **Build:** `npm run build`: checks the generated fixtures are current, type-checks with `tsc` (TypeScript 7, `noEmit`; the engine loads the `.ts` sources directly; needs `.claude-plugin/types/`, see Layout), checks the adapter boundary and runs `claude plugin validate .`.
- **Test:** `npm test`: runs every `tests/**/*.test.ts(x)` with `claude plugin test .`. There is no single-test filter; put a focused test in its own file while working if needed.
- **Fixtures:** after changing anything under `tests/fixtures/backlog-<version>/`, run `npm run fixtures` to regenerate `tests/fixtures/fixtures.generated.ts` (tests cannot read files). To record a new 2.x set, use `scripts/record-fixtures.mjs --cli <2.x cli.js> --dir <scratch folder under C:\temp>` (it refuses folders in or above this repository).
- **Try it live:** `claude --plugin-dir .` in a Backlog.md project; in Git Bash set `MSYS_NO_PATHCONV=1` for headless `claude -p "/report"`.

## Layout

- `.claude-plugin/plugin.json`: the manifest (`engines` pins the minimum Claude Code); `types/index.d.ts`: the `$.state` contract.
- `hooks/register.tsx`: **the adapter**, the only module that imports `claude-code` or uses `$`, `h` or JSX (enforced by `scripts/check-adapter.mjs`).
- `hooks/lib/*.ts`: pure modules (parser, view model, edit args, selection, CLI client and watcher over injected functions, pane tree as plain nodes).
- `tests/support/fake-backlog.ts`: the fake `backlog` CLI. The test environment has no processes, so it answers the mod's `process.run` / `process.spawn` calls by argv from recorded fixtures and records every argv. `createFakeBacklog(version)` behaves as 1.57.4 or a 2.x version (lock, Done refusal, comma `--check-ac`, global `--project`, workspace roots); `forEachCli` in `tests/support/session.ts` runs a suite once per recorded version.
- `tests/fixtures/backlog-1.57.4/`, `backlog-2.0.0/` and `backlog-2.0.6/`: the recorded CLI output, each with a README of what was recorded and how; the generated file keys them `<version>/<file>`.
- `.claude-plugin/types/` (gitignored): the Claude Code API declarations `tsc` reads. Claude Code writes them each time it loads the mod in an interactive `claude --plugin-dir .` session; they are Anthropic's and are not committed. Without them `npm run build` skips the type check with a warning (`scripts/typecheck.mjs`).

## What is being built

**backlog-report**: a Claude Code mod (TypeScript, Claude Code mods API) that docks a "Task Report" pane showing the Backlog.md task Claude is currently working on: AC progress, current step, a "Needs you" banner and a running log. All report data lives in the Backlog.md task file, so it survives the session and is versioned in git.

Load the `plugin-authoring` skill before writing mod code: the mods API (`$.tool.register`, `$.ui.open`, `$.ui.status`, `$.ui.toast`, `prompt.compose`, `$.process`) is early access and changes between releases.

## Architecture (from the PRD)

Three parts, all redrawing from the task file rather than trusting in-memory state:

1. **`report_progress` tool**: inputs `taskId`, `step`, `note?`, `checkAc?` (AC numbers), `checkDod?` (DoD item numbers), `project?` (2.x workspace project), `state` (`working` | `blocked` | `awaiting-approval` | `done`). Translates into a single `backlog [--project <p>] task edit <id> --check-ac <n> [--check-ac <n> …] [--check-dod <n> …] --append-notes "…"` call (one flag per item: 1.57.4 reads `1,3` as 1 only; 2.0 reads both forms).
2. **Prompt section**: tells Claude to call `report_progress` at task start, at each AC met, when blocked, and on finish.
3. **Watcher + pane**: `backlog task list --json --watch` triggers refreshes; each refresh reads `backlog task <id> --json` and builds a view model for the pane. Must update within 2 s of a file change. Before any of this, one shared `backlog --version` decides the CLI profile (decision-10).

Keep pure functions separate from engine calls so they test without Claude Code:

- `parseLog(notes)`: extracts log entries from implementation notes.
- `toViewModel(taskJson)`: task JSON → pane view model.
- `buildEditArgs(report)`: tool input → CLI argument array.

All engine/mods-API calls go through one thin adapter module.

## Hard constraints

- **CLI only.** Never parse or write the Markdown task files directly; all reads use `backlog … --json`, all writes use `backlog task edit` so Backlog.md's own validation applies (e.g. an out-of-range AC index is refused). Done with AC open is version-specific: 1.57.4 accepts it, 2.0 refuses it unless `--force`; neither refuses Done with DoD items open. The mod never sets a task's status and never passes `--force`. The mod must not integrate through the Backlog.md MCP server, which is removed in the 2.0 line.
- **`--check-ac` / `--check-dod`**: always one flag per item. 1.57.4 reads `--check-ac 1,3` as #1 only; 2.0 reads the comma list too, but the mod never sends one.
- **`--project`**: backlog.md 2.x only, as the global selector **before** `task` (`backlog --project shop task edit …`), and only for a task whose list entry carries a project (decision-11). Never send `--project` to 1.57.4 in any position: there `task edit --project` rewrites the task's project field.
- **Log line format** in implementation notes: `- [YYYY-MM-DD HH:MM] <state> · <step> — <note>` (local time, for example `- [2026-12-18 14:05] working · Running tests`; see decision-1). Only lines matching this format appear in the log; hand-written notes must be ignored.
- **`schemaVersion`**: accept 1 with CLI major 1 and 2 with CLI major 2, nothing else (decision-10, superseding decision-2; authorised by decision-9). Any other major, or JSON whose schemaVersion does not match the major, shows a version error and draws no task data.
- **Active task selection**: the task in the configured "In Progress" status; if several, the one last set by `report_progress` or `/report <id>`; if none, the newer of the pin and the last active task's Done card (decision-6 as amended), else an empty state naming the command.
- **Coexistence with backlog-pane**: no shared state; this mod's command is `/report`, never `/backlog`.
- **No token cost**: drawing the pane must make no model calls.
- **Errors**: missing `backlog` on PATH, no Backlog.md project, or a failed watch each show a plain message plus a Retry button.
- **Surfaces**: terminal, desktop, VS Code and mobile; mobile and the desktop widget use a compact layout (banner, header, current step, stale hint), where an error is one line with no Retry button (TASK-42).

Target CLI: backlog.md 1.57.4 and backlog.md 2.0.x (tested with 2.0.0 and 2.0.6); the README names every tested version.

This repository's Backlog.md data is on backlog.md 2.0 (TASK-38, 2026-12-20) and the global `backlog` is 2.0.3. **Never run backlog.md 1.57.4 in this repository.** For 1.57.4 work (its fixtures and smoke test), install it into its own prefix (`npm install -g backlog.md@1.57.4 --prefix C:\temp\backlog-1`), call it by full path, and use scratch projects under `C:\temp`. A 1.x scratch project becomes 2.0 at the first 2.x command run in it, including the global `backlog`, so keep each one a git repository with a commit and call only the prefix-installed 1.57.4 there.

## Scope by release

- **v0.1** = the PRD's "Must" rows (FR-1 to FR-9), released as v0.1.0.
- **v0.2** = the Should rows FR-10 to FR-12 plus two risk mitigations (stale-report hint, log collapse), milestone m-1, for 1.57.4 only.
- **v0.3** = milestone m-2 (decision-9), released as v0.3.0: backlog.md 2.0 support alongside 1.57.4, FR-13 (Definition of Done, now Should), FR-14 rewritten for 2.0 workspaces (Should), FR-15 (questions raise Needs you, Should, read-only), FR-11 from `workflowHistory`, selection fixes, and the hardening of TASK-29 and TASK-30.
- **v0.4** = milestone m-3: the review's low-severity polish (TASK-39 log order, separator, fences and digests; TASK-40 re-read when the watch misses a change; TASK-41 non-npm Windows shims; TASK-42 compact errors), the TASK-25 spike and its follow-up TASK-50 ("Also needs you" lines for other reported tasks; the pane still follows one task), TASK-43 (release), and after the release TASK-44 to TASK-49 (README screenshot, GitHub topics, catalogue listings). Built; not yet released.
- Explicit non-goals: kanban/task editing, external tracker sync, multi-agent dashboards, cost meters, ETA.

## Testing

Test-first: write a failing test for each acceptance criterion in the PRD before implementing it. Tests run with `claude plugin test` against a **fake `backlog` CLI that returns recorded JSON**, so no real Backlog.md project is needed. The fake sits at the `$.process` boundary (`tests/support/fake-backlog.ts`), not on PATH. The main suites run against the 1.57.4, 2.0.0 and 2.0.6 fakes (`forEachCli`; 2.x-only tests use `testV2`); every 1.57.4 behaviour must stay as it was. Layers:

1. Unit tests on the pure functions (the bulk of the tests).
2. Mod tests: render the pane from seeded state and check the tree; call the tool and assert the CLI arguments sent to the fake process.
3. Manual smoke test on a real Backlog.md project before each release; see [Manual-Checks.md](Manual-Checks.md). v0.3 was checked in the terminal on 1.57.4 and on a prefix-installed 2.x, and in the desktop app on 1.57.4, while the global CLI was still 1.57.4. Terminal Claude gets another CLI for one scratch project through that project's `.claude/settings.local.json` `env.PATH`. The desktop app ignores that setting (Claude Code 2.1.353) and uses the global CLI, which is now 2.0.3: from v0.4 the desktop app can be checked on 2.x, and the 1.57.4 terminal check needs the prefix install above.

The test kit does not check a tool's output shape, and the API declarations say `result: unknown`. Since Claude Code 2.1.353, though, a plugin tool's `result` must be a string, an array of content blocks or undefined; anything else makes the call read as failed, although the edit has landed. Keep `report_progress`'s result a string; `tests/report-progress.test.ts` checks it.

<!-- BACKLOG.MD GUIDELINES START -->
<!-- backlog.md-instructions-version: 2.0.0 -->
## Backlog.md

This project uses Backlog.md for tasks (plans, acceptance criteria, Q&A), drafts, milestones, docs and project decisions.

- `backlog agent-instructions` — Start here for Backlog work.
- `backlog <command> --help` — Commands and options (record changes via CLI only).
<!-- BACKLOG.MD GUIDELINES END -->
