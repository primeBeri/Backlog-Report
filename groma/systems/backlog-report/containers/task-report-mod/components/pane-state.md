---
type: C4 Component
title: Pane state
status: stable
groma:
  id: pane-state
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/pane-state.ts
description: Rebuilds what the pane shows from the CLI
---

The refresh itself: take the task list (from the CLI or the watch), check it, select the active task, read that task and return a loading, empty, task or error state. If a read times out while a task is on show, that task stays and is marked as possibly out of date. It also reports where the task's file is, for change checks.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/pane-state.ts](../../../../../../hooks/lib/pane-state.ts) | [hooks/lib/backlog-client.ts](../../../../../../hooks/lib/backlog-client.ts) | Reads task data | Function call |
| [hooks/lib/pane-state.ts](../../../../../../hooks/lib/pane-state.ts) | [hooks/lib/schema.ts](../../../../../../hooks/lib/schema.ts) | Checks list JSON | Function call |
| [hooks/lib/pane-state.ts](../../../../../../hooks/lib/pane-state.ts) | [hooks/lib/select-active-task.ts](../../../../../../hooks/lib/select-active-task.ts) | Selects active task | Function call |
| [hooks/lib/pane-state.ts](../../../../../../hooks/lib/pane-state.ts) | [hooks/lib/view-model.ts](../../../../../../hooks/lib/view-model.ts) | Builds task view | Function call |
| [hooks/lib/pane-state.ts](../../../../../../hooks/lib/pane-state.ts) | [hooks/lib/task-ref.ts](../../../../../../hooks/lib/task-ref.ts) | Reads list entries | Function call |
| [hooks/lib/pane-state.ts](../../../../../../hooks/lib/pane-state.ts) | [hooks/lib/reread.ts](../../../../../../hooks/lib/reread.ts) | Locates task file | Function call |
