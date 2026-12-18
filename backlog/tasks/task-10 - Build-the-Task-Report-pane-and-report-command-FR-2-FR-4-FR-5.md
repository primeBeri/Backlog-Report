---
id: TASK-10
title: Build the Task Report pane and /report command (FR-2, FR-4, FR-5)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:47Z'
labels: []
milestone: m-0
dependencies:
  - TASK-6
  - TASK-7
  - TASK-9
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 10000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
This is the user-facing heart of v0.1: a docked pane the user can glance at to see, in under 5 seconds, which task is active and how far it has got, without scrolling the chat. The command is `/report`, never `/backlog`, so it can run alongside backlog-pane.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given one task In Progress, `/report` opens a docked pane titled "Task Report" showing its ID, title and "2 / 5" AC (release AC 1)
- [ ] #2 `/report <id>` makes that task the active one
- [ ] #3 The pane shows the current step in one line and the 5 newest log entries, newest first
- [ ] #4 With no active task, the empty state names the `/report <id>` command
- [ ] #5 On mobile the pane uses the compact layout: header, banner and current step
- [ ] #6 A mod test renders the pane from seeded state and checks the tree
- [ ] #7 Drawing the pane makes no model calls
<!-- AC:END -->
