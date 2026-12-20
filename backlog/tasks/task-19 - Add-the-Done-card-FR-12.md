---
id: TASK-19
title: Add the Done card (FR-12)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:53Z'
updated_date: '2026-12-19T13:09:39Z'
labels: []
milestone: m-1
dependencies:
  - TASK-16
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: medium
type: feature
ordinal: 19000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
When a task finishes, the pane should show what was achieved rather than switch straight to an empty state, so the user can read the outcome on their next glance.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 When the task reaches the final status, the pane shows its final summary
- [x] #2 The Done card stays until another task becomes active
- [x] #3 A placeholder is shown when the task has no final summary
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. View model: optional `done: { summary }` when `task <id> --json` marks the task's own dependencyGraph node completed (decision-6); absent otherwise, so v0.1 view models are unchanged.
2. Selection: selectActiveTask gains lastActive; after the v0.1 steps (pinned In Progress, newest In Progress, pinned any status) and before the empty state, the last active task is chosen on condition it is Done; computePaneState shows the empty state when it is not.
3. Adapter: $.state `lastActive` set whenever a refresh shows a task in the In Progress status; view shape tag view-2; contract updated.
4. Pane tree: Done card (header, AC bar, a "Done" box with the final summary or "No final summary was written."), no current step or log, in both layouts. Status line cleared for a Done card.
5. Tests first, "TASK-19 AC n: …", on the recorded 1.57.4 Done fixtures (task.BACK-1.done.json, task.BACK-3.done-no-summary.json, task-list.back-1-done.json); fixtures README updated.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Decision: decision-6 (final status from the CLI's completed flag; last active task kept in $.state for the session).

- [2026-12-19 12:52] working · Writing failing Done card tests

- [2026-12-19 12:54] done · Done card done, tests green

Minor choices: the card keeps the header and AC bar and drops the current step, log, banner and needs-you (an old blocked line on a Done task raises no toast or marker); same card in the full and compact layouts; the FR-10 status entry is cleared for a Done card. A last active task the CLI shows not completed (moved back to To Do) gives the v0.1 empty state. The view model's `done` field is present only when completed, so v0.1 view models are unchanged; view shape tag bumped to view-2.
Fixtures: three new recordings from 1.57.4 (task.BACK-1.done.json, task.BACK-3.done-no-summary.json, task-list.back-1-done.json), README updated.
Verified: npm test 116 pass (8 new "TASK-19 AC n" tests); tsc clean.

Live check (2026-12-19, during TASK-21): with other tasks already In Progress, FR-1 moves the pane to one of them as soon as the task is finished, so no Done card shows in that case; recorded in decision-6's consequences.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the FR-12 Done card. A task is Done when `backlog task <id> --json` marks its own dependencyGraph node completed (decision-6), so custom status names work. The pane then shows the header, the AC bar and a "Done" box with the final summary, or "No final summary was written." The card follows the task even when nothing is pinned: the adapter keeps the last task it showed In Progress in $.state `lastActive`, and selection falls back to it, only while it is Done, after the v0.1 steps. Any newly active task replaces the card.

Tests: tests/done-card.test.tsx on three new recorded 1.57.4 fixtures, on all four surfaces. 116 pass; v0.1 tests unchanged.

Follow-up: a new session does not reopen an old Done card (session-scoped by design).
<!-- SECTION:FINAL_SUMMARY:END -->
