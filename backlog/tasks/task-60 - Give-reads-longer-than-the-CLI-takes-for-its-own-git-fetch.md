---
id: TASK-60
title: Give reads longer than the CLI takes for its own git fetch
status: To Do
assignee: []
created_date: '2026-12-27T18:25:33Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F6. backlog.md 2.x can spend up to 10 seconds on `git fetch origin` during a read, and the mod stops a read at 10 seconds. With an origin that hangs, for example when a VPN drops, each Retry starts the same fetch and is stopped again. Reproduced with a simulated slow remote on Linux.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A read that takes about 10.5 seconds succeeds, and the reason for the limit is written beside the constant
- [ ] #2 The CLI's 'Failed to refresh remote refs' line does not appear in error or deny text
- [ ] #3 A read that times out while a task is showing keeps the last good task view and says that it may be out of date
- [ ] #4 The README says that 2.x reads can contact origin, and how to turn that off, including that the setting is shared through config.yml
<!-- AC:END -->
