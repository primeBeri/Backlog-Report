# Manual checks: backlog-report v0.4.1 (milestone m-4)

The Windows smoke test for TASK-62 AC 3 and TASK-67 AC 3. It holds only what needs Windows or a person's eyes; the test suite covers the rest. Tick each box as it passes. If one fails, go to "If a check fails" before you go on.

- **Build under test:** branch `claude/admiring-rubin-hipbum`, version 0.4.1.
- **Written:** 2026-12-28. The outreach texts that stood here are now in Backlog doc-3, [Outreach texts and steps](backlog/docs/Outreach-texts-and-steps.md).

| Section | Setup | For |
| --- | --- | --- |
| A | Terminal, backlog.md 1.57.4 | TASK-62 AC 3 |
| B | Terminal, backlog.md 2.0.6 | TASK-62 AC 3 |
| C | Terminal, backlog.md 2.1.0 | TASK-62 AC 3 |
| D | Two terminal sessions on one project, backlog.md 2.1.1 | TASK-62 AC 3 |
| E | Desktop app, the global backlog.md (2.1.0) | TASK-62 AC 3 |
| F | npm, pnpm and Volta installs, in the terminal | TASK-67 AC 3 |

**Already run by Claude on this machine (2026-12-28, Claude Code 2.1.358), without a pane to look at:** headless sessions on 1.57.4, 2.0.6 and 2.1.1, and on pnpm and Volta installs of 2.1.1, each logged two reports and collapsed them when the task moved to Done. Two headless sessions on one project left one digest for each of three tasks. What is left for you is what the pane looks like, the desktop app, and the same installs in a real session.

## Rules for the whole test

- **Never type a plain `backlog` in a section A folder.** The global one is 2.x, and its first command upgrades a 1.x project's files. Each block defines `b`, which runs the version that the section tests.
- **Open only the section E folder in the desktop app.** The desktop app ignores a project's own `env.PATH` and would run the global CLI.
- `--plugin-dir` replaces the installed backlog-report 0.4.0 in that session only. Section E changes the installed copy for a while; E7 puts it back.
- Leave the repository on `claude/admiring-rubin-hipbum` during the test: the sessions read the mod from it.
- **Blocks:** PowerShell 7 first; a *Git Bash* block follows where it differs. Paste the `text` blocks into Claude. If Claude Code asks whether you trust the folder, say yes: the project's settings apply only then. If it asks to allow report_progress or a shell command, allow it.
- Each section stands alone. To repeat one, start at its first step.
- "Within 2 seconds" means without typing anything in Claude.

---

## A. Terminal, backlog.md 1.57.4

Scratch project `C:\temp\v041-s1`. Use a **CLI terminal** and a **Claude terminal**.

