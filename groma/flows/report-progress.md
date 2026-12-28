---
type: Groma Flow
title: Report progress
description: Claude records a milestone on its task
groma:
  id: report-progress
---

Claude calls `report_progress`. The report becomes one edit to the task file, and the pane is then redrawn from that file. If Backlog.md refuses the edit, Claude receives its message and nothing is recorded.

## Steps

| From | To | Action |
| --- | --- | --- |
| [Claude Code](../externals/claude-code.md "claude-code") | [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | Call `report_progress` with the task, step and state |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [CLI compatibility](../systems/backlog-report/containers/task-report-mod/components/cli-compatibility.md "cli-compatibility") | Identify the CLI version before anything is written |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Report edit builder](../systems/backlog-report/containers/task-report-mod/components/report-edit-builder.md "report-edit-builder") | Validate the report and build one edit with its dated log line |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Backlog CLI client](../systems/backlog-report/containers/task-report-mod/components/backlog-cli-client.md "backlog-cli-client") | Send the edit through the write queue |
| [Backlog CLI client](../systems/backlog-report/containers/task-report-mod/components/backlog-cli-client.md "backlog-cli-client") | [Backlog.md](../externals/backlog-md.md "backlog-md") | Run `backlog task edit` |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Backlog CLI client](../systems/backlog-report/containers/task-report-mod/components/backlog-cli-client.md "backlog-cli-client") | Read the task back to confirm that the line landed |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Pane state](../systems/backlog-report/containers/task-report-mod/components/pane-state.md "pane-state") | Refresh the pane with the reported task pinned |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Announcements](../systems/backlog-report/containers/task-report-mod/components/announcements.md "announcements") | Decide on a Needs you toast and the status line |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Claude Code](../externals/claude-code.md "claude-code") | Update the pane and status line, and return the result to Claude |
