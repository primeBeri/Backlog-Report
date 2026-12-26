---
id: TASK-39
title: Fix report log parsing edge cases
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:45Z'
updated_date: '2026-12-20T22:34:21Z'
field_updated_at:
  status: '2026-12-20T22:34:18.630Z'
  assignee: '2026-12-20T22:30:32.268Z'
  content: '2026-12-20T22:34:21.532Z'
labels: []
milestone: m-3
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
decisions:
  - decision-13
modified_files:
  - hooks/lib/parse-log.ts
  - hooks/lib/collapse.ts
  - hooks/lib/build-edit-args.ts
  - hooks/lib/elapsed.ts
  - tests/log-edge-cases.test.tsx
  - tests/parse-log.test.ts
  - tests/elapsed.test.tsx
priority: low
type: bug
ordinal: 39000
workflow_history:
  - at: '2026-12-20T22:30:32Z'
    from: To Do
    status: In Progress
  - at: '2026-12-20T22:34:11Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-20T22:34:18Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Edge cases in the report log from the review (CC-6, CC-7, CC-10): a step ending in " —" (or containing " — — ") is split in the wrong place; the log is ordered by timestamp rather than file order, so a DST fall-back or clock skew makes the wrong entry current and can leave the Needs-you banner stuck; and the collapse removes log-format lines inside code fences and adds a second digest each time a task is reopened and finished again.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A step that ends in an em dash, or contains two em dash separators, is parsed into the right step and note
- [x] #2 The last appended log line is the current entry, whatever its timestamp
- [x] #3 Log-format lines inside code fences are neither parsed nor removed by the collapse
- [x] #4 A reopened and finished-again task gets a labelled second digest rather than an unlabelled duplicate
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Failing tests for each AC in tests/log-edge-cases.test.tsx.
2. Parser: separator is the first " — " not followed by an em dash; file order instead of timestamp order; skip CommonMark fenced lines.
3. Writer: hyphenate a lone em dash in the step and a leading em dash in the note.
4. Collapse: keep fenced lines; number the digest when the final summary already holds one.
5. Update the tests that encoded timestamp order; record decision-13 (proposed).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
- [2026-12-20 22:30] working · Reading parse-log and collapse code

Implemented: parse-log.ts (LINE separator lookahead, fencedLines, logLines, allLogEntries in file order), collapse.ts (splitNotes skips only parsed log lines outside fences; digestCount; logDigest(entries, earlier) numbers later digests), build-edit-args.ts (lone em dash in step and leading em dash in note become hyphens). elapsed.ts spell start now follows file order (decision-4 fallback). Two old tests that asserted timestamp ordering were changed on purpose (parse-log cross-day test, elapsed TASK-18 AC 1). npm test 391 pass / 0 fail on both fakes; npm run build exits 0 with the type check run.

- [2026-12-20 22:34] working · All four AC pass in tests; build green — 391 pass / 0 fail on 1.57.4 and 2.0.0 fakes; decision-13 proposed

- [2026-12-20 22:34] done · Done; committing
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Fixed the three report log edge cases from the review (CC-6, CC-7, CC-10), keeping the log line format unchanged so the installed v0.3 still reads it.

- A step ending in " —" now parses correctly: the separator is the first " — " not followed by another em dash, and report_progress hyphenates a lone em dash in the step and one that starts the note.
- The log is in file order: the last appended line is the current entry whatever its clock time, so a DST fall-back or skewed clock can no longer leave the Needs-you banner stuck. The decision-4 spell start follows the same order.
- Log-format lines inside CommonMark code fences are neither parsed nor removed by the collapse.
- A reopened task finished again gets "Report log 2 (after the task was reopened), …"; the first digest keeps the v0.3 heading.

Evidence: tests/log-edge-cases.test.tsx (10 tests); npm test 391 pass / 0 fail on both fakes; npm run build exits 0 with the type check. Design in decision-13 (proposed). Risk: a line pasted out of order by hand becomes current if it is last in the notes.
<!-- SECTION:FINAL_SUMMARY:END -->
