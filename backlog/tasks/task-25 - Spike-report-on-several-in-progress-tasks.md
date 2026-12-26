---
id: TASK-25
title: 'Spike: report on several in-progress tasks'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:58Z'
updated_date: '2026-12-20T22:55:43Z'
field_updated_at:
  status: '2026-12-20T22:55:37.368Z'
  assignee: '2026-12-20T22:54:48.868Z'
  content: '2026-12-20T22:55:43.263Z'
labels: []
milestone: m-3
dependencies:
  - TASK-24
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
decisions:
  - decision-17
priority: low
type: spike
ordinal: 25000
workflow_history:
  - at: '2026-12-20T22:54:48Z'
    from: To Do
    status: In Progress
  - at: '2026-12-20T22:55:28Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-20T22:55:37Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
PRD open question 3: a session may run subagents that each work on their own task, but the pane shows one task. This spike decides whether and how to support several, without building it. Options to weigh, from the review (section 6.3): scope the pane to one workspace project; group tasks by project; prefer the task assigned to a configured agent name (2.0 makes assignment a claim with `--take-over`); fall back to createdAt order. Constraint: backlog.md 1.57.4 has no file lock, so parallel agents reporting on one task can lose lines. Moved to v0.4 by D9 in decision-9.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The options and their trade-offs are recorded
- [x] #2 A recommendation is recorded as a Backlog.md decision
- [x] #3 If the recommendation is to build it, a follow-up task is created
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Reread PRD open question 3, review section 6.3, decisions 6, 7 and 11, and how FR-1 and Needs-you behave today.
2. Weigh the review's options plus a full list and a needs-you line; record trade-offs in the notes.
3. Record the recommendation as a decision (proposed).
4. If building, create the follow-up task in m-3 and add it to TASK-43's dependencies.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Spike findings (AC 1): options for several In Progress tasks in one session, for example subagents that each report on their own task.

How v0.3 behaves: the pane shows one task. FR-1 picks the pin (the task last named by report_progress or /report), else the most recently updated In Progress task. With two subagents reporting, the pin follows whichever reported last, so the pane flips between tasks; and the Needs-you banner, toast and marker come only from the shown task, so a blocked subagent on another task is missed while the pane shows the other one. That second effect works against PRD goal 4 ("a clear needs-you state").

Options and trade-offs:
1. Keep one task (status quo). No cost, no new UI. A blocker on a task that is not shown is missed; the pane flips.
2. Scope the pane to one workspace project (2.x). Stops cross-project flips at a root, but does nothing for 1.57.4 or two tasks in one project, and needs a setting.
3. Group by project: one card per project's active task. Covers roots only; drifts towards a board (non-goal), and the full pane grows per project.
4. Prefer the task assigned to a configured agent name (2.0 makes assignment a claim with --take-over). Gives each session a stable task, but subagents share one session and one mod instance, so one setting cannot tell them apart; 1.57.4 has no claim.
5. createdAt order as the tie-break instead of updatedAt. Stable order, but it hides the task that just moved and does not address missed blockers.
6. A list of every In Progress task with its AC and current step. Answers "where is each agent", but is the multi-agent dashboard the PRD lists as a non-goal, and costs one task read per listed task on every refresh.
7. Keep one focused task (FR-1 unchanged) and add one line per other task that needs the user: "Also needs you · BACK-3 Write docs — <reason>", with one toast per new reason. Only tasks report_progress named this session and still In Progress are read, at most 5, so a single-task session makes no extra CLI call. Reads the same facts as the banner (log state, 2.x questions) through task <id> --json. Not a dashboard: it shows only what needs the user.

Constraint: backlog.md 1.57.4 has no file lock, so parallel agents reporting on one task can lose a line; report_progress detects a missing line and asks Claude to report again (TASK-30), and 2.0 refuses the second edit. None of the options changes that; the README already says parallel agents should not report on one task.

Recommendation: option 7 (decision-17), built as TASK-50 in m-3.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Spike done; no code. The notes weigh seven options for several In Progress tasks (status quo, one workspace project, grouping by project, an agent-name claim, createdAt order, a list of every task, a needs-you line for other tasks) against the PRD non-goal of multi-agent dashboards, the no-token-cost rule, CLI calls per refresh, and the 1.57.4 no-lock constraint.

Recommendation (decision-17, proposed): keep one focused task (FR-1 unchanged) and add an "Also needs you" line, with one toast per new reason, for each other task report_progress named this session that is still In Progress and needs the user; at most 5 such tasks are read, so a single-task session makes no extra CLI call. It fits the CLAUDE.md hard constraints, so it is built in this release as TASK-50 (m-3), now a dependency of TASK-43.

Risks: the pane still flips to the task reported on last; parallel agents on one task can still lose a line on 1.57.4 (TASK-30 detects it).

Report log, collapsed by backlog-report: 3 reports from 2026-12-20 22:54 to 2026-12-20 22:55.
- Weighing the several-tasks options
- Options recorded; decision-17 proposed; TASK-50 created — Recommend option 7: one focused task plus Also needs you lines; TASK-50 added to TASK-43 deps
- Done; building TASK-50

Report log, collapsed by backlog-report: 3 reports from 2026-12-20 22:54 to 2026-12-20 22:55.
- Weighing the several-tasks options
- Options recorded; decision-17 proposed; TASK-50 created — Recommend option 7: one focused task plus Also needs you lines; TASK-50 added to TASK-43 deps
- Done; building TASK-50
<!-- SECTION:FINAL_SUMMARY:END -->
