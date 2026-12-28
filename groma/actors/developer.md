---
type: C4 Actor
title: Developer
description: Works on Backlog.md tasks with Claude
status: stable
groma:
  id: developer
---

Needs to see at a glance what Claude is doing on the current task, how far it has got and when it needs an answer or approval. Opens the pane or pins a task with `/report`, presses Retry after an error, and may edit the same task files by hand or through the `backlog` CLI.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [Developer](developer.md "developer") | [Claude Code](../externals/claude-code.md "claude-code") | Works with Claude | Chat |
| [Developer](developer.md "developer") | [Backlog.md](../externals/backlog-md.md "backlog-md") | Edits tasks | backlog CLI or text editor |
| [Developer](developer.md "developer") | [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | Opens Task Report | Slash command and pane buttons |
