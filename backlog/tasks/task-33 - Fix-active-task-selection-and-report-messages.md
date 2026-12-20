---
id: TASK-33
title: Fix active-task selection and /report messages
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:11Z'
updated_date: '2026-12-20T21:31:28Z'
labels: []
milestone: m-2
dependencies:
  - TASK-24
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: low
type: bug
ordinal: 33000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Several selection edge cases from the review: an old pin outranks the just-finished task's Done card (CC-3; D8 in decision-9 says the newer of pin and last active task wins); `/report <id>` says "No task X was found" for a task that exists but is not shown (CC-4, STD-11); the pin is stored as typed, so `1` never matches `BACK-1` although the CLI accepts both (CC-9); and in 2.0 an archived finished task moves to `completed/` and leaves `task list`, so it drops out of the Done card and `/report` (B8), although `task <id> --json` still reads it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 /report gives a distinct, correct message for a task that exists but is not shown and for an ID that does not exist
- [x] #2 When a pinned task and the last active task compete, the newer of the two is shown, and decision-6 is amended to say so
- [x] #3 The pin is stored as the CLI canonical task ID
- [x] #4 A pinned or last active task that has left the list is read with task <id> --json, and an archived Done task draws a read-only Done card
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Selection: with none In Progress, pin and last active task ordered by recency (pinnedAt vs lastActiveAt, tie to the pin), the loser kept as a fallback; a pin or last active task missing from the list is unlisted.
2. Pane state: unlisted tasks read with task <id> --json; not found → the fallback or the empty state.
3. View model: done.archived from the task JSON; Done card note; planCollapse refuses archived tasks.
4. Adapter: /report <id> reads the task first (canonical id, missing vs not shown), pins with pinnedAt; report_progress pins the id from its fresh read.
5. decision-6 amended.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Files: hooks/lib/select-active-task.ts, pane-state.ts (TASK_NOT_FOUND, fallback), view-model.ts, collapse.ts, pane-tree.ts (ARCHIVED_NOTE), register.tsx (pinnedAt, lastActiveAt, resolve(), Asked summaries; view shape view-6), types/index.d.ts; tests/selection.test.tsx (20 tests across both CLIs).
Checked live in scratch projects (C:\temp\bl-canon-1 on 1.57.4, C:\temp\bl-canon-2 on prefix 2.0.0): `task 1 --json` and `task task-1 --json` read TASK-1 on both; an unknown id exits 1 with 'Task N not found.'
Changed on purpose: three selection assertions (select-active-task, done-card TASK-19 AC 2, workspaces) expected a pin or last active task missing from the list to select nothing; they now expect it to be read (unlisted). The pane still shows the empty state when the CLI has no such task. 359 tests pass; npm run build passes.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Selection follows decision-9 D8: with no task In Progress, the newer of the pin and the last active task wins (a tie goes to the pin), and the other is shown if the winner gives nothing. An old pin no longer hides a just-finished task's Done card. /report <id> reads the task first. It pins the CLI's own id (`/report 1` sticks to BACK-1), says 'No task X was found.' for a missing id and changes no pin. For a task that exists but is not shown, it says why. report_progress pins the CLI's id too. A pinned or last active task that has left the list (2.x archives finished tasks) is read with task <id> --json. An archived Done task draws a read-only Done card, and the collapse leaves it alone. decision-6 is amended.

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:26.
- Selection fixes done — 359 tests pass; decision-6 amended
<!-- SECTION:FINAL_SUMMARY:END -->
