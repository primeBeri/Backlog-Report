---
id: TASK-16
title: Verify and release v0.1
status: To Do
assignee: []
created_date: '2026-12-18T21:28:51Z'
labels: []
milestone: m-0
dependencies:
  - TASK-4
  - TASK-5
  - TASK-6
  - TASK-7
  - TASK-8
  - TASK-9
  - TASK-10
  - TASK-11
  - TASK-12
  - TASK-13
  - TASK-14
  - TASK-15
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: task
ordinal: 16000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.1 is the Must rows of the PRD. It is done only when every release acceptance criterion in the PRD passes and a real run confirms the pane works beside backlog-pane on more than one surface.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each of the PRD's 8 release acceptance criteria is covered by a passing automated test
- [ ] #2 With the mod and backlog-pane both loaded, both commands work and neither pane changes the other
- [ ] #3 A manual smoke test on a sample Backlog.md project passes in the terminal and the desktop app
- [ ] #4 The release is tagged v0.1.0
<!-- AC:END -->
