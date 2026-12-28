---
type: C4 System
title: Claude Code
description: Hosts the mod and runs the Claude session
status: stable
groma:
  id: claude-code
  technology: Mods API (early access), 2.1.353 or later
---

Loads the mod's hooks module and dispatches session, command, prompt, tool and render events to it. Claude, running inside it, calls the `report_progress` tool. It also supplies everything the mod does outside its own code: running processes, reading files, timers, session state, a store shared between the user's sessions, toasts, the status line and the pane on terminal, desktop, VS Code and mobile.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [Claude Code](claude-code.md "claude-code") | [Claude Code adapter](../systems/backlog-report/containers/task-report-mod/components/claude-code-adapter.md "claude-code-adapter") | Dispatches events | Mods API handlers |
