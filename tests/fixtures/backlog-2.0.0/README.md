# backlog CLI fixtures: backlog.md 2.0.0

Recorded with **backlog.md 2.0.0** (`backlog --version` → `2.0.0`, the newest 2.0.x on npm on 2026-12-20) by `scripts/record-fixtures.mjs`, on Windows x64, from scratch projects under `C:\temp\backlog-fixtures-2.0.0` (never in this repository: 2.x upgrades any 1.x project it touches). Each scratch project was a git repository with a commit before its first backlog command. 2.0.0 was installed into its own prefix (`npm install -g backlog.md@2.0.0 --prefix C:\temp\backlog-2`) and run as `node <prefix>\node_modules\backlog.md\cli.js`; the global `backlog` stayed 1.57.4.

```sh
node scripts/record-fixtures.mjs --cli C:/temp/backlog-2/node_modules/backlog.md/cli.js --legacy-cli <1.57.4 cli.js> --dir C:/temp/backlog-fixtures-2.0.0
```

The script replays the 1.57.4 scenario (the same three tasks, BACK-1's notes in one `--append-notes` call, the same edits), so the files the main suites use have the same names and content in both folders apart from what 2.0 changed. Nothing is hand-made except the one file marked *derived*. Timestamps the CLI writes (`createdAt`, `updatedAt`, `workflowHistory[].at`, question times) are from 2026-12-20, two days after the hand-written log lines of 2026-12-18.

## What differs from 1.57.4

| | 1.57.4 | 2.0.0 |
| --- | --- | --- |
| `schemaVersion` | 1 | **2** on every JSON output; the `kind` + `task` / `tasks` envelope and every field the mod reads keep their names and shapes |
| Task fields | `project` | `project` removed from task views; **added** `needsFeedback`, `questions[]`, `workflowHistory[]`, `decisions`, `resolvedDecisions`, `decisionNotices`, `readiness`, `isReady` |
| Move to Done with open AC | accepted (exit 0) | **refused**, exit 1: `Unchecked acceptance criteria: 3, 4, 5. Check them with --check-ac 3,4,5 or use --force to finish anyway.` (`edit.done-with-open-ac.*`) |
| Move to Done with open DoD items (B7) | accepted | **accepted** too (exit 0, `edit.done-with-open-dod.*`, `task.BACK-4.done-open-dod.json`), although 2.0's docs say otherwise: the pane is the only reminder |
| `--check-ac 1,3` | checks #1 only (leading integer), exit 0 | checks #1 and #3 |
| Two edits at once | no lock: one write can be lost | **file lock**: the loser exits 1 with `Edit failed: BACK-2 is being modified by another process; retry if appropriate.` (`edit.locked.*`; 6 parallel edits: 1 landed, 5 refused) |
| Global `--project <id>` before `task` | `error: unknown option '--project'` | selects a workspace project; `--project` after `task edit` is an unknown option. An unknown id: `Unknown project "nope". Use --project . for the workspace root.` |
| Unknown edit flag | `error: unknown option '--no-such-flag'` … `Run with --help to see accepted fields and examples.` | the same first two lines, then `Run with --help to see arguments, options, and examples.` |
| Archiving a finished task (B8) | stays in `task list` | moves to `backlog/completed/` and leaves `task list` (`task-list.back-3-archived.json`); `task <id> --json` still reads it, with `archived: true` (`task.BACK-3.completed-archived.json`) |
| First command in a 1.x project | – | upgrades the project in place and says so on stderr (`upgrade.first-command.stderr`, `upgrade.legacy-data.stderr`) |
| Unknown task | `Task BACK-99 not found. Task lookups read only the local working copy; …` | `Task BACK-99 not found. Run 'backlog task list' or 'backlog search <query>' to check task IDs and their branches.` |

Unchanged: "No Backlog.md project found" and its exit code 1, the out-of-range AC refusal (`No changes were applied.`), and the watch framing (back-to-back pretty-printed JSON values on stdout, nothing on stderr in a normal project).

## The 1.57.4 scenario (same names as `../backlog-1.57.4/`)

| File | State |
| --- | --- |
| `task.BACK-1.json` | In Progress, high, 2 of 5 AC, the same implementation notes as the 1.57.4 file, `workflowHistory` with the move to In Progress |
| `task.BACK-1.after-check-ac-3.json` | After `--check-ac 3 --append-notes "- [2026-12-18 14:30] working · Password is masked — input type=password"`: 3 of 5 |
| `task.BACK-1.done.json` | After `--check-ac 3 --check-ac 4 --check-ac 5 --final-summary "…" -s Done`: 5 of 5, its own `dependencyGraph` node `completed: true`, same notes |
| `task.BACK-2.json`, `task.BACK-3.json` | To Do with no AC; In Progress with 0 of 1 AC |
| `task.BACK-3.done-no-summary.json` | Done with no final summary. 2.0 refuses Done with the AC open, so this edit also checked AC #1 (1.57.4's file has it open) |
| `task-list.none-in-progress.json`, `task-list.one-in-progress.json`, `task-list.several-in-progress.json`, `task-list.back-1-done.json` | As in 1.57.4 (BACK-3 is 1 / 1 in the Done list) |
| `watch.raw`, `watch.stderr` | Three values: the list, then after the `--check-ac 3` edit, then after `task edit BACK-3 -s "To Do"` (recorded in a copy of the project, so BACK-1's notes stay as recorded for the Done files). stderr empty |
| `edit.check-ac-out-of-range.*`, `edit.unknown-task.*`, `task.unknown.*`, `edit.done-with-open-ac.*`, `edit.unknown-flag.*`, `no-project.*` | The refusals above |

## 2.0-only cases

| Files | What |
| --- | --- |
| `edit.locked.*` | The file-lock refusal (B4) |
| `global.unknown-option.*` | `--project shop` in a project with no workspace: `Unknown project "shop"…` |
| `task.BACK-3.completed-archived.json`, `task-list.back-3-archived.json` | B8: BACK-3 archived after Done |
| `task.BACK-4.json` | In Progress with Definition of Done items: `Tests pass` inherited from the project default (`definition_of_done` in `backlog/config.yml`; `config set definitionOfDone` is refused in 2.0.0) and its own `Docs updated` |
| `task.BACK-4.question.json`, `task-list.needs-feedback.json` | One unanswered question (`questions[0].answer: null`), `needsFeedback: true` in the view and the list |
| `task.BACK-4.two-questions.json`, `task.BACK-4.one-answered.json`, `task.BACK-4.answered.json`, `task-list.questions-answered.json` | A second question; the first answered (`answer: { body, createdAt, author }`); both answered (`needsFeedback: false`) |
| `edit.done-with-open-dod.*`, `task.BACK-4.done-open-dod.json` | B7: AC all checked, DoD #2 open, Done accepted |
| `task.BACK-5.no-dod.json` | Created with `--no-dod-defaults`: no DoD items |
| `workspace.root.task-list.json` | A two-project workspace root (`workspace add shop`): entries carry `project` (`.` or `shop`), `treePath` and `projectName`; BACK-1 exists in both |
| `workspace.root.task.BACK-1.*` | `task BACK-1 --json` at the root: exit 1, `Task BACK-1 exists in multiple projects (., shop). Pass --project <project> to choose one.` |
| `workspace.root.task.BACK-2.*` | An id unique to one project reads without `--project` (exit 0) |
| `workspace.root.edit.*` | A bare `task edit` at the root: exit 1, `Choose a project with --project <project> (or --project . for this workspace root).` |
| `workspace.shop.task.BACK-1.json`, `workspace.dot.task.BACK-1.json`, `workspace.shop.edit.*`, `workspace.shop.task.BACK-1.after-edit.json` | `--project shop` / `--project .` before `task`: read and edited. The task view has no `project` or `projectName`: only list entries carry them |
| `workspace.unknown-project.*` | An unknown `--project` id |
| `workspace.root.watch.raw`, `workspace.root.watch.stderr` | The watch at the root across a `--project shop` edit; stderr empty |
| `accidental.*`, `upgrade.first-command.stderr` | **B3, the accidental workspace root**: a 1.57.4 project whose `config.yml` has `projects: ["src"]` with an existing `src/` folder. Its first 2.0 command upgrades it (`Updated Backlog instructions: AGENTS.md`) and from then on every command warns `Cannot read project src. No Backlog project configuration at …\src.` on stderr (the watch about once a second, `accidental.watch.stderr`). List entries carry `project: "."`; `task BACK-1 --json` and a bare `task edit` are refused; `--project .` before `task` works (`accidental.dot.*`) |
| `upgrade.legacy-data.stderr` | *Derived* from the review's 2.0.0 probe of 2026-12-20 (`Backlog-Report-evidence/fixtures-2.0.0`): the notice when the upgrade also moves data (`Upgraded Backlog 1.x data in …: 2 records and config.`), with the scratch path replaced by `C:\temp\legacy`. This run's legacy project had no data to move, so it printed only the instructions line |
