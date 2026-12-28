---
id: TASK-61
title: Check the taskId format before calling the CLI
status: Done
assignee:
  - '@claude'
created_date: '2026-12-27T18:25:33Z'
updated_date: '2026-12-28T02:06:40Z'
field_updated_at:
  status: '2026-12-28T02:06:40.970Z'
  assignee: '2026-12-28T02:04:35.461Z'
  content: '2026-12-28T02:06:40.970Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: bug
ordinal: 60000
workflow_history:
  - at: '2026-12-27T18:25:34Z'
    status: To Do
  - at: '2026-12-28T02:04:35Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T02:06:40Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review S1 (security, low severity). report_progress does not check the format of taskId strictly enough. It also answers that a report was logged when reading the task back fails. The details are kept out of this public repository until the fix is released.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A taskId that is not a plausible task ID is refused with a message Claude can act on, and no CLI call is made
- [x] #2 IDs with custom prefixes, subtask IDs, lower case and bare numbers still work
- [x] #3 /report applies the same check
- [x] #4 When the read-back after an edit fails, the answer says that the line could not be confirmed, and no ID the CLI did not return is pinned
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Check which prefixes and ID forms 1.57.4, 2.0.6 and 2.1.1 accept.
2. Red tests in tests/task-id.test.tsx: IDs that are refused with no CLI call, IDs that still work, /report, and a read-back that fails.
3. One isTaskId rule in hooks/lib/task-ref.ts, used by reportProblem and /report.
4. When the read-back fails, answer that the line could not be confirmed and pin nothing.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Checked on the real CLIs: backlog init accepts only letters as a prefix (1.57.4), and 2.1.1 reads TASK-1, task-1, 1, 01, 1.1 and TASK-1.01 but not #1, 'TASK 1' or task1.
Red first: 26 new tests failed; then npm test 988 pass, 0 fail, type check run. One TASK-29 test stated the old answer for a failed read-back and now states the new one (AC 4); it still requires a result string, not a refusal, and also covers a readable task with a failing list.
Choices: an ID is letters, digits, _, . and -, starting with a letter or digit and ending with a digit, a little wider than backlog init so that a prefix set by hand in config.yml still works. When the read-back fails the answer stays a result, since the CLI accepted the edit, and tells Claude to look at the notes before it sends the report again. In that case nothing is pinned, so the pane does not switch to the task until it shows in the list.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
report_progress and /report check that text has the form of a task ID before any CLI call, and say what an ID looks like when it does not. Custom prefixes, subtask IDs, lower case and bare numbers still work. When the task cannot be read back after an edit, the answer says that the line could not be confirmed, and only an ID that the CLI returned is pinned.
<!-- SECTION:FINAL_SUMMARY:END -->
