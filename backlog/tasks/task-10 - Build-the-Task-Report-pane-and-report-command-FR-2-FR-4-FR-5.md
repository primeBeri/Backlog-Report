---
id: TASK-10
title: Build the Task Report pane and /report command (FR-2, FR-4, FR-5)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:47Z'
updated_date: '2026-12-19T00:21:23Z'
labels: []
milestone: m-0
dependencies:
  - TASK-6
  - TASK-7
  - TASK-9
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 10000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
This is the user-facing heart of v0.1: a docked pane the user can glance at to see, in under 5 seconds, which task is active and how far it has got, without scrolling the chat. The command is `/report`, never `/backlog`, so it can run alongside backlog-pane.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Given one task In Progress, `/report` opens a docked pane titled "Task Report" showing its ID, title and "2 / 5" AC (release AC 1)
- [x] #2 `/report <id>` makes that task the active one
- [x] #3 The pane shows the current step in one line and the 5 newest log entries, newest first
- [x] #4 With no active task, the empty state names the `/report <id>` command
- [x] #5 On mobile the pane uses the compact layout: header, banner and current step
- [x] #6 A mod test renders the pane from seeded state and checks the tree
- [x] #7 Drawing the pane makes no model calls
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Mod tests first (tests/pane.test.tsx with helpers in tests/support/session.ts): /report opens "Task Report" with ID, title, 2 / 5; /report <id> pins; current step + 5 log entries newest first; empty state; mobile compact; tree checked on terminal/desktop/vscode/mobile; no model calls. Also the adapter-level checks owed by TASK-8 (CLI through the adapter) and TASK-9 (refresh per watch value, 2 s, stop on session end).
2. Pure: hooks/lib/pane-state.ts (loading | empty | task | error) and refresh logic; hooks/lib/pane-tree.ts builds plain nodes (full and compact layouts).
3. Adapter: $.state atoms (pinned, view), refresh = list (or watch value) -> select -> task JSON -> view model; latest refresh wins; /report [id] command; Pane render hook mapping nodes to the surface's elements; compact on mobile and the desktop widget seat; watch started at session.start and stopped at session.end.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
12 mod tests in tests/pane.test.tsx (red first: module not answering /report), helpers in tests/support/session.ts.
Engine findings: (1) $ may only be passed to functions declared at the top level of the module or imported, so refresh/watch/retry are top-level functions over module variables; (2) the $.state contract must be self-contained, so it restates PaneState and the adapter fails to compile if they differ; (3) in the test drawing a Progress shows as Text on terminal/desktop/vscode but stays a Progress on mobile; (4) while a watch stream is open every act waits ~500 ms to settle, so tests not about the watch end the session after start; (5) the fake's spawn hook races its read with the dispatch abort, as the engine kills a closed stream's child.
Decisions: compact layout on mobile and in the desktop widget seat; empty/error text in the pane; /report <id> pins case-insensitively and says when the id was not found.

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Built the Task Report pane and /report [id] in the adapter (hooks/register.tsx) over new pure modules: pane-state.ts (list or watch value -> active task -> task JSON -> view model, as loading/empty/task/error) and pane-tree.ts (full and compact layouts as plain nodes). /report opens a docked pane titled 'Task Report' with ID, title, status, priority, 'N / M' AC progress, the current step and the 5 newest log entries; /report <id> pins a task; the empty state names /report <id>; mobile and the desktop widget get the compact layout. The watch starts at session start and stops at session end. 12 mod tests cover release AC 1 and AC 5 (pane at 3 / 5 within 2 s after a direct CLI edit), all four surfaces and zero model calls; 69 tests pass; build passes.
<!-- SECTION:FINAL_SUMMARY:END -->
