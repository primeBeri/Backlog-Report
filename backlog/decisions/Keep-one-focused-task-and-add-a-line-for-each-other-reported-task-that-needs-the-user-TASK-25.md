---
updated_date: '2026-12-26T10:31:54Z'
id: decision-17
title: >-
  Keep one focused task and add a line for each other reported task that needs
  the user (TASK-25)
date: '2026-12-20T22:55:22Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
PRD open question 3: a session may run subagents that each work on their own task, but the pane shows one task. With two subagents reporting, FR-1's pin follows whichever reported last, and the Needs-you banner, toast and marker come only from the shown task, so a blocker on the other task is missed (PRD goal 4). The TASK-25 notes weigh seven options: status quo, one workspace project, grouping by project, an agent-name claim, createdAt order, a list of every In Progress task, and a needs-you line for other tasks. The PRD lists multi-agent dashboards as a non-goal; drawing the pane must make no model calls; 1.57.4 has no file lock (TASK-30).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- Build option 7 as TASK-50 in m-3 (v0.4): the pane keeps one focused task, chosen by FR-1 as before.
- Under the banner, one line per other task that needs the user: "Also needs you · <id> <title>: <blocked | awaiting approval | a question> — <reason>", with the project name first at a 2.x workspace root. Each new reason gets one toast. The compact layout draws the lines too: they belong to the banner.
- Only tasks that report_progress named this session (kept in $.state), that the task list shows In Progress, and that are not the focused task, are read, at most 5, each with `task <id> --json` (with `--project` before `task` on 2.x only, decision-11). A session that reports on one task makes no extra CLI call.
- Needs-you comes from the same rules as the banner: the task's last log entry (decision-13) or an unanswered 2.x question (FR-15).
- No other change to selection, the status line or the log.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- A subagent blocked on another task reaches the user while the pane shows a different task.
- With N other reported tasks In Progress, each refresh makes up to N (at most 5) more `task <id> --json` calls; the minute tick still makes none.
- The pane still flips to the task last reported on (FR-1); this decision does not stop that.
- The 1.57.4 no-lock risk for parallel agents on one task is unchanged.
- PRD open question 3 is answered; the PRD gains an "As built (v0.4)" note.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Status quo: a blocker on a task that is not shown is missed.
- A list of every In Progress task with AC and current step: the multi-agent dashboard the PRD excludes, and a read per task on every refresh.
- Scope to one workspace project, or group by project: workspace roots only, and drifts towards a board.
- An agent-name claim: subagents share one session and one mod instance, so one setting cannot tell them apart; 1.57.4 has no claim.
- createdAt order: stabilises order but does not surface blockers.
<!-- SECTION:ALTERNATIVES:END -->

