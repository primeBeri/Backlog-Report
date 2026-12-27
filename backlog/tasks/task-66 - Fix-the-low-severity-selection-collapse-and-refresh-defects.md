---
id: TASK-66
title: Fix the low-severity selection, collapse and refresh defects
status: To Do
assignee: []
created_date: '2026-12-27T18:25:36Z'
labels: []
milestone: m-6
dependencies:
  - TASK-58
references:
  - Review-2026-12-27-v0.4.md
priority: low
type: bug
ordinal: 65000
workflow_history:
  - at: '2026-12-27T18:25:36Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Low table of the review. Each is small and was reproduced: a task created In Progress has no updatedAt and loses to an older edited one; the collapse removes blank lines inside code blocks; a refresh that finishes after the session ends restarts the timers; and the focused task waits for up to five reads of other tasks before it is drawn.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A task just created In Progress is shown in preference to an older, edited one when nothing is pinned
- [ ] #2 The collapse leaves blank lines inside code blocks as they were
- [ ] #3 No timer runs and no state is written by a refresh that finishes after session.end
- [ ] #4 The focused task is drawn, and report_progress can answer, without waiting for the reads of other tasks
<!-- AC:END -->
