---
id: TASK-14
title: Add the prompt guidance section (FR-8)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:50Z'
labels: []
milestone: m-0
dependencies:
  - TASK-11
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 14000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pane is only as fresh as Claude's reports; the main risk in the PRD is that Claude forgets to call report_progress. A short system-prompt section tells it when to report, at a small fixed token cost.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A prompt section is added through prompt.compose
- [ ] #2 It tells Claude to call report_progress when starting a task, at each AC met, when blocked or awaiting approval, and when finishing
- [ ] #3 It is short (a few sentences) and never mentions `/backlog`
- [ ] #4 A test asserts the section is present in the composed prompt
<!-- AC:END -->
