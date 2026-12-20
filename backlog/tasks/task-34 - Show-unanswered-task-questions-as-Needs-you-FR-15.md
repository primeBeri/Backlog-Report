---
id: TASK-34
title: Show unanswered task questions as Needs you (FR-15)
status: To Do
assignee: []
created_date: '2026-12-20T18:30:12Z'
labels: []
milestone: m-2
dependencies:
  - TASK-32
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
  - PRD Backlog Task Report pane for Claude Code.md
priority: medium
type: feature
ordinal: 34000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 2.0 adds task questions (`backlog task ask`, `needsFeedback`, `questions[]`), and its built-in agent guide tells Claude to ask with `task ask`. Those questions never reach the Needs-you banner, which today reads only `blocked` and `awaiting-approval` log lines (FR-7). D5 in decision-9 adds FR-15 (Should), read-only.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 needsFeedback or an unanswered question raises the Needs-you banner, with the oldest unanswered question as the reason, one toast per question and the status marker
- [ ] #2 Answering the question clears the banner
- [ ] #3 A log blocker and a question together show one banner with the newer reason
- [ ] #4 No extra CLI calls and no writes are made for this
- [ ] #5 Behaviour on schemaVersion 1 is unchanged
<!-- AC:END -->
