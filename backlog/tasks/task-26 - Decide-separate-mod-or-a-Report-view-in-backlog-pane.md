---
id: TASK-26
title: 'Decide: separate mod or a Report view in backlog-pane'
status: To Do
assignee: []
created_date: '2026-12-18T21:28:58Z'
updated_date: '2026-12-20T18:30:16Z'
labels: []
milestone: m-2
dependencies:
  - TASK-32
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - https://github.com/ezmg/backlog-pane
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: low
type: spike
ordinal: 26000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
PRD open question 1: shipping a separate mod was faster, but proposing a "Report" view upstream in backlog-pane would avoid two panes. Evidence from the review (section 3): upstream backlog-pane last pushed on 2026-11-09 (v0.7.0), was tested on backlog.md 1.55.3 with schemaVersion 1, has no 2.0 work, and has added Jira and Redmine sync, which is a non-goal here. The review leans towards staying a separate mod and suggests deciding early, once version detection lands, rather than after the DoD and workspace work.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The decision is recorded as a Backlog.md decision with context and alternatives
- [ ] #2 If the answer is upstream, a follow-up task for the proposal is created
<!-- AC:END -->
