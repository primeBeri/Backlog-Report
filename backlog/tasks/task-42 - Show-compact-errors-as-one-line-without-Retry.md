---
id: TASK-42
title: Show compact errors as one line without Retry
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:48Z'
updated_date: '2026-12-20T22:54:08Z'
field_updated_at:
  status: '2026-12-20T22:54:02.508Z'
  assignee: '2026-12-20T22:51:02.602Z'
  content: '2026-12-20T22:54:08.368Z'
labels: []
milestone: m-3
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
documentation:
  - doc-1
decisions:
  - decision-16
modified_files:
  - hooks/lib/pane-tree.ts
  - hooks/lib/error-copy.ts
  - tests/compact.test.tsx
  - PRD Backlog Task Report pane for Claude Code.md
  - CLAUDE.md
priority: low
type: bug
ordinal: 42000
workflow_history:
  - at: '2026-12-20T22:51:02Z'
    from: To Do
    status: In Progress
  - at: '2026-12-20T22:53:54Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-20T22:54:02Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The compact (mobile and widget) layout shows a Retry button where clicks may not reach, and a stale-report hint that is outside the PRD's compact set of header, banner and current step (RB-13 in the review).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 In the compact layout an error is one line of text with no Retry button
- [x] #2 The compact layout shows only the header, the banner and the current step, or the PRD is amended to include the stale hint
- [x] #3 Pane tree tests cover the compact error and hint cases
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Check the PRD Surfaces NFR: it already lists the stale hint in the compact set (v0.3, TASK-37), so AC 2 is met by the PRD; keep the hint.
2. Failing pane-tree tests: compact errors for every code are one line with no Button; the full layout keeps Retry; the compact task view is banner, header, current step and hint only.
3. compactErrorLine and the compact branch in buildPaneTree.
4. Update the PRD sentence, doc-1, CLAUDE.md and error-copy.ts; record decision-16 (proposed).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The PRD Surfaces NFR already read "Mobile and the desktop widget show a compact layout: banner, header, current step and the stale-report hint"; only its "(planned for v0.4)" Retry sentence changed. Compact error line: "<title>. Run /report to try again.", wrap truncate-end. The stale hint is already hidden while Needs you shows (TASK-20). npm test 425 pass / 0 fail; npm run build exits 0.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The compact layout (mobile and the desktop widget) no longer draws a Retry button that may not take clicks.

- An error there is one line: "<error title>. Run /report to try again.", truncated to fit; /report rebuilds the pane and restarts the watch. The full layout keeps its lines and Retry.
- AC 2: the PRD Surfaces NFR already listed the stale hint in the compact set (amended in v0.3), so the hint stays; the PRD's "planned for v0.4" sentence, doc-1, CLAUDE.md and error-copy.ts now describe the one-line error.

Evidence: tests/compact.test.tsx (every error code compact vs full; compact task view is banner, header, current step and hint only; mobile and widget mounts on both fakes show one line and no Button, docked desktop keeps Retry); npm test 425 pass / 0 fail; npm run build exits 0. Decision-16 (proposed). Note: /report does not re-ask backlog --version as Retry does.

Report log, collapsed by backlog-report: 3 reports from 2026-12-20 22:51 to 2026-12-20 22:54.
- Reading the compact layout in pane-tree
- Compact errors one line, no Retry; docs updated — 425 pass / 0 fail; PRD already listed the stale hint, decision-16 proposed
- Done; committing

Report log, collapsed by backlog-report: 3 reports from 2026-12-20 22:51 to 2026-12-20 22:54.
- Reading the compact layout in pane-tree
- Compact errors one line, no Retry; docs updated — 425 pass / 0 fail; PRD already listed the stale hint, decision-16 proposed
- Done; committing
<!-- SECTION:FINAL_SUMMARY:END -->
