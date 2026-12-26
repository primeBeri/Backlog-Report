---
id: doc-1
title: Mods API and test harness findings
created_date: '2026-12-18T23:33:25Z'
updated_date: '2026-12-20T22:53:37Z'
type: specification
---
# Mods API and test harness findings (TASK-1)

Confirmed on Claude Code 2.1.352 against the engine's own type declarations (`claude-code.d.ts` written by the plugin-authoring skill) and a throwaway spike mod run with `claude plugin validate` and `claude plugin test`. All six PRD calls exist; several have shapes that differ from the PRD's shorthand.

## Mod layout

- `.claude-plugin/plugin.json`: `name`, `version`, `description`, optional `types` (a `$.state` contract) and `engines: { "claude-code": ">=2.1.352" }` (ranges honoured from 2.1.323).
- `hooks/hooks.json`: `{ "modules": ["./register.tsx"] }`.
- `hooks/register.tsx` exports `register: Register = (on, options) => { ... }`. It may import other plugin files with static `import` (no `import()`, no Node, no DOM). JSX compiles against the global `h`.
- Every hook is `($, e, next)`. Types come from `import type { ... } from 'claude-code'` (empty at run time).

## The six calls the PRD names

| PRD name | Real shape (2.1.352) |
| --- | --- |
| `$.tool.register` | `await $.tool.register({ name, description, inputSchema, isDeferred })` resolves `{ tool, dispose }`; the tool is listed as `mcp__<plugin>__<name>`. It is served by a `tool.run` hook matched on `{ tool: 'mcp__backlog-report__report_progress' }` that returns `{ result }` (or `{ deny }` for an error). The tool's input fields are flat on `e` (`e.taskId`, not `e.input.taskId`). Register it in `session.start`. `isDeferred: false` puts the schema in the prompt. |
| `$.ui.open` | `await $.ui.open({ id, title })` resolves `{ isPlaced }` or `{ isPlaced: false, reason }`. The pane is drawn by `on('ui.render', { component: 'Pane', requestId: id }, ...)`, which returns a tree built from `$.ui.resolve(e)` (`Box`, `Text`, `Button`, `Progress`, ...). |
| `$.ui.status` | `$.ui.status(text \| undefined)`: one pinned status line per plugin under the prompt; `undefined` clears it. Synchronous, returns void. |
| `$.ui.toast` | `$.ui.toast(text, options?)`: a toast under the plugin's name, 4 s by default. Synchronous, returns void. |
| `prompt.compose` | An event, not a call: `on('prompt.compose', async ($, e, next) => { const r = await next(e); return { sections: [...r.sections, { id: 'backlog-report:guide', text, scope: 'session' }] } })`. The `id` is `<plugin>:<name>`; `session` sections come after every `shared` one. |
| `$.process` | `$.process.run(argv, { cwd, env, stdin, timeoutMs })` resolves `{ exitCode, stdout, stderr, isStdoutTruncated, isStderrTruncated }` (no shell; rejects if the command cannot start, which is how a missing `backlog` shows). `$.process.spawn({ argv, cwd })` is an async iterable of `{ stream, text }` chunks (text as written, not lines) that returns `{ code, signal }`; leaving the loop kills the child, and so does the module unloading. |

Other calls the mod needs: `$.command.register({ name, description, argumentHint })` in `session.start`, answered by `on('command.run', { command: 'report' }, ...)` returning `{ text }` (the typed arguments are `e.args`). `$.state` atoms (`atom`, `read`, `update` from `'claude-code'`) hold values the pane draws from; a read while drawing subscribes the pane, a write redraws it. The module may use `Date` and `Intl`; they run in the host's local time zone (the spike read `Europe/London`).

## Testing: `claude plugin test`

`claude plugin test <folder>` exists and runs every `*.test.ts` / `*.test.tsx` file. Tests import `test`, `expect`, `describe`, `mock` from `'claude-code/testing'`, and may import the plugin's own modules (pure functions included), so unit tests and mod tests share one runner.

There is no real process in a test ("no fs, network or process"), so a fake `backlog` **executable** cannot run. The equivalent, chosen here, is a fake `backlog` **CLI at the `$.process` boundary**: nothing sits beneath the plugin in a test, and the test's own hooks stand in for the engine. The fake answers by argv with recorded fixtures and records every argv it receives:

- `on('process.run', (_, e) => ({ value: { exitCode, stdout, stderr, isStdoutTruncated: false, isStderrTruncated: false } }))`; a stand-in for a call on `$` answers `{ value }` (or `{ deny }`).
- `on('process.spawn', async function* (_, e) { yield { stream: 'stdout', text }; return { value: { code: 0, signal: null } } })` replays the recorded watch stream, chunked however the test chooses.
- `ui.toast`, `ui.status`, `ui.open`, `command.register` and `tool.register` stand-ins answer `{ value: ... }` and can count calls.
- `await $.session.start({ cwd, surface, isInteractive })`, `$.command.run({ command, args })`, `$.tool.call({ tool, ...input })` and `$.prompt.compose(input)` drive the mod; `$.ui.mount({ plugin, component: 'Pane', requestId, surface, props })` renders the pane on a named surface and `find` / `press` act on it.
- A missing `backlog` is simulated by a `process.run` stand-in that throws, as the engine rejects when a command cannot start.

This keeps the PRD's intent (recorded JSON, no real Backlog.md project, CLI arguments asserted) with a different mechanism, so it is an adaptation within TASK-1, not a scope change.

## Mobile and compact layout

A `ui.render` hook reads `e.surface`, one of `terminal`, `desktop`, `vscode`, `mobile`. The pane draws the compact layout (header, banner, current step) when `e.surface === 'mobile'`. On the desktop app `e.props.placement === 'widget'` is also a small seat, and the compact layout is used there too. The spike rendered the same pane under `surface: 'mobile'` with `$.ui.mount`. The compact layout is the banner, header, current step and stale hint; since v0.4 (TASK-42) it draws an error as one line of text with no Retry button, because clicks may not reach a widget, and the line points to `/report`, which rebuilds the pane as Retry does.

## Minimum Claude Code version

2.1.352 is the build on which every call above was confirmed, and v0.1 pinned it. v0.2 was built and tested only on 2.1.353, so from v0.2 `plugin.json` pins `engines: { "claude-code": ">=2.1.353" }`, and the README says the same. Older builds were not tested.

## Real-session probe (headless, Windows)

Run with `claude -p "/spike" --plugin-dir <spike>` in a Backlog.md project on Windows 11, Claude Code 2.1.352:

- `$.process.run(['backlog', '--version'])` resolves exit 0 with `1.57.4`: the engine finds the npm `.cmd` shim on PATH, so argv needs no `cmd /c` and no `.cmd` suffix.
- A command that is not on PATH rejects with `HooksError: <plugin>: $.process.run(<cmd>) failed to start: ENOENT: Command '<cmd>' not found ...`. The CLI client treats a rejection that says `failed to start` or `ENOENT` as the CLI-missing error.
- In Git Bash, run headless slash commands with `MSYS_NO_PATHCONV=1`, or `/report` is rewritten into a path.
