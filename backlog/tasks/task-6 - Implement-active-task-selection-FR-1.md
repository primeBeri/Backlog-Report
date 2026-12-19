---
id: TASK-6
title: Implement active task selection (FR-1)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:45Z'
updated_date: '2026-12-19T00:21:22Z'
labels: []
milestone: m-0
dependencies:
  - TASK-3
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pane shows one task, but several tasks can be In Progress at once. FR-1 says the task last named by report_progress or `/report <id>` wins; the PRD does not say what happens when several are In Progress and none has been named, so that rule must be chosen and documented here.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 With one task In Progress, that task is chosen
- [x] #2 With several In Progress, the task last set by report_progress or `/report <id>` is chosen
- [x] #3 With several In Progress and none set, a documented fallback rule picks one, and it is tested
- [x] #4 With none In Progress, the result is an empty state that names the `/report <id>` command
- [x] #5 The In Progress status name can be configured and defaults to "In Progress"
- [x] #6 Unit tests cover each case above
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Failing unit tests in tests/select-active-task.test.ts against the recorded 0/1/several In Progress lists, plus a manifest-option test.
2. Implement hooks/lib/select-active-task.ts: the pinned task wins while In Progress; one In Progress wins; several with no usable pin fall back to the most recently updated (updatedAt, then createdAt, then the highest id number); none In Progress shows the pinned task if it still exists, else an empty state naming /report <id>.
3. The status name is a parameter, default "In Progress", exposed as userConfig inProgressStatus in plugin.json (read by the adapter in TASK-10).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
9 unit tests in tests/select-active-task.test.ts (red then green) against the recorded 0/1/several In Progress lists.
Decision (fallback rule, AC 3): with several In Progress and no usable pin, the most recently updated wins (updatedAt, then createdAt, then the higher id number), because that is the task most likely being worked on now. Also: a pin on a task no longer In Progress gives way to an In Progress task; with none In Progress, a pinned task that still exists is shown (so /report <id> on any task works); ids and status names match case-insensitively.
Config: userConfig inProgressStatus (default "In Progress") added to plugin.json; validate accepts it. The adapter passes it to selectActiveTask in TASK-10.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented selectActiveTask(tasks, pinned, inProgress = 'In Progress') in hooks/lib/select-active-task.ts with a documented fallback: pinned In Progress task, else the most recently updated In Progress task, else a still-existing pinned task, else an empty state naming /report <id>. The status name is configurable through the inProgressStatus userConfig field. 9 unit tests pass (32 in total); build passes.
<!-- SECTION:FINAL_SUMMARY:END -->
