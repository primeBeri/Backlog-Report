---
id: TASK-27
title: Verify and release v0.3
status: To Do
assignee: []
created_date: '2026-12-18T21:28:59Z'
updated_date: '2026-12-20T18:36:34Z'
labels: []
milestone: m-2
dependencies:
  - TASK-29
  - TASK-30
  - TASK-31
  - TASK-32
  - TASK-24
  - TASK-23
  - TASK-34
  - TASK-37
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: high
type: task
ordinal: 27000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.3 adds backlog.md 2.0 support alongside 1.57.4 (decision-9), plus the Definition of Done checklist (FR-13) and unanswered questions as Needs you (FR-15). It ships once the tasks it depends on pass on both CLI versions and earlier behaviour is unchanged. The other m-2 tasks may follow as v0.3.x releases.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 All automated tests pass on both fixture sets, including the v0.1 release acceptance criteria
- [ ] #2 A manual smoke test passes on backlog.md 1.57.4 and 2.0.0, in the terminal and the desktop app
- [ ] #3 The 2.0 smoke test covers the upgrade notice on a committed 1.x copy, a two-project workspace root, the accidental workspace root, and a refused move to Done (open AC) giving no Done card and no collapse
- [ ] #4 Coexistence with backlog-pane is checked again
- [ ] #5 A report_progress note with cmd.exe metacharacters is stored verbatim through the Windows shim
- [ ] #6 Build and tests are run again on the current Claude Code release
- [ ] #7 The smoke test shows the Definition of Done checklist and the open-DoD line on the Done card, and a 2.0 question raising and clearing Needs you
- [ ] #8 The release is tagged v0.3.0
<!-- AC:END -->
