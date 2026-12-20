# backlog CLI fixtures

Recorded with **backlog.md 1.57.4** (`backlog --version` → `1.57.4`, Windows x64 build) on 2026-12-18, from a throwaway project initialised with `backlog init Sample --defaults --task-prefix back`. Nothing here is hand-made except the two files marked *derived*.

The v0.2 files (marked *recorded 2026-12-19*) came from a second throwaway project set up the same way, with BACK-1's notes written in one `--append-notes` call so they match `task.BACK-1.json` exactly.

backlog.md 2.0.0's recordings and how they differ are in [../backlog-2.0.0/README.md](../backlog-2.0.0/README.md). Behaviours marked **1.57.4 only** below are not true of 2.0.

The fake `backlog` CLI in the tests replays these files by argv (see `tests/support/fake-backlog.ts`). They are turned into a TypeScript module by `npm run fixtures`, because the test environment cannot read files.

## Task JSON (`backlog task <id> --json`)

| File | State |
| --- | --- |
| `task.BACK-1.json` | In Progress, high priority, 2 of 5 AC checked. Implementation notes hold dated log lines, a hand-written line, a line with an invalid time (`25:61`), a line with an unknown state (`thinking`), a line with no note part, and a `blocked` line followed by a `working` line |
| `task.BACK-1.after-check-ac-3.json` | The same task after `task edit BACK-1 --check-ac 3 --append-notes "…"`: 3 of 5 AC |
| `task.BACK-2.json` | To Do, no AC, no notes |
| `task.BACK-3.json` | In Progress, 0 of 1 AC |
| `task.BACK-1.done.json` | Recorded 2026-12-19 (v0.2): the same task (same notes) after `--check-ac 3 --check-ac 4 --check-ac 5 --final-summary "…" -s Done`: 5 of 5 AC, `finalSummary` set, and its own `dependencyGraph` node `completed: true` |
| `task.BACK-3.done-no-summary.json` | Recorded 2026-12-19 (v0.2): BACK-3 after `-s Done` with no final summary: `finalSummary: null`, `completed: true` |
| `task.BACK-1.unknown-schema.json` | *Derived* from `task.BACK-1.json` with `schemaVersion` set to 99 |
| `task.TASK-2.dod.json` | Recorded 2026-12-20 (v0.3, TASK-23) in a separate scratch project with the default `task` prefix: `task create "Ship report" --ac "Report renders" --dod "Tests pass" --dod "Docs updated"`, then `task edit 2 -s "In Progress" --check-dod 1`. `definitionOfDone` has the same `{index, text, checked}` items as 2.0 |

## Task lists (`backlog task list --json`)

| File | In Progress |
| --- | --- |
| `task-list.none-in-progress.json` | none |
| `task-list.one-in-progress.json` | BACK-1 |
| `task-list.several-in-progress.json` | BACK-1 and BACK-3 |
| `task-list.back-1-done.json` | none: BACK-1 and BACK-3 Done, BACK-2 To Do (recorded 2026-12-19, v0.2) |
| `task-list.schema-2.json` | *Derived* from the one-in-progress list with `schemaVersion` set to 2 |

## Watch stream (`backlog task list --json --watch`)

`watch.raw` is stdout byte for byte: three complete, pretty-printed JSON values back to back (LF line endings, no separator beyond the newline): the initial list, then one after `task edit BACK-1 --check-ac 3 --append-notes …`, then one after `task edit BACK-3 -s "To Do"`. `watch.stderr` was empty. Values are not one per line, so the reader must parse complete JSON values.

## Errors (stdout, stderr, exit code)

| Files | Command |
| --- | --- |
| `no-project.task-list.*` | `backlog task list --json` outside any Backlog.md project: exit 1, stderr `No Backlog.md project found. Run \`backlog init\` to initialize.` |
| `no-project.task.*` | `backlog task BACK-1 --json` outside any project: same |
| `edit.done-with-open-ac.*` | `backlog task edit BACK-1 -s Done` with 3 of 5 AC open: **exit 0, `Updated task BACK-1`**. 1.57.4 does not refuse it (**1.57.4 only**: 2.0 refuses it unless `--force`) |
| `edit.check-ac-out-of-range.*` | `backlog task edit BACK-1 --check-ac 9`: exit 1, refused with `No changes were applied.` |
| `edit.unknown-task.*` | `backlog task edit BACK-99 --append-notes x`: exit 1 |
| `task.unknown.*` | `backlog task BACK-99 --json`: exit 1 |
| `edit.unknown-flag.*` | Recorded 2026-12-20 (v0.3): `backlog task edit BACK-1 --no-such-flag x`: exit 1, `error: unknown option '--no-such-flag'` |
| `global.unknown-option.*` | Recorded 2026-12-20 (v0.3): `backlog --project shop task list --json`: exit 1, `error: unknown option '--project'`. 1.57.4 has no global `--project`; its `task edit --project` sets the task's project field, so the mod never sends `--project` to 1.57.4 |

## Where 1.57.4 differs from the PRD and from 2.0

- **`schemaVersion` is 1** on every JSON output (`kind` is `task-list` or `task-view`); 2.0 emits 2. The mod expects 1 from CLI major 1 (decision-10, which supersedes decision-2).
- **No `workflowHistory`** (**1.57.4 only**): neither `task <id> --json` nor the task file holds one, so FR-11's elapsed time counts from the report log (decision-4). 2.0 has one.
- **The final status is visible as `completed`**: `task <id> --json` marks the task's own node in `dependencyGraph.nodes` `completed: true` once it is in the final status, whatever that status is named. The Done card (FR-12) reads it (decision-6).
- **Done is not refused while AC are open** (**1.57.4 only**): the CLI accepts the move. The refusals it does make (an AC index out of range, an unknown task) are recorded for the tool's error path. Neither version refuses Done with DoD items open.
- **No file lock** (**1.57.4 only**): two edits to one task at the same moment both exit 0 and one write can be lost; 2.0 refuses the second (`edit.locked.*` in the 2.0.0 set). The mod queues its own edits (TASK-30).
- **`--check-ac` takes one index per flag** (**1.57.4 only**: 2.0 also reads a comma list), not a comma list as the PRD's `--check-ac 1,3` suggests. 1.57.4 reads the leading integer of the value, so `--check-ac 1,3` checks #1 alone and still exits 0 with `Updated task`. Repeat the flag (`--check-ac 1 --check-ac 3`); `buildEditArgs` does, and the fake CLI reads the flag the same way. Found 2026-12-19 in a scratch project.
