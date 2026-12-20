---
id: TASK-35
title: Count elapsed time from workflowHistory on backlog.md 2.0 (FR-11)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:13Z'
updated_date: '2026-12-20T21:31:29Z'
labels: []
milestone: m-2
dependencies:
  - TASK-32
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: low
type: feature
ordinal: 35000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
FR-11's elapsed time counts from the first report log line of the current spell (decision-4), because 1.57.4 keeps no history. backlog.md 2.0 records `workflowHistory` (status moves and checkbox changes, UTC to the second), which gives the real move to In Progress. Tasks migrated from 1.x have an empty history.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 On 2.0 the spell starts at the newest move into the In Progress status in workflowHistory
- [x] #2 With no such entry, elapsed time falls back to the decision-4 rule
- [x] #3 A test compares UTC history with local log times across a timezone offset
- [x] #4 decision-4 is amended
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. elapsed.ts: historyStart(history, inProgress): the newest entry moving into In Progress (from not In Progress, from null included); startMs reads UTC ISO or a local log minute.
2. toViewModel takes the configured In Progress name; on schemaVersion 2 spellStart comes from the history, else decision-4.
3. Tests: history rule, fallback, UTC vs local on one clock; decision-4 tests run on 2.0 with an empty history.
4. Amend decision-4.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Files: hooks/lib/elapsed.ts (historyStart, startMs), view-model.ts (inProgress parameter), pane-state.ts, types/index.d.ts (comment); tests/history.test.tsx (4 tests).
Changed on purpose: tests/elapsed.test.tsx (decision-4's tests) now runs its 2.0 pass on tasks with an empty workflowHistory, as migrated tasks have; with the recorded history the new rule applies instead. 378 tests pass; npm run build passes.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On backlog.md 2.x, the elapsed time counts from the newest workflowHistory move into the configured In Progress status. That time is UTC to the second, and a task created In Progress counts too. With no such move, as in a task migrated from 1.x, it falls back to decision-4's first log entry of the current spell. A test compares UTC history with local log minutes on one clock whatever the machine's offset, and the decision-4 tests still run on 2.0 against an empty history. decision-4 is amended. 1.x is unchanged.

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:33.
- workflowHistory elapsed done — 378 tests pass; decision-4 amended
<!-- SECTION:FINAL_SUMMARY:END -->
