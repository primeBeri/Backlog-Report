---
updated_date: '2026-12-28T01:58:01Z'
id: decision-14
title: >-
  Re-read the shown task after each watch value and when a stat shows its file
  changed (TASK-40)
date: '2026-12-20T22:46:15Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The watch (`task list --json --watch`) emits only when the list JSON changes. A hand edit to a task's notes changes nothing in the list (checked live on 2.0.3 in a scratch project, 2026-12-20: no watch value at all), and a second edit in the same second leaves updatedAt as it was, so neither reached the pane (review CC-5, PF-10, B9; both CLI versions). TASK-40 AC 1 asks for a debounced re-read about 1.2 s after each watch value, which catches the same-second edit but not the hand edit, since a hand edit produces no watch value. Neither CLI has a watch that carries the notes. The mods API has no file watch, but `$.fs.stat` gives a file's size and modification time, and both CLIs name the task file (`path`) in `task <id> --json`. CLAUDE.md requires every read of task data to go through the CLI. The minute tick must make no CLI calls (decision-5). In `claude plugin test` each wait the mocked clock crosses costs about 5 ms, so a timer that runs for ever makes tests that jump hours of mocked time far too slow.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- About 1.2 s after each watch value the shown task is read again, debounced: only the last request runs. The re-read reuses the last task list a refresh used, so it runs only `task <id> --json`.
- The shown task's file (its `path` from `task <id> --json`, under the list entry's `treePath` at a 2.x workspace root, relative to the session folder) is checked with `$.fs.stat` once a second. Only size and modification time are compared; the file's text is never read. A change asks for the same debounced re-read about 0.3 s later. A failed stat (no such file) stops nothing and makes no CLI call.
- The checks run for 5 minutes after any activity: a refresh (every watch value, report_progress, /report, Retry and session start cause one) or a submitted prompt. Then they stop until the next activity, which catches up on a change made meanwhile.
- Re-reads and checks run only while the watch runs, so a failed watch's message is never drawn over (TASK-29), and both stop at session end.
- The minute tick is unchanged and makes no CLI calls.
- A re-read never replaces a running refresh (added by TASK-58, 2026-12-28). A watch value's list counts as the newest as soon as it arrives, not when its refresh ends. A re-read that falls due while the newest refresh is still reading waits for it to end, then runs once, so a slow refresh is not discarded and a second edit in the same second still reaches the pane.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- A hand edit or a same-second second edit reaches the pane within about 1.5 s while the session is active, and at the next prompt or watch value after a quiet spell of more than 5 minutes.
- One stat a second while active, and one extra `task <id> --json` after each watch value (two edits close together share it).
- Task data still comes only from the CLI; the file is a trigger, never parsed or written. **This reads the CLI-only constraint as covering task data, not file metadata: please confirm when accepting.**
- A Backlog.md project found above the session folder has no file at the stat's path: there only the after-watch re-read applies.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Re-read after watch values only (AC 1 as written): hand edits to the notes still never reach the pane.
- Re-read on the minute tick: breaks decision-5 (no CLI calls on ticks) and is up to a minute late.
- Poll `task <id> --json` every few seconds: CLI calls all session long.
- Read the task file to compare: parses the Markdown, against CLAUDE.md.
- A stat timer that never stops: correct, but makes the mocked-clock tests that jump hours far too slow (about 5 ms per crossed wait).
<!-- SECTION:ALTERNATIVES:END -->

