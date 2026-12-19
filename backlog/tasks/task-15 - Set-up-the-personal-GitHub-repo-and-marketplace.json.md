---
id: TASK-15
title: Set up the personal GitHub repo and marketplace.json
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:51Z'
updated_date: '2026-12-19T12:29:38Z'
labels: []
milestone: m-0
dependencies:
  - TASK-3
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: task
ordinal: 15000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The mod will be hosted in a public GitHub repo under the user's own account so it can be installed from a marketplace.json. Creating a public repo publishes the code, so the user must confirm before it is created.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The user has confirmed the repo name and visibility before it is created
- [x] #2 A public repo under the user's account holds the code
- [x] #3 marketplace.json lists backlog-report and installs it
- [x] #4 The README gives the install steps, the pinned backlog.md 1.57.4 and the minimum Claude Code version
- [x] #5 Installing from the marketplace works in a clean Claude Code
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. .claude-plugin/marketplace.json at the repo root listing backlog-report with source "./" (the repo is the plugin).
2. README.md for people installing the mod: what it does, install lines (/plugin install, shell, desktop), requirements (backlog.md 1.57.4 pinned, Claude Code >= 2.1.352), usage (/report, report_progress, log format, Needs you, errors), configuration, how it works, development commands, known 1.57.4 differences.
3. Verify: claude plugin validate reads the marketplace; install from the local folder marketplace in an isolated CLAUDE_CONFIG_DIR so the user's own setup is untouched.
4. Stop before AC 1, 2, 5: creating or publishing the GitHub repo waits for the user. Leave the task In Progress with that note.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Done: .claude-plugin/marketplace.json (marketplace "backlog-report", owner primeBeri, one plugin with source "./"), README.md (install lines for terminal, shell and desktop; backlog.md 1.57.4 pinned with its npm command; Claude Code >= 2.1.352; usage, log format, errors, config, 1.57.4 differences, development), plugin.json author/repository/keywords. claude plugin validate reads the marketplace and passes. Install check: in an isolated CLAUDE_CONFIG_DIR, `claude plugin marketplace add <repo folder>` then `claude plugin install backlog-report@backlog-report` succeeded and listed the plugin enabled (the user's own config untouched).
WAITING FOR THE USER: creating or publishing the public GitHub repo (AC 1, 2) and the clean install from GitHub (AC 5). The repo already has the remote https://github.com/primeBeri/Backlog-Report.git, which the README and marketplace assume; nothing was pushed. Please also confirm before publishing: (a) the MIT licence in plugin.json/README (no LICENSE file was added, as it needs your copyright line); (b) vendor/claude-code/index.d.ts, the vendored Claude Code 2.1.352 API declarations used for type-checking, which would become public with the repo.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16. (#3 and #4, as intended.)

2026-12-19: the user confirmed MIT. Added LICENSE (Copyright (c) 2026 primeBeri), 'license': 'MIT' in package.json, and a LICENSE link in the README. Before pushing, the user is deciding whether the vendored vendor/claude-code/index.d.ts may be published.

2026-12-19: the user chose to remove the vendored Claude Code declarations (vendor/claude-code/index.d.ts) before publishing. They are Anthropic's, carry no licence and are not open source. tsc now reads the copy Claude Code writes into the gitignored .claude-plugin/types/ on an interactive load. scripts/typecheck.mjs skips the check with a warning when that copy is missing. The unpushed history of feat/v0.1 was rewritten so the file never appears in it.

2026-12-19: published.
- The user confirmed the name primeBeri/Backlog-Report and public visibility (AC #1). The repo is public with MIT detected by GitHub. feat/v0.1 was pushed and merged into main as PR #1 (merge commit 9b1fe5e), with no vendor/ anywhere in the pushed history (AC #2).
- Clean install (AC #5): in an empty CLAUDE_CONFIG_DIR, 'claude plugin install backlog-report --marketplace primeBeri/Backlog-Report' cloned the marketplace and installed backlog-report 0.1.0, enabled at user scope. Then 'claude -p "/report"' in a scratch Backlog.md project printed 'Task Report: TASK-2 Second (1 / 2 AC).' The installer notes that inProgressStatus is not set; the mod uses its default 'In Progress'.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Published backlog-report as a public Claude Code marketplace at github.com/primeBeri/Backlog-Report.

- .claude-plugin/marketplace.json lists the plugin (source ./).
- The README gives the install steps for the CLI, the /plugin prompt and the desktop app, pins backlog.md 1.57.4 and states the minimum Claude Code version (2.1.352).
- MIT LICENSE, confirmed by the user.
- The vendored Claude Code API declarations were removed before publishing, and the unpushed history rewritten, because they are Anthropic's and carry no licence. tsc now reads the copy Claude Code writes into the gitignored .claude-plugin/types/, and the build skips the type check with a warning when it is missing.

Verified: merged as PR #1, and a clean install from GitHub in an empty config works, with /report drawing a real task.
Follow-up: a contributor's first build has no type check until they run 'claude --plugin-dir .' once.
<!-- SECTION:FINAL_SUMMARY:END -->
