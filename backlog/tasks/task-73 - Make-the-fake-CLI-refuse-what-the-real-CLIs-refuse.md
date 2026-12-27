---
id: TASK-73
title: Make the fake CLI refuse what the real CLIs refuse
status: To Do
assignee: []
created_date: '2026-12-27T18:25:39Z'
labels: []
milestone: m-6
dependencies: []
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
Review Q3 and the Low table. The fake accepts a wrong task ID and a criterion number that does not exist, which every real CLI refuses, so such mistakes pass the tests. It also says that 1.57.4 has no file lock, while on Linux 1.57.4 refuses concurrent edits just as 2.x does; the original note may describe Windows. One stream-reader test passes the 5 second limit on a busy machine.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 On a registered task, the fake refuses a criterion or DoD number that does not exist, with the recorded message
- [ ] #2 The fake refuses an edit to an unknown task ID unless a test allows it
- [ ] #3 The 1.57.4 lock behaviour is checked again on Windows, and the README, fixture notes and fake agree with the result
- [ ] #4 The stream-reader size test uses a small cap, runs once and does not depend on machine speed
<!-- AC:END -->
