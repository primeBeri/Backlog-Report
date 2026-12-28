---
id: doc-2
title: backlog.md releases reviewed
created_date: '2026-12-21T21:38:11Z'
updated_date: '2026-12-28T02:14:38Z'
---
Each backlog.md release reviewed for breaking changes or features that affect backlog-report. The weekly scheduled review (Sundays, Europe/London) reads the last row to decide whether a newer npm release needs reviewing, and adds a row per version it reviews.

Method: read the GitHub release notes; run scripts/record-fixtures.mjs with the new CLI and the previous one in scratch folders (never in this repository); compare the normalised output; run npm test with the new recordings swapped into the newest 2.x set's folder in tests/fixtures/ in a scratch copy of main and of any open feature branch; create Backlog tasks for what needs doing. If a release changes the JSON schemaVersion, apply the support policy in decision-18: add a task to support the new one, and a task in the next minor release to drop the oldest, so that two remain.

| Version | Released | Reviewed | Outcome | Tasks |
| --- | --- | --- | --- | --- |
| 2.0.0 | 2026-12-19 | 2026-12-20 | Breaking for 1.x: schemaVersion 2, Done refusal, lock, workspaces. Supported in v0.3 | decision-9, m-2 |
| 2.0.1 | 2026-12-20 | 2026-12-21 | Not published to npm. AGENTS.md handling only. Nothing for the mod | – |
| 2.0.2 | 2026-12-20 | 2026-12-21 | AGENTS.md and CLAUDE.md instructions handling. Nothing for the mod | – |
| 2.0.3 | 2026-12-20 | 2026-12-21 | Testing and packaging only | – |
| 2.0.4 | 2026-12-21 | 2026-12-21 | Not breaking. Adds isBlocked; upgrade notice reworded; lock rechecks let more parallel edits land | TASK-51, TASK-52 |
| 2.0.5 | 2026-12-21 | 2026-12-21 | Not breaking. Adds openQuestionCount (#1354) and milestone list --json progress (#1355); the mod needs neither | TASK-51 (retargeted to 2.0.5) |
| 2.0.6 | 2026-12-23 | 2026-12-26 | Not breaking. Adds a read-only workspace Kanban board (terminal and browser) and Shift+Y copy; recorded CLI output is identical to 2.0.5. The mod needs neither | TASK-51 (done with 2.0.6) |
| 2.1.0 | 2026-12-26 | 2026-12-27 | Breaking. schemaVersion 3 in all JSON (v0.4.0 accepts 1 and 2); questions move from answer to answers[] (an answered question reads as open); Done with DoD items open is refused without --force. Recorded and tested: 122 failures on 2.0.0 recordings, 7 with schemaVersion held at 2 | TASK-53 (done for v0.4.1), TASK-54 |
| 2.1.1 | 2026-12-27 | 2026-12-28 | Not breaking. Adds a revision to each task view and to the output of task edit, and a --revision flag that refuses an edit when the task has changed since; a damaged task file is named on stderr while the JSON stays valid. Recorded and compared with 2.1.0: 22 of 94 files differ, all by the revision. The flag could close the gap that decision-7 leaves open between the last read and the write of the collapse, on 2.1.1 and later | TASK-55 (tested for v0.4.1) |
