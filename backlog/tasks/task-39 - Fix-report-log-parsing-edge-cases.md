---
id: TASK-39
title: Fix report log parsing edge cases
status: To Do
assignee: []
created_date: '2026-12-20T18:30:45Z'
labels: []
milestone: m-3
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: low
type: bug
ordinal: 39000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Edge cases in the report log from the review (CC-6, CC-7, CC-10): a step ending in " —" (or containing " — — ") is split in the wrong place; the log is ordered by timestamp rather than file order, so a DST fall-back or clock skew makes the wrong entry current and can leave the Needs-you banner stuck; and the collapse removes log-format lines inside code fences and adds a second digest each time a task is reopened and finished again.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A step that ends in an em dash, or contains two em dash separators, is parsed into the right step and note
- [ ] #2 The last appended log line is the current entry, whatever its timestamp
- [ ] #3 Log-format lines inside code fences are neither parsed nor removed by the collapse
- [ ] #4 A reopened and finished-again task gets a labelled second digest rather than an unlabelled duplicate
<!-- AC:END -->
