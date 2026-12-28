---
id: TASK-55
title: Give install advice that works with the released mod
status: Done
assignee:
  - '@claude'
created_date: '2026-12-27T18:25:31Z'
updated_date: '2026-12-28T02:15:31Z'
field_updated_at:
  status: '2026-12-28T02:15:31.016Z'
  assignee: '2026-12-28T02:12:15.937Z'
  content: '2026-12-28T02:15:31.016Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
decisions:
  - decision-10
  - decision-18
modified_files:
  - README.md
priority: high
type: bug
ordinal: 54000
workflow_history:
  - at: '2026-12-27T18:25:31Z'
    status: To Do
  - at: '2026-12-28T02:12:15Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T02:15:31Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F1. The README and the pane's missing-CLI message say to run `npm install -g backlog.md` without a version. Since 2026-12-26 that installs 2.1.0, which v0.4.0 refuses, so a new user follows the advice and gets a dead pane. TASK-53 adds 2.1.0 support but not this copy, and unpinned advice will break again at the next schema change.

The README part needs no release: it can go to main first, pinned to 2.0.6, and move to 2.1.0 with TASK-53. If 2.1.0 has added a second answer to a question, 2.0.6 no longer lists that task, so advice to go back needs that caveat.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every install command in the README and the pane names a version the mod was tested with, taken from version.ts in the code, and a test fails if one does not
- [x] #2 The README, plugin.json and the supported-versions text name the 2.x versions that work, not 2.x in general
- [x] #3 When a newer 2.x answers with an unknown schemaVersion, the message says so and names the version to install, in place of the advice to check PATH
- [x] #4 Advice to go back from 2.1.0 to 2.0.6 mentions the second-answer caveat
- [x] #5 The outreach texts name the same 2.x versions, and leave out 1.57.4 (decision-18)
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Record backlog.md 2.1.1 (npm latest, 2026-12-28) and 2.1.0 on the same machine, compare them, add the 2.1.1 set to the suites and name it in version.ts.
2. scripts/check-versions.mjs, run by npm test and npm run build: every install command in the README, plugin.json and the outreach texts names a version in version.ts, and the fixture folders match it. Red first.
3. Red tests for the pane's copy: install commands, the supported-versions text, and a newer 2.x with an unknown schemaVersion.
4. Correct the copy, the README and plugin.json.
5. Move the outreach texts from Manual-Checks.md into a Backlog doc with the same versions and no 1.57.4, and link it from TASK-45, 47 and 49.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: the README part is done ahead of the release: both install commands name a version (2.0.6 and 1.57.4), and Requirements says that 2.1.0 does not work yet, how to go back to 2.0.6 and the second-answer exception. Checked on the real CLIs: npm install -g backlog.md@2.0.6 replaces a global 2.1.0; 2.0.6 reads a project made by 2.1.0; and 2.0.6 leaves out a task once a question on it has two answers. Still open: the copy in the pane, plugin.json, the supported-versions text, the test that keeps the versions in step, and the outreach texts. TASK-53 must change the README to 2.1.0.

2026-12-28: backlog.md 2.1.1 was released on 2026-12-27 and is npm's latest, so it is the tested newest. Recorded with 2.1.0 on the same Windows machine: 22 of 94 files differ, all by the added revision; the flags differ by --revision. Added to the suites, which pass with no change to how the mod reads it. doc-2 has the review.
Red first: scripts/check-versions.mjs reported 6 problems and 5 new tests failed; then npm test 1234 pass, 0 fail, build with the type check exit 0. The check was tried against five planted slips (no version, an untested version, 2.x in general, 1.57.4 in a text to post) and caught each.
The tests cannot read files, so the README, plugin.json and outreach half of AC 1 is a script that npm test and npm run build both run first.
Choices: 2.1.0's recordings stay beside 2.1.1's, as 2.0.0's do beside 2.0.6's, although decision-18 asks only for the newest of each schemaVersion; no test run was dropped for it. A 2.x with a schemaVersion above 3 is called newer than the mod can read; a known schemaVersion from the wrong version, or none, keeps the advice about PATH. The caveat about going back to 2.0.6 stands in the README, for people who stay on v0.4.0; the pane never advises 2.0.6.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Every install command in the README, the pane and the outreach texts names a tested version, now 2.1.1 or 1.57.4, and a check fails when one does not. The README, plugin.json and the supported-versions text name 2.1.x, 2.0.x and 1.57.4 in place of 2.x in general. A newer 2.x with an unknown schemaVersion gets its own message with the version to install. backlog.md 2.1.1 is recorded and tested. The outreach texts moved to doc-3 with the same versions and no 1.57.4.
<!-- SECTION:FINAL_SUMMARY:END -->
