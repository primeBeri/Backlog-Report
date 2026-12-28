---
type: C4 Component
title: Task list watch
status: stable
groma:
  id: task-list-watch
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/watcher.ts
    - scanner: typescript
      file: hooks/lib/json-stream.ts
    - scanner: typescript
      file: hooks/lib/watch-rule.ts
      symbol: shouldWatch
description: Streams task list changes from the CLI
---

Keeps `backlog task list --json --watch` running for the session and hands on each complete list, whoever made the change. Its reader splits back-to-back JSON values and recovers from one that was cut off. It reports a stopped watch as a failure, and holds the rule for which pane states justify starting one.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [Task list watch](task-list-watch.md "task-list-watch") | [Backlog.md](../../../../../externals/backlog-md.md "backlog-md") | Watches task list | backlog task list --json --watch |
| [hooks/lib/watcher.ts](../../../../../../hooks/lib/watcher.ts) | [hooks/register.tsx](../../../../../../hooks/register.tsx) | Delivers task lists | Callback |
| [hooks/lib/watcher.ts](../../../../../../hooks/lib/watcher.ts) | [hooks/lib/backlog-client.ts](../../../../../../hooks/lib/backlog-client.ts) | Classifies CLI failures | Function call |

## Derived relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/watcher.ts](../../../../../../hooks/lib/watcher.ts) | [hooks/register.tsx](../../../../../../hooks/register.tsx) | Invokes supplied callbacks: onFailed, onValue | typescript |
