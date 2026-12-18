---
id: TASK-18
title: Show elapsed time from workflowHistory (FR-11)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:53Z'
labels: []
milestone: m-1
dependencies:
  - TASK-16
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: medium
type: feature
ordinal: 18000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Knowing how long a task has been In Progress helps the user tell steady progress from a stall. workflowHistory records status changes, so the time can be derived without new state.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Elapsed time is counted from the latest move into In Progress in workflowHistory
- [ ] #2 A task that leaves and re-enters In Progress counts from the re-entry
- [ ] #3 Elapsed time is hidden when there is no usable history
- [ ] #4 The calculation is a pure function tested with an injected clock
<!-- AC:END -->
