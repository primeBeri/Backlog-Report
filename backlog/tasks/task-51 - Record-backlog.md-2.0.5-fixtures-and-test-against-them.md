---
id: TASK-51
title: Record backlog.md 2.0.5 fixtures and test against them
status: To Do
assignee: []
created_date: '2026-12-21T11:58:35Z'
updated_date: '2026-12-21T21:38:01Z'
field_updated_at:
  content: '2026-12-21T21:38:01.455Z'
labels: []
milestone: m-3
dependencies:
  - TASK-27
references:
  - https://github.com/MrLesk/Backlog.md/releases/tag/v2.0.4
  - tests/fixtures/backlog-2.0.0/README.md
priority: medium
type: task
ordinal: 50000
workflow_history:
  - at: '2026-12-21T11:58:36Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 2.0.5 (2026-12-21) is the current 2.x; the mod is tested with 2.0.0 only (main and feat/v0.4). A review on 2026-12-21 (2.0.1 to 2.0.4 release notes, plus scripts/record-fixtures.mjs run with 2.0.0 and 2.0.4 on Linux) found no breaking change: schemaVersion stays 2, edit flags, refusals, the lock message, workspaces and the watch framing are unchanged. The only differences in the recorded output: (1) every task and list entry gains isBlocked (TASK-52); (2) the upgrade notice reads 'Updated Backlog instructions in AGENTS.md.' instead of 'Updated Backlog instructions: AGENTS.md' (UPGRADE_NOTICE still matches); (3) the lock race let 3 of 6 parallel edits land instead of 1 (2.0.4 locks and rechecks before writing). With the 2.0.4 recordings swapped in, 376 of 380 tests pass; the 4 failures are test expectations tied to the 2.0.0 recording, not mod faults: TASK-35 AC 1 and TASK-34 AC 3 hard-code 2026-12-20 times, TASK-32 AC 4 hard-codes the old notice text, and TASK-24 AC 2/5/6 relies on shop/BACK-1 being created a second after ./BACK-1 (a fast run gives both the same second, so selection falls back to list order).

Update 2026-12-21: 2.0.5 is out and is the version to record. Its release notes and a recording compared with 2.0.4 show one more addition: openQuestionCount on every task and list entry (#1354; counts unanswered questions only). The same 4 tests fail on the 2.0.5 recordings for the same reasons, on main (376/380) and feat/v0.4 (435/439). If a newer 2.0.x is out when this starts, record that instead.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 tests/fixtures/backlog-2.0.5/ is recorded with scripts/record-fixtures.mjs in a scratch folder, with a README listing what differs from 2.0.0
- [ ] #2 forEachCli runs the main suites against 1.57.4, 2.0.0 and 2.0.5, and createFakeBacklog accepts 2.0.5
- [ ] #3 Tests that depend on recording times or notice wording read their expected values from the fixture set, not literals
- [ ] #4 The workspace recording waits so the two BACK-1 tasks get different createdAt seconds, or the test states the tie-break it relies on
- [ ] #5 The recorder's lock race still records a refusal when 2.0.4 and later let more parallel edits land
- [ ] #6 SUPPORTED_TEXT, README and CLAUDE.md name 2.0.5 as a tested 2.x version
<!-- AC:END -->
