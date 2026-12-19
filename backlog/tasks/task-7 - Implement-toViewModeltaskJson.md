---
id: TASK-7
title: Implement toViewModel(taskJson)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:45Z'
updated_date: '2026-12-19T00:21:22Z'
labels: []
milestone: m-0
dependencies:
  - TASK-4
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 7000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pane must redraw from task JSON alone, never from its own memory, so the same view appears whether a report came from the tool, from Claude using the CLI, or from a person editing the task. A pure view-model builder makes that testable and lets the terminal, desktop and mobile layouts share one set of facts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The view model holds the task ID, title, status and priority
- [x] #2 AC progress is given as checked out of total (for example 2 / 5); with 0 AC no progress bar is shown
- [x] #3 JSON with a schemaVersion other than 2 gives a version error and no task data (release AC 7)
- [x] #4 The needs-you state and its reason come from the newest log entry when its state is blocked or awaiting-approval
- [x] #5 A compact variant holds only the header, banner and current step for mobile
- [x] #6 Unit tests run against the recorded fixtures
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Failing unit tests in tests/view-model.test.ts against the recorded task fixtures (BACK-1 2/5 with a log, BACK-2 no AC, unknown-schema).
2. hooks/lib/schema.ts: one check of schemaVersion (1 per decision-2) and kind, shared with the task list.
3. hooks/lib/view-model.ts: toViewModel(json) gives header (id, title, status, priority), AC progress (null with 0 AC), current step and 5-entry log via parseLog, needs-you from the newest entry when blocked/awaiting-approval (reason = note, else step); a schema error carries no task data. compactViewModel keeps header, banner and current step only.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
AC 3 says 'a schemaVersion other than 2'; per decision-2 (user's choice) it is implemented and tested as 'other than 1', the value 1.57.4 emits; 2 is tested as unknown.

9 unit tests in tests/view-model.test.ts against the recorded fixtures (red then green). The schema check lives in hooks/lib/schema.ts so the task list uses the same rule; its message names the expected version and the install command. The compact (mobile) view keeps the progress bar because FR-4 makes it part of the header.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented toViewModel(json) and compactViewModel(vm) in hooks/lib/view-model.ts, with the shared schemaVersion check in hooks/lib/schema.ts. The view model holds header (id, title, status, priority), AC progress as 'checked / total' (null with 0 AC), current step and 5-entry log from parseLog, and needs-you from the newest entry when blocked or awaiting approval. Any schemaVersion other than 1 (decision-2), including 2, gives a version error with no task data. 9 unit tests pass on the recorded fixtures (41 in total); build passes.
<!-- SECTION:FINAL_SUMMARY:END -->
