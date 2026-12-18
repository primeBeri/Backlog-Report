---
id: TASK-3
title: Scaffold the mod project and fake backlog CLI
status: To Do
assignee: []
created_date: '2026-12-18T21:28:42Z'
labels: []
milestone: m-0
dependencies:
  - TASK-1
  - TASK-2
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: task
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The repo has no package manifest, build or tests yet. Every v0.1 feature is built test-first, so a working build, a test runner and a fake CLI must exist before the first failing test can be written. Engine calls must sit behind one thin adapter because the mods API is early access.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The TypeScript project builds with one command and one passing test runs with another
- [ ] #2 A fake `backlog` executable replays the recorded fixtures and records the arguments it was called with
- [ ] #3 Exactly one adapter module imports the Claude Code mods API; pure modules do not
- [ ] #4 CLAUDE.md lists the real build and test commands and no longer says the project is pre-implementation
- [ ] #5 The folder has a .gitignore that excludes build output and dependencies
<!-- AC:END -->
