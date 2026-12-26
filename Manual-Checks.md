# Manual steps: putting backlog-report forward (after v0.4.0)

v0.4.0 is released. What is left in milestone m-3 needs your own accounts, so Claude prepared the texts and you send them. The sections can be done in any order, and section 1 is already done.

- **Written:** 2026-12-26. Replaces the v0.4 manual smoke test, which passed; it is still in the `v0.4.0` tag.
- **Terminal:** every command block is for PowerShell, in a terminal opened in this repository's folder.

| Section | Task | What you do |
| --- | --- | --- |
| 1 | – | Merge the line-endings fix (done 2026-12-26) |
| 2 | TASK-46 | Submit to the Claude plugin directory |
| 3 | TASK-47 | Open an issue on Backlog.md |
| 4 | TASK-49 | Publish a post on DEV |
| 5 | TASK-45 | Look for the mod in the catalogue, from 2026-12-30 |
| 6 | – | Commit the task records |

TASK-48 (awesome-claude-code) is not here: nobody outside has starred or mentioned the mod yet, and that list asks for users first. It has left the milestone.

## 1. Merge the line-endings fix

Without it, `npm test` and `npm run build` fail in a new Windows clone, because Git gives the 2.0.6 recordings Windows line endings. The released mod is not affected.

- [x] Open https://github.com/primeBeri/Backlog-Report/pull/14, read the one-line change to `.gitattributes`, and merge it.
- [x] Update your copy:

  ```powershell
  git switch main
  git pull --ff-only origin main
  ```

## 2. Submit to the Claude plugin directory (TASK-46)

You need a paid Claude plan (Pro, Max or Ultra; on Team or Enterprise, an Owner account) with your GitHub account connected on claude.ai.

**Merge the icon first.** The listing takes its icon once, the first time the plugin is saved or submitted, so `.claude-plugin/icon.png` must be on `main` before you start. (`icon.svg` beside it is the source drawing; the directory does not accept SVG.)

- [ ] Open https://github.com/primeBeri/Backlog-Report/blob/main/.claude-plugin/icon.png and check that it shows a window with a teal pane. If the page is not found, merge the icon pull request first.
- [ ] Open https://claude.ai/directory/manage and select **Submit new**, then **Plugin bundle**.
- [ ] **Source** step. Fill in the fields and select **Validate**:

  | Field | Value |
  | --- | --- |
  | Repository | `primeBeri/Backlog-Report` |
  | Plugin path (optional) | leave empty |
  | Branch or tag (optional) | `main` |

  Use `main`, not `v0.4.0`: the README image and the "What it can access" section came after the tag.
- [ ] Read the validation result. A warning about CLAUDE.md at the plugin root is expected. A warning about a missing icon is not: stop there, without saving, and merge the icon first. If anything **blocks**, stop, copy the message and give it to Claude.
- [ ] **Listing details** step. Check that the description starts "See what Claude is doing on your Backlog.md task" and that the README is shown.
- [ ] **Data handling** step. The form's exact wording was not available, so match these answers to its four questions:

  | Question about | Answer |
  | --- | --- |
  | Reading or storing personal data | No. It shows and writes progress notes in the user's own Backlog.md task files, on their own computer |
  | Sending data to other services | No. The mod makes no network requests |
  | How long data is kept | The mod keeps nothing after the session. Its log lines stay in the user's own task files until they remove them |
  | Intended for people under 18 | No. It is a tool for software developers |

- [ ] **Compliance** step. Enter the email address where Anthropic can reach you. Read the four acknowledgements yourself, with the policies they link to, before you select them: Claude has not seen them.
- [ ] **Review and submit** step. Under **How new versions reach the directory**, choose **Scheduled check only**, which needs no access to your repository settings. Leave **Auto-publish passing versions** off. Select **Submit for review**.
- [ ] Record it. Copy the plugin's page address from the browser, then run this and paste the address when asked:

  ```powershell
  $url = Read-Host "Address of the plugin's page"
  backlog task edit TASK-46 --check-ac 2 --append-notes "Submitted to the Claude plugin directory from main on $(Get-Date -Format yyyy-MM-dd): $url"
  ```

