---
id: TASK-77
title: Add a Reply button to the Needs you banner
status: To Do
assignee: []
created_date: '2026-12-27T18:25:40Z'
labels: []
milestone: m-6
dependencies:
  - TASK-57
  - TASK-70
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: feature
ordinal: 76000
workflow_history:
  - at: '2026-12-27T18:25:41Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review suggestion. The banner says that Claude is waiting but gives no way to act on it: the user has to type the task and the question again. The button puts the start of a reply, such as About BACK-12, in the prompt box for the user to finish. It never sends anything, so it costs no tokens.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Pressing Reply adds the draft to the prompt box and keeps what the user had already typed
- [ ] #2 No prompt is submitted and no model call is made
- [ ] #3 If the prompt box cannot be filled, one toast says so
- [ ] #4 Mobile and the desktop widget draw no Reply button
- [ ] #5 The PRD has a row for the feature
<!-- AC:END -->
