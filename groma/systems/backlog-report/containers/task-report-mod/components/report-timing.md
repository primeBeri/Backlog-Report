---
type: C4 Component
title: Report timing
status: stable
groma:
  id: report-timing
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/elapsed.ts
    - scanner: typescript
      file: hooks/lib/stale-hint.ts
description: Works out elapsed time and stale reports
---

Finds when the current spell of work began, from backlog.md 2.x workflow history or else from the first report of the spell, and words the elapsed time. It also warns when a working task's newest report is ten minutes old. The time is passed in, so a one-minute tick updates both without a CLI call.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/elapsed.ts](../../../../../../hooks/lib/elapsed.ts) | [hooks/lib/parse-log.ts](../../../../../../hooks/lib/parse-log.ts) | Reads report times | Function call |
