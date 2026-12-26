---
id: TASK-50
title: Show other reported tasks that need you beside the focused task
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T22:55:22Z'
updated_date: '2026-12-20T22:59:57Z'
field_updated_at:
  status: '2026-12-20T22:59:51.677Z'
  assignee: '2026-12-20T22:56:10.485Z'
  content: '2026-12-20T22:59:57.373Z'
labels: []
milestone: m-3
dependencies:
  - TASK-25
decisions:
  - decision-17
modified_files:
  - hooks/lib/elsewhere.ts
  - hooks/lib/pane-tree.ts
  - hooks/register.tsx
  - types/index.d.ts
  - tests/elsewhere.test.tsx
  - PRD Backlog Task Report pane for Claude Code.md
priority: low
type: feature
ordinal: 50000
workflow_history:
  - at: '2026-12-20T22:55:23Z'
    status: To Do
  - at: '2026-12-20T22:56:10Z'
    from: To Do
    status: In Progress
  - at: '2026-12-20T22:59:43Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-20T22:59:51Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow-up of the TASK-25 spike (decision-17). The pane keeps one focused task (FR-1). When another task that report_progress named this session is still In Progress and needs the user (its last log entry is blocked or awaiting-approval, or it has an unanswered backlog.md 2.x question), the pane shows one "Also needs you" line for it under the banner and toasts once per new reason. Only reported, In Progress, non-focused tasks are read, at most 5, so a single-task session makes no extra CLI call.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Another reported In Progress task that is blocked, awaiting approval or has an unanswered 2.x question shows an Also needs you line with its id, title and reason, in the full and compact layouts
- [x] #2 Each new reason on another task gives one toast; a working report on that task removes its line
- [x] #3 Only tasks report_progress named this session, still In Progress and not focused, are read, at most 5, with --project before task on 2.x only; a single-task session makes no extra CLI call and the minute tick makes none
- [x] #4 Tests cover both CLI fakes, a 2.x workspace root and the single-task case
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Failing tests: candidates (reported, In Progress, not focused, at most 5), readElsewhere with --project on 2.x only, the line text, pane tree in both layouts and on a Done card, mod tests on both fakes, a 2.0 root, single-task and tick cases.
2. hooks/lib/elsewhere.ts (pure); PaneContext.elsewhere and alsoNeeds in pane-tree.ts.
3. Adapter: reported, elsewhere and toasted in $.state (contract updated); read candidates in refresh; one toast per needs-you key, shared with the banner.
4. PRD As built (v0.4) notes and open question 3.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Built as decision-17 describes. One shared toasted list in $.state keeps one toast per needs-you key whether the banner or an Also needs you line shows it first (the subagent case: blocked on BACK-3, then working on BACK-1, gives one toast). The 2.0 root reads the other project with backlog --project shop task BACK-1 --json. Reads happen only when a refresh finds candidates, so single-task sessions and the minute tick make no extra call. npm test 439 pass / 0 fail; npm run build exits 0 with the type check.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The pane keeps one focused task (FR-1) and now shows an "Also needs you · [Project · ]<id> <title>: <blocked | awaiting approval | a question> — <reason>" line under the banner, in the full and compact layouts and above a Done card, for each other task report_progress named this session that is still In Progress and needs the user.

- Only those tasks are read, at most 5, with --project before task on 2.x only; a single-task session and the minute tick make no extra CLI call.
- One toast per reason, shared with the banner, so a subagent's blocker that was already toasted is not toasted again when the pane moves on.
- PRD: open question 3 settled; As built (v0.4) notes for FR-5, FR-7, FR-9 and the Freshness NFR.

Evidence: tests/elsewhere.test.tsx (14 tests: candidates, reads, line text, layouts, the subagent case, a new reason and its removal, single-task and tick cases on both fakes, and a 2.0 workspace root); npm test 439 pass / 0 fail; npm run build exits 0 with the type check. Decision-17 (proposed).

Report log, collapsed by backlog-report: 3 reports from 2026-12-20 22:56 to 2026-12-20 22:59.
- Writing failing tests for Also needs you lines
- Also needs you lines built; tests and build green — 439 pass / 0 fail on both fakes and a 2.0 root
- Done; committing

Report log, collapsed by backlog-report: 3 reports from 2026-12-20 22:56 to 2026-12-20 22:59.
- Writing failing tests for Also needs you lines
- Also needs you lines built; tests and build green — 439 pass / 0 fail on both fakes and a 2.0 root
- Done; committing
<!-- SECTION:FINAL_SUMMARY:END -->
