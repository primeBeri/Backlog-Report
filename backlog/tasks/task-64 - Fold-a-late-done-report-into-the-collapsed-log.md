---
id: TASK-64
title: Fold a late done report into the collapsed log
status: To Do
assignee: []
created_date: '2026-12-27T18:25:35Z'
labels: []
milestone: m-6
dependencies:
  - TASK-56
references:
  - Review-2026-12-27-v0.4.md
decisions:
  - decision-7
priority: medium
type: bug
ordinal: 63000
workflow_history:
  - at: '2026-12-27T18:25:35Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F8. The prompt guidance tells Claude to report done after the move to Done is accepted (TASK-36). If that report arrives during the collapse's 3 second wait, the collapse gives up and the whole log stays, as in TASK-38 and TASK-39. If it arrives later, one stray line is left behind. decision-7 treats both as rare, but it is older than that guidance.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A done report 1 second after the move ends with one digest and no log lines in the notes
- [ ] #2 A done report 8 seconds after the move ends the same way, with no second digest and no "after the task was reopened" heading
- [ ] #3 The number of times the collapse plans again is limited
- [ ] #4 A task that really is reopened and finished again still gets a numbered digest
- [ ] #5 decision-7 records the new behaviour
<!-- AC:END -->
