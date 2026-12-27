---
id: TASK-61
title: Check the taskId format before calling the CLI
status: To Do
assignee: []
created_date: '2026-12-27T18:25:33Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: bug
ordinal: 60000
workflow_history:
  - at: '2026-12-27T18:25:34Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review S1 (security, low severity). report_progress does not check the format of taskId strictly enough. It also answers that a report was logged when reading the task back fails. The details are kept out of this public repository until the fix is released.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A taskId that is not a plausible task ID is refused with a message Claude can act on, and no CLI call is made
- [ ] #2 IDs with custom prefixes, subtask IDs, lower case and bare numbers still work
- [ ] #3 /report applies the same check
- [ ] #4 When the read-back after an edit fails, the answer says that the line could not be confirmed, and no ID the CLI did not return is pinned
<!-- AC:END -->
