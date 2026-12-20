---
id: TASK-21
title: Collapse log entries into the final summary on Done
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:55Z'
updated_date: '2026-12-19T13:09:39Z'
labels: []
milestone: m-1
dependencies:
  - TASK-16
  - TASK-19
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: low
type: feature
ordinal: 21000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
One log line per report makes implementation notes long on big tasks (a PRD risk). When a task is done, the log lines can be summarised into the final summary to cut noise in the task file, while hand-written notes stay.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 On Done, log-format lines are collapsed into the final summary
- [x] #2 Hand-written notes are left unchanged
- [x] #3 All writes go through `backlog task edit`
- [x] #4 Nothing is collapsed unless the CLI shows the task in its final status; the mod never moves a task to Done itself, so a move that is refused or never made collapses nothing (backlog.md 1.57.4 does not refuse Done while AC are open; decision-7)
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Pure hooks/lib/collapse.ts: splitNotes (non-log lines kept, blank runs squeezed), logDigest (count and span, one bullet per distinct step with its latest note, one per needs-you entry), planCollapse (one `task edit <id> --notes <kept> --append-final-summary <digest>` from fresh task JSON, only when the CLI shows it completed and a log line is left), statusMoves (the trigger).
2. Trigger (decision-7, amended): every task seen In Progress this session is watched with its last list status ($.state `watched`); a change to anything but In Progress is checked once: fresh read, plan, one edit, one toast, never retried.
3. Windows (decision-8): when the engine refuses a line end bound for cmd.exe, the same edit goes through `node <npm shim folder>\node_modules\backlog.md\cli.js`, after checking both answer --version alike (hooks/lib/direct-cli.ts, wired through the client).
4. Option collapseLogOnDone (boolean, default true).
5. Fake CLI applies --notes/--final-summary/--append-final-summary as 1.57.4 does and models the Windows shim; tests "TASK-21 AC n".
6. Also fixed: report_progress's result now gives the reported task's own AC count (it gave the shown task's).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Decision: decision-7. AC #4 was reworded: it read "Backlog.md's Done validation still applies; nothing is collapsed if the move to Done is refused". 1.57.4 does not refuse Done while AC are open (tests/fixtures/backlog-1.57.4/README.md), and the mod never makes the move, so the intent (no collapse unless the task really is Done, Backlog.md's own rules untouched) is kept as: collapse only once the CLI shows the task completed.

Live checks in C:\temp\report-smoke (installed copy disabled with --scope local; headless claude -p --plugin-dir), each on a fresh task with TASK-1 and TASK-2 already In Progress:
- Run 1 (TASK-3): no collapse. FR-1 moved the pane to another In Progress task, so a trigger tied to the shown task never saw the move. The tool result also said "1 / 2 AC" for TASK-3: the shown task's count (a v0.1 bug in the result text). Both fixed with tests; decision-7 amended.
- Run 3 (TASK-5, debug log): the trigger fired, but the engine refused the edit with "EINVAL: a line end or Ctrl-Z cannot go through cmd.exe" (backlog is an npm .cmd shim on Windows). One toast, nothing written. Led to decision-8.
- Run 4 (TASK-6): collapsed through node + cli.js. A two-line hand-written note was kept byte for byte, and the digest was appended to the final summary. A done report sent after the move stays in the notes, as decision-7 says.
Minor choices: success and failure each give one toast naming the task; the digest says "at <time>" when all entries share one minute.
Verified: npm test 155 pass (16 "TASK-21 AC n" tests, 5 direct-CLI tests, 1 result-text test); tsc clean.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the collapse of the report log on Done (decision-7, amended; decision-8). When a task seen In Progress this session moves to another status and the CLI shows it completed, the mod reads it again, then makes one atomic `backlog task edit <id> --notes <kept> --append-final-summary <digest>`. Every line not in the log format stays as written. The digest gives the count and span, the distinct steps and each time the user was needed. Each move is handled once; a refusal gives one toast and is not retried. The option collapseLogOnDone (default true) turns it off. AC #4 was reworded because 1.57.4 does not refuse Done while AC are open: nothing collapses unless the CLI shows the task completed, and the mod never moves a task to Done.

The live checks found two problems, both fixed: the first trigger missed moves when another task was In Progress, and the Windows npm .cmd shim refuses multi-line arguments. The fix for the shim sends the same edit through node and the CLI's own cli.js, after checking both report the same version. The checks also exposed a v0.1 bug in report_progress's result text (it gave the AC count of the task the pane showed, not the reported task), now fixed.

Tests: tests/collapse.test.tsx, tests/direct-cli.test.ts. 155 pass. Verified live on Windows (TASK-6 in the scratch project).

Risks: a later --final-summary replace by Claude drops the digest (git keeps the lines); the Windows path depends on the npm global layout and node on PATH.

Report log, collapsed by backlog-report: 2 reports from 2026-12-19 12:59 to 2026-12-19 13:09.
- Writing failing collapse tests
- Collapse done, verified live on Windows
<!-- SECTION:FINAL_SUMMARY:END -->
