---
id: TASK-35
title: Count elapsed time from workflowHistory on backlog.md 2.0 (FR-11)
status: To Do
assignee: []
created_date: '2026-12-20T18:30:13Z'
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
- [ ] #1 On 2.0 the spell starts at the newest move into the In Progress status in workflowHistory
- [ ] #2 With no such entry, elapsed time falls back to the decision-4 rule
- [ ] #3 A test compares UTC history with local log times across a timezone offset
- [ ] #4 decision-4 is amended
<!-- AC:END -->
