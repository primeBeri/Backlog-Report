---
id: TASK-18
title: Show elapsed time in progress (FR-11)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:53Z'
updated_date: '2026-12-19T12:59:05Z'
labels: []
milestone: m-1
dependencies:
  - TASK-16
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: medium
type: feature
ordinal: 18000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Knowing how long a task has been In Progress helps the user tell steady progress from a stall. workflowHistory records status changes, so the time can be derived without new state.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Elapsed time is counted from the first log entry of the current spell, the earliest entry after the newest `done` entry, because backlog.md 1.57.4 has no workflowHistory (decision-4)
- [x] #2 A task reported done and then worked on again counts from the first entry after that done entry
- [x] #3 Elapsed time is hidden when there is no usable history: no entry in the current spell, a start in the future, or a task that is not In Progress
- [x] #4 The calculation is a pure function tested with an injected clock
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Pure hooks/lib/elapsed.ts: spellStart(notes) over every log entry (not just the 5 shown): the earliest entry after the newest `done` entry; elapsedText(vm, now, inProgress) gives "In progress for 5h 48m" or nothing.
2. View model: optional `spellStart` (present only when known); compactViewModel leaves it out, so the v0.1 compact facts are unchanged.
3. Pane tree: the elapsed line under the header status line in the full layout only (mobile and widget keep the v0.1 compact set plus the stale hint); not on a Done card.
4. Time from $.state `now` and the minute tick (decision-5), so no new adapter work beyond passing the context.
5. Tests first, "TASK-18 AC n: …", with explicit times and on mock.clock.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Found in TASK-2: backlog.md 1.57.4 exposes no workflowHistory (not in task <id> --json, not in the task file), so FR-11 needs another source of the In Progress start time before this task can be planned.

Decision: decision-4. backlog.md 1.57.4 has no workflowHistory, so the start is the first log entry of the current spell. AC #1 to #3 and the title were reworded to say this (the PRD intent, time since work started, is kept): AC #1 was "Elapsed time is counted from the latest move into In Progress in workflowHistory", AC #2 "A task that leaves and re-enters In Progress counts from the re-entry", AC #3 "Elapsed time is hidden when there is no usable history". Old title: "Show elapsed time from workflowHistory (FR-11)".

- [2026-12-19 12:57] working · Writing failing elapsed time tests

- [2026-12-19 12:58] done · Elapsed time done, tests green

Minor choices: "In progress for 5h 48m" under the header's status line, full layout only: mobile and the desktop widget keep the v0.1 compact set (header, banner, current step) plus the stale hint, which is actionable where elapsed time is not; compactViewModel leaves spellStart out, so its v0.1 test is unchanged. Format: under a minute / 12m / 5h 48m / 2d 3h. The spell is read over every log entry, not just the 5 shown (parse-log gained allLogEntries; parseLog uses it, unchanged output).
Verified: npm test 133 pass (8 new "TASK-18 AC n" tests, one on mock.clock); tsc clean.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added FR-11 elapsed time without workflowHistory, which backlog.md 1.57.4 lacks (decision-4): the start is the first log entry of the current spell, the earliest entry after the newest `done` entry. spellStart and elapsedFor (hooks/lib/elapsed.ts) are pure; the time comes from $.state `now`, written by each refresh and the one-minute tick from TASK-20 (decision-5). The pane shows "In progress for 5h 48m" in the full layout while the task is In Progress, and hides it with no entry in the spell, a start in the future, another status, or a Done card. AC #1 to #3 and the title were reworded to name this source.

Tests: tests/elapsed.test.tsx (unit and mock.clock). 133 pass.

Known gap (in decision-4): the clock starts at the first report, not the status move, and a task moved back to To Do without a `done` report keeps its old start.
<!-- SECTION:FINAL_SUMMARY:END -->
