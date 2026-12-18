---
id: TASK-9
title: Implement the watcher for task list --json --watch
status: To Do
assignee: []
created_date: '2026-12-18T21:28:47Z'
labels: []
milestone: m-0
dependencies:
  - TASK-8
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - https://github.com/MrLesk/Backlog.md/blob/main/CLI-INSTRUCTIONS.md
priority: high
type: feature
ordinal: 9000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pane must update within 2 seconds of a task file changing, including changes made outside the tool (Claude running the CLI directly, or a person editing). `task list --json --watch` emits complete replacement JSON values that can span or share chunks, so reading line by line is wrong.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Successive complete JSON values are read from the stream, including values split across chunks and several values in one chunk
- [ ] #2 Each value triggers a refresh of the active task
- [ ] #3 An edit made with the CLI directly, not through the tool, updates the pane within 2 s (release AC 5)
- [ ] #4 The watch process ending or failing is reported as a watch-failed state
- [ ] #5 The watch process is stopped when the mod unloads
- [ ] #6 Tests use the recorded watch stream
<!-- AC:END -->
