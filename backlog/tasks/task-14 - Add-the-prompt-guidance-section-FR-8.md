---
id: TASK-14
title: Add the prompt guidance section (FR-8)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:50Z'
updated_date: '2026-12-19T00:21:24Z'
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
- [x] #1 A prompt section is added through prompt.compose
- [x] #2 It tells Claude to call report_progress when starting a task, at each AC met, when blocked or awaiting approval, and when finishing
- [x] #3 It is short (a few sentences) and never mentions `/backlog`
- [x] #4 A test asserts the section is present in the composed prompt
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Test first (tests/prompt-guide.test.ts): after session start, $.prompt.compose returns the base sections plus backlog-report:guide (scope session, last); its text names report_progress and the four moments; it is a few sentences, never mentions /backlog.
2. Pure text in hooks/lib/prompt-guide.ts; the adapter appends it in a prompt.compose hook, leaving the other sections untouched.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
3 mod tests in tests/prompt-guide.test.ts (red then green). The section is appended last with scope 'session' (its text names a plugin tool, so it is not shared across organisations' caches); any earlier copy of the section is replaced rather than duplicated. Two sentences, under 700 characters, no /backlog.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added FR-8: a prompt.compose hook appends the 'backlog-report:guide' section (text in hooks/lib/prompt-guide.ts) telling Claude to call report_progress when it starts a task, each time an acceptance criterion is met, when blocked or awaiting approval (with a note), and when it finishes, and to keep steps short. Two sentences, never mentions /backlog. 3 tests assert it is present in the composed prompt, last, with scope session; 93 tests pass; build passes.
<!-- SECTION:FINAL_SUMMARY:END -->
