---
id: TASK-5
title: Implement buildEditArgs(report)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:44Z'
updated_date: '2026-12-18T23:53:52Z'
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
- [ ] #2 When checkAc is empty or missing, `--check-ac` is left out
- [ ] #3 Several AC numbers are joined with commas
- [ ] #4 The local date and time come from an injected clock so tests are deterministic
- [ ] #5 An invalid state, an empty step or a missing taskId is rejected with a clear error
- [ ] #6 Unit tests cover each case above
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
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented buildEditArgs(report, now) in hooks/lib/build-edit-args.ts: validates taskId, state, step and checkAc with clear errors, formats the local minute from an injected clock, and returns ['task','edit',id,(--check-ac 1,3),'--append-notes',line] as an array (no shell quoting). Lines are forced onto one parseable line. 8 unit tests pass (23 in total); build passes.
<!-- SECTION:FINAL_SUMMARY:END -->
