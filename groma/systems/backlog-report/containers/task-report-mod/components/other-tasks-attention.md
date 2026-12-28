---
type: C4 Component
title: Other tasks needing attention
status: stable
groma:
  id: other-tasks-attention
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/elsewhere.ts
description: Finds other reported tasks that need the user
---

The pane follows one task, but Claude may have reported on several. This component reads up to five others that were reported this session and are still In Progress, and keeps those that need the user by the same rules as the banner. A session that reports on one task makes no extra CLI call.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/elsewhere.ts](../../../../../../hooks/lib/elsewhere.ts) | [hooks/lib/backlog-client.ts](../../../../../../hooks/lib/backlog-client.ts) | Reads other tasks | Function call |
| [hooks/lib/elsewhere.ts](../../../../../../hooks/lib/elsewhere.ts) | [hooks/lib/view-model.ts](../../../../../../hooks/lib/view-model.ts) | Checks user need | Function call |
| [hooks/lib/elsewhere.ts](../../../../../../hooks/lib/elsewhere.ts) | [hooks/lib/needs-you.ts](../../../../../../hooks/lib/needs-you.ts) | Keys announcements | Function call |
| [hooks/lib/elsewhere.ts](../../../../../../hooks/lib/elsewhere.ts) | [hooks/lib/task-ref.ts](../../../../../../hooks/lib/task-ref.ts) | Matches reported tasks | Function call |
