---
id: TASK-16
title: Verify and release v0.1
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:51Z'
updated_date: '2026-12-19T12:33:35Z'
labels: []
milestone: m-0
dependencies:
  - TASK-4
  - TASK-5
  - TASK-6
  - TASK-7
  - TASK-8
  - TASK-9
  - TASK-10
  - TASK-11
  - TASK-12
  - TASK-13
  - TASK-14
  - TASK-15
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: task
ordinal: 16000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.1 is the Must rows of the PRD. It is done only when every release acceptance criterion in the PRD passes and a real run confirms the pane works beside backlog-pane on more than one surface.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each of the PRD's 8 release acceptance criteria is covered by a passing automated test
- [x] #2 With the mod and backlog-pane both loaded, both commands work and neither pane changes the other
- [x] #3 A manual smoke test on a sample Backlog.md project passes in the terminal and the desktop app
- [x] #4 The release is tagged v0.1.0
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Name a test for each of the PRD's 8 release ACs: add 'release AC 4' (hand-written note line absent from the pane log) and 'release AC 8' (an inline backlog-pane stand-in plugin registering /backlog and its own pane, loaded with this mod: both commands answer, each pane draws only its own tree, and opening or redrawing one leaves the other's state unchanged).
2. Run npm test and npm run build; check AC 1.
3. AC 2 automated part covered by the AC 8 test; the real backlog-pane check, the manual smoke test (terminal and desktop) and the v0.1.0 tag wait for the user. Leave the task In Progress with a note listing them.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Automated checks done (2026-12-19):
- npm test: 95 pass, 0 fail. Each of the PRD's 8 release ACs has a test named 'release AC n' (AC 1 and 5 in pane.test.tsx, AC 2 in report-progress.test.ts, AC 3 in needs-you.test.ts, AC 4 and 8 in release.test.tsx, AC 6 and 7 in errors.test.tsx).
- npm run build: exit 0 (fixtures current, tsc, adapter boundary, claude plugin validate: passed with warnings for the CLAUDE.md at the root and the missing icon).
- Release AC 8 is tested against an inline stand-in for backlog-pane (its own /backlog command, pane and state): both commands answer, each pane draws only its own tree, and neither changes what the other draws. AC 2 here stays open until the real backlog-pane check.
- Real headless run: claude -p "/report" --plugin-dir <repo> in a scratch Backlog.md project (backlog.md 1.57.4) printed 'Task Report: BACK-1 Add login form (3 / 5 AC).' No backlog watch process was left running afterwards.

WAITING FOR THE USER (only they can do these):
1. Manual smoke test on a sample Backlog.md project in the terminal and in the desktop app (AC 3): claude --plugin-dir . then /report, a report_progress call, a blocked state, and a direct backlog task edit.
2. Load backlog-pane beside this mod and check that /backlog and /report both work and neither pane changes the other (AC 2).
3. Tag the release v0.1.0 (AC 4), after TASK-15's repo is published. Nothing has been pushed, merged or tagged.

