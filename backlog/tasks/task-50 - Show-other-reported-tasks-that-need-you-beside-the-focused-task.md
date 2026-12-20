---
id: TASK-50
title: Show other reported tasks that need you beside the focused task
status: To Do
assignee: []
created_date: '2026-12-20T22:55:22Z'
labels: []
milestone: m-3
dependencies:
  - TASK-25
priority: low
type: feature
ordinal: 50000
workflow_history:
  - at: '2026-12-20T22:55:23Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow-up of the TASK-25 spike (decision-17). The pane keeps one focused task (FR-1). When another task that report_progress named this session is still In Progress and needs the user (its last log entry is blocked or awaiting-approval, or it has an unanswered backlog.md 2.x question), the pane shows one "Also needs you" line for it under the banner and toasts once per new reason. Only reported, In Progress, non-focused tasks are read, at most 5, so a single-task session makes no extra CLI call.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Another reported In Progress task that is blocked, awaiting approval or has an unanswered 2.x question shows an Also needs you line with its id, title and reason, in the full and compact layouts
- [ ] #2 Each new reason on another task gives one toast; a working report on that task removes its line
- [ ] #3 Only tasks report_progress named this session, still In Progress and not focused, are read, at most 5, with --project before task on 2.x only; a single-task session makes no extra CLI call and the minute tick makes none
- [ ] #4 Tests cover both CLI fakes, a 2.x workspace root and the single-task case
<!-- AC:END -->
