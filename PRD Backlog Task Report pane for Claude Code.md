# PRD: Backlog Task Report pane for Claude Code

Dec 18, 2026 · updated Dec 20, 2026 for v0.3 (backlog.md 1.57.4 and 2.0)

## Summary

Build **backlog-report**: a Claude Code mod that docks a focused report pane beside the chat. It shows the Backlog.md task Claude is working on right now: acceptance criteria ticking off, the current step, blockers, and a running log. Everything is read from and written to the Backlog.md task file, so the report outlives the session and sits in git.

No existing mod does this. [backlog-pane](https://github.com/ezmg/backlog-pane) is a board for browsing and editing tasks. Progress mods such as [cc-progress](https://github.com/razorback16/cc-progress) and [ccprogress](https://github.com/amigoer/ccprogress) track the session, not a Backlog.md task, and lose their state when the session ends. The recommendation is a small, separate mod that runs alongside backlog-pane rather than a fork of it. v0.3 settled the upstream question: it stays a separate mod (decision-12).

## Problem and context

During long runs, the only way to know where Claude is up to is to scroll the conversation, which mixes tool output, reasoning and replies. The user already plans work in [Backlog.md](https://github.com/MrLesk/Backlog.md), where each task has a description, acceptance criteria (AC), an implementation plan, implementation notes and a final summary. Those fields already hold most of a good progress report, but nothing shows them live beside the chat while Claude works.

Useful facts from Backlog.md. v0.3 supports two CLI lines side by side (decision-9 D1): 1.57.4, and 2.0.x (npm's `latest` since 2026-12-19; tested with 2.0.0). Recorded in `tests/fixtures/backlog-1.57.4/` and `tests/fixtures/backlog-2.0.0/`. v0.4.1 adds 2.1.0, which differs from 2.0 in three ways: `schemaVersion` 3, `answers[]` in place of `answer` on a question, and Done with DoD items open refused unless `--force` (`tests/fixtures/backlog-2.1.0/`). 2.1.1 adds a `revision` to each task (`tests/fixtures/backlog-2.1.1/`):

| | backlog.md 1.57.4 | backlog.md 2.0.0 |
| --- | --- | --- |
| JSON `schemaVersion` | 1 | 2 |
| `task list --json --watch` | streams the full list again on each change | the same; at a workspace root each entry also carries `project`, `treePath` and `projectName` |
| `task <id> --json` | the task with AC, DoD items, notes and summary; no history | adds `questions[]`, `needsFeedback` and `workflowHistory` (status moves and checkbox changes, UTC to the second); a task archived after Done leaves the list but still reads, with `archived: true` |
| `--check-ac 1,3` | checks #1 only (one index per flag) | checks #1 and #3 |
| Move to Done with AC open | accepted | refused unless `--force` |
| Move to Done with DoD items open | accepted | accepted too, despite 2.0's docs |
| Two edits at once | no lock: one write can be lost | the second is refused ("being modified by another process") |
| Workspaces | none; global `--project` is an unknown option, and `task edit --project` sets a task field | global `--project <id>` before `task`; at a root, reads of an id in several projects and every bare `task edit` are refused without it |
| First command in a 1.x project | – | upgrades the project's files in place and says so on stderr |

The Backlog.md MCP server is removed in the 2.0 line, so the CLI is the integration point to build on, not MCP.

## Prior art and gap

Seven community mods cover parts of this, but none shows a live report on the active Backlog.md task. Each falls into one of two groups: Backlog.md boards (planning) or session progress (ephemeral).

| Mod | What it does | Backlog.md aware | Report survives the session | Gap for this need |
| --- | --- | --- | --- | --- |
| [backlog-pane](https://github.com/ezmg/backlog-pane) | Live kanban board in a side pane; edit tasks and AC; drafts a “Work on this task” prompt | Yes, via CLI and `--watch` | Yes (task files) | A board, not a report. No current-step view, no notes log. Its README lists “automatic sync when Claude finishes” and Definition of Done as not done yet |
| [cc-progress](https://github.com/razorback16/cc-progress) | Dashboard pane: session stats, model-written percent and ETA, running commands, alerts for loops and stalls | No | No | Not tied to a task; costs extra model calls to estimate progress |
| [ccprogress](https://github.com/amigoer/ccprogress) | Step checklist in the band above the prompt, plus a `/progress` pane | No | No | Its README says the Desktop app gained native task progress on 15 Oct 2026 |
| [task-progress-reporter](https://awesomeclaudeplugins.com/fdaniel98/task-progress-reporter) | Fixed in-chat report format with weighted points and blockers | No | In the transcript only | Reports are in the main conversation, the opposite of what is wanted |
| [ProgressCrabs](https://github.com/gkuba/ProgressCrabs) | Progress band plus a side pane of step bars | No | No | Session steps only |
| [taskline](https://github.com/pepperonas/taskline), [cc-progress-band](https://github.com/devkinetic/cc-progress-band) | Bars above the prompt, fed by JSON files | No | No | For scripts and jobs, not task reporting |
| [work-status](https://github.com/iftahs/claude-mods/pull/1) | Side pane of plan tasks and subagents | No | No | Open pull request, not released |

The gap is narrow: one task, shown as a report, kept in Backlog.md. That supports building a small mod that runs alongside backlog-pane rather than a new board.

## Goals and non-goals

The goal is that the user can tell, in under 5 seconds and without scrolling the chat, which task is active, how far it has got, and whether Claude needs them.

Goals:

1. One docked pane showing the active Backlog.md task as a report.
2. Progress taken from verifiable facts (AC checked out of AC total), not model guesses.
3. Every report entry written to the task file, so it is versioned in git and readable after the session.
4. A clear “needs you” state when Claude is blocked or waiting for approval.
5. No extra model calls and no token cost for drawing the pane.

Non-goals:

- A kanban board or task editing (backlog-pane does that).
- Syncing with Jira, Redmine or other trackers.
- Multi-agent dashboards, cost or usage meters.
- Estimating time to finish (ETA).

## Users and user stories

The primary user is a solo technical lead (for example a BIM manager writing C# tooling) who gives Claude long, multi-step tasks and checks in between other work.

1. As the user, I glance at the pane and see the active task’s ID, title, status and “3 of 5 criteria met”, so I know where we are.
2. As the user, I see the current step in one line and the last few log entries, so I can tell real progress from a loop.
3. As the user, I see a prominent “Needs you” banner, and get a toast, when Claude is blocked or waiting for plan approval.
4. As the user, I can open yesterday’s task file and read the same log, because it was written to implementation notes.
5. As Claude, I call one tool, `report_progress`, at each milestone; the mod updates the task file and the pane together.
6. As the user on mobile, I see a compact version with the same facts.

## Functional requirements

The Must rows make up the first release (v0.1); Should and Could rows follow in later releases.

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-1 | **Active task.** Pick the task in the configured “In Progress” status. If there are several, use the one last set by `report_progress` or `/report <id>`. If there are none, show an empty state that names the command. | Must |
| FR-2 | **Pane.** `/report` opens a docked pane titled “Task Report”. It also opens by itself the first time `report_progress` is called in a session. | Must |
| FR-3 | **Live data.** Read the task with `backlog task <id> --json`. Refresh when `backlog task list --json --watch` sends a change. Never parse the Markdown file directly. | Must |
| FR-4 | **Header.** Show the task ID, title, status and priority, and a progress bar of AC checked out of AC total (for example 3 / 5). | Must |
| FR-5 | **Current step and log.** Show the newest step in one line, and the 5 most recent log entries newest first, read from implementation notes. | Must |
| FR-6 | **`report_progress` tool.** Inputs: `taskId`, `step`, `note?`, `checkAc?` (AC numbers), `state` (working, blocked, awaiting-approval, done); v0.3 adds `checkDod?` (FR-13) and `project?` (FR-14). The tool writes through the CLI only: `--append-notes` with a timestamped line, plus one `--check-ac` per AC. | Must |
| FR-7 | **Needs you.** For the blocked or awaiting-approval state, show a banner at the top of the pane with the reason, a toast, and a status-line marker. The banner clears on the next working report. | Must |
| FR-8 | **Prompt guidance.** Add a short system-prompt section telling Claude to call `report_progress` when it starts a task, at each AC it meets, when it is blocked, and when it finishes. | Must |
| FR-9 | **Errors.** If the CLI is missing, there is no Backlog.md project, or the watch fails, show a plain message and a Retry button. | Must |
| FR-10 | **Status line.** Show one entry such as `BACK-12 · 3/5 AC · Running tests`. | Should |
| FR-11 | **Elapsed time.** Show the time since the task entered In Progress, from `workflowHistory`. | Should |
| FR-12 | **Done card.** When the task reaches the final status, show its final summary and keep it until the next task starts. | Should |
| FR-13 | **Definition of Done.** Show the task’s Definition of Done items as a second checklist, hidden when there are none. `report_progress` takes `checkDod` (one `--check-dod` per item in the same edit), and the Done card says how many DoD items were left open (possible on 1.57.4 and 2.0.x, and with `--force` on 2.1.0). | Should |
| FR-14 | **Workspaces.** Support backlog.md 2.x workspaces: a task is named by (project, id); reads and edits of a task in a project pass the global `--project <id>` before `task`, on 2.x only; `report_progress` takes `project`; `/report <project>/<id>` names a task in a project; the header and status line show the project name at a root. | Should |
| FR-15 | **Questions.** On backlog.md 2.x, an unanswered task question (`backlog task ask`) or `needsFeedback` raises Needs you, with the oldest unanswered question as the reason, one toast per question and the status marker. Answering clears it. Read-only: no extra CLI calls and no writes. | Should |

The log line format in implementation notes is `- [YYYY-MM-DD HH:MM] <state> · <step> — <note>`, in local time (for example `- [2026-12-18 14:05] working · Running tests`). Only lines in this format are shown in the log, so hand-written notes are left alone. The date is included from the first release so a log that spans several days can be ordered, and the parser never has to accept an older, undated format.

As built (v0.3), where the release differs from the rows above or adds to them:

- **FR-1.** With several In Progress, and no pin among them, the most recently updated task is shown. With none In Progress, the newer of the pin and the last active task wins (decision-9 D8, decision-6). `/report <id>` pins the CLI's own id (`/report 1` is BACK-1), says when an id does not exist, and says why an existing task is not shown. A pinned or last active task that left the list (2.x archives finished tasks) is read with `task <id> --json`; an archived Done task draws a read-only Done card.
- **FR-11.** On backlog.md 2.x the elapsed time counts from the newest `workflowHistory` move into In Progress. backlog.md 1.57.4 has no history, and a task migrated from 1.x has an empty one: there it counts from the first log entry of the current spell of work (the earliest entry after the newest `done` entry), so time before Claude's first report is not counted. See decision-4.
- **FR-12.** The Done card lasts for the rest of the session, not across sessions: the mod remembers the last active task in session state, and a new session starts from the In Progress tasks again. The final status is read from the CLI's completed flag, whatever the status is called. See decision-6. When a task is done, the report log moves into its final summary in one edit (decision-7).
- **FR-14.** Without a `project` input at a 2.x workspace root, `report_progress` uses the only project the task list shows the id in, or asks Claude to pass one. See decision-11.
- **FR-15.** A log blocker and a question together show one banner with the newer reason.

As built (v0.4):

- **FR-5.** The log is in file order: the last appended line is the current step, whatever its clock time; log-format lines inside code fences are not entries (decision-13).
- **FR-7.** Under the banner, one "Also needs you" line for each other task `report_progress` named this session that is still In Progress and needs the user, with one toast per reason. Only those tasks are read, at most 5 (decision-17).
- **FR-9.** In the compact layout an error is one line with no Retry button (decision-16).

## Non-functional requirements

- **Single source of truth.** Backlog.md task files hold all report data. The mod’s own state is only a cache, and rebuilding the pane from the CLI must give the same view.
- **CLI only.** All writes go through `backlog task edit`, as backlog-pane does, so Backlog.md’s own validation still applies (for example, an out-of-range AC number is refused; backlog.md 2.0 also refuses Done while AC are open, and 2.1.0 while DoD items are; 1.57.4 refuses neither). The mod never sets a task's status and never passes `--force`.
- **No token cost.** Drawing the pane makes no model calls. The only cost is the short prompt section and the tool calls Claude makes.
- **Freshness.** The pane updates within 2 seconds of a task file changing. The watch fires on changes to `task list --json`'s output, so a task that is not in the list (2.x archives finished tasks into `completed/`) is re-read only at the next refresh (a list change, `/report`, `report_progress` or Retry). Since v0.4 the shown task is also read again about 1.2 s after each watch value, and when a stat of its file shows a change (checked once a second for five minutes after activity), so a hand edit to the notes or a second edit in the same second reaches the pane (decision-14).
- **Surfaces.** The pane works in the terminal, the desktop app, VS Code and mobile. Mobile and the desktop widget show a compact layout: banner, header, current step and the stale-report hint; the DoD checklist and the log are left out, and the Done card still says how many DoD items are open. In the compact layout an error is one line of text with no Retry button, since clicks may not reach it there; `/report` rebuilds the pane and restarts the watch instead (v0.4, TASK-42).
- **Coexistence.** It runs alongside backlog-pane with no shared state and no conflicting commands (`/report`, not `/backlog`).
- **Compatibility.** It supports backlog.md 1.x (tested with 1.57.4), 2.0.x (tested with 2.0.0 and 2.0.6) and, from v0.4.1, 2.1.x (tested with 2.1.0 and 2.1.1). It asks `backlog --version` once, expects `schemaVersion` 1 from 1.x, 2 from 2.0.x and 3 from 2.1.0 onward, and shows a clear error on any other major or a mismatch, rather than drawing wrong data (decision-10). `--project` is sent to 2.x only (decision-11). From v0.4.1 it supports the current and the previous `schemaVersion`, and drops an older one only in a minor release: v0.5 drops backlog.md 1.x (decision-18).
- **Clean code.** Pure functions (a parser, a view-model builder, a command builder) are kept separate from the engine calls, so they can be tested without Claude Code.

## Architecture and data flow

The pane never trusts its own memory: it redraws from the task file, so a report written by the tool, by Claude running the CLI directly, or by a person editing the file all show the same way.

*Diagram: Every report goes through the CLI into the task file, then back to the pane (backlog-report data flow · 7 parts)*

The mod has three parts: a tool that turns reports into `backlog task edit` calls, a prompt section that tells Claude when to report, and a watcher that turns task JSON into the pane’s view model. Built with the Claude Code mods API (`$.tool.register`, `$.ui.open`, `$.ui.status`, `$.ui.toast`, `prompt.compose`, `$.process`), in TypeScript.

## Acceptance criteria and test strategy

Development is test-first: write a failing test for each acceptance criterion, make it pass, then refactor. Tests run with `claude plugin test` against a fake CLI that returns recorded JSON, so no real Backlog.md project is needed. The main suites run once against the recordings of each tested CLI version.

Release acceptance criteria (v0.1; criterion 7 as amended for v0.3):

- [ ] Given one task in In Progress, `/report` opens the pane showing its ID, title and “2 / 5” AC.
- [ ] Given `report_progress` with `checkAc: [3]`, the CLI receives `task edit <id> --check-ac 3 --append-notes "- [YYYY-MM-DD HH:MM] working · …"` and the pane shows 3 / 5 within 2 s.
- [ ] Given state `blocked` with a note, the banner shows the note and a toast fires once.
- [ ] Given a hand-written line in implementation notes, it does not appear in the log.
- [ ] Given Claude edits the task with the CLI directly (not the tool), the pane still updates through the watch.
- [ ] Given no `backlog` on PATH, the pane shows the install hint and a Retry button.
- [ ] Given JSON with an unknown `schemaVersion`, or one that does not match the CLI's version (1 for 1.x, 2 for 2.0.x, 3 for 2.1.0 onward), the pane shows a version error and draws no task data.
- [ ] With the mod and backlog-pane both loaded, both commands work and neither pane changes the other.

Test layers:

1. **Unit (pure).** `parseLog(notes)`, `toViewModel(taskJson)`, `buildEditArgs(report)`. These form most of the tests.
2. **Mod tests.** Render the pane from seeded state and check the tree; call the tool and check the CLI arguments sent to the fake process.
3. **Manual smoke test.** One real run on a sample Backlog.md project in the terminal and the desktop app before each release.

## Risks, open questions and milestones

| Risk | Effect | Mitigation |
| --- | --- | --- |
| Claude forgets to call `report_progress` | The pane goes stale | FR-8 prompt guidance; the watch still shows AC checked through the CLI; a “no report for 10 min” hint |
| Backlog.md 2.0 changes the JSON or CLI flags (occurred: 2.0.0, 2026-12-19) | The pane breaks | The `schemaVersion` check showed a version error instead of wrong data; v0.3 supports both lines, matched to the CLI's major version (decision-10), and the README names the tested versions |
| backlog.md 2.x upgrades a 1.x project on its first command | Task files change under the user, possibly in a repository they did not mean to touch | The mod toasts the upgrade notice once and asks the user to review it with git status; the README and the cli-missing message say to commit first |
| Claude asks with `backlog task ask` instead of reporting blocked | The question bypasses report_progress | FR-15 raises Needs you from the question itself; the prompt says not to report it again |
| The mods API is in early access | Breaking changes between Claude Code releases | Keep engine calls in one thin adapter; pin the minimum Claude Code version |
| Notes grow long on big tasks | Noise in the task file | One line per report; collapse old entries into the final summary when Done |
| Two edits to one task at the same moment (TASK-30) | On backlog.md 1.57.4, which has no file lock, one write is lost; on 2.0 the second edit is refused ("being modified by another process") | The mod sends its own edits one at a time and retries a locked edit up to 3 times; report_progress checks its line landed and asks Claude to report again if not; the collapse waits about 3 s, re-reads and writes nothing if the notes changed; since v0.4.1 one session at a time does it, and after a lock refusal it reads and plans again (TASK-56). An edit by another process that falls between that read and the write can still be lost on every version, and Claude may need to retry its own move to Done on 2.0 while a collapse runs |
| Overlap with the Desktop app’s native task progress | Duplicated information | Keep the pane task-centred and persistent, which native progress is not |

Open questions:

- [x] Build a separate mod, or propose it as a “Report” view inside backlog-pane? Settled in v0.3: a separate mod (decision-12).
- [x] Should the log go in implementation notes or in comments? Notes (decision-1).
- [x] Should a session be able to report on several in-progress tasks, for example with subagents? Settled in v0.4: one focused task, plus an "Also needs you" line for each other reported task that needs the user (TASK-25, decision-17, built as TASK-50).
- [ ] Where will it be hosted: a personal GitHub repo with a `marketplace.json`, or a work organisation?

Milestones:

1. **v0.1 (Must rows):** pane, the tool, the log, the Needs-you banner and errors. Built test-first. Released.
2. **v0.2 (Should rows FR-10 to FR-12):** status line, elapsed time, Done card, the stale-report hint and the log collapse, for backlog.md 1.57.4. Released.
3. **v0.3 (milestone m-2, “Backlog.md 2.0 support, DoD, workspaces”):** backlog.md 2.0 alongside 1.57.4, FR-13 Definition of Done, FR-14 2.0 workspaces, FR-15 questions, elapsed time from `workflowHistory`, and the hardening the 2.0 review asked for (decision-9).
4. **v0.4 (milestone m-3, “several tasks and polish”):** the several-tasks spike (TASK-25) and the low-severity polish from the review. Released.
5. **v0.4.1 (milestone m-4):** backlog.md 2.1.x and the urgent fixes from `Review-2026-12-27-v0.4.md`.
6. **v0.5 (milestone m-6, “collapsible sections and task details”):** the end of backlog.md 1.x support (decision-18), the remaining review fixes, then expand and collapse, a task detail view and a picker. Each feature adds its own requirement row when it is built.
7. **v0.6 (milestone m-7, “notifications and task context”):** opt-in notifications, ready tasks, subtasks and dependencies.

## Sources

- [Backlog.md README](https://github.com/MrLesk/Backlog.md) and [CLI reference](https://github.com/MrLesk/Backlog.md/blob/main/CLI-INSTRUCTIONS.md)
- [backlog.md on npm](https://www.npmjs.com/package/backlog.md) (`latest` 2.0.0 since 2026-12-19; 1.57.4 is the last 1.x)
- [Backlog.md MIGRATING-TO-2.0.md](https://github.com/MrLesk/Backlog.md/blob/main/MIGRATING-TO-2.0.md)
- The v0.2 to v0.3 review: `Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md` in this repository
- [backlog-pane](https://github.com/ezmg/backlog-pane)
- [cc-progress](https://github.com/razorback16/cc-progress)
- [ccprogress](https://github.com/amigoer/ccprogress)
- [task-progress-reporter](https://awesomeclaudeplugins.com/fdaniel98/task-progress-reporter)
- [ProgressCrabs](https://github.com/gkuba/ProgressCrabs), [taskline](https://github.com/pepperonas/taskline), [cc-progress-band](https://github.com/devkinetic/cc-progress-band), [work-status PR](https://github.com/iftahs/claude-mods/pull/1)