Found during verification (2026-12-19): in backlog.md 1.57.4, --check-ac takes one index per flag and reads '--check-ac 1,3' as 1 alone, exiting 0. Fixed: buildEditArgs now emits one flag per AC (TASK-5 AC #3 reworded, with notes on TASK-5 and TASK-11). The fake CLI now reads the flag the same way. New tests: the buildEditArgs case and 'checkAc [3, 4] checks both AC in one task edit: the pane shows 4 / 5'. The same quirk had left TASK-1 to TASK-14 marked Done with only AC #1 recorded, and TASK-15 with only #3. Their intended AC were re-checked with one flag each, and each task has a note saying so. Recorded in tests/fixtures/backlog-1.57.4/README.md and CLAUDE.md. Tests now 96 pass, 0 fail.

Smoke test in the terminal by the user (2026-12-19, throwaway TASK-28, session 'claude --plugin-dir .' on Claude Code 2.1.353):
- The pane opened by itself on the first report_progress call and showed TASK-28 with 2 / 3 AC, the 'Needs you · Blocked' banner with the note, 'Now: Waiting on a decision', and only the two dated log lines. The hand-written CLI note was left out. The user's screenshot confirms this.
- RELEASE BUG found and fixed: every report_progress call was reported to the model as failed ('result that does not match its output shape'), although each edit landed. reportProgress returned { result: { taskId, logged }, content }, and 2.1.353 accepts a plugin tool's result only as a string, an array of content blocks or undefined. The vendored 2.1.352 types say unknown and the test kit checks no output shape, so neither tsc nor the tests caught it. Fix: result is now the summary string ('Reported on <id>. n / m AC. Logged: <line>'). New test: 'the tool answers with a result Claude Code accepts…'. Confirmed live with a headless claude -p call in a scratch project on 2.1.353: is_error false, line logged. Recorded in CLAUDE.md under Testing.
- Still open: AC #3 needs the desktop app run, plus the rest of the terminal checklist on the fixed build. TASK-28's 'a direct CLI edit refreshes the pane' is unconfirmed, because the mod hot-reloaded at 09:53 when the fix was written, which also re-reads the task.

Terminal smoke test, continued by the user (2026-12-19, fixed build hot-reloaded into 'claude --plugin-dir .'):
- A direct 'backlog task edit TASK-28 --check-ac 3' moved the pane to 3 / 3 without /report being run. The watch path works live.
- A report_progress 'working' call at 09:58 succeeded on the fixed build. The pane logged it as the newest line ('Now: Unblocked, checking direct CLI edit') and cleared the Needs-you banner. Confirmed by the user's screenshot.
- TASK-28 was then archived and deleted by the user, so its AC #3 was not checked; this note stands in for it.
Still to do for AC #3: '/report' and '/report <id>' typed in the terminal, the error state with Retry, and the whole checklist in the desktop app.

Terminal checklist run by the user (2026-12-19, scratch project C:\temp\report-smoke, Claude Code 2.1.353, fixed build):
- Steps 1-7 passed: /report on a fresh task, a working call with checkAc [1], checkAc [2, 3] in one call reaching 3 / 3, the blocked banner with a toast once and a status entry, awaiting approval, clearing on working, and /report TASK-2.
- Step 8 passed: stopping the session's watch showed 'Live updates stopped' with Retry. Retry started a new watch, and a dated line appended with the CLI at 10:17 appeared in the pane without /report.
- Steps 9 (no project, then Retry after backlog init) and 10 (no backlog on PATH) are still to run, then the desktop app checklist.

Steps 9 and 10 passed (user, 2026-12-19):
- Step 9: outside a project, /report showed 'No Backlog.md project here' with Retry. After backlog init, Retry moved the pane to the empty state.
- Step 10: with npm removed from PATH, /report showed 'The backlog CLI is not installed' with the install hint and Retry.
The terminal half of AC #3 is complete. The desktop app checklist is still to run.

Desktop app and backlog-pane checks passed (user, 2026-12-19):
- Desktop app: the mod was installed from the local marketplace and steps 1-7 run in the Code tab. Pass.
- Beside backlog-pane (ezmg/backlog-pane): /backlog and /report both work, each edits the other's view only through the task file, and neither pane's own state changes. Pass.
AC #2 and #3 checked. Only AC #4 (tag v0.1.0) remains. It waits for TASK-15 (publish the repo, merge feat/v0.1 into main), then the user tags main.

2026-12-19: tagged v0.1.0, an annotated tag on main at 78c2563 (after PR #1 and PR #2), and pushed it to origin at the user's request.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
v0.1 of backlog-report is verified and released as tag v0.1.0 on github.com/primeBeri/Backlog-Report.

Automated: npm test gives 97 pass, with a test named for each of the PRD's 8 release AC. AC 8 runs against an inline backlog-pane stand-in. npm run build passes.
Manual, by the user on Claude Code 2.1.353:
- the 10-step terminal smoke test (report_progress, several AC in one call, blocked and awaiting-approval banners, /report <id>, watch stop and Retry, no project, CLI missing)
- the desktop app run
- the check beside the real backlog-pane
All passed.

Found and fixed during verification:
- backlog.md 1.57.4 reads '--check-ac 1,3' as 1 only. buildEditArgs now sends one flag per AC, and the AC records for TASK-1 to TASK-15 were repaired.
- Claude Code 2.1.353 refuses a plugin tool's non-string result, so report_progress returns a string. A test checks it.

Follow-ups, not v0.1: the Should/Could tasks TASK-17 to TASK-27 for v0.2 and v0.3.
<!-- SECTION:FINAL_SUMMARY:END -->
