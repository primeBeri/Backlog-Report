---
type: C4 System
title: Backlog.md
description: Owns the task files and their validation
status: stable
groma:
  id: backlog-md
  technology: backlog CLI 1.57.4, 2.0.x and 2.1.x; Markdown files in git
---

The task manager whose `backlog` CLI reads, watches and edits the project's Markdown task files. Those files are the durable record of every report, so the report outlives the session. The mod reads JSON output and writes only through `task edit`; it never parses or writes the files itself. Backlog.md decides whether a task is in its final status and can refuse an edit.
