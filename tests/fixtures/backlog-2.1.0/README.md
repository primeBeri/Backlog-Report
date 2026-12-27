# backlog CLI fixtures: backlog.md 2.1.0

Recorded with **backlog.md 2.1.0** (`backlog --version` → `2.1.0`, npm's latest on 2026-12-27) by `scripts/record-fixtures.mjs`, on Linux x64, from scratch projects (never in this repository). 2.1.0 and 1.57.4 were each installed into their own prefix.

```sh
node scripts/record-fixtures.mjs --cli <2.1.0 prefix>/lib/node_modules/backlog.md/cli.js --legacy-cli <1.57.4 prefix>/lib/node_modules/backlog.md/cli.js --dir <new, empty scratch folder>
```

The files, their names and the scenario are those of [../backlog-2.0.0/README.md](../backlog-2.0.0/README.md), which describes each one. Nothing here is hand-made. The *derived* `upgrade.legacy-data.stderr` exists in the 2.0.0 set only.

## What differs from 2.0.6

Compared file by file with 2.0.6 recorded the same day on the same machine, after replacing times and scratch paths:

| | 2.0.6 | 2.1.0 |
| --- | --- | --- |
| Every JSON output, the watch included | `schemaVersion` 2 | `schemaVersion` **3** |
| `questions[]` in task views | `answer`: an object, or `null` while open | **`answers`**: a list of `{index, body, createdAt, author}`, empty while open. A question can have several answers, and the first one closes it |
| `workflowHistory[]` in task views | – | **added** `author` (`null` here; the mod does not read it) |
| Move to Done with DoD items open | accepted | **refused** unless `--force` (`edit.done-with-open-dod.*`), as with AC open |

`task edit --help` renames `--comment-author` to `--author`. Everything else is the same: the other refusals, the lock message, workspaces, the upgrade notice, the watch framing and exit codes.

With AC and DoD items open together, 2.1.0 names both in one refusal. No file holds that text: it was seen in a scratch project (2026-12-27) and the fake CLI repeats it.

## Change to the recorder (TASK-53, TASK-54)

`task.BACK-4.done-open-dod.json` is a Done task with one DoD item open. 2.1.0 refuses that move, so the recorder keeps the refusal and then repeats the edit with `--force`, as a person would (`edit.done-with-open-dod-forced.*`, in this set only). Only the recorder does this: the mod never passes `--force` and never sets a status.
