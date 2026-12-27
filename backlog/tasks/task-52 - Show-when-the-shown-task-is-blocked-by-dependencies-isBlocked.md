---
id: TASK-52
title: Show when the shown task is blocked by dependencies (isBlocked)
status: To Do
assignee: []
created_date: '2026-12-21T11:58:36Z'
updated_date: '2026-12-27T19:07:57Z'
field_updated_at:
  content: '2026-12-27T19:07:57.655Z'
labels: []
milestone: m-7
dependencies:
  - TASK-79
references:
  - https://github.com/MrLesk/Backlog.md/releases/tag/v2.0.4
  - https://github.com/MrLesk/Backlog.md/issues/1350
  - Review-2026-12-27-v0.4.md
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
- [ ] #2 With readiness.isBlocked true the pane shows a blocked-by line naming the IDs in readiness.blockingDependencies; with false or absent nothing changes
- [ ] #3 Drawing it makes no extra CLI or model calls
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: moved into v0.6 and AC #3 changed after the v0.4.0 review. It said that 1.57.4 and 2.0.0 draw exactly as before, but the review found readiness.isBlocked and readiness.blockingDependencies in 1.57.4 task JSON, and the 2.0.0 fixture README lists readiness, so the line can work on every version.

2026-12-27: AC #3 (1.57.4 and 2.0.0) removed, because v0.5 drops 1.x (decision-18). AC #2 now names the readiness fields instead of the top-level isBlocked: 2.0.0, 2.0.6 and 2.1.0 all have them in the task JSON, so no version needs an exception.
<!-- SECTION:NOTES:END -->
