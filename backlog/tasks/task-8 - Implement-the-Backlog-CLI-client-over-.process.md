---
id: TASK-8
title: Implement the Backlog CLI client over $.process
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:46Z'
updated_date: '2026-12-19T00:21:22Z'
labels: []
milestone: m-0
dependencies:
  - TASK-3
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - https://github.com/MrLesk/Backlog.md/blob/main/CLI-INSTRUCTIONS.md
priority: high
type: feature
ordinal: 8000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
All reads and writes go through the backlog CLI, and failures must reach the user as plain messages (FR-9) or reach Claude as tool errors (for example Done refused while AC are open). One client that classifies errors keeps that logic out of the pane and the tool.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 getTask(id), listTasks() and edit(args) run the backlog CLI through the adapter and return parsed JSON or the CLI output
- [x] #2 A missing `backlog` executable is reported as a CLI-missing error
- [x] #3 Running outside a Backlog.md project is reported as a no-project error
- [x] #4 Any other non-zero exit is reported with its stderr text intact
- [x] #5 Tests run against the fake CLI
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Failing tests in tests/backlog-client.test.ts against the fake CLI (its run method, recorded fixtures).
2. hooks/lib/backlog-client.ts over an injected run(argv) (the adapter passes $.process.run): getTask(id), listTasks(), edit(args), each giving { ok, value } or { ok: false, error }.
3. Classify: a rejection that says failed to start / ENOENT is cli-missing (seen in a real session, doc-1); exit != 0 with "No Backlog.md project found" is no-project; any other non-zero exit is failed with stderr intact; unparseable JSON is failed.
4. Wire the client into the adapter; AC 1 (through the adapter) is proved by the mod tests of TASK-10/11 before it is checked.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
8 tests in tests/backlog-client.test.ts against the fake CLI and recorded fixtures (red then green): getTask/listTasks/edit argv and results, cli-missing (engine's 'failed to start: ENOENT' wording), no-project (recorded 1.57.4 stderr), other non-zero exits keep stderr and exit code, non-JSON output and other run failures (e.g. a timeout) are 'failed'. AC 1's 'through the adapter' part is left unchecked until the adapter wiring is proved by the mod tests in TASK-10.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented the backlog CLI client (hooks/lib/backlog-client.ts) over an injected runner that the adapter fills with $.process.run: getTask, listTasks and edit return parsed JSON or stdout, and failures come back classified as cli-missing (the engine's 'failed to start: ENOENT'), no-project (1.57.4's stderr) or failed with stderr and exit code intact. 8 unit tests against the fake CLI plus the TASK-10 mod test showing the adapter runs task list, task <id> and the watch through $.process.
<!-- SECTION:FINAL_SUMMARY:END -->
