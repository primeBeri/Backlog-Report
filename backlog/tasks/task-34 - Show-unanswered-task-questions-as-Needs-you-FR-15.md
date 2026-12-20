---
id: TASK-34
title: Show unanswered task questions as Needs you (FR-15)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:12Z'
updated_date: '2026-12-20T21:31:29Z'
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
- [x] #1 needsFeedback or an unanswered question raises the Needs-you banner, with the oldest unanswered question as the reason, one toast per question and the status marker
- [x] #2 Answering the question clears the banner
- [x] #3 A log blocker and a question together show one banner with the newer reason
- [x] #4 No extra CLI calls and no writes are made for this
- [x] #5 Behaviour on schemaVersion 1 is unchanged
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. View model: on schemaVersion 2, the oldest unanswered question (by createdAt, then index), or needsFeedback alone, gives needsYou {state: 'question', reason, question}.
2. A log blocker and a question: the newer wins (log minute read as local time, question createdAt as UTC); an unreadable time loses; a tie goes to the log.
3. needs-you key per question (one toast each); banner title 'Needs you · Question'; marker unchanged in form.
4. Contract: needsYou state 'question' (view shape view-8).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Files: hooks/lib/view-model.ts (fromQuestions, needsYouOf, FEEDBACK_REASON), needs-you.ts, pane-tree.ts, types/index.d.ts, register.tsx (shape); tests/questions.test.tsx (6 tests on the recorded BACK-4 question fixtures).
Read-only: no new CLI call or write; the data comes from the task JSON each refresh already reads. 374 tests pass; npm run build passes.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On backlog.md 2.x, an unanswered task question raises Needs you. So does needsFeedback with no open question. The banner reads 'Needs you · Question' with the oldest unanswered question as the reason. There is one toast per question and the usual status marker, and answering clears them. A log blocker and a question together show one banner with the newer reason. The mod makes no extra CLI calls or writes for this: it reads the task JSON it already fetches. schemaVersion 1 reads no questions, so 1.57.4 behaves as before.

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:30.
- Questions as Needs you done — 374 tests pass
<!-- SECTION:FINAL_SUMMARY:END -->
