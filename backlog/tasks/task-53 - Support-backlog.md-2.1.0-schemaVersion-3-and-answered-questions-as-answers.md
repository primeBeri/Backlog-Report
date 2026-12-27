---
id: TASK-53
title: 'Support backlog.md 2.1.0: schemaVersion 3 and answered questions as answers[]'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-27T08:44:09Z'
updated_date: '2026-12-27T19:19:23Z'
field_updated_at:
  status: '2026-12-27T19:19:23.669Z'
  assignee: '2026-12-27T19:12:18.835Z'
  content: '2026-12-27T19:19:23.669Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
decisions:
  - decision-18
priority: high
type: bug
ordinal: 52000
workflow_history:
  - at: '2026-12-27T08:44:10Z'
    status: To Do
  - at: '2026-12-27T19:12:18Z'
    from: To Do
    status: In Progress
  - at: '2026-12-27T19:19:23Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 2.1.0 (npm, 2026-12-26; release notes: "All JSON commands now report schemaVersion: 3") breaks the mod on any 2.x project. Reviewed on 2026-12-27 (weekly release review, doc-2). Recorded with scripts/record-fixtures.mjs in scratch folders, 2.1.0 against 2.0.6, after normalising timestamps and paths:

1. schemaVersion 2 becomes 3 in all 31 JSON outputs (task view, task list, watch). hooks/lib/schema.ts compares value.schemaVersion with the CLI major's schema (2) by strict equality, so every task read is refused and the pane shows the version error with no task data.
2. Questions change shape: task.questions[].answer (one object) becomes answers (an array of {index, body, createdAt, author}). hooks/lib/view-model.ts (unanswered check) reads only answer, so an answered question still reads as unanswered and Needs you stays up.
3. author: null is added to checklist and notes entries. Additive; no mod test fails on it.

With schemaVersion patched back to 2 in a scratch copy of main, 634 of 641 tests pass; the 7 failures are all TASK-34 (questions), caused by point 2. With the 2.1.0 recordings swapped in unchanged, 122 tests fail, all on the 2.0.0 label, all from point 1.

Not affected: 1.57.4 suite (641-run baseline unchanged), 2.0.6 suite, accidental-root cases (only schemaVersion and paths differ, checked with a 1.57.4 legacy recording).

Also in the release notes, not used by the mod: --comment-author is replaced by --author; task promote-answer; shared milestones.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A decision records which schemaVersion each backlog.md 2.x line accepts (3 from 2.1.0, with 2 kept for 2.0.x), and CLAUDE.md's schemaVersion rule and the version error text follow it; any other schemaVersion for a CLI still shows the version error
- [x] #2 A 2.1.0 task JSON with schemaVersion 3 reads as normal on the 2.1.0 recordings: the pane draws the task, with no version error
- [x] #3 A question is unanswered when its answers array is empty (and when the 2.0.x answer field is null or absent); on 2.1.0 recordings an answered question does not raise Needs you (the TASK-34 tests pass on them)
- [x] #4 The 2.1.0 recordings are in tests/fixtures/backlog-2.1.0/ with a README listing what differs from 2.0.6; forEachCli runs the main suites on 2.1.0 too
- [x] #5 The 1.57.4, 2.0.0 and 2.0.6 suites pass unchanged, and the mod still never passes --force or sets a status
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Record 2.1.0 (and 2.0.6 again, on the same machine) with scripts/record-fixtures.mjs and list what differs
2. Red: add the 2.1.0 set, its fake profile and the tests for the version rule and answers[]
3. Green: match schemaVersion to the CLI line (1.x to 1, 2.0.x to 2, 2.1 onward to 3), read answers[] as well as answer, and use the major version for what every 2.x has
4. Amend decision-10, CLAUDE.md, the PRD and the fixture README
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: moved into v0.4.1 at the user's decision, since npm now installs 2.1.0 by default. From the v0.4.0 review: hooks/lib/view-model.ts tests cli.schema === 2 in two places (questions and workflowHistory), so accepting schemaVersion 3 without changing both would drop them silently. tests/fixtures/fixtures.generated.ts is 217 KiB, so another recorded version may pass the plugin directory's 256 KiB limit (TASK-46). The install advice is a separate task.

2026-12-27: decision-18 sets the support policy. v0.4.1 keeps schemaVersions 1 and 2 beside 3; 1 goes in v0.5 (TASK-84). AC #1 therefore amends decision-10 on how the schemaVersion is matched to the CLI, not on which ones are supported.

Live check (headless, real backlog.md 2.1.0, scratch project): the v0.4.0 code gives the version error; this change draws the task, also with a question answered twice. Not checked: Windows, and the pane on screen (TASK-62's smoke test).

fixtures.generated.ts is now 311 KiB, past the plugin directory's 256 KiB file limit. This matters only to TASK-46 (parked); TASK-84 removes two of the four recorded sets.

The fake does not model 2.1.0's refusal of Done with DoD items open yet: TASK-54.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The mod works with backlog.md 2.1.0. The expected schemaVersion now follows the CLI's version, not only its major: 1 from 1.x, 2 from 2.0.x, 3 from 2.1.0 onward; anything else is still a version error (decision-10 amended). Questions are read from answers[] (2.1.0) as well as answer (2.0.x), and questions and workflowHistory are read on every 2.x.

2.1.0 is recorded in tests/fixtures/backlog-2.1.0/ and the main suites run on it too. The recorder repeats a refused move to Done with --force, so its Done fixture stays a Done task; the mod itself never does.

Verified: 847 tests pass (95 failed before the change), type check and build pass, and undoing each of the three rules makes 2.1.0 tests fail. Until v0.4.1 is released the README still tells users to install 2.0.6.
<!-- SECTION:FINAL_SUMMARY:END -->