- [ ] When the review answers, paste its outcome on one line:

  ```powershell
  $outcome = Read-Host "Review outcome and feedback"
  backlog task edit TASK-46 --append-notes "Directory review, $(Get-Date -Format yyyy-MM-dd): $outcome"
  ```

  Then ask Claude to finish TASK-46: it fixes or splits off any changes asked for, and adds the directory to the README's Install section if the listing goes live. If the version passed, select **Publish** on the plugin's page.

## 3. Ask Backlog.md to list the mod (TASK-47)

Two similar requests (#1187 and #1210) have been open since November with no reply, so an answer may take a long time or never come. Open one issue only, and no pull request unless the maintainer agrees.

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
  - It works with Backlog.md 2.0 (tested with 2.0.0 and 2.0.6), including workspaces and task questions, and with 1.57.4. It does not use the MCP server.
  - The progress log goes into the task's implementation notes, so it stays in git with the task.
  - MIT licensed, and it makes no network requests.
  - Disclosure: I am the author, so this is self-promotion. If it doesn't fit the list, that's completely fine.

  Proposed line:

  - **Claude Code mod:** [backlog-report](https://github.com/primeBeri/Backlog-Report), a pane showing the task Claude is working on

  There is also [backlog-pane](https://github.com/ezmg/backlog-pane), a separate mod by another author that shows the whole board. I haven't asked its author, but the two work side by side if you would rather list both.

  If you agree, I'll open a README-only PR with a Backlog task, following CONTRIBUTING.md.
  ```

- [ ] Record it. Paste the issue's address when asked:

  ```powershell
  $url = Read-Host "Address of the issue"
  backlog task edit TASK-47 --check-ac 3 --append-notes "Issue opened on MrLesk/Backlog.md on $(Get-Date -Format yyyy-MM-dd): $url"
  ```

- [ ] When the maintainer answers, record it:

  ```powershell
  $answer = Read-Host "The maintainer's answer, in a line"
  backlog task edit TASK-47 --append-notes "Maintainer's answer, $(Get-Date -Format yyyy-MM-dd): $answer"
  ```

## 4. Publish the DEV post (TASK-49)

DEV's rules allow posts about your own work if they are useful in themselves and not mainly promotion, and they ask you to say when AI helped write one. Its AI guidelines also say AI-assisted articles should not promote the author's own program. The draft is therefore a short how-to and says both that you wrote the mod and that AI helped. **Rewrite it in your own words where you can**, and check that every sentence is true for you. The moderators decide what is acceptable.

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

  It needs Claude Code 2.1.353 or later and Backlog.md 1.57.4 or 2.x. The source is on [GitHub](https://github.com/primeBeri/Backlog-Report) under the MIT licence, and bug reports are welcome there.

  *Disclosure: I am the author of backlog-report, and I used AI to help write this post.*
  ```

- [ ] Select **Preview**, check that the image and the code show properly, then **Publish**.
- [ ] Record it. Paste the post's address when asked:

  ```powershell
  $url = Read-Host "Address of the post"
  backlog task edit TASK-49 --check-ac 2 --append-notes "Published on DEV on $(Get-Date -Format yyyy-MM-dd): $url"
  ```

- [ ] After about a week, ask Claude to turn any bug reports or requests in the comments into tasks and finish TASK-49.

## 5. Look for the mod in the catalogue (TASK-45)

The topics were added on 2026-12-26. The catalogue scans GitHub every few hours, but lists a new mod only when its maintainer merges that scan.

- [ ] On or after 2026-12-30, run:

  ```powershell
  $list = (Invoke-WebRequest https://mods.aidojo.si/mods.json).Content
  if ($list -match 'primeBeri/Backlog-Report') { 'Listed' } else { 'Not listed yet' }
  ```

- [ ] If it says **Listed**, ask Claude to check its access warnings and finish TASK-45. If not, look again a week later.

## 6. Commit the task records

The commands above change task files in this repository. After recording one or more links:

- [ ] Run:

  ```powershell
  $branch = "chore/outreach-$(Get-Date -Format yyyyMMdd-HHmm)"
  git switch -c $branch
  git add backlog
  git commit -m "Record the outreach links"
  git push -u origin $branch
  gh pr create --base main --fill
  ```

- [ ] Merge the pull request on GitHub, then return to `main`:

  ```powershell
  git switch main
  git pull --ff-only origin main
  ```
