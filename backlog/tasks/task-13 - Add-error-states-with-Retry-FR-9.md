---
id: TASK-13
title: Add error states with Retry (FR-9)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:49Z'
updated_date: '2026-12-19T00:21:23Z'
labels: []
milestone: m-0
dependencies:
  - TASK-8
  - TASK-9
  - TASK-10
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 13000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The mod depends on an external CLI, a Backlog.md project and a long-running watch process, and any of them can be missing or fail. The user needs a plain message and a way to recover without reloading the mod.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given no `backlog` on PATH, the pane shows an install hint pinning backlog.md 1.57.4 and a Retry button (release AC 6)
- [x] #2 Given no Backlog.md project, the pane shows a plain message and a Retry button
- [x] #3 Given the watch fails, the pane shows a plain message and a Retry button that restarts the watch
- [x] #4 Given an unknown schemaVersion, the pane shows a version error and draws no task data (release AC 7)
- [x] #5 Retry recovers to the normal pane once the cause is fixed, without reloading the mod
- [x] #6 Mod tests cover each error state
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Mod tests first (tests/errors.test.ts) on terminal and desktop: no backlog on PATH -> install hint pinning backlog.md 1.57.4 + Retry (release AC 6); no project -> plain message + Retry; watch fails -> message + Retry that restarts the watch; unknown schemaVersion (list or task) -> version error and no task data (release AC 7); Retry recovers once the cause is fixed, without a reload.
2. Pure: hooks/lib/error-copy.ts (title, lines, Retry for each error code), drawn by pane-tree.ts.
3. Adapter: the Retry button calls retry() (loading, refresh, restart the watch); a failed watch is forgotten so the next successful refresh from /report or the tool restarts it.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
7 mod tests in tests/errors.test.tsx on terminal and desktop (red then green): cli-missing with the 1.57.4 install hint, no-project with the CLI's own message, both unknown-schema paths (list and task), watch failure with Retry restarting the watch, Retry recovering from a missing CLI once it is installed, and the watch restarted by the next successful refresh.
Fake fix: a missing command is now refused with { deny } carrying the engine's ENOENT wording (a throwing test hook is skipped and looked like "no implementation").
Decision: every error state, the version error included, offers Retry; a failed watch is forgotten so /report or report_progress start a new one after any successful refresh.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added FR-9 error states. A pure errorCopy (hooks/lib/error-copy.ts) gives each failure a title, plain lines and a Retry button, drawn by pane-tree.ts: CLI missing (install hint pinning backlog.md 1.57.4), no Backlog.md project, watch failed, unsupported schemaVersion (no task data drawn) and other CLI failures. Retry shows loading, rebuilds the pane and restarts the watch, recovering without a reload once the cause is fixed; a successful refresh after a watch failure also restarts the watch. Release AC 6 and 7 are covered by mod tests; 90 tests pass; build passes.
<!-- SECTION:FINAL_SUMMARY:END -->
