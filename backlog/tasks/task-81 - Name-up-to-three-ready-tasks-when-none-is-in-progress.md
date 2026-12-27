---
id: TASK-81
title: Name up to three ready tasks when none is in progress
status: To Do
assignee: []
created_date: '2026-12-27T18:25:42Z'
labels: []
milestone: m-7
dependencies:
  - TASK-79
references:
  - Review-2026-12-27-v0.4.md
priority: low
type: feature
ordinal: 80000
workflow_history:
  - at: '2026-12-27T18:25:43Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review suggestion. With no active task, the pane says to start one but names none. The task list it has already read says which are ready. The limit of three, with no ordering or status controls, keeps it from becoming a board, which is a PRD non-goal.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 At most 3 ready tasks are named with ID and title, with no extra CLI call, and each opens the detail view
- [ ] #2 Finished tasks are never named, checked on every supported CLI version
- [ ] #3 With none ready, the message is as before
- [ ] #4 The PRD has a row for the feature
<!-- AC:END -->
