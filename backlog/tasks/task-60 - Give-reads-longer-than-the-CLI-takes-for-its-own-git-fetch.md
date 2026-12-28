---
id: TASK-60
title: Give reads longer than the CLI takes for its own git fetch
status: Done
assignee:
  - '@claude'
created_date: '2026-12-27T18:25:33Z'
updated_date: '2026-12-28T02:03:42Z'
field_updated_at:
  status: '2026-12-28T02:03:42.947Z'
  assignee: '2026-12-28T02:02:07.131Z'
  content: '2026-12-28T02:03:42.947Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: bug
ordinal: 59000
workflow_history:
  - at: '2026-12-27T18:25:33Z'
    status: To Do
  - at: '2026-12-28T02:02:07Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T02:03:42Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F6. backlog.md 2.x can spend up to 10 seconds on `git fetch origin` during a read, and the mod stops a read at 10 seconds. With an origin that hangs, for example when a VPN drops, each Retry starts the same fetch and is stopped again. Reproduced with a simulated slow remote on Linux.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A read that takes about 10.5 seconds succeeds, and the reason for the limit is written beside the constant
- [x] #2 The CLI's 'Failed to refresh remote refs' line does not appear in error or deny text
- [x] #3 A read that times out while a task is showing keeps the last good task view and says that it may be out of date
- [x] #4 The README says that 2.x reads can contact origin, and how to turn that off, including that the setting is shared through config.yml
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Reproduce on Windows with an origin that hangs, on 1.57.4, 2.0.6 and 2.1.1, and check the setting that turns the fetch off.
2. Red tests in tests/slow-reads.test.tsx: a 10.5 s read, the CLI's remote-refs line in error, deny and watch text, and a timeout while a task shows (all surfaces, /report, Retry).
3. READ_TIMEOUT_MS to 20 s with the reason beside it; check the collapse lease still covers it.
4. A task view gains isLate: the last good task stays, with a line that it may be out of date and, in the full layout, Retry.
5. README: 2.x reads can contact origin, and how to turn that off.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Reproduced on Windows with an origin that hangs (an ssh command that sleeps): the first task list takes 10.3 s on 2.0.6 and 10.3 s on 2.1.1, later calls 0.3 s, and stderr says 'Failed to refresh remote refs: showing the last fetched branches.'; 1.57.4 reads do not contact origin. With backlog config set remoteOperations false, task list takes 0.25 s; the setting is remote_operations in backlog/config.yml.
Red first: 22 new tests failed; then npm test 962 pass, 0 fail, type check run. Two TASK-29 tests that named the 10 s limit now name 20 s, as AC 1 asks.
Choices: the limit is 20 s, as the review suggests. The kept view says 'backlog did not answer in time: this may be out of date.' on every surface and in the /report answer, with a Retry button in the full layout only (TASK-42). Retry keeps the task while it asks again. With no task on show, a time-out is still the error screen. The remote-refs line is also left out of a failed watch's message.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Reads now wait 20 seconds, so a read during which backlog.md 2.x gives up on its own 10-second git fetch succeeds, and the reason stands beside the constant. The CLI's remote-refs line is left out of error, deny and watch text. A read that times out while a task shows keeps that task, says that it may be out of date and offers Retry. The README explains that 2.x reads can contact origin and how to turn that off for everyone on the project.
<!-- SECTION:FINAL_SUMMARY:END -->
