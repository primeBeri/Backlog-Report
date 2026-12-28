---
id: TASK-59
title: Read reports that follow a code block in a list
status: Done
assignee:
  - '@claude'
created_date: '2026-12-27T18:25:33Z'
updated_date: '2026-12-28T02:00:19Z'
field_updated_at:
  status: '2026-12-28T02:00:19.893Z'
  assignee: '2026-12-28T01:58:48.086Z'
  content: '2026-12-28T02:00:19.893Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: bug
ordinal: 58000
workflow_history:
  - at: '2026-12-27T18:25:33Z'
    status: To Do
  - at: '2026-12-28T01:58:48Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T02:00:19Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F5. A fenced code block that opens on a list item line is not recognised, so its closing fence is read as an opening one and every later log line is ignored. A Blocked report then raises no banner, although report_progress answers that it was logged. A fence that is never closed has the same effect. The current rule comes from TASK-39.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Reports after a fenced block inside a bullet or numbered list item are read
- [x] #2 Reports after a fence that is never closed are read
- [x] #3 Log-format lines inside a properly closed fence are still ignored
- [x] #4 A blocked report after such a block raises the banner and one toast
- [x] #5 The log-order decision (TASK-39) records the changed fence rule
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Red tests in tests/fences.test.tsx: fences opened on bullet, numbered and nested list lines, fences never closed, log-format lines in closed fences, and a blocked report after such a block.
2. Rewrite fencedLines (hooks/lib/parse-log.ts): accept list markers before a fence, end such a fence with its list item (CommonMark), and read a fence with no closing line as ordinary text.
3. Change the two TASK-39 assertions that state the old rule for an unclosed fence, as AC 2 asks, and record the rule in decision-13.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Red first: 9 new tests failed; then npm test 939 pass, 0 fail, type check run.
AC 2 reverses part of the TASK-39 rule, so two assertions in tests/log-edge-cases.test.tsx that stated it (an unclosed fence runs to the end of the notes) now state the new rule; a third checks that a closed one still covers its lines.
Choices, recorded in decision-13: a fence on a list item's line ends with that item, as in CommonMark; a closing line written less indented than the item's text still closes it; and an unclosed fence is ordinary text, unlike CommonMark. An unclosed fence followed later by a bare closing run still pairs with it, as in CommonMark.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Reports after a code block in a list item, or after a fence that is never closed, are read again, so a Blocked report there raises its banner and toast. fencedLines accepts list markers before a fence, ends such a block with its list item, and treats an unclosed fence as ordinary text. Log-format lines in a closed block are still ignored and stay where they are when the log is collapsed.
<!-- SECTION:FINAL_SUMMARY:END -->
