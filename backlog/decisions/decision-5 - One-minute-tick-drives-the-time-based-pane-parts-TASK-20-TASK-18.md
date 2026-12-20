---
updated_date: '2026-12-20T18:16:16Z'
id: decision-5
title: One minute tick drives the time-based pane parts (TASK-20, TASK-18)
date: '2026-12-19T12:49:20Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The no-report-for-10-minutes hint (TASK-20) and the elapsed time (TASK-18) change with the clock, not with the task file. The pane redraws only when a `$.state` value it read changes, so checking when the pane redraws would never show the hint on a pane nobody touches. Drawing must make no model calls, and the hint must work across midnight.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Start one `$.clock.every(60_000)` timer at session start (stopped at session end; a hot reload stops it and session.start starts it again). Each tick writes the time to a `$.state` value `now`, which the pane reads while drawing a task; every refresh writes it too. The hint and the elapsed time are pure functions of the log timestamps (local `YYYY-MM-DD HH:MM`, read as a local date and time, so the date carries across midnight) and that time.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- One pane redraw a minute while a task is shown; no CLI calls and no model calls on a tick.
- Tests drive the time with `mock.clock` (`advance`).
- Hint and elapsed time are at most a minute late.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- `$.clock.after` armed for the moment the newest entry turns 10 minutes old, re-armed on each refresh: no redraws while waiting, but the elapsed time would still need a minute tick, and a sleeping machine can miss the moment.
- Check only when the pane redraws: the hint never appears on an idle pane, which is exactly when it is needed.
<!-- SECTION:ALTERNATIVES:END -->

