---
id: TASK-26
title: 'Decide: separate mod or a Report view in backlog-pane'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:58Z'
updated_date: '2026-12-20T21:31:28Z'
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
- [x] #1 The decision is recorded as a Backlog.md decision with context and alternatives
- [x] #2 If the answer is upstream, a follow-up task for the proposal is created
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Re-checked backlog-pane with the GitHub API on 2026-12-20: last push 2026-11-09, latest release v0.7.0 (2026-10-26), not archived. decision-12 (proposed): stay a separate mod. AC #2 needs no follow-up task, as the answer is not upstream.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Decided to stay a separate mod (decision-12, proposed). backlog-pane has had no push since 2026-11-09, has no backlog.md 2.0 work, and has added tracker sync, which is a non-goal here. v0.3 relies on version detection, workspaces, DoD, questions and the collapse, which backlog-pane does not have. Coexistence stays as CLAUDE.md sets it (/report, no shared state). No upstream proposal was made, so no follow-up task was created.

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:35.
- Decision recorded — decision-12 proposed: stay a separate mod
<!-- SECTION:FINAL_SUMMARY:END -->
