# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

v0.1.0 (milestone m-0) and v0.2.0 (milestone m-1) are released for backlog.md 1.57.4 only. v0.3.0 (milestone m-2, "Backlog.md 2.0 support, DoD, workspaces") is released (2026-12-20, TASK-27) and supports backlog.md 1.57.4 and 2.0 side by side. Its scope is decision-9 (the user's answers D1–D9 to [Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md](Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md)); its design choices are decision-10 to decision-12 and the v0.3 amendments to decisions 3, 4, 6, 7 and 8, all accepted (decision-2 is superseded by decision-10). v0.4.0 (milestone m-3, "v0.4: several tasks and polish") is released (2026-12-26, TASK-43) for backlog.md 1.57.4 and 2.0.x: TASK-39 to TASK-42, the TASK-25 spike, its follow-up TASK-50 and TASK-51 (tested with backlog.md 2.0.6) are Done. Its design choices are decision-13 to decision-17, all accepted. v0.4.1 (milestone m-4: backlog.md 2.1.x support, safe collapses and the fixes that could not wait) is released (2026-12-28, TASK-62) for backlog.md 1.57.4, 2.0.x and 2.1.x, and is the last release that supports 1.x: TASK-53 to TASK-61 and TASK-67 are Done, and the Windows smoke test passed ([Manual-Checks.md](Manual-Checks.md)), except that the desktop widget could not be checked, as that desktop version has no control to minimise the pane. Next come v0.5 (m-6: dropping backlog.md 1.x (TASK-84), the remaining fixes, collapsible sections, task details and a picker, TASK-79) and v0.6 (m-7: notifications and task context, TASK-83); their scope comes from [Review-2026-12-27-v0.4.md](Review-2026-12-27-v0.4.md). v0.4.0 and earlier cannot read backlog.md 2.1.x; the README says so and names a tested version in every install command. Outreach (TASK-45 to TASK-49, milestone m-5) waited for v0.4.1 at the user's decision and is no longer blocked by it; nothing is posted yet, and the drafted texts are in Backlog doc-3. TASK-44 (the README screenshot) is Done; TASK-46 (plugin directory) stays parked, as the directory accepts mods only from Verified organisations, and TASK-48 (awesome-claude-code) needs signs of use to cite first. This repository's own Backlog.md data moved to 2.0 with TASK-38. The spec is [PRD Backlog Task Report pane for Claude Code.md](PRD%20Backlog%20Task%20Report%20pane%20for%20Claude%20Code.md); the CLI differences are in [tests/fixtures/backlog-1.57.4/README.md](tests/fixtures/backlog-1.57.4/README.md) and in the READMEs of [tests/fixtures/backlog-2.0.0](tests/fixtures/backlog-2.0.0/README.md), [tests/fixtures/backlog-2.0.6](tests/fixtures/backlog-2.0.6/README.md), [tests/fixtures/backlog-2.1.0](tests/fixtures/backlog-2.1.0/README.md) and [tests/fixtures/backlog-2.1.1](tests/fixtures/backlog-2.1.1/README.md). The real mods API shapes and the test approach are in Backlog doc-1.

## Commands

Requires Node 20+ and Claude Code 2.1.353 or later (`claude` on PATH). Run `npm install` once.

- **Build:** `npm run build`: checks the generated fixtures are current, checks that the README, `plugin.json` and the outreach texts name the tested backlog.md versions (`scripts/check-versions.mjs`, which reads them from `hooks/lib/version.ts`), type-checks with `tsc` (TypeScript 7, `noEmit`; the engine loads the `.ts` sources directly; needs `.claude-plugin/types/`, see Layout), checks the adapter boundary and runs `claude plugin validate .`.
- **Test:** `npm test`: runs the version check, then every `tests/**/*.test.ts(x)` with `claude plugin test .`. There is no single-test filter; put a focused test in its own file while working if needed.
- **Fixtures:** after changing anything under `tests/fixtures/backlog-<version>/`, run `npm run fixtures` to regenerate `tests/fixtures/fixtures.generated.ts` (tests cannot read files). To record a new 2.x set, use `scripts/record-fixtures.mjs --cli <2.x cli.js> --dir <scratch folder under C:\temp>` (it refuses folders in or above this repository).
- **Try it live:** `claude --plugin-dir .` in a Backlog.md project; in Git Bash set `MSYS_NO_PATHCONV=1` for headless `claude -p "/report"`.

## Layout

- `hooks/register.tsx`: **the adapter**, the only module that imports `claude-code` or uses `$`, `h` or JSX (enforced by `scripts/check-adapter.mjs`).
- `.claude-plugin/types/` (gitignored): the Claude Code API declarations `tsc` reads. Claude Code writes them each time it loads the mod in an interactive `claude --plugin-dir .` session; they are Anthropic's and are not committed. Without them `npm run build` skips the type check with a warning (`scripts/typecheck.mjs`).

## What is being built

**backlog-report**: a Claude Code mod (TypeScript, Claude Code mods API) that docks a "Task Report" pane showing the Backlog.md task Claude is currently working on: AC progress, current step, a "Needs you" banner and a running log. All report data lives in the Backlog.md task file, so it survives the session and is versioned in git.

Load the `plugin-authoring` skill before writing mod code: the mods API (`$.tool.register`, `$.ui.open`, `$.ui.status`, `$.ui.toast`, `prompt.compose`, `$.process`) is early access and changes between releases.

## Hard constraints

- **CLI only.** Never parse or write the Markdown task files directly; all reads use `backlog … --json`, all writes use `backlog task edit` so Backlog.md's own validation applies (e.g. an out-of-range AC index is refused). Done with AC open is version-specific: 1.57.4 accepts it, 2.x refuses it unless `--force`. Done with DoD items open is accepted by 1.57.4 and 2.0.x, and refused from 2.1.0 on unless `--force`. The mod never sets a task's status and never passes `--force`. The mod must not integrate through the Backlog.md MCP server, which is removed in the 2.0 line.
- **`--check-ac` / `--check-dod`**: always one flag per item. 1.57.4 reads `--check-ac 1,3` as #1 only; 2.0 reads the comma list too, but the mod never sends one.
- **`--project`**: backlog.md 2.x only, as the global selector **before** `task` (`backlog --project shop task edit …`), and only for a task whose list entry carries a project (decision-11). Never send `--project` to 1.57.4 in any position: there `task edit --project` rewrites the task's project field.
- **Log line format** in implementation notes: `- [YYYY-MM-DD HH:MM] <state> · <step> — <note>` (local time, for example `- [2026-12-18 14:05] working · Running tests`; see decision-1). Only lines matching this format appear in the log; hand-written notes must be ignored.
- **`schemaVersion`**: accept 1 from 1.x, 2 from 2.0.x and 3 from 2.1.0 onward, nothing else (decision-10 as amended by TASK-53). Any other major, or JSON whose schemaVersion does not match the CLI's version, shows a version error and draws no task data.
- **Active task selection**: the task in the configured "In Progress" status; if several, the one last set by `report_progress` or `/report <id>`; if none, the newer of the pin and the last active task's Done card (decision-6 as amended), else an empty state naming the command.
- **Coexistence with backlog-pane**: no shared state; this mod's command is `/report`, never `/backlog`.
- **No token cost**: drawing the pane must make no model calls.
- **Text safety** (TASK-57): the engine refuses a whole drawing that holds a control character, so text is cleaned (`hooks/lib/clean.ts`) where it enters the mod and again where it is drawn.
- **Reads** (TASK-60): 20 seconds, because backlog.md 2.x can spend 10 on its own `git fetch`. A late read keeps the task on show and says that it may be out of date.
- **Task IDs and CLI lookup** (TASK-61, TASK-67): a task ID's form is checked before any CLI call (`hooks/lib/task-ref.ts`); on Windows, only a CLI found through PATH counts (decision-8, decision-15).
- **Errors**: missing `backlog` on PATH, no Backlog.md project, or a failed watch each show a plain message plus a Retry button.
- **Surfaces**: terminal, desktop, VS Code and mobile; mobile and the desktop widget use a compact layout (banner, header, current step, stale hint), where an error is one line with no Retry button (TASK-42).

Target CLI: backlog.md 1.57.4, 2.0.x (tested with 2.0.0 and 2.0.6) and 2.1.x (tested with 2.1.0 and 2.1.1); the README names every tested version. To add one, record its fixtures, then change `hooks/lib/version.ts`; `npm test` names the texts that still have to follow.

**Support policy (decision-18):** support the JSON schemaVersion that npm's latest backlog.md emits and the one before it, each tested on its newest release. A new one can be added in any release; an old one is dropped only in a minor release (0.x), never in a patch. v0.4.1 therefore supports schemaVersions 1, 2 and 3, and v0.5 is to drop 1 (backlog.md 1.x, TASK-84). Until TASK-84 is done, every 1.57.4 rule in this file holds.

This repository's Backlog.md data is on backlog.md 2.0 (TASK-38, 2026-12-20) and the global `backlog` is 2.1.1. **Never run backlog.md 1.57.4 in this repository**; v0.4.1 was built with 2.0.6 only here, called by full path from its own prefix (`C:\temp\backlog-206`). For 1.57.4 work (its fixtures and smoke test), install it into its own prefix (`npm install -g backlog.md@1.57.4 --prefix C:\temp\backlog-1`), call it by full path, and use scratch projects under `C:\temp`. A 1.x scratch project becomes 2.0 at the first 2.x command run in it, including the global `backlog`, so keep each one a git repository with a commit and call only the prefix-installed 1.57.4 there.

## Scope by release

- Explicit non-goals: kanban/task editing, external tracker sync, multi-agent dashboards, cost meters, ETA.

## Testing

Test-first: write a failing test for each acceptance criterion in the PRD before implementing it. Tests run with `claude plugin test` against a **fake `backlog` CLI that returns recorded JSON**, so no real Backlog.md project is needed. The fake sits at the `$.process` boundary (`tests/support/fake-backlog.ts`), not on PATH. The main suites run against the 1.57.4, 2.0.0, 2.0.6, 2.1.0 and 2.1.1 fakes (`forEachCli`; 2.x-only tests use `testV2`); every 1.57.4 behaviour must stay as it was. Layers:

1. Unit tests on the pure functions (the bulk of the tests).
2. Mod tests: render the pane from seeded state and check the tree; call the tool and assert the CLI arguments sent to the fake process.
3. Manual smoke test on a real Backlog.md project before each release, written to [Manual-Checks.md](Manual-Checks.md) (now the v0.4.1 smoke test; the v0.4 one is in the `v0.4.0` tag: `git show v0.4.0:Manual-Checks.md`). v0.3 was checked in the terminal on 1.57.4 and on a prefix-installed 2.x, and in the desktop app on 1.57.4, while the global CLI was still 1.57.4. Terminal Claude gets another CLI for one scratch project through that project's `.claude/settings.local.json` `env.PATH`. The desktop app ignores that setting (Claude Code 2.1.353) and uses the global CLI, now 2.x: from v0.4 the desktop app can be checked on 2.x, and the 1.57.4 terminal check needs the prefix install above.

The test kit does not check a tool's output shape, and the API declarations say `result: unknown`. Since Claude Code 2.1.353, though, a plugin tool's `result` must be a string, an array of content blocks or undefined; anything else makes the call read as failed, although the edit has landed. Keep `report_progress`'s result a string; `tests/report-progress.test.ts` checks it.

<!-- BACKLOG.MD GUIDELINES START -->
<!-- backlog.md-instructions-version: 2.0.0 -->
## Backlog.md

This project uses Backlog.md for tasks (plans, acceptance criteria, Q&A), drafts, milestones, docs and project decisions.

- `backlog agent-instructions` — Start here for Backlog work.
- `backlog <command> --help` — Commands and options (record changes via CLI only).
<!-- BACKLOG.MD GUIDELINES END -->

<!-- groma:start -->
<!-- groma-instructions-version: 2.0.0 -->
## Architecture map (Groma)

This map covers the project's parts, files, connections, and flows. It can be incomplete or out of date; then the code is right.

- Before searching code for structure, flows, or where changes go, use a separate shell call to run alone (no pipe or chain): `groma view --plain`.
- That starts at the top level; open any listed system, container, group, part, or flow with `groma view <id> --plain`.
- See a file's part and connections with `groma view <path> --plain`.
- Skip it for local edits in known files or unrelated work.
- Change `groma/` only with the `groma` CLI (see `groma agent-instructions`).
<!-- groma:end -->
