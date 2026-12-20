---
updated_date: '2026-12-20T21:31:01Z'
id: decision-12
title: Stay a separate mod rather than a Report view in backlog-pane (TASK-26)
date: '2026-12-20T19:35:25Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
PRD open question 1: backlog-report shipped as its own mod because it was faster, but a "Report" view proposed upstream in backlog-pane (github.com/ezmg/backlog-pane) would avoid two panes. Evidence, re-checked 2026-12-20 with the GitHub API: backlog-pane's last push was 2026-11-09 and its latest release is v0.7.0 (2026-10-26). The review (section 3) found it tested on backlog.md 1.55.3 with schemaVersion 1, with no backlog.md 2.0 work, and with Jira and Redmine sync added, which this project lists as a non-goal. v0.3 now depends on things backlog-pane does not have: CLI version detection and schemaVersion 2 (decision-10), (project, id) workspace keys (decision-11), DoD, questions and workflowHistory, the write queue and the report log collapse (decision-7).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- backlog-report stays a separate mod. No upstream proposal is made, so no follow-up task is created.
- Coexistence stays as CLAUDE.md requires: no shared state, the command is `/report` (never `/backlog`), and the pane id and $.state keys are backlog-report's own.
- The question can be reopened if backlog-pane gains backlog.md 2.0 support and asks for a report view; nothing in v0.3 blocks a later port, since the pure modules take no engine calls.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Users who run both mods see two panes; each can be closed on its own.
- backlog-report keeps its own release pace and its 1.57.4 + 2.0 support, independent of backlog-pane's.
- Duplicate effort on reading the task list and task JSON, which both mods do through the CLI.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Propose a Report view upstream in backlog-pane: one pane, but blocked on backlog-pane's own 2.0 support, ties v0.3 to another project's review and release, and pulls in tracker sync this project does not want.
- Fork backlog-pane and add the view: two code bases to keep current, for the same result as a separate mod.
<!-- SECTION:ALTERNATIVES:END -->

