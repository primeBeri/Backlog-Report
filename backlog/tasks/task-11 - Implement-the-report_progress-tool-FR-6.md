---
id: TASK-11
title: Implement the report_progress tool (FR-6)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:48Z'
labels: []
milestone: m-0
dependencies:
  - TASK-5
  - TASK-8
  - TASK-10
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 11000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Claude needs one tool to call at each milestone that updates the task file and the pane together. Writing through the CLI keeps Backlog.md's validation, and opening the pane on the first call means the user does not need to remember `/report`.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The tool takes taskId, step, note (optional), checkAc (optional AC numbers) and state (working, blocked, awaiting-approval, done)
- [ ] #2 Each call makes exactly one `backlog task edit` call built by buildEditArgs
- [ ] #3 Given checkAc [3], the fake CLI receives `task edit <id> --check-ac 3 --append-notes "- [YYYY-MM-DD HH:MM] working · …"` and the pane shows 3 / 5 within 2 s (release AC 2)
- [ ] #4 The call makes taskId the active task
- [ ] #5 The pane opens by itself on the first call in a session, and not on later calls
- [ ] #6 When the CLI refuses the edit, the tool returns the CLI error text to Claude
<!-- AC:END -->
