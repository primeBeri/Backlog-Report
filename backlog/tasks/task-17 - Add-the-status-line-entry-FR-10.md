---
id: TASK-17
title: Add the status line entry (FR-10)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:52Z'
labels: []
milestone: m-1
dependencies:
  - TASK-16
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: medium
type: feature
ordinal: 17000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pane may be closed or hidden, but the user still wants a one-line view of progress. A status-line entry gives the task, AC count and current step at a glance.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The status line shows one entry such as `TASK-12 · 3/5 AC · Running tests`
- [ ] #2 Long steps are truncated so the entry stays on one line
- [ ] #3 The entry is hidden when there is no active task
- [ ] #4 The entry works alongside the needs-you marker from FR-7
<!-- AC:END -->
