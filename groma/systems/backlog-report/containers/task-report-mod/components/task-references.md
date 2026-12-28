---
type: C4 Component
title: Task references
status: stable
groma:
  id: task-references
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/task-ref.ts
description: Names a task across projects and CLI versions
---

Checks a task ID's form before any CLI call, and reads and writes `project/id` references, since one ID can exist in several projects of a backlog.md 2.x workspace. It decides when `--project` may be sent: only on 2.x, because 1.57.4 would rewrite a field of the task instead.
