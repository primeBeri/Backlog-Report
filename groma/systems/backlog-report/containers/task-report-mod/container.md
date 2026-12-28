---
type: C4 Container
title: Task Report mod
status: stable
groma:
  id: task-report-mod
  parent: backlog-report
  technology: TypeScript, Claude Code mods API
description: The mod that Claude Code loads into each session
---

One hooks module and the plain TypeScript it uses, run by Claude Code from source inside its own session; there is no separate server or database. One adapter handles every engine event and engine call. The other components hold the rules and take the engine's functions as arguments, which lets the tests run them against a fake `backlog` CLI.

State held for the session (pin, last view, announcements already made) is only a cache: each refresh rebuilds the pane from the CLI.
