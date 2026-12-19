---
id: TASK-2
title: Record backlog CLI 1.57.4 JSON fixtures
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:42Z'
updated_date: '2026-12-19T00:21:21Z'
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
- [x] #1 Fixtures exist for `backlog task <id> --json` with a mix of checked and open AC, implementation notes holding both log lines and hand-written lines, and a workflowHistory
- [x] #2 Fixtures exist for `backlog task list --json` with 0, 1 and several tasks In Progress
- [x] #3 A recorded `task list --json --watch` stream holds at least two successive JSON values exactly as emitted
- [x] #4 A fixture with an unknown schemaVersion exists
- [x] #5 Stdout, stderr and exit code are recorded for: no Backlog.md project; `task edit` moving a task to Done while AC are open
- [x] #6 The fixtures folder states the CLI version they were recorded with
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Create a throwaway Backlog.md 1.57.4 project in the scratchpad with tasks covering checked/open AC, log + hand-written notes, workflowHistory.
2. Record task <id> --json and task list --json with 0, 1 and several In Progress tasks.
3. Record a raw task list --json --watch stream across two edits, byte for byte.
4. Record stdout/stderr/exit code for no-project and Done-with-open-AC.
5. Derive an unknown-schemaVersion fixture from a recorded one, and write a README naming the CLI version.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Recorded from a throwaway 1.57.4 project (prefix BACK) into tests/fixtures/backlog-1.57.4, with a README naming the version.
PRD differences found: (1) schemaVersion is 1, not 2: the user chose to expect 1 (decision-2, CLAUDE.md updated). (2) No workflowHistory exists in 1.57.4: the user chose to record the absence for AC 1; noted on TASK-18. (3) Done is NOT refused while AC are open (exit 0): recorded as-is for AC 5; refusals the CLI does make (AC index out of range, unknown task) are also recorded for the tool error path.
The watch emits complete pretty-printed JSON values (one initial + one per change), not one per line.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Recorded backlog.md 1.57.4 output into tests/fixtures/backlog-1.57.4: task <id> --json (mixed AC, notes with log, hand-written, malformed, unknown-state and no-note lines), task list --json with 0/1/several In Progress, a raw 3-value --watch stream, stdout/stderr/exit for no-project, Done-with-open-AC and other refusals, and derived unknown-schema fixtures. README states the CLI version. Found three PRD mismatches: schemaVersion is 1 (user chose to expect 1, decision-2, CLAUDE.md updated); no workflowHistory exists (absence recorded per the user's choice, noted on TASK-18, affects v0.2 FR-11 only); Done is accepted with open AC (exit 0), so error-path tests use the AC-out-of-range refusal. Follow-up: TASK-7 AC 3 text still says 'other than 2' and is read through decision-2.
<!-- SECTION:FINAL_SUMMARY:END -->
