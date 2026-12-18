---
id: TASK-1
title: 'Spike: confirm the mods API and the `claude plugin test` harness'
status: To Do
assignee: []
created_date: '2026-12-18T21:27:17Z'
labels: []
milestone: m-0
dependencies: []
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: spike
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The mods API is in early access and changes between Claude Code releases, and the PRD names calls ($.tool.register, $.ui.open, $.ui.status, $.ui.toast, prompt.compose, $.process) and a `claude plugin test` runner from memory, not from the current docs. Every later task builds on these, so their real shape must be confirmed before scaffolding. Load the plugin-authoring skill for this.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The current signatures and behaviour of $.tool.register, $.ui.open, $.ui.status, $.ui.toast, prompt.compose and $.process are recorded
- [ ] #2 It is established whether `claude plugin test` exists and whether tests can replace $.process with a fake `backlog` executable; if not, the alternative test approach is named
- [ ] #3 It is established how a docked pane detects a mobile surface so a compact layout can be drawn
- [ ] #4 The minimum Claude Code version that supports the needed calls is recorded
- [ ] #5 Findings are saved as a Backlog.md document and linked from this task
<!-- AC:END -->
