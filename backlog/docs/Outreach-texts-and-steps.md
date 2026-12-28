---
id: doc-3
title: Outreach texts and steps
created_date: '2026-12-28T02:14:26Z'
updated_date: '2026-12-28T10:47:51Z'
---
The texts and steps for putting backlog-report forward (milestone m-5): TASK-47, TASK-49 and TASK-45. They were in Manual-Checks.md until 2026-12-28 and moved here so that the v0.4.1 smoke test could take that file.

**Ready to send since v0.4.1 was released on 2026-12-28.** The versions in both texts are those v0.4.1 was tested with. They leave out backlog.md 1.x, because v0.4.1 is the last release that supports it (decision-18). `npm run check:versions` fails if they no longer match the tested versions, so run it again before you post. If npm has a newer backlog.md by then, check doc-2 first.

The posts go out under your own name, so Claude prepared the texts and you send them, or tell Claude to send one on GitHub for you. The sections can be done in any order. Whenever you have sent something, give Claude the link; Claude records it in the task.

| Section | Task | What you do |
| --- | --- | --- |
| 1 | TASK-47 | Open an issue on Backlog.md |
| 2 | TASK-49 | Publish a post on DEV |
| 3 | TASK-45 | Ask the catalogue to add the mod now, or wait for its queue |

TASK-46 (the Claude plugin directory) is parked: the directory accepts mods only from Verified organisations. TASK-48 (awesome-claude-code) has left the milestone: that list asks for users first.

## 1. Ask Backlog.md to list the mod (TASK-47)

Checked on 2026-12-28: the README section still lists one tool, the VS Code extension, and two similar requests (#1187 and #1210) have been open since November with no reply, so an answer may take a long time or never come. Open one issue only, and no pull request unless the maintainer agrees.

- [ ] Open https://github.com/MrLesk/Backlog.md/issues/new/choose. Pick a blank issue, or the feature request form if there is no blank one, and paste the text below into its main description field.
- [ ] Title:

  ```text
  Add backlog-report (Claude Code mod) to Talks & Community in the README
  ```

- [ ] Body:

  ```markdown
  Hi, and thank you for Backlog.md.

  I wrote backlog-report, a Claude Code mod that docks a pane beside the chat showing the Backlog.md task Claude is working on: acceptance criteria and Definition of Done progress, the current step, a "Needs you" banner when Claude is blocked or a task question is open, and a running log. Would you consider listing it under "Talks & Community" in the README?

  A few points that may help you decide:

  - It uses only the `backlog` CLI: the versioned `--json` output to read and `backlog task edit` to write. It never parses or writes task files itself, never changes a task's status and never passes `--force`.
  - It works with Backlog.md 2.1.x and 2.0.x (tested with 2.1.1 and 2.0.6), including workspaces and task questions. It does not use the MCP server.
  - The progress log goes into the task's implementation notes, so it stays in git with the task.
  - MIT licensed, and the mod itself makes no network requests.
  - Disclosure: I am the author, so this is self-promotion. If it doesn't fit the list, that's completely fine.

  Proposed line:

  - **Claude Code mod:** [backlog-report](https://github.com/primeBeri/Backlog-Report), a pane showing the task Claude is working on

  There is also [backlog-pane](https://github.com/ezmg/backlog-pane), a separate mod by another author that shows the whole board. I haven't asked its author, but the two work side by side if you would rather list both.

  If you agree, I'll open a README-only PR with a Backlog task, following CONTRIBUTING.md.
  ```

- [ ] Give Claude the issue's link, and the maintainer's answer when there is one.

## 2. Publish the DEV post (TASK-49)

DEV's rules allow posts about your own work if they are useful in themselves and not mainly promotion, and they ask you to say when AI helped write one. Its [AI guidelines](https://dev.to/guidelines-for-ai-assisted-articles-on-dev) (read again on 2026-12-28) also say that AI-assisted articles should not promote the author's own program. The draft is a short how-to and says both that you wrote the mod and that AI helped, but **posted as it stands it may still break that rule**, and moderators can hide it. The safe way is to use it as notes and write the post yourself; then drop "and I used AI to help write this post" only if that is true. Check that every sentence is true for you.

- [ ] Sign in at https://dev.to and open https://dev.to/new.
- [ ] Title:

  ```text
  Keep Claude Code's progress in the task file, not in the chat
  ```

- [ ] Tags: `claudecode`, `ai`, `productivity`, `opensource`
- [ ] Body:

  ```markdown
  When Claude Code works on a long task, its progress lives in the chat. Close the session and it is gone. Here is a small change that keeps it: make the agent report into the task itself.

  I use [Backlog.md](https://github.com/MrLesk/Backlog.md), which stores each task as a Markdown file in the repository, with acceptance criteria as checkboxes and a notes section. That gives an agent two good places to report:

  1. **Tick a criterion when it is met**, not all of them at the end: `backlog task edit BACK-12 --check-ac 1`.
  2. **Add one dated line at each milestone** to the notes: `backlog task edit BACK-12 --append-notes "Search box added; filters as you type"`.

  You can ask for this in your CLAUDE.md. The log is then in git beside the code, and the next session can read what the last one did.

  ## Seeing it while it happens

  I wanted to see those reports without opening the file, so I wrote **backlog-report**, a Claude Code mod that draws the current task in a pane beside the chat: criteria progress, the current step, a log, and a "Needs you" banner when Claude is blocked.

  ![The Task Report pane beside a Claude Code chat, with 2 of 3 acceptance criteria checked, the current step and four log entries](https://raw.githubusercontent.com/primeBeri/Backlog-Report/main/docs/task-report-pane.png)

  It gives Claude a tool for the two edits above and tells it when to report. It reads and writes only through the `backlog` CLI, and drawing the pane makes no model calls. To install it, in a Claude Code terminal session:

      /plugin install backlog-report --marketplace primeBeri/Backlog-Report

  It needs Claude Code 2.1.353 or later and Backlog.md 2.1.x or 2.0.x (`npm install -g backlog.md@2.1.1`). The source is on [GitHub](https://github.com/primeBeri/Backlog-Report) under the MIT licence, and bug reports are welcome there.

  *Disclosure: I am the author of backlog-report, and I used AI to help write this post.*
  ```

- [ ] Select **Preview**, check that the image and the code show properly, then **Publish**.
- [ ] Give Claude the post's link.
- [ ] After about a week, ask Claude to turn any bug reports or requests in the comments into tasks and finish TASK-49.

## 3. Get into the catalogue (TASK-45)

The topics have been on the repository since 2026-12-26 and the catalogue's scanner has found it. On 2026-12-28 it was not listed because it stood at place 18,406 of 21,270 in the scanner's list of repositories still to check (`data/discovery.json` in [the catalogue's repository](https://github.com/karanb192/awesome-claude-code-mods)). Nothing is wrong with the mod itself as far as that data shows. How long the queue takes is not known.

Choose one:

- **Ask for it now.** The catalogue's [contributing.md](https://github.com/karanb192/awesome-claude-code-mods/blob/main/contributing.md) accepts a pull request that adds one line, `primeBeri/Backlog-Report`, to `data/seeds.txt`, in alphabetical order ignoring case: not at the end of the file. First search https://mods.aidojo.si for the mod: if it is listed, no pull request is needed. A merged request is usually published the same day.
- **Wait.** Look again about once a week:

  ```powershell
  $list = (Invoke-WebRequest https://mods.aidojo.si/mods.json).Content
  if ($list -match 'primeBeri/Backlog-Report') { 'Listed' } else { 'Not listed yet' }
  ```

When it is listed, tell Claude, who checks its access warnings and finishes TASK-45.
