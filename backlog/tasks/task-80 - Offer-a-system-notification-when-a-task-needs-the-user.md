---
id: TASK-80
title: Offer a system notification when a task needs the user
status: To Do
assignee: []
created_date: '2026-12-27T18:25:42Z'
labels: []
milestone: m-7
dependencies:
  - TASK-79
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: feature
ordinal: 79000
workflow_history:
  - at: '2026-12-27T18:25:42Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review suggestion. A blocker raises a toast of about 4 seconds and a status line, both inside Claude Code, so a user working elsewhere can miss it. Claude Code may already notify when it waits for input, so this is off by default to avoid two notifications. The API behaviour was read from its declarations and not tried.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A setting, off by default, turns the notifications on
- [ ] #2 With it on, each new reason gives one notification, repeated refreshes give none, and it is withdrawn when the banner clears
- [ ] #3 A refused notification does not affect the pane
- [ ] #4 The PRD has a row for the feature
<!-- AC:END -->
