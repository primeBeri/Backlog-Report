---
id: TASK-65
title: Show an error with Retry when a refresh fails unexpectedly
status: To Do
assignee: []
created_date: '2026-12-27T18:25:35Z'
labels: []
milestone: m-6
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: bug
ordinal: 64000
workflow_history:
  - at: '2026-12-27T18:25:36Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F9. An exception inside refresh is swallowed, so the pane stays on Loading with no message and no Retry, and nothing is logged. No tested CLI version triggers it, but a later change to the CLI's JSON could.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A list entry with a null status, or notes that are not text, shows the normal error with Retry, not Loading
- [ ] #2 Retry works again after such a failure
- [ ] #3 Background failures that are deliberately ignored write their reason to the debug log
<!-- AC:END -->
