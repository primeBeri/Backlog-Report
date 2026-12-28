---
type: C4 Component
title: Report log
status: stable
groma:
  id: report-log
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/parse-log.ts
    - scanner: typescript
      file: hooks/lib/local-time.ts
description: Reads report lines out of task notes
---

Recognises the dated log format in a task's implementation notes and ignores hand-written text and examples in fenced code. The newest report is the last one in the file, whatever its clock time. It also converts the local timestamps that timing and the Needs you rules compare.
