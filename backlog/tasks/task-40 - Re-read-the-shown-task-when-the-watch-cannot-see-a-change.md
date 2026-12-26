---
id: TASK-40
title: Re-read the shown task when the watch cannot see a change
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:46Z'
updated_date: '2026-12-20T22:46:41Z'
field_updated_at:
  status: '2026-12-20T22:46:35.059Z'
  assignee: '2026-12-20T22:35:03.753Z'
  content: '2026-12-20T22:46:41.145Z'
labels: []
milestone: m-3
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
decisions:
  - decision-14
modified_files:
  - hooks/lib/reread.ts
  - hooks/lib/pane-state.ts
  - hooks/register.tsx
  - tests/reread.test.tsx
priority: low
type: bug
ordinal: 40000
workflow_history:
  - at: '2026-12-20T22:35:03Z'
    from: To Do
    status: In Progress
  - at: '2026-12-20T22:46:27Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-20T22:46:35Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The watch emits only when the task list JSON changes, so a hand edit to notes only, or a second edit made in the same second, never refreshes the pane (CC-5, PF-10, B9 in the review). Both 1.57.4 and 2.0 behave this way.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 About 1.2 s after each watch value, the shown task is read once more with task <id> --json, debounced
- [x] #2 A notes-only edit and a second edit within the same second both appear in the pane
- [x] #3 The minute tick still makes no CLI calls
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Check live (2.0.3 scratch project) what the watch emits for a CLI edit, two quick edits and a hand edit to the notes.
2. Failing tests: re-read 1.2 s after a watch value (debounced), same-second edit, hand notes edit, no CLI calls on the tick.
3. Pure module hooks/lib/reread.ts (taskFileOf, stampChanged, createDebounce); refreshPane returns the shown file and the list it used.
4. Adapter: debounced re-read after each watch value; stat of the shown file once a second for 5 minutes after activity; stop with the watch and at session end.
5. Record decision-14 (proposed).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Live check (backlog.md 2.0.3, C:\temp\v04-watch): a CLI --append-notes gives a watch value; a hand edit to the notes gives none; a second concurrent edit is refused by the 2.0 lock. So AC 1's re-read after watch values covers the same-second case only; a hand edit needs another trigger. The mods API has no file watch, so the shown task file is checked with $.fs.stat (size and mtime only, never its text) and a change triggers the same task <id> --json read. A never-ending 1 s timer made mocked-clock tests that jump hours time out (about 5 ms per crossed wait), so the checks run for 5 minutes after activity (refresh or prompt.submit). The engine passes fs.stat an absolute path resolved against the working folder. npm test 409 pass / 0 fail (three runs), npm run build exits 0 with the type check.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The pane now sees changes the watch cannot: a hand edit to a task's notes (no watch value at all, checked live on 2.0.3) and a second edit in the same second.

- About 1.2 s after each watch value the shown task is read once more with task <id> --json, debounced, reusing the last list.
- The shown task's file (its path from the task JSON, under treePath at a 2.x root) is checked with $.fs.stat once a second for 5 minutes after activity (a refresh or a prompt); a changed size or mtime triggers the same read 0.3 s later. The file's text is never read.
- Checks and re-reads run only while the watch runs and stop at session end; the minute tick still makes no CLI calls.

Evidence: tests/reread.test.tsx (10 tests, both fakes: debounce, same-second edit, hand edit within 2 s, quiet-spell stop and catch-up on a prompt, no CLI calls on ticks); npm test 409 pass / 0 fail (three runs); npm run build exits 0 with the type check. Decision-14 (proposed) asks you to confirm that a stat is within the CLI-only constraint. Risk: after a quiet spell over 5 minutes, a hand edit shows at the next prompt or watch value.

Report log, collapsed by backlog-report: 2 reports at 2026-12-20 22:46.
- Re-read after watch values and on file stat change; tests pass — 409 pass / 0 fail on both fakes; decision-14 proposed (stat vs CLI-only flagged)
- Done; committing

Report log, collapsed by backlog-report: 2 reports at 2026-12-20 22:46.
- Re-read after watch values and on file stat change; tests pass — 409 pass / 0 fail on both fakes; decision-14 proposed (stat vs CLI-only flagged)
- Done; committing
<!-- SECTION:FINAL_SUMMARY:END -->
