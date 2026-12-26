---
id: TASK-43
title: Verify and release v0.4
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:36:27Z'
updated_date: '2026-12-26T12:23:43Z'
field_updated_at:
  status: '2026-12-26T12:23:38.437Z'
  assignee: '2026-12-20T23:00:10.752Z'
  content: '2026-12-26T12:23:43.231Z'
labels: []
milestone: m-3
dependencies:
  - TASK-27
  - TASK-25
  - TASK-39
  - TASK-40
  - TASK-41
  - TASK-42
  - TASK-50
  - TASK-51
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
  - PRD Backlog Task Report pane for Claude Code.md
priority: medium
type: task
ordinal: 43000
workflow_history:
  - at: '2026-12-20T23:00:10Z'
    from: To Do
    status: In Progress
  - at: '2026-12-20T23:13:27Z'
    checked: {ac: [1, 3, 4]}
  - at: '2026-12-26T12:23:38Z'
    from: In Progress
    status: Done
    checked: {ac: [2, 5]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.4 (milestone m-3) adds the outcome of the several-tasks spike (TASK-25) and the polish fixes from the review (section 6.3). It ships once they pass on both backlog.md 1.57.4 and 2.0 and earlier behaviour is unchanged. Do not start m-3 work until v0.3.0 is released (decision-9, D9). If TASK-25 recommends building multi-task support, add that follow-up task to this task's dependencies.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 All automated tests pass on both fixture sets, including the v0.1 release acceptance criteria
- [x] #2 A manual smoke test passes in the terminal on backlog.md 1.57.4 and 2.0, and in the desktop app on 2.0
- [x] #3 Any follow-up task created by the TASK-25 spike is done or moved out of m-3
- [x] #4 Build and tests are run again on the current Claude Code release
- [x] #5 The release is tagged v0.4.0
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-20, prepared on feat/v0.4: version 0.4.0 in plugin.json, package.json and package-lock.json (where v0.3.0 bumped it; hooks/lib/version.ts keeps the tested CLI versions 1.57.4 and 2.0.0); README and CLAUDE.md status and scope updated for v0.4. Not tagged.

AC #1: npm test 439 pass / 0 fail; the main suites run on the 1.57.4 and 2.0.0 fakes (forEachCli), release.test.tsx (the v0.1 release AC) included. AC #4: npm run build exits 0 with the type check, on Claude Code 2.1.353 (claude --version; the current release). AC #3: the spike's follow-up TASK-50 is Done in m-3. Global backlog 2.0.3 is npm latest, so no newer 2.0.x needed comparing with the 2.0.0 fixtures.

Headless live checks (claude -p --plugin-dir <repo> --strict-mcp-config, installed backlog-report and backlog-pane disabled at local scope in each scratch project; status lines and toasts read from --debug-file logs): C:\temp\lc4-v1 (prefix-installed 1.57.4 via the project's env.PATH; the project was not upgraded) and C:\temp\lc4-v2 (global 2.0.3). On both: /report drew BACK-1 (0 / 3 AC); report_progress checked AC #1 then #2 and #3; a by-hand notes-only edit reached the status line in 0.9 s; two edits 0.12 s (1.57.4) and 0.37 s (2.0.3) apart both reached the pane (2.0.3 showed A then B; 1.57.4 went straight to B, with both in the log); after the move to Done the collapse moved 5 reports into the final summary and left the log-format line inside a code fence alone; the done report sent 10 s later stayed in the notes. Scratch projects deleted.

Manual-Checks.md overwritten for the v0.4 smoke test: A (terminal, 1.57.4 via env.PATH), B (terminal, 2.0.3), C (desktop, 2.0.3, with the compact error line), D (TASK-44 demo project and screenshot to C:\temp\v04-shots\task-report-pane.png), known behaviour, failure capture, release steps (accept decisions 13-17, merge PR #12, start the second goal) and cleanup. Left for the user: AC #2 (the manual smoke test) and #5 (the tag, in the second goal).

2026-12-26: the user reports the manual smoke test passed: Manual-Checks.md sections A (terminal, 1.57.4), B (terminal, 2.0.3), C (desktop, 2.0.3) and D (README screenshot at C:\temp\v04-shots\task-report-pane.png, checked: no private details). The user accepted decision-13 to decision-17. AC #2 and #5 are left for the release goal.

2026-12-26: TASK-51 is Done, so every dependency is. npm test is now 641 pass / 0 fail on 1.57.4, 2.0.0 and 2.0.6; npm run build exits 0; a headless live check on 2.0.6 passed.

2026-12-26: the user passed every section of Manual-Checks.md (AC #2). PR #12 merged as 4781e45; v0.4.0 tagged there and released: https://github.com/primeBeri/Backlog-Report/releases/tag/v0.4.0. The installed copy was updated to 0.4.0. Found after the merge: .gitattributes did not cover the 2.0.6 fixtures, so npm test fails in a fresh Windows clone; fixed in its own PR, the released mod is not affected.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
v0.4.0 is released for backlog.md 1.57.4 and 2.0.x: npm test 641 pass / 0 fail on the 1.57.4, 2.0.0 and 2.0.6 fakes, the build exits 0, the manual smoke test passed, and the installed copy is 0.4.0.

Report log, collapsed by backlog-report: 2 reports from 2026-12-20 23:13 to 2026-12-26 12:21.
- Release prepared; manual smoke test handed over
- Releasing v0.4.0 — PR #12 merged; starting point checked
- Needed you (awaiting approval, 2026-12-20 23:13): AC #2 (Manual-Checks.md A-D) and #5 (tag) left for the user and the second goal
<!-- SECTION:FINAL_SUMMARY:END -->
