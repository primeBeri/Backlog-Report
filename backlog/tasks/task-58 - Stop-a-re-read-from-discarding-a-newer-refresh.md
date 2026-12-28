---
id: TASK-58
title: Stop a re-read from discarding a newer refresh
status: Done
assignee:
  - '@claude'
created_date: '2026-12-27T18:25:32Z'
updated_date: '2026-12-28T01:58:01Z'
field_updated_at:
  status: '2026-12-28T01:58:01.755Z'
  assignee: '2026-12-28T01:56:29.869Z'
  content: '2026-12-28T01:58:01.755Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: bug
ordinal: 57000
workflow_history:
  - at: '2026-12-27T18:25:33Z'
    status: To Do
  - at: '2026-12-28T01:56:29Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T01:58:01Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F4. The re-read added in TASK-40 uses lastList, which is stored only when a refresh finishes. If a refresh takes longer than about 0.5 to 1.2 seconds, the re-read overtakes it, throws its newer list away and redraws from the old one. The pane stays on the old task and the collapse is skipped until the next list change, /report or report.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 With the task read held past the re-read delay, a move to Done and a new In Progress task both show, and the collapse runs once
- [x] #2 The same holds when the re-read comes from a file change
- [x] #3 A re-read never replaces a refresh that holds a newer task list
- [x] #4 A second edit in the same second still reaches the pane (TASK-40)
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Red tests in tests/refresh-order.test.tsx with the task read held past the re-read delay: after a watch value, after a file change, during /report, and with a second edit in the same second.
2. Keep a watch value's list as soon as it arrives, not when its refresh ends.
3. A re-read that falls due while a refresh runs waits for it to end, then runs once.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Red first: 16 new tests failed (4 on each of the 4 CLI fakes); then npm test 930 pass, 0 fail, type check run.
Choice: a re-read that falls due during a refresh waits for it and then runs, rather than being skipped, because the refresh may have read the task before the second edit (AC 4). It waits only for the newest refresh, so an older one that hangs does not hold it up. Recorded in decision-14.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
A re-read no longer discards a slower refresh that holds a newer task list. A watch value's list is kept as soon as it arrives, and a re-read that falls due while the newest refresh is running waits for it and then runs once. Moves to Done and new In Progress tasks show, and the collapse runs once, however long the CLI takes.
<!-- SECTION:FINAL_SUMMARY:END -->
