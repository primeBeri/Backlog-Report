---
id: TASK-5
title: Implement buildEditArgs(report)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:44Z'
updated_date: '2026-12-19T00:21:44Z'
labels: []
milestone: m-0
dependencies:
  - TASK-3
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - https://github.com/MrLesk/Backlog.md/blob/main/CLI-INSTRUCTIONS.md
priority: high
type: feature
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The report_progress tool must write only through `backlog task edit`, so Backlog.md's own validation still applies. Building the argument array in a pure function lets the exact CLI call be tested without Claude Code, and avoids shell quoting bugs with notes that contain quotes or symbols.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A report with checkAc [3] and state working gives `task edit <id> --check-ac 3 --append-notes "- [YYYY-MM-DD HH:MM] working · <step> — <note>"` as an argument array
- [x] #2 When checkAc is empty or missing, `--check-ac` is left out
- [x] #3 Several AC numbers give one `--check-ac <n>` flag each (backlog.md 1.57.4 reads `--check-ac 1,3` as 1 only)
- [x] #4 The local date and time come from an injected clock so tests are deterministic
- [x] #5 An invalid state, an empty step or a missing taskId is rejected with a clear error
- [x] #6 Unit tests cover each case above
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Failing unit tests in tests/build-edit-args.test.ts for each AC, with a fixed injected clock.
2. Implement hooks/lib/build-edit-args.ts: validate taskId, step, state and checkAc (positive integers), format the local timestamp from the injected now(), build [task, edit, id, --check-ac?, --append-notes, line] (the client prepends backlog).
3. Keep the line parseable: collapse newlines in step and note, and never let the step contain the note separator. A round-trip test runs the line through parseLog.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
8 unit tests in tests/build-edit-args.test.ts, red then green. Decisions: the returned array omits the leading 'backlog' (the CLI client adds it); step and note are collapsed to one line and ' — ' in a step becomes ' - ' so the line always round-trips through parseLogLine (tested with quotes, $, backticks and a newline); checkAc must be positive integers. Also fixed a false positive in the adapter check (TS generics read as JSX): it now forbids .tsx/.jsx files in hooks/lib instead.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.

2026-12-19 (TASK-16): AC #3 reworded from 'Several AC numbers are joined with commas'. In backlog.md 1.57.4, --check-ac takes one index per flag and reads '1,3' as 1 alone (exit 0, no warning), so a comma list silently drops every AC after the first. buildEditArgs now emits '--check-ac 1 --check-ac 3'. This is still one task edit call, so FR-6's intent holds. The PRD line 19 example ('--check-ac 1,3') is wrong for 1.57.4; this is recorded in tests/fixtures/backlog-1.57.4/README.md.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented buildEditArgs(report, now) in hooks/lib/build-edit-args.ts: validates taskId, state, step and checkAc with clear errors, formats the local minute from an injected clock, and returns ['task','edit',id,(--check-ac 1,3),'--append-notes',line] as an array (no shell quoting). Lines are forced onto one parseable line. 8 unit tests pass (23 in total); build passes.
<!-- SECTION:FINAL_SUMMARY:END -->
