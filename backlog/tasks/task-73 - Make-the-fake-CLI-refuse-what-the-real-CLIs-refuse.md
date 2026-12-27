---
id: TASK-73
title: Make the fake CLI refuse what the real CLIs refuse
status: To Do
assignee: []
created_date: '2026-12-27T18:25:39Z'
updated_date: '2026-12-27T19:07:57Z'
field_updated_at:
  content: '2026-12-27T19:07:57.255Z'
labels: []
milestone: m-6
dependencies:
  - TASK-84
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: chore
ordinal: 72000
workflow_history:
  - at: '2026-12-27T18:25:39Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review Q3 and the Low table. The fake accepts a wrong task ID and a criterion number that does not exist, which every real CLI refuses, so such mistakes pass the tests. One stream-reader test passes the 5 second limit on a busy machine.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 On a registered task, the fake refuses a criterion or DoD number that does not exist, with the recorded message
- [ ] #2 The fake refuses an edit to an unknown task ID unless a test allows it
- [ ] #3 The stream-reader size test uses a small cap, runs once and does not depend on machine speed
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: the criterion on the 1.57.4 file lock is removed, because TASK-84 drops 1.x and its recordings first (decision-18).

2026-12-27: v0.4.1 therefore still ships the statement that 1.57.4 does not lock a task file. The review found that it does on Linux; Windows was not rechecked. The warning errs on the safe side.
<!-- SECTION:NOTES:END -->
