# Manual checks: backlog-report v0.2 (milestone m-1)

The manual smoke test for TASK-22 AC #2: terminal and desktop app, the v0.2 features, then a v0.1 regression pass. Tick each box as it passes. If one fails, see [If a check fails](#if-a-check-fails) before going on.

- **Build under test:** branch `feat/v0.2`, commit `f772504` or later (draft PR #4), version 0.2.0.
- **Written:** 2026-12-20. Replaces any earlier Manual-Checks.md.
- **Scratch project:** `C:\temp\report-smoke` (backlog.md 1.57.4). The installed v0.1.0 is disabled there at local scope, so the branch can be loaded with `--plugin-dir` without two copies running.

Already seen in the scratch project before this list was written: TASK-7 "Smoke v0.2" was finished with its two hand-written note lines kept and a 4-report digest in its final summary, which is the result A10 expects. Run A10 again anyway so the whole list is ticked against one build.

## How to use the code blocks

- You need **two terminals**, both in `C:\temp\report-smoke`:
  - the **CLI terminal**, where every `backlog`, `git` and `gh` block below is pasted;
  - the **Claude terminal**, running Claude Code, where `/report` and the prompts go.
- PowerShell is the default. Where Git Bash needs a different line, a second block marked *Git Bash* follows.
- Task IDs are kept in variables (`$A`, `$H`, `$O`, `$B`, `$C`) in the CLI terminal, so the blocks paste as they are. Keep that terminal open for the whole test. To see an ID, run the variable on its own, for example `$A` (PowerShell) or `echo $A` (Git Bash).
- Prompts for Claude are in code blocks too. Replace `TASK-A`, `TASK-H` and so on with the real ID before pressing Enter.

## Before you start

- [ ] Versions: `2.1.353` or later for Claude Code, `1.57.4` for backlog.

  ```powershell
  claude --version
  backlog --version
  ```

- [ ] The repo is on the branch under test (`f772504` or later):

  ```powershell
  cd C:\Users\Shady\source\repos\Shade666\Backlog-Report
  git checkout feat/v0.2
  git pull
  git log -1 --oneline
  ```

- [ ] The installed copy is off in the scratch project: the output holds `"backlog-report@backlog-report": false`.

  ```powershell
  cd C:\temp\report-smoke
  Get-Content .claude\settings.local.json
  ```

- [ ] Nothing is In Progress there: no "In Progress" heading in the list. (Today TASK-1 is To Do and the rest are Done.)

  ```powershell
  backlog task list --plain
  ```

## Setup

1. **CLI terminal.** Create the main smoke task A with a two-line hand-written note (no blank line between the lines):

   ```powershell
   cd C:\temp\report-smoke
   $A = (backlog task create "Smoke v0.2 A" --ac "One" --ac "Two" --ac "Three" -s "In Progress" | Select-String 'Created task (\S+)').Matches[0].Groups[1].Value
   backlog task edit $A --append-notes "Hand-written line A`nHand-written line B"
   backlog task view $A --plain
   ```

   *Git Bash:*

   ```bash
   cd /c/temp/report-smoke
   A=$(backlog task create "Smoke v0.2 A" --ac "One" --ac "Two" --ac "Three" -s "In Progress" | sed -n 's/^Created task //p')
   backlog task edit "$A" --append-notes $'Hand-written line A\nHand-written line B'
   backlog task view "$A" --plain
   ```

   Check that "Hand-written line A" and "Hand-written line B" sit one under the other in Implementation Notes.

2. **Claude terminal.** Start Claude Code with the branch build:

   ```powershell
   cd C:\temp\report-smoke
   claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
   ```

## A. Terminal: v0.2 features

### Status line, elapsed time (TASK-17, TASK-18)

- [ ] **A1. First look.** In Claude:

  ```text
  /report
  ```

  Expect: the Task Report pane opens with A's ID and title, "In Progress", a bar at **0 / 3** and "Now: no report yet". No "In progress for" line yet (no report yet). The status line under the prompt reads `TASK-A · 0/3 AC`.

- [ ] **A2. First report.** In Claude:

  ```text
  Call report_progress with taskId TASK-A, state working, step "Starting", checkAc [1]. Do nothing else.
  ```

  Expect:
  - the bar reads **1 / 3**, "Now: Starting", and "In progress for under a minute" under the status/priority line;
  - one log entry;
  - status line `TASK-A · 1/3 AC · Starting`;
  - Claude's tool result reads `Reported on TASK-A. 1 / 3 AC. Logged: - [...] working · Starting`.

- [ ] **A3. Long step.** In Claude:

  ```text
  Call report_progress with taskId TASK-A, state working, step "Checking that a long step is cut short on the status line". Do nothing else.
  ```

  Expect: the status line ends in `…`, its step part is exactly 40 characters, and it stays on one line. The pane's "Now:" line shows the step as far as the pane's width allows.

- [ ] **A4. Needs you.** In Claude:

  ```text
  Call report_progress with taskId TASK-A, state blocked, step "Waiting", note "need a test value". Do nothing else.
  ```

  Expect:
  - a "Needs you · Blocked" banner at the top of the pane with "need a test value";
  - **one** toast `TASK-A needs you: blocked — need a test value`;
  - the status line reads `Needs you · TASK-A · need a test value` instead of the entry.

- [ ] **A5. Needs you clears.** In Claude:

  ```text
  Call report_progress with taskId TASK-A, state working, step "Resuming". Do nothing else.
  ```

  Expect: the banner goes, no second toast, and the status line shows `TASK-A · 1/3 AC · Resuming` again.

- [ ] **A6. Elapsed time ticks.** Leave the session alone for 2–3 minutes with the pane in view.
  Expect: "In progress for 2m", then "3m", changing by itself about once a minute, without typing anything.

- [ ] **A7. A done report restarts the clock and collapses nothing.** In Claude:

  ```text
  Call report_progress with taskId TASK-A, state done, step "First pass done". Then call report_progress with taskId TASK-A, state working, step "Second pass". Do nothing else.
  ```

  Expect: after the working report the elapsed time reads "In progress for under a minute" again, because it counts from the first entry after the newest `done`. No collapse toast. In the CLI terminal, the dated lines are still in the notes, because A is still In Progress:

  ```powershell
  backlog task view $A --plain
  ```

### Stale-report hint (TASK-20)

- [ ] **A8a. Quick check with a back-dated line.** CLI terminal. On a fresh task H, so the back-dated line is its newest entry:

  ```powershell
  $H = (backlog task create "Smoke v0.2 hint" -s "In Progress" | Select-String 'Created task (\S+)').Matches[0].Groups[1].Value
  $t = (Get-Date).AddMinutes(-15).ToString('yyyy-MM-dd HH:mm')
  backlog task edit $H --append-notes "- [$t] working · Back-dated check"
  $H
  ```

  *Git Bash:*

  ```bash
  H=$(backlog task create "Smoke v0.2 hint" -s "In Progress" | sed -n 's/^Created task //p')
  t=$(date -d '-15 min' '+%Y-%m-%d %H:%M')
  backlog task edit "$H" --append-notes "- [$t] working · Back-dated check"
  echo "$H"
  ```

  In Claude (with H's ID):

  ```text
  /report TASK-H
  ```

  Expect: under "Now: Back-dated check" the warning line **No report since HH:MM: the report may be out of date.**, where HH:MM is the back-dated time. The elapsed line reads "In progress for 15m".

- [ ] **A8b. The next report clears it.** In Claude:

  ```text
  Call report_progress with taskId TASK-H, state working, step "Fresh report". Do nothing else.
  ```

  Expect: the hint disappears at once.

- [ ] **A8c. Across midnight.** CLI terminal. Replace H's notes (H is a throwaway task) with one entry from yesterday at 23:55:

  ```powershell
  $y = (Get-Date).Date.AddMinutes(-5).ToString('yyyy-MM-dd HH:mm')
  backlog task edit $H --notes "- [$y] working · Before midnight"
  ```

  *Git Bash:*

  ```bash
  y="$(date -d yesterday '+%Y-%m-%d') 23:55"
  backlog task edit "$H" --notes "- [$y] working · Before midnight"
  ```

  Expect: **No report since <yesterday's date> 23:55: the report may be out of date.**, with the full date because it is another day. The elapsed time counts from yesterday 23:55.

- [ ] **A8d. The real ten minutes (TASK-20 AC #1).** In Claude, then leave the session idle for 10 minutes with the pane in view:

  ```text
  /report TASK-A
  ```

  ```text
  Call report_progress with taskId TASK-A, state working, step "Idle check". Do nothing else.
  ```

  Expect: at about the 10-minute mark the hint appears by itself, with nothing typed. (A blocked report shows the banner instead, never the hint.)

### Done card and log collapse (TASK-19, TASK-21)

- [ ] **A9. Refused move collapses nothing.** CLI terminal. First set H aside so only A is In Progress, then try a move the CLI refuses:

  ```powershell
  backlog task edit $H -s "To Do"
  backlog task edit $A --check-ac 9 -s Done
  ```

  Expect: the CLI refuses with "Acceptance criterion #9 not found … No changes were applied." The pane still shows A In Progress, with no toast, and the dated lines are still in the notes.

- [ ] **A10. Move to Done with the CLI.** CLI terminal:

  ```powershell
  backlog task edit $A --check-ac 2 --check-ac 3 --final-summary "Smoke done." -s Done
  ```

  Expect, within about 2 seconds and without typing in Claude:
  - the pane shows the header, the bar at **3 / 3**, and a **Done** box holding:
    - "Smoke done.";
    - `Report log, collapsed by backlog-report: N reports from … to ….`;
    - one bullet per distinct step;
    - a "Needed you (blocked, …): need a test value" bullet;
  - no "Now:" line, log, hint or elapsed time;
  - a toast `backlog-report collapsed N report log entries of TASK-A into its final summary.`;
  - an empty status line.

  Then check the file:

  ```powershell
  backlog task view $A --plain
  ```

  Expect:
  - Implementation Notes: exactly "Hand-written line A" with "Hand-written line B" right under it, and no dated lines;
  - Final Summary: "Smoke done.", a blank line, then the digest.

- [ ] **A11. The card stays.** In Claude, twice:

  ```text
  /report
  ```

  Expect: the Done card for A both times.

- [ ] **A12. Another task replaces the card.** CLI terminal:

  ```powershell
  backlog task edit $H -s "In Progress"
  ```

  Expect: within 2 seconds the pane shows H, the card is gone, and the status line shows H's entry.

- [ ] **A13. Placeholder.** CLI terminal (H has no final summary):

  ```powershell
  backlog task edit $H -s Done
  ```

  Expect: a Done card for H reading **No final summary was written.** H has dated lines, so a collapse toast also appears, and H's final summary becomes just the digest.

- [ ] **A14. Option off.** In Claude, open the config and turn backlog-report's **Collapse the report log on Done** off:

  ```text
  /config
  ```

  CLI terminal, create task O:

  ```powershell
  $O = (backlog task create "Smoke v0.2 option" -s "In Progress" | Select-String 'Created task (\S+)').Matches[0].Groups[1].Value
  $O
  ```

  *Git Bash:*

  ```bash
  O=$(backlog task create "Smoke v0.2 option" -s "In Progress" | sed -n 's/^Created task //p')
  echo "$O"
  ```

  In Claude:

  ```text
  /report TASK-O
  ```

  ```text
  Call report_progress with taskId TASK-O, state working, step "Option check". Do nothing else.
  ```

  CLI terminal:

  ```powershell
  backlog task edit $O -s Done
  backlog task view $O --plain
  ```

  Expect: the Done card with the placeholder, **no** collapse toast, and the dated line still in O's notes. Turn the option back on in `/config` afterwards.

## B. Terminal: v0.1 regression

- [ ] **B1. Several AC in one call.** CLI terminal:

  ```powershell
  $B = (backlog task create "Smoke v0.2 B" --ac "One" --ac "Two" --ac "Three" -s "In Progress" | Select-String 'Created task (\S+)').Matches[0].Groups[1].Value
  $B
  ```

  *Git Bash:*

  ```bash
  B=$(backlog task create "Smoke v0.2 B" --ac "One" --ac "Two" --ac "Three" -s "In Progress" | sed -n 's/^Created task //p')
  echo "$B"
  ```

  In Claude:

  ```text
  /report TASK-B
  ```

  ```text
  Call report_progress with taskId TASK-B, state working, step "Two at once", checkAc [2, 3]. Do nothing else.
  ```

  CLI terminal:

  ```powershell
  backlog task view $B --plain
  ```

  Expect: the bar reads **2 / 3**, and #2 and #3 are both checked (each was sent as its own `--check-ac`).

- [ ] **B2. Awaiting approval.** In Claude:

  ```text
  Call report_progress with taskId TASK-B, state awaiting-approval, step "Plan ready", note "approve the plan". Do nothing else.
  ```

  Expect: banner "Needs you · Awaiting your approval" with "approve the plan", one toast, and the status-line marker. Then:

  ```text
  Call report_progress with taskId TASK-B, state working, step "Approved". Do nothing else.
  ```

  Expect: banner and marker gone.

- [ ] **B3. Two tasks In Progress.** CLI terminal:

  ```powershell
  $C = (backlog task create "Smoke v0.2 C" -s "In Progress" | Select-String 'Created task (\S+)').Matches[0].Groups[1].Value
  $C
  ```

  *Git Bash:*

  ```bash
  C=$(backlog task create "Smoke v0.2 C" -s "In Progress" | sed -n 's/^Created task //p')
  echo "$C"
  ```

  In Claude, one at a time:

  ```text
  /report TASK-C
  ```

  ```text
  /report TASK-B
  ```

  ```text
  Call report_progress with taskId TASK-C, state working, step "Switching to C". Do nothing else.
  ```

  Expect: the pane follows each `/report`, and after the report it shows C.

- [ ] **B4. Edits made with the CLI.** CLI terminal, on C (the shown task):

  ```powershell
  $n = (Get-Date).ToString('yyyy-MM-dd HH:mm')
  backlog task edit $C --append-notes "- [$n] working · CLI line"
  ```

  *Git Bash:*

  ```bash
  n=$(date '+%Y-%m-%d %H:%M')
  backlog task edit "$C" --append-notes "- [$n] working · CLI line"
  ```

  Expect: "Now: CLI line" in the pane within 2 seconds, without `/report`. Then add a hand-written line:

  ```powershell
  backlog task edit $C --append-notes "Just a note"
  ```

  Expect: "Just a note" never appears in the log.

- [ ] **B5. Watch stops, Retry.** Optional. This also stops the watch of any other session using backlog-report, including the installed v0.1.0 in other projects. CLI terminal (PowerShell):

  ```powershell
  Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
    Where-Object CommandLine -like '*task list --json --watch*' |
    ForEach-Object { Stop-Process -Id $_.ProcessId }
  ```

  Expect: the pane shows "Live updates stopped" with **Retry**. Press Retry: the task comes back. Repeat B4's first block: the new line shows within 2 seconds.

- [ ] **B6. No project.** In a new terminal:

  ```powershell
  New-Item -ItemType Directory -Force C:\temp\report-noproject | Out-Null
  cd C:\temp\report-noproject
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

  In that Claude session:

  ```text
  /report
  ```

  Expect: "No Backlog.md project here" with Retry. In another terminal, create the project:

  ```powershell
  cd C:\temp\report-noproject
  git init
  backlog init NoProject --defaults
  ```

  Press Retry. Expect the empty state "No task is In Progress. Start one, or run `/report <id>` to show a task." Quit that session.

- [ ] **B7. No backlog on PATH.** In a new PowerShell terminal (the PATH change lasts only for that terminal):

  ```powershell
  $env:PATH = ($env:PATH -split ';' | Where-Object { $_ -notlike '*\npm' }) -join ';'
  cd C:\temp\report-smoke
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

  In that Claude session:

  ```text
  /report
  ```

  Expect: "The backlog CLI is not installed", the install hint `npm install -g backlog.md@1.57.4`, and Retry. Quit that session and close the terminal.

- [ ] **B8. Beside backlog-pane.** In the Claude terminal, with backlog-pane enabled, one at a time:

  ```text
  /backlog
  ```

  ```text
  /report
  ```

  Expect: both panes open, and acting in one does not change the other.

## C. Desktop app (Code tab, scratch project)

- [ ] **C0. Load the branch.** Load the `feat/v0.2` build the way you did for v0.1: install from the repo folder as a local marketplace, in `C:\temp\report-smoke`.
  - The `backlog-report` marketplace you have now points at GitHub main, which still serves v0.1.0.
  - The local marketplace may clash with it because both are named `backlog-report`. I have not tried this.
  - Before going on, check there is exactly one enabled backlog-report, at version 0.2.0:

    ```powershell
    claude plugin marketplace list
    claude plugin list
    ```

  - Note what you changed, so it can be undone in [Cleanup](#cleanup).

- [ ] **C1.** Repeat A1, A2, A4 and A5 on a fresh task created the same way as A in Setup: same results. Also check:
  - the pane is laid out as app UI (proportional font);
  - the bar is a progress bar and the banner a framed box;
  - the toasts appear.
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
2. See what the task file holds (put the task's variable in, here A):

   ```powershell
   backlog task view $A --plain
   ```

3. Run the same steps once more in a session with a debug log, then search the log for the mod's lines:

   ```powershell
   claude --debug-file C:\temp\report-debug.log --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
   ```

   ```powershell
   Select-String -Path C:\temp\report-debug.log -Pattern 'backlog-report'
   ```

4. Record it on TASK-22 and leave the PR in draft (edit the text first):

   ```powershell
   cd C:\Users\Shady\source\repos\Shade666\Backlog-Report
   backlog task edit TASK-22 --append-notes "Smoke A10 failed: <what happened>"
   ```

## After the pass: release

1. Record the pass on TASK-22:

   ```powershell
   cd C:\Users\Shady\source\repos\Shade666\Backlog-Report
   backlog task edit TASK-22 --append-notes "Manual smoke test passed (terminal and desktop), $(Get-Date -Format 'yyyy-MM-dd')"
   backlog task edit TASK-22 --check-ac 2
   ```

2. Mark the PR ready and merge it (a merge commit, as for the v0.1 PRs):

   ```powershell
   gh pr ready 4
   gh pr merge 4 --merge
   ```

3. Tag v0.2.0 on main and push the tag:

   ```powershell
   git checkout main
   git pull
   git tag -a v0.2.0 -m "v0.2.0"
   git push origin v0.2.0
   ```

4. Create the GitHub release (notes built from the merged PR):

   ```powershell
   gh release create v0.2.0 --title "v0.2.0" --generate-notes
   ```

5. Update the installed copy, then restart open sessions. `claude plugin list` should show 0.2.0:

   ```powershell
   claude plugin update backlog-report@backlog-report
   claude plugin list
   ```

6. Close TASK-22 (edit the summary text first), then check it shows 3/3:

   ```powershell
   backlog task edit TASK-22 --check-ac 3
   backlog task edit TASK-22 --final-summary "v0.2.0 released: smoke test passed in the terminal and the desktop app; tagged and published."
   backlog task edit TASK-22 -s Done
   backlog task list -m m-1 --plain
   ```

7. Accept the decisions you agree with (drop any number you don't):

   ```powershell
   3..8 | ForEach-Object { backlog decision edit "decision-$_" -s accepted }
   backlog decision list --plain
   ```

   *Git Bash:*

   ```bash
   for n in 3 4 5 6 7 8; do backlog decision edit "decision-$n" -s accepted; done
   backlog decision list --plain
   ```

## Cleanup

- [ ] Re-enable the installed copy in the scratch project:

  ```powershell
  cd C:\temp\report-smoke
  claude plugin enable backlog-report@backlog-report --scope local
  ```

- [ ] Undo the C0 setup. The `backlog-report` marketplace should point at `primeBeri/Backlog-Report` again:

  ```powershell
  claude plugin marketplace list
  ```

- [ ] Optional: archive the throwaway tasks in the scratch project (TASK-3 onwards, plus the ones made here) and remove the no-project folder:

  ```powershell
  cd C:\temp\report-smoke
  foreach ($id in @($A, $H, $O, $B, $C)) { if ($id) { backlog task archive $id } }
  Remove-Item -Recurse -Force C:\temp\report-noproject
  ```
