---
id: TASK-23
title: Show the Definition of Done checklist (FR-13)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:56Z'
updated_date: '2026-12-20T18:30:12Z'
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
- [ ] #1 The task's Definition of Done items are shown as a second checklist with their checked state
- [ ] #2 The checklist is hidden when the task has no Definition of Done items
- [ ] #3 Unit tests cover the view model change
- [ ] #4 report_progress takes a checkDod input that sends one --check-dod per item in the same edit
- [ ] #5 The Done card shows "N DoD items left open" when any are unchecked
- [ ] #6 Tests run on both fixture sets, including a 2.0 task with inherited Definition of Done defaults
<!-- AC:END -->
