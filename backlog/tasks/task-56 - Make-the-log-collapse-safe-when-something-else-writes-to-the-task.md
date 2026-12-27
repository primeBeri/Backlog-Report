---
id: TASK-56
title: Make the log collapse safe when something else writes to the task
status: To Do
assignee: []
created_date: '2026-12-27T18:25:31Z'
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
- [ ] #1 With two sessions on one project, one move to Done leaves exactly one digest in the final summary
- [ ] #2 A collapse refused by the CLI lock is never resent as it was: the task is read and planned again before any write
- [ ] #3 A line appended by another writer while the collapse is refused or waiting is still in the notes afterwards
- [ ] #4 report_progress still retries after a lock refusal, as before
- [ ] #5 decision-7 no longer says that the 2.x lock protects the data, and records the new rule
- [ ] #6 The doubled digests in the seven named tasks are reduced to one each, through the backlog CLI
<!-- AC:END -->
