<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/lockup-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/lockup-light.svg">
    <img src="docs/lockup-light.svg" alt="backlog-report" width="380">
  </picture>
</p>

<p align="center">
  <strong>See what Claude is doing on your Backlog.md task.</strong><br>
  A Claude Code mod: progress, current step and "Needs you", in a pane beside the chat.
</p>

<p align="center">
  <a href="https://github.com/primeBeri/Backlog-Report/releases/latest"><img src="https://img.shields.io/github/v/release/primeBeri/Backlog-Report?color=008A93&label=release" alt="Latest release"></a>
  <a href="#requirements"><img src="https://img.shields.io/badge/Claude_Code-2.1.353%2B-008A93" alt="Claude Code 2.1.353 or later"></a>
  <a href="#tested-backlogmd-versions"><img src="https://img.shields.io/badge/backlog.md-1.57.4_%7C_2.0.x_%7C_2.1.x-008A93" alt="backlog.md 1.57.4, 2.0.x and 2.1.x"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-008A93" alt="MIT license"></a>
</p>

<p align="center">
  <code>/plugin install backlog-report --marketplace primeBeri/Backlog-Report</code>
</p>

<p align="center">
  <img src="docs/task-report-pane.png" alt="The Task Report pane beside a Claude Code chat in the desktop app: TASK-1 Add search to the product list, 2 of 3 acceptance criteria checked, the current step, a Definition of Done item and four log entries">
</p>

