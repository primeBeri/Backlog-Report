---
updated_date: '2026-12-27T20:26:18Z'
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
- A new option `collapseLogOnDone` (default true) turns it off. A failed edit shows one toast and is not tried again later (the change was handled); a refusal by the file lock follows the rule below.
- AC #4 is reworded: nothing is collapsed unless the CLI shows the task in its final status; the mod never moves a task to Done.
- One session at a time (added by TASK-56, 2026-12-27): before its last read, a session takes a lease on the task in the plugin's store (`$.store`, shared by the user's sessions; a conditional write that only one session can win) and gives it back after the write. Another session waits up to about 10 seconds for it, then reads, finds no log line and writes nothing. A lease left by a session that died runs out after 5 minutes. If the lease cannot be had, the notes stay as they are and a toast says so.
- Never resend a replacement (added by TASK-56): the read, the plan and the write are one slot of the write queue. If the CLI refuses the write because the task is locked, someone else has just written, so the task is read and planned again before the next try, up to 3 more times. Only report_progress, which appends, sends the same edit again.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The mod now writes to task files outside report_progress: implementation notes are replaced and the final summary appended, once, when a task this session tracked becomes Done.
- A later `--final-summary` (replace) by Claude would drop the digest; the original lines stay in git history.
- A report_progress call made after the move to Done leaves its line in the notes.
- Two sessions up to v0.4.0 could both collapse one move and leave the digest twice, as in seven tasks of this repository (cleaned by TASK-56). The lease prevents it from v0.4.1 on, between sessions that all run v0.4.1 or later under one Claude Code configuration folder.
- The installed v0.1.0 reads collapsed notes as notes with no log entries.
- Amended by TASK-30 (v0.3): the collapse runs in the background. It plans from one read, waits about 3 s after the move is seen, reads the task again and writes only if its plan is unchanged; otherwise it leaves the notes as they are and says so in a toast. Every edit the mod sends (report_progress and the collapse) goes through one queue, one at a time.
- Remaining risk (reworded by TASK-56): backlog.md 2.x's file lock does not protect the notes by itself. It refuses only an edit that overlaps another. An edit by another process that starts and ends between the collapse's last read and its write is not refused, and the line it added is lost, on every CLI version (seen on the real 2.0.6 and 2.1.0; the gap is a fraction of a second). backlog.md has no edit that applies only if the task is unchanged, so the mod cannot close this gap. On 1.57.4, which has no lock, overlapping edits can also lose one of the two. report_progress reads the task again and tells Claude to report again when its line is missing; a lost hand edit is not detected. On 2.x Claude may need to retry its own move to Done if a collapse holds the lock at that moment.
- Amended for v0.3 (TASK-24, TASK-33): the collapse map is keyed by (project, id), and at a backlog.md 2.x workspace root the collapse reads and edits the task with `--project <project>` before `task` (decision-11). A task 2.x has archived is never collapsed: its Done card is read-only. The trigger is unchanged on both CLI versions.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Collapse inside report_progress when state is `done`: Claude often reports done before or without moving the task, and that would collapse a task that is not Done.
- A `/report collapse <id>` command: never runs unless someone remembers it.
- Move the mod into the Done move itself (a tool that sets Done): the mod must not take over task editing (non-goal).
<!-- SECTION:ALTERNATIVES:END -->

