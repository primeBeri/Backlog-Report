---
id: TASK-17
title: Add the status line entry (FR-10)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:52Z'
updated_date: '2026-12-19T12:51:25Z'
labels: []
milestone: m-1
dependencies:
  - TASK-16
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: medium
type: feature
ordinal: 17000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pane may be closed or hidden, but the user still wants a one-line view of progress. A status-line entry gives the task, AC count and current step at a glance.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The status line shows one entry such as `TASK-12 · 3/5 AC · Running tests`
- [x] #2 Long steps are truncated so the entry stays on one line
- [x] #3 The entry is hidden when there is no active task
- [x] #4 The entry works alongside the needs-you marker from FR-7
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Pure module hooks/lib/status-line.ts: statusLine(state) composes the one status entry (decision-3): needs-you marker word for word while needs-you; else `<id> · <c>/<t> AC · <step>` for a task view (AC part dropped with no AC, step part with no report), step cut to 40 chars with an ellipsis; undefined for empty/error; loading keeps the line.
2. Adapter: announce() keeps the FR-7 toast from needsYouChange, and sends $.ui.status only when the composed line differs from the last one sent (new $.state key `status`, contract updated).
3. Tests first, named "TASK-17 AC n: …": entry text (AC 1), truncation (AC 2), hidden with no task/error (AC 3), marker precedence and return to the entry (AC 4), unit and mod level.
4. Update the v0.1 needs-you test that expected the line to clear after a working report: it now shows the entry (decision-3).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Decision: decision-3 (status line shares $.ui.status with the FR-7 marker; marker takes precedence).

- [2026-12-19 12:49] working · Writing failing status line tests

- [2026-12-19 12:51] done · Status line entry done, tests green

Minor choices: step cut at 40 characters with an ellipsis (STATUS_STEP_MAX); the AC part is "3/5" without spaces as in FR-10; the needs-you reason in the marker is not cut, to keep the v0.1 marker word for word. The last line sent lives in $.state `status`, so a hot reload neither repeats nor strands it.
Verified: npm test 108 pass (11 new "TASK-17 AC n" tests); tsc clean.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the FR-10 status line entry: `<id> · <checked>/<total> AC · <step>`, built by the pure statusLine/statusChange (hooks/lib/status-line.ts) on every refresh. It shares the plugin's one status line with the FR-7 needs-you marker, which takes precedence word for word while it lasts (decision-3). The step is cut to 40 characters; the entry clears with no active task or on an error, and loading leaves it alone. The line is sent only when it changes, tracked in a new $.state key `status`.

Tests: tests/status-line.test.ts (unit and mod level, "TASK-17 AC 1-4"); the v0.1 needs-you test that expected a blank line after a working report now expects the entry. 108 pass.

Risk: the terminal may still clip the line on very narrow widths; the cut bounds the step, not the ID.
<!-- SECTION:FINAL_SUMMARY:END -->
