---
id: TASK-76
title: Pick any unfinished task to read in the detail view
status: To Do
assignee: []
created_date: '2026-12-27T18:25:40Z'
labels: []
milestone: m-6
dependencies:
  - TASK-75
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: feature
ordinal: 75000
workflow_history:
  - at: '2026-12-27T18:25:40Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The user's suggestion, 2026-12-27. /report <id> is the only way to look at another task, and it also pins it, which changes what the pane follows. Looking and following should be separate. The picker stays read-only and ungrouped, because boards and task editing are non-goals in the PRD. A mobile app may not draw a Select, so /report <id> remains the route there.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Picking a task opens it in the detail view with exactly one CLI read
- [ ] #2 Picking a task does not change the pin or the active task, and Back returns to the active task
- [ ] #3 Finished tasks are left out, and In Progress tasks come first
- [ ] #4 At a workspace root, two tasks with the same ID in different projects are both listed and open correctly
- [ ] #5 A failed read shows a message and leaves the view as it was
- [ ] #6 The picker offers no way to change a task
<!-- AC:END -->
