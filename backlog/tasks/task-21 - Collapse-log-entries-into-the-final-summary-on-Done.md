---
id: TASK-21
title: Collapse log entries into the final summary on Done
status: To Do
assignee: []
created_date: '2026-12-18T21:28:55Z'
labels: []
milestone: m-1
dependencies:
  - TASK-16
  - TASK-19
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: low
type: feature
ordinal: 21000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
One log line per report makes implementation notes long on big tasks (a PRD risk). When a task is done, the log lines can be summarised into the final summary to cut noise in the task file, while hand-written notes stay.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 On Done, log-format lines are collapsed into the final summary
- [ ] #2 Hand-written notes are left unchanged
- [ ] #3 All writes go through `backlog task edit`
- [ ] #4 Backlog.md's Done validation still applies; nothing is collapsed if the move to Done is refused
<!-- AC:END -->
