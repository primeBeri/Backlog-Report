---
id: TASK-58
title: Stop a re-read from discarding a newer refresh
status: To Do
assignee: []
created_date: '2026-12-27T18:25:32Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: bug
ordinal: 57000
workflow_history:
  - at: '2026-12-27T18:25:33Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F4. The re-read added in TASK-40 uses lastList, which is stored only when a refresh finishes. If a refresh takes longer than about 0.5 to 1.2 seconds, the re-read overtakes it, throws its newer list away and redraws from the old one. The pane stays on the old task and the collapse is skipped until the next list change, /report or report.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 With the task read held past the re-read delay, a move to Done and a new In Progress task both show, and the collapse runs once
- [ ] #2 The same holds when the re-read comes from a file change
- [ ] #3 A re-read never replaces a refresh that holds a newer task list
- [ ] #4 A second edit in the same second still reaches the pane (TASK-40)
<!-- AC:END -->
