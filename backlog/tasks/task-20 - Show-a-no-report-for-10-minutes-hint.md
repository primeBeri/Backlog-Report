---
id: TASK-20
title: Show a no-report-for-10-minutes hint
status: To Do
assignee: []
created_date: '2026-12-18T21:28:54Z'
labels: []
milestone: m-1
dependencies:
  - TASK-16
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: low
type: feature
ordinal: 20000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The PRD's top risk is that Claude forgets to call report_progress and the pane goes stale. A visible hint tells the user the report may be out of date. Log lines carry a local date and time (`[YYYY-MM-DD HH:MM]`), so the newest entry's timestamp can serve as the time source.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A hint shows when the active task has had no new log entry for 10 minutes
- [ ] #2 The hint clears on the next report
- [ ] #3 The hint works across midnight, using the date in the log timestamp
- [ ] #4 Tests use an injected clock
<!-- AC:END -->
