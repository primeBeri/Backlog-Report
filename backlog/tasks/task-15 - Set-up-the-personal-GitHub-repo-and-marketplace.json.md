---
id: TASK-15
title: Set up the personal GitHub repo and marketplace.json
status: To Do
assignee: []
created_date: '2026-12-18T21:28:51Z'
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
- [ ] #1 The user has confirmed the repo name and visibility before it is created
- [ ] #2 A public repo under the user's account holds the code
- [ ] #3 marketplace.json lists backlog-report and installs it
- [ ] #4 The README gives the install steps, the pinned backlog.md 1.57.4 and the minimum Claude Code version
- [ ] #5 Installing from the marketplace works in a clean Claude Code
<!-- AC:END -->
