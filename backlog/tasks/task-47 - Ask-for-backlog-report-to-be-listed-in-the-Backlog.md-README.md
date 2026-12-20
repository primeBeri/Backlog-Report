---
id: TASK-47
title: Ask for backlog-report to be listed in the Backlog.md README
status: To Do
assignee: []
created_date: '2026-12-20T22:02:23Z'
labels:
  - outreach
milestone: m-3
dependencies:
  - TASK-44
references:
  - https://github.com/MrLesk/Backlog.md
  - https://github.com/MrLesk/Backlog.md/issues/1187
  - https://github.com/MrLesk/Backlog.md/issues/1210
  - https://github.com/MrLesk/Backlog.md/blob/main/CONTRIBUTING.md
priority: low
type: task
ordinal: 47000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Backlog.md has no Discord, forum or GitHub Discussions: the maintainer declined a Discord in 2025 (MrLesk/Backlog.md#285) until there is more demand. The one place it points to community tools is the README, under Talks & Community, which after the 2.0 launch rewrite (2026-12-17) lists only the VS Code extension. Other authors ask to be added by opening an issue (#1187 Notewell, #1210 Orca sidebar plugin); on 2026-12-20 neither had a reply. CONTRIBUTING.md says a pull request comes only after a maintainer agrees in the issue. Points likely to matter to this maintainer: backlog-report uses only the CLI and its versioned JSON and never writes task files, supports 2.0 alongside 1.57.4, and does not depend on the MCP server 2.0 removed. backlog-pane (ezmg/backlog-pane) is a sibling Claude Code mod for Backlog.md, so a joint request for Claude Code mods may be stronger than one alone.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Before posting, the current README section and the state of #1187 and #1210 are checked, and the request is adjusted to whatever listing practice they show
- [ ] #2 A decision on whether to propose a joint entry with the backlog-pane author is recorded in the notes
- [ ] #3 One issue is opened on MrLesk/Backlog.md that discloses authorship, explains what the mod does and proposes a single README line
- [ ] #4 The issue link and the maintainer's answer are recorded in the notes; a pull request is opened only if the maintainer agrees
<!-- AC:END -->
