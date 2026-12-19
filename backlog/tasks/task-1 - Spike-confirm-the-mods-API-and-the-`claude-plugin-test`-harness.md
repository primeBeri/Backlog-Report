---
id: TASK-1
title: 'Spike: confirm the mods API and the `claude plugin test` harness'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:27:17Z'
updated_date: '2026-12-19T00:21:21Z'
labels: []
milestone: m-0
dependencies: []
references:
  - PRD Backlog Task Report pane for Claude Code.md
documentation:
  - backlog/docs/doc-1 - Mods-API-and-test-harness-findings.md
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
- [x] #1 The current signatures and behaviour of $.tool.register, $.ui.open, $.ui.status, $.ui.toast, prompt.compose and $.process are recorded
- [x] #2 It is established whether `claude plugin test` exists and whether tests can replace $.process with a fake `backlog` executable; if not, the alternative test approach is named
- [x] #3 It is established how a docked pane detects a mobile surface so a compact layout can be drawn
- [x] #4 The minimum Claude Code version that supports the needed calls is recorded
- [x] #5 Findings are saved as a Backlog.md document and linked from this task
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Load the plugin-authoring skill and read the current mods API reference.
2. Record the real signatures of the tool, pane, status, toast, prompt and process calls the PRD names.
3. Establish how mod tests run (claude plugin test or alternative) and how $.process can be faked with a fake backlog executable.
4. Establish mobile/compact surface detection and the minimum Claude Code version.
5. Save findings as a Backlog.md doc and link it from this task.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Spike mod run under claude plugin validate and claude plugin test on Claude Code 2.1.352; every PRD call confirmed (shapes in doc-1). Adaptation: tests cannot run a real fake executable (the test environment has no process), so the fake backlog CLI lives at the $.process boundary: test hooks on process.run and process.spawn replay recorded fixtures by argv and record the argv. The PRD's intent (recorded JSON, no real project, CLI arguments asserted) holds, so no scope change.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Confirmed the mods API on Claude Code 2.1.352 with a throwaway spike mod (validate passed; 7/7 spike tests passed under claude plugin test). Recorded in doc-1: the real shapes of $.tool.register (served by a tool.run hook, input fields flat on e), $.ui.open + Pane render hook, $.ui.status, $.ui.toast, prompt.compose (an event whose hook appends a session section) and $.process.run/spawn. claude plugin test exists and imports plugin modules, so unit and mod tests share one runner. Adaptation: the test sandbox has no processes, so the fake backlog CLI answers process.run/process.spawn hooks by argv with recorded fixtures instead of being an executable. Mobile is detected from e.surface === 'mobile' in the Pane render hook (also compact for the desktop widget placement). Minimum Claude Code 2.1.352, pinned via engines in plugin.json. Risk: early-access API; older builds untested.
<!-- SECTION:FINAL_SUMMARY:END -->
