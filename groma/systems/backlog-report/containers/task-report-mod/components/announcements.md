---
type: C4 Component
title: Announcements
status: stable
groma:
  id: announcements
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/needs-you.ts
    - scanner: typescript
      file: hooks/lib/status-line.ts
description: Decides when to toast and what the status line says
---

Compares the new pane state with what was last announced, so each need for the user gives one toast and the status line changes only when its text does. The Needs you marker takes precedence over the usual task, progress and step entry.
