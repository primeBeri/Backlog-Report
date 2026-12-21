---
id: TASK-52
title: Show when the shown task is blocked by dependencies (isBlocked)
status: To Do
assignee: []
created_date: '2026-12-21T11:58:36Z'
updated_date: '2026-12-21T11:59:01Z'
field_updated_at:
  content: '2026-12-21T11:59:01.917Z'
labels: []
dependencies: []
references:
  - https://github.com/MrLesk/Backlog.md/releases/tag/v2.0.4
  - https://github.com/MrLesk/Backlog.md/issues/1350
priority: low
type: enhancement
ordinal: 51000
workflow_history:
  - at: '2026-12-21T11:58:36Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 2.0.4 adds isBlocked to task list, search and view JSON: an unfinished task is blocked when a dependency is unfinished, missing or ambiguous (isReady and isBlocked are both false for an in-progress task with no blockers). The pane could show this as a quiet line under the header, naming the open dependencies from dependencies / dependencyGraph. It is a dependency hint, not the Needs you banner (FR-7), which stays for report_progress blocked and awaiting approval and for questions. Read-only: no new CLI calls, no writes. Needs a PRD row or decision before building, since it is new scope.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A decision or PRD row records whether isBlocked is shown and where, and that it does not raise Needs you
- [ ] #2 With isBlocked true the pane shows a blocked-by line naming the open dependency IDs; with false or absent nothing changes
- [ ] #3 1.57.4 and 2.0.0 JSON, which have no isBlocked, draw exactly as before
- [ ] #4 Drawing it makes no extra CLI or model calls
<!-- AC:END -->
