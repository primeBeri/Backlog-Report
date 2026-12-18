---
id: TASK-13
title: Add error states with Retry (FR-9)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:49Z'
labels: []
milestone: m-0
dependencies:
  - TASK-8
  - TASK-9
  - TASK-10
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 13000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The mod depends on an external CLI, a Backlog.md project and a long-running watch process, and any of them can be missing or fail. The user needs a plain message and a way to recover without reloading the mod.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given no `backlog` on PATH, the pane shows an install hint pinning backlog.md 1.57.4 and a Retry button (release AC 6)
- [ ] #2 Given no Backlog.md project, the pane shows a plain message and a Retry button
- [ ] #3 Given the watch fails, the pane shows a plain message and a Retry button that restarts the watch
- [ ] #4 Given an unknown schemaVersion, the pane shows a version error and draws no task data (release AC 7)
- [ ] #5 Retry recovers to the normal pane once the cause is fixed, without reloading the mod
- [ ] #6 Mod tests cover each error state
<!-- AC:END -->
