---
id: TASK-43
title: Verify and release v0.4
status: To Do
assignee: []
created_date: '2026-12-20T18:36:27Z'
updated_date: '2026-12-20T22:55:27Z'
field_updated_at:
  content: '2026-12-20T22:55:27.184Z'
labels: []
milestone: m-3
dependencies:
  - TASK-27
  - TASK-25
  - TASK-39
  - TASK-40
  - TASK-41
  - TASK-42
  - TASK-50
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
  - PRD Backlog Task Report pane for Claude Code.md
priority: medium
type: task
ordinal: 43000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.4 (milestone m-3) adds the outcome of the several-tasks spike (TASK-25) and the polish fixes from the review (section 6.3). It ships once they pass on both backlog.md 1.57.4 and 2.0 and earlier behaviour is unchanged. Do not start m-3 work until v0.3.0 is released (decision-9, D9). If TASK-25 recommends building multi-task support, add that follow-up task to this task's dependencies.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 All automated tests pass on both fixture sets, including the v0.1 release acceptance criteria
- [ ] #2 A manual smoke test passes on backlog.md 1.57.4 and 2.0, in the terminal and the desktop app
- [ ] #3 Any follow-up task created by the TASK-25 spike is done or moved out of m-3
- [ ] #4 Build and tests are run again on the current Claude Code release
- [ ] #5 The release is tagged v0.4.0
<!-- AC:END -->
