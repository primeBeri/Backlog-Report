---
type: Groma Flow
title: Follow a task change
description: An edit made outside the mod reaches the pane
groma:
  id: follow-a-task-change
---

Someone changes a task by hand or through the CLI. The watch reports changes that show in the task list; a timestamp check catches the rest, such as an edit to the notes alone. Both lead to the same refresh.

## Steps

| From | To | Action |
| --- | --- | --- |
| [Developer](../actors/developer.md "developer") | [Backlog.md](../externals/backlog-md.md "backlog-md") | Edit a task |
| [Task list watch](../systems/backlog-report/containers/task-report-mod/components/task-list-watch.md "task-list-watch") | [Backlog.md](../externals/backlog-md.md "backlog-md") | Receive the new list from the running watch |
| [Task list watch](../systems/backlog-report/containers/task-report-mod/components/task-list-watch.md "task-list-watch") | [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | Hand on the complete list |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Pane state](../systems/backlog-report/containers/task-report-mod/components/pane-state.md "pane-state") | Refresh from that list |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Backlog.md](../externals/backlog-md.md "backlog-md") | Check the shown task's file for changes the list does not show |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Shown task re-read](../systems/backlog-report/containers/task-report-mod/components/shown-task-reread.md "shown-task-reread") | Schedule another read of the task when one is due |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Claude Code](../externals/claude-code.md "claude-code") | Redraw the pane |
