---
type: C4 Component
title: Active task selection
status: stable
groma:
  id: active-task-selection
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/select-active-task.ts
description: Chooses the task the pane follows
---

Prefers the pinned task while it is In Progress, then the most recently updated task In Progress. With none, it takes the newer of the pin and the last active task, the latter only as a Done card. A chosen task may have left the list, since backlog.md 2.x archives finished tasks.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/select-active-task.ts](../../../../../../hooks/lib/select-active-task.ts) | [hooks/lib/task-ref.ts](../../../../../../hooks/lib/task-ref.ts) | Matches pinned task | Function call |
