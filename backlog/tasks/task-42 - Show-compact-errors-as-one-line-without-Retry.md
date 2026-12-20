---
id: TASK-42
title: Show compact errors as one line without Retry
status: To Do
assignee: []
created_date: '2026-12-20T18:30:48Z'
labels: []
milestone: m-3
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: low
type: bug
ordinal: 42000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The compact (mobile and widget) layout shows a Retry button where clicks may not reach, and a stale-report hint that is outside the PRD's compact set of header, banner and current step (RB-13 in the review).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 In the compact layout an error is one line of text with no Retry button
- [ ] #2 The compact layout shows only the header, the banner and the current step, or the PRD is amended to include the stale hint
- [ ] #3 Pane tree tests cover the compact error and hint cases
<!-- AC:END -->
