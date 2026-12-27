---
id: TASK-68
title: Stop the fixture recorder from emptying an existing folder
status: To Do
assignee: []
created_date: '2026-12-27T18:25:37Z'
labels: []
milestone: m-6
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: bug
ordinal: 67000
workflow_history:
  - at: '2026-12-27T18:25:37Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review S3. scripts/record-fixtures.mjs deletes everything in the --dir folder before it checks anything else, even when --cli is wrong. CLAUDE.md suggests a folder under C:\temp, which also holds the 1.57.4 install, so passing C:\temp itself would delete that too. Take care with TASK-53, which records new fixtures before this is fixed.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 An existing folder that is not empty and was not made by the recorder is refused and left untouched
- [ ] #2 A wrong --cli is reported before any file is changed
- [ ] #3 The usage text says what happens to the folder
<!-- AC:END -->
