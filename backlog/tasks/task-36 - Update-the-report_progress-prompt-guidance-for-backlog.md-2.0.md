---
id: TASK-36
title: Update the report_progress prompt guidance for backlog.md 2.0
status: To Do
assignee: []
created_date: '2026-12-20T18:30:14Z'
labels: []
milestone: m-2
dependencies:
  - TASK-23
  - TASK-24
  - TASK-34
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: medium
type: chore
ordinal: 36000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 2.0's agent guides recommend free-form `--append-notes` progress, `task ask` and DoD checks, so Claude may write duplicate progress notes, or report done before its move to the final status is accepted (2.0 refuses Done while AC are open unless `--force` is passed). The report_progress prompt section (FR-8) needs to say how it fits with 2.0's guidance and the new inputs.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The prompt says report_progress replaces free-form progress notes
- [ ] #2 The prompt says to report done after the move to the final status is accepted, and never to pass --force unless the user asks
- [ ] #3 The prompt mentions the checkDod and project inputs
- [ ] #4 The prompt states how report_progress relates to task ask
- [ ] #5 A test keeps the prompt section short
<!-- AC:END -->
