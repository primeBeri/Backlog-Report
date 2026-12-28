---
type: C4 Component
title: Backlog CLI client
status: stable
groma:
  id: backlog-cli-client
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/backlog-client.ts
    - scanner: typescript
      file: hooks/lib/write-queue.ts
description: Runs backlog commands and classifies failures
---

The route for the mod's everyday `backlog` calls: version, task list, one task, and edits. Failures come back as values with a code (CLI missing, no project, timeout, failed), so the pane can explain them and Claude can read the CLI's own words.

Edits wait in one queue, because backlog.md 1.57.4 has no file lock and 2.x refuses simultaneous edits. An edit refused by the lock is retried; one that replaces text is planned again from a fresh read first. Reads have 20 seconds, as backlog.md 2.x may first contact the git remote.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [Backlog CLI client](backlog-cli-client.md "backlog-cli-client") | [Backlog.md](../../../../../externals/backlog-md.md "backlog-md") | Reads and edits tasks | backlog CLI, JSON |
| [hooks/lib/backlog-client.ts](../../../../../../hooks/lib/backlog-client.ts) | [hooks/register.tsx](../../../../../../hooks/register.tsx) | Runs processes through | Injected functions |
| [hooks/lib/backlog-client.ts](../../../../../../hooks/lib/backlog-client.ts) | [hooks/lib/direct-cli.ts](../../../../../../hooks/lib/direct-cli.ts) | Recognises shim refusals | Shared pattern |
| [hooks/lib/backlog-client.ts](../../../../../../hooks/lib/backlog-client.ts) | [hooks/lib/clean.ts](../../../../../../hooks/lib/clean.ts) | Cleans CLI errors | Function call |

## Derived relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/backlog-client.ts](../../../../../../hooks/lib/backlog-client.ts) | [hooks/register.tsx](../../../../../../hooks/register.tsx) | Invokes supplied callbacks: direct, onNotice, wait | typescript |
