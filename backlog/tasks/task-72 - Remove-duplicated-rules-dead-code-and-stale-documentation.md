---
id: TASK-72
title: Remove duplicated rules, dead code and stale documentation
status: To Do
assignee: []
created_date: '2026-12-27T18:25:38Z'
updated_date: '2026-12-27T18:37:37Z'
field_updated_at:
  content: '2026-12-27T18:37:37.784Z'
labels: []
milestone: m-6
dependencies:
  - TASK-70
references:
  - Review-2026-12-27-v0.4.md
priority: low
type: chore
ordinal: 71000
workflow_history:
  - at: '2026-12-27T18:25:39Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review Q3. The rule for comparing status names is written seven times, the state words three times and the no-project pattern twice, so a change can miss a copy. Some exports are used only by tests or by nothing, and three doc comments sit on the wrong declaration. The PRD, which CLAUDE.md calls the spec, still names only 2.0.0 as tested.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Status comparison, state words, the no-project pattern and zero padding are each defined once
- [ ] #2 compactViewModel, computePaneState, EXPECTED_SCHEMA_VERSION and the unused statement in reportProgress are gone, and the compact layout is tested through the pane tree
- [ ] #3 The misplaced doc comments sit on their own declarations, and resolve() and the local read have names that do not mislead
- [ ] #4 The PRD names the tested backlog.md versions and npm latest correctly
- [ ] #5 Behaviour is unchanged
- [ ] #6 Comments in hooks/ keep the reason for a rule and drop the task history
<!-- AC:END -->
