---
id: TASK-59
title: Read reports that follow a code block in a list
status: To Do
assignee: []
created_date: '2026-12-27T18:25:33Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: bug
ordinal: 58000
workflow_history:
  - at: '2026-12-27T18:25:33Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F5. A fenced code block that opens on a list item line is not recognised, so its closing fence is read as an opening one and every later log line is ignored. A Blocked report then raises no banner, although report_progress answers that it was logged. A fence that is never closed has the same effect. The current rule comes from TASK-39.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Reports after a fenced block inside a bullet or numbered list item are read
- [ ] #2 Reports after a fence that is never closed are read
- [ ] #3 Log-format lines inside a properly closed fence are still ignored
- [ ] #4 A blocked report after such a block raises the banner and one toast
- [ ] #5 The log-order decision (TASK-39) records the changed fence rule
<!-- AC:END -->
