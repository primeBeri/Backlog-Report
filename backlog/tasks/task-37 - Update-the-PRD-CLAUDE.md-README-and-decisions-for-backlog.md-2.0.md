---
id: TASK-37
title: Update the PRD, CLAUDE.md, README and decisions for backlog.md 2.0
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:14Z'
updated_date: '2026-12-20T21:31:31Z'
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
- [x] #1 The PRD covers both CLI versions (facts, compatibility NFR, release AC 7, risks), FR-11 with workflowHistory, FR-13 as Should with checkDod, FR-14 rewritten for 2.0 workspaces and FR-15
- [x] #2 CLAUDE.md states the new schemaVersion rule, the version-specific Done and --check-ac notes, the --project rule, both target CLI versions with a warning not to run 2.0 in this repo before its data moves, the fixture layout and the scope by release
- [x] #3 The README lists the supported backlog.md versions and covers workspaces, archived tasks and the 2.0 edit lock
- [x] #4 tests/fixtures/backlog-1.57.4/README.md marks its 1.57.4-only behaviours and links the 2.0.0 README
- [x] #5 Every decision changed by v0.3 is amended or superseded, and decision-8 is noted as re-checked on 2.0.0
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Follow review section 8: PRD (facts table for 1.57.4 / 2.0, FR-6, FR-13 to FR-15, as-built v0.3, NFRs CLI only, freshness, surfaces, compatibility, release AC 7, risks, open questions, milestones, sources); CLAUDE.md (status, fixtures, report_progress inputs, the authorised constraint changes, the --project and --check-ac rules, both target CLIs and the 2.x warning, scope by release, dual-version tests); README (versions, workspaces, archived tasks, questions, DoD, lock, version differences); 1.57.4 fixture README (1.57.4-only marks, link); decisions (3, 7, 8 amended here; 4, 6 amended and 10 to 12 added by their tasks; decision-2 linked as superseded by decision-10).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
decision-8 re-checked on 2.0.0 with the prefix install C:\temp\backlog-2: backlog.cmd runs node "%dp0%\node_modules\backlog.md\cli.js" %*, where.exe lists that .cmd first when its folder leads PATH, and node <cli.js> --version answers 2.0.0 like the shim. Links checked: MIGRATING-TO-2.0.md exists in MrLesk/Backlog.md. The Backlog workflow section of CLAUDE.md is left for TASK-38, as the review says. decision-2's status stays accepted until the user accepts decision-10 (link set). 379 tests pass; npm run build passes.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Docs match v0.3. The PRD has a 1.57.4 / 2.0 facts table, FR-13 and FR-14 as Should (FR-14 rewritten for 2.0 workspaces) and a new FR-15. It also has an as-built list for v0.3, the compatibility, CLI-only, freshness and surfaces NFRs, release AC 7 with the major-version match, new risks, settled open questions, milestones and sources. CLAUDE.md states the authorised schemaVersion rule, the version-specific Done and --check-ac notes, the --project rule and both target CLIs. It warns never to run 2.x in this repo before TASK-38, and gives the fixture layout, dual-version tests and scope by release. The README covers both versions, workspaces, archived tasks, questions, DoD, the lock and a per-version differences section. The 1.57.4 fixture README marks its 1.57.4-only behaviours. Decisions 3, 7 and 8 are amended here (decision-8 re-checked on 2.0.0); decisions 4 and 6 were amended, decisions 10 to 12 added, and decision-2 linked as superseded, by their tasks.

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:39.
- Docs updated — PRD, CLAUDE.md, README, fixture README, decisions 3/7/8

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:39.
- Docs updated — PRD, CLAUDE.md, README, fixture README, decisions 3/7/8
<!-- SECTION:FINAL_SUMMARY:END -->
