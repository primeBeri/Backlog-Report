---
updated_date: '2026-12-28T02:10:09Z'
id: decision-8
title: >-
  Send multi-line edits to the CLI through node when its Windows cmd shim
  refuses them (TASK-21)
date: '2026-12-19T13:09:18Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The collapse edit (TASK-21) carries line ends: the kept notes keep their hand-written line breaks and the digest has several lines. On Windows npm installs `backlog` as a .cmd shim, and Claude Code refuses such an argument before it starts: "EINVAL: a line end or Ctrl-Z cannot go through cmd.exe" (seen live in C:\temp\report-smoke, 2026-12-19). backlog.md 1.57.4 takes multi-line values only as real newlines in the argument; it has no stdin or file input. Squeezing the notes onto one line or joining paragraphs with repeated --append-notes (which inserts blank lines) would change hand-written notes (TASK-21 AC #2).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Keep running `backlog` as before. Only when the engine refuses a call with that cmd.exe line-end error: find the shim with `where.exe $PATH:backlog` (PATH only, and never a shim that sits directly in the project folder: TASK-67, decision-15), take `<its folder>\node_modules\backlog.md\cli.js` (the file the npm shim itself runs), check that `node <cli.js> --version` answers exactly as `backlog --version`, and send the same argument array as `node <cli.js> ...`. The lookup runs once per module load. If any step fails, the original refusal is reported and nothing is written.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Still CLI-only: the same backlog.md CLI and its validation, minus the cmd.exe wrapper.
- Depends on the npm global layout (shim beside node_modules\backlog.md\cli.js) and on `node` being on PATH; other installs that use a .cmd shim fall back to the refusal (a toast, nothing written).
- v0.1 calls are unchanged: none of them carries a line end.
- Re-checked on backlog.md 2.0.0 for v0.3 (TASK-37, 2026-12-20): an npm global install into its own prefix has the same layout (`backlog.cmd` runs `node "%dp0%\node_modules\backlog.md\cli.js" %*`), `where.exe backlog` lists that `.cmd` first when its folder leads PATH, and `node <cli.js> --version` answers 2.0.0 exactly as the shim does. The rule needs no change for 2.x.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- One-line notes or paragraph-by-paragraph --append-notes: changes hand-written notes.
- Skip the collapse on Windows when notes hold a line break: the feature would rarely work on the platform it was built on.
- Always call node and cli.js on Windows: changes how every v0.1 call runs, for no gain.
- Run the PowerShell shim (backlog.ps1) through pwsh: the same path lookup, plus a dependency on pwsh.
<!-- SECTION:ALTERNATIVES:END -->

