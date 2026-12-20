# Manual checks: backlog-report v0.2 (milestone m-1)

The manual smoke test for TASK-22 AC #2: terminal and desktop app, the v0.2 features, then a v0.1 regression pass. Tick each box as it passes. If one fails, see [If a check fails](#if-a-check-fails) before going on.

- **Build under test:** branch `feat/v0.2` (draft PR #4), version 0.2.0. The terminal and desktop pass of 2026-12-20 ran on `f772504`; later commits change docs and the wording of the version error only.
- **Written:** 2026-12-20, release steps updated for TASK-28. Replaces any earlier Manual-Checks.md.
- **Scratch project:** `C:\temp\report-smoke` (backlog.md 1.57.4). The installed v0.1.0 is disabled there at local scope, so the branch can be loaded with `--plugin-dir` without two copies running.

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

  **If backlog shows 2.x, stop here** and run no other `backlog` command in any project. backlog.md 2.0 is npm's `latest`, but v0.2 doesn't support it: the pane shows a version error, and 2.0's first command in a 1.x project upgrades that project's files in place. Put 1.57.4 back first (`backlog --version` itself changes nothing):

  ```powershell
  npm install -g backlog.md@1.57.4
  backlog --version
  ```

- [ ] Commit the scratch project, so anything changed by accident shows in `git status` afterwards:

  ```powershell
  cd C:\temp\report-smoke
  git add -A
  git commit -m "Before the v0.2 smoke test"
  git status --short
  ```

  Expect: no output from `git status --short`.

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

  If that line is missing or says `true`, turn it off and look again:

  ```powershell
  claude plugin disable backlog-report@backlog-report --scope local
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

This section stands on its own: it does not need any variable, session or task from sections A or B. It loads the branch build into the desktop app by pointing your `backlog-report` marketplace at the repo folder for a while; C14 points it back.

You need:

- the **CLI terminal**: a PowerShell window (Git Bash blocks are given where they differ);
- the **desktop app**, with a Code tab session in `C:\temp\report-smoke`.

Prompts for Claude say `TASK-D`, `TASK-E` and so on. Replace them with the real ID, which the CLI block that creates the task prints. Keep the CLI terminal open from C0 to C14, because it holds the IDs in variables.

- [ ] **C0. Load the branch build.**

  1. Close every Claude session that is open in `C:\temp\report-smoke`, including terminal sessions started with `--plugin-dir` (type `/exit` in each). Quit the desktop app completely (also from the system tray).
  2. CLI terminal. Make sure the repo is on the branch under test (`f772504` or later):

     ```powershell
     cd C:\Users\Shady\source\repos\Shade666\Backlog-Report
     git checkout feat/v0.2
     git pull
     git log -1 --oneline
     ```

  3. Point the `backlog-report` marketplace at the repo folder:

     ```powershell
     claude plugin marketplace add C:\Users\Shady\source\repos\Shade666\Backlog-Report
     ```

     Expect: `Marketplace 'backlog-report' was already added from github:primeBeri/Backlog-Report and now points at dir:C:\Users\Shady\source\repos\Shade666\Backlog-Report.` This applies to **every project on this machine** until C14, and the plugin is read live from the repo folder, so leave the repo on `feat/v0.2` until then.
  4. Turn the plugin on in the scratch project (sections A and B ran with it off there) and check the version:

     ```powershell
     cd C:\temp\report-smoke
     claude plugin enable backlog-report@backlog-report --scope local
     claude plugin list
     ```

     Expect under `backlog-report@backlog-report`: `Version: 0.2.0`, `Read from: C:\Users\Shady\source\repos\Shade666\Backlog-Report`, and `Status: ✔ enabled`.

- [ ] **C1. Clear the board.** CLI terminal. The Done card only shows when no other task is In Progress, so move any task still In Progress to To Do, then check the list is empty:

  ```powershell
  cd C:\temp\report-smoke
  $ids = backlog task list -s "In Progress" --plain | Select-String '\b(TASK-\d+)\b' | ForEach-Object { $_.Matches[0].Groups[1].Value }
  foreach ($id in $ids) { backlog task edit $id -s "To Do" }
  backlog task list -s "In Progress" --plain
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/report-smoke
  for id in $(backlog task list -s "In Progress" --plain | grep -o 'TASK-[0-9]\+'); do backlog task edit "$id" -s "To Do"; done
  backlog task list -s "In Progress" --plain
  ```

  Expect: `No tasks found.`

- [ ] **C2. First look.** CLI terminal. Create task D, with a two-line hand-written note:

  ```powershell
  $D = (backlog task create "Smoke v0.2 desktop D" --ac "One" --ac "Two" --ac "Three" -s "In Progress" | Select-String 'Created task (\S+)').Matches[0].Groups[1].Value
  backlog task edit $D --append-notes "Hand-written line A`nHand-written line B"
  $D
  ```

  *Git Bash:*

  ```bash
  D=$(backlog task create "Smoke v0.2 desktop D" --ac "One" --ac "Two" --ac "Three" -s "In Progress" | sed -n 's/^Created task //p')
  backlog task edit "$D" --append-notes $'Hand-written line A\nHand-written line B'
  echo "$D"
  ```

  Open the desktop app, go to the Code tab and start a new session in the folder `C:\temp\report-smoke`. Type:

  ```text
  /report
  ```

  Expect:
  - the Task Report pane opens with D's ID and title, "In Progress" and "Now: no report yet";
  - it is laid out as app UI in a proportional font, not as terminal characters;
  - the AC count is a real progress bar at **0 / 3**.

- [ ] **C3. First report.** In the desktop session:

  ```text
  Call report_progress with taskId TASK-D, state working, step "Starting", checkAc [1]. Do nothing else.
  ```

  Expect:
  - the bar at **1 / 3**, "Now: Starting", "In progress for under a minute" and one log entry;
  - Claude's tool result reads `Reported on TASK-D. 1 / 3 AC. Logged: - [...] working · Starting`;
  - if the app shows a status line for plugins, it reads `TASK-D · 1/3 AC · Starting`.

- [ ] **C4. Needs you, then clear.** In the desktop session:

  ```text
  Call report_progress with taskId TASK-D, state blocked, step "Waiting", note "need a test value". Do nothing else.
  ```

  Expect: a framed "Needs you · Blocked" box at the top of the pane with "need a test value", and **one** toast `TASK-D needs you: blocked — need a test value`. Then:

  ```text
  Call report_progress with taskId TASK-D, state working, step "Resuming". Do nothing else.
  ```

  Expect: the box goes, "Now: Resuming", and no second toast.

- [ ] **C5. Move to Done with a long summary.** CLI terminal:

  ```powershell
  backlog task edit $D --check-ac 2 --check-ac 3 --final-summary "Desktop smoke done. This summary is long on purpose, so you can see the Done box wrap it over several lines instead of cutting it off or running past the edge of the pane." -s Done
  ```

  Expect, within about 2 seconds and without typing in the desktop app:
  - the header with the bar at **3 / 3**, then a **Done** box with a green border holding:
    - the summary, wrapped over several lines;
    - `Report log, collapsed by backlog-report: 3 reports from … to ….`;
    - one bullet per distinct step;
    - a "Needed you (blocked, …): need a test value" bullet;
  - no "Now:" line, log or elapsed time;
  - a toast `backlog-report collapsed 3 report log entries of TASK-D into its final summary.`

  Then check the file:

  ```powershell
  backlog task view $D --plain
  ```

  Expect: Implementation Notes hold exactly "Hand-written line A" and, right under it, "Hand-written line B", with no dated lines. The Final Summary is the long summary, a blank line, then the digest.

- [ ] **C6. The card stays.** In the desktop session, twice:

  ```text
  /report
  ```

  Expect: the Done card for D both times.

- [ ] **C7. Another task replaces the card.** CLI terminal. Create task E straight into In Progress:

  ```powershell
  $E = (backlog task create "Smoke v0.2 desktop E" -s "In Progress" | Select-String 'Created task (\S+)').Matches[0].Groups[1].Value
  $E
  ```

  *Git Bash:*

  ```bash
  E=$(backlog task create "Smoke v0.2 desktop E" -s "In Progress" | sed -n 's/^Created task //p')
  echo "$E"
  ```

  Expect: within 2 seconds the pane shows E, "Now: no report yet", and the Done card is gone.

- [ ] **C8. Placeholder.** In the desktop session:

  ```text
  Call report_progress with taskId TASK-E, state working, step "Placeholder check". Do nothing else.
  ```

  CLI terminal (E has no final summary):

  ```powershell
  backlog task edit $E -s Done
  backlog task view $E --plain
  ```

  Expect: a Done card for E reading **No final summary was written.**, a toast `backlog-report collapsed 1 report log entry of TASK-E into its final summary.`, and in the file a Final Summary that is just the digest (`… 1 report at …`).

- [ ] **C9. Widget (compact layout).** CLI terminal. Create task G with a report line dated 15 minutes ago, so the stale hint is due:

  ```powershell
  $G = (backlog task create "Smoke v0.2 desktop G" -s "In Progress" | Select-String 'Created task (\S+)').Matches[0].Groups[1].Value
  $t = (Get-Date).AddMinutes(-15).ToString('yyyy-MM-dd HH:mm')
  backlog task edit $G --append-notes "- [$t] working · Back-dated check"
  $G
  ```

  *Git Bash:*

  ```bash
  G=$(backlog task create "Smoke v0.2 desktop G" -s "In Progress" | sed -n 's/^Created task //p')
  t=$(date -d '-15 min' '+%Y-%m-%d %H:%M')
  backlog task edit "$G" --append-notes "- [$t] working · Back-dated check"
  echo "$G"
  ```

  In the desktop session:

  ```text
  /report TASK-G
  ```

  Expect in the full pane: "Now: Back-dated check", the warning **No report since HH:MM: the report may be out of date.** (the back-dated time) and "In progress for 15m".

  Now place the Task Report pane as the small widget, using the desktop app's own control for where a pane sits. Expect in the widget: the header with the bar, "Now: Back-dated check" and the stale-report warning. There should be no log and no "In progress for" line. Then:

  ```text
  Call report_progress with taskId TASK-G, state blocked, step "Widget check", note "widget banner". Do nothing else.
  ```

  Expect in the widget: the "Needs you · Blocked" box with "widget banner" above the header, "Now: Widget check", and the stale warning gone. Put the pane back in its full place.

- [ ] **C10. Several AC in one call.** CLI terminal:

  ```powershell
  $F = (backlog task create "Smoke v0.2 desktop F" --ac "One" --ac "Two" --ac "Three" -s "In Progress" | Select-String 'Created task (\S+)').Matches[0].Groups[1].Value
  $F
  ```

  *Git Bash:*

  ```bash
  F=$(backlog task create "Smoke v0.2 desktop F" --ac "One" --ac "Two" --ac "Three" -s "In Progress" | sed -n 's/^Created task //p')
  echo "$F"
  ```

  In the desktop session, one at a time:

  ```text
  /report TASK-F
  ```

  ```text
  Call report_progress with taskId TASK-F, state working, step "Two at once", checkAc [2, 3]. Do nothing else.
  ```

  CLI terminal:

  ```powershell
  backlog task view $F --plain
  ```

  Expect: the bar at **2 / 3**, and AC #2 and #3 both checked in the file.

- [ ] **C11. Awaiting approval.** In the desktop session:

  ```text
  Call report_progress with taskId TASK-F, state awaiting-approval, step "Plan ready", note "approve the plan". Do nothing else.
  ```

  Expect: a framed "Needs you · Awaiting your approval" box with "approve the plan", and one toast. Then:

  ```text
  Call report_progress with taskId TASK-F, state working, step "Approved". Do nothing else.
  ```

  Expect: the box goes and "Now: Approved".

- [ ] **C12. Two tasks In Progress.** F and G are both In Progress now. In the desktop session, one at a time:

  ```text
  /report TASK-G
  ```

  ```text
  /report TASK-F
  ```

  ```text
  Call report_progress with taskId TASK-G, state working, step "Switching to G". Do nothing else.
  ```

  Expect: the pane shows G after the first command, F after the second, and G with "Now: Switching to G" after the report.

- [ ] **C13. Edits made with the CLI.** CLI terminal, on G (the shown task):

  ```powershell
  $n = (Get-Date).ToString('yyyy-MM-dd HH:mm')
  backlog task edit $G --append-notes "- [$n] working · CLI line"
  ```

  *Git Bash:*

  ```bash
  n=$(date '+%Y-%m-%d %H:%M')
  backlog task edit "$G" --append-notes "- [$n] working · CLI line"
  ```

  Expect: "Now: CLI line" in the pane within 2 seconds, without typing in the desktop app. Then add a hand-written line:

  ```powershell
  backlog task edit $G --append-notes "Just a note"
  ```

  Expect: "Just a note" never appears in the pane's log.

- [ ] **C14. Put the installed copy back.** Quit the desktop app completely. CLI terminal:

  1. Turn the plugin off in the scratch project again (the state the terminal checks need):

     ```powershell
     cd C:\temp\report-smoke
     claude plugin disable backlog-report@backlog-report --scope local
     ```

  2. Take the folder entry out of your user settings (a backup is made first), then point the marketplace back at GitHub:

     ```powershell
     $f = "$HOME\.claude\settings.json"
     Copy-Item $f "$f.before-c14"
     node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" $f
     claude plugin marketplace add primeBeri/Backlog-Report
     ```

     *Git Bash:*

     ```bash
     f="$HOME/.claude/settings.json"
     cp "$f" "$f.before-c14"
     node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" "$f"
     claude plugin marketplace add primeBeri/Backlog-Report
     ```

     The settings step is needed because `claude plugin marketplace add primeBeri/Backlog-Report` alone is refused while the folder entry is there ("its source doesn't match its extraKnownMarketplaces entry"). Don't use `claude plugin marketplace remove backlog-report`: it uninstalls the plugin and deletes its saved options and data.

  3. Check:

     ```powershell
     claude plugin marketplace list
     claude plugin list
     ```

     Expect: the `backlog-report` marketplace shows `Source: GitHub (primeBeri/Backlog-Report)`, and `backlog-report@backlog-report` shows `Version: 0.1.0` with no `Read from:` line. Restart any other open Claude sessions so that none keeps the 0.2.0 build loaded.

## Known behaviour (not failures)

- **Other tasks already In Progress:** when the shown task is finished, the pane moves straight to one of the other In Progress tasks, so no Done card appears. The log still collapses (decision-6, decision-7).
- **A report after the move to Done** stays in the notes as a single dated line; the collapse already ran.
- **Replacing the final summary later** with `--final-summary` drops the digest. git keeps the old lines.
- **`/report <id>` on a task that is not In Progress, while another is:** the pane shows the In Progress task and the reply says `No task <id> was found` although it exists. This is v0.1.0 behaviour, unchanged in v0.2.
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

Do these in order. Steps 2 to 5 are yours alone (Claude is told never to merge, tag or publish).

1. Record the pass on TASK-22 (done on 2026-12-20; skip it this time):

   ```powershell
   cd C:\Users\Shady\source\repos\Shade666\Backlog-Report
   backlog task edit TASK-22 --append-notes "Manual smoke test passed (terminal and desktop), $(Get-Date -Format 'yyyy-MM-dd')"
   backlog task edit TASK-22 --check-ac 2
   ```

2. **Before the merge**, accept the decisions you agree with on `feat/v0.2` (drop any number you don't), then commit and push them so main carries them:

   ```powershell
   cd C:\Users\Shady\source\repos\Shade666\Backlog-Report
   git checkout feat/v0.2
   git pull
   3..8 | ForEach-Object { backlog decision edit "decision-$_" -s accepted }
   backlog decision list --plain
   git add backlog/decisions
   git commit -m "TASK-22: accept decisions 3-8"
   git push
   ```

   *Git Bash* (the same, with a loop Bash understands):

   ```bash
   cd /c/Users/Shady/source/repos/Shade666/Backlog-Report
   git checkout feat/v0.2
   git pull
   for n in 3 4 5 6 7 8; do backlog decision edit "decision-$n" -s accepted; done
   backlog decision list --plain
   git add backlog/decisions
   git commit -m "TASK-22: accept decisions 3-8"
   git push
   ```

3. Mark the PR ready and merge it (a merge commit, as for the v0.1 PRs):

   ```powershell
   gh pr ready 4
   gh pr merge 4 --merge
   ```

4. Tag v0.2.0 on main and push the tag:

   ```powershell
   git checkout main
   git pull
   git tag -a v0.2.0 -m "v0.2.0"
   git push origin v0.2.0
   ```

5. Create the GitHub release with written notes (PowerShell; edit the lines first if you like):

   ```powershell
   $notes = @(
     '## backlog-report v0.2.0'
     ''
     'Supports **backlog.md 1.57.4 only**. Do not upgrade to backlog.md 2.0 yet: it is npm''s `latest`, the pane shows a version error with it, and its first command in a 1.x project upgrades that project''s files. Install the supported CLI with `npm install -g backlog.md@1.57.4`.'
     ''
     'Requires Claude Code 2.1.353 or later.'
     ''
     '### New'
     '- A status line entry with the task ID, the AC count and the current step (FR-10).'
     '- Elapsed time, "In progress for 2h 05m", counted from the report log (FR-11).'
     '- A Done card with the final summary when the task reaches its final status (FR-12).'
     '- A hint when no report has come in for 10 minutes.'
     '- The report log is collapsed into a digest in the final summary on Done (option `collapseLogOnDone`, on by default).'
     ''
     '### Fixed'
     '- The report_progress result now gives the AC count of the task it reported on.'
     ''
     '### Known'
     '- backlog.md 1.57.4 does not lock task files: do not have several agents report on one task at once.'
     '- `claude plugin validate` gives two warnings: CLAUDE.md at the plugin root is not loaded as context, and the plugin has no icon.'
   ) -join "`n"
   gh release create v0.2.0 --title "v0.2.0" --notes $notes
   ```

6. Update the installed copy, then restart open sessions. `claude plugin list` should show 0.2.0:

   ```powershell
   claude plugin update backlog-report@backlog-report
   claude plugin list
   ```

7. Close TASK-22 (edit the summary text first), then check m-1 shows every task Done:

   ```powershell
   backlog task edit TASK-22 --check-ac 3
   backlog task edit TASK-22 --final-summary "v0.2.0 released for backlog.md 1.57.4: smoke test passed in the terminal and the desktop app; decisions 3-8 accepted; tagged and published."
   backlog task edit TASK-22 -s Done
   backlog task list -m m-1 --plain
   ```

## Cleanup

- [ ] Re-enable the installed copy in the scratch project:

  ```powershell
  cd C:\temp\report-smoke
  claude plugin enable backlog-report@backlog-report --scope local
  ```

- [ ] Check the installed copy reads from GitHub again:

  ```powershell
  claude plugin list
  ```

  Expect `backlog-report@backlog-report` at the released version with no `Read from:` line. If it still shows `Read from: C:\Users\Shady\source\repos\Shade666\Backlog-Report`, run:

  ```powershell
  $f = "$HOME\.claude\settings.json"
  Copy-Item $f "$f.before-cleanup"
  node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" $f
  claude plugin marketplace add primeBeri/Backlog-Report
  claude plugin update backlog-report@backlog-report
  claude plugin list
  ```

- [ ] Check there is only one backlog-report install:

  ```powershell
  claude plugin list
  ```

  Expect exactly one `backlog-report@backlog-report` entry, `Scope: user`. A second entry with `Scope: local` is an install recorded for the scratch project. Remove only that one, keeping the plugin's data. Run it from the folder spelled exactly as the install recorded it (`C:\Temp\report-smoke` here; with `C:\temp\…` the uninstall is refused as "installed in user scope, not local"):

  ```powershell
  Set-Location C:\Temp\report-smoke
  claude plugin uninstall backlog-report@backlog-report --scope local --keep-data
  claude plugin list
  ```

  This also removes the scratch project's local enable/disable line, so the user-scope install applies there (enabled). Before the next terminal smoke test, turn it off there again with `claude plugin disable backlog-report@backlog-report --scope local`.

- [ ] Optional: archive the throwaway tasks in the scratch project (TASK-3 onwards, plus the ones made here) and remove the no-project folder:

  ```powershell
  cd C:\temp\report-smoke
  foreach ($id in @($A, $H, $O, $B, $C, $D, $E, $F, $G)) { if ($id) { backlog task archive $id } }
  Remove-Item -Recurse -Force C:\temp\report-noproject
  ```
