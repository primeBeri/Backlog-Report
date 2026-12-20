---
id: TASK-29
title: Harden the watch-failure, tool-result and session-start paths
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:07Z'
updated_date: '2026-12-20T21:31:26Z'
labels: []
milestone: m-2
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: high
type: bug
ordinal: 29000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The review found several paths where the pane or the tool misreports after a failure: a refresh already in flight overwrites "Live updates stopped" and leaves a frozen pane that looks normal (CC-2, RB-4); a watch failure leaves a stale status line and Needs-you marker (CC-8); report_progress can read as failed after its edit has landed, and `tool.run` has no `.catch` (RB-6, flagged by the validator); session.start awaits two CLI calls with a 30 s timeout (RB-7); JsonStreamReader wedges for good on a truncated value and watcher stderr is uncapped (RB-2), which 2.0 makes likely because of its once-a-second "Cannot read project" warning in an accidental workspace root. Two decisions rely on behaviour no test covers (STD-8), and one test cannot fail (STD-9). Release-critical for v0.3.0. See section 4 of the review.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A watch failure is still shown when a slow refresh that started earlier completes afterwards
- [x] #2 A watch failure clears the status line entry and the Needs-you marker
- [x] #3 report_progress always returns a string once its edit has landed, even if the refresh or opening the pane throws, and tool.run has a .catch
- [x] #4 session.start does not await the first refresh; CLI reads time out after 10 s and show "backlog did not answer" with a Retry button
- [x] #5 JsonStreamReader resynchronises after an unbalanced bracket or truncated value, and its buffer and the watcher stderr are capped
- [x] #6 Retry and session.start share one rule for starting the watch
- [x] #7 Tests cover no Needs-you toast on a Done card and no CLI calls on the minute tick, and the "refused move to Done collapses nothing" test is rewritten so it can fail
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Pure helpers: watch-start rule (shouldWatch) in hooks/lib, a 10 s read timeout and a 'timeout' error code in the CLI client, a resynchronising and capped JsonStreamReader, capped watcher stderr.
2. Adapter: showFailure bumps the refresh generation and clears the status line and marker through announce; session.start starts the first refresh without awaiting it; report_progress wraps everything after the landed edit so it always returns a string; tool.run gets a .catch.
3. Tests first for each AC: slow refresh vs watch failure, status cleared on failure, tool result when refresh/open throws, session.start not blocking, timeout state with Retry, stream resync and caps, shared watch rule, no toast on a Done card, no CLI calls on the tick, and a rewritten refused-Done collapse test.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implementation: showFailure bumps the refresh generation and runs announce on the error state (clears the status line and marker). session.start starts the first refresh detached and lets ensureWatching decide; a session counter stops a refresh that outlives its session from starting a watch. Reads pass timeoutMs 10000; the client classifies the engine's timeout rejection as a new 'timeout' code ('backlog did not answer' + Retry); edits keep the 30 s default so a write is never cut off. JsonStreamReader drops a value cut off part way (line end inside a string, or a new value at the start of a line while one is open) and resyncs on the next line-start value; unfinished values are capped at 8 MiB; the watch keeps the last 4 KiB of stderr. hooks/lib/watch-rule.ts shouldWatch() is the one rule for session.start, Retry, /report and report_progress (Retry now also restarts the watch after a 'failed' read). report_progress wraps every step after the landed edit; tool.run has a .catch that returns a deny.
Tests: tests/hardening.test.tsx (12 tests) plus a timeout test in backlog-client.test.ts. The old 'any other failure' client test used a timeout message as its example; it now uses EPERM, since timeouts are classified on purpose. The test helper waits for the detached first refresh by watching the mod's state.set writes ($.state is not on the test engine). The view state shape tag moved to view-3 ('timeout' joined the error codes).
Checks: npm test 170 pass / 0 fail; npm run build exit 0 with the type check.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Hardened the failure paths found in the v0.2 review (CC-2, RB-4, CC-8, RB-6, RB-7, RB-2, STD-8, STD-9). A watch failure now wins over a slow refresh already in flight and clears the status line and Needs-you marker; report_progress always answers with its result string once its edit has landed, and tool.run cannot leak a rejection; session.start no longer waits for the CLI, and reads give up after 10 s with a 'backlog did not answer' state and Retry; the watch's JSON reader resynchronises after a cut-off value and caps its buffer, and the watch keeps only the tail of stderr; one shouldWatch rule decides watch starts everywhere. New tests cover each AC, including the decisions 5 and 6 behaviours no test covered and a refused-Done collapse test that can fail. 170 tests pass; build passes with the type check. Risk: the timeout classification matches the engine's rejection text by pattern (timed out / still running); the live check confirms the wording.

Report log, collapsed by backlog-report: 1 report at 2026-12-20 18:48.
- Writing failing tests

Report log, collapsed by backlog-report: 1 report at 2026-12-20 18:54.
- Finished and verified — 170 tests pass, build passes
<!-- SECTION:FINAL_SUMMARY:END -->
