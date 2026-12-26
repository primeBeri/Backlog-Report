---
id: TASK-51
title: Record backlog.md 2.0.6 fixtures and test against them
status: Done
assignee:
  - '@claude'
created_date: '2026-12-21T11:58:35Z'
updated_date: '2026-12-26T12:07:38Z'
field_updated_at:
  status: '2026-12-26T12:07:33.578Z'
  assignee: '2026-12-26T12:01:58.201Z'
  content: '2026-12-26T12:07:38.705Z'
labels: []
milestone: m-3
dependencies:
  - TASK-27
references:
  - https://github.com/MrLesk/Backlog.md/releases/tag/v2.0.4
  - tests/fixtures/backlog-2.0.0/README.md
modified_files:
  - scripts/record-fixtures.mjs
  - tests/fixtures/backlog-2.0.6
  - tests/support/fake-backlog.ts
  - tests/support/session.ts
  - hooks/lib/version.ts
  - hooks/lib/cli-version.ts
  - README.md
  - CLAUDE.md
priority: medium
type: task
ordinal: 50000
workflow_history:
  - at: '2026-12-21T11:58:36Z'
    status: To Do
  - at: '2026-12-26T12:01:58Z'
    from: To Do
    status: In Progress
  - at: '2026-12-26T12:07:33Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 2.0.5 (2026-12-21) is the current 2.x; the mod is tested with 2.0.0 only (main and feat/v0.4). A review on 2026-12-21 (2.0.1 to 2.0.4 release notes, plus scripts/record-fixtures.mjs run with 2.0.0 and 2.0.4 on Linux) found no breaking change: schemaVersion stays 2, edit flags, refusals, the lock message, workspaces and the watch framing are unchanged. The only differences in the recorded output: (1) every task and list entry gains isBlocked (TASK-52); (2) the upgrade notice reads 'Updated Backlog instructions in AGENTS.md.' instead of 'Updated Backlog instructions: AGENTS.md' (UPGRADE_NOTICE still matches); (3) the lock race let 3 of 6 parallel edits land instead of 1 (2.0.4 locks and rechecks before writing). With the 2.0.4 recordings swapped in, 376 of 380 tests pass; the 4 failures are test expectations tied to the 2.0.0 recording, not mod faults: TASK-35 AC 1 and TASK-34 AC 3 hard-code 2026-12-20 times, TASK-32 AC 4 hard-codes the old notice text, and TASK-24 AC 2/5/6 relies on shop/BACK-1 being created a second after ./BACK-1 (a fast run gives both the same second, so selection falls back to list order).

Update 2026-12-21: 2.0.5 is out and is the version to record. Its release notes and a recording compared with 2.0.4 show one more addition: openQuestionCount on every task and list entry (#1354; counts unanswered questions only). The same 4 tests fail on the 2.0.5 recordings for the same reasons, on main (376/380) and feat/v0.4 (435/439). If a newer 2.0.x is out when this starts, record that instead.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 tests/fixtures/backlog-2.0.6/ is recorded with scripts/record-fixtures.mjs in a scratch folder, with a README listing what differs from 2.0.0
- [x] #2 forEachCli runs the main suites against 1.57.4, 2.0.0 and 2.0.6, and createFakeBacklog accepts 2.0.6
- [x] #3 Tests that depend on recording times or notice wording read their expected values from the fixture set, not literals
- [x] #4 The workspace recording waits so the two BACK-1 tasks get different createdAt seconds, or the test states the tie-break it relies on
- [x] #5 The recorder's lock race still records a refusal when 2.0.4 and later let more parallel edits land
- [x] #6 SUPPORTED_TEXT, README and CLAUDE.md name 2.0.6 as a tested 2.x version
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Recorder: repeat the lock race until a refusal is recorded; wait before creating the shop task so the two BACK-1 differ in createdAt.
2. Record 2.0.6 (the newest 2.0.x, chosen by the user on 2026-12-26) and 2.0.5 in scratch folders; compare with the 2.0.0 set.
3. Add tests/fixtures/backlog-2.0.6 with a README; make the fake CLI and the suites treat every 2.x version alike.
4. Replace literals tied to the 2.0.0 recording with values read from the fixture set.
5. Update SUPPORTED_TEXT, README, CLAUDE.md; compare with the scheduled release review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26: recorded 2.0.6 on Windows with the changed recorder (lock race refused 7 of 8 in round 1; shop's BACK-1 is created more than a second after the root's). 2.0.5, recorded the same way, gives identical output; against 2.0.0 only isBlocked, openQuestionCount and the notice wording differ, and task edit --help is the same. forEachCli picks up the new set; testV2 now runs every 2.x-only test on 2.0.0 and 2.0.6 (they were tied to 2.0.0 before). npm test 641 pass / 0 fail; npm run build exits 0. Before the literals were fixed, 5 tests failed on 2.0.6, all test expectations. Headless live check of the branch build on 2.0.6 passed (reports, by-hand notes edit, question and answer, Done, collapse, fenced line kept). The mod's code needed no change beyond the tested-version text.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
backlog.md 2.0.6 is recorded and tested beside 1.57.4 and 2.0.0. It breaks nothing the mod uses. The 2.x-only tests now run on every recorded 2.x version, and expected times and notices come from the recordings.

Report log, collapsed by backlog-report: 1 report at 2026-12-26 12:01.
- Recording backlog.md 2.0.6
<!-- SECTION:FINAL_SUMMARY:END -->
