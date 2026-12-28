---
type: C4 Component
title: Report edit builder
status: stable
groma:
  id: report-edit-builder
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/build-edit-args.ts
description: Turns a report into one task edit
---

Validates the input of `report_progress` and builds the arguments of a single `backlog task edit`: a flag for each acceptance criterion or Definition of Done item met, and one dated log line to append. It keeps the line unambiguous for later reading, for example by replacing a dash that would look like the note separator.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/build-edit-args.ts](../../../../../../hooks/lib/build-edit-args.ts) | [hooks/lib/task-ref.ts](../../../../../../hooks/lib/task-ref.ts) | Validates task IDs | Function call |
| [hooks/lib/build-edit-args.ts](../../../../../../hooks/lib/build-edit-args.ts) | [hooks/lib/parse-log.ts](../../../../../../hooks/lib/parse-log.ts) | Validates report state | Shared constants |
| [hooks/lib/build-edit-args.ts](../../../../../../hooks/lib/build-edit-args.ts) | [hooks/lib/clean.ts](../../../../../../hooks/lib/clean.ts) | Cleans report text | Function call |
