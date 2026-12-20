---
updated_date: '2026-12-20T19:26:10Z'
id: decision-6
title: >-
  Done card: final status from the CLI's completed flag, last active task
  remembered for the session (TASK-19, FR-12)
date: '2026-12-19T12:49:21Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
FR-12: when the task reaches the final status, show its final summary until the next task starts. v0.1 selection (FR-1) shows the empty state once nothing is In Progress, unless a task is pinned. Claude usually moves a task to Done with the CLI, so often nothing is pinned. Status names are configurable, so "Done" cannot be assumed.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- A task is in its final status when `backlog task <id> --json` marks its own node in `dependencyGraph.nodes` `completed: true` (recorded from 1.57.4 in tests/fixtures; the same on 2.0.0).
- The mod keeps the last task it showed in the In Progress status in `$.state` (key `lastActive`). Selection gains one step before the empty state: the last active task, if the CLI shows it completed. In Progress tasks still win, so the card stays until another task becomes active.
- The Done card shows the header, the AC bar and the final summary, or "No final summary was written." when there is none; no current step, log, hint or elapsed time. The status line entry is cleared.
- Amended by TASK-33 (decision-9 D8, proposed with v0.3): with no task In Progress, when a pinned task and the last active task compete, the newer of the two wins. The pin dates from when it was last set (`pinnedAt`, by /report <id> or report_progress); the last active task from when it became a different task (`lastActiveAt`); a tie goes to the pin. When the winner gives nothing (the last active task is not Done, or a task that left the list no longer exists), the other one is shown.
- Amended by TASK-33: a pinned or last active task that is no longer in `task list` (backlog.md 2.x archives a finished task into completed/, B8) is read with `task <id> --json`. An archived Done task draws a read-only Done card ("Archived: read-only…"), and the mod writes nothing to it (no collapse).
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The empty state is no longer shown right after the last active task is finished; it shows the Done card instead (FR-12 intent). With no task finished this session, the empty state is as in v0.1.
- With other tasks already In Progress, FR-1 moves the pane to one of them as soon as the task is finished, so no Done card is shown (seen in the live check; the log still collapses, decision-7).
- One extra `task <id> --json` read per refresh while the card shows.
- Two more `$.state` keys and a new view shape tag.
- TASK-33: an old pin no longer hides the just-finished task's Done card; a pin set while the task was active still wins after it. Two more `$.state` keys (`pinnedAt`, `lastActiveAt`).
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Compare status with "Done" or a new option: breaks on projects with other status names.
- Pin every task the pane shows: changes FR-1's pin meaning (several In Progress tasks would stick to an old one).
- Keep the last active task in `$.store` across sessions: a new session would open on an old Done card.
<!-- SECTION:ALTERNATIVES:END -->

