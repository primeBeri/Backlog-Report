---
id: TASK-36
title: Update the report_progress prompt guidance for backlog.md 2.0
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:14Z'
updated_date: '2026-12-20T21:31:30Z'
labels: []
milestone: m-2
dependencies:
  - TASK-23
  - TASK-24
  - TASK-34
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: medium
type: chore
ordinal: 36000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 2.0's agent guides recommend free-form `--append-notes` progress, `task ask` and DoD checks, so Claude may write duplicate progress notes, or report done before its move to the final status is accepted (2.0 refuses Done while AC are open unless `--force` is passed). The report_progress prompt section (FR-8) needs to say how it fits with 2.0's guidance and the new inputs.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The prompt says report_progress replaces free-form progress notes
- [x] #2 The prompt says to report done after the move to the final status is accepted, and never to pass --force unless the user asks
- [x] #3 The prompt mentions the checkDod and project inputs
- [x] #4 The prompt states how report_progress relates to task ask
- [x] #5 A test keeps the prompt section short
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Rewrite hooks/lib/prompt-guide.ts: add checkDod to the call list; one sentence each for free-form notes, done after the accepted move and --force, task ask, and project at a workspace root. Raise the length test to under 1,000 characters and 6 sentences, and add a content test.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Files: hooks/lib/prompt-guide.ts, tests/prompt-guide.test.ts. The section is 900 characters in 6 sentences (was under 700 and 5).
Changed on purpose: the 'it is short' test's limits rose from 700 characters / 5 sentences to 1,000 / 6 to fit the 2.0 guidance. 379 tests pass; npm run build passes.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The report_progress prompt section now fits backlog.md 2.0's own guidance. It says the tool replaces free-form progress notes, and to report done only once the move to the final status has been accepted, never passing --force unless the user asks. It says a backlog task ask question already shows as Needs you, so Claude need not report it again, and names checkDod and the project input for workspace roots. A test keeps the section under 1,000 characters and 6 sentences (it is 900); the old limit was 700 / 5.

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:34.
- Prompt guidance done — 379 tests pass

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:34.
- Prompt guidance done — 379 tests pass
<!-- SECTION:FINAL_SUMMARY:END -->
