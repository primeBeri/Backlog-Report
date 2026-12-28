---
type: C4 Component
title: Task view model
status: stable
groma:
  id: task-view-model
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/view-model.ts
description: Turns task JSON into the facts the pane draws
---

Hides the differences between CLI versions behind one view: header, progress, current step, recent log, Definition of Done and Done state. It decides whether the task needs the user, from a blocked or awaiting-approval report or an unanswered backlog.md 2.x question; the newer one wins. Whether a task is done is taken from the CLI, not from the status name.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/view-model.ts](../../../../../../hooks/lib/view-model.ts) | [hooks/lib/schema.ts](../../../../../../hooks/lib/schema.ts) | Checks task JSON | Function call |
| [hooks/lib/view-model.ts](../../../../../../hooks/lib/view-model.ts) | [hooks/lib/parse-log.ts](../../../../../../hooks/lib/parse-log.ts) | Reads report entries | Function call |
| [hooks/lib/view-model.ts](../../../../../../hooks/lib/view-model.ts) | [hooks/lib/elapsed.ts](../../../../../../hooks/lib/elapsed.ts) | Finds work start | Function call |
| [hooks/lib/view-model.ts](../../../../../../hooks/lib/view-model.ts) | [hooks/lib/clean.ts](../../../../../../hooks/lib/clean.ts) | Cleans task text | Function call |
