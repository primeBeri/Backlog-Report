---
id: decision-7
title: >-
  Collapse the report log on an observed move to the final status, in one atomic
  CLI edit (TASK-21)
date: '2026-12-19T12:49:22Z'
status: proposed
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
TASK-21 collapses log-format lines into the final summary on Done. Claude moves tasks to Done with the CLI, so the mod gets no Done event. Rewriting notes means replacing the whole section, which can lose a concurrent append or hand-written text if done carelessly. backlog.md 1.57.4 does not refuse Done while AC are open, so TASK-21 AC #4 ("nothing is collapsed if the move to Done is refused") cannot be tested as written.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- Trigger: a refresh shows the last active task (TASK-19) completed. That is a move to the final status this session saw happen; tasks already Done when the session started are never touched. Once per task per session (`$.state` key `collapsed`).
- Safety: read `backlog task <id> --json` again just before writing and work from that; do nothing if it is no longer completed or holds no log-format line. Then one `backlog task edit <id> --notes <kept> --append-final-summary <digest>` call: 1.57.4 applies all or nothing (verified: a refused edit reports "No changes were applied."). Kept notes are every line that is not in the log format, runs of blank lines squeezed to one.
- Digest: a heading line with the count and time span, one bullet per distinct step (with its latest note), and one bullet per blocked or awaiting-approval entry.
- A new option `collapseLogOnDone` (default true) turns it off. A failed edit shows one toast and is not retried.
- AC #4 is reworded: nothing is collapsed unless the CLI shows the task in its final status; the mod never moves a task to Done.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The mod now writes to task files outside report_progress: implementation notes are replaced and the final summary appended, once, when a task this session tracked becomes Done.
- A later `--final-summary` (replace) by Claude would drop the digest; the original lines stay in git history.
- A report_progress call made after the move to Done leaves its line in the notes.
- Two sessions with v0.2 watching the same task could both collapse; the second finds no log lines and writes nothing unless they race within one read-write window.
- The installed v0.1.0 reads collapsed notes as notes with no log entries.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Collapse inside report_progress when state is `done`: Claude often reports done before or without moving the task, and that would collapse a task that is not Done.
- A `/report collapse <id>` command: never runs unless someone remembers it.
- Move the mod into the Done move itself (a tool that sets Done): the mod must not take over task editing (non-goal).
<!-- SECTION:ALTERNATIVES:END -->

