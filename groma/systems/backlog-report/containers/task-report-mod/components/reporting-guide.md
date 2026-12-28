---
type: C4 Component
title: Reporting guide
status: stable
groma:
  id: reporting-guide
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/prompt-guide.ts
description: Tells Claude when to report
---

The short system-prompt section added to each session. It asks Claude to report at milestones, to report done only after the move to the final status was accepted, and not to repeat a question already asked through Backlog.md. This and the tool's definition are what the mod adds to Claude's context.
