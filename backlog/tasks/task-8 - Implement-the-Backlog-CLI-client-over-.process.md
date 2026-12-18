---
id: TASK-8
title: Implement the Backlog CLI client over $.process
status: To Do
assignee: []
created_date: '2026-12-18T21:28:46Z'
labels: []
milestone: m-0
dependencies:
  - TASK-3
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - https://github.com/MrLesk/Backlog.md/blob/main/CLI-INSTRUCTIONS.md
priority: high
type: feature
ordinal: 8000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
All reads and writes go through the backlog CLI, and failures must reach the user as plain messages (FR-9) or reach Claude as tool errors (for example Done refused while AC are open). One client that classifies errors keeps that logic out of the pane and the tool.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 getTask(id), listTasks() and edit(args) run the backlog CLI through the adapter and return parsed JSON or the CLI output
- [ ] #2 A missing `backlog` executable is reported as a CLI-missing error
- [ ] #3 Running outside a Backlog.md project is reported as a no-project error
- [ ] #4 Any other non-zero exit is reported with its stderr text intact
- [ ] #5 Tests run against the fake CLI
<!-- AC:END -->
