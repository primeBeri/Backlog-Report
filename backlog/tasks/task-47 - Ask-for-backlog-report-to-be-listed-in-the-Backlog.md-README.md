---
id: TASK-47
title: Ask for backlog-report to be listed in the Backlog.md README
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-20T22:02:23Z'
updated_date: '2026-12-28T10:47:52Z'
field_updated_at:
  status: '2026-12-28T10:47:52.091Z'
  assignee: '2026-12-26T12:27:13.330Z'
  content: '2026-12-28T10:47:52.091Z'
labels:
  - outreach
milestone: m-5
dependencies:
  - TASK-44
  - TASK-62
references:
  - https://github.com/MrLesk/Backlog.md
  - https://github.com/MrLesk/Backlog.md/issues/1187
  - https://github.com/MrLesk/Backlog.md/issues/1210
  - https://github.com/MrLesk/Backlog.md/blob/main/CONTRIBUTING.md
documentation:
  - doc-3
priority: low
type: task
ordinal: 47000
workflow_history:
  - at: '2026-12-26T12:27:13Z'
    from: To Do
    status: In Progress
    checked: {ac: [1, 2]}
  - at: '2026-12-27T18:25:44Z'
    from: In Progress
    status: To Do
  - at: '2026-12-28T10:47:52Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Backlog.md has no Discord, forum or GitHub Discussions: the maintainer declined a Discord in 2025 (MrLesk/Backlog.md#285) until there is more demand. The one place it points to community tools is the README, under Talks & Community, which after the 2.0 launch rewrite (2026-12-17) lists only the VS Code extension. Other authors ask to be added by opening an issue (#1187 Notewell, #1210 Orca sidebar plugin); on 2026-12-20 neither had a reply. CONTRIBUTING.md says a pull request comes only after a maintainer agrees in the issue. Points likely to matter to this maintainer: backlog-report uses only the CLI and its versioned JSON and never writes task files, supports 2.0 alongside 1.57.4, and does not depend on the MCP server 2.0 removed. backlog-pane (ezmg/backlog-pane) is a sibling Claude Code mod for Backlog.md, so a joint request for Claude Code mods may be stronger than one alone.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Before posting, the current README section and the state of #1187 and #1210 are checked, and the request is adjusted to whatever listing practice they show
- [x] #2 A decision on whether to propose a joint entry with the backlog-pane author is recorded in the notes
- [ ] #3 One issue is opened on MrLesk/Backlog.md that discloses authorship, explains what the mod does and proposes a single README line
- [ ] #4 The issue link and the maintainer's answer are recorded in the notes; a pull request is opened only if the maintainer agrees
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Check the README section and the open requests
2. Decide on a joint entry
3. Draft the issue; the user posts it (Manual-Checks.md)
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26: the Backlog.md README's Talks & Community section lists two talks, the slides and one tool (the VS Code extension), each as a bold label, a colon and a link. #1187 (Notewell, 2026-11-06) and #1210 (Orca, 2026-11-15) are both open with no reply, so no listing practice has been set: each asks for one line, discloses authorship and offers a PR after agreement. The draft does the same in the section's current format, and a slow or missing answer is likely. Decision on a joint entry with backlog-pane: no. It would need the other author's agreement first, the open requests are one tool each, and the maintainer can judge one line more easily. The draft names backlog-pane as a separate mod so the maintainer can list both.

2026-12-27: on hold until v0.4.1 is released (TASK-62), at the user's decision, because npm now installs backlog.md 2.1.0, which v0.4.0 refuses. The drafted text is in Manual-Checks.md at commit b1266a8, in case the file is replaced by the v0.4.1 smoke test. Update its backlog.md versions before posting.

2026-12-27: leave backlog.md 1.57.4 out of the text when posting, as v0.4.1 is the last release that supports it (decision-18).

2026-12-28: the steps, and any text to post, are now in doc-3 (Outreach texts and steps), with the versions v0.4.1 was tested with. Manual-Checks.md holds the v0.4.1 smoke test.

2026-12-28, v0.4.1 released: rechecked before posting. The README section still lists one tool, #1187 and #1210 are open with no comments, blank issues are allowed, and CONTRIBUTING.md still wants a maintainer's agreement before a pull request. The text in doc-3 is ready; the user posts it or tells Claude to.
<!-- SECTION:NOTES:END -->
