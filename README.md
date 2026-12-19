# backlog-report

A Claude Code mod that docks a **Task Report** pane beside the chat, showing the [Backlog.md](https://github.com/MrLesk/Backlog.md) task Claude is working on right now: acceptance criteria ticking off, the current step, a **Needs you** banner when Claude is blocked or waiting for your approval, and a running log.

Everything the pane shows is read from, and written to, the Backlog.md task file through the `backlog` CLI. The report outlives the session, sits in git, and reads the same tomorrow as it did today. Drawing the pane makes no model calls.

It runs alongside [backlog-pane](https://github.com/ezmg/backlog-pane): its command is `/report`, never `/backlog`, and the two share no state.

## Requirements

- **Claude Code 2.1.352 or later.** The mods API is in early access; this mod was built and tested on 2.1.352, and `plugin.json` pins that as the minimum (`engines`).
- **backlog.md 1.57.4**, the CLI version this mod is tested against:

  ```sh
  npm install -g backlog.md@1.57.4
  ```

  Other versions may emit a different JSON `schemaVersion`. The pane then shows a version error instead of drawing wrong data.
- A Backlog.md project (`backlog init`) in the folder where you run Claude Code.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install backlog-report --marketplace primeBeri/Backlog-Report
```

Answer `y` to add the marketplace, then pick a scope (user scope is the usual choice).

From a shell:

```sh
claude plugin install backlog-report --marketplace primeBeri/Backlog-Report
```

In the desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `primeBeri/Backlog-Report`, then **Add plugin**.

## Use

- **`/report`** opens the Task Report pane for the active task: the task in your **In Progress** status. If several are In Progress, it shows the one Claude last reported on (or that you named with `/report <id>`), otherwise the most recently updated. With none In Progress, the pane says so and names the command.
- **`/report BACK-12`** makes that task the active one.
- **`report_progress`** is a tool Claude calls at each milestone: when it starts a task, each time an acceptance criterion is met, when it is blocked or waiting for your approval, and when it finishes. A short system-prompt section tells it to. Each call makes a single `backlog task edit <id> [--check-ac N] --append-notes "<line>"` call, so Backlog.md's own validation applies. The first call in a session opens the pane.

The pane shows:

- the task ID, title, status and priority, and a progress bar of AC checked out of AC total (for example **3 / 5**);
- the current step in one line, and the 5 newest log entries, newest first;
- a **Needs you** banner with the reason, a single toast and a status-line marker while Claude is blocked or awaiting approval. The next working report clears them.

On mobile, and in the desktop app's small widget, the pane is compact: banner, header and current step.

The pane redraws whenever any task file changes (it keeps `backlog task list --json --watch` running), whether the change came from the tool, from Claude running the CLI itself, or from you editing the file.

### The log format

Each report is one line in the task's implementation notes, in local time:

```
- [2026-12-18 14:05] blocked · Running tests — CI needs a TEST_DB_URL secret
```

The format is `- [YYYY-MM-DD HH:MM] <state> · <step> — <note>`, where the state is `working`, `blocked`, `awaiting-approval` or `done`, and the note is optional. Only lines in this format appear in the log, so anything you write by hand in the notes is left alone.

### Errors

If the `backlog` command is not on PATH, the folder has no Backlog.md project, the watch stops, or the CLI answers with an unknown `schemaVersion`, the pane shows a plain message and a **Retry** button. Retry recovers without reloading the mod once the cause is fixed.

## Configure

| Option | Default | Meaning |
| --- | --- | --- |
| `inProgressStatus` | `In Progress` | The Backlog.md status that marks the task being worked on |

Set it in `/config`, or in settings under `pluginConfigs["backlog-report"].options`.

## Known differences in backlog.md 1.57.4

- Its JSON is at `schemaVersion: 1`, and the mod expects exactly that.
- It does **not** refuse moving a task to Done while acceptance criteria are open. Other refusals (an AC number that does not exist, an unknown task) reach Claude as the CLI's own error text.
- It has no `workflowHistory`, so time since a task started is not shown.

## Develop

```sh
npm install
npm run build   # fixtures check, tsc, adapter-boundary check, claude plugin validate
npm test        # claude plugin test . (unit and mod tests against a fake backlog CLI)
claude --plugin-dir .   # try it live in a Backlog.md project
```

The type check reads the Claude Code API declarations that Claude Code writes into `.claude-plugin/types/` when it loads the mod. They are not in this repository, so run `claude --plugin-dir .` here once before the first build; until then `npm run build` skips the type check with a warning.

The tests run with `claude plugin test` against recorded backlog 1.57.4 output (`tests/fixtures/backlog-1.57.4/`), so no real Backlog.md project is needed. `hooks/register.tsx` is the only module that touches the Claude Code mods API; everything under `hooks/lib/` is plain TypeScript.

## Licence

MIT. See [LICENSE](LICENSE).
