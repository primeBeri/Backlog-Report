---
type: C4 Component
title: CLI compatibility
status: stable
groma:
  id: cli-compatibility
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/cli-version.ts
    - scanner: typescript
      file: hooks/lib/version.ts
    - scanner: typescript
      file: hooks/lib/schema.ts
description: Decides which backlog.md versions and JSON to accept
---

Turns `backlog --version` into a profile: which major version's features exist and which JSON schemaVersion to expect (1 for 1.x, 2 for 2.0.x, 3 from 2.1.0). Every task or list JSON is checked against that profile, so an unknown format gives a version message instead of wrong data. The tested version numbers live here and supply the install advice; the build checks that the README names them.
