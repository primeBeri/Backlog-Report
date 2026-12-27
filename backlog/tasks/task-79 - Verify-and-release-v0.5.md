---
id: TASK-79
title: Verify and release v0.5
status: To Do
assignee: []
created_date: '2026-12-27T18:25:41Z'
updated_date: '2026-12-27T19:07:56Z'
field_updated_at:
  content: '2026-12-27T19:07:56.741Z'
labels: []
milestone: m-6
dependencies:
  - TASK-62
  - TASK-63
  - TASK-64
  - TASK-65
  - TASK-66
  - TASK-68
  - TASK-69
  - TASK-70
  - TASK-71
  - TASK-72
  - TASK-73
  - TASK-74
  - TASK-75
  - TASK-76
  - TASK-77
  - TASK-78
  - TASK-84
references:
  - Review-2026-12-27-v0.4.md
decisions:
  - decision-18
priority: medium
type: task
ordinal: 78000
workflow_history:
  - at: '2026-12-27T18:25:42Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.5 adds collapsible sections, the task detail view and the picker, on top of the remaining review fixes and the split of register.tsx. The prototype was only drawn in the test kit, so the new views need checking on real surfaces.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 All tasks in the v0.5 milestone are Done, or moved out with the reason noted
- [ ] #2 Build and all tests pass on the current Claude Code release and in CI
- [ ] #3 A manual smoke test passes on Windows in the terminal, on the newest backlog.md release of each supported schemaVersion, and in the desktop app, including the toggles, the detail view and the picker
- [ ] #4 The README shows the new features, and the release is tagged v0.5.0
<!-- AC:END -->
