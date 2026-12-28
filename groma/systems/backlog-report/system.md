---
type: C4 System
title: Backlog-Report
status: stable
groma:
  id: backlog-report
description: Shows what Claude is doing on the current Backlog.md task
---

Gives the developer a Task Report pane with acceptance criteria progress, the current step, a Needs you banner, a running log and a Done card. Claude reports through a tool; each report becomes one dated line in the task's implementation notes. The pane is rebuilt from the task whoever changed it, and drawing it makes no model calls.

The system does not edit tasks as a board would, never sets a task's status and never passes `--force`.
