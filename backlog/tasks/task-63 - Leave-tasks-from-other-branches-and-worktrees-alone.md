---
id: TASK-63
title: Leave tasks from other branches and worktrees alone
status: To Do
assignee: []
created_date: '2026-12-27T18:25:35Z'
labels: []
milestone: m-6
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: bug
ordinal: 62000
workflow_history:
  - at: '2026-12-27T18:25:35Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F7. On backlog.md 2.x the task list includes other branches and linked worktrees. Before the first report, the pane can follow another session's task and show its Needs you banner, and when that task is finished the user gets a failed-collapse toast for a task they never touched. The task JSON has `path: null` for a task that is not in this checkout. The list JSON does not say, so choosing needs an extra read per rejected task.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 With no pin, a local In Progress task is shown in preference to one from another branch or worktree
- [ ] #2 A task that is not in this checkout is never collapsed and raises no collapse toast
- [ ] #3 If such a task is still shown, for example through /report, the pane says that it is on another branch
- [ ] #4 The extra reads for choosing a task are capped, and there are none when the first choice is local
- [ ] #5 A recorded 2.x fixture covers a task on another branch, and the README mentions worktrees
<!-- AC:END -->
