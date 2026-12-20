---
updated_date: '2026-12-20T19:38:39Z'
id: decision-7
title: >-
  Collapse the report log on an observed move to the final status, in one atomic
  CLI edit (TASK-21)
date: '2026-12-19T12:49:22Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
TASK-21 collapses log-format lines into the final summary on Done. Claude moves tasks to Done with the CLI, so the mod gets no Done event. Rewriting notes means replacing the whole section, which can lose a concurrent append or hand-written text if done carelessly. backlog.md 1.57.4 does not refuse Done while AC are open, so TASK-21 AC #4 ("nothing is collapsed if the move to Done is refused") cannot be tested as written.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- Trigger (amended after the live check, 2026-12-19): every task seen In Progress this session is watched, with its status at the last refresh ($.state key `watched`). A watched task whose list status changes to anything but In Progress is checked once for that change. The CLI decides whether the new status is final. Tasks already Done when the session started are never touched. The first design followed the task the pane showed, and the live check showed it misses the move when another task is already In Progress: FR-1 moves the pane on at once.
- Safety: read `backlog task <id> --json` again just before writing and work from that; do nothing if it is not completed or holds no log-format line. Then one `backlog task edit <id> --notes <kept> --append-final-summary <digest>` call: 1.57.4 applies all or nothing (verified: a refused edit reports "No changes were applied."). Kept notes are every line that is not in the log format, runs of blank lines squeezed to one. On Windows the multi-line edit may go through node (decision-8).
- Digest: a heading line with the count and time span, one bullet per distinct step (with its latest note), and one bullet per blocked or awaiting-approval entry.
- A new option `collapseLogOnDone` (default true) turns it off. A failed edit shows one toast and is not retried (the change was handled).
- AC #4 is reworded: nothing is collapsed unless the CLI shows the task in its final status; the mod never moves a task to Done.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The mod now writes to task files outside report_progress: implementation notes are replaced and the final summary appended, once, when a task this session tracked becomes Done.
- A later `--final-summary` (replace) by Claude would drop the digest; the original lines stay in git history.
- A report_progress call made after the move to Done leaves its line in the notes.
- Two sessions with v0.2 watching the same task could both collapse; the second finds no log lines and writes nothing unless they race within one read-write window.
- The installed v0.1.0 reads collapsed notes as notes with no log entries.
- Amended by TASK-30 (v0.3): the collapse runs in the background. It plans from one read, waits about 3 s after the move is seen, reads the task again and writes only if its plan is unchanged; otherwise it leaves the notes as they are and says so in a toast. Every edit the mod sends (report_progress and the collapse) goes through one queue, one at a time.
- Remaining risk (TASK-30): an edit by another process (Claude's own CLI call, a person, another session) can still land between the second read and the collapse's write. On backlog.md 1.57.4, which has no file lock, one of the two writes can then be lost; report_progress re-reads the task and tells Claude to report again when its line is missing, but a lost hand edit is not detected. On backlog.md 2.0, which locks the task file, the losing edit is refused with "being modified by another process": the mod retries its own edit up to 3 times, and Claude may need to retry its own move to Done if a collapse holds the lock at that moment.
- Amended for v0.3 (TASK-24, TASK-33): the collapse map is keyed by (project, id), and at a backlog.md 2.x workspace root the collapse reads and edits the task with `--project <project>` before `task` (decision-11). A task 2.x has archived is never collapsed: its Done card is read-only. The trigger is unchanged on both CLI versions.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Collapse inside report_progress when state is `done`: Claude often reports done before or without moving the task, and that would collapse a task that is not Done.
- A `/report collapse <id>` command: never runs unless someone remembers it.
- Move the mod into the Done move itself (a tool that sets Done): the mod must not take over task editing (non-goal).
<!-- SECTION:ALTERNATIVES:END -->

