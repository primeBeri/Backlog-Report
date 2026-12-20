---
id: TASK-25
title: 'Spike: report on several in-progress tasks'
status: To Do
assignee: []
created_date: '2026-12-18T21:28:58Z'
updated_date: '2026-12-20T18:30:45Z'
labels: []
milestone: m-3
dependencies:
  - TASK-24
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: low
type: spike
ordinal: 25000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
PRD open question 3: a session may run subagents that each work on their own task, but the pane shows one task. This spike decides whether and how to support several, without building it. Options to weigh, from the review (section 6.3): scope the pane to one workspace project; group tasks by project; prefer the task assigned to a configured agent name (2.0 makes assignment a claim with `--take-over`); fall back to createdAt order. Constraint: backlog.md 1.57.4 has no file lock, so parallel agents reporting on one task can lose lines. Moved to v0.4 by D9 in decision-9.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The options and their trade-offs are recorded
- [ ] #2 A recommendation is recorded as a Backlog.md decision
- [ ] #3 If the recommendation is to build it, a follow-up task is created
<!-- AC:END -->
