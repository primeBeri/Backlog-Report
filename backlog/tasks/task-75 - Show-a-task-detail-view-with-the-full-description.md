---
id: TASK-75
title: Show a task detail view with the full description
status: To Do
assignee: []
created_date: '2026-12-27T18:25:40Z'
labels: []
milestone: m-6
dependencies:
  - TASK-74
references:
  - Review-2026-12-27-v0.4.md
priority: high
type: feature
ordinal: 74000
workflow_history:
  - at: '2026-12-27T18:25:40Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The user's suggestion, 2026-12-27. To see what a task asks for, the user has to leave the pane. The description and plan are already in the JSON for the shown task. A prototype swapped the pane's body for the details, with a Back button. It lost the Needs you banner, which must stay. The engine cuts a tree at 100,000 characters, and buttons after the cut disappear.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Details on the shown task draws its description as Markdown, with no CLI call, and Back returns to the report
- [ ] #2 The implementation plan, acceptance criteria, Definition of Done and log are collapsible sections in the view
- [ ] #3 A blocked, awaiting-approval or question banner still shows at the top
- [ ] #4 Details is also available from the Done card
- [ ] #5 A task with no description says so
- [ ] #6 A 150,000 character description leaves every button usable
- [ ] #7 A change to the task file updates the open view
- [ ] #8 The PRD has a row for the feature
<!-- AC:END -->
