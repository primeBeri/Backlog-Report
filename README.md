# backlog-report

A Claude Code mod that docks a **Task Report** pane beside the chat, showing the [Backlog.md](https://github.com/MrLesk/Backlog.md) task Claude is working on right now: acceptance criteria ticking off, the current step, a **Needs you** banner when Claude is blocked or waiting for your approval, and a running log. A status-line entry carries the same at a glance, and a finished task leaves a **Done** card with its final summary.

Everything the pane shows is read from, and written to, the Backlog.md task file through the `backlog` CLI. The report outlives the session, sits in git, and reads the same tomorrow as it did today. Drawing the pane makes no model calls.

It runs alongside [backlog-pane](https://github.com/ezmg/backlog-pane): its command is `/report`, never `/backlog`, and the two share no state.

## Requirements

- **Claude Code 2.1.353 or later.** The mods API is in early access; v0.2 was built and tested on 2.1.353, and `plugin.json` pins that as the minimum (`engines`).
- **backlog.md 1.57.4**, the CLI version this mod is tested against:

  ```sh
  npm install -g backlog.md@1.57.4
  ```

  Other versions may emit a different JSON `schemaVersion`. The pane then shows a version error instead of drawing wrong data.

  **backlog.md 2.0 is not supported yet.** It is npm's `latest`, so a plain `npm install -g backlog.md` installs it. Its JSON is at `schemaVersion: 2`, and the pane shows a version error. Its first command in a 1.x project, any `backlog` command, upgrades that project's files in place, so commit your Backlog.md projects before trying it.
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
- how long the task has been worked on, for example **In progress for 2h 05m** (see below for where the start comes from);
- the current step in one line, and the 5 newest log entries, newest first;
- **No report since 14:07: the report may be out of date.** under the current step once the newest report is 10 minutes old while the task is In Progress (it uses the date too, so it works across midnight). The next report clears it;
- a **Needs you** banner with the reason, a single toast and a status-line marker while Claude is blocked or awaiting approval. The next working report clears them.

The status line under the prompt shows one entry, for example `BACK-12 · 3/5 AC · Running tests` (a long step is cut short). While Claude needs you it shows the **Needs you** marker instead, and with no active task it is empty.

On mobile, and in the desktop app's small widget, the pane is compact: banner, header, current step and the stale-report hint.

### When a task is done

When the task the pane shows reaches its final status (Backlog.md marks it completed, whatever the status is called), the pane shows a **Done** card with the task's final summary, or "No final summary was written." It stays until another task becomes active, for the rest of the session: a new session starts from the In Progress tasks again. If other tasks are already In Progress, the pane moves on to one of them straight away.

When a task that was In Progress during the session reaches its final status, the mod also tidies its notes. It moves the log lines out of the implementation notes into a short digest appended to the final summary, in one `backlog task edit` call, and keeps every hand-written line (runs of blank lines left behind are squeezed to one):

```
Report log, collapsed by backlog-report: 5 reports from 2026-12-18 09:12 to 2026-12-18 14:07.
- Reading the auth module
- Form renders — added LoginForm component
- Running tests
- Needed you (blocked, 2026-12-18 14:05): CI needs a TEST_DB_URL secret
```

It happens once per move to Done, only after the CLI shows the task completed (the mod never moves a task itself), and a toast says so. The mod waits about 3 seconds after it sees the move, reads the task again, and writes nothing if the notes changed meanwhile (a toast says so). Turn it off with the `collapseLogOnDone` option. A report sent after the move stays in the notes. If you later replace the final summary with `--final-summary`, the digest goes with it; the original lines remain in git history.

The pane redraws whenever any task file changes (it keeps `backlog task list --json --watch` running), whether the change came from the tool, from Claude running the CLI itself, or from you editing the file.

### The log format

Each report is one line in the task's implementation notes, in local time:

```
- [2026-12-18 14:05] blocked · Running tests — CI needs a TEST_DB_URL secret
```

The format is `- [YYYY-MM-DD HH:MM] <state> · <step> — <note>`, where the state is `working`, `blocked`, `awaiting-approval` or `done`, and the note is optional. Only lines in this format appear in the log, so anything you write by hand in the notes is left alone. The one exception is the collapse on Done, which squeezes runs of blank lines.

### Errors

If the `backlog` command is not on PATH, the folder has no Backlog.md project, the watch stops, or the CLI answers with an unknown `schemaVersion`, the pane shows a plain message and a **Retry** button. Retry recovers without reloading the mod once the cause is fixed.

## Configure

| Option | Default | Meaning |
| --- | --- | --- |
| `inProgressStatus` | `In Progress` | The Backlog.md status that marks the task being worked on |
| `collapseLogOnDone` | `true` | Move a finished task's log lines into a digest in its final summary |

Set it in `/config`, or in settings under `pluginConfigs["backlog-report"].options`.

## Known differences in backlog.md 1.57.4

- Its JSON is at `schemaVersion: 1`, and the mod expects exactly that.
- It does **not** refuse moving a task to Done while acceptance criteria are open. Other refusals (an AC number that does not exist, an unknown task) reach Claude as the CLI's own error text. The log is collapsed only once the CLI shows the task completed.
- It has no `workflowHistory`. The elapsed time therefore counts from the first report of the current spell of work: the earliest log entry after the newest `done` entry. Time before Claude's first report is not counted, and a task moved back to To Do without a `done` report keeps its old start.
- It does not lock a task file while editing it, so two edits to one task at the same moment can lose one of them. The mod sends its own edits one at a time, and report_progress re-reads the task and tells Claude to report again if its line did not land, but an edit by someone else can still be lost. Don't have several agents report on the same task at once.
- backlog.md 2.0 does lock a task file: an edit made while another runs is refused with "being modified by another process". The mod retries its own edits a few times; if Claude's own move to Done is refused while a collapse runs, Claude should simply run it again.
- On Windows, npm installs `backlog` as a `.cmd` shim, which cannot take an argument with a line break. The collapse edit needs one, so when Claude Code refuses it the mod sends the same edit to the same CLI through `node` and the shim's own `cli.js`, after checking that both report the same version.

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
