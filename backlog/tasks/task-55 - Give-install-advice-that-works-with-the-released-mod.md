---
id: TASK-55
title: Give install advice that works with the released mod
status: To Do
assignee: []
created_date: '2026-12-27T18:25:31Z'
updated_date: '2026-12-27T19:07:55Z'
field_updated_at:
  content: '2026-12-27T19:07:55.693Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F1. The README and the pane's missing-CLI message say to run `npm install -g backlog.md` without a version. Since 2026-12-26 that installs 2.1.0, which v0.4.0 refuses, so a new user follows the advice and gets a dead pane. TASK-53 adds 2.1.0 support but not this copy, and unpinned advice will break again at the next schema change.

The README part needs no release: it can go to main first, pinned to 2.0.6, and move to 2.1.0 with TASK-53. If 2.1.0 has added a second answer to a question, 2.0.6 no longer lists that task, so advice to go back needs that caveat.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every install command in the README and the pane names a version the mod was tested with, taken from version.ts in the code, and a test fails if one does not
- [ ] #2 The README, plugin.json and the supported-versions text name the 2.x versions that work, not 2.x in general
- [ ] #3 When a newer 2.x answers with an unknown schemaVersion, the message says so and names the version to install, in place of the advice to check PATH
- [ ] #4 Advice to go back from 2.1.0 to 2.0.6 mentions the second-answer caveat
- [ ] #5 The outreach texts name the same 2.x versions, and leave out 1.57.4 (decision-18)
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: the README part is done ahead of the release: both install commands name a version (2.0.6 and 1.57.4), and Requirements says that 2.1.0 does not work yet, how to go back to 2.0.6 and the second-answer exception. Checked on the real CLIs: npm install -g backlog.md@2.0.6 replaces a global 2.1.0; 2.0.6 reads a project made by 2.1.0; and 2.0.6 leaves out a task once a question on it has two answers. Still open: the copy in the pane, plugin.json, the supported-versions text, the test that keeps the versions in step, and the outreach texts. TASK-53 must change the README to 2.1.0.
<!-- SECTION:NOTES:END -->
