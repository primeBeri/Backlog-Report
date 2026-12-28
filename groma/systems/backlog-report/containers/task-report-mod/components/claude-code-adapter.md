---
type: C4 Component
title: Claude Code adapter
status: stable
groma:
  id: claude-code-adapter
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/register.tsx
description: Connects the mod's rules to Claude Code
---

The entry point and the only component that may use the mods API, a rule the build checks. It registers `/report`, the `report_progress` tool and the prompt section, and handles session, prompt, tool and render events.

It also coordinates the work: it detects the CLI version, serves each report, keeps session state and lets only the newest refresh draw. It starts and stops the watch, the one-minute tick and the task file checks, and starts a log collapse when a watched task leaves In Progress. Once an edit has landed, a failure to redraw does not turn the report into an error.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [Claude Code adapter](claude-code-adapter.md "claude-code-adapter") | [Claude Code](../../../../../externals/claude-code.md "claude-code") | Draws Task Report | Mods API calls |
| [Claude Code adapter](claude-code-adapter.md "claude-code-adapter") | [Backlog.md](../../../../../externals/backlog-md.md "backlog-md") | Checks file timestamps | File stat through the mods API |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/backlog-client.ts](../../../../../../hooks/lib/backlog-client.ts) | Runs backlog commands | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/direct-cli.ts](../../../../../../hooks/lib/direct-cli.ts) | Finds direct CLI | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/cli-version.ts](../../../../../../hooks/lib/cli-version.ts) | Identifies CLI version | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/task-ref.ts](../../../../../../hooks/lib/task-ref.ts) | Resolves task references | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/prompt-guide.ts](../../../../../../hooks/lib/prompt-guide.ts) | Adds reporting guide | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/build-edit-args.ts](../../../../../../hooks/lib/build-edit-args.ts) | Builds report edits | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/pane-state.ts](../../../../../../hooks/lib/pane-state.ts) | Refreshes pane state | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/view-model.ts](../../../../../../hooks/lib/view-model.ts) | Reads reported progress | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/pane-tree.ts](../../../../../../hooks/lib/pane-tree.ts) | Lays out pane | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/needs-you.ts](../../../../../../hooks/lib/needs-you.ts) | Decides announcements | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/elsewhere.ts](../../../../../../hooks/lib/elsewhere.ts) | Checks other tasks | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/watcher.ts](../../../../../../hooks/lib/watcher.ts) | Starts task watch | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/reread.ts](../../../../../../hooks/lib/reread.ts) | Schedules re-reads | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/run-collapse.ts](../../../../../../hooks/lib/run-collapse.ts) | Collapses finished logs | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/lease.ts](../../../../../../hooks/lib/lease.ts) | Creates session lease | Function call |
| [hooks/register.tsx](../../../../../../hooks/register.tsx) | [hooks/lib/clean.ts](../../../../../../hooks/lib/clean.ts) | Cleans toast text | Function call |
