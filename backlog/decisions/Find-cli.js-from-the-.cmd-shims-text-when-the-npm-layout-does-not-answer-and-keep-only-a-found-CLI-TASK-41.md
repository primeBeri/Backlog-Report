---
updated_date: '2026-12-28T02:10:09Z'
id: decision-15
title: >-
  Find cli.js from the .cmd shim's text when the npm layout does not answer, and
  keep only a found CLI (TASK-41)
date: '2026-12-20T22:50:36Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
decision-8 sends multi-line edits through `node <cli.js>` when the engine refuses a line end bound for cmd.exe, and finds cli.js only in the npm global layout (`<shim folder>\node_modules\backlog.md\cli.js`). pnpm, Volta and local installs put it elsewhere, so the collapse could not write on Windows there, and a failed lookup was kept for the whole session (review RB-5, RW-11). pnpm's shim names the script in its text (`"%~dp0\..\.pnpm\backlog.md@2.0.3\node_modules\backlog.md\cli.js"`, read from a real pnpm 10.29.1 local install). A Volta shim (`volta run %~n0 %*`) names no path; Volta keeps packages in `<VOLTA_HOME>\tools\image\packages\<name>` beside `<VOLTA_HOME>\bin`. Volta was not installed on the test machine.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- The npm layout is tried first, unchanged.
- If it does not answer, the backlog `.cmd` shim's text is read (`$.fs.read`; the shim, never a task file). Every quoted path to a `.js`, `.cjs` or `.mjs` file under a `backlog.md` folder is a candidate, with `%~dp0` and `%dp0%` replaced by the shim folder and `..` folded. A shim that names no such path but runs Volta gives `<shim folder>\..\tools\image\packages\backlog.md\node_modules\backlog.md\cli.js`.
- A candidate is used only if `node <candidate> --version` answers exactly as `backlog --version`, as before.
- A found CLI is kept for the module's life; a failed lookup is not kept, so the next refusal looks again. Callers at the same moment share one lookup.
- Only an install found through PATH counts (added by TASK-67, 2026-12-28). The lookup runs `where.exe $PATH:backlog`, because `where.exe backlog` looks in the folder it runs in before PATH (seen on Windows 11). A shim that sits directly in the session folder is passed over, even with that folder on PATH, and the next one on PATH is used. If the session folder is not known, nothing is looked up. An install inside the project whose own folder is on PATH, such as `node_modules\.bin`, still counts.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The collapse works on Windows behind pnpm shims and, if the Volta layout holds, behind Volta shims; a wrong guess fails the version check and writes nothing.
- A failed lookup costs a `where.exe`, a `backlog --version`, and one `node … --version` per candidate at each refused multi-line edit, which happens at most once per Done task.
- Amends decision-8 (its "lookup runs once per module load" and npm-only layout).
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Keep npm only: pnpm, Volta and local installs keep failing.
- Ask the user for the cli.js path in an option: works, but nobody sets it until it fails.
- Run the shim through PowerShell (`backlog.ps1`): rejected in decision-8 (adds a pwsh dependency).
<!-- SECTION:ALTERNATIVES:END -->

