---
id: TASK-74
title: Expand and collapse acceptance criteria, Definition of Done and the log
status: To Do
assignee: []
created_date: '2026-12-27T18:25:39Z'
labels: []
milestone: m-6
dependencies:
  - TASK-57
  - TASK-70
references:
  - Review-2026-12-27-v0.4.md
priority: high
type: feature
ordinal: 73000
workflow_history:
  - at: '2026-12-27T18:25:40Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The user's suggestion, 2026-12-27. The pane shows only a count of acceptance criteria, never which are met, although the text is in the JSON it already reads. The Definition of Done and the log take space that cannot be reclaimed. A prototype worked in the test kit on terminal, desktop and VS Code.

Known limits: clicks may not reach the desktop widget, so it and mobile keep the compact layout; the open or closed state is shared by all surfaces; and the view state's shape tag must change with the view model.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Pressing a heading opens or closes only that section on terminal, desktop and VS Code, with no CLI or model call
- [ ] #2 The heading keeps its count when closed, for example Acceptance criteria 2 / 5
- [ ] #3 An open acceptance criteria section shows each number, text and checked state
- [ ] #4 Acceptance criteria start closed; Definition of Done and the log start open
- [ ] #5 The log shows 5 entries at first and can be expanded to all of them
- [ ] #6 The choice survives a refresh and a change of task within the session
- [ ] #7 Mobile and the desktop widget draw as before, with no toggles
- [ ] #8 The PRD has a row for the feature
<!-- AC:END -->
