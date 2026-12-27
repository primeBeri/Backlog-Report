---
id: TASK-82
title: Show the state of subtasks on a parent task
status: To Do
assignee: []
created_date: '2026-12-27T18:25:43Z'
labels: []
milestone: m-7
dependencies:
  - TASK-79
references:
  - Review-2026-12-27-v0.4.md
priority: low
type: feature
ordinal: 81000
workflow_history:
  - at: '2026-12-27T18:25:43Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review suggestion. The report on a parent task says nothing about its subtasks, although the task list already read holds the status of each.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A parent task shows a line such as Subtasks: 1 In Progress, 2 Done, with no extra CLI call
- [ ] #2 Subtasks that have left the list are not miscounted
- [ ] #3 At a workspace root only subtasks in the same project count
- [ ] #4 A task with no subtasks draws as before
- [ ] #5 The PRD has a row for the feature
<!-- AC:END -->
