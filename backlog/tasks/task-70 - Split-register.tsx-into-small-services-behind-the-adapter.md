---
id: TASK-70
title: Split register.tsx into small services behind the adapter
status: To Do
assignee: []
created_date: '2026-12-27T18:25:37Z'
updated_date: '2026-12-27T19:05:02Z'
field_updated_at:
  content: '2026-12-27T19:05:02.863Z'
labels: []
milestone: m-6
dependencies:
  - TASK-69
  - TASK-65
  - TASK-66
  - TASK-84
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: chore
ordinal: 69000
workflow_history:
  - at: '2026-12-27T18:25:38Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review Q1. hooks/register.tsx is 695 lines with 15 mutable module variables and holds policy as well as engine calls, although CLAUDE.md wants a thin adapter. Each v0.5 feature would add more state there. createBacklogClient and startWatch already show the pattern: pure modules that take injected functions. The review suggests starting with the file checker, then the reporter, then splitting refresh.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The file checking and its five variables live in their own module under hooks/lib, with unit tests
- [ ] #2 The rules in reportProgress (workspace project, landed-line check, wording of the answer) live in hooks/lib, with unit tests
- [ ] #3 refresh is split into named steps for computing, drawing, announcing and collapsing
- [ ] #4 Behaviour is unchanged: the existing tests pass without changes to what they expect
<!-- AC:END -->