A Claude Code mod that docks a **Task Report** pane beside the chat, showing the [Backlog.md](https://github.com/MrLesk/Backlog.md) task Claude is working on right now: acceptance criteria ticking off, the current step, a **Needs you** banner when Claude is blocked or waiting for your approval, and a running log. A status-line entry carries the same at a glance, and a finished task leaves a **Done** card with its final summary.

Everything the pane shows is read from, and written to, the Backlog.md task file through the `backlog` CLI. The report outlives the session, sits in git, and reads the same tomorrow as it did today. Drawing the pane makes no model calls.

It runs alongside [backlog-pane](https://github.com/ezmg/backlog-pane): its command is `/report`, never `/backlog`, and the two share no state.

## Requirements

- **Claude Code 2.1.353 or later.** The mods API is in early access; v0.4.1 was tested on 2.1.358, and `plugin.json` pins 2.1.353 as the minimum (`engines`).
- **backlog.md 2.1.x, 2.0.x or 1.57.4.** Tested with **2.1.1**, **2.1.0**, **2.0.6**, **2.0.0** and **1.57.4** (see [Tested backlog.md versions](#tested-backlogmd-versions)). Name the version when you install, because a later backlog.md can change its JSON in a way this mod cannot read yet:

  ```sh
  npm install -g backlog.md@2.1.1    # the newest version this mod is tested with
  npm install -g backlog.md@1.57.4   # or the last 1.x
  ```

  The mod asks `backlog --version` once and expects the JSON `schemaVersion` that version emits: 1 from backlog.md 1.x, 2 from 2.0.x, 3 from 2.1.0 onward. Anything else shows a version error, with a version to install, instead of drawing wrong data.

  **v0.4.0 and earlier of this mod cannot read backlog.md 2.1.x.** Update the mod, or go back with `npm install -g backlog.md@2.0.6`. One exception when you go back: if a question on a task was given a second answer on 2.1.x, backlog.md 2.0.6 cannot read that task and leaves it out of its task list.

  **Commit your Backlog.md projects before you first run backlog.md 2.x in them.** Its first command in a 1.x project, any `backlog` command, upgrades that project's files in place. When the mod's own call is the one that upgrades, a toast quotes backlog.md's notice and asks you to review the change with `git status`.
- A Backlog.md project (`backlog init`) in the folder where you run Claude Code.

### Reads can contact your git remote (backlog.md 2.x)

The mod makes no network requests of its own, but backlog.md 2.x can run `git fetch origin` when it reads tasks, so that it can show tasks from other branches. If the remote does not answer, for example because a VPN has dropped, backlog.md gives up after 10 seconds and answers from what it fetched last. The mod waits up to 20 seconds; after that it keeps showing the task it last read and says that it may be out of date.

To stop backlog.md contacting the remote, run this in the project:

```sh
backlog config set remoteOperations false
```

This changes `backlog/config.yml`, which is normally committed, so it applies to everyone who works on the project.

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
- **`/report BACK-12`** pins that task: it shows while it is In Progress, or when no task is. The reply says if the id does not exist, or why the task is not shown. `/report 12` pins BACK-12, as the CLI reads it. If no task is In Progress, the newer of your pin and the task you were last working on wins.
- **`/report shop/BACK-12`** names a task in a backlog.md 2.x workspace project (`./BACK-12` for the workspace root's own project).
- **`report_progress`** is a tool Claude calls at each milestone: when it starts a task, each time an acceptance criterion (`checkAc`) or Definition of Done item (`checkDod`) is met, when it is blocked or waiting for your approval, and when it finishes. A short system-prompt section tells it to, and to report done only once the move to the final status has been accepted. Each call makes a single `backlog task edit <id> [--check-ac N …] [--check-dod N …] --append-notes "<line>"` call, so Backlog.md's own validation applies. The first call in a session opens the pane.

The pane shows:

- the task ID, title, status and priority, and a progress bar of AC checked out of AC total (for example **3 / 5**);
- how long the task has been worked on, for example **In progress for 2h 05m** (see below for where the start comes from);
- the current step in one line, and the 5 newest log entries, newest first;
- the task's **Definition of Done** as a second checklist (`[x]` / `[ ]`), when it has any;
- **No report since 14:07: the report may be out of date.** under the current step once the newest report is 10 minutes old while the task is In Progress (it uses the date too, so it works across midnight). The next report clears it;
- a **Needs you** banner with the reason, a single toast and a status-line marker while Claude is blocked or awaiting approval. The next working report clears them. On backlog.md 2.x an unanswered task question (`backlog task ask`) raises it too, with the oldest open question as the reason and one toast per question; answering it clears the banner. If a blocker and a question are both open, the newer one shows;
- an **Also needs you** line under the banner for each other task that Claude reported on in this session, that is still In Progress and that needs you by the same rules (blocked, awaiting approval, or an open question), for example `Also needs you · BACK-7 Fix the login form: blocked — CI needs a TEST_DB_URL secret`. Each raises one toast too. The pane still follows one task; only tasks Claude reported on are read (at most 5), so a session with one task makes no extra CLI call.

The status line under the prompt shows one entry, for example `BACK-12 · 3/5 AC · Running tests` (a long step is cut short). While Claude needs you it shows the **Needs you** marker instead, and with no active task it is empty.

On mobile, and in the desktop app's small widget, the pane is compact: banner, header, current step and the stale-report hint. There an error is one line with no Retry button, for example "The backlog CLI is not installed. Run /report to try again."

### Workspaces (backlog.md 2.x)

At a backlog.md 2.x workspace root, a task is named by its project and id, since the same id can exist in several projects. The pane reads and edits a task in its own project (`backlog --project <project> task …`), and its header and status line start with the project's name. Claude can pass `project` to `report_progress`. Without one, the mod uses the only project the task list shows the id in, or asks Claude to pass one. `/report <project>/<id>` names a task yourself. A plain project whose 2.0 upgrade kept an old `projects:` entry becomes such a root by accident; that works too, and its "Cannot read project …" warning is not shown as a toast. `--project` is never sent to backlog.md 1.x.

### When a task is done

When the task the pane shows reaches its final status (Backlog.md marks it completed, whatever the status is called), the pane shows a **Done** card with the task's final summary, or "No final summary was written." If Definition of Done items were left open, it says how many. backlog.md 1.57.4 and 2.0.x accept Done with them open; 2.1.0 refuses it unless `--force` is passed, which the mod never does. It stays until another task becomes active, for the rest of the session: a new session starts from the In Progress tasks again. If other tasks are already In Progress, the pane moves on to one of them straight away. backlog.md 2.x moves a task it archives into `completed/` and out of the task list. The pane then reads the task directly and marks the card **Archived: read-only**, and the mod writes nothing to it.

When a task that was In Progress during the session reaches its final status, the mod also tidies its notes. It moves the log lines out of the implementation notes into a short digest appended to the final summary, in one `backlog task edit` call, and keeps every hand-written line (runs of blank lines left behind are squeezed to one):

```
Report log, collapsed by backlog-report: 5 reports from 2026-12-18 09:12 to 2026-12-18 14:07.
- Reading the auth module
- Form renders — added LoginForm component
- Running tests
- Needed you (blocked, 2026-12-18 14:05): CI needs a TEST_DB_URL secret
```

It happens once per move to Done, only after the CLI shows the task completed (the mod never moves a task itself), and a toast says so. The mod waits about 3 seconds after it sees the move, reads the task again, and writes nothing if the notes changed meanwhile (a toast says so). From v0.4.1, if several sessions are open on the project, one of them does it and the others leave the task alone. An edit that another program makes in the fraction of a second between that last read and the write can still be lost. Turn it off with the `collapseLogOnDone` option. A report sent after the move stays in the notes. If you later replace the final summary with `--final-summary`, the digest goes with it; the original lines remain in git history. Log-format lines inside a fenced code block (` ``` ` or `~~~`) are not reports, so they stay where they are. If the task is reopened and finished again, the next digest is titled "Report log 2 (after the task was reopened)", and so on.

The pane redraws whenever the task list changes (it keeps `backlog task list --json --watch` running), whether the change came from the tool, from Claude running the CLI itself, or from you editing the file. The watch does not see every change: an edit to the notes alone, or a second edit within the same second, can leave it silent. So the mod also reads the shown task again about a second after each watch value, and checks the task file's modification time once a second for 5 minutes after each refresh or prompt; a change found that way redraws the pane within about 2 seconds. That check only reads the file's timestamp, never its contents. An archived task is not in the list, so a change to it shows at the next refresh.

### The log format

Each report is one line in the task's implementation notes, in local time:

```
- [2026-12-18 14:05] blocked · Running tests — CI needs a TEST_DB_URL secret
```

The format is `- [YYYY-MM-DD HH:MM] <state> · <step> — <note>`, where the state is `working`, `blocked`, `awaiting-approval` or `done`, and the note is optional. The first ` — ` (space, em dash, space) after the step starts the note, so the mod writes any ` — ` inside a step as ` - `. Only lines in this format appear in the log, and not inside a closed fenced code block, so anything you write by hand in the notes is left alone. The log follows the order of the lines in the file, newest last, not their timestamps, so a clock change cannot reorder it. The one exception is the collapse on Done, which squeezes runs of blank lines.

### Errors

If the `backlog` command is not on PATH, the folder has no Backlog.md project, the watch stops, the CLI does not answer within 20 seconds, or it is a version the mod does not support (or answers with a `schemaVersion` its version does not emit), the pane shows a plain message and a **Retry** button. If the CLI does not answer in time while a task is showing, the task stays, with a line that says it may be out of date. Retry asks the CLI for its version again and recovers without reloading the mod once the cause is fixed. In the compact layout the message is one line, and `/report` retries.

## What it can access

A mod is code that runs with your permissions, so this is everything backlog-report does outside its own pane:

- It **runs the `backlog` CLI** in your project: `--version`, `task list` (once and with `--watch`) and `task <id>` to read, and `task edit` to write a report or to collapse the log. On Windows, the collapse may use `where.exe` to find the `backlog` shim on PATH, then run the same CLI through `node`. It never uses a shim that sits directly in the project folder.
- It **reads** the shown task file's size and modification time, never its text. On Windows it may also read the text of the `backlog.cmd` shim to find the CLI's `cli.js`.
- It **adds** the `report_progress` tool, the `/report` command and a short system-prompt section that tells Claude when to report. It does not read or change your prompts, and it approves no tool calls.
- It makes **no network requests** and no model calls, and handles no credentials. What it writes goes into your own task files; the pane's state lasts for the session. From v0.4.1, while it collapses a log it also keeps one small entry in Claude Code's own storage for this mod (the task's id and an expiry time), so that two sessions do not collapse the same log. It removes the entry afterwards.

## Configure

| Option | Default | Meaning |
| --- | --- | --- |
| `inProgressStatus` | `In Progress` | The Backlog.md status that marks the task being worked on |
| `collapseLogOnDone` | `true` | Move a finished task's log lines into a digest in its final summary |

Set it in `/config`, or in settings under `pluginConfigs["backlog-report"].options`.

## Tested backlog.md versions

Each backlog.md release is checked for changes that affect this mod. A release that needs no change is added here as checked; one that does gets a Backlog task, and is listed once a release of the mod supports it.

| backlog.md | How it was checked | Result |
| --- | --- | --- |
| 1.57.4 | Recorded output in `tests/fixtures/`, run by the whole test suite on every build; manual smoke test before each release | Supported |
| 2.0.0 | As 1.57.4 | Supported |
| 2.0.1 | Not published on npm | – |
| 2.0.2, 2.0.3 | Release notes reviewed (2026-12-21): agent instruction files and packaging only | No change needed |
| 2.0.4 | Release notes reviewed; the fixture scenario recorded and compared with 2.0.0; the test suite run on the new recording (2026-12-21) | No change needed: it adds `isBlocked`, which the mod does not use yet |
| 2.0.5 | As 2.0.4 (2026-12-21) | No change needed: it adds `openQuestionCount`, which the mod does not need |
| 2.0.6 | As 1.57.4, from v0.4.0; its recorded output is the same as 2.0.5's (2026-12-26). The v0.4 manual smoke test ran on 2.0.3, with a headless check on 2.0.6 | Supported |
| 2.1.0 | As 1.57.4, from v0.4.1 (2026-12-27), with a headless check | Supported from v0.4.1 |
| 2.1.1 | As 1.57.4, from v0.4.1; recorded and compared with 2.1.0 (2026-12-28), with a headless check on Windows | Supported from v0.4.1: it adds a `revision` to each task, which the mod does not use yet |

v0.4.0 shows a version error on backlog.md 2.1.x, because its JSON changed to `schemaVersion: 3`. Other 1.x releases are accepted but not checked. A 3.x release shows a version error until a release of this mod supports it. The details of each review are in Backlog doc-2 (`backlog/docs/backlog.md-releases-reviewed.md`).

**Support policy:** the mod supports the current `schemaVersion` of Backlog.md's JSON and the one before it. It drops an older one only in a minor release such as v0.5, never in a patch. **v0.4.1 is the last release for backlog.md 1.x;** from v0.5 you will need 2.x.

## Differences between backlog.md versions

The full lists, with the recorded output, are in [tests/fixtures/backlog-1.57.4/README.md](tests/fixtures/backlog-1.57.4/README.md), [tests/fixtures/backlog-2.0.0/README.md](tests/fixtures/backlog-2.0.0/README.md), [tests/fixtures/backlog-2.0.6/README.md](tests/fixtures/backlog-2.0.6/README.md), [tests/fixtures/backlog-2.1.0/README.md](tests/fixtures/backlog-2.1.0/README.md) and [tests/fixtures/backlog-2.1.1/README.md](tests/fixtures/backlog-2.1.1/README.md).

### backlog.md 1.57.4

- Its JSON is at `schemaVersion: 1`.
- It does **not** refuse moving a task to Done while acceptance criteria are open. Other refusals (an AC number that does not exist, an unknown task) reach Claude as the CLI's own error text. The log is collapsed only once the CLI shows the task completed.
- `--check-ac 1,3` checks #1 only, so the mod sends one `--check-ac` per criterion (and one `--check-dod` per item).
- It has no `workflowHistory`. The elapsed time therefore counts from the first report of the current spell of work: the earliest log entry after the newest `done` entry. Time before Claude's first report is not counted, and a task moved back to To Do without a `done` report keeps its old start.
- It does not lock a task file while editing it, so two edits to one task at the same moment can lose one of them. The mod sends its own edits one at a time, and report_progress re-reads the task and tells Claude to report again if its line did not land, but an edit by someone else can still be lost. Don't have several agents report on the same task at once.
- It has no workspaces, and `task edit --project` sets a task field there, so the mod never sends `--project` to it.

### backlog.md 2.0

- Its JSON is at `schemaVersion: 2`, with task questions, `needsFeedback` and `workflowHistory`, which the pane uses (Needs you, elapsed time from the real move into In Progress).
- It refuses moving a task to Done while acceptance criteria are open, unless `--force` is passed. The mod never passes `--force`, and the prompt tells Claude not to unless you ask. It does **not** refuse Done with Definition of Done items open, which is why the Done card counts them.
- It locks a task file while editing it: an edit made while another runs is refused with "being modified by another process" and changes nothing. The mod retries its own edits a few times (from v0.4.1, a collapse reads the task again before each retry); if Claude's own move to Done is refused while a collapse runs, Claude should simply run it again.
- Its first command in a 1.x project upgrades the project's files. Commit first.
- Archived tasks leave the task list (see "When a task is done").

### backlog.md 2.1 (from v0.4.1 of this mod)

As 2.0, except:

- Its JSON is at `schemaVersion: 3`, and a question can have several answers. The first answer clears Needs you.
- It also refuses moving a task to Done while Definition of Done items are open, unless `--force` is passed. The mod never passes it. The Done card still counts items left open, for a task finished with `--force`.

### Every version on Windows

- npm installs `backlog` as a `.cmd` shim, which cannot take an argument with a line break. The collapse edit needs one, so when Claude Code refuses it the mod sends the same edit to the same CLI through `node` and the shim's own `cli.js`, after checking that both report the same version. Checked on 1.57.4 and 2.0.0. For a shim that another installer wrote (pnpm, Yarn, Volta and the like), the mod finds `cli.js` from the paths written in the shim itself; if none answers, the collapse edit fails with a message rather than guessing, and the next collapse looks again.

## Develop

```sh
npm install
npm run build   # fixtures and versions check, tsc, adapter-boundary check, claude plugin validate
npm test        # claude plugin test . (unit and mod tests against a fake backlog CLI)
claude --plugin-dir .   # try it live in a Backlog.md project
```

The type check reads the Claude Code API declarations that Claude Code writes into `.claude-plugin/types/` when it loads the mod. They are not in this repository, so run `claude --plugin-dir .` here once before the first build; until then `npm run build` skips the type check with a warning.

The tests run with `claude plugin test` against recorded backlog.md output (`tests/fixtures/backlog-1.57.4/`, `backlog-2.0.0/`, `backlog-2.0.6/`, `backlog-2.1.0/` and `backlog-2.1.1/`), so no real Backlog.md project is needed; the main suites run once per version. `scripts/record-fixtures.mjs` records a 2.x set in scratch projects (never in this repository). `hooks/register.tsx` is the only module that touches the Claude Code mods API; everything under `hooks/lib/` is plain TypeScript.

## Licence

MIT. See [LICENSE](LICENSE).
