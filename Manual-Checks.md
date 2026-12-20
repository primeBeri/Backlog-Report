# Manual checks: backlog-report v0.2 (milestone m-1)

The manual smoke test for TASK-22 AC #2: terminal and desktop app, the v0.2 features, then a v0.1 regression pass. Tick each box as it passes. If one fails, see [If a check fails](#if-a-check-fails) before going on.

- **Build under test:** branch `feat/v0.2`, commit `f772504` or later (draft PR #4), version 0.2.0.
- **Written:** 2026-12-20. Replaces any earlier Manual-Checks.md.
- **Scratch project:** `C:\temp\report-smoke` (backlog.md 1.57.4). The installed v0.1.0 is disabled there at local scope, so the branch can be loaded with `--plugin-dir` without two copies running.

Already seen in the scratch project before this list was written: TASK-7 "Smoke v0.2" was finished with its two hand-written note lines kept and a 4-report digest in its final summary, which is the result A8 expects. Run A8 again anyway so the whole list is ticked against one build.

## Before you start

- [ ] `claude --version` shows 2.1.353 or later.
- [ ] `backlog --version` shows `1.57.4`.
- [ ] In the repo: `git checkout feat/v0.2` and `git pull`, then `git log -1 --oneline` shows `f772504` or later.
- [ ] In `C:\temp\report-smoke`, `.claude\settings.local.json` holds `"backlog-report@backlog-report": false` (the installed copy is off here).
- [ ] No other task in the scratch project is In Progress: `backlog task list --plain` shows nothing under "In Progress". (Today TASK-1 is To Do and the rest are Done.)

## Setup

The commands below are for PowerShell. In Git Bash they are the same except where a Git Bash form is given.

1. Create the main smoke task and give it a two-line hand-written note, with no blank line between the lines:

   ```powershell
   cd C:\temp\report-smoke
   backlog task create "Smoke v0.2 A" --ac "One" --ac "Two" --ac "Three" -s "In Progress"
   backlog task edit <A> --append-notes "Hand-written line A`nHand-written line B"
   ```

   Git Bash: `backlog task edit <A> --append-notes $'Hand-written line A\nHand-written line B'`.
   Write the new ID down as **A** (for example TASK-9). Check with `backlog task view <A> --plain` that the two lines sit one under the other.

2. Start Claude Code with the branch build, in the scratch project:

   ```powershell
   claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
   ```

3. Keep a second terminal open in `C:\temp\report-smoke` for the `backlog` commands below ("CLI:" in the steps).

To make Claude report, type a prompt such as: *Call report_progress on <A> with state working, step "Starting", checkAc [1]. Do nothing else.* Each step below gives the values to use.

## A. Terminal: v0.2 features

### Status line, elapsed time (TASK-17, TASK-18)

- [ ] **A1. First look.** Type `/report`.
  Expect: the Task Report pane opens with A's ID and title, "In Progress", a bar at **0 / 3** and "Now: no report yet". No "In progress for" line yet (no report yet). The status line under the prompt reads `<A> · 0/3 AC`.

- [ ] **A2. First report.** Ask for: state `working`, step `Starting`, checkAc `[1]`.
  Expect: the bar reads **1 / 3**; "Now: Starting"; "In progress for under a minute" under the status/priority line; one log entry. Status line: `<A> · 1/3 AC · Starting`. Claude's tool result reads `Reported on <A>. 1 / 3 AC. Logged: - [...] working · Starting`.

- [ ] **A3. Long step.** Ask for: state `working`, step `Checking that a long step is cut short on the status line`.
  Expect: the status line ends in `…`, its step part is exactly 40 characters, and it stays on one line. The pane's "Now:" line shows the step as far as the pane's width allows.

- [ ] **A4. Needs you.** Ask for: state `blocked`, step `Waiting`, note `need a test value`.
  Expect: a "Needs you · Blocked" banner at the top of the pane with "need a test value"; **one** toast `<A> needs you: blocked — need a test value`; the status line reads `Needs you · <A> · need a test value` instead of the entry.

- [ ] **A5. Needs you clears.** Ask for: state `working`, step `Resuming`.
  Expect: the banner goes, no second toast, and the status line shows `<A> · 1/3 AC · Resuming` again.

- [ ] **A6. Elapsed time ticks.** Leave the session alone for 2–3 minutes with the pane in view.
  Expect: "In progress for 2m", then "3m", changing by itself about once a minute, without typing anything.

- [ ] **A7. A done report restarts the clock and collapses nothing.** Ask for: state `done`, step `First pass done`; then state `working`, step `Second pass`.
  Expect: after the working report the elapsed time reads "In progress for under a minute" again (it counts from the first entry after the newest `done`). No collapse toast, and the dated lines are still in the notes: `backlog task view <A> --plain` shows them, because A is still In Progress.

### Stale-report hint (TASK-20)

- [ ] **A8a. Quick check with a back-dated line.** On a fresh task, so the back-dated line is the newest entry:

  ```powershell
  backlog task create "Smoke v0.2 hint" -s "In Progress"
  $t = (Get-Date).AddMinutes(-15).ToString('yyyy-MM-dd HH:mm')
  backlog task edit <H> --append-notes "- [$t] working · Back-dated check"
  ```

  Git Bash: `t=$(date -d '-15 min' '+%Y-%m-%d %H:%M')`.
  In Claude Code, type `/report <H>`.
  Expect: under "Now: Back-dated check" the warning line **No report since HH:MM: the report may be out of date.**, where HH:MM is the back-dated time. The elapsed line reads "In progress for 15m".

- [ ] **A8b. The next report clears it.** Ask for: taskId `<H>`, state `working`, step `Fresh report`.
  Expect: the hint disappears at once.

- [ ] **A8c. Across midnight.** Replace H's notes (H is a throwaway task) with one entry from yesterday at 23:55:

  ```powershell
  $y = (Get-Date).Date.AddMinutes(-5).ToString('yyyy-MM-dd HH:mm')   # yesterday 23:55
  backlog task edit <H> --notes "- [$y] working · Before midnight"
  ```

  Git Bash: `y="$(date -d yesterday '+%Y-%m-%d') 23:55"`.
  Expect: **No report since <yesterday's date> 23:55: the report may be out of date.**, with the full date because it is another day, and an elapsed time counted from yesterday 23:55.

- [ ] **A8d. The real ten minutes (TASK-20 AC #1).** On A, ask for a `working` report, then leave the session idle for 10 minutes with the pane in view.
  Expect: at about the 10-minute mark the hint appears by itself, with nothing typed. A blocked report instead shows the banner, never the hint.

### Done card and log collapse (TASK-19, TASK-21)

Before A9, make sure only A is In Progress: `backlog task edit <H> -s "To Do"`.

- [ ] **A9. Refused move collapses nothing.** CLI: `backlog task edit <A> --check-ac 9 -s Done`
  Expect: the CLI refuses with "Acceptance criterion #9 not found … No changes were applied." The pane still shows A In Progress, no toast, and the dated lines are still in the notes.

- [ ] **A10. Move to Done with the CLI.** CLI: `backlog task edit <A> --check-ac 2 --check-ac 3 --final-summary "Smoke done." -s Done`
  Expect, within about 2 seconds and without typing in Claude Code:
  - the pane shows the header, the bar at **3 / 3** and a **Done** box with "Smoke done." followed by `Report log, collapsed by backlog-report: N reports from … to ….`, one bullet per distinct step, and a "Needed you (blocked, …): need a test value" bullet;
  - no "Now:" line, log, hint or elapsed time;
  - a toast `backlog-report collapsed N report log entries of <A> into its final summary.`;
  - an empty status line.

  Then CLI: `backlog task view <A> --plain`. Expect:
  - Implementation Notes: exactly "Hand-written line A" with "Hand-written line B" right under it, and no dated lines;
  - Final Summary: "Smoke done.", a blank line, then the digest.

- [ ] **A11. The card stays.** Type `/report` twice.
  Expect: the Done card for A both times.

- [ ] **A12. Another task replaces the card.** CLI: `backlog task edit <H> -s "In Progress"`
  Expect: within 2 seconds the pane shows H, the card is gone, and the status line shows H's entry.

- [ ] **A13. Placeholder.** CLI: `backlog task edit <H> -s Done` (H has no final summary).
  Expect: a Done card for H reading **No final summary was written.** H has dated lines, so a collapse toast also appears, and H's final summary becomes just the digest.

- [ ] **A14. Option off.** In `/config`, find backlog-report and turn **Collapse the report log on Done** off. Then:

  ```powershell
  backlog task create "Smoke v0.2 option" -s "In Progress"
  ```

  Type `/report <O>`, ask for one `working` report on O, then CLI: `backlog task edit <O> -s Done`.
  Expect: the Done card with the placeholder, **no** collapse toast, and `backlog task view <O> --plain` still shows the dated line in the notes. Turn the option back on afterwards.

## B. Terminal: v0.1 regression

- [ ] **B1. Several AC in one call.** Create `backlog task create "Smoke v0.2 B" --ac "One" --ac "Two" --ac "Three" -s "In Progress"`, `/report <B>`, then ask for: state `working`, step `Two at once`, checkAc `[2, 3]`.
  Expect: the bar reads **2 / 3**, and `backlog task view <B> --plain` shows #2 and #3 checked (each sent as its own `--check-ac`).

- [ ] **B2. Awaiting approval.** Ask for: state `awaiting-approval`, step `Plan ready`, note `approve the plan`.
  Expect: banner "Needs you · Awaiting your approval" with "approve the plan", one toast, the status-line marker. A following `working` report clears them.

- [ ] **B3. Two tasks In Progress.** Create a second task C, In Progress. Type `/report <C>`, then `/report <B>`.
  Expect: the pane follows each command. A `report_progress` call on C then shows C.

- [ ] **B4. Edits made with the CLI.** On the shown task, CLI: `backlog task edit <id> --append-notes "- [<now as YYYY-MM-DD HH:MM>] working · CLI line"`.
  Expect: "Now: CLI line" in the pane within 2 seconds, without `/report`. Then append a hand-written line (`--append-notes "Just a note"`): it never appears in the log.

- [ ] **B5. Watch stops, Retry.** Optional. Stopping the watch process also stops the watch of any other session using backlog-report (including the installed v0.1.0 in other projects). In PowerShell:

  ```powershell
  Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object CommandLine -like '*task list --json --watch*' | ForEach-Object { Stop-Process -Id $_.ProcessId }
  ```

  Expect: the pane shows "Live updates stopped" with **Retry**. Press Retry: the task returns, and a CLI edit shows again within 2 seconds.

- [ ] **B6. No project.** In a new empty folder: `claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report`, then `/report`.
  Expect: "No Backlog.md project here" with Retry. Run `backlog init` in that folder (any answers), press Retry: the empty state "No task is In Progress. Start one, or run /report <id> to show a task."

- [ ] **B7. No backlog on PATH.** Start a session with npm's folder removed from PATH, for example in PowerShell `$env:PATH = ($env:PATH -split ';' | Where-Object { $_ -notlike '*\npm' }) -join ';'` then `claude --plugin-dir …`, and `/report`.
  Expect: "The backlog CLI is not installed", the install hint `npm install -g backlog.md@1.57.4` and Retry.

- [ ] **B8. Beside backlog-pane.** With backlog-pane enabled: `/backlog` and `/report` both open their panes, and acting in one does not change the other.

## C. Desktop app (Code tab, scratch project)

- [ ] **C0. Load the branch.** Load the `feat/v0.2` build the way you did for v0.1: install from this repo folder as a local marketplace, in `C:\temp\report-smoke`. The `backlog-report` marketplace you have now points at GitHub main, which still serves v0.1.0. The local marketplace may clash with it because both are named `backlog-report`; I have not tried this, so check `claude plugin list` shows exactly one enabled backlog-report at version 0.2.0 before going on. Note what you changed, so it can be undone in [Cleanup](#cleanup).

- [ ] **C1.** Repeat A1, A2, A4 and A5 on a fresh task: same results. The pane is laid out as app UI (proportional font), the bar is a progress bar, the banner is a framed box, and the toasts appear.
- [ ] **C2.** Repeat A10 to A13 (Done card, collapse toast, card stays, replaced, placeholder): the Done box reads well and wraps long summaries.
- [ ] **C3. Widget (compact).** Place the pane as the small widget.
  Expect: banner (when present), header with the bar, "Now:" line and the stale hint (when due). No log and no "In progress for" line.
- [ ] **C4.** Repeat B1 to B4.

## Known behaviour (not failures)

- **Other tasks already In Progress:** when the shown task is finished, the pane moves straight to one of the other In Progress tasks, so no Done card appears. The log still collapses (decision-6, decision-7).
- **A report after the move to Done** stays in the notes as a single dated line; the collapse already ran.
- **Replacing the final summary later** with `--final-summary` drops the digest. git keeps the old lines.
- **`/report <id>` on a task that is not In Progress, while another is:** the pane shows the In Progress task and the reply says "No task <id> was found" although it exists. This is v0.1.0 behaviour, unchanged in v0.2.
- **Elapsed time** counts from the first report of the current spell of work, not from the move to In Progress (backlog.md 1.57.4 has no workflowHistory; decision-4).
- **Windows:** the collapse edit goes through `node` and backlog.md's own `cli.js` when the npm `.cmd` shim refuses its line breaks (decision-8). With `claude --debug-file <path>` the log shows `backlog failed to start: EINVAL …`, then `where.exe` and `node with 8 args`. That is expected.

## If a check fails

1. Note the step number and what you saw, with a screenshot of the pane where it helps.
2. CLI: `backlog task view <id> --plain`, to see what the task file holds.
3. Run the same steps once more in a session started with `claude --debug-file C:\temp\report-debug.log --plugin-dir …`, then search the log for `backlog-report`.
4. Record it on TASK-22, for example `backlog task edit TASK-22 --append-notes "Smoke A10 failed: <what happened>"`, and leave the PR in draft.

## After the pass: release

1. Record the pass: `backlog task edit TASK-22 --append-notes "Manual smoke test passed (terminal and desktop), <date>"` then `backlog task edit TASK-22 --check-ac 2`.
2. `gh pr ready 4`, then merge PR #4 into main: `gh pr merge 4 --merge` (as for the v0.1 PRs).
3. `git checkout main`, `git pull`, `git tag -a v0.2.0 -m "v0.2.0"`, `git push origin v0.2.0`.
4. `gh release create v0.2.0 --title "v0.2.0" --notes-file <file>` (the PR description's summary works as the notes).
5. `claude plugin update backlog-report@backlog-report`, restart open sessions, and check `claude plugin list` shows 0.2.0.
6. `backlog task edit TASK-22 --check-ac 3`, add `--final-summary "…"`, then `-s Done`. Check `backlog task list -m m-1 --plain` shows TASK-22 at 3/3.
7. Accept the decisions you agree with: `backlog decision edit decision-3 -s accepted`, and the same for decision-4 to decision-8.

## Cleanup

- [ ] In `C:\temp\report-smoke`: `claude plugin enable backlog-report@backlog-report --scope local`.
- [ ] Undo the C0 setup, so the `backlog-report` marketplace points at `primeBeri/Backlog-Report` again (`claude plugin marketplace list`).
- [ ] Archive the throwaway tasks if you like: `backlog task archive <id>` (TASK-3 onwards in the scratch project).
