---
id: TASK-4
title: Implement parseLog(notes)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:43Z'
updated_date: '2026-12-19T00:21:21Z'
labels: []
milestone: m-0
dependencies:
  - TASK-3
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 4000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pane's current step and log come from implementation notes (see decision-1). Notes also hold hand-written text that must be left alone, so only lines in the agreed format may be read. This pure function is the core of FR-5 and release AC 4.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Lines in the format `- [YYYY-MM-DD HH:MM] <state> · <step> — <note>` (for example `- [2026-12-18 14:05] working · Running tests`) are parsed into timestamp, state, step and note
- [x] #2 Lines with an invalid date or time are treated as malformed and ignored
- [x] #3 A line with no note part (no ` — <note>`) is parsed with an empty note
- [x] #4 Hand-written and malformed lines, and lines with an unknown state, are ignored
- [x] #5 The result holds at most the 5 newest entries, newest first
- [x] #6 The newest entry is exposed as the current step; with no entries there is no current step
- [x] #7 Unit tests cover each case above
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Write failing unit tests in tests/parse-log.test.ts for each AC, using literal notes and the recorded BACK-1 notes.
2. Implement hooks/lib/parse-log.ts: one anchored regex per line for `- [YYYY-MM-DD HH:MM] <state> · <step> — <note>`, states working|blocked|awaiting-approval|done, calendar-checked date and time, note optional (split on the first " — ").
3. Order newest first by timestamp, later line first on ties; keep 5; expose the newest as current.
4. Run tests green, then build.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
10 unit tests in tests/parse-log.test.ts (written failing first, then green): format parse, all four states, invalid dates/times (25:61, month 13, 30 Feb, hour 24, short year), empty note, hand-written/malformed/unknown-state/empty-step lines, the recorded BACK-1 notes, 5-newest across days, same-minute tie (later line first), current step present/absent, CRLF. Decision: newest is by timestamp, later line first on ties; the note is split on the first ' — '.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented parseLog(notes) in hooks/lib/parse-log.ts: an anchored regex for '- [YYYY-MM-DD HH:MM] <state> · <step> — <note>' with calendar-checked dates, the four report states, optional note, newest-first ordering capped at 5, and the newest entry as the current step. Anything else in the notes (hand-written, malformed, unknown state) is ignored. 10 unit tests pass, including the recorded 1.57.4 notes; build passes.
<!-- SECTION:FINAL_SUMMARY:END -->
