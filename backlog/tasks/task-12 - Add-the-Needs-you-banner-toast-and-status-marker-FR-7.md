---
id: TASK-12
title: Add the Needs-you banner, toast and status marker (FR-7)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:49Z'
labels: []
milestone: m-0
dependencies:
  - TASK-10
  - TASK-11
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 12000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The user checks in between other work, so a blocked or waiting Claude must be obvious at a glance and announced once, not repeatedly. The state comes from the newest log entry, so it also works when Claude reports through the CLI directly.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Given state blocked or awaiting-approval with a note, a banner at the top of the pane shows the note
- [ ] #2 A toast fires once when the state changes to blocked or awaiting-approval, not on every refresh (release AC 3)
- [ ] #3 A status-line marker shows while the task needs the user
- [ ] #4 The next working report clears the banner and the marker
- [ ] #5 Mod tests cover banner, toast count and clearing
<!-- AC:END -->
