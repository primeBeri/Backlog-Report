---
id: TASK-24
title: Support workspaces through --project (FR-14)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:57Z'
labels: []
milestone: m-2
dependencies:
  - TASK-22
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - https://github.com/MrLesk/Backlog.md/blob/main/CLI-INSTRUCTIONS.md
priority: low
type: feature
ordinal: 24000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Some users run Backlog.md with several projects. The PRD names `--project` for this, but in CLI 1.57.4 `--project` appears to be a task field and filter, so its meaning must be checked before it is wired in.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 What `--project` does in the pinned CLI is checked and recorded
- [ ] #2 A configured project is passed to the list, watch, view and edit calls
- [ ] #3 With no project configured, behaviour is unchanged
- [ ] #4 Tests assert the arguments sent to the fake CLI
<!-- AC:END -->
