# Manual checks: backlog-report v0.4 (milestone m-3)

The manual smoke test for TASK-43 covers three setups: the terminal on backlog.md **1.57.4** (prefix-installed) and on the global **2.0.3**, and the desktop app on **2.0.3**. It ends with the README screenshot for TASK-44 and the release steps. Tick each box as it passes. If one fails, follow "If a check fails" near the end before going on.

- **Build under test:** branch `feat/v0.4` (draft PR #12), version 0.4.0, the commit "TASK-43: prepare the v0.4.0 release" or later.
- **Written:** 2026-12-20. Replaces the v0.3 Manual-Checks.md.
- **Already run by Claude** (TASK-43 AC #1 and #4): 439 tests pass on both fake CLIs (1.57.4 and 2.0.0), the v0.1 release tests included. `npm run build` exits 0 with the type check, on Claude Code 2.1.353. Headless `claude -p` checks passed on the prefix-installed 1.57.4 and on the global 2.0.3. In those checks `/report` drew the task, and report_progress logged and checked AC. A by-hand notes edit reached the pane in 0.9 s, and two edits within the same second both reached it. The collapse on Done left a log-format line inside a code fence alone.

| TASK-43 AC | Checked in |
| --- | --- |
| #1 automated tests on both fixture sets | done by Claude (above) |
| #2 smoke test in the terminal on 1.57.4 and 2.0, and in the desktop app on 2.0 | sections A, B and C |
| #3 the TASK-25 follow-up is done or moved out of m-3 | done by Claude: TASK-50 is Done |
| #4 build and tests on the current Claude Code release | done by Claude (above) |
| #5 tagged v0.4.0 | the second goal, after "After the pass: release" |

What v0.4 changes, and where it is checked:

| Task | Change | Checked in |
| --- | --- | --- |
| TASK-39 | The log follows file order. ` — ` inside a step is written as ` - `. Log-format lines inside a code fence are not reports and survive the collapse | A1, A3, A10, A11, B1, B3, B10, B12, C6 |
| TASK-40 | A notes-only edit made by hand, and a second edit in the same second, reach the pane | A8, A9, B8, B9, C5 |
| TASK-41 | `cli.js` found for non-npm Windows shims | automated only (the npm shim is checked by every collapse) |
| TASK-42 | Compact layout: one-line error with no Retry | C8 |
| TASK-50 | "Also needs you" lines for other reported tasks | A4, A5, B4, B5 |

## Rules for the whole test

- **The global `backlog` is 2.0.3.** Never run it in a 1.x project: its first command upgrades that project's files in place. Section A's 1.x project is made and used only with the prefix-installed 1.57.4. You call it as `b1`, a shell function that each block in section A defines after changing into the folder. **Inside `C:\temp\v04-t1`, never type a plain `backlog`.**
- **Claude sessions on 1.57.4** get it from the scratch project's own `.claude\settings.local.json` (`env.PATH` with `C:\temp\backlog-1` first), which section A's setup writes. Only terminal Claude honours that setting. **Never open `C:\temp\v04-t1` in the desktop app or in an editor's Claude panel:** they would run the global 2.0.3 and upgrade it.
- **Two copies of backlog-report never run at once.** The terminal sections turn the installed copy (0.3.0) off in their scratch project at local scope, load the branch with `--plugin-dir`, and turn it back on at the end. The desktop sections point the `backlog-report` marketplace at the repo folder for a while and point it back at the end.
- **Code blocks:** PowerShell 7 is the default. Where Git Bash needs a different line, a second block marked *Git Bash* follows. In Git Bash, set `MSYS_NO_PATHCONV=1` first; each Git Bash setup block does. Prompts for Claude are `text` blocks: paste them as they are. Every scratch project is new, so its task IDs are always `BACK-1` and `BACK-2` (`TASK-1` and `TASK-2` in section D). Each setup block prints the list, so you can see that.
- **Each section stands alone:** run them in any order, and to run one again, start from its first step.
- **Timing:** "within 2 seconds" means without typing anything in Claude. The pane checks the shown task's file for changes for 5 minutes after your last prompt or the last change it saw. So run the by-hand edits (A8, B8, C5) within 5 minutes of your last prompt.

---

## A. Terminal, backlog.md 1.57.4

Scratch project `C:\temp\v04-t1`. Use two terminals: the **CLI terminal** (PowerShell or Git Bash) and the **Claude terminal**.

- [ ] **A0. Set up.** CLI terminal. The block installs 1.57.4 into its own prefix once and reuses it. It then deletes an earlier `C:\temp\v04-t1` and makes a new 1.57.4 project, committed, with the project's `env.PATH` setting:

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v04-t1'
  git -C $R checkout feat/v0.4
  git -C $R pull
  claude --version
  backlog --version
  if (-not (Test-Path C:\temp\backlog-1\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@1.57.4 --prefix C:\temp\backlog-1 }
  function b1 { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
  b1 --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  b1 init SmokeV1 --defaults --task-prefix back
  b1 task create "Smoke v0.4 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b1 task create "Smoke v0.4 two" --ac "Only"
  b1 task edit BACK-1 -s "In Progress"
  $f3 = '```'
  b1 task edit BACK-1 --append-notes "Hand-written line A`n$($f3)text`n- [2026-01-05 09:00] working · Fenced example — inside a code fence`n$f3`nHand-written line B"
  claude plugin disable backlog-report@backlog-report --scope local
  New-Item -ItemType Directory -Force .claude | Out-Null
  $f = '.claude\settings.local.json'
  $s = if (Test-Path $f) { Get-Content $f -Raw | ConvertFrom-Json -AsHashtable } else { @{} }
  $s['env'] = @{ PATH = "C:\temp\backlog-1;$env:PATH" }
  $s | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 $f
  (Get-Content $f -Raw | ConvertFrom-Json).env.PATH.Split(';')[0]
  git add -A
  git commit -q -m "Smoke project"
  b1 task list --plain
  claude plugin list
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  P=/c/temp/v04-t1
  git -C "$R" checkout feat/v0.4
  git -C "$R" pull
  claude --version
  backlog --version
  [ -f /c/temp/backlog-1/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@1.57.4 --prefix 'C:\temp\backlog-1'
  b1() { node C:/temp/backlog-1/node_modules/backlog.md/cli.js "$@"; }
  b1 --version
  rm -rf "$P"; mkdir -p "$P"; cd "$P"
  git init -q
  git commit -q --allow-empty -m init
  b1 init SmokeV1 --defaults --task-prefix back
  b1 task create "Smoke v0.4 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b1 task create "Smoke v0.4 two" --ac "Only"
  b1 task edit BACK-1 -s "In Progress"
  f3='```'
  b1 task edit BACK-1 --append-notes "$(printf 'Hand-written line A\n%stext\n- [2026-01-05 09:00] working · Fenced example — inside a code fence\n%s\nHand-written line B' "$f3" "$f3")"
  claude plugin disable backlog-report@backlog-report --scope local
  node -e "const fs=require('fs'),f='.claude/settings.local.json';fs.mkdirSync('.claude',{recursive:true});const s=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{};s.env={PATH:'C:\\\\temp\\\\backlog-1;'+process.env.PATH};fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')"
  node -e "console.log(JSON.parse(require('fs').readFileSync('.claude/settings.local.json','utf8')).env.PATH.split(';')[0])"
  git add -A
  git commit -q -m "Smoke project"
  b1 task list --plain
  claude plugin list
  ```

  Expect:
  - branch `feat/v0.4`; Claude Code `2.1.353` or later; the global backlog `2.0.3`; `b1 --version` `1.57.4`;
  - the PATH line prints `C:\temp\backlog-1`;
  - BACK-1 "Smoke v0.4 one" In Progress and BACK-2 "Smoke v0.4 two" To Do;
  - exactly one `backlog-report@backlog-report` entry in `claude plugin list`. **If there are two, stop the test** and record it.

  In Git Bash the PATH line may print `C:\temp\backlog-1` followed by Git Bash's own form of the next folder; what matters is that it starts with `C:\temp\backlog-1`.

- [ ] **A0b. Start Claude.** Claude terminal:

  ```powershell
  Set-Location C:\temp\v04-t1
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

  In Claude:

  ```text
  Run the shell command backlog --version and reply with its output only.
  ```

  Expect: `1.57.4`. If it says `2.0.3`, quit Claude at once (`/exit`): the project's setting did not take, and the project may have been upgraded. Delete the folder and run A0 again.

- [ ] **A1. First look: DoD checklist, and a fenced log line is not a report.** In Claude:

  ```text
  /report
  ```

  Expect:
  - the Task Report pane with "BACK-1 Smoke v0.4 one", "In Progress", and a bar at **0 / 2**;
  - under it **Definition of Done 0 / 2**, with `[ ] Tests pass` and `[ ] Docs updated`;
  - "Now: no report yet", and a Log that reads "No log entries yet.". The dated line inside the code fence is not a report (TASK-39);
  - no "In progress for" line (1.57.4 counts from the first report);
  - the status line under the prompt reads `BACK-1 · 0/2 AC`.

- [ ] **A2. Metacharacters, AC and DoD in one report.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Metacharacters", checkAc [1], checkDod [1], note 'metachars & | < > ^ % "quoted"'. Do nothing else.
  ```

  Expect:
  - Claude's tool result reads `Reported on BACK-1. 1 / 2 AC. 1 / 2 DoD. Logged: - [YYYY-MM-DD HH:MM] working · Metacharacters — metachars & | < > ^ % "quoted"`;
  - the bar at **1 / 2**, and **Definition of Done 1 / 2** with `[x] Tests pass`;
  - "Now: Metacharacters", "In progress for under a minute", and one log entry;
  - status line `BACK-1 · 1/2 AC · Metacharacters`.

  CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t1
  function b1 { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
  b1 task BACK-1 --plain
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t1
  b1() { node C:/temp/backlog-1/node_modules/backlog.md/cli.js "$@"; }
  b1 task BACK-1 --plain
  ```

  Expect: AC #1 and DoD #1 checked, and the dated line in Implementation Notes with `& | < > ^ % "quoted"` exactly as sent, with nothing doubled or dropped.

- [ ] **A3. A dash inside a step (TASK-39).** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Draft — then review", note "split check". Do nothing else.
  ```

  Expect:
  - the tool result ends `working · Draft - then review — split check`: the dash inside the step became a hyphen, so the note still starts at the one ` — `;
  - "Now: Draft - then review", and the newest log entry ends `working · Draft - then review — split check`.

- [ ] **A4. Another task that needs you (TASK-50).** CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t1
  function b1 { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
  b1 task edit BACK-2 -s "In Progress"
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t1
  b1() { node C:/temp/backlog-1/node_modules/backlog.md/cli.js "$@"; }
  b1 task edit BACK-2 -s "In Progress"
  ```

  Expect: the pane stays on BACK-1, the task last reported on. Then in Claude:

  ```text
  Call report_progress with taskId BACK-2, state blocked, step "Waiting on data", note "need a sample file". Then call report_progress with taskId BACK-1, state working, step "Back on one". Do nothing else.
  ```

  Expect:
  - after the first call, the pane shows BACK-2 with a "Needs you · Blocked" banner, and **one** toast `BACK-2 needs you: blocked — need a sample file`;
  - after the second call, the pane shows BACK-1 with no banner. Near the top it shows the line `Also needs you · BACK-2 Smoke v0.4 two: blocked — need a sample file`;
  - no second toast;
  - status line `BACK-1 · 1/2 AC · Back on one`.

- [ ] **A5. The line clears.** In Claude:

  ```text
  Call report_progress with taskId BACK-2, state working, step "Sample received". Then call report_progress with taskId BACK-1, state working, step "Resuming". Do nothing else.
  ```

  Expect: the pane shows BACK-1, with no "Also needs you" line and no banner; status line `BACK-1 · 1/2 AC · Resuming`. Then in the CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t1
  function b1 { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
  b1 task edit BACK-2 -s "To Do"
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t1
  b1() { node C:/temp/backlog-1/node_modules/backlog.md/cli.js "$@"; }
  b1 task edit BACK-2 -s "To Do"
  ```

  Expect: the pane stays on BACK-1.

- [ ] **A6. An edit made with the CLI.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t1
  function b1 { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  b1 task edit BACK-1 --append-notes "- [$n] working · CLI line"
  b1 task edit BACK-1 --append-notes "Just a note"
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t1
  b1() { node C:/temp/backlog-1/node_modules/backlog.md/cli.js "$@"; }
  n=$(date '+%Y-%m-%d %H:%M')
  b1 task edit BACK-1 --append-notes "- [$n] working · CLI line"
  b1 task edit BACK-1 --append-notes "Just a note"
  ```

  Expect: "Now: CLI line" within 2 seconds. "Just a note" never appears in the log.

- [ ] **A7. Needs you on the shown task.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state blocked, step "Waiting", note "need a test value". Then call report_progress with taskId BACK-1, state working, step "Unblocked". Do nothing else.
  ```

  Expect: a "Needs you · Blocked" banner with "need a test value" and **one** toast `BACK-1 needs you: blocked — need a test value`. After the second call, the banner goes, with no second toast; status line `BACK-1 · 1/2 AC · Unblocked`.

- [ ] **A8. A notes-only edit made by hand (TASK-40).** CLI terminal, within 5 minutes of your last prompt. This edits the task file directly, as a person would in an editor (scratch project only):

  ```powershell
  Set-Location C:\temp\v04-t1
  $f = (Get-ChildItem backlog\tasks -Filter 'back-1 *.md').FullName
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  $t = [IO.File]::ReadAllText($f)
  [IO.File]::WriteAllText($f, $t.Replace('<!-- SECTION:NOTES:END -->', "- [$n] working · Hand edit`n<!-- SECTION:NOTES:END -->"))
  Get-Date -Format 'HH:mm:ss'
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t1
  f=(backlog/tasks/back-1\ *.md); f="${f[0]}"
  n=$(date '+%Y-%m-%d %H:%M')
  sed -i "s|<!-- SECTION:NOTES:END -->|- [$n] working · Hand edit\n&|" "$f"
  date '+%H:%M:%S'
  ```

  Expect: "Now: Hand edit" within 2 seconds of the printed time, and "Hand edit" as the newest log entry.

- [ ] **A9. Two edits within the same second (TASK-40).** CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t1
  function b1 { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  Get-Date -Format 'HH:mm:ss.fff'; b1 task edit BACK-1 --append-notes "- [$n] working · Same second A" | Out-Null; b1 task edit BACK-1 --append-notes "- [$n] working · Same second B" | Out-Null; Get-Date -Format 'HH:mm:ss.fff'
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t1
  b1() { node C:/temp/backlog-1/node_modules/backlog.md/cli.js "$@"; }
  n=$(date '+%Y-%m-%d %H:%M')
  date '+%H:%M:%S.%N'; b1 task edit BACK-1 --append-notes "- [$n] working · Same second A" >/dev/null; b1 task edit BACK-1 --append-notes "- [$n] working · Same second B" >/dev/null; date '+%H:%M:%S.%N'
  ```

  Expect: the two printed times are less than about a second apart. Within 2 seconds the pane shows "Now: Same second B", and the two newest log entries are "Same second B" and then "Same second A". If the times were more than a second apart, run the block again: it is a check of two edits close together.

- [ ] **A10. The log follows file order (TASK-39).** CLI terminal. This appends a line dated 3 minutes ago, after newer lines:

  ```powershell
  Set-Location C:\temp\v04-t1
  function b1 { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
  $old = (Get-Date).AddMinutes(-3).ToString('yyyy-MM-dd HH:mm')
  b1 task edit BACK-1 --append-notes "- [$old] working · Older-dated line"
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t1
  b1() { node C:/temp/backlog-1/node_modules/backlog.md/cli.js "$@"; }
  old=$(date -d '-3 minutes' '+%Y-%m-%d %H:%M')
  b1 task edit BACK-1 --append-notes "- [$old] working · Older-dated line"
  ```

  Expect, within 2 seconds: "Now: Older-dated line" and that entry at the top of the log. The last line in the file wins, though its time is earlier. No "No report since" hint appears.

- [ ] **A11. Done with a DoD item open; the collapse leaves the fence alone (TASK-39).** CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t1
  function b1 { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
  b1 task edit BACK-1 --check-ac 2 --final-summary "Smoke done." -s Done
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t1
  b1() { node C:/temp/backlog-1/node_modules/backlog.md/cli.js "$@"; }
  b1 task edit BACK-1 --check-ac 2 --final-summary "Smoke done." -s Done
  ```

  Expect, within about 5 seconds:
  - the header with the bar at **2 / 2**, then a green **Done** box holding:
    - **1 DoD item left open**, in the warning colour;
    - "Smoke done.", then `Report log, collapsed by backlog-report: 11 reports from … to ….` with its bullets, including "Needed you (blocked, …): need a test value";
  - no "Now:" line, log, DoD list or elapsed time;
  - a toast `backlog-report collapsed 11 report log entries of BACK-1 into its final summary.` (11 if each step above ran once);
  - an empty status line.

  Then check the file:

  ```powershell
  b1 task BACK-1 --plain
  ```

  *Git Bash:*

  ```bash
  b1 task BACK-1 --plain
  ```

  Expect: Implementation Notes hold "Hand-written line A", then the code fence with its line `- [2026-01-05 09:00] working · Fenced example — inside a code fence` unchanged, then "Hand-written line B" and "Just a note", with no other dated lines. Final Summary reads "Smoke done.", a blank line, then the digest. DoD #2 is still unchecked: backlog.md did not refuse the move.

- [ ] **A12. The card stays.** In Claude, twice:

  ```text
  /report
  ```

  Expect: the Done card for BACK-1 both times.

- [ ] **A13. Beside backlog-pane.** In Claude, with backlog-pane enabled, one at a time:

  ```text
  /backlog
  ```

  ```text
  /report
  ```

  Expect: both panes open; acting in one does not change the other; the Task Report pane still shows BACK-1's Done card.

- [ ] **A14. Put the installed copy back.** Quit Claude (`/exit`). CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t1
  claude plugin enable backlog-report@backlog-report --scope local
  claude plugin list
  git status --short
  ```

  Expect: one `backlog-report@backlog-report` entry, enabled. `git status --short` lists only the task file and `.claude\settings.local.json`. There is no change to `backlog\config.yml` and no new `AGENTS.md` content from 2.x: the project stayed on 1.57.4.

---

## B. Terminal, backlog.md 2.0.3

Scratch project `C:\temp\v04-t2`. Use two terminals: the **CLI terminal** and the **Claude terminal**. Here the plain `backlog` is the global 2.0.3.

- [ ] **B0. Set up.** CLI terminal. This deletes an earlier `C:\temp\v04-t2` and makes a new 2.0.3 project:

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v04-t2'
  git -C $R checkout feat/v0.4
  git -C $R pull
  claude --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  backlog --version
  backlog init SmokeV2 --defaults --task-prefix back
  backlog task create "Smoke v0.4 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  backlog task create "Smoke v0.4 two" --ac "Only"
  backlog task edit BACK-1 -s "In Progress"
  $f3 = '```'
  backlog task edit BACK-1 --append-notes "Hand-written line A`n$($f3)text`n- [2026-01-05 09:00] working · Fenced example — inside a code fence`n$f3`nHand-written line B"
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
  P=/c/temp/v04-t2
  git -C "$R" checkout feat/v0.4
  git -C "$R" pull
  claude --version
  rm -rf "$P"; mkdir -p "$P"; cd "$P"
  git init -q
  git commit -q --allow-empty -m init
  backlog --version
  backlog init SmokeV2 --defaults --task-prefix back
  backlog task create "Smoke v0.4 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  backlog task create "Smoke v0.4 two" --ac "Only"
  backlog task edit BACK-1 -s "In Progress"
  f3='```'
  backlog task edit BACK-1 --append-notes "$(printf 'Hand-written line A\n%stext\n- [2026-01-05 09:00] working · Fenced example — inside a code fence\n%s\nHand-written line B' "$f3" "$f3")"
  claude plugin disable backlog-report@backlog-report --scope local
  git add -A
  git commit -q -m "Smoke project"
  backlog task list --plain
  claude plugin list
  ```

  Expect:
  - branch `feat/v0.4`; backlog `2.0.3`; a `remoteOperations` warning (no git remote) is fine;
  - BACK-1 In Progress and BACK-2 To Do;
  - exactly one `backlog-report@backlog-report` entry. **If there are two, stop the test.**

- [ ] **B0b. Start Claude.** Claude terminal:

  ```powershell
  Set-Location C:\temp\v04-t2
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

- [ ] **B1. First look: DoD checklist, elapsed time from the workflow history, and a fenced line is not a report.** In Claude:

  ```text
  /report
  ```

  Expect:
  - "BACK-1 Smoke v0.4 one", "In Progress", a bar at **0 / 2**;
  - **Definition of Done 0 / 2** with `[ ] Tests pass` and `[ ] Docs updated`;
  - "Now: no report yet", and "No log entries yet." (the fenced line is not a report);
  - an **"In progress for …"** line already, counting from B0's move to In Progress;
  - status line `BACK-1 · 0/2 AC`.

- [ ] **B2. Metacharacters, AC and DoD in one report.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Metacharacters", checkAc [1], checkDod [1], note 'metachars & | < > ^ % "quoted"'. Do nothing else.
  ```

  Expect:
  - the tool result `Reported on BACK-1. 1 / 2 AC. 1 / 2 DoD. Logged: - [YYYY-MM-DD HH:MM] working · Metacharacters — metachars & | < > ^ % "quoted"`;
  - the bar at **1 / 2**, **Definition of Done 1 / 2**, "Now: Metacharacters";
  - status line `BACK-1 · 1/2 AC · Metacharacters`.

  CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t2
  backlog task BACK-1 --plain
  ```

  Expect: AC #1 and DoD #1 checked; the dated line with `& | < > ^ % "quoted"` exactly as sent.

- [ ] **B3. A dash inside a step (TASK-39).** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Draft — then review", note "split check". Do nothing else.
  ```

  Expect: the tool result ends `working · Draft - then review — split check`; "Now: Draft - then review".

- [ ] **B4. A question on another task (TASK-50).** CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t2
  backlog task edit BACK-2 -s "In Progress"
  ```

  In Claude:

  ```text
  Call report_progress with taskId BACK-2, state working, step "Starting two". Then call report_progress with taskId BACK-1, state working, step "Back on one". Do nothing else.
  ```

  Expect: the pane shows BACK-1, status line `BACK-1 · 1/2 AC · Back on one`. Then in the CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t2
  backlog task ask BACK-2 "Which export format?"
  ```

  Expect, within 2 seconds:
  - the pane still shows BACK-1, with no banner, and near the top the line `Also needs you · BACK-2 Smoke v0.4 two: a question — Which export format?`;
  - **one** toast `BACK-2 needs you: a question — Which export format?`;
  - the status line unchanged.

- [ ] **B5. Answering clears the line.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t2
  backlog task answer BACK-2 1 "CSV."
  backlog task edit BACK-2 -s "To Do"
  ```

  Expect: within 2 seconds the "Also needs you" line goes, with no new toast, and the pane stays on BACK-1.

- [ ] **B6. Needs you on the shown task.** In Claude:

  ```text
  Call report_progress with taskId BACK-1, state blocked, step "Waiting", note "need a test value". Then call report_progress with taskId BACK-1, state working, step "Unblocked". Do nothing else.
  ```

  Expect: a "Needs you · Blocked" banner with "need a test value" and **one** toast `BACK-1 needs you: blocked — need a test value`. After the second call, the banner goes, with no second toast; status line `BACK-1 · 1/2 AC · Unblocked`.

- [ ] **B7. An edit made with the CLI.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t2
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  backlog task edit BACK-1 --append-notes "- [$n] working · CLI line"
  backlog task edit BACK-1 --append-notes "Just a note"
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t2
  n=$(date '+%Y-%m-%d %H:%M')
  backlog task edit BACK-1 --append-notes "- [$n] working · CLI line"
  backlog task edit BACK-1 --append-notes "Just a note"
  ```

  Expect: "Now: CLI line" within 2 seconds; "Just a note" never appears in the log.

- [ ] **B8. A notes-only edit made by hand (TASK-40).** CLI terminal, within 5 minutes of your last prompt. On 2.x the watch does not see this edit at all; the file check does:

  ```powershell
  Set-Location C:\temp\v04-t2
  $f = (Get-ChildItem backlog\tasks -Filter 'back-1 *.md').FullName
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  $t = [IO.File]::ReadAllText($f)
  [IO.File]::WriteAllText($f, $t.Replace('<!-- SECTION:NOTES:END -->', "- [$n] working · Hand edit`n<!-- SECTION:NOTES:END -->"))
  Get-Date -Format 'HH:mm:ss'
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t2
  f=(backlog/tasks/back-1\ *.md); f="${f[0]}"
  n=$(date '+%Y-%m-%d %H:%M')
  sed -i "s|<!-- SECTION:NOTES:END -->|- [$n] working · Hand edit\n&|" "$f"
  date '+%H:%M:%S'
  ```

  Expect: "Now: Hand edit" within 2 seconds of the printed time.

- [ ] **B9. Two edits within the same second (TASK-40).** CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t2
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  Get-Date -Format 'HH:mm:ss.fff'; backlog task edit BACK-1 --append-notes "- [$n] working · Same second A" | Out-Null; backlog task edit BACK-1 --append-notes "- [$n] working · Same second B" | Out-Null; Get-Date -Format 'HH:mm:ss.fff'
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t2
  n=$(date '+%Y-%m-%d %H:%M')
  date '+%H:%M:%S.%N'; backlog task edit BACK-1 --append-notes "- [$n] working · Same second A" >/dev/null; backlog task edit BACK-1 --append-notes "- [$n] working · Same second B" >/dev/null; date '+%H:%M:%S.%N'
  ```

  Expect: the printed times less than about a second apart; within 2 seconds "Now: Same second B", with "Same second B" and then "Same second A" as the two newest log entries. If the times were more than a second apart, run the block again.

- [ ] **B10. The log follows file order (TASK-39).** CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t2
  $old = (Get-Date).AddMinutes(-3).ToString('yyyy-MM-dd HH:mm')
  backlog task edit BACK-1 --append-notes "- [$old] working · Older-dated line"
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t2
  old=$(date -d '-3 minutes' '+%Y-%m-%d %H:%M')
  backlog task edit BACK-1 --append-notes "- [$old] working · Older-dated line"
  ```

  Expect, within 2 seconds: "Now: Older-dated line" at the top of the log, and no "No report since" hint.

- [ ] **B11. A refused move to Done gives no card and no collapse.** CLI terminal (AC #2 is open):

  ```powershell
  Set-Location C:\temp\v04-t2
  backlog task edit BACK-1 -s Done
  Start-Sleep -Seconds 10
  backlog task BACK-1 --plain
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-t2
  backlog task edit BACK-1 -s Done
  sleep 10
  backlog task BACK-1 --plain
  ```

  Expect:
  - the CLI refuses: `Unchecked acceptance criteria: 2. Check them with --check-ac 2 or use --force to finish anyway.` and `No changes were applied.`;
  - the pane still shows BACK-1 In Progress with "Now: Older-dated line": no Done card and no toast;
  - the task file still shows Status In Progress and all its dated lines.

- [ ] **B12. Done with a DoD item open; the collapse leaves the fence alone (TASK-39).** CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t2
  backlog task edit BACK-1 --check-ac 2 --final-summary "Smoke done." -s Done
  ```

  Expect: the CLI accepts it (2.x refuses open AC, not open DoD items). Within about 5 seconds:
  - a green **Done** box with **1 DoD item left open** in the warning colour, "Smoke done." and `Report log, collapsed by backlog-report: 10 reports from … to ….` with its bullets, including "Needed you (blocked, …): need a test value";
  - a toast `backlog-report collapsed 10 report log entries of BACK-1 into its final summary.` (10 if each step ran once);
  - an empty status line.

  Then:

  ```powershell
  Set-Location C:\temp\v04-t2
  backlog task BACK-1 --plain
  ```

  Expect: Implementation Notes hold "Hand-written line A", the code fence with its `Fenced example` line unchanged, "Hand-written line B" and "Just a note", with no other dated lines. Final Summary reads "Smoke done.", a blank line, then the digest. DoD #2 is unchecked.

- [ ] **B13. `/report` pins the CLI's own ID.** In Claude:

  ```text
  /report 2
  ```

  Expect: the reply ends `Task Report: BACK-2 Smoke v0.4 two (0 / 1 AC).` and the pane shows BACK-2 To Do. Then:

  ```text
  /report BACK-9
  ```

  Expect: the reply starts `No task BACK-9 was found.` and the pane stays on BACK-2.

- [ ] **B14. Beside backlog-pane.** In Claude, one at a time:

  ```text
  /backlog
  ```

  ```text
  /report
  ```

  Expect: both panes open; acting in backlog-pane does not change the Task Report pane, which still shows BACK-2.

- [ ] **B15. Put the installed copy back.** Quit Claude (`/exit`). CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-t2
  claude plugin enable backlog-report@backlog-report --scope local
  claude plugin list
  ```

  Expect: one `backlog-report@backlog-report` entry, enabled.

---

## C. Desktop app, backlog.md 2.0.3

Scratch projects `C:\temp\v04-d2` and `C:\temp\v04-empty`. You need a **CLI terminal** and the **desktop app**. The desktop app uses the global `backlog`, which is 2.0.3. This section loads the branch build into the desktop app by pointing your `backlog-report` marketplace at the repo folder, and C10 points it back.

- [ ] **C0. Load the branch build.**

  1. Close every Claude session in the `C:\temp\v04-*` folders (type `/exit` in each). Quit the desktop app completely, including from the system tray.
  2. CLI terminal. Put the repo on the branch under test:

     ```powershell
     $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
     git -C $R checkout feat/v0.4
     git -C $R pull
     git -C $R log -1 --oneline
     ```

  3. Point the marketplace at the repo folder:

     ```powershell
     claude plugin marketplace add C:\Users\Shady\source\repos\Shade666\Backlog-Report
     ```

     Expect: `Marketplace 'backlog-report' was already added from github:primeBeri/Backlog-Report and now points at dir:C:\Users\Shady\source\repos\Shade666\Backlog-Report.` If it already points there, it says `Marketplace 'backlog-report' already on disk — declared in user settings` instead; that is fine. Until C10 this applies to **every project on this machine**, and the plugin is read live from the repo folder, so leave the repo on `feat/v0.4`.

- [ ] **C0b. Set up the projects.** CLI terminal:

  ```powershell
  $P = 'C:\temp\v04-d2'
  backlog --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  backlog init DesktopV2 --defaults --task-prefix back
  backlog task create "Desktop v0.4 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  backlog task edit BACK-1 -s "In Progress"
  $f3 = '```'
  backlog task edit BACK-1 --append-notes "Hand-written line A`n$($f3)text`n- [2026-01-05 09:00] working · Fenced example — inside a code fence`n$f3`nHand-written line B"
  git add -A
  git commit -q -m "Smoke project"
  backlog task list --plain
  if (Test-Path C:\temp\v04-empty) { Remove-Item -Recurse -Force C:\temp\v04-empty }
  New-Item -ItemType Directory C:\temp\v04-empty | Out-Null
  claude plugin list
  ```

  *Git Bash:*

  ```bash
  P=/c/temp/v04-d2
  backlog --version
  rm -rf "$P"; mkdir -p "$P"; cd "$P"
  git init -q
  git commit -q --allow-empty -m init
  backlog init DesktopV2 --defaults --task-prefix back
  backlog task create "Desktop v0.4 one" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  backlog task edit BACK-1 -s "In Progress"
  f3='```'
  backlog task edit BACK-1 --append-notes "$(printf 'Hand-written line A\n%stext\n- [2026-01-05 09:00] working · Fenced example — inside a code fence\n%s\nHand-written line B' "$f3" "$f3")"
  git add -A
  git commit -q -m "Smoke project"
  backlog task list --plain
  rm -rf /c/temp/v04-empty; mkdir -p /c/temp/v04-empty
  claude plugin list
  ```

  Expect: backlog `2.0.3`; BACK-1 In Progress. There is exactly one `backlog-report@backlog-report` entry, with `Version: 0.4.0`, `Read from: C:\Users\Shady\source\repos\Shade666\Backlog-Report` and `Status: ✔ enabled`. **If there are two entries, stop the test.**

- [ ] **C1. First look.** Open the desktop app, go to the Code tab and start a new session in `C:\temp\v04-d2`. Type:

  ```text
  /report
  ```

  Expect:
  - the Task Report pane, laid out as app UI in a proportional font;
  - "BACK-1 Desktop v0.4 one", "In Progress", and a real progress bar at **0 / 2**;
  - **Definition of Done 0 / 2** with `[ ] Tests pass` and `[ ] Docs updated`;
  - an "In progress for …" line (2.x workflow history);
  - "Now: no report yet" and "No log entries yet." (the fenced line is not a report).

- [ ] **C2. Metacharacters, AC and DoD in one report.** In the desktop session:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Metacharacters", checkAc [1], checkDod [1], note 'metachars & | < > ^ % "quoted"'. Do nothing else.
  ```

  Expect: the tool result `Reported on BACK-1. 1 / 2 AC. 1 / 2 DoD. Logged: - [YYYY-MM-DD HH:MM] working · Metacharacters — metachars & | < > ^ % "quoted"`; the bar at **1 / 2**; **Definition of Done 1 / 2**. CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-d2
  backlog task BACK-1 --plain
  ```

  Expect: the note stored exactly as sent.

- [ ] **C3. Needs you.** In the desktop session:

  ```text
  Call report_progress with taskId BACK-1, state blocked, step "Waiting", note "need a test value". Do nothing else.
  ```

  Expect: a framed "Needs you · Blocked" box with "need a test value", and **one** toast `BACK-1 needs you: blocked — need a test value`. Keep it for C4.

- [ ] **C4. Widget (compact layout).** Place the Task Report pane as the small widget, using the desktop app's own control for where a pane sits.
  Expect in the widget: the "Needs you · Blocked" box, the header with the bar, and "Now: Waiting". There is no DoD list, no log and no "In progress for" line. Then:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Resuming". Do nothing else.
  ```

  Expect: the box goes, "Now: Resuming", and no second toast. Put the pane back in its full place.

- [ ] **C5. A notes-only edit made by hand reaches the desktop pane (TASK-40).** CLI terminal, within 5 minutes of your last prompt:

  ```powershell
  Set-Location C:\temp\v04-d2
  $f = (Get-ChildItem backlog\tasks -Filter 'back-1 *.md').FullName
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  $t = [IO.File]::ReadAllText($f)
  [IO.File]::WriteAllText($f, $t.Replace('<!-- SECTION:NOTES:END -->', "- [$n] working · Hand edit`n<!-- SECTION:NOTES:END -->"))
  Get-Date -Format 'HH:mm:ss'
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v04-d2
  f=(backlog/tasks/back-1\ *.md); f="${f[0]}"
  n=$(date '+%Y-%m-%d %H:%M')
  sed -i "s|<!-- SECTION:NOTES:END -->|- [$n] working · Hand edit\n&|" "$f"
  date '+%H:%M:%S'
  ```

  Expect: within 2 seconds, without typing in the desktop app, "Now: Hand edit" and that entry at the top of the log.

- [ ] **C6. Done with a DoD item open; the collapse leaves the fence alone.** CLI terminal:

  ```powershell
  Set-Location C:\temp\v04-d2
  backlog task edit BACK-1 --check-ac 2 --final-summary "Desktop smoke done. This summary is long on purpose, so you can see the Done box wrap it over several lines." -s Done
  ```

  Expect, within about 5 seconds and without typing in the desktop app:
  - a **Done** box with a green border, holding **1 DoD item left open** in the warning colour, the summary wrapped over several lines, and `Report log, collapsed by backlog-report: 4 reports from … to ….` with its bullets;
  - a toast `backlog-report collapsed 4 report log entries of BACK-1 into its final summary.`

  Then:

  ```powershell
  backlog task BACK-1 --plain
  ```

  Expect: Implementation Notes hold "Hand-written line A", the code fence with its `Fenced example` line unchanged, and "Hand-written line B", with no other dated lines; DoD #2 unchecked.

- [ ] **C7. The card stays.** In the desktop session, twice:

  ```text
  /report
  ```

  Expect: the Done card both times.

- [ ] **C8. A compact error is one line with no Retry (TASK-42).** In the desktop app, start a new Code tab session in `C:\temp\v04-empty` (an empty folder with no Backlog.md project). Type:

  ```text
  /report
  ```

  Expect, in the full pane: **No Backlog.md project here** in the error colour, a line of explanation, and a **Retry** button. Then place the pane as the small widget. Expect in the widget: one line in the error colour, `No Backlog.md project here. Run /report to try again.`, with no Retry button. Put the pane back in its full place and close this session (`/exit`).

- [ ] **C9. Beside backlog-pane.** In the `C:\temp\v04-d2` desktop session, one at a time:

  ```text
  /backlog
  ```

  ```text
  /report
  ```

  Expect: both panes open, and acting in one does not change the other.

- [ ] **C10. Put the installed copy back.** If you go straight on to section D, skip this step: D ends with the same one. Otherwise quit the desktop app completely, including from the system tray. CLI terminal:

  1. Take the folder entry out of your user settings (a backup is made first), then point the marketplace back at GitHub:

     ```powershell
     $f = "$HOME\.claude\settings.json"
     Copy-Item $f "$f.before-c10"
     node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" $f
     claude plugin marketplace add primeBeri/Backlog-Report
     ```

     *Git Bash:*

     ```bash
     f="$HOME/.claude/settings.json"
     cp "$f" "$f.before-c10"
     node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" "$f"
     claude plugin marketplace add primeBeri/Backlog-Report
     ```

     The settings step is needed because `claude plugin marketplace add primeBeri/Backlog-Report` alone is refused while the folder entry is there. Don't use `claude plugin marketplace remove backlog-report`: it uninstalls the plugin and deletes its saved options and data.

  2. Check:

     ```powershell
     claude plugin marketplace list
     claude plugin list
     ```

     Expect: the `backlog-report` marketplace shows `Source: GitHub (primeBeri/Backlog-Report)`, and one `backlog-report@backlog-report` entry shows `Version: 0.3.0` with no `Read from:` line. Restart any other open Claude sessions, so none keeps the 0.4.0 build loaded.

---

## D. README screenshot for TASK-44 (desktop app, demo project)

A demo project with neutral names, drawn by the branch build in the desktop app. The screenshot is saved to `C:\temp\v04-shots\task-report-pane.png`, where the second goal looks for it. It must show AC progress, the current step and log entries, and nothing private: no other project or session names, no user name, avatar, e-mail address or home-folder path.

- [ ] **D0. Load the branch build.** Skip to D1 if section C's build is still loaded (`claude plugin list` shows `Read from: C:\Users\Shady\source\repos\Shade666\Backlog-Report`).

  1. Close every Claude session in the `C:\temp\v04-*` folders. Quit the desktop app completely, including from the system tray.
  2. CLI terminal:

     ```powershell
     $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
     git -C $R checkout feat/v0.4
     git -C $R pull
     claude plugin marketplace add C:\Users\Shady\source\repos\Shade666\Backlog-Report
     claude plugin list
     ```

     Expect: one `backlog-report@backlog-report` entry with `Version: 0.4.0` and `Read from: C:\Users\Shady\source\repos\Shade666\Backlog-Report`. **If there are two entries, stop.**

- [ ] **D1. Make the demo project.** CLI terminal:

  ```powershell
  $P = 'C:\temp\v04-demo'
  backlog --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  backlog init "Demo shop" --defaults
  backlog task create "Add search to the product list" --ac "A search box filters the list as you type" --ac "An empty result shows a friendly message" --ac "Tests cover the filter" --dod "Docs updated"
  backlog task create "Paginate the product list" --ac "Pages of 20 items"
  backlog task edit TASK-1 -s "In Progress"
  git add -A
  git commit -q -m "Demo project"
  backlog task list --plain
  New-Item -ItemType Directory -Force C:\temp\v04-shots | Out-Null
  ```

  *Git Bash:*

  ```bash
  P=/c/temp/v04-demo
  backlog --version
  rm -rf "$P"; mkdir -p "$P"; cd "$P"
  git init -q
  git commit -q --allow-empty -m init
  backlog init "Demo shop" --defaults
  backlog task create "Add search to the product list" --ac "A search box filters the list as you type" --ac "An empty result shows a friendly message" --ac "Tests cover the filter" --dod "Docs updated"
  backlog task create "Paginate the product list" --ac "Pages of 20 items"
  backlog task edit TASK-1 -s "In Progress"
  git add -A
  git commit -q -m "Demo project"
  backlog task list --plain
  mkdir -p /c/temp/v04-shots
  ```

  Expect: backlog `2.0.3`; TASK-1 "Add search to the product list" In Progress, TASK-2 To Do.

- [ ] **D2. Fill the pane.** In the desktop app, start a new Code tab session in `C:\temp\v04-demo`. Type:

  ```text
  /report
  ```

  Then:

  ```text
  Call report_progress four times, one after another, with taskId TASK-1 and state working: first step "Reading the product list component"; then step "Search box added", checkAc [1], note "filters as you type"; then step "Empty state message", checkAc [2]; then step "Running the filter tests". Do nothing else.
  ```

  Expect: "TASK-1 Add search to the product list", a bar at **2 / 3**, **Definition of Done 0 / 1**, "In progress for …", "Now: Running the filter tests", and four log entries, newest first.

- [ ] **D3. Frame it.** Make the desktop window a moderate size, about 1400 × 900, with the Task Report pane in its full place beside the chat. Hide or collapse the sidebar so no other session or project names show. Make sure nothing on screen shows your account name, avatar, e-mail address or a path under your home folder. The chat should hold only the two prompts above.

- [ ] **D4. Take and save the screenshot.** Press `Win + Shift + S`, choose **Window** mode (or Rectangle) and click the desktop app window. Click the notification that appears, then in Snipping Tool choose **Save as** and save to:

  ```text
  C:\temp\v04-shots\task-report-pane.png
  ```

  CLI terminal:

  ```powershell
  Get-Item C:\temp\v04-shots\task-report-pane.png | Select-Object FullName, Length, LastWriteTime
  Invoke-Item C:\temp\v04-shots\task-report-pane.png
  ```

  Expect: the file exists. In the image you can read the AC bar at 2 / 3, "Now: Running the filter tests" and the log entries. No private details are visible; if any are, crop them out or take it again.

- [ ] **D5. Put the installed copy back.** Close the desktop session (`/exit`) and quit the desktop app completely, including from the system tray. CLI terminal:

  1. Take the folder entry out of your user settings (a backup is made first), then point the marketplace back at GitHub:

     ```powershell
     $f = "$HOME\.claude\settings.json"
     Copy-Item $f "$f.before-d5"
     node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" $f
     claude plugin marketplace add primeBeri/Backlog-Report
     ```

     *Git Bash:*

     ```bash
     f="$HOME/.claude/settings.json"
     cp "$f" "$f.before-d5"
     node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" "$f"
     claude plugin marketplace add primeBeri/Backlog-Report
     ```

     The settings step is needed because `claude plugin marketplace add primeBeri/Backlog-Report` alone is refused while the folder entry is there. Don't use `claude plugin marketplace remove backlog-report`: it uninstalls the plugin and deletes its saved options and data.

  2. Check:

     ```powershell
     claude plugin marketplace list
     claude plugin list
     ```

     Expect: the `backlog-report` marketplace shows `Source: GitHub (primeBeri/Backlog-Report)`, and one `backlog-report@backlog-report` entry shows `Version: 0.3.0` with no `Read from:` line. Restart any other open Claude sessions, so none keeps the 0.4.0 build loaded.

---

## Known behaviour (not failures)

- **Elapsed time:** on 1.57.4 it counts from the first report of the current spell of work (decision-4); on 2.x it counts from the newest move to In Progress in the task's workflow history, so it shows before any report.
- **Done with open AC:** 1.57.4 accepts it; 2.x refuses it unless `--force`, which backlog-report never sends. **Done with open DoD items:** neither version refuses it; the "N DoD items left open" line on the Done card is the only reminder.
- **The log follows the file (v0.4):** the newest log entry is the last log line in the file, whatever its time. A line you paste in with an old date becomes the current step.
- **By-hand edits:** the file check runs for 5 minutes after your last prompt or the last change it saw. An edit made after a longer quiet spell shows at your next prompt, or at the next change the watch sees.
- **"Also needs you"** lists only tasks that report_progress named in this session and that are In Progress. A task blocked in an earlier session shows no line until Claude reports on it again. Each reason raises one toast.
- **Other tasks already In Progress:** when the shown task is finished, the pane moves straight to one of them, so no Done card appears. The log still collapses.
- **A report soon after the move to Done:** the collapse waits about 3 seconds and writes nothing if the notes changed meanwhile. A toast then says `backlog-report left the report log of … as it is: its notes changed while the collapse waited.` A report sent later stays in the notes as a single dated line.
- **2.x in a scratch project with no git remote** prints `Warning: remoteOperations is enabled but no git remotes are configured…` on stderr.
- **Windows:** the collapse edit goes through `node` and backlog.md's own `cli.js` when the npm `.cmd` shim refuses its line breaks (decision-8). In a session started with `--debug-file`, the log shows `backlog failed to start: EINVAL …`, then `where.exe` and `node with 8 args`. That is expected.

## If a check fails

1. Note the step (for example "B8") and what you saw, with a screenshot of the pane where it helps.
2. See what the task file holds. For section A (1.57.4; never a plain `backlog` there):

   ```powershell
   Set-Location C:\temp\v04-t1
   function b1 { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
   b1 task BACK-1 --plain
   ```

   For section B (2.0.3):

   ```powershell
   Set-Location C:\temp\v04-t2
   backlog task BACK-1 --plain
   ```

   For section C (2.0.3):

   ```powershell
   Set-Location C:\temp\v04-d2
   backlog task BACK-1 --plain
   ```

3. Run the same steps once more in a terminal session with a debug log, then search it for the mod's lines. Status lines and toasts appear there as `$.ui.status (backlog-report): …` and `$.ui.toast (backlog-report): …`. For section A:

   ```powershell
   Set-Location C:\temp\v04-t1
   claude --debug-file C:\temp\report-debug.log --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
   ```

   For section B:

   ```powershell
   Set-Location C:\temp\v04-t2
   claude --debug-file C:\temp\report-debug.log --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
   ```

   Then:

   ```powershell
   Select-String -Path C:\temp\report-debug.log -Pattern 'backlog-report'
   ```

4. Record it on TASK-43 and leave the PR in draft. This runs in the repo, which is on 2.0 (the global `backlog` is right there). Edit the text first:

   ```powershell
   Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
   backlog --version
   backlog task edit TASK-43 --append-notes "Smoke B8 failed: what happened"
   ```

## After the pass: release

Do these in order, in the repo, with the global backlog 2.0.3. Steps 3 and 4 are yours alone: Claude is told never to merge, tag or publish.

1. **Record the pass on TASK-43.** Leave AC #2 unchecked: the second goal checks it with AC #5 once the release is tagged.

   ```powershell
   Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
   git checkout feat/v0.4
   git pull
   backlog --version
   Test-Path C:\temp\v04-shots\task-report-pane.png
   backlog task edit TASK-43 --append-notes "Manual smoke test passed: sections A (terminal, 1.57.4), B (terminal, 2.0.3), C (desktop, 2.0.3) and D (README screenshot saved to C:\temp\v04-shots\task-report-pane.png)."
   ```

   Expect: `2.0.3` and `True`.

2. **Before the merge, read and accept the proposed decisions:**

   ```powershell
   13, 14, 15, 16, 17 | ForEach-Object { backlog decision view "decision-$_" --plain }
   ```

   *Git Bash:*

   ```bash
   cd /c/Users/Shady/source/repos/Shade666/Backlog-Report
   for n in 13 14 15 16 17; do backlog decision view "decision-$n" --plain; done
   ```

   - decision-13 (TASK-39): file order, the step separator, code fences and numbered digests.
   - decision-14 (TASK-40): the re-read after a watch value and the file check. **It asks you to confirm one point:** the check reads the task file's size and modification time with `$.fs.stat`, never its text. Is that within the CLI-only hard constraint? The pane's data still comes only from `backlog … --json`. If you say no, tell Claude, and the file check comes out (a by-hand notes edit would then show at the next watch value or prompt).
   - decision-15 (TASK-41): `cli.js` from the shim's own text and no cached failure; it amends decision-8.
   - decision-16 (TASK-42): keep the stale hint in the compact layout; one-line compact errors with no Retry.
   - decision-17 (TASK-25): one focused task, plus "Also needs you" lines (built as TASK-50).

   Accept the ones you agree with. Drop any you don't, and tell Claude what to change instead:

   ```powershell
   13, 14, 15, 16, 17 | ForEach-Object { backlog decision edit "decision-$_" -s accepted }
   backlog task edit TASK-43 --append-notes "Accepted decision-13 to decision-17."
   backlog decision list --plain
   git add backlog/decisions backlog/tasks
   git commit -m "TASK-43: accept decisions 13-17"
   git push
   ```

   *Git Bash:*

   ```bash
   cd /c/Users/Shady/source/repos/Shade666/Backlog-Report
   for n in 13 14 15 16 17; do backlog decision edit "decision-$n" -s accepted; done
   backlog task edit TASK-43 --append-notes "Accepted decision-13 to decision-17."
   backlog decision list --plain
   git add backlog/decisions backlog/tasks
   git commit -m "TASK-43: accept decisions 13-17"
   git push
   ```

3. **Mark the PR ready and merge it** (a merge commit, as for earlier releases):

   ```powershell
   gh pr ready 12
   gh pr merge 12 --merge
   git checkout main
   git pull
   git log -1 --oneline
   ```

4. **Start the second goal.** Open a new Claude session in this repository and give it your second goal ("Release backlog-report v0.4.0, then take milestone m-3's README and outreach tasks …"). It checks first that every section above passed (the TASK-43 note from step 1), that the screenshot exists, that the decisions are accepted and that the PR is merged. Then it tags v0.4.0, publishes the release, updates the installed copy, checks TASK-43 AC #2 and #5, and goes on to TASK-44.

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
  claude plugin list
  ```

- [ ] The global backlog is still 2.0.3, and the repository has no stray changes:

  ```powershell
  backlog --version
  Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
  git status --short
  ```

  Expect: `2.0.3`, and no output from `git status --short`.

- [ ] Optional: remove the scratch projects. **Keep `C:\temp\v04-shots`**: the second goal commits the screenshot from there. The 1.57.4 prefix install in `C:\temp\backlog-1` can stay for later 1.57.4 checks.

  ```powershell
  Get-ChildItem C:\temp -Directory | Where-Object { $_.Name -match '^v04-' -and $_.Name -ne 'v04-shots' } | ForEach-Object { Remove-Item -Recurse -Force $_.FullName }
  Get-ChildItem C:\temp -Directory
  ```
