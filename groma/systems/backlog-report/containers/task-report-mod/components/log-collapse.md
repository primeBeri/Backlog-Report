---
type: C4 Component
title: Log collapse
status: stable
groma:
  id: log-collapse
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/collapse.ts
    - scanner: typescript
      file: hooks/lib/run-collapse.ts
description: Moves a finished task's log into its final summary
---

Notices tasks that leave In Progress and, once the CLI shows one completed and not archived, moves its report lines from the notes into a short digest in the final summary, in one edit. Hand-written notes stay.

It waits three seconds, takes a lease so that only one session writes, reads again, and writes nothing if the notes have changed. Users can turn it off.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/run-collapse.ts](../../../../../../hooks/lib/run-collapse.ts) | [hooks/lib/backlog-client.ts](../../../../../../hooks/lib/backlog-client.ts) | Edits finished task | Function call |
| [hooks/lib/run-collapse.ts](../../../../../../hooks/lib/run-collapse.ts) | [hooks/lib/lease.ts](../../../../../../hooks/lib/lease.ts) | Takes session lease | Injected function |
| [hooks/lib/collapse.ts](../../../../../../hooks/lib/collapse.ts) | [hooks/lib/parse-log.ts](../../../../../../hooks/lib/parse-log.ts) | Separates log lines | Function call |
| [hooks/lib/collapse.ts](../../../../../../hooks/lib/collapse.ts) | [hooks/lib/view-model.ts](../../../../../../hooks/lib/view-model.ts) | Checks task completion | Function call |
| [hooks/lib/collapse.ts](../../../../../../hooks/lib/collapse.ts) | [hooks/lib/task-ref.ts](../../../../../../hooks/lib/task-ref.ts) | Names watched tasks | Function call |
| [hooks/lib/collapse.ts](../../../../../../hooks/lib/collapse.ts) | [hooks/lib/schema.ts](../../../../../../hooks/lib/schema.ts) | Checks task JSON | Function call |
