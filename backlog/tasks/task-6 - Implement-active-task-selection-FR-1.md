---
id: TASK-6
title: Implement active task selection (FR-1)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:45Z'
labels: []
milestone: m-0
dependencies:
  - TASK-3
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pane shows one task, but several tasks can be In Progress at once. FR-1 says the task last named by report_progress or `/report <id>` wins; the PRD does not say what happens when several are In Progress and none has been named, so that rule must be chosen and documented here.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 With one task In Progress, that task is chosen
- [ ] #2 With several In Progress, the task last set by report_progress or `/report <id>` is chosen
- [ ] #3 With several In Progress and none set, a documented fallback rule picks one, and it is tested
- [ ] #4 With none In Progress, the result is an empty state that names the `/report <id>` command
- [ ] #5 The In Progress status name can be configured and defaults to "In Progress"
- [ ] #6 Unit tests cover each case above
<!-- AC:END -->
