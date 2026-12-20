---
id: TASK-22
title: Verify and release v0.2
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:56Z'
updated_date: '2026-12-20T18:17:32Z'
labels: []
milestone: m-1
dependencies:
  - TASK-17
  - TASK-18
  - TASK-19
  - TASK-20
  - TASK-21
  - TASK-28
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: medium
type: task
ordinal: 22000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.2 adds the Should rows and two risk mitigations. It ships once they pass and v0.1 behaviour is unchanged.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 All automated tests pass, including the v0.1 release acceptance criteria
- [x] #2 A manual smoke test passes in the terminal and the desktop app
- [x] #3 The release is tagged v0.2.0
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Run the full suite and build; confirm every v0.1 "release AC n" test still passes and the type check runs (AC #1).
2. Release prep on feat/v0.2: README (v0.2 features, the collapseLogOnDone option, Windows note), CLAUDE.md status/layout, version 0.2.0 in plugin.json, package.json and marketplace.json.
3. Headless regression check of the dev copy in C:\temp\report-smoke (/report and report_progress).
4. Notes: one line per major decision (decision-3 to decision-8); numbered manual smoke-test steps for the terminal and the desktop app (v0.2 features plus a v0.1 regression pass); the release steps that follow the user's pass.
5. Update the draft PR. AC #2 (manual smoke test) and AC #3 (tag) are left for the user.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
- [2026-12-19 13:09] working · Release prep: suite, docs, version

Major decisions for review (all proposed):
- decision-3: one status line; the FR-7 needs-you marker takes precedence over the FR-10 entry (TASK-17)
- decision-4: elapsed time counts from the first log entry of the current spell, as 1.57.4 has no workflowHistory; TASK-18 AC #1-#3 and title reworded
- decision-5: one $.clock.every(60 s) tick writes $.state `now` and drives the stale hint and elapsed time (TASK-20, TASK-18)
- decision-6: Done card from the CLI's dependencyGraph `completed` flag, last active task kept for the session (TASK-19)
- decision-7: collapse the log when a task seen In Progress this session moves off it and the CLI shows it completed, in one atomic task edit; option collapseLogOnDone; TASK-21 AC #4 reworded (amended after the live check)
- decision-8: on Windows, send multi-line edits to the same CLI through node + its cli.js when the npm .cmd shim is refused (TASK-21)

AC #1 evidence (2026-12-19, feat/v0.2): npm test exit 0, 155 pass, 0 fail, including release AC 1-8; every AC of TASK-17 to TASK-21 has tests named "TASK-n AC m". npm run build exit 0 with the type check run (tsc over 44 files including .claude-plugin/types/claude-code/index.d.ts, Claude Code 2.1.353 = the declarations' version), adapter boundary ok, claude plugin validate passed (the CLAUDE.md-at-root and missing-icon warnings predate v0.2). Headless regression in C:\temp\report-smoke: /report, /report <id>, and the no-project error answered as in v0.1.
Release prep on the branch: version 0.2.0 in plugin.json, package.json and package-lock.json; README and CLAUDE.md updated. Not tagged, not merged.
Found, not changed (pre-existing in v0.1.0): `/report <id>` on a task that is not In Progress, while another task is, shows the In Progress task and replies "No task <id> was found" though the task exists. FR-1 selection order; left for a decision.

Manual smoke test (AC #2). Setup:
S1. In the repo: git checkout feat/v0.2 && git pull.
S2. cd C:\temp\report-smoke. The installed v0.1.0 is disabled there (local scope), so the branch can be loaded beside nothing. Clear other active tasks: backlog task edit TASK-1 TASK-2 -s "To Do". Then: backlog task create "Smoke v0.2" --ac "One" --ac "Two" --ac "Three" -s "In Progress", and add a two-line hand-written note: backlog task edit <id> --append-notes "Hand-written line A" (then edit the file's notes by hand to add a second line B directly under A, no blank line).
S3. Terminal: claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report

Terminal, v0.2 features:
1. /report: the pane shows the task at 0 / 3; the status line shows `<id> · 0/3 AC`.
2. Ask Claude to report working, step "Starting", checkAc [1]: 1 / 3, "Now: Starting", "In progress for under a minute" under the status/priority line; status line `<id> · 1/3 AC · Starting`.
3. Ask for a report with a step over 40 characters: the status-line entry ends in "…" and stays on one line.
4. Ask for a blocked report with a note: banner and one toast; the status line shows `Needs you · <id> · <note>`. Then a working report: banner gone, the status line shows the entry again.
5. Leave the session idle 10 minutes after a working report: "No report since HH:MM: the report may be out of date." appears under the current step without touching the pane, and the elapsed time moves on each minute. The next report clears the hint.
6. Move the task to Done with the CLI yourself: backlog task edit <id> --check-ac 2 --check-ac 3 --final-summary "Smoke done." -s Done. Within a couple of seconds: a Done card with "Smoke done." followed by the "Report log, collapsed by backlog-report: …" digest; a toast "backlog-report collapsed N report log entries of <id> into its final summary."; the status line is empty. Check the file: backlog task view <id> --plain shows lines A and B unchanged and no dated log lines in the notes.
7. /report again: the Done card stays. Then backlog task edit TASK-2 -s "In Progress": the pane moves to TASK-2 within 2 s.
8. Placeholder: backlog task edit TASK-2 -s Done (TASK-2 has no final summary): the card shows "No final summary was written." (TASK-2 has dated lines from earlier smoke tests, so expect the collapse toast too.)
9. Option off: /config → backlog-report → collapseLogOnDone off. Create a task, set it In Progress, have Claude report once, move it to Done with the CLI: no toast, and the dated line stays in the notes. Turn the option back on.

Terminal, v0.1 regression:
10. checkAc [2, 3] in one call reaches 3 / 3 (one --check-ac per AC in the edit).
11. Awaiting approval: banner "Needs you · Awaiting your approval", one toast.
12. With two tasks In Progress, /report <other id> switches the pane to it.
13. A dated line appended with the CLI directly (backlog task edit <id> --append-notes "- [YYYY-MM-DD HH:MM] working · CLI line") shows in the pane within 2 s without /report; a hand-written line never shows in the log.
14. Outside a project: /report shows "No Backlog.md project here" with Retry; after backlog init, Retry gives the empty state.
15. With npm removed from PATH: "The backlog CLI is not installed", the install hint and Retry.
16. With backlog-pane enabled too: /backlog and /report both work, neither pane changes the other.

Desktop app (Code tab, same scratch project):
D0. Load the feat/v0.2 build as for v0.1, from this repo folder as a local marketplace (the backlog-report marketplace now points at GitHub main, which still serves v0.1.0). Make sure only one copy of backlog-report is enabled.
D1. Steps 1, 2, 4 and 6 to 8: same results; the Done card reads well in the proportional font and the toasts appear.
D2. The desktop widget placement (compact): banner, header, current step and the stale hint; no log and no elapsed time.
D3. Steps 10 to 13 of the regression pass.

After your pass (release steps):
R1. gh pr ready 4, then merge PR #4 into main (gh pr merge 4 --merge, as for v0.1).
R2. git checkout main && git pull && git tag -a v0.2.0 -m "v0.2.0" && git push origin v0.2.0
R3. gh release create v0.2.0 --title "v0.2.0" --notes-file <notes> (the PR description's summary works as the notes).
R4. claude plugin update backlog-report@backlog-report, then restart open sessions; claude plugin list should show 0.2.0.
R5. In C:\temp\report-smoke: claude plugin enable backlog-report@backlog-report --scope local (I disabled it there), and undo any local-marketplace setup from D0.
R6. Check TASK-22 AC #2 and #3 (one --check-ac each), add the final summary, set Done; set the decisions you accept: backlog decision edit decision-3 -s accepted (and so on to decision-8).

- [2026-12-19 13:12] awaiting-approval · Automated checks pass; ready for smoke test — Run the manual smoke test in TASK-22's notes (terminal and desktop), then the release steps R1-R6

Detailed manual checks (2026-12-20): Manual-Checks.md at the repo root, which supersedes the step list above (fresh tasks in the setup, since TASK-1/TASK-2 in the scratch project have changed; adds a back-dated-line shortcut for the stale hint, the refused-move and option-off checks).

Manual smoke test passed (user, 2026-12-20), terminal and desktop app, on feat/v0.2 (no code change since f772504; later commits touch Manual-Checks.md only). Manual-Checks.md sections A (v0.2 features, terminal), B (v0.1 regression, terminal) and C (desktop app, branch build loaded by pointing the backlog-report marketplace at the repo folder, then pointed back) all passed. Found afterwards: claude plugin list showed a second backlog-report@backlog-report entry, a local-scope install recorded for C:\Temp\report-smoke (origin unclear; the CLI steps in C0/C14 did not reproduce it). Removed with 'claude plugin uninstall backlog-report@backlog-report --scope local --keep-data' run from C:\Temp\report-smoke; the user install (0.1.0) is untouched. Manual-Checks.md cleanup now checks for it. Left: AC #3 (merge PR #4, tag v0.2.0, publish), which is the user's.

- [2026-12-20 16:05] awaiting-approval · Smoke test pass recorded — AC #3 waits for the user: merge PR #4, tag v0.2.0, publish the release

2026-12-20: added a dependency on TASK-28 (v0.2.0 docs, copy and a backlog.md 2.0 warning, from the review's section 6.1). Live check for the review's CC-11/RB-8: a report_progress note 'cost 50% of %PATH% ^& "q" !x <a|b>' sent headless through the Windows .cmd shim (throwaway project, Claude Code 2.1.353, backlog.md 1.57.4) was stored verbatim, so no manual step is needed for it.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
v0.2.0 released for backlog.md 1.57.4: smoke test passed in the terminal and the desktop app; decisions 3-8 accepted; tagged and published.
<!-- SECTION:FINAL_SUMMARY:END -->
