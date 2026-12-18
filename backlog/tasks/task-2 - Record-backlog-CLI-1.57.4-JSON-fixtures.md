---
id: TASK-2
title: Record backlog CLI 1.57.4 JSON fixtures
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:42Z'
updated_date: '2026-12-18T23:31:27Z'
labels: []
milestone: m-0
dependencies: []
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - https://github.com/MrLesk/Backlog.md/blob/main/CLI-INSTRUCTIONS.md
priority: high
type: spike
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Tests must run against a fake `backlog` CLI that replays recorded JSON, so no real Backlog.md project is needed. The fixtures are the contract the parser, view model and watcher are written against, so they must come from the pinned CLI (1.57.4), not be hand-made. The watch stream emits complete replacement JSON values, not one value per line, and the fixtures must capture that.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Fixtures exist for `backlog task <id> --json` with a mix of checked and open AC, implementation notes holding both log lines and hand-written lines, and a workflowHistory
- [ ] #2 Fixtures exist for `backlog task list --json` with 0, 1 and several tasks In Progress
- [ ] #3 A recorded `task list --json --watch` stream holds at least two successive JSON values exactly as emitted
- [ ] #4 A fixture with an unknown schemaVersion exists
- [ ] #5 Stdout, stderr and exit code are recorded for: no Backlog.md project; `task edit` moving a task to Done while AC are open
- [ ] #6 The fixtures folder states the CLI version they were recorded with
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Create a throwaway Backlog.md 1.57.4 project in the scratchpad with tasks covering checked/open AC, log + hand-written notes, workflowHistory.
2. Record task <id> --json and task list --json with 0, 1 and several In Progress tasks.
3. Record a raw task list --json --watch stream across two edits, byte for byte.
4. Record stdout/stderr/exit code for no-project and Done-with-open-AC.
5. Derive an unknown-schemaVersion fixture from a recorded one, and write a README naming the CLI version.
<!-- SECTION:PLAN:END -->
