---
type: C4 Component
title: Windows CLI lookup
status: stable
groma:
  id: windows-cli-lookup
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/direct-cli.ts
description: Finds the CLI behind its Windows command shim
---

On Windows, Claude Code refuses to pass an argument with a line break through a `.cmd` shim, and a log collapse needs one. After such a refusal this component finds the `cli.js` that the shim on PATH runs, so that the same edit can go through `node`. It knows the npm layout and reads other installers' shims, accepts only a CLI that reports the same version, and passes over a shim in the project folder.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [Windows CLI lookup](windows-cli-lookup.md "windows-cli-lookup") | [Backlog.md](../../../../../externals/backlog-md.md "backlog-md") | Verifies direct CLI | node cli.js --version |
