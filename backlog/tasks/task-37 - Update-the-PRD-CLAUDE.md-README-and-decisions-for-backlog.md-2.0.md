---
id: TASK-37
title: Update the PRD, CLAUDE.md, README and decisions for backlog.md 2.0
status: To Do
assignee: []
created_date: '2026-12-20T18:30:14Z'
labels: []
milestone: m-2
dependencies:
  - TASK-32
  - TASK-24
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
  - PRD Backlog Task Report pane for Claude Code.md
priority: medium
type: docs
ordinal: 37000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.3 changes the facts the docs state: two CLI versions instead of one, schemaVersion 1 or 2 matched to the major version, version-specific Done and --check-ac behaviour, --project on 2.x only, and the scope changes in decision-9 (FR-13 to Should, FR-14 rewritten for 2.0 workspaces, FR-15 added). Section 8 of the review lists the changes for the PRD, CLAUDE.md, the README, the 1.57.4 fixture README and the decisions. Release-critical for v0.3.0.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The PRD covers both CLI versions (facts, compatibility NFR, release AC 7, risks), FR-11 with workflowHistory, FR-13 as Should with checkDod, FR-14 rewritten for 2.0 workspaces and FR-15
- [ ] #2 CLAUDE.md states the new schemaVersion rule, the version-specific Done and --check-ac notes, the --project rule, both target CLI versions with a warning not to run 2.0 in this repo before its data moves, the fixture layout and the scope by release
- [ ] #3 The README lists the supported backlog.md versions and covers workspaces, archived tasks and the 2.0 edit lock
- [ ] #4 tests/fixtures/backlog-1.57.4/README.md marks its 1.57.4-only behaviours and links the 2.0.0 README
- [ ] #5 Every decision changed by v0.3 is amended or superseded, and decision-8 is noted as re-checked on 2.0.0
<!-- AC:END -->
