---
id: TASK-40
title: Re-read the shown task when the watch cannot see a change
status: To Do
assignee: []
created_date: '2026-12-20T18:30:46Z'
labels: []
milestone: m-3
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: low
type: bug
ordinal: 40000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The watch emits only when the task list JSON changes, so a hand edit to notes only, or a second edit made in the same second, never refreshes the pane (CC-5, PF-10, B9 in the review). Both 1.57.4 and 2.0 behave this way.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 About 1.2 s after each watch value, the shown task is read once more with task <id> --json, debounced
- [ ] #2 A notes-only edit and a second edit within the same second both appear in the pane
- [ ] #3 The minute tick still makes no CLI calls
<!-- AC:END -->
