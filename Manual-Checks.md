# Manual checks: backlog-report v0.3 (milestone m-2)

The manual smoke test for TASK-27: the terminal and the desktop app, each on backlog.md **1.57.4** and on a prefix-installed **2.0.x**, then the release. Tick each box as it passes. If one fails, follow "If a check fails" near the end before going on.

- **Build under test:** branch `feat/v0.3` (draft PR #9), version 0.3.0, commit `8fb8f39` or later.
- **Written:** 2026-12-20. Replaces the v0.2 Manual-Checks.md.
- **Automated and headless checks already run** (TASK-27 AC #1 and #6): 380 tests pass on both fake CLIs; `npm run build` passes on Claude Code 2.1.353; headless `claude -p` checks passed on 1.57.4 and 2.0.0.

| TASK-27 AC | Checked in |
| --- | --- |
| #2 smoke test on 1.57.4 and 2.0.0, terminal and desktop | sections A to G, all of them |
| #3 2.0: upgrade notice on a committed 1.x copy, two-project root, accidental root, refused Done with no card and no collapse | C, D, E, and B6 (also G5) |
| #4 coexistence with backlog-pane | A11, B10, F7 |
| #5 cmd.exe metacharacters stored verbatim through the Windows shim | A2, B2, F2, G3 |
| #7 DoD checklist, open-DoD line on the Done card, 2.0 question raising and clearing Needs you | A1, A6, B1, B3, B4, B7, F1, F5, G2, G4, G6 |
| #8 tagged v0.3.0 | "After the pass: release" |

## Rules for the whole test

- **Never run a backlog.md 2.x command outside the scratch folders `C:\temp\v03-*`.** Any 2.x command in a 1.x project, this repository included, upgrades that project's files in place. The global `backlog` stays **1.57.4**. 2.x is called only as `b2`, a shell function. Every block that uses it changes into its scratch folder first and then defines `b2`, so it works in any terminal. Inside a 2.x scratch folder, never type a plain `backlog`: that is 1.57.4.
- **Claude sessions on 2.x** get it from the scratch project's own `.claude\settings.local.json` (`env.PATH` with `C:\temp\backlog-2` first), which the section's setup writes. Your shell PATH and every other project stay on 1.57.4. That is how the desktop app gets 2.x too.
- **Two copies of backlog-report never run at once.** The terminal sections turn the installed copy (0.2.0) off in their scratch project at local scope, load the branch with `--plugin-dir`, and turn it back on at the end. The desktop sections point the `backlog-report` marketplace at the repo folder for a while and point it back at the end.
- **Code blocks:** PowerShell 7 is the default. Where Git Bash needs a different line, a second block marked *Git Bash* follows. In Git Bash, set `MSYS_NO_PATHCONV=1` first (each Git Bash setup block does). Prompts for Claude are `text` blocks; paste them as they are. Every scratch project is new, so its task IDs are always `BACK-1` and `BACK-2`, and each setup block prints the list so you can see that.
- Each section stands alone: run them in any order, and run one again by starting from its first step.

---

## A. Terminal, backlog.md 1.57.4

Scratch project `C:\temp\v03-t1`. Two terminals: the **CLI terminal** (PowerShell or Git Bash) and the **Claude terminal**.

- [ ] **A0. Set up.** CLI terminal. This deletes an earlier `C:\temp\v03-t1` and makes a new 1.57.4 project:

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v03-t1'
  git -C $R branch --show-current
  git -C $R pull
  claude --version
  backlog --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  backlog init SmokeV1 --defaults --task-prefix back
  backlog task create "Smoke v0.3 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  backlog task create "Smoke v0.3 two" --ac "Only"
  backlog task edit BACK-1 -s "In Progress"
  backlog task edit BACK-1 --append-notes "Hand-written line A`nHand-written line B"
  claude plugin disable backlog-report@backlog-report --scope local
  git add -A
  git commit -q -m "Smoke project"
  backlog task list --plain
  claude plugin list
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  P=/c/temp/v03-t1
  git -C "$R" branch --show-current
  git -C "$R" pull
  claude --version
  backlog --version
  rm -rf "$P"; mkdir -p "$P"; cd "$P"
  git init -q
  git commit -q --allow-empty -m init
  backlog init SmokeV1 --defaults --task-prefix back
  backlog task create "Smoke v0.3 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  backlog task create "Smoke v0.3 two" --ac "Only"
  backlog task edit BACK-1 -s "In Progress"
  backlog task edit BACK-1 --append-notes $'Hand-written line A\nHand-written line B'
  claude plugin disable backlog-report@backlog-report --scope local
  git add -A
  git commit -q -m "Smoke project"
  backlog task list --plain
  claude plugin list
  ```

  Expect:
  - branch `feat/v0.3`;
  - Claude Code `2.1.353` or later, backlog `1.57.4`;
  - BACK-1 "Smoke v0.3 one" In Progress and BACK-2 "Smoke v0.3 two" To Do;
  - exactly one `backlog-report@backlog-report` entry in `claude plugin list`. **If there are two, stop the test** and record it.

  If backlog shows 2.x, stop: the global CLI must stay 1.57.4 (`npm install -g backlog.md@1.57.4`).

- [ ] **A0b. Start Claude.** Claude terminal:

  ```powershell
  Set-Location C:\temp\v03-t1
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

- [ ] **A1. First look, with the DoD checklist.** In Claude:

  ```text
  /report
  ```

  Expect:
  - the Task Report pane with "BACK-1 Smoke v0.3 one", "In Progress", and a bar at **0 / 2**;
  - under it **Definition of Done 0 / 2**, with `[ ] Tests pass` and `[ ] Docs updated`;
  - "Now: no report yet" and a Log reading "No log entries yet.";
  - no "In progress for" line (1.57.4 counts from the first report);
  - the status line under the prompt reads `BACK-1 · 0/2 AC`.

- [ ] **A2. Metacharacters, AC and DoD in one report.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Metacharacters", checkAc [1], checkDod [1], note 'metachars & | < > ^ % "quoted"'. Do nothing else.
  ```

  Expect:
  - Claude's tool result reads `Reported on BACK-1. 1 / 2 AC. 1 / 2 DoD. Logged: - [YYYY-MM-DD HH:MM] working · Metacharacters — metachars & | < > ^ % "quoted"`;
  - the bar at **1 / 2**, **Definition of Done 1 / 2** with `[x] Tests pass`;
  - "Now: Metacharacters", "In progress for under a minute", and one log entry;
  - status line `BACK-1 · 1/2 AC · Metacharacters`.

  CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-t1
  backlog task BACK-1 --plain
  ```

  Expect: AC #1 and DoD #1 checked, and the dated line in Implementation Notes with `& | < > ^ % "quoted"` exactly as sent, nothing doubled or dropped.

- [ ] **A3. Needs you.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state blocked, step "Waiting", note "need a test value". Do nothing else.
  ```

  Expect:
  - a "Needs you · Blocked" banner at the top of the pane with "need a test value";
  - **one** toast `BACK-1 needs you: blocked — need a test value`;
  - the status line reads `Needs you · BACK-1 · need a test value`.

- [ ] **A4. Needs you clears.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Resuming". Do nothing else.
  ```

  Expect: the banner goes, no second toast, status line `BACK-1 · 1/2 AC · Resuming`.

- [ ] **A5. An edit made with the CLI.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-t1
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  backlog task edit BACK-1 --append-notes "- [$n] working · CLI line"
  backlog task edit BACK-1 --append-notes "Just a note"
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v03-t1
  n=$(date '+%Y-%m-%d %H:%M')
  backlog task edit BACK-1 --append-notes "- [$n] working · CLI line"
  backlog task edit BACK-1 --append-notes "Just a note"
  ```

  Expect: within 2 seconds, without typing in Claude, "Now: CLI line". "Just a note" never appears in the log.

- [ ] **A6. Done with a DoD item open, and the log collapse.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-t1
  backlog task edit BACK-1 --check-ac 2 --final-summary "Smoke done." -s Done
  ```

  Expect, within about 5 seconds and without typing in Claude:
  - the header with the bar at **2 / 2**, then a green **Done** box holding:
    - **1 DoD item left open**, in the warning colour;
    - "Smoke done.", then `Report log, collapsed by backlog-report: 4 reports from … to ….` with one bullet per distinct step and a "Needed you (blocked, …): need a test value" bullet;
  - no "Now:" line, log, DoD list or elapsed time;
  - a toast `backlog-report collapsed 4 report log entries of BACK-1 into its final summary.` (4 if each step above ran once);
  - an empty status line.

  Then check the file:

  ```powershell
  backlog task BACK-1 --plain
  ```

  Expect: Implementation Notes hold exactly "Hand-written line A", "Hand-written line B" and "Just a note", with no dated lines. Final Summary: "Smoke done.", a blank line, then the digest. DoD #2 is still unchecked: backlog.md did not refuse the move.

- [ ] **A7. The card stays.** In Claude, twice:

  ```text
  /report
  ```

  Expect: the Done card for BACK-1 both times.

- [ ] **A8. The newer of the pin and the last active task wins.** In Claude, one at a time:

  ```text
  /report BACK-2
  ```

  Expect: the pane shows BACK-2 "Smoke v0.3 two", To Do, 0 / 1. Nothing is In Progress and your pin is newer than BACK-1's time as the active task.

  ```text
  /report BACK-1
  ```

  Expect: BACK-1's Done card again.

- [ ] **A9. The reply says why a pinned task is not shown.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-t1
  backlog task edit BACK-2 -s "In Progress"
  ```

  Expect: within 2 seconds the pane shows BACK-2 In Progress. Then in Claude:

  ```text
  /report BACK-1
  ```

  Expect: the reply starts `BACK-1 (Done) is pinned, but BACK-2 is In Progress and comes first: the pane shows the pinned task while it is In Progress or no task is.` and the pane stays on BACK-2. Then:

  ```text
  /report BACK-9
  ```

  Expect: the reply starts `No task BACK-9 was found.` and the pane does not change.

- [ ] **A10. 1.57.4 accepts Done with an AC open.** CLI terminal (BACK-2's only AC is open):

  ```powershell
  Set-Location C:\temp\v03-t1
  backlog task edit BACK-2 -s Done
  ```

  Expect: the CLI accepts it (1.57.4 does not check AC). The pane shows **BACK-1's** Done card, because the `/report BACK-1` in A9 is newer than BACK-2 becoming active. Then in Claude:

  ```text
  /report BACK-2
  ```

  Expect: BACK-2's Done card reading **No final summary was written.**, with no DoD line (BACK-2 has no DoD items) and no collapse toast (BACK-2 has no dated lines).

- [ ] **A11. Beside backlog-pane.** In Claude, with backlog-pane enabled, one at a time:

  ```text
  /backlog
  ```

  ```text
  /report
  ```

  Expect: both panes open; acting in one does not change the other; the Task Report pane still shows BACK-2's Done card.

- [ ] **A12. Put the installed copy back.** Quit Claude (`/exit`). CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-t1
  claude plugin enable backlog-report@backlog-report --scope local
  claude plugin list
  ```

  Expect: one `backlog-report@backlog-report` entry, enabled.

---

## B. Terminal, backlog.md 2.x

Scratch project `C:\temp\v03-t2`. Two terminals: the **CLI terminal** and the **Claude terminal**. In this folder, use `b2` for every backlog command, never a plain `backlog`.

- [ ] **B0. Set up.** CLI terminal. The prefix install is made once and reused; the block then deletes an earlier `C:\temp\v03-t2` and makes a new 2.x project, committing before the first 2.x command:

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v03-t2'
  git -C $R branch --show-current
  git -C $R pull
  backlog --version
  if (-not (Test-Path C:\temp\backlog-2\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@2 --prefix C:\temp\backlog-2 }
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  b2 --version
  b2 init SmokeV2 --defaults --task-prefix back
  b2 task create "Smoke v0.3 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b2 task create "Smoke v0.3 two" --ac "Only"
  b2 task edit BACK-1 -s "In Progress"
  b2 task edit BACK-1 --append-notes "Hand-written line A`nHand-written line B"
  claude plugin disable backlog-report@backlog-report --scope local
  New-Item -ItemType Directory -Force .claude | Out-Null
  $f = '.claude\settings.local.json'
  $s = if (Test-Path $f) { Get-Content $f -Raw | ConvertFrom-Json -AsHashtable } else { @{} }
  $s['env'] = @{ PATH = "C:\temp\backlog-2;$env:PATH" }
  $s | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 $f
  git add -A
  git commit -q -m "Smoke project"
  b2 task list --plain
  claude plugin list
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  P=/c/temp/v03-t2
  git -C "$R" branch --show-current
  git -C "$R" pull
  backlog --version
  [ -f /c/temp/backlog-2/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@2 --prefix 'C:\temp\backlog-2'
  b2() { node C:/temp/backlog-2/node_modules/backlog.md/cli.js "$@"; }
  rm -rf "$P"; mkdir -p "$P"; cd "$P"
  git init -q
  git commit -q --allow-empty -m init
  b2 --version
  b2 init SmokeV2 --defaults --task-prefix back
  b2 task create "Smoke v0.3 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b2 task create "Smoke v0.3 two" --ac "Only"
  b2 task edit BACK-1 -s "In Progress"
  b2 task edit BACK-1 --append-notes $'Hand-written line A\nHand-written line B'
  claude plugin disable backlog-report@backlog-report --scope local
  node -e "const fs=require('fs'),f='.claude/settings.local.json';fs.mkdirSync('.claude',{recursive:true});const s=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{};s.env={PATH:'C:\\\\temp\\\\backlog-2;'+process.env.PATH};fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')"
  git add -A
  git commit -q -m "Smoke project"
  b2 task list --plain
  claude plugin list
  ```

  Expect:
  - branch `feat/v0.3`; the global backlog `1.57.4`; `b2 --version` `2.0.0` (a new prefix install may bring a later 2.x);
  - BACK-1 In Progress and BACK-2 To Do;
  - exactly one `backlog-report@backlog-report` entry. **If there are two, stop the test.**

- [ ] **B0b. Start Claude.** Claude terminal. `--strict-mcp-config` keeps your user-scoped Backlog MCP server from starting under 2.x:

  ```powershell
  Set-Location C:\temp\v03-t2
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report --strict-mcp-config
  ```

  In Claude:

  ```text
  Run the shell command backlog --version and reply with its output only.
  ```

  Expect: the same version `b2 --version` gave in B0. If it says `1.57.4`, quit Claude: the project's settings did not take. Look at `.claude\settings.local.json` and run B0 again.

- [ ] **B1. First look: DoD checklist, and elapsed time from the workflow history.** In Claude:

  ```text
  /report
  ```

  Expect:
  - "BACK-1 Smoke v0.3 one", "In Progress", a bar at **0 / 2**;
  - **Definition of Done 0 / 2** with `[ ] Tests pass` and `[ ] Docs updated`;
  - "Now: no report yet";
  - an **"In progress for …"** line already there, counting from B0's move to In Progress (2.x keeps a workflow history; no report is needed);
  - status line `BACK-1 · 0/2 AC`.

- [ ] **B2. Metacharacters, AC and DoD in one report, through the 2.x shim.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Metacharacters", checkAc [1], checkDod [1], note 'metachars & | < > ^ % "quoted"'. Do nothing else.
  ```

  Expect:
  - the tool result `Reported on BACK-1. 1 / 2 AC. 1 / 2 DoD. Logged: - [YYYY-MM-DD HH:MM] working · Metacharacters — metachars & | < > ^ % "quoted"`;
  - the bar at **1 / 2**, **Definition of Done 1 / 2**, "Now: Metacharacters";
  - status line `BACK-1 · 1/2 AC · Metacharacters`.

  CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-t2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task BACK-1 --plain
  ```

  Expect: AC #1 and DoD #1 checked; the dated line with `& | < > ^ % "quoted"` exactly as sent; a Workflow History line "Checked: AC #1; DoD #1".

- [ ] **B3. A question raises Needs you.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-t2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task ask BACK-1 "Should the export include archived rows?"
  ```

  Expect, within 2 seconds and without typing in Claude:
  - a **"Needs you · Question"** banner with "Should the export include archived rows?";
  - **one** toast `BACK-1 needs you: a question — Should the export include archived rows?`;
  - status line `Needs you · BACK-1 · Should the export include archived rows?`.

- [ ] **B4. Answering clears it.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-t2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task answer BACK-1 1 "No archived rows."
  ```

  Expect: within 2 seconds the banner goes, with no second toast, and the status line reads `BACK-1 · 1/2 AC · Metacharacters` again.

- [ ] **B5. Blocked, then clear.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state blocked, step "Waiting", note "need a test value". Do nothing else.
  ```

  Expect: "Needs you · Blocked" with "need a test value", one toast `BACK-1 needs you: blocked — need a test value`, status line `Needs you · BACK-1 · need a test value`. Then:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Resuming". Do nothing else.
  ```

  Expect: the banner goes, no second toast, status line `BACK-1 · 1/2 AC · Resuming`.

- [ ] **B6. A refused move to Done gives no card and no collapse.** CLI terminal (AC #2 is open):

  ```powershell
  Set-Location C:\temp\v03-t2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task edit BACK-1 -s Done
  Start-Sleep -Seconds 10
  b2 task BACK-1 --plain
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v03-t2
  b2() { node C:/temp/backlog-2/node_modules/backlog.md/cli.js "$@"; }
  b2 task edit BACK-1 -s Done
  sleep 10
  b2 task BACK-1 --plain
  ```

  Expect:
  - the CLI refuses with `Unchecked acceptance criteria: 2. Check them with --check-ac 2 or use --force to finish anyway.` and `No changes were applied.`;
  - the pane still shows BACK-1 In Progress with "Now: Resuming": no Done card and no toast;
  - the task file still shows Status In Progress and all three dated lines.

- [ ] **B7. Done with a DoD item open, and the log collapse.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-t2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task edit BACK-1 --check-ac 2 --final-summary "Smoke done." -s Done
  ```

  Expect: the CLI accepts it (2.x refuses open AC but not open DoD items). Within about 5 seconds:
  - a green **Done** box with **1 DoD item left open** in the warning colour, "Smoke done." and `Report log, collapsed by backlog-report: 3 reports from … to ….` with its bullets;
  - a toast `backlog-report collapsed 3 report log entries of BACK-1 into its final summary.`;
  - an empty status line.

  Then:

  ```powershell
  Set-Location C:\temp\v03-t2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task BACK-1 --plain
  ```

  Expect: Implementation Notes hold only the two hand-written lines; Final Summary is "Smoke done.", a blank line, then the digest; DoD #2 unchecked.

- [ ] **B8. An archived task is read-only.** Optional. CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-t2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task archive BACK-1
  ```

  Expect: within 2 seconds the Done card stays and gains the line **Archived: read-only. backlog-report writes nothing to an archived task.**

- [ ] **B9. `/report` pins the CLI's own ID.** In Claude:

  ```text
  /report 2
  ```

  Expect: the reply ends `Task Report: BACK-2 Smoke v0.3 two (0 / 1 AC).` and the pane shows BACK-2 To Do. Then:

  ```text
  /report BACK-9
  ```

  Expect: the reply starts `No task BACK-9 was found.` and the pane stays on BACK-2.

- [ ] **B10. Beside backlog-pane.** In Claude, one at a time:

  ```text
  /backlog
  ```

  ```text
  /report
  ```

  Expect: the Task Report pane keeps working and still shows BACK-2, whatever backlog-pane shows with 2.x. Acting in backlog-pane does not change the Task Report pane.

- [ ] **B11. Put the installed copy back.** Quit Claude (`/exit`). CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-t2
  claude plugin enable backlog-report@backlog-report --scope local
  claude plugin list
  ```

  Expect: one `backlog-report@backlog-report` entry, enabled.

---

## C. Terminal, 2.x upgrade notice on a committed 1.x project

Scratch project `C:\temp\v03-up`: a 1.57.4 project, committed, which a 2.x session then opens. Two terminals: the **CLI terminal** and the **Claude terminal**.

- [ ] **C0. Set up.** CLI terminal. The project is made with the global 1.57.4; no 2.x command runs here until Claude starts:

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v03-up'
  git -C $R branch --show-current
  backlog --version
  if (-not (Test-Path C:\temp\backlog-2\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@2 --prefix C:\temp\backlog-2 }
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  backlog init UpgradeCheck --defaults --task-prefix back
  backlog task create "Upgrade check" --ac "Only"
  backlog task edit BACK-1 -s "In Progress"
  claude plugin disable backlog-report@backlog-report --scope local
  New-Item -ItemType Directory -Force .claude | Out-Null
  $f = '.claude\settings.local.json'
  $s = if (Test-Path $f) { Get-Content $f -Raw | ConvertFrom-Json -AsHashtable } else { @{} }
  $s['env'] = @{ PATH = "C:\temp\backlog-2;$env:PATH" }
  $s | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 $f
  git add -A
  git commit -q -m "1.x project"
  git status --short
  claude plugin list
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  P=/c/temp/v03-up
  git -C "$R" branch --show-current
  backlog --version
  [ -f /c/temp/backlog-2/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@2 --prefix 'C:\temp\backlog-2'
  rm -rf "$P"; mkdir -p "$P"; cd "$P"
  git init -q
  git commit -q --allow-empty -m init
  backlog init UpgradeCheck --defaults --task-prefix back
  backlog task create "Upgrade check" --ac "Only"
  backlog task edit BACK-1 -s "In Progress"
  claude plugin disable backlog-report@backlog-report --scope local
  node -e "const fs=require('fs'),f='.claude/settings.local.json';fs.mkdirSync('.claude',{recursive:true});const s=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{};s.env={PATH:'C:\\\\temp\\\\backlog-2;'+process.env.PATH};fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')"
  git add -A
  git commit -q -m "1.x project"
  git status --short
  claude plugin list
  ```

  Expect: backlog `1.57.4`, no output from `git status --short`, one `backlog-report@backlog-report` entry.

- [ ] **C1. The upgrade notice.** Claude terminal:

  ```powershell
  Set-Location C:\temp\v03-up
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report --strict-mcp-config
  ```

  In Claude:

  ```text
  /report
  ```

  Expect:
  - **one** toast `backlog.md upgraded this project's Backlog.md files: "Updated Backlog instructions: AGENTS.md". Review the change with git status and commit it.` (it may come as the session starts, before `/report`);
  - the pane shows BACK-1 "Upgrade check", In Progress, 0 / 1, read through 2.x.

- [ ] **C2. Only once.** In Claude, twice:

  ```text
  /report
  ```

  Expect: no second upgrade toast.

- [ ] **C3. The change is visible in git.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-up
  git status --short
  git diff --stat
  ```

  Expect: `AGENTS.md` modified, and any other file the notice named. If the 1.x project had held data to move, the notice would read `Upgraded Backlog 1.x data in …`; this new project has none.

- [ ] **C4. Put the installed copy back.** Quit Claude (`/exit`). CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-up
  claude plugin enable backlog-report@backlog-report --scope local
  claude plugin list
  ```

---

## D. Terminal, 2.x two-project workspace root

Scratch project `C:\temp\v03-ws`: a root project "Root" with BACK-1 In Progress, and a project `shop` ("Shop") with its own BACK-1, To Do. Two terminals: the **CLI terminal** and the **Claude terminal**. In this folder use `b2`, never a plain `backlog`.

- [ ] **D0. Set up.** CLI terminal:

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v03-ws'
  git -C $R branch --show-current
  backlog --version
  if (-not (Test-Path C:\temp\backlog-2\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@2 --prefix C:\temp\backlog-2 }
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  b2 init Root --defaults --task-prefix back
  b2 task create "Root task" --ac "Root AC"
  b2 task edit BACK-1 -s "In Progress"
  New-Item -ItemType Directory shop | Out-Null
  Push-Location shop
  b2 init Shop --defaults --task-prefix back
  b2 task create "Shop task" --ac "Shop AC"
  Pop-Location
  b2 workspace add shop
  claude plugin disable backlog-report@backlog-report --scope local
  New-Item -ItemType Directory -Force .claude | Out-Null
  $f = '.claude\settings.local.json'
  $s = if (Test-Path $f) { Get-Content $f -Raw | ConvertFrom-Json -AsHashtable } else { @{} }
  $s['env'] = @{ PATH = "C:\temp\backlog-2;$env:PATH" }
  $s | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 $f
  git add -A
  git commit -q -m "Workspace"
  b2 task list --plain
  claude plugin list
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  P=/c/temp/v03-ws
  git -C "$R" branch --show-current
  backlog --version
  [ -f /c/temp/backlog-2/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@2 --prefix 'C:\temp\backlog-2'
  b2() { node C:/temp/backlog-2/node_modules/backlog.md/cli.js "$@"; }
  rm -rf "$P"; mkdir -p "$P"; cd "$P"
  git init -q
  git commit -q --allow-empty -m init
  b2 init Root --defaults --task-prefix back
  b2 task create "Root task" --ac "Root AC"
  b2 task edit BACK-1 -s "In Progress"
  mkdir shop
  (cd shop && b2 init Shop --defaults --task-prefix back && b2 task create "Shop task" --ac "Shop AC")
  b2 workspace add shop
  claude plugin disable backlog-report@backlog-report --scope local
  node -e "const fs=require('fs'),f='.claude/settings.local.json';fs.mkdirSync('.claude',{recursive:true});const s=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{};s.env={PATH:'C:\\\\temp\\\\backlog-2;'+process.env.PATH};fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')"
  git add -A
  git commit -q -m "Workspace"
  b2 task list --plain
  claude plugin list
  ```

  Expect: the list shows both BACK-1 tasks (Root's In Progress, Shop's To Do) and one `backlog-report@backlog-report` entry.

- [ ] **D1. The header names the project.** Claude terminal:

  ```powershell
  Set-Location C:\temp\v03-ws
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report --strict-mcp-config
  ```

  In Claude:

  ```text
  /report
  ```

  Expect: the header shows **Root** (dimmed) before **BACK-1** "Root task", In Progress, 0 / 1. The reply reads `Task Report: Root · BACK-1 Root task (0 / 1 AC).` and the status line `Root · BACK-1 · 0/1 AC`.

- [ ] **D2. A task in another project, not shown.** In Claude:

  ```text
  /report shop/BACK-1
  ```

  Expect: the reply starts `shop/BACK-1 (To Do) is pinned, but Root · BACK-1 is In Progress and comes first: the pane shows the pinned task while it is In Progress or no task is.` and the pane stays on Root's BACK-1.

- [ ] **D3. A report without a project is refused when the ID is in both.** In Claude:

  ```text
  Call report_progress once with taskId BACK-1, state working, step "No project". If it fails, do not retry; reply with its error text.
  ```

  Expect: an error starting `report_progress: this is a backlog.md workspace root, and BACK-1 is in more than one project (`, naming `.` and `shop`, and asking for `project`. Nothing is written: in the CLI terminal,

  ```powershell
  Set-Location C:\temp\v03-ws
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 --project . task BACK-1 --plain
  b2 --project shop task BACK-1 --plain
  ```

  shows no "No project" line in either task.

- [ ] **D4. A report with a project lands there.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, project shop, state working, step "Shop step", checkAc [1]. Do nothing else.
  ```

  Expect: `Reported on BACK-1 (project shop). 1 / 1 AC. Logged: - [YYYY-MM-DD HH:MM] working · Shop step`. The pane stays on Root's BACK-1 (Shop's BACK-1 is To Do). CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-ws
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 --project shop task BACK-1 --plain
  b2 --project . task BACK-1 --plain
  ```

  Expect: Shop's BACK-1 has AC #1 checked and the "Shop step" line; Root's BACK-1 is unchanged.

- [ ] **D5. The other project's task shown.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-ws
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 --project shop task edit BACK-1 -s "In Progress"
  ```

  In Claude:

  ```text
  /report shop/BACK-1
  ```

  Expect: the header shows **Shop** (dimmed) before **BACK-1** "Shop task", 1 / 1, "Now: Shop step". Status line `Shop · BACK-1 · 1/1 AC · Shop step`.

- [ ] **D6. "." is the root project.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, project ".", state working, step "Root step". Do nothing else.
  ```

  Expect: `Reported on BACK-1 (project .). 0 / 1 AC. Logged: …`, and the pane moves back to **Root** (dimmed) **BACK-1**, with "Now: Root step".

- [ ] **D7. Put the installed copy back.** Quit Claude (`/exit`). CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-ws
  claude plugin enable backlog-report@backlog-report --scope local
  claude plugin list
  ```

---

## E. Terminal, 2.x accidental workspace root

Scratch project `C:\temp\v03-acc`: a 1.57.4 project whose `config.yml` names a project folder `src` that has no Backlog.md config (review finding B3). Two terminals: the **CLI terminal** and the **Claude terminal**.

- [ ] **E0. Set up.** CLI terminal. Made with the global 1.57.4; no 2.x command runs here until Claude starts:

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v03-acc'
  git -C $R branch --show-current
  backlog --version
  if (-not (Test-Path C:\temp\backlog-2\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@2 --prefix C:\temp\backlog-2 }
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  backlog init Legacy --defaults --task-prefix back
  backlog task create "Legacy task" --ac "Legacy AC"
  backlog task edit BACK-1 -s "In Progress"
  Add-Content backlog\config.yml 'projects: ["src"]'
  New-Item -ItemType Directory src | Out-Null
  Set-Content src\index.js '// app code'
  claude plugin disable backlog-report@backlog-report --scope local
  New-Item -ItemType Directory -Force .claude | Out-Null
  $f = '.claude\settings.local.json'
  $s = if (Test-Path $f) { Get-Content $f -Raw | ConvertFrom-Json -AsHashtable } else { @{} }
  $s['env'] = @{ PATH = "C:\temp\backlog-2;$env:PATH" }
  $s | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 $f
  git add -A
  git commit -q -m "1.x project with a projects entry"
  git status --short
  claude plugin list
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  P=/c/temp/v03-acc
  git -C "$R" branch --show-current
  backlog --version
  [ -f /c/temp/backlog-2/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@2 --prefix 'C:\temp\backlog-2'
  rm -rf "$P"; mkdir -p "$P"; cd "$P"
  git init -q
  git commit -q --allow-empty -m init
  backlog init Legacy --defaults --task-prefix back
  backlog task create "Legacy task" --ac "Legacy AC"
  backlog task edit BACK-1 -s "In Progress"
  echo 'projects: ["src"]' >> backlog/config.yml
  mkdir src; echo '// app code' > src/index.js
  claude plugin disable backlog-report@backlog-report --scope local
  node -e "const fs=require('fs'),f='.claude/settings.local.json';fs.mkdirSync('.claude',{recursive:true});const s=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{};s.env={PATH:'C:\\\\temp\\\\backlog-2;'+process.env.PATH};fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')"
  git add -A
  git commit -q -m "1.x project with a projects entry"
  git status --short
  claude plugin list
  ```

  Expect: backlog `1.57.4`, no output from `git status --short`, one `backlog-report@backlog-report` entry.

- [ ] **E1. Upgrade, then the root project.** Claude terminal:

  ```powershell
  Set-Location C:\temp\v03-acc
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report --strict-mcp-config
  ```

  In Claude:

  ```text
  /report
  ```

  Expect:
  - **one** toast `backlog.md upgraded this project's Backlog.md files: "Updated Backlog instructions: AGENTS.md". Review the change with git status and commit it.`;
  - the header shows **Legacy** (dimmed) before **BACK-1** "Legacy task", In Progress, 0 / 1; status line `Legacy · BACK-1 · 0/1 AC`;
  - no toast or pane message about "Cannot read project src", now or later.

- [ ] **E2. A report with no project goes to the root.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Legacy step", checkAc [1]. Do nothing else.
  ```

  Expect: `Reported on BACK-1 (project .). 1 / 1 AC. Logged: - [YYYY-MM-DD HH:MM] working · Legacy step`; the pane shows 1 / 1 and "Now: Legacy step".

- [ ] **E3. Check the files.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-acc
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  git status --short
  b2 --project . task BACK-1 --plain
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v03-acc
  b2() { node C:/temp/backlog-2/node_modules/backlog.md/cli.js "$@"; }
  git status --short
  b2 --project . task BACK-1 --plain
  ```

  Expect: `AGENTS.md` and the BACK-1 task file modified; AC #1 checked and the "Legacy step" line in the task. The `Cannot read project src. …` warning that `b2` prints on stderr is expected here.

- [ ] **E4. Put the installed copy back.** Quit Claude (`/exit`). CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-acc
  claude plugin enable backlog-report@backlog-report --scope local
  claude plugin list
  ```

---

## F. Desktop app, backlog.md 1.57.4

Scratch project `C:\temp\v03-d1`. You need a **CLI terminal** (PowerShell, or Git Bash where a block is given) and the **desktop app**, with a Code tab session in `C:\temp\v03-d1`. This section loads the branch build into the desktop app by pointing your `backlog-report` marketplace at the repo folder, and F8 points it back.

- [ ] **F0. Load the branch build.**

  1. Close every Claude session in the `C:\temp\v03-*` folders (type `/exit` in each). Quit the desktop app completely, including from the system tray.
  2. CLI terminal. Put the repo on the branch under test:

     ```powershell
     $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
     git -C $R checkout feat/v0.3
     git -C $R pull
     git -C $R log -1 --oneline
     ```

  3. Point the marketplace at the repo folder:

     ```powershell
     claude plugin marketplace add C:\Users\Shady\source\repos\Shade666\Backlog-Report
     ```

     Expect: `Marketplace 'backlog-report' was already added from github:primeBeri/Backlog-Report and now points at dir:C:\Users\Shady\source\repos\Shade666\Backlog-Report.` If it already points there (a desktop section ran without its last step), it says `Marketplace 'backlog-report' already on disk — declared in user settings` instead; that is fine. Until F8 this applies to **every project on this machine**, and the plugin is read live from the repo folder, so leave the repo on `feat/v0.3`.

- [ ] **F0b. Set up the project.** CLI terminal:

  ```powershell
  $P = 'C:\temp\v03-d1'
  backlog --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  backlog init DesktopV1 --defaults --task-prefix back
  backlog task create "Desktop v0.3 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  backlog task edit BACK-1 -s "In Progress"
  backlog task edit BACK-1 --append-notes "Hand-written line A`nHand-written line B"
  git add -A
  git commit -q -m "Smoke project"
  backlog task list --plain
  claude plugin list
  ```

  *Git Bash:*

  ```bash
  P=/c/temp/v03-d1
  backlog --version
  rm -rf "$P"; mkdir -p "$P"; cd "$P"
  git init -q
  git commit -q --allow-empty -m init
  backlog init DesktopV1 --defaults --task-prefix back
  backlog task create "Desktop v0.3 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  backlog task edit BACK-1 -s "In Progress"
  backlog task edit BACK-1 --append-notes $'Hand-written line A\nHand-written line B'
  git add -A
  git commit -q -m "Smoke project"
  backlog task list --plain
  claude plugin list
  ```

  Expect: backlog `1.57.4`; BACK-1 In Progress; exactly one `backlog-report@backlog-report` entry with `Version: 0.3.0`, `Read from: C:\Users\Shady\source\repos\Shade666\Backlog-Report` and `Status: ✔ enabled`. **If there are two entries, stop the test.**

- [ ] **F1. First look, with the DoD checklist.** Open the desktop app, go to the Code tab and start a new session in `C:\temp\v03-d1`. Type:

  ```text
  /report
  ```

  Expect:
  - the Task Report pane, laid out as app UI in a proportional font;
  - "BACK-1 Desktop v0.3 one", "In Progress", and a real progress bar at **0 / 2**;
  - **Definition of Done 0 / 2** with `[ ] Tests pass` and `[ ] Docs updated`;
  - "Now: no report yet".

- [ ] **F2. Metacharacters, AC and DoD in one report.** In the desktop session:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Metacharacters", checkAc [1], checkDod [1], note 'metachars & | < > ^ % "quoted"'. Do nothing else.
  ```

  Expect: the tool result `Reported on BACK-1. 1 / 2 AC. 1 / 2 DoD. Logged: - [YYYY-MM-DD HH:MM] working · Metacharacters — metachars & | < > ^ % "quoted"`; the bar at **1 / 2**; **Definition of Done 1 / 2**; "In progress for under a minute". CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-d1
  backlog task BACK-1 --plain
  ```

  Expect: the note stored exactly as sent.

- [ ] **F3. Needs you, then clear.** In the desktop session:

  ```text
  Call report_progress with taskId BACK-1, state blocked, step "Waiting", note "need a test value". Do nothing else.
  ```

  Expect: a framed "Needs you · Blocked" box with "need a test value", and **one** toast `BACK-1 needs you: blocked — need a test value`. Keep it for F4.

- [ ] **F4. Widget (compact layout).** Place the Task Report pane as the small widget, using the desktop app's own control for where a pane sits.
  Expect in the widget: the "Needs you · Blocked" box, the header with the bar, and "Now: Waiting". There should be no DoD list, no log and no "In progress for" line. Then:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Resuming". Do nothing else.
  ```

  Expect: the box goes, "Now: Resuming", and no second toast. Put the pane back in its full place.

- [ ] **F5. Done with a DoD item open, and the log collapse.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-d1
  backlog task edit BACK-1 --check-ac 2 --final-summary "Desktop smoke done. This summary is long on purpose, so you can see the Done box wrap it over several lines." -s Done
  ```

  Expect, within about 5 seconds and without typing in the desktop app:
  - a **Done** box with a green border holding **1 DoD item left open** in the warning colour, the summary wrapped over several lines, and `Report log, collapsed by backlog-report: 3 reports from … to ….` with its bullets;
  - a toast `backlog-report collapsed 3 report log entries of BACK-1 into its final summary.`

  Then:

  ```powershell
  backlog task BACK-1 --plain
  ```

  Expect: Implementation Notes hold only the two hand-written lines; DoD #2 unchecked.

- [ ] **F6. The card stays.** In the desktop session, twice:

  ```text
  /report
  ```

  Expect: the Done card both times.

- [ ] **F7. Beside backlog-pane.** In the desktop session, one at a time:

  ```text
  /backlog
  ```

  ```text
  /report
  ```

  Expect: both panes open, and acting in one does not change the other.

- [ ] **F8. Put the installed copy back.** Quit the desktop app completely. CLI terminal:

  1. Take the folder entry out of your user settings (a backup is made first), then point the marketplace back at GitHub:

     ```powershell
     $f = "$HOME\.claude\settings.json"
     Copy-Item $f "$f.before-f8"
     node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" $f
     claude plugin marketplace add primeBeri/Backlog-Report
     ```

     *Git Bash:*

     ```bash
     f="$HOME/.claude/settings.json"
     cp "$f" "$f.before-f8"
     node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" "$f"
     claude plugin marketplace add primeBeri/Backlog-Report
     ```

     The settings step is needed because `claude plugin marketplace add primeBeri/Backlog-Report` alone is refused while the folder entry is there. Don't use `claude plugin marketplace remove backlog-report`: it uninstalls the plugin and deletes its saved options and data.

  2. Check:

     ```powershell
     claude plugin marketplace list
     claude plugin list
     ```

     Expect: the `backlog-report` marketplace shows `Source: GitHub (primeBeri/Backlog-Report)`, and one `backlog-report@backlog-report` entry shows `Version: 0.2.0` with no `Read from:` line. Restart any other open Claude sessions, so none keeps the 0.3.0 build loaded.

---

## G. Desktop app, backlog.md 2.x

Scratch project `C:\temp\v03-d2`. You need a **CLI terminal** (PowerShell, or Git Bash where a block is given) and the **desktop app**, with a Code tab session in `C:\temp\v03-d2`. The desktop app gets 2.x only in this project, from the project's `.claude\settings.local.json`. This section loads the branch build into the desktop app by pointing your `backlog-report` marketplace at the repo folder, and G8 points it back. In this folder use `b2`, never a plain `backlog`.

- [ ] **G0. Load the branch build.**

  1. Close every Claude session in the `C:\temp\v03-*` folders (type `/exit` in each). Quit the desktop app completely, including from the system tray.
  2. CLI terminal. Put the repo on the branch under test:

     ```powershell
     $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
     git -C $R checkout feat/v0.3
     git -C $R pull
     git -C $R log -1 --oneline
     ```

  3. Point the marketplace at the repo folder:

     ```powershell
     claude plugin marketplace add C:\Users\Shady\source\repos\Shade666\Backlog-Report
     ```

     Expect: `Marketplace 'backlog-report' was already added from github:primeBeri/Backlog-Report and now points at dir:C:\Users\Shady\source\repos\Shade666\Backlog-Report.` If it already points there (a desktop section ran without its last step), it says `Marketplace 'backlog-report' already on disk — declared in user settings` instead; that is fine. Until G8 this applies to **every project on this machine**, and the plugin is read live from the repo folder, so leave the repo on `feat/v0.3`.

- [ ] **G0b. Set up the project.** CLI terminal. Commits before the first 2.x command:

  ```powershell
  $P = 'C:\temp\v03-d2'
  backlog --version
  if (-not (Test-Path C:\temp\backlog-2\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@2 --prefix C:\temp\backlog-2 }
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  b2 --version
  b2 init DesktopV2 --defaults --task-prefix back
  b2 task create "Desktop v0.3 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b2 task edit BACK-1 -s "In Progress"
  b2 task edit BACK-1 --append-notes "Hand-written line A`nHand-written line B"
  claude plugin enable backlog-report@backlog-report --scope local
  New-Item -ItemType Directory -Force .claude | Out-Null
  $f = '.claude\settings.local.json'
  $s = if (Test-Path $f) { Get-Content $f -Raw | ConvertFrom-Json -AsHashtable } else { @{} }
  $s['env'] = @{ PATH = "C:\temp\backlog-2;$env:PATH" }
  $s | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 $f
  git add -A
  git commit -q -m "Smoke project"
  b2 task list --plain
  claude plugin list
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  P=/c/temp/v03-d2
  backlog --version
  [ -f /c/temp/backlog-2/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@2 --prefix 'C:\temp\backlog-2'
  b2() { node C:/temp/backlog-2/node_modules/backlog.md/cli.js "$@"; }
  rm -rf "$P"; mkdir -p "$P"; cd "$P"
  git init -q
  git commit -q --allow-empty -m init
  b2 --version
  b2 init DesktopV2 --defaults --task-prefix back
  b2 task create "Desktop v0.3 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b2 task edit BACK-1 -s "In Progress"
  b2 task edit BACK-1 --append-notes $'Hand-written line A\nHand-written line B'
  claude plugin enable backlog-report@backlog-report --scope local
  node -e "const fs=require('fs'),f='.claude/settings.local.json';fs.mkdirSync('.claude',{recursive:true});const s=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{};s.env={PATH:'C:\\\\temp\\\\backlog-2;'+process.env.PATH};fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')"
  git add -A
  git commit -q -m "Smoke project"
  b2 task list --plain
  claude plugin list
  ```

  Expect: the global backlog `1.57.4`; `b2 --version` `2.0.0` (a new prefix install may bring a later 2.x); no error from the settings lines; BACK-1 In Progress; exactly one `backlog-report@backlog-report` entry with `Version: 0.3.0`, `Read from: C:\Users\Shady\source\repos\Shade666\Backlog-Report`, enabled. **If there are two entries, stop the test.**

- [ ] **G1. The session uses 2.x.** Open the desktop app, go to the Code tab and start a new session in `C:\temp\v03-d2`. Type:

  ```text
  Run the shell command backlog --version and reply with its output only.
  ```

  Expect: the same version `b2 --version` gave in G0b. If it says `1.57.4`, close the session: the project's settings did not take. Look at `.claude\settings.local.json` and run G0b again. In this session your user-scoped `backlog` MCP server fails to start ("The Backlog.md MCP server is no longer supported"): that is 2.x, not a failure.

- [ ] **G2. First look: DoD checklist, elapsed time from the workflow history.** In the desktop session:

  ```text
  /report
  ```

  Expect: app-UI layout; "BACK-1 Desktop v0.3 one", In Progress, a progress bar at **0 / 2**; **Definition of Done 0 / 2**; "Now: no report yet"; and an **"In progress for …"** line already there, counted from G0b's move to In Progress.

- [ ] **G3. Metacharacters, AC and DoD in one report, through the 2.x shim.** In the desktop session:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Metacharacters", checkAc [1], checkDod [1], note 'metachars & | < > ^ % "quoted"'. Do nothing else.
  ```

  Expect: the tool result `Reported on BACK-1. 1 / 2 AC. 1 / 2 DoD. Logged: - [YYYY-MM-DD HH:MM] working · Metacharacters — metachars & | < > ^ % "quoted"`; the bar at **1 / 2**; **Definition of Done 1 / 2**. CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-d2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task BACK-1 --plain
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v03-d2
  b2() { node C:/temp/backlog-2/node_modules/backlog.md/cli.js "$@"; }
  b2 task BACK-1 --plain
  ```

  Expect: the note stored exactly as sent.

- [ ] **G4. A question raises Needs you, in the full pane and the widget, and answering clears it.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-d2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task ask BACK-1 "Should the export include archived rows?"
  ```

  Expect, within 2 seconds: a framed **"Needs you · Question"** box with the question, and **one** toast `BACK-1 needs you: a question — Should the export include archived rows?`. Place the Task Report pane as the small widget. Expect there: the "Needs you · Question" box, the header with the bar, and "Now: Metacharacters", with no DoD list, log or elapsed line. Put the pane back in its full place, then:

  ```powershell
  Set-Location C:\temp\v03-d2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task answer BACK-1 1 "No archived rows."
  ```

  Expect: within 2 seconds the box goes, with no second toast.

- [ ] **G5. A refused move to Done gives no card and no collapse.** CLI terminal (AC #2 is open):

  ```powershell
  Set-Location C:\temp\v03-d2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task edit BACK-1 -s Done
  ```

  Expect: `Unchecked acceptance criteria: 2. Check them with --check-ac 2 or use --force to finish anyway.` and `No changes were applied.`. After 10 seconds the pane still shows BACK-1 In Progress, with no Done card and no toast.

- [ ] **G6. Done with a DoD item open, and the log collapse.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v03-d2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task edit BACK-1 --check-ac 2 --final-summary "Desktop 2.x smoke done." -s Done
  ```

  Expect, within about 5 seconds: a green-bordered **Done** box with **1 DoD item left open** in the warning colour, "Desktop 2.x smoke done." and `Report log, collapsed by backlog-report: 1 report at …`, plus a toast `backlog-report collapsed 1 report log entry of BACK-1 into its final summary.` Then:

  ```powershell
  Set-Location C:\temp\v03-d2
  function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
  b2 task BACK-1 --plain
  ```

  Expect: Implementation Notes hold only the two hand-written lines.

- [ ] **G7. Beside backlog-pane.** Optional. In the desktop session, one at a time:

  ```text
  /backlog
  ```

  ```text
  /report
  ```

  Expect: the Task Report pane keeps working and still shows the Done card, whatever backlog-pane shows with 2.x.

- [ ] **G8. Put the installed copy back.** Quit the desktop app completely. CLI terminal:

  1. Take the folder entry out of your user settings (a backup is made first), then point the marketplace back at GitHub:

     ```powershell
     $f = "$HOME\.claude\settings.json"
     Copy-Item $f "$f.before-g8"
     node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" $f
     claude plugin marketplace add primeBeri/Backlog-Report
     ```

     *Git Bash:*

     ```bash
     f="$HOME/.claude/settings.json"
     cp "$f" "$f.before-g8"
     node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" "$f"
     claude plugin marketplace add primeBeri/Backlog-Report
     ```

     The settings step is needed because `claude plugin marketplace add primeBeri/Backlog-Report` alone is refused while the folder entry is there. Don't use `claude plugin marketplace remove backlog-report`: it uninstalls the plugin and deletes its saved options and data.

  2. Check:

     ```powershell
     claude plugin marketplace list
     claude plugin list
     ```

     Expect: the `backlog-report` marketplace shows `Source: GitHub (primeBeri/Backlog-Report)`, and one `backlog-report@backlog-report` entry shows `Version: 0.2.0` with no `Read from:` line. Restart any other open Claude sessions, so none keeps the 0.3.0 build loaded.

---

## Known behaviour (not failures)

- **Elapsed time:** on 1.57.4 it counts from the first report of the current spell of work (decision-4); on 2.x from the newest move to In Progress in the task's workflow history, so it shows before any report.
- **Done with open AC:** 1.57.4 accepts it; 2.x refuses it unless `--force`, which backlog-report never sends. **Done with open DoD items:** neither version refuses it; the "N DoD items left open" line on the Done card is the only reminder.
- **Pin and last active task:** with nothing In Progress, the newer of two wins: the task you last named with `/report` or report_progress, and the task last shown In Progress. An In Progress task always comes first, and the `/report` reply says so.
- **Other tasks already In Progress:** when the shown task is finished, the pane moves straight to one of them, so no Done card appears. The log still collapses.
- **A report after the move to Done** stays in the notes as a single dated line; the collapse already ran.
- **2.x in a scratch project with no git remote** prints `Warning: remoteOperations is enabled but no git remotes are configured…` on stderr.
- **The accidental workspace root** (section E) makes every 2.x command print `Cannot read project src. No Backlog project configuration at …` on stderr. backlog-report shows no message for it.
- **Your user-scoped `backlog` MCP server** fails to start in a session that gets 2.x (desktop section G; the terminal sections pass `--strict-mcp-config` so it does not start). backlog.md 2.0 removed that server.
- **The upgrade notice** appears once per notice per session. In a project already upgraded, there is none.
- **Windows:** the collapse edit goes through `node` and backlog.md's own `cli.js` when the npm `.cmd` shim refuses its line breaks (decision-8). In a session started with `--debug-file`, the log shows `backlog failed to start: EINVAL …`, then `where.exe` and `node with 8 args`. That is expected.

## If a check fails

1. Note the step (for example "B6") and what you saw, with a screenshot of the pane where it helps.
2. See what the task file holds. For a 1.57.4 section (A, F):

   ```powershell
   Set-Location C:\temp\v03-t1
   backlog task BACK-1 --plain
   ```

   For a 2.x section (B, D, E, G; change the folder to the section's):

   ```powershell
   Set-Location C:\temp\v03-t2
   function b2 { node C:\temp\backlog-2\node_modules\backlog.md\cli.js @args }
   b2 task BACK-1 --plain
   ```

3. Run the same steps once more in a terminal session with a debug log, then search it for the mod's lines (for a 2.x folder add `--strict-mcp-config`):

   ```powershell
   Set-Location C:\temp\v03-t2
   claude --debug-file C:\temp\report-debug.log --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report --strict-mcp-config
   ```

   ```powershell
   Select-String -Path C:\temp\report-debug.log -Pattern 'backlog-report'
   ```

4. Record it on TASK-27 and leave the PR in draft. This runs in the repo with the global 1.57.4; never use `b2` there. Edit the text first:

   ```powershell
   Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
   backlog --version
   backlog task edit TASK-27 --append-notes "Smoke B6 failed: what happened"
   ```

## After the pass: release

Do these in order, in the repo, with the global backlog 1.57.4 (never 2.x in this repository). Steps 2 to 7 are yours alone: Claude is told never to merge, tag or publish.

1. Record the pass on TASK-27 (one `--check-ac` per AC):

   ```powershell
   Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
   backlog --version
   git checkout feat/v0.3
   git pull
   backlog task edit TASK-27 --append-notes "Manual smoke test passed on backlog.md 1.57.4 and 2.0.0, terminal and desktop, $(Get-Date -Format 'yyyy-MM-dd')" --check-ac 2 --check-ac 3 --check-ac 4 --check-ac 5 --check-ac 7
   backlog task list --plain
   ```

   Expect: `TASK-27 … (ac: 7/8)`.

2. **Before the merge**, read the proposed decisions and the v0.3 amendments:

   ```powershell
   backlog decision view decision-10 --plain
   backlog decision view decision-11 --plain
   backlog decision view decision-12 --plain
   3, 4, 6, 7, 8 | ForEach-Object { backlog decision view "decision-$_" --plain }
   ```

   The amendments are the paragraphs marked "Amended … (proposed with v0.3)" or "Amended for v0.3" in decisions 3, 4, 6 and 7. In decision-8, the layout was re-checked on 2.0.0. Accept the ones you agree with (drop any you don't, and tell Claude what to change instead). Accepting decision-10 makes decision-2 superseded:

   ```powershell
   backlog decision edit decision-10 -s accepted
   backlog decision edit decision-2 -s superseded
   backlog decision edit decision-11 -s accepted
   backlog decision edit decision-12 -s accepted
   backlog task edit TASK-27 --append-notes "Accepted decision-10, decision-11, decision-12 and the v0.3 amendments to decisions 3, 4, 6, 7 and 8; decision-2 superseded."
   backlog decision list --plain
   git add backlog/decisions backlog/tasks
   git commit -m "TASK-27: accept decisions 10-12 and the v0.3 amendments"
   git push
   ```

   *Git Bash:*

   ```bash
   cd /c/Users/Shady/source/repos/Shade666/Backlog-Report
   for n in 10 11 12; do backlog decision view "decision-$n" --plain; done
   for n in 3 4 6 7 8; do backlog decision view "decision-$n" --plain; done
   backlog decision edit decision-10 -s accepted
   backlog decision edit decision-2 -s superseded
   backlog decision edit decision-11 -s accepted
   backlog decision edit decision-12 -s accepted
   backlog task edit TASK-27 --append-notes "Accepted decision-10, decision-11, decision-12 and the v0.3 amendments to decisions 3, 4, 6, 7 and 8; decision-2 superseded."
   backlog decision list --plain
   git add backlog/decisions backlog/tasks
   git commit -m "TASK-27: accept decisions 10-12 and the v0.3 amendments"
   git push
   ```

3. Mark the PR ready and merge it (a merge commit, as for earlier releases):

   ```powershell
   gh pr ready 9
   gh pr merge 9 --merge
   ```

4. Tag v0.3.0 on main and push the tag:

   ```powershell
   git checkout main
   git pull
   git log -1 --oneline
   git tag -a v0.3.0 -m "v0.3.0"
   git push origin v0.3.0
   ```

5. Create the GitHub release with written notes (edit the lines first if you like):

   ```powershell
   $notes = @(
     '## backlog-report v0.3.0'
     ''
     'Supports **backlog.md 1.57.4 and 2.0.x** (tested with 2.0.0). Requires Claude Code 2.1.353 or later.'
     ''
     'Before your first backlog.md 2.x command in a 1.x project, commit it: 2.x upgrades the project''s files in place, and backlog-report shows the upgrade notice once as a toast.'
     ''
     '### New'
     '- backlog.md 2.0 support beside 1.57.4: the CLI version is read once and decides the JSON schema expected (1 or 2).'
     '- backlog.md 2.x workspaces: the header names the project, `/report project/ID` shows a task in another project, and report_progress takes `project` ("." for the root). At a workspace root whose project list names a folder with no Backlog.md config, reports go to the root project.'
     '- The Definition of Done checklist in the pane; report_progress takes `checkDod`; the Done card says how many DoD items were left open (neither CLI refuses Done with them open).'
     '- An unanswered task question (`backlog task ask`, 2.x) raises Needs you, and answering it clears it.'
     '- On 2.x, elapsed time counts from the move to In Progress, from the task''s workflow history.'
     '- An archived finished task (2.x) shows a read-only Done card.'
     ''
     '### Changed'
     '- With no task In Progress, the newer of your last pin and the last active task is shown. `/report <id>` says why a task it names is not shown, and says when no such task exists.'
     ''
     '### Fixed'
     '- A watch failure, a slow CLI and an unanswered read now show a message with Retry instead of a stale pane; report_progress always returns its result once the edit has landed.'
     '- The mod''s edits go through one queue and retry backlog.md 2.0''s file lock; the log collapse re-reads the task and writes nothing if the notes changed.'
     ''
     '### Known'
     '- The Backlog.md MCP server is gone in 2.0; backlog-report uses the CLI only.'
     '- backlog.md 1.57.4 does not lock task files: do not have several agents report on one task at once.'
     '- `claude plugin validate` gives two warnings: CLAUDE.md at the plugin root is not loaded as context, and the plugin has no icon.'
   ) -join "`n"
   gh release create v0.3.0 --title "v0.3.0" --notes $notes
   ```

6. Update the installed copy, then restart open sessions. `claude plugin list` should show 0.3.0:

   ```powershell
   claude plugin update backlog-report@backlog-report
   claude plugin list
   ```

7. Close TASK-27 on main (edit the summary first), commit and push, then check m-2:

   ```powershell
   Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
   git checkout main
   git pull
   backlog task edit TASK-27 --check-ac 8
   backlog task edit TASK-27 --final-summary "v0.3.0 released for backlog.md 1.57.4 and 2.0.x: smoke test passed in the terminal and the desktop app on both; decisions 10-12 and the v0.3 amendments accepted; tagged and published."
   backlog task edit TASK-27 -s Done
   backlog task list -m m-2 --plain
   git add backlog/tasks
   git commit -m "TASK-27: close after the v0.3.0 release"
   git push
   ```

   Expect: every m-2 task Done except TASK-38, which waits by design (it moves this repository's Backlog.md data to 2.0).

## Cleanup

- [ ] Check there is only one backlog-report install, at user scope, reading from GitHub:

  ```powershell
  claude plugin marketplace list
  claude plugin list
  ```

  Expect: one `backlog-report@backlog-report` entry, `Scope: user`, enabled, with no `Read from:` line. If it still shows `Read from: C:\Users\Shady\source\repos\Shade666\Backlog-Report`, run:

  ```powershell
  $f = "$HOME\.claude\settings.json"
  Copy-Item $f "$f.before-cleanup"
  node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" $f
  claude plugin marketplace add primeBeri/Backlog-Report
  claude plugin update backlog-report@backlog-report
  claude plugin list
  ```

- [ ] The global backlog is still 1.57.4, and this repository is untouched by 2.x (no `AGENTS.md`, and CLAUDE.md's Backlog.md block still says `1.57.4`):

  ```powershell
  backlog --version
  Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
  git status --short
  Test-Path AGENTS.md
  Select-String -Path CLAUDE.md -Pattern 'backlog.md-instructions-version'
  ```

  Expect: `1.57.4`, no output from `git status --short`, `False`, and `instructions-version: 1.57.4`.

- [ ] Optional: remove the scratch projects, including the `lc-*` ones Claude used for the headless checks. The 2.x prefix install in `C:\temp\backlog-2` can stay for TASK-38.

  ```powershell
  Set-Location C:\temp
  Get-ChildItem C:\temp -Directory | Where-Object Name -match '^(v03-|lc-|bl-canon-|bl2-)' | ForEach-Object { Remove-Item -Recurse -Force $_.FullName }
  Get-ChildItem C:\temp -Directory
  ```
