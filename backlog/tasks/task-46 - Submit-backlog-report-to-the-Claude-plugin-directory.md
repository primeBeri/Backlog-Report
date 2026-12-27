---
id: TASK-46
title: Submit backlog-report to the Claude plugin directory
status: To Do
assignee:
  - '@claude'
created_date: '2026-12-20T22:02:08Z'
updated_date: '2026-12-27T18:25:44Z'
field_updated_at:
  status: '2026-12-26T14:48:00.349Z'
  assignee: '2026-12-26T12:27:12.254Z'
  content: '2026-12-27T18:25:44.673Z'
labels:
  - outreach
milestone: m-5
dependencies:
  - TASK-44
  - TASK-62
references:
  - https://claude.com/docs/plugins/submit
  - https://code.claude.com/docs/en/plugins/mods
modified_files:
  - README.md
  - .claude-plugin/plugin.json
  - .claude-plugin/icon.png
  - .claude-plugin/icon.svg
priority: low
type: task
ordinal: 46000
workflow_history:
  - at: '2026-12-26T12:27:12Z'
    from: To Do
    status: In Progress
    checked: {ac: [1]}
  - at: '2026-12-26T14:48:00Z'
    from: In Progress
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Claude Code mods documentation names Anthropic's plugin directory as the way to share a mod. Submission goes through the developer portal (claude.ai/directory/manage, Submit new, Plugin bundle) from a public GitHub repository; the listing is built from plugin.json and the README, and review scans the newest commit of the tracked branch or tag, so it follows the v0.4.0 release and the README image. Requirements were taken from Anthropic's docs and a third-party guide on 2026-12-20: recheck them when picking this up.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 plugin.json description, keywords and the README read well as a directory listing before submission
- [ ] #2 The plugin is submitted for review from primeBeri/Backlog-Report at the v0.4.0 tag or main
- [ ] #3 The review outcome, and any feedback, is recorded in the notes; requested changes are fixed or split into follow-up tasks
- [ ] #4 If the listing goes live, the README Install section mentions installing from the directory
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Recheck the submission requirements
2. Polish plugin.json and the README for the listing
3. The user submits it (Manual-Checks.md)
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26: requirements reread at https://claude.com/docs/plugins/submit and the pre-submission checklist. Met: name, description, author, version, licence, a README over 40 words, under 512 files, every non-image file under 256 KiB. The README now says everything the mod runs and reads, as the checklist asks. Two things to know: (1) tests/fixtures/fixtures.generated.ts is 217 KiB, so one more recorded backlog.md version would pass the 256 KiB limit; (2) there is no icon, only a warning, but the listing takes an icon only at the first save or submission. Submit from main, not the v0.4.0 tag, which lacks the README image. Not read: the Software Directory Policy and the portal's own rules for hooks modules.

2026-12-26: icon added at the user's choice (version C: a window with a teal report pane): .claude-plugin/icon.png, 1024 px, with icon.svg as its source. It must be on main before the first save or submission.

2026-12-26: parked and moved out of m-3 at the user's decision. The portal's validation of main at 615d3b9 gave 7 blocking issues, 12 'will be refused' and 4 warnings; nothing was submitted for review as far as this task records. The deciding one: 'The directory accepts mods only from Verified organizations', and the user's is not one; its suggested fix (remove the modules entry) would remove the mod. The public docs read that day do not mention this rule. Verified status is requested in the developer portal (Submissions, Help and appeals, Request verified): it needs a paid plan and a proven domain, and Anthropic decides; cost, timescale and whether an individual qualifies are not stated. If it is granted, the work is: move the plugin into its own subfolder (tests, package.json, lockfile, scripts and CLAUDE.md are refused beside it); say in the README which exact commands run and what each hook does; and deal with the findings on commands not written as fixed text and on how the code passes $. Leave plugin.json's engines: the portal calls it unknown, but the plugins reference documents it. The mod still installs from its own marketplace.

2026-12-27: on hold until v0.4.1 is released (TASK-62), at the user's decision, because npm now installs backlog.md 2.1.0, which v0.4.0 refuses. The earlier reason for parking it still stands.
<!-- SECTION:NOTES:END -->
