---
id: TASK-20
title: Show a no-report-for-10-minutes hint
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:54Z'
updated_date: '2026-12-19T12:57:21Z'
labels: []
milestone: m-1
dependencies:
  - TASK-16
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: low
type: feature
ordinal: 20000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The PRD's top risk is that Claude forgets to call report_progress and the pane goes stale. A visible hint tells the user the report may be out of date. Log lines carry a local date and time (`[YYYY-MM-DD HH:MM]`), so the newest entry's timestamp can serve as the time source.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A hint shows when the active task has had no new log entry for 10 minutes
- [x] #2 The hint clears on the next report
- [x] #3 The hint works across midnight, using the date in the log timestamp
- [x] #4 Tests use an injected clock
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Pure hooks/lib/local-time.ts: localMinuteMs("YYYY-MM-DD HH:MM") reads a log timestamp as local date and time (so the date carries across midnight).
2. Pure hooks/lib/stale-hint.ts: staleHint(vm, now, inProgress) gives "No report since HH:MM: the report may be out of date." (full timestamp when the date differs) when the task is In Progress, not Done, its newest entry is `working` and at least 10 minutes old; otherwise nothing (blocked/awaiting already show the banner).
3. Pane tree takes an optional context { now, inProgress }; the hint goes under the current step in both layouts. Without a context nothing time-based is drawn.
4. Adapter (decision-5): one $.clock.every(60_000) tick writes $.state `now`; every refresh writes it too; the tick starts at session start, stops at session end, and any refresh restarts it (as the watch). The pane reads `now` while drawing a task. No CLI or model calls on a tick.
5. Tests first, "TASK-20 AC n: …": unit tests with explicit times, and mod tests on mock.clock (advance/set), including a report at 23:55 crossing midnight.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Decision: decision-5 (one-minute $.clock.every tick writes $.state now; the pane reads it while drawing).

- [2026-12-19 12:55] working · Writing failing stale hint tests

- [2026-12-19 12:57] done · Stale hint done, tests green

Minor choices: the hint is "No report since HH:MM: the report may be out of date." (the full timestamp when the entry is from another day), drawn under the current step in both layouts in the warning colour. It shows only for a task In Progress whose newest entry is `working`: blocked and awaiting approval already show the banner, a `done` entry or a Done card means work stopped, and an entry in the future (clock skew) is ignored. The text names a fixed time, so it never needs redrawing as minutes pass. Invalid timestamps are refused by localMinuteMs (no date roll-over).
Verified: npm test 125 pass (8 new "TASK-20 AC n" tests, two on mock.clock including 23:55 to 00:05); tsc clean.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the no-report-for-10-minutes hint. staleHint (hooks/lib/stale-hint.ts) is a pure function of the newest log entry, read as a local date and time (hooks/lib/local-time.ts), and an injected time; the pane draws it under the current step. A one-minute $.clock.every tick writes the time to $.state `now`, which the pane reads while drawing a task, so an idle pane turns stale on its own (decision-5); each refresh writes it too, so the next report clears the hint at once. The tick runs with the session like the watch and makes no CLI or model calls.

Tests: tests/stale-hint.test.tsx, unit and mod level on mock.clock, including across midnight. 125 pass.

Risk: the hint can be up to a minute late; a machine asleep catches up on the next tick.
<!-- SECTION:FINAL_SUMMARY:END -->
