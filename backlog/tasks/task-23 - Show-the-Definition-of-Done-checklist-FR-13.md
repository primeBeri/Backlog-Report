---
id: TASK-23
title: Show the Definition of Done checklist (FR-13)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:56Z'
updated_date: '2026-12-20T21:31:26Z'
labels: []
milestone: m-2
dependencies:
  - TASK-32
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: medium
type: feature
ordinal: 23000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Backlog.md tasks carry Definition of Done items as well as AC, with the same `{index, text, checked}` shape in both 1.57.4 and 2.0, and both CLIs have `--check-dod`. Neither CLI refuses a move to Done while DoD items are open (contrary to 2.0's own docs, B7 in the review), so the pane is the only reminder. D6 in decision-9 promotes FR-13 from Could to Should.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The task's Definition of Done items are shown as a second checklist with their checked state
- [x] #2 The checklist is hidden when the task has no Definition of Done items
- [x] #3 Unit tests cover the view model change
- [x] #4 report_progress takes a checkDod input that sends one --check-dod per item in the same edit
- [x] #5 The Done card shows "N DoD items left open" when any are unchecked
- [x] #6 Tests run on both fixture sets, including a 2.0 task with inherited Definition of Done defaults
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. View model: dod (well-formed definitionOfDone items, present only when any), openDod(); compact view leaves it out.
2. Pane: 'Definition of Done k / n' checklist ([x] / [ ]) after the step and hint, before the log (full layout); the Done card says 'N DoD items left open' on every layout.
3. report_progress: checkDod input, one --check-dod per item after the --check-ac flags; the result adds 'k / n DoD.'.
4. Record a 1.57.4 task with DoD items; tests on both sets incl. 2.0 BACK-4's inherited default.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Files: hooks/lib/view-model.ts, pane-tree.ts (dodList, dodLeftOpen), build-edit-args.ts, register.tsx (checkDod; view shape view-7), types/index.d.ts; tests/dod.test.tsx (11 tests); new fixture tests/fixtures/backlog-1.57.4/task.TASK-2.dod.json recorded with the global 1.57.4 in the scratch project C:\temp\bl-canon-1 (README row added).
Changed on purpose: the report_progress registration test now expects checkDod too. The prompt's mention of checkDod is TASK-36. 368 tests pass; npm run build passes.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The pane draws the task's Definition of Done as a second checklist, 'Definition of Done k / n' with [x] / [ ] items, in the full layout. It is hidden when the task has none, and mobile keeps its compact set. report_progress takes checkDod and sends one --check-dod per item in the same edit. Its answer adds 'k / n DoD.'. Since neither CLI refuses Done with open DoD items (B7), the Done card says 'N DoD items left open' on every layout. Tests cover a recorded 1.57.4 task with DoD items (new fixture) and 2.0's BACK-4, whose 'Tests pass' item is inherited from the project default.

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:29.
- DoD checklist done — 368 tests pass
<!-- SECTION:FINAL_SUMMARY:END -->
