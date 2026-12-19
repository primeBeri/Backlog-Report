---
id: TASK-12
title: Add the Needs-you banner, toast and status marker (FR-7)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:49Z'
updated_date: '2026-12-19T00:21:23Z'
labels: []
milestone: m-0
dependencies:
  - TASK-10
  - TASK-11
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 12000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The user checks in between other work, so a blocked or waiting Claude must be obvious at a glance and announced once, not repeatedly. The state comes from the newest log entry, so it also works when Claude reports through the CLI directly.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given state blocked or awaiting-approval with a note, a banner at the top of the pane shows the note
- [x] #2 A toast fires once when the state changes to blocked or awaiting-approval, not on every refresh (release AC 3)
- [x] #3 A status-line marker shows while the task needs the user
- [x] #4 The next working report clears the banner and the marker
- [x] #5 Mod tests cover banner, toast count and clearing
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Fake CLI: a live task route that applies the --append-notes and --check-ac of edits sent so far to a recorded task, as the real CLI would.
2. Tests first: unit tests for a pure needsYouChange(previous, state) and mod tests (tests/needs-you.test.ts): banner with the note for blocked and awaiting-approval; one toast per change, none on later refreshes; status marker while needed; the next working report clears banner and marker; a blocked line written with the CLI directly also shows.
3. Pure: hooks/lib/needs-you.ts (key = task, entry time, state, reason; gives toast/status changes), banner node at the top of both layouts in pane-tree.ts.
4. Adapter: after the newest refresh lands, apply needsYouChange through an `announced` $.state value (update retries never double-toast: the toast follows the write that landed), then $.ui.toast / $.ui.status.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
7 tests in tests/needs-you.test.ts (3 unit on the pure needsYouChange, 4 mod), red then green. The fake CLI gained a live task route that applies the edits sent so far, as the real CLI would.
Decisions: the announced needs-you state is keyed by task, entry time, state and reason, kept in $.state so a reload does not re-toast; the toast follows the update that landed (update may retry its function); a loading refresh keeps the marker, an empty/error/working state clears it; the banner heads both the full and the compact (mobile) layouts.
Test data fix: the mocked clock moved to 15:00 so new reports are newer than every recorded entry.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added FR-7. A pure needsYouChange (hooks/lib/needs-you.ts) decides, from the last announced state and the new pane state, when to toast and what status marker to show; the adapter applies it after each refresh through an 'announced' $.state value. The pane draws a 'Needs you' banner with the reason at the top of both layouts. Release AC 3 is covered: a blocked report with a note shows the note in the banner and toasts exactly once across later refreshes; awaiting-approval behaves the same; the next working report clears banner and marker; a blocked line written with the CLI directly also raises them. 83 tests pass; build passes.
<!-- SECTION:FINAL_SUMMARY:END -->
