# backlog CLI fixtures: backlog.md 2.1.1

Recorded with **backlog.md 2.1.1** (`backlog --version` → `2.1.1`, npm's latest on 2026-12-28) by `scripts/record-fixtures.mjs`, on Windows 11, from scratch projects (never in this repository). 2.1.1, 2.1.0 and 1.57.4 were each installed into their own prefix.

```sh
node scripts/record-fixtures.mjs --cli <2.1.1 prefix>/node_modules/backlog.md/cli.js --legacy-cli <1.57.4 prefix>/node_modules/backlog.md/cli.js --dir <new, empty scratch folder>
```

The files, their names and the scenario are those of [../backlog-2.0.0/README.md](../backlog-2.0.0/README.md), which describes each one. Nothing here is hand-made.

## What differs from 2.1.0

Compared file by file with 2.1.0 recorded the same day on the same machine, after replacing times and scratch paths. Of 94 files, 22 differ, all for one reason: 2.1.1 gives each record a revision.

- Task views have a new field, `revision`, a string of 12 hexadecimal digits. The task list and the watch do not have it.
- `task edit` prints a second line, `Revision: <value>`, after `Updated task …`.

`task edit --help` adds one flag, `--revision <revision>`, which refuses the edit if the record has changed since that revision. The mod does not use the field or the flag yet.

Seen in a scratch project and not recorded: when a task file has a damaged header, `task list --json` still exits 0 with valid JSON and leaves that task out, with a warning on stderr. `task <id> --json` for that task exits 1 with the reason.
