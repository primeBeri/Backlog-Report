---
id: TASK-31
title: Add version-aware fixtures and fake CLI for backlog.md 1.57.4 and 2.0.0
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:09Z'
updated_date: '2026-12-20T21:31:27Z'
labels: []
milestone: m-2
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
  - tests/fixtures/backlog-1.57.4/README.md
priority: high
type: chore
ordinal: 31000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
D1 (decision-9) makes v0.3 support backlog.md 1.57.4 and 2.0 side by side, so the tests need recorded output from both and a fake CLI that behaves like either. Today the fake accepts any `task edit` argv and models 1.57.4 only (STD-7), gen-fixtures is hard-wired to one version and keys by bare file name (STD-12), and check-adapter crashes on a subfolder (RB-11). The review recorded a candidate 2.0.0 fixture set (53 files) outside the repo, copied on 2026-12-20 to C:\Users\Shady\source\repos\Shade666\Backlog-Report-evidence\fixtures-2.0.0 (not committed); check each file before committing it. B3 and B7 in section 2 of the review describe the 2.0 behaviours to model. Release-critical for v0.3.0.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 tests/fixtures/backlog-2.0.0/ holds recorded 2.0.0 output and a README of the differences from 1.57.4, including the accidental workspace root (B3) and Done not refused with open DoD items (B7)
- [x] #2 The recording script refuses to run inside this repository
- [x] #3 gen-fixtures reads every tests/fixtures/backlog-*/ folder and keys fixtures by version and file name
- [x] #4 createFakeBacklog(version) models --version, comma lists in --check-ac (2.0), the Done refusal with open AC (2.0), the lock refusal (2.0) and refusal of unknown flags
- [x] #5 The fake watch can push stderr text
- [x] #6 check-adapter walks subfolders
- [x] #7 The existing tests pass unchanged against the 1.57.4 fake
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Install backlog.md 2.0.0 into C:\temp\backlog-2 (never global).
2. scripts/record-fixtures.mjs: refuses any folder inside the repo, git-commits each scratch project before its first backlog command, replays the 1.57.4 scenario and records the 2.0-only cases (lock, DoD, questions, archive, workspace root, accidental root B3).
3. Record into C:\temp\backlog-fixtures-2.0.0, check every file, copy to tests/fixtures/backlog-2.0.0 with a README of the differences.
4. gen-fixtures scans backlog-*/ and keys by version/file; FixtureName<V> keeps 1.57.4 names as the default.
5. createFakeBacklog(version): --version, comma --check-ac, Done refusal with open AC, lock refusal, unknown-flag refusal, global --project; FakeWatch.pushStderr. fakeBacklog stays the 1.57.4 fake.
6. check-adapter walks subfolders.
7. Existing tests untouched.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Recording: backlog.md 2.0.0 is still the newest 2.0.x on npm (2026-12-20). The recorder ran twice (the first run showed 'config set definitionOfDone' is refused in 2.0.0, so the script now writes definition_of_done into the scratch config). 90 files recorded; the candidate set from the review was used only for upgrade.legacy-data.stderr (marked derived, path neutralised), because this run's legacy project had no data to move. Every recorded file was checked for personal paths (none). Two new 1.57.4 files (edit.unknown-flag.*, global.unknown-option.*) were recorded with the global 1.57.4 in an empty C:\temp folder. .gitattributes keeps backlog-2.0.0 byte for byte.
Fake: edits() keeps its meaning; a new applied() lists only the edits the CLI accepted, which is what liveTask replays (a refused edit changes nothing, as on the real CLIs). liveTaskJson also applies -s (and marks the task's own dependency-graph node completed on Done) and --check-dod. lock() throws on the 1.57.4 fake.
check-adapter: verified by adding hooks/lib/probe-sub/bad.ts importing claude-code (exit 1, named the file), then removing it (exit 0).
AC 7: git diff shows no existing test file changed (fake-backlog.test.ts only gained tests). npm test 183 pass / 0 fail; npm run build exit 0 with the type check.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the second CLI version to the test kit. tests/fixtures/backlog-2.0.0/ holds 90 files recorded from backlog.md 2.0.0 by the new scripts/record-fixtures.mjs (which refuses to run inside the repository and commits each scratch project before touching it), mirroring the 1.57.4 scenario plus the 2.0-only cases: the file lock, DoD with project defaults, questions, archived tasks, a two-project workspace root and the accidental workspace root (B3); its README tabulates every difference from 1.57.4, including Done not refused with open DoD (B7). gen-fixtures now reads every backlog-*/ folder and keys by version and file name; createFakeBacklog(version) models --version, comma --check-ac (2.0), the Done refusal with open AC (2.0), the lock refusal (2.0), unknown flags and the global --project; the fake watch can push stderr; check-adapter walks subfolders. Existing tests pass unchanged on the 1.57.4 fake. 183 tests pass; build passes.

Report log, collapsed by backlog-report: 1 report at 2026-12-20 18:57.
- Installing 2.0 into its own prefix

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:05.
- Finished and verified — 183 tests pass, build passes
<!-- SECTION:FINAL_SUMMARY:END -->
