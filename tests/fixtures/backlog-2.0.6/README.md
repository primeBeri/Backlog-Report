# backlog CLI fixtures: backlog.md 2.0.6

Recorded with **backlog.md 2.0.6** (`backlog --version` → `2.0.6`, npm's latest on 2026-12-26) by `scripts/record-fixtures.mjs`, on Windows x64, from scratch projects under `C:\temp\rec-206` (never in this repository). 2.0.6 and 1.57.4 were each installed into their own prefix.

```sh
node scripts/record-fixtures.mjs --cli C:/temp/backlog-206/node_modules/backlog.md/cli.js --legacy-cli C:/temp/backlog-1/node_modules/backlog.md/cli.js --dir C:/temp/rec-206
```

The files, their names and the scenario are those of [../backlog-2.0.0/README.md](../backlog-2.0.0/README.md), which describes each one. Nothing here is hand-made. The *derived* `upgrade.legacy-data.stderr` exists in the 2.0.0 set only.

## What differs from 2.0.0

Compared file by file, after replacing times and scratch paths:

| | 2.0.0 | 2.0.6 | Since |
| --- | --- | --- | --- |
| Task views and list entries | – | **added** `isBlocked`: an unfinished task with an unfinished, missing or ambiguous dependency (the mod does not read it; TASK-52) | 2.0.4 |
| Task views and list entries | – | **added** `openQuestionCount`: unanswered questions only (the mod reads `questions[]`) | 2.0.5 |
| Upgrade notice | `Updated Backlog instructions: AGENTS.md` | `Updated Backlog instructions in AGENTS.md.` | 2.0.4 |

Everything else is the same: `schemaVersion` 2, `task edit --help`, the refusals, the lock message, workspaces, the watch framing and exit codes. 2.0.5, recorded the same way on the same day, gives exactly 2.0.6's output.

## Changes to the recorder (TASK-51)

- From 2.0.4 the CLI locks a task and rechecks it before writing, so more of a set of parallel edits can land. The recorder now repeats the race until one edit is refused, and fails if none is in 10 rounds. This run needed one round: 1 landed, 7 were refused.
- It waits just over a second before it creates the workspace's `shop` task, so the two BACK-1 have different `createdAt` seconds. The selection tests rely on `shop`'s being the newer.
