---
id: TASK-54
title: >-
  Keep the Done card covered on backlog.md 2.1.0, where Done with DoD items open
  needs --force
status: Done
assignee:
  - '@claude'
created_date: '2026-12-27T08:44:10Z'
updated_date: '2026-12-27T20:06:21Z'
field_updated_at:
  content: '2026-12-27T20:06:21.476Z'
  status: '2026-12-27T20:06:21.476Z'
  assignee: '2026-12-27T20:06:21.476Z'
labels: []
milestone: m-4
dependencies:
  - TASK-53
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: enhancement
ordinal: 53000
workflow_history:
  - at: '2026-12-27T08:44:10Z'
    status: To Do
  - at: '2026-12-27T20:06:21Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 2.1.0 refuses Done while Definition of Done items are unchecked, unless --force is given. Recorded on 2.1.0 (scratch, 2026-12-27): task edit BACK-4 -s Done with 2 DoD items open exits 1 with "Unchecked Definition of Done items: 2. Check them with --check-dod 2 or use --force to finish anyway. No changes were applied." 2.0.6 accepted the same edit. The mod never sends -s or --force, so the report and collapse paths are unaffected.

What changes for the mod: CLAUDE.md's hard constraint says neither 1.57.4 nor 2.0 refuses Done with DoD items open; that is now true only up to 2.0.6. The fixture task.BACK-4.done-open-dod can no longer be recorded through the CLI without --force, so the Done card's "N DoD items left open" path (TASK-23 AC 4, AC 5 and AC 6) has no 2.1.0 data. That card can still come from --force or a hand edit, so it should stay covered. Depends on TASK-53 for the 2.1.0 fixture set.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 CLAUDE.md's hard constraint and the PRD or README wherever they say Done with DoD items open is allowed say which versions refuse it (2.1.0 onward without --force), and that the mod never passes --force
- [x] #2 The 2.1.0 fixture set records task edit -s Done with --force on a task with DoD items open, and the TASK-23 Done-card count test reads it on 2.1.0
- [x] #3 On 2.1.0, after a refused move to Done with DoD items open (tested against the recorded refusal), the pane still draws the task as In Progress, with no Done card and no collapse
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Recorder: keep the refusal and record the --force that finishes anyway; add the new files to the 2.1.0 set
2. Red: tests for the refusal in the fake CLI, and for the pane after a refused Done on 2.1.0
3. Green: the fake refuses Done with DoD items open from 2.1.0 on, as recorded
4. Correct CLAUDE.md, the PRD and the README
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: moved into v0.4.1 with TASK-53, because it uses the same recordings and corrects a CLAUDE.md rule that 2.1.0 makes untrue.

2026-12-27: AC #3 reworded. It asked the mod to show the CLI's refusal, but the mod never moves a task to Done, so it never receives that refusal; it goes to whoever ran the command.

With AC and DoD items open together, 2.1.0 names both in one refusal. That text is not in the recordings; it was seen on the real CLI in a scratch project (2026-12-27) and the fake repeats it.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The Done card stays covered on backlog.md 2.1.0, and the documents now say which versions refuse Done with DoD items open: 1.57.4 and 2.0.x accept it, 2.1.0 onward refuses it unless --force, which the mod never passes.

The mod's behaviour needed no change. The fake CLI now refuses such a move on 2.1.0 as recorded, the 2.1.0 set holds the --force edit, and the TASK-23 Done-card count test reads it. A new test shows that after the refusal the pane keeps the task In Progress with no Done card and no collapse, and that both appear once the move lands.

Verified: the three new 2.1.0 tests failed before the fake changed; 852 tests, the build and a type check pass now.
<!-- SECTION:FINAL_SUMMARY:END -->
