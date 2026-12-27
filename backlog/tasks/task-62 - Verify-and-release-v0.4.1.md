---
id: TASK-62
title: Verify and release v0.4.1
status: To Do
assignee: []
created_date: '2026-12-27T18:25:34Z'
updated_date: '2026-12-27T19:05:02Z'
field_updated_at:
  content: '2026-12-27T19:05:02.489Z'
labels: []
milestone: m-4
dependencies:
  - TASK-53
  - TASK-54
  - TASK-55
  - TASK-56
  - TASK-57
  - TASK-58
  - TASK-59
  - TASK-60
  - TASK-61
  - TASK-67
references:
  - Review-2026-12-27-v0.4.md
decisions:
  - decision-18
priority: high
type: task
ordinal: 61000
workflow_history:
  - at: '2026-12-27T18:25:34Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.4.1 makes the mod work with the backlog.md version that npm installs now, and fixes the review defects that write wrong data or leave the pane blank or stale. The outreach tasks wait for this release. The review ran on Linux with the test kit only, so Windows and a real pane still need a person to check them.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 All tasks in the v0.4.1 milestone are Done, or moved out with the reason noted
- [ ] #2 Build, with the type check actually run, and all tests pass on the current Claude Code release
- [ ] #3 A manual smoke test passes on Windows in the terminal on 1.57.4, 2.0.6 and 2.1.0, and in the desktop app on 2.x, including two sessions open on one project
- [ ] #4 npm latest for backlog.md is checked on the release day and works by following the README
- [ ] #5 The README and CLAUDE.md describe v0.4.1, and the release is tagged v0.4.1
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: TASK-67 added. AC #3 now covers each schemaVersion that v0.4.1 supports (decision-18): it adds 2.0.6, the previous one. v0.4.1 is the last release for backlog.md 1.x.
<!-- SECTION:NOTES:END -->
