---
type: Groma Flow
title: Open the Task Report
description: The developer asks for the pane with /report
groma:
  id: open-the-task-report
---

The developer runs `/report`, optionally with a task ID to pin. The pane is rebuilt from the CLI and opened; a problem with the CLI is shown there with a way to try again.

## Steps

| From | To | Action |
| --- | --- | --- |
| [Developer](../actors/developer.md "developer") | [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | Run `/report`, with or without a task ID |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [CLI compatibility](../systems/backlog-report/containers/task-report-mod/components/cli-compatibility.md "cli-compatibility") | Identify the CLI version, once per session unless it fails |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Task references](../systems/backlog-report/containers/task-report-mod/components/task-references.md "task-references") | Read the ID that was typed, if any; the task is pinned once the CLI finds it |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Pane state](../systems/backlog-report/containers/task-report-mod/components/pane-state.md "pane-state") | Refresh the pane |
| [Pane state](../systems/backlog-report/containers/task-report-mod/components/pane-state.md "pane-state") | [Backlog CLI client](../systems/backlog-report/containers/task-report-mod/components/backlog-cli-client.md "backlog-cli-client") | Read the task list |
| [Backlog CLI client](../systems/backlog-report/containers/task-report-mod/components/backlog-cli-client.md "backlog-cli-client") | [Backlog.md](../externals/backlog-md.md "backlog-md") | Run `backlog task list --json` |
| [Pane state](../systems/backlog-report/containers/task-report-mod/components/pane-state.md "pane-state") | [Active task selection](../systems/backlog-report/containers/task-report-mod/components/active-task-selection.md "active-task-selection") | Choose the task to show |
| [Pane state](../systems/backlog-report/containers/task-report-mod/components/pane-state.md "pane-state") | [Backlog CLI client](../systems/backlog-report/containers/task-report-mod/components/backlog-cli-client.md "backlog-cli-client") | Read that task |
| [Pane state](../systems/backlog-report/containers/task-report-mod/components/pane-state.md "pane-state") | [Task view model](../systems/backlog-report/containers/task-report-mod/components/task-view-model.md "task-view-model") | Turn its JSON into a view |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Task list watch](../systems/backlog-report/containers/task-report-mod/components/task-list-watch.md "task-list-watch") | Start the watch if none is running |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Claude Code](../externals/claude-code.md "claude-code") | Open the pane |
| [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | [Pane layout](../systems/backlog-report/containers/task-report-mod/components/pane-layout.md "pane-layout") | Lay out the view when Claude Code asks for a drawing |
