---
type: C4 Component
title: Pane layout
status: stable
groma:
  id: pane-layout
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/pane-tree.ts
    - scanner: typescript
      file: hooks/lib/error-copy.ts
description: Lays out the pane for each surface
---

Describes the pane as plain nodes that the adapter turns into Claude Code elements. The full layout has the banner, progress, timing, checklist, log or Done card, and Retry on errors. Mobile and the desktop widget get a compact one, where an error is a single line. The wording of each error is kept here too.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/pane-tree.ts](../../../../../../hooks/lib/pane-tree.ts) | [hooks/lib/elapsed.ts](../../../../../../hooks/lib/elapsed.ts) | Words elapsed time | Function call |
| [hooks/lib/pane-tree.ts](../../../../../../hooks/lib/pane-tree.ts) | [hooks/lib/elsewhere.ts](../../../../../../hooks/lib/elsewhere.ts) | Words attention lines | Function call |
| [hooks/lib/pane-tree.ts](../../../../../../hooks/lib/pane-tree.ts) | [hooks/lib/clean.ts](../../../../../../hooks/lib/clean.ts) | Cleans drawn text | Function call |
| [hooks/lib/error-copy.ts](../../../../../../hooks/lib/error-copy.ts) | [hooks/lib/cli-version.ts](../../../../../../hooks/lib/cli-version.ts) | Names tested versions | Shared constants |
