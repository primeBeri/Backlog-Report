---
type: Groma Flow
title: Collapse a finished log
description: A done task's report log becomes a short digest
groma:
  id: collapse-a-finished-log
---

When a task seen In Progress this session moves on, its log is tidied once. If the task is not completed, is archived, or its notes change during the wait, nothing is written.

## Steps

| From | To | Action |
| --- | --- | --- |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Log collapse](../systems/backlog-report/containers/task-report-mod/components/log-collapse.md "log-collapse") | Notice that a watched task left In Progress, and start its collapse |
| [Log collapse](../systems/backlog-report/containers/task-report-mod/components/log-collapse.md "log-collapse") | [Backlog CLI client](../systems/backlog-report/containers/task-report-mod/components/backlog-cli-client.md "backlog-cli-client") | Read the task |
| [Log collapse](../systems/backlog-report/containers/task-report-mod/components/log-collapse.md "log-collapse") | [Task view model](../systems/backlog-report/containers/task-report-mod/components/task-view-model.md "task-view-model") | Check that the CLI shows it completed and not archived |
| [Log collapse](../systems/backlog-report/containers/task-report-mod/components/log-collapse.md "log-collapse") | [Report log](../systems/backlog-report/containers/task-report-mod/components/report-log.md "report-log") | Separate report lines from hand-written notes |
| [Log collapse](../systems/backlog-report/containers/task-report-mod/components/log-collapse.md "log-collapse") | [Session lease](../systems/backlog-report/containers/task-report-mod/components/session-lease.md "session-lease") | After three seconds, take the lease for this task |
| [Log collapse](../systems/backlog-report/containers/task-report-mod/components/log-collapse.md "log-collapse") | [Backlog CLI client](../systems/backlog-report/containers/task-report-mod/components/backlog-cli-client.md "backlog-cli-client") | Read again and, if nothing changed, send the edit |
| [Backlog CLI client](../systems/backlog-report/containers/task-report-mod/components/backlog-cli-client.md "backlog-cli-client") | [Backlog.md](../externals/backlog-md.md "backlog-md") | Run one `backlog task edit` with the kept notes and the digest |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Claude Code](../externals/claude-code.md "claude-code") | Show a toast with the outcome and refresh the pane |
