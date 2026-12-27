---
id: TASK-69
title: Cover the session and watch guards in register.tsx with tests
status: To Do
assignee: []
created_date: '2026-12-27T18:25:37Z'
labels: []
milestone: m-6
dependencies:
  - TASK-58
references:
  - Review-2026-12-27-v0.4.md
priority: high
type: chore
ordinal: 68000
workflow_history:
  - at: '2026-12-27T18:25:37Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review Q1. Of 14 deliberate one-line breakages in hooks/register.tsx, the tests missed 9; in hooks/lib they caught 6 of 6. These tests are the safety net for splitting the file, so they come first. The fake CLI already supports them.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A test fails if Retry leaves the old watch running
- [ ] #2 A test fails if Retry does not ask for the CLI version again after a successful detection
- [ ] #3 A test fails if a watch starts after the session has ended
- [ ] #4 A test fails if a late re-read draws over Live updates stopped
- [ ] #5 A test fails if session.end leaves the minute tick running
- [ ] #6 Each test was seen to fail with its guard removed
<!-- AC:END -->
