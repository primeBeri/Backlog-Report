---
type: C4 Component
title: Text cleaning
status: stable
groma:
  id: text-cleaning
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/clean.ts
description: Removes control characters from text
---

Claude Code refuses a whole drawing that contains a control character, so one stray colour code in a task or CLI error would blank the pane. Text is cleaned where it enters the mod and again where it is drawn.
