---
id: TASK-33
title: Fix active-task selection and /report messages
status: To Do
assignee: []
created_date: '2026-12-20T18:30:11Z'
labels: []
milestone: m-2
dependencies:
  - TASK-24
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: low
type: bug
ordinal: 33000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Several selection edge cases from the review: an old pin outranks the just-finished task's Done card (CC-3; D8 in decision-9 says the newer of pin and last active task wins); `/report <id>` says "No task X was found" for a task that exists but is not shown (CC-4, STD-11); the pin is stored as typed, so `1` never matches `BACK-1` although the CLI accepts both (CC-9); and in 2.0 an archived finished task moves to `completed/` and leaves `task list`, so it drops out of the Done card and `/report` (B8), although `task <id> --json` still reads it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 /report gives a distinct, correct message for a task that exists but is not shown and for an ID that does not exist
- [ ] #2 When a pinned task and the last active task compete, the newer of the two is shown, and decision-6 is amended to say so
- [ ] #3 The pin is stored as the CLI canonical task ID
- [ ] #4 A pinned or last active task that has left the list is read with task <id> --json, and an archived Done task draws a read-only Done card
<!-- AC:END -->