- [ ] **A0. Set up. CLI terminal**

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v041-s1'
  git -C $R checkout claude/admiring-rubin-hipbum
  git -C $R pull
  claude --version
  if (-not (Test-Path C:\temp\backlog-1\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@1.57.4 --prefix C:\temp\backlog-1 }
  function b { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
  b --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory "$P\.claude" | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeA --defaults --task-prefix back
  b task create "Smoke 1.57.4" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b task edit BACK-1 -s "In Progress"
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  $f3 = '```'
  b task edit BACK-1 --append-notes "- Hand-written item`n  $($f3)text`n  some code`n- [$n] working · After the code block"
  @{ env = @{ PATH = "C:\temp\backlog-1;$env:PATH" } } | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 .claude\settings.local.json
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  git -C "$R" checkout claude/admiring-rubin-hipbum
  git -C "$R" pull
  claude --version
  [ -f /c/temp/backlog-1/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@1.57.4 --prefix 'C:\temp\backlog-1'
  b() { node C:/temp/backlog-1/node_modules/backlog.md/cli.js "$@"; }
  b --version
  rm -rf /c/temp/v041-s1; mkdir -p /c/temp/v041-s1/.claude; cd /c/temp/v041-s1
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeA --defaults --task-prefix back
  b task create "Smoke 1.57.4" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b task edit BACK-1 -s "In Progress"
  n=$(date '+%Y-%m-%d %H:%M'); f3='```'
  b task edit BACK-1 --append-notes "$(printf -- '- Hand-written item\n  %stext\n  some code\n- [%s] working · After the code block' "$f3" "$n")"
  node -e "require('fs').writeFileSync('.claude/settings.local.json',JSON.stringify({env:{PATH:process.argv[1]+process.env.PATH}},null,2))" 'C:\temp\backlog-1;'
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  Expect: Claude Code `2.1.358` or later, then `1.57.4`, and BACK-1 "Smoke 1.57.4" In Progress.

- [ ] **A1. Start Claude and check its CLI. Claude terminal**

  ```powershell
  Set-Location C:\temp\v041-s1
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

  In Claude:

  ```text
  Run the shell command backlog --version and reply with its output only.
  ```

  Expect: `1.57.4`. **If not, type `/exit` at once and run A0 again.**

- [ ] **A2. First look, and a report that follows a code block in a list (TASK-59). In Claude**

  ```text
  /report
  ```

  Expect:
  - the Task Report pane with "BACK-1 Smoke 1.57.4", "In Progress" and a bar at **0 / 2**;
  - **Definition of Done 0 / 2**, with "Tests pass" and "Docs updated" unchecked;
  - "Now: After the code block" and one log entry for it. The code block in the notes is never closed, and v0.4.0 showed no report here;
  - the text is neatly laid out, with nothing cut off that matters.

- [ ] **A3. A report with special characters. In Claude**

  ```text
  Call report_progress with taskId BACK-1, state working, step "Metacharacters", checkAc [1], checkDod [1], note 'metachars & | < > ^ % "quoted"'. Do nothing else.
  ```

  Expect: the bar at **1 / 2**, **Definition of Done 1 / 2**, "Now: Metacharacters", and a log entry that ends `metachars & | < > ^ % "quoted"`, exactly as sent.

- [ ] **A4. Colour codes in a task do not blank the pane (TASK-57). CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-s1
  function b { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  $e = [char]27
  b task edit BACK-1 --append-notes "- [$n] working · Colour $e[31mred$e[0m step"
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-s1
  b() { node C:/temp/backlog-1/node_modules/backlog.md/cli.js "$@"; }
  n=$(date '+%Y-%m-%d %H:%M')
  b task edit BACK-1 --append-notes "$(printf -- '- [%s] working · Colour \033[31mred\033[0m step' "$n")"
  ```

  Expect: within 2 seconds the pane shows "Now: Colour red step" as plain text. It does not go blank, and no `[31m` shows.

- [ ] **A5. Needs you, and back. In Claude**

  ```text
  Call report_progress with taskId BACK-1, state blocked, step "Waiting", note "need a test value". Do nothing else.
  ```

  Expect: a "Needs you · Blocked" box with "need a test value", the same marker in the status line, and **one** toast. Then:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Resuming". Do nothing else.
  ```

  Expect: the box goes, "Now: Resuming", and no second toast.

- [ ] **A6. Done, and the log collapses. CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-s1
  function b { node C:\temp\backlog-1\node_modules\backlog.md\cli.js @args }
  b task edit BACK-1 --check-ac 2 --final-summary "Smoke done." -s Done
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-s1
  b() { node C:/temp/backlog-1/node_modules/backlog.md/cli.js "$@"; }
  b task edit BACK-1 --check-ac 2 --final-summary "Smoke done." -s Done
  ```

  Expect, within about 5 seconds:
  - a green **Done** card with "Smoke done." and **1 DoD item left open** in the warning colour;
  - one toast: `backlog-report collapsed 5 report log entries of BACK-1 into its final summary.` (5 if each step ran once);
  - an empty status line.

  Then, in the same terminal:

  ```powershell
  b task BACK-1 --plain
  ```

  Expect: Implementation Notes hold only the hand-written item and its code block. Final Summary holds "Smoke done." and one line that starts `Report log, collapsed by backlog-report: 5 reports`, with its bullets.

- [ ] **A7. End. In Claude**

  ```text
  /exit
  ```

---

## B. Terminal, backlog.md 2.0.6

Scratch project `C:\temp\v041-s2`. Use a **CLI terminal** and a **Claude terminal**.

- [ ] **B0. Set up. CLI terminal**

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v041-s2'
  git -C $R checkout claude/admiring-rubin-hipbum
  git -C $R pull
  claude --version
  if (-not (Test-Path C:\temp\backlog-206\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@2.0.6 --prefix C:\temp\backlog-206 }
  function b { node C:\temp\backlog-206\node_modules\backlog.md\cli.js @args }
  b --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory "$P\.claude" | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeB --defaults --task-prefix back
  b task create "Smoke 2.0.6" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b task edit BACK-1 -s "In Progress"
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  $f3 = '```'
  b task edit BACK-1 --append-notes "- Hand-written item`n  $($f3)text`n  some code`n- [$n] working · After the code block"
  @{ env = @{ PATH = "C:\temp\backlog-206;$env:PATH" } } | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 .claude\settings.local.json
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  git -C "$R" checkout claude/admiring-rubin-hipbum
  git -C "$R" pull
  claude --version
  [ -f /c/temp/backlog-206/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@2.0.6 --prefix 'C:\temp\backlog-206'
  b() { node C:/temp/backlog-206/node_modules/backlog.md/cli.js "$@"; }
  b --version
  rm -rf /c/temp/v041-s2; mkdir -p /c/temp/v041-s2/.claude; cd /c/temp/v041-s2
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeB --defaults --task-prefix back
  b task create "Smoke 2.0.6" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b task edit BACK-1 -s "In Progress"
  n=$(date '+%Y-%m-%d %H:%M'); f3='```'
  b task edit BACK-1 --append-notes "$(printf -- '- Hand-written item\n  %stext\n  some code\n- [%s] working · After the code block' "$f3" "$n")"
  node -e "require('fs').writeFileSync('.claude/settings.local.json',JSON.stringify({env:{PATH:process.argv[1]+process.env.PATH}},null,2))" 'C:\temp\backlog-206;'
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  Expect: Claude Code `2.1.358` or later, then `2.0.6`, and BACK-1 "Smoke 2.0.6" In Progress.

- [ ] **B1. Start Claude and check its CLI. Claude terminal**

  ```powershell
  Set-Location C:\temp\v041-s2
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

  In Claude:

  ```text
  Run the shell command backlog --version and reply with its output only.
  ```

  Expect: `2.0.6`. **If not, type `/exit` at once and run B0 again.**

- [ ] **B2. First look, and a report that follows a code block in a list (TASK-59). In Claude**

  ```text
  /report
  ```

  Expect:
  - the Task Report pane with "BACK-1 Smoke 2.0.6", "In Progress" and a bar at **0 / 2**;
  - **Definition of Done 0 / 2**, with "Tests pass" and "Docs updated" unchecked;
  - "Now: After the code block" and one log entry for it. The code block in the notes is never closed, and v0.4.0 showed no report here;
  - the text is neatly laid out, with nothing cut off that matters.

- [ ] **B3. A report with special characters. In Claude**

  ```text
  Call report_progress with taskId BACK-1, state working, step "Metacharacters", checkAc [1], checkDod [1], note 'metachars & | < > ^ % "quoted"'. Do nothing else.
  ```

  Expect: the bar at **1 / 2**, **Definition of Done 1 / 2**, "Now: Metacharacters", and a log entry that ends `metachars & | < > ^ % "quoted"`, exactly as sent.

- [ ] **B4. Colour codes in a task do not blank the pane (TASK-57). CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-s2
  function b { node C:\temp\backlog-206\node_modules\backlog.md\cli.js @args }
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  $e = [char]27
  b task edit BACK-1 --append-notes "- [$n] working · Colour $e[31mred$e[0m step"
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-s2
  b() { node C:/temp/backlog-206/node_modules/backlog.md/cli.js "$@"; }
  n=$(date '+%Y-%m-%d %H:%M')
  b task edit BACK-1 --append-notes "$(printf -- '- [%s] working · Colour \033[31mred\033[0m step' "$n")"
  ```

  Expect: within 2 seconds the pane shows "Now: Colour red step" as plain text. It does not go blank, and no `[31m` shows.

- [ ] **B5. Needs you, and back. In Claude**

  ```text
  Call report_progress with taskId BACK-1, state blocked, step "Waiting", note "need a test value". Do nothing else.
  ```

  Expect: a "Needs you · Blocked" box with "need a test value", the same marker in the status line, and **one** toast. Then:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Resuming". Do nothing else.
  ```

  Expect: the box goes, "Now: Resuming", and no second toast.

- [ ] **B6. Done, and the log collapses. CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-s2
  function b { node C:\temp\backlog-206\node_modules\backlog.md\cli.js @args }
  b task edit BACK-1 --check-ac 2 --final-summary "Smoke done." -s Done
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-s2
  b() { node C:/temp/backlog-206/node_modules/backlog.md/cli.js "$@"; }
  b task edit BACK-1 --check-ac 2 --final-summary "Smoke done." -s Done
  ```

  Expect, within about 5 seconds:
  - a green **Done** card with "Smoke done." and **1 DoD item left open** in the warning colour;
  - one toast: `backlog-report collapsed 5 report log entries of BACK-1 into its final summary.` (5 if each step ran once);
  - an empty status line.

  Then, in the same terminal:

  ```powershell
  b task BACK-1 --plain
  ```

  Expect: Implementation Notes hold only the hand-written item and its code block. Final Summary holds "Smoke done." and one line that starts `Report log, collapsed by backlog-report: 5 reports`, with its bullets.

- [ ] **B7. End. In Claude**

  ```text
  /exit
  ```

---

## C. Terminal, backlog.md 2.1.0

Scratch project `C:\temp\v041-s3`. Use a **CLI terminal** and a **Claude terminal**.

- [ ] **C0. Set up. CLI terminal**

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v041-s3'
  git -C $R checkout claude/admiring-rubin-hipbum
  git -C $R pull
  claude --version
  if (-not (Test-Path C:\temp\backlog-210\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@2.1.0 --prefix C:\temp\backlog-210 }
  function b { node C:\temp\backlog-210\node_modules\backlog.md\cli.js @args }
  b --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory "$P\.claude" | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeC --defaults --task-prefix back
  b task create "Smoke 2.1.0" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b task edit BACK-1 -s "In Progress"
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  $f3 = '```'
  b task edit BACK-1 --append-notes "- Hand-written item`n  $($f3)text`n  some code`n- [$n] working · After the code block"
  @{ env = @{ PATH = "C:\temp\backlog-210;$env:PATH" } } | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 .claude\settings.local.json
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  git -C "$R" checkout claude/admiring-rubin-hipbum
  git -C "$R" pull
  claude --version
  [ -f /c/temp/backlog-210/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@2.1.0 --prefix 'C:\temp\backlog-210'
  b() { node C:/temp/backlog-210/node_modules/backlog.md/cli.js "$@"; }
  b --version
  rm -rf /c/temp/v041-s3; mkdir -p /c/temp/v041-s3/.claude; cd /c/temp/v041-s3
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeC --defaults --task-prefix back
  b task create "Smoke 2.1.0" --ac "First" --ac "Second" --dod "Tests pass" --dod "Docs updated"
  b task edit BACK-1 -s "In Progress"
  n=$(date '+%Y-%m-%d %H:%M'); f3='```'
  b task edit BACK-1 --append-notes "$(printf -- '- Hand-written item\n  %stext\n  some code\n- [%s] working · After the code block' "$f3" "$n")"
  node -e "require('fs').writeFileSync('.claude/settings.local.json',JSON.stringify({env:{PATH:process.argv[1]+process.env.PATH}},null,2))" 'C:\temp\backlog-210;'
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  Expect: Claude Code `2.1.358` or later, then `2.1.0`, and BACK-1 "Smoke 2.1.0" In Progress.

- [ ] **C1. Start Claude and check its CLI. Claude terminal**

  ```powershell
  Set-Location C:\temp\v041-s3
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

  In Claude:

  ```text
  Run the shell command backlog --version and reply with its output only.
  ```

  Expect: `2.1.0`. **If not, type `/exit` at once and run C0 again.**

- [ ] **C2. First look, and a report that follows a code block in a list (TASK-59). In Claude**

  ```text
  /report
  ```

  Expect:
  - the Task Report pane with "BACK-1 Smoke 2.1.0", "In Progress" and a bar at **0 / 2**;
  - **Definition of Done 0 / 2**, with "Tests pass" and "Docs updated" unchecked;
  - "Now: After the code block" and one log entry for it. The code block in the notes is never closed, and v0.4.0 showed no report here;
  - the text is neatly laid out, with nothing cut off that matters.

- [ ] **C3. A report with special characters. In Claude**

  ```text
  Call report_progress with taskId BACK-1, state working, step "Metacharacters", checkAc [1], checkDod [1], note 'metachars & | < > ^ % "quoted"'. Do nothing else.
  ```

  Expect: the bar at **1 / 2**, **Definition of Done 1 / 2**, "Now: Metacharacters", and a log entry that ends `metachars & | < > ^ % "quoted"`, exactly as sent.

- [ ] **C4. Colour codes in a task do not blank the pane (TASK-57). CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-s3
  function b { node C:\temp\backlog-210\node_modules\backlog.md\cli.js @args }
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  $e = [char]27
  b task edit BACK-1 --append-notes "- [$n] working · Colour $e[31mred$e[0m step"
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-s3
  b() { node C:/temp/backlog-210/node_modules/backlog.md/cli.js "$@"; }
  n=$(date '+%Y-%m-%d %H:%M')
  b task edit BACK-1 --append-notes "$(printf -- '- [%s] working · Colour \033[31mred\033[0m step' "$n")"
  ```

  Expect: within 2 seconds the pane shows "Now: Colour red step" as plain text. It does not go blank, and no `[31m` shows.

- [ ] **C5. Needs you, and back. In Claude**

  ```text
  Call report_progress with taskId BACK-1, state blocked, step "Waiting", note "need a test value". Do nothing else.
  ```

  Expect: a "Needs you · Blocked" box with "need a test value", the same marker in the status line, and **one** toast. Then:

  ```text
  Call report_progress with taskId BACK-1, state working, step "Resuming". Do nothing else.
  ```

  Expect: the box goes, "Now: Resuming", and no second toast.

- [ ] **C6. Done is refused while a Definition of Done item is open. CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-s3
  function b { node C:\temp\backlog-210\node_modules\backlog.md\cli.js @args }
  b task edit BACK-1 --check-ac 2 --final-summary "Smoke done." -s Done
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-s3
  b() { node C:/temp/backlog-210/node_modules/backlog.md/cli.js "$@"; }
  b task edit BACK-1 --check-ac 2 --final-summary "Smoke done." -s Done
  ```

  Expect: the CLI refuses and names Definition of Done item 2. The pane stays on the task: no Done card and no toast.

- [ ] **C7. Done, and the log collapses. CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-s3
  function b { node C:\temp\backlog-210\node_modules\backlog.md\cli.js @args }
  b task edit BACK-1 --check-ac 2 --check-dod 2 --final-summary "Smoke done." -s Done
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-s3
  b() { node C:/temp/backlog-210/node_modules/backlog.md/cli.js "$@"; }
  b task edit BACK-1 --check-ac 2 --check-dod 2 --final-summary "Smoke done." -s Done
  ```

  Expect, within about 5 seconds:
  - a green **Done** card with "Smoke done." and no "left open" line;
  - one toast: `backlog-report collapsed 5 report log entries of BACK-1 into its final summary.` (5 if each step ran once);
  - an empty status line.

  Then, in the same terminal:

  ```powershell
  b task BACK-1 --plain
  ```

  Expect: Implementation Notes hold only the hand-written item and its code block. Final Summary holds "Smoke done." and one line that starts `Report log, collapsed by backlog-report: 5 reports`, with its bullets.

- [ ] **C8. A git remote that does not answer (TASK-60). Quit Claude with /exit. CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-s3
  function b { node C:\temp\backlog-210\node_modules\backlog.md\cli.js @args }
  b task create "Slow remote" --ac "Only"
  b task edit BACK-2 -s "In Progress"
  git remote add origin https://10.255.255.1/none.git
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-s3
  b() { node C:/temp/backlog-210/node_modules/backlog.md/cli.js "$@"; }
  b task create "Slow remote" --ac "Only"
  b task edit BACK-2 -s "In Progress"
  git remote add origin https://10.255.255.1/none.git
  ```

  Claude terminal:

  ```powershell
  Set-Location C:\temp\v041-s3
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

  In Claude:

  ```text
  /report
  ```

  Expect: the pane shows "BACK-2 Slow remote" within 20 seconds, and no error. Wait two minutes, then:

  ```text
  /report
  ```

  Expect: the pane still shows BACK-2 with no error. backlog.md gives up on such a remote after 10 seconds; v0.4.0 could show "backlog did not answer" here.

- [ ] **C9. End. In Claude**

  ```text
  /exit
  ```

---

## D. Two sessions on one project, backlog.md 2.1.1

Scratch project `C:\temp\v041-s4`. Use a **CLI terminal** and **two Claude terminals**, side by side so that you see both panes.

- [ ] **D0. Set up. CLI terminal**

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v041-s4'
  git -C $R checkout claude/admiring-rubin-hipbum
  git -C $R pull
  claude --version
  if (-not (Test-Path C:\temp\backlog-211\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@2.1.1 --prefix C:\temp\backlog-211 }
  function b { node C:\temp\backlog-211\node_modules\backlog.md\cli.js @args }
  b --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory "$P\.claude" | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeD --defaults --task-prefix back
  foreach ($i in 1, 2, 3) { b task create "Shared $i" --ac "Only" }
  b task edit BACK-1 -s "In Progress"
  @{ env = @{ PATH = "C:\temp\backlog-211;$env:PATH" } } | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 .claude\settings.local.json
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  git -C "$R" checkout claude/admiring-rubin-hipbum
  git -C "$R" pull
  claude --version
  [ -f /c/temp/backlog-211/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@2.1.1 --prefix 'C:\temp\backlog-211'
  b() { node C:/temp/backlog-211/node_modules/backlog.md/cli.js "$@"; }
  b --version
  rm -rf /c/temp/v041-s4; mkdir -p /c/temp/v041-s4/.claude; cd /c/temp/v041-s4
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeD --defaults --task-prefix back
  for i in 1 2 3; do b task create "Shared $i" --ac "Only"; done
  b task edit BACK-1 -s "In Progress"
  node -e "require('fs').writeFileSync('.claude/settings.local.json',JSON.stringify({env:{PATH:process.argv[1]+process.env.PATH}},null,2))" 'C:\temp\backlog-211;'
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  Expect: Claude Code `2.1.358` or later, `2.1.1`, and BACK-1 In Progress with BACK-2 and BACK-3 To Do.

- [ ] **D1. Start both sessions. In each Claude terminal**

  ```powershell
  Set-Location C:\temp\v041-s4
  claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

  In each:

  ```text
  Run the shell command backlog --version and reply with its output only.
  ```

  Expect: `2.1.1` in both. Then, in each:

  ```text
  /report
  ```

  Expect: both panes show "BACK-1 Shared 1".

- [ ] **D2. A report in one session shows in the other. In the first session only**

  ```text
  Call report_progress with taskId BACK-1, state working, step "From session one", note "hello". Do nothing else.
  ```

  Expect: both panes show "Now: From session one" within 2 seconds.

- [ ] **D3. And back, in the second session only**

  ```text
  Call report_progress with taskId BACK-1, state working, step "From session two", note "hello back". Do nothing else.
  ```

  Expect: both panes show "Now: From session two" within 2 seconds, and two log entries.

- [ ] **D4. One move to Done gives one digest (TASK-56). CLI terminal. This finishes BACK-1, then starts and finishes the other two, and takes about 45 seconds**

  ```powershell
  Set-Location C:\temp\v041-s4
  function b { node C:\temp\backlog-211\node_modules\backlog.md\cli.js @args }
  b task edit BACK-1 --check-ac 1 -s Done
  Start-Sleep 12
  foreach ($i in 2, 3) {
    $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
    b task edit "BACK-$i" -s "In Progress" --append-notes "- [$n] working · One`n- [$n] working · Two"
    Start-Sleep 4
    b task edit "BACK-$i" --check-ac 1 -s Done
    Start-Sleep 12
  }
  foreach ($i in 1, 2, 3) { "BACK-$i digests: " + @(b task "BACK-$i" --plain | Select-String 'Report log, collapsed').Count }
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-s4
  b() { node C:/temp/backlog-211/node_modules/backlog.md/cli.js "$@"; }
  b task edit BACK-1 --check-ac 1 -s Done
  sleep 12
  for i in 2 3; do
    n=$(date '+%Y-%m-%d %H:%M')
    b task edit "BACK-$i" -s "In Progress" --append-notes "$(printf -- '- [%s] working · One\n- [%s] working · Two' "$n" "$n")"
    sleep 4
    b task edit "BACK-$i" --check-ac 1 -s Done
    sleep 12
  done
  for i in 1 2 3; do echo "BACK-$i digests: $(b task "BACK-$i" --plain | grep -c 'Report log, collapsed')"; done
  ```

  Expect:
  - `digests: 1` for each of the three tasks;
  - for each task, a `backlog-report collapsed 2 report log entries …` toast in **one** of the two sessions, not in both. Which one may vary;
  - both panes end on the Done card of BACK-3.

- [ ] **D5. End. In each session**

  ```text
  /exit
  ```

---

## E. Desktop app, the global backlog.md

Scratch project `C:\temp\v041-s5`. Use a **CLI terminal** and the **desktop app**, which runs the global `backlog` (2.1.0). E1 points your `backlog-report` marketplace at the repository folder, which applies to every project on this machine until E7 puts it back.

- [ ] **E0. Set up. Quit the desktop app completely, also from the system tray. CLI terminal**

  ```powershell
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v041-s5'
  git -C $R checkout claude/admiring-rubin-hipbum
  git -C $R pull
  backlog --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory $P | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  backlog init SmokeE --defaults --task-prefix back
  backlog task create "Desktop smoke" --ac "First" --ac "Second" --dod "Tests pass"
  backlog task edit BACK-1 -s "In Progress"
  git add -A
  git commit -q -m "Smoke project"
  backlog task list --plain
  ```

  *Git Bash:*

  ```bash
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  git -C "$R" checkout claude/admiring-rubin-hipbum
  git -C "$R" pull
  backlog --version
  rm -rf /c/temp/v041-s5; mkdir -p /c/temp/v041-s5; cd /c/temp/v041-s5
  git init -q
  git commit -q --allow-empty -m init
  backlog init SmokeE --defaults --task-prefix back
  backlog task create "Desktop smoke" --ac "First" --ac "Second" --dod "Tests pass"
  backlog task edit BACK-1 -s "In Progress"
  git add -A
  git commit -q -m "Smoke project"
  backlog task list --plain
  ```

  Expect: `2.1.0` (or `2.1.1`, if you have updated), and BACK-1 In Progress.

- [ ] **E1. Load the branch build. CLI terminal**

  ```powershell
  claude plugin marketplace add C:\Users\Shady\source\repos\Shade666\Backlog-Report
  claude plugin list
  ```

  Expect: exactly one `backlog-report@backlog-report` entry, enabled, with `Version: 0.4.1` and `Read from: C:\Users\Shady\source\repos\Shade666\Backlog-Report`. **If there are two entries, stop.**

- [ ] **E2. First look. In the desktop app, start a Code session in `C:\temp\v041-s5` and type**

  ```text
  /report
  ```

  Expect: the pane in the app's own style, with "BACK-1 Desktop smoke", "In Progress", a progress bar at **0 / 2**, **Definition of Done 0 / 1**, "Now: no report yet" and "No log entries yet."

- [ ] **E3. A report, then Needs you**

  ```text
  Call report_progress with taskId BACK-1, state working, step "Metacharacters", checkAc [1], note 'metachars & | < > ^ % "quoted"'. Do nothing else.
  ```

  Expect: the bar at **1 / 2**, and the note in the log exactly as sent. Then:

  ```text
  Call report_progress with taskId BACK-1, state blocked, step "Waiting", note "need a test value". Do nothing else.
  ```

  Expect: a "Needs you · Blocked" box with "need a test value", and **one** toast.

- [ ] **E4. The small widget. Move the Task Report pane to the small widget with the app's own control**

  Expect: the "Needs you" box, the header with the bar, and "Now: Waiting"; no Definition of Done list and no log. Move the pane back to its full place.

- [ ] **E5. Colour codes in a task do not blank the pane (TASK-57). CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-s5
  $n = Get-Date -Format 'yyyy-MM-dd HH:mm'
  $e = [char]27
  backlog task edit BACK-1 --append-notes "- [$n] working · Colour $e[31mred$e[0m step"
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v041-s5
  n=$(date '+%Y-%m-%d %H:%M')
  backlog task edit BACK-1 --append-notes "$(printf -- '- [%s] working · Colour \033[31mred\033[0m step' "$n")"
  ```

  Expect: within 2 seconds the pane shows "Now: Colour red step" as plain text, and the "Needs you" box is gone.

- [ ] **E6. Done. CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-s5
  backlog task edit BACK-1 --check-ac 2 --check-dod 1 --final-summary "Smoke done." -s Done
  ```

  *Git Bash:*

  ```bash
  cd /c/temp/v041-s5
  backlog task edit BACK-1 --check-ac 2 --check-dod 1 --final-summary "Smoke done." -s Done
  ```

  Expect, within about 5 seconds: the green **Done** card with "Smoke done." and the digest, and one toast `backlog-report collapsed 3 report log entries of BACK-1 into its final summary.`

- [ ] **E7. Put the installed copy back. Quit the desktop app completely, also from the system tray. CLI terminal. The block backs up your settings, removes the folder entry and points the marketplace at GitHub again**

  ```powershell
  $f = "$HOME\.claude\settings.json"
  Copy-Item $f "$f.before-e7"
  node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" $f
  claude plugin marketplace add primeBeri/Backlog-Report
  claude plugin marketplace list
  claude plugin list
  ```

  *Git Bash:*

  ```bash
  f="$HOME/.claude/settings.json"
  cp "$f" "$f.before-e7"
  node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" "$f"
  claude plugin marketplace add primeBeri/Backlog-Report
  claude plugin marketplace list
  claude plugin list
  ```

  Expect: the marketplace shows `Source: GitHub (primeBeri/Backlog-Report)`, and the one `backlog-report@backlog-report` entry has no `Read from:` line and shows `Version: 0.4.0`. Do not use `claude plugin marketplace remove`: it also uninstalls the plugin.

---

## F. npm, pnpm and Volta installs (TASK-67 AC 3)

On Windows the multi-line collapse edit cannot go through the `.cmd` file that an installer writes, so the mod looks up the CLI behind it. Each part below runs one real session on one kind of install. pnpm and Volta go into scratch folders; your user PATH does not change.

### F1. npm, the global install

Scratch project `C:\temp\v041-f1`. Use a **CLI terminal** and a **Claude terminal**.

- [ ] **F1.0. Install and set up. CLI terminal**

  ```powershell
  npm ls -g backlog.md
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v041-f1'
  git -C $R checkout claude/admiring-rubin-hipbum
  git -C $R pull
  claude --version
  if (-not (Test-Path C:\temp\backlog-211\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@2.1.1 --prefix C:\temp\backlog-211 }
  function b { node C:\temp\backlog-211\node_modules\backlog.md\cli.js @args }
  b --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory "$P\.claude" | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeF1 --defaults --task-prefix back
  b task create "Install check" --ac "Only"
  b task edit BACK-1 -s "In Progress"
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  *Git Bash:*

  ```bash
  npm ls -g backlog.md
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  git -C "$R" checkout claude/admiring-rubin-hipbum
  git -C "$R" pull
  claude --version
  [ -f /c/temp/backlog-211/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@2.1.1 --prefix 'C:\temp\backlog-211'
  b() { node C:/temp/backlog-211/node_modules/backlog.md/cli.js "$@"; }
  b --version
  rm -rf /c/temp/v041-f1; mkdir -p /c/temp/v041-f1/.claude; cd /c/temp/v041-f1
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeF1 --defaults --task-prefix back
  b task create "Install check" --ac "Only"
  b task edit BACK-1 -s "In Progress"
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  Expect: npm lists `backlog.md@2.1.0` (or 2.1.1). The last line lists BACK-1 In Progress.

- [ ] **F1.1. Start Claude with a debug log. Claude terminal**

  ```powershell
  Set-Location C:\temp\v041-f1
  Remove-Item C:\temp\v041-f1.log -ErrorAction SilentlyContinue
  claude --debug-file C:\temp\v041-f1.log --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

  In Claude:

  ```text
  Run the shell commands backlog --version and where.exe backlog.cmd, and reply with their output only.
  ```

  Expect: the version, and a first path in your npm folder, `...\AppData\Roaming\npm`.

- [ ] **F1.2. Two reports. In Claude**

  ```text
  Call report_progress with taskId BACK-1, state working, step "One", note "a & b". Then call it again with taskId BACK-1, state working, step "Two", checkAc [1]. Do nothing else.
  ```

  Expect: the pane at **1 / 1** with "Now: Two" and two log entries.

- [ ] **F1.3. Done. CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-f1
  function b { node C:\temp\backlog-211\node_modules\backlog.md\cli.js @args }
  b task edit BACK-1 -s Done
  Start-Sleep 8
  b task BACK-1 --plain
  Select-String -Path C:\temp\v041-f1.log -Pattern 'backlog-report\): (where\.exe|node) with' | ForEach-Object Line
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-f1
  b() { node C:/temp/backlog-211/node_modules/backlog.md/cli.js "$@"; }
  b task edit BACK-1 -s Done
  sleep 8
  b task BACK-1 --plain
  grep -E 'backlog-report\): (where\.exe|node) with' /c/temp/v041-f1.log
  ```

  Expect:
  - the Done card, and the toast `backlog-report collapsed 2 report log entries of BACK-1 into its final summary.`;
  - a Final Summary with `Report log, collapsed by backlog-report: 2 reports` and the bullets "One — a & b" and "Two" on lines of their own;
  - in the log, a `where.exe with 1 args` line, then `node with` lines, the last with 8 args.

- [ ] **F1.4. End. In Claude**

  ```text
  /exit
  ```

### F2. pnpm

Scratch project `C:\temp\v041-f2`. Use a **CLI terminal** and a **Claude terminal**.

- [ ] **F2.0. Install and set up. CLI terminal**

  ```powershell
  $env:PNPM_HOME = 'C:\temp\v041-pnpm'
  New-Item -ItemType Directory -Force $env:PNPM_HOME | Out-Null
  $env:PATH = "$env:PNPM_HOME;$env:PATH"
  pnpm add -g backlog.md@2.1.1
  & C:\temp\v041-pnpm\backlog.CMD --version
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v041-f2'
  git -C $R checkout claude/admiring-rubin-hipbum
  git -C $R pull
  claude --version
  if (-not (Test-Path C:\temp\backlog-211\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@2.1.1 --prefix C:\temp\backlog-211 }
  function b { node C:\temp\backlog-211\node_modules\backlog.md\cli.js @args }
  b --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory "$P\.claude" | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeF2 --defaults --task-prefix back
  b task create "Install check" --ac "Only"
  b task edit BACK-1 -s "In Progress"
  @{ env = @{ PATH = "C:\temp\v041-pnpm;$env:PATH" } } | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 .claude\settings.local.json
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  *Git Bash:*

  ```bash
  export PNPM_HOME='C:\temp\v041-pnpm'
  mkdir -p /c/temp/v041-pnpm
  export PATH="/c/temp/v041-pnpm:$PATH"
  pnpm add -g backlog.md@2.1.1
  /c/temp/v041-pnpm/backlog --version
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  git -C "$R" checkout claude/admiring-rubin-hipbum
  git -C "$R" pull
  claude --version
  [ -f /c/temp/backlog-211/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@2.1.1 --prefix 'C:\temp\backlog-211'
  b() { node C:/temp/backlog-211/node_modules/backlog.md/cli.js "$@"; }
  b --version
  rm -rf /c/temp/v041-f2; mkdir -p /c/temp/v041-f2/.claude; cd /c/temp/v041-f2
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeF2 --defaults --task-prefix back
  b task create "Install check" --ac "Only"
  b task edit BACK-1 -s "In Progress"
  node -e "require('fs').writeFileSync('.claude/settings.local.json',JSON.stringify({env:{PATH:process.argv[1]+process.env.PATH}},null,2))" 'C:\temp\v041-pnpm;'
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  Expect: `2.1.1` from the pnpm install. The last line lists BACK-1 In Progress.

- [ ] **F2.1. Start Claude with a debug log. Claude terminal**

  ```powershell
  Set-Location C:\temp\v041-f2
  Remove-Item C:\temp\v041-f2.log -ErrorAction SilentlyContinue
  claude --debug-file C:\temp\v041-f2.log --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

  In Claude:

  ```text
  Run the shell commands backlog --version and where.exe backlog.cmd, and reply with their output only.
  ```

  Expect: the version, and a first path in `C:\temp\v041-pnpm`.

- [ ] **F2.2. Two reports. In Claude**

  ```text
  Call report_progress with taskId BACK-1, state working, step "One", note "a & b". Then call it again with taskId BACK-1, state working, step "Two", checkAc [1]. Do nothing else.
  ```

  Expect: the pane at **1 / 1** with "Now: Two" and two log entries.

- [ ] **F2.3. Done. CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-f2
  function b { node C:\temp\backlog-211\node_modules\backlog.md\cli.js @args }
  b task edit BACK-1 -s Done
  Start-Sleep 8
  b task BACK-1 --plain
  Select-String -Path C:\temp\v041-f2.log -Pattern 'backlog-report\): (where\.exe|node) with' | ForEach-Object Line
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-f2
  b() { node C:/temp/backlog-211/node_modules/backlog.md/cli.js "$@"; }
  b task edit BACK-1 -s Done
  sleep 8
  b task BACK-1 --plain
  grep -E 'backlog-report\): (where\.exe|node) with' /c/temp/v041-f2.log
  ```

  Expect:
  - the Done card, and the toast `backlog-report collapsed 2 report log entries of BACK-1 into its final summary.`;
  - a Final Summary with `Report log, collapsed by backlog-report: 2 reports` and the bullets "One — a & b" and "Two" on lines of their own;
  - in the log, a `where.exe with 1 args` line, then `node with` lines, the last with 8 args.

- [ ] **F2.4. End. In Claude**

  ```text
  /exit
  ```

### F3. Volta

Scratch project `C:\temp\v041-f3`. Use a **CLI terminal** and a **Claude terminal**.

- [ ] **F3.0. Install and set up. CLI terminal**

  ```powershell
  $V = 'C:\temp\v041-volta'
  New-Item -ItemType Directory -Force "$V\app", "$V\home" | Out-Null
  if (-not (Test-Path "$V\app\volta.exe")) {
    gh release download v2.0.2 --repo volta-cli/volta --pattern volta-2.0.2-windows.zip --dir $V --clobber
    Expand-Archive "$V\volta-2.0.2-windows.zip" "$V\app" -Force
  }
  $env:VOLTA_HOME = "$V\home"
  $env:PATH = "$V\home\bin;$V\app;$env:PATH"
  volta install node@24
  volta install backlog.md@2.1.1
  & "$V\home\bin\backlog.cmd" --version
  $R = 'C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  $P = 'C:\temp\v041-f3'
  git -C $R checkout claude/admiring-rubin-hipbum
  git -C $R pull
  claude --version
  if (-not (Test-Path C:\temp\backlog-211\node_modules\backlog.md\cli.js)) { npm install -g backlog.md@2.1.1 --prefix C:\temp\backlog-211 }
  function b { node C:\temp\backlog-211\node_modules\backlog.md\cli.js @args }
  b --version
  if (Test-Path $P) { Remove-Item -Recurse -Force $P }
  New-Item -ItemType Directory "$P\.claude" | Out-Null
  Set-Location $P
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeF3 --defaults --task-prefix back
  b task create "Install check" --ac "Only"
  b task edit BACK-1 -s "In Progress"
  @{ env = @{ PATH = "C:\temp\v041-volta\home\bin;C:\temp\v041-volta\app;$env:PATH"; VOLTA_HOME = 'C:\temp\v041-volta\home' } } | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 .claude\settings.local.json
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  *Git Bash:*

  ```bash
  mkdir -p /c/temp/v041-volta/app /c/temp/v041-volta/home
  if [ ! -f /c/temp/v041-volta/app/volta.exe ]; then
    gh release download v2.0.2 --repo volta-cli/volta --pattern volta-2.0.2-windows.zip --dir 'C:\temp\v041-volta' --clobber
    unzip -o /c/temp/v041-volta/volta-2.0.2-windows.zip -d /c/temp/v041-volta/app
  fi
  export VOLTA_HOME='C:\temp\v041-volta\home'
  export PATH="/c/temp/v041-volta/home/bin:/c/temp/v041-volta/app:$PATH"
  volta install node@24
  volta install backlog.md@2.1.1
  /c/temp/v041-volta/home/bin/backlog --version
  export MSYS_NO_PATHCONV=1
  R='C:\Users\Shady\source\repos\Shade666\Backlog-Report'
  git -C "$R" checkout claude/admiring-rubin-hipbum
  git -C "$R" pull
  claude --version
  [ -f /c/temp/backlog-211/node_modules/backlog.md/cli.js ] || npm install -g backlog.md@2.1.1 --prefix 'C:\temp\backlog-211'
  b() { node C:/temp/backlog-211/node_modules/backlog.md/cli.js "$@"; }
  b --version
  rm -rf /c/temp/v041-f3; mkdir -p /c/temp/v041-f3/.claude; cd /c/temp/v041-f3
  git init -q
  git commit -q --allow-empty -m init
  b init SmokeF3 --defaults --task-prefix back
  b task create "Install check" --ac "Only"
  b task edit BACK-1 -s "In Progress"
  node -e "require('fs').writeFileSync('.claude/settings.local.json',JSON.stringify({env:{PATH:process.argv[1]+process.env.PATH,VOLTA_HOME:'C:/temp/v041-volta/home'}},null,2))" 'C:\temp\v041-volta\home\bin;C:\temp\v041-volta\app;'
  git add -A
  git commit -q -m "Smoke project"
  b task list --plain
  ```

  This downloads Volta 2.0.2 from its GitHub releases; it needs `gh`, signed in. Volta is unpacked, not installed. Expect: `2.1.1` from the Volta install. The last line lists BACK-1 In Progress.

- [ ] **F3.1. Start Claude with a debug log. Claude terminal**

  ```powershell
  Set-Location C:\temp\v041-f3
  Remove-Item C:\temp\v041-f3.log -ErrorAction SilentlyContinue
  claude --debug-file C:\temp\v041-f3.log --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
  ```

  In Claude:

  ```text
  Run the shell commands backlog --version and where.exe backlog.cmd, and reply with their output only.
  ```

  Expect: the version, and a first path in `C:\temp\v041-volta\home\bin`.

- [ ] **F3.2. Two reports. In Claude**

  ```text
  Call report_progress with taskId BACK-1, state working, step "One", note "a & b". Then call it again with taskId BACK-1, state working, step "Two", checkAc [1]. Do nothing else.
  ```

  Expect: the pane at **1 / 1** with "Now: Two" and two log entries.

- [ ] **F3.3. Done. CLI terminal**

  ```powershell
  Set-Location C:\temp\v041-f3
  function b { node C:\temp\backlog-211\node_modules\backlog.md\cli.js @args }
  b task edit BACK-1 -s Done
  Start-Sleep 8
  b task BACK-1 --plain
  Select-String -Path C:\temp\v041-f3.log -Pattern 'backlog-report\): (where\.exe|node) with' | ForEach-Object Line
  ```

  *Git Bash:*

  ```bash
  export MSYS_NO_PATHCONV=1
  cd /c/temp/v041-f3
  b() { node C:/temp/backlog-211/node_modules/backlog.md/cli.js "$@"; }
  b task edit BACK-1 -s Done
  sleep 8
  b task BACK-1 --plain
  grep -E 'backlog-report\): (where\.exe|node) with' /c/temp/v041-f3.log
  ```

  Expect:
  - the Done card, and the toast `backlog-report collapsed 2 report log entries of BACK-1 into its final summary.`;
  - a Final Summary with `Report log, collapsed by backlog-report: 2 reports` and the bullets "One — a & b" and "Two" on lines of their own;
  - in the log, a `where.exe with 1 args` line, then `node with` lines, the last with 8 args.

- [ ] **F3.4. End. In Claude**

  ```text
  /exit
  ```

---

## Known behaviour (not failures)

- **Done with a Definition of Done item open:** 1.57.4 and 2.0.6 accept it; 2.1.0 and later refuse it.
- **"In progress for":** on 1.57.4 it counts from the first report; on 2.x from the move to In Progress.
- **A report within about 3 seconds of the move to Done:** the collapse writes nothing, and a toast says the log was left as it is.
- **Changes wait for the CLI:** with a remote that does not answer, a change can take 10 seconds or more to reach the pane.
- `Warning: remoteOperations is enabled but no git remotes are configured` in a scratch project comes from backlog.md 2.x.
- In a debug log, `backlog failed to start: EINVAL: a line end or Ctrl-Z cannot go through cmd.exe` before the `where.exe` line is expected.
- Git's `LF will be replaced by CRLF` warnings during set-up are harmless.

## If a check fails

1. Note the step (for example "B4") and what you saw, with a screenshot of the pane.
2. Repeat the section with a debug log. This example is for section B; change `v041-s2` to the section's folder:

   ```powershell
   Set-Location C:\temp\v041-s2
   claude --debug-file C:\temp\report-debug.log --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
   ```

3. Pick out the mod's lines, and keep the file:

   ```powershell
   Select-String -Path C:\temp\report-debug.log -Pattern 'backlog-report' | ForEach-Object Line
   ```

4. Record it on TASK-62, or on TASK-67 for section F, and do not merge. Edit the text first:

   ```powershell
   Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
   function b { node C:\temp\backlog-206\node_modules\backlog.md\cli.js @args }
   b --version
   b task edit TASK-62 --append-notes "Smoke B4 failed: what happened"
   ```

   Expect `2.0.6`. Use only this version in the repository: `b` above, not the global `backlog`.

## After the pass: release

Do these in order, in PowerShell. Merging, tagging and publishing are yours alone.

1. **Record the pass on the branch.**

   ```powershell
   Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
   function b { node C:\temp\backlog-206\node_modules\backlog.md\cli.js @args }
   git checkout claude/admiring-rubin-hipbum
   git pull
   b --version
   b task edit TASK-67 --check-ac 3 -s Done --append-notes "npm, pnpm and Volta installs checked by hand in real sessions on Windows (Manual-Checks.md, section F)."
   b task edit TASK-62 --check-ac 1 --check-ac 3 --append-notes "Smoke test passed on Windows: terminal on 1.57.4, 2.0.6 and 2.1.0, two sessions on 2.1.1, desktop app on the global 2.x (Manual-Checks.md, sections A to E)."
   git add backlog/tasks
   git commit -m "TASK-62, TASK-67: record the Windows smoke test"
   git push
   ```

   Expect: `2.0.6`, and both tasks updated.

2. **Check npm's latest backlog.md (TASK-62 AC 4).**

   ```powershell
   npm view backlog.md version
   ```

   Expect: `2.1.1`. **If it is newer, stop** and give Claude this prompt before you release:

   ```text
   npm's latest backlog.md is newer than 2.1.1, the newest version that v0.4.1 is tested with. Review it as decision-18 asks, on branch claude/admiring-rubin-hipbum: record its fixtures, compare them with 2.1.1, run the suites, and update the README and version.ts. Do not merge, tag or release.
   ```

   If it is 2.1.1, follow the README as a new user would. This updates your global CLI:

   ```powershell
   npm install -g backlog.md@2.1.1
   backlog --version
   $P = 'C:\temp\v041-readme'
   if (Test-Path $P) { Remove-Item -Recurse -Force $P }
   New-Item -ItemType Directory $P | Out-Null
   Set-Location $P
   git init -q
   git commit -q --allow-empty -m init
   backlog init Readme --defaults
   backlog task create "Follow the README" --ac "Only"
   backlog task edit TASK-1 -s "In Progress"
   claude --plugin-dir C:\Users\Shady\source\repos\Shade666\Backlog-Report
   ```

   In Claude:

   ```text
   /report
   ```

   Expect: `2.1.1`, and the pane shows "TASK-1 Follow the README". Type `/exit`, then:

   ```powershell
   Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
   function b { node C:\temp\backlog-206\node_modules\backlog.md\cli.js @args }
   b task edit TASK-62 --check-ac 4 --append-notes "npm latest is backlog.md 2.1.1 on the release day; installed by the README, the pane draws."
   git add backlog/tasks
   git commit -m "TASK-62: check npm latest on the release day"
   git push
   ```

3. **Read the PR, above all "Choices to check", then merge it.**

   ```powershell
   Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
   gh pr view claude/admiring-rubin-hipbum --web
   ```

   When you are content:

   ```powershell
   Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
   gh pr merge claude/admiring-rubin-hipbum --merge
   git checkout main
   git pull
   git log -1 --oneline
   Select-String -Path package.json -Pattern '"version"' | ForEach-Object Line
   ```

   Expect: the merge commit, and `"version": "0.4.1"`.

4. **Tag and publish.**

   ```powershell
   Set-Location C:\Users\Shady\source\repos\Shade666\Backlog-Report
   git tag -a v0.4.1 -m "v0.4.1"
   git push origin v0.4.1
   @'
   ## backlog-report v0.4.1

   Supports **backlog.md 2.1.x, 2.0.x and 1.57.4** (tested with 2.1.1, 2.1.0, 2.0.6, 2.0.0 and 1.57.4). Requires Claude Code 2.1.353 or later. This is the last release that supports backlog.md 1.x.

   To update: `claude plugin marketplace update backlog-report`, then `claude plugin update backlog-report@backlog-report`, then restart Claude Code.

   ### New
   - backlog.md 2.1.x works. v0.4.0 shows a version error on it.

   ### Fixed
   - Two sessions open on one project no longer write the report digest twice, and a collapse no longer overwrites a line that another program has just saved.
   - Colour codes and other control characters in a task or a CLI error no longer blank the pane.
   - A report below a code block in a list shows in the log.
   - A late answer from the CLI no longer replaces a newer one, and reads wait long enough for backlog.md's own `git fetch`.
   - `report_progress` and `/report` check the form of a task ID before they call the CLI.
   - On Windows, the lookup of the backlog CLI is stricter.
   - Install advice names a tested backlog.md version.
   '@ | Set-Content -Encoding utf8 C:\temp\v041-notes.md
   gh release create v0.4.1 --title "v0.4.1" --notes-file C:\temp\v041-notes.md --verify-tag
   ```

5. **Update your installed copy.**

   ```powershell
   claude plugin marketplace update backlog-report
   claude plugin update backlog-report@backlog-report
   claude plugin list
   ```

   Expect: one `backlog-report@backlog-report` entry, `Version: 0.4.1`, with no `Read from:` line. Restart Claude Code and the desktop app.

6. **Close TASK-62.**

   Open a new Claude session in the repository and paste:

   ```text
   backlog-report v0.4.1 is merged, tagged and published. On a new branch from main, with backlog.md 2.0.6 only: check that the tag v0.4.1 and the GitHub release exist, update CLAUDE.md to say that v0.4.1 is released, check TASK-62 AC 5, move TASK-62 to Done with a final summary, and open a PR. Do not merge it, and do not start v0.5 or post any outreach.
   ```

   The outreach tasks (TASK-45, TASK-47, TASK-49) are then free to start. Their texts are in Backlog doc-3.

## Cleanup

- [ ] **The installed copy reads from GitHub, and the repository has no stray changes.**

  ```powershell
  claude plugin marketplace list
  claude plugin list
  git -C C:\Users\Shady\source\repos\Shade666\Backlog-Report status --short
  ```

  Expect: `Source: GitHub (primeBeri/Backlog-Report)`, one `backlog-report@backlog-report` entry with no `Read from:` line, and nothing from `git status`. If `Read from:` still shows, run:

  ```powershell
  $f = "$HOME\.claude\settings.json"
  Copy-Item $f "$f.before-cleanup"
  node -e "const fs=require('fs'),f=process.argv[1],s=JSON.parse(fs.readFileSync(f,'utf8'));delete s.extraKnownMarketplaces['backlog-report'];fs.writeFileSync(f,JSON.stringify(s,null,2)+'\n')" $f
  claude plugin marketplace add primeBeri/Backlog-Report
  claude plugin marketplace list
  claude plugin list
  ```

- [ ] **Optional: remove the scratch folders.** This includes `C:\temp\v041`, where Claude kept its helper scripts and recordings, and the pnpm and Volta installs. Keep `C:\temp\backlog-206`: the repository uses it. `backlog-1`, `backlog-210` and `backlog-211` are useful for later checks. Close every Claude session in these folders first.

  ```powershell
  Set-Location C:\temp
  Get-ChildItem C:\temp -Filter 'v041*' | Remove-Item -Recurse -Force
  Get-ChildItem C:\temp | Select-Object Name
  ```
