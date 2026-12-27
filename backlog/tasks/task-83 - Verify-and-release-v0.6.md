---
id: TASK-83
title: Verify and release v0.6
status: To Do
assignee: []
created_date: '2026-12-27T18:25:43Z'
updated_date: '2026-12-27T19:07:56Z'
field_updated_at:
  content: '2026-12-27T19:07:56.982Z'
labels: []
milestone: m-7
dependencies:
  - TASK-52
  - TASK-80
  - TASK-81
  - TASK-82
references:
  - Review-2026-12-27-v0.4.md
decisions:
  - decision-18
priority: low
type: task
ordinal: 82000
workflow_history:
  - at: '2026-12-27T18:25:44Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.6 adds small, read-only aids for noticing and choosing work.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 All tasks in the v0.6 milestone are Done, or moved out with the reason noted
- [ ] #2 Build and all tests pass on the current Claude Code release and in CI
- [ ] #3 A manual smoke test passes on Windows in the terminal, on the newest backlog.md release of each supported schemaVersion, and in the desktop app
- [ ] #4 The README shows the new features, and the release is tagged v0.6.0
<!-- AC:END -->
