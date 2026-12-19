---
id: TASK-9
title: Implement the watcher for task list --json --watch
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:47Z'
updated_date: '2026-12-19T00:21:22Z'
labels: []
milestone: m-0
dependencies:
  - TASK-8
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - https://github.com/MrLesk/Backlog.md/blob/main/CLI-INSTRUCTIONS.md
priority: high
type: feature
ordinal: 9000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pane must update within 2 seconds of a task file changing, including changes made outside the tool (Claude running the CLI directly, or a person editing). `task list --json --watch` emits complete replacement JSON values that can span or share chunks, so reading line by line is wrong.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Successive complete JSON values are read from the stream, including values split across chunks and several values in one chunk
- [x] #2 Each value triggers a refresh of the active task
- [x] #3 An edit made with the CLI directly, not through the tool, updates the pane within 2 s (release AC 5)
- [x] #4 The watch process ending or failing is reported as a watch-failed state
- [x] #5 The watch process is stopped when the mod unloads
- [x] #6 Tests use the recorded watch stream
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Failing tests in tests/watcher.test.ts: the reader on the recorded watch.raw split at every offset and as one chunk; the watch loop over the fake CLI's spawn for values, end, failure to start, no project and stop.
2. hooks/lib/json-stream.ts: an incremental reader of complete top-level JSON values (string- and escape-aware brace matching).
3. hooks/lib/watcher.ts: startWatch({ spawn, onValue, onFailed }) runs `backlog task list --json --watch`, calls onValue per value, reports an end or failure as watch-failed (cli-missing / no-project when that is the cause), and stop() ends the loop, which kills the child.
4. Adapter: start the watch at session start, refresh the active task on each value, stop on session.end (the engine also kills it on unload). AC 2 and 3 are proved by mod tests with TASK-10/11.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
8 tests in tests/watcher.test.ts, red then green: the recorded 3-value watch.raw read in one chunk, split at many offsets and one character at a time; braces/escapes in strings; values handed on as they arrive; process end -> watch-failed; cannot start -> cli-missing; no-project stderr -> no-project; stop() ends the child with no failure.
Finding: return() on an async generator suspended in an await is queued until it yields, so stop() hung. Fix: the watcher races each read against a stop signal, and the stream wrappers (fake, and the adapter's around $.process.spawn) are plain iterators whose return() acts at once, like the engine's stream which kills its child.
AC 2, 3 and 5 need the adapter (refresh on each value, 2 s end-to-end, stop on unload) and are checked with the mod tests in TASK-10/11.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented an incremental JSON value reader (hooks/lib/json-stream.ts) and the watch loop (hooks/lib/watcher.ts) for 'backlog task list --json --watch'. Values split across or packed into chunks are read whole; each value triggers a refresh in the adapter; an end or failure is reported as watch-failed (cli-missing / no-project when that is the cause); stop() ends the child at once and the adapter calls it on session.end (the engine also kills it on unload). 8 watcher tests on the recorded stream plus TASK-10 mod tests: refresh per watch value, release AC 5 (direct CLI edit shown within 2 s), and the watch closed when the session ends.
<!-- SECTION:FINAL_SUMMARY:END -->
