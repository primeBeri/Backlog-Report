---
type: C4 Component
title: Shown task re-read
status: stable
groma:
  id: shown-task-reread
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/reread.ts
description: Catches changes the watch cannot see
---

The watch is silent when only a task's notes change, or on a second edit within the same second. This component sets when the shown task is read again: shortly after each watch value, and when its file's size or modification time changes. The file only triggers a read; its text is never parsed. The adapter owns the timers.
