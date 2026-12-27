---
id: TASK-56
title: Make the log collapse safe when something else writes to the task
status: Done
assignee:
  - '@claude'
created_date: '2026-12-27T18:25:31Z'
updated_date: '2026-12-27T20:27:23Z'
field_updated_at:
  status: '2026-12-27T20:27:23.552Z'
  assignee: '2026-12-27T20:18:22.135Z'
  content: '2026-12-27T20:27:23.553Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
decisions:
  - decision-7
priority: high
type: bug
ordinal: 55000
workflow_history:
  - at: '2026-12-27T18:25:32Z'
    status: To Do
  - at: '2026-12-27T20:18:22Z'
    from: To Do
    status: In Progress
  - at: '2026-12-27T20:27:23Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F2. The collapse can write wrong data in two ways, both reproduced on the real CLIs:

1. Two open sessions see the same move to Done, wait the same 3 seconds and both append the digest. TASK-25, 36, 37, 40, 41, 42 and 50 each hold two identical digests.
2. The collapse replaces the whole notes section. After a lock refusal, editOnce in hooks/lib/backlog-client.ts resends the same, now stale, text and removes the line that the other writer had just saved. Resending is safe only for report_progress, which appends.

A possible claim between sessions is `$.store.set` with `ifVersion: 0`, which the API declares as atomic; this was not tested.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 With two sessions on one project, one move to Done leaves exactly one digest in the final summary
- [x] #2 A collapse refused by the CLI lock is never resent as it was: the task is read and planned again before any write
- [x] #3 A line appended by another writer while the collapse is refused or waiting is still in the notes afterwards
- [x] #4 report_progress still retries after a lock refusal, as before
- [x] #5 decision-7 no longer says that the 2.x lock protects the data, and records the new rule
- [x] #6 The doubled digests in the seven named tasks are reduced to one each, through the backlog CLI
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Red: mod tests for another session holding the collapse, and for a writer whose line lands while the collapse is refused by the lock
2. A lease in $.store (one collapse of a task at a time across sessions; a crashed holder expires), as a pure module with its own tests
3. A planned edit in the backlog client: read, plan and write in one queue slot, planned again after each lock refusal; the plain edit keeps resending for report_progress
4. Move the collapse out of register.tsx into a pure module, so two sessions can be run against one fake CLI
5. Check with the real CLIs and with two real sessions
6. Amend decision-7, the PRD and the README; clean the doubled digests through the CLI
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Checked on the real programs (Linux, 2026-12-27):
- Two Claude Code 2.1.358 sessions on one scratch project with backlog.md 2.1.0, its collapse edit slowed by 1 s: six moves to Done left two digests each with the code of main and one each with this change.
- Three processes writing conditionally to one plugin store: no update was lost, and each of 60 claims was won once.
- Another writer started just before the collapse's edit, on 2.0.6 and 2.1.0: its line was kept in every round where the CLI refused the collapse. It was lost where the writer finished between the mod's last read and its write, which no lock refuses. decision-7 records this gap; backlog.md has no edit that applies only if the task is unchanged.

TASK-29, 31 and 32 also hold two digests each, but different ones (the tasks were finished twice), so they stay.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The log collapse no longer doubles the digest or overwrites a line that another writer has just saved.

- One session at a time: a session takes a lease on the task in the plugin's store before its last read (hooks/lib/lease.ts). The others wait, read again and find nothing to do. A lease left by a dead session runs out after 5 minutes.
- Never resent as it was: after a lock refusal the task is read and planned again (editPlanned in the backlog client). report_progress still resends its append.
- The collapse moved from register.tsx to hooks/lib/run-collapse.ts, so tests run two whole sessions against one fake CLI.
- decision-7, the PRD and the README are corrected, and the doubled digests in the seven tasks are reduced to one each.

Verified: 18 new tests failed first; 882 tests, the build and the type check pass, the collapse tests also on Claude Code 2.1.353, and two real sessions left one digest. Remaining risk: an edit by another process that falls wholly between the last read and the write is still lost (decision-7).
<!-- SECTION:FINAL_SUMMARY:END -->
