---
id: TASK-67
title: Harden the Windows lookup of the backlog CLI
status: To Do
assignee: []
created_date: '2026-12-27T18:25:36Z'
updated_date: '2026-12-27T19:07:56Z'
field_updated_at:
  content: '2026-12-27T19:07:56.496Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
decisions:
  - decision-8
priority: medium
type: enhancement
ordinal: 66000
workflow_history:
  - at: '2026-12-27T18:25:37Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review S2 (security, low severity, not proven on Windows). The lookup in findDirectCli, used when the .cmd shim refuses a multi-line edit (decision-8), needs hardening. The details are kept out of this public repository until the fix is released; the user has them in the full review.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The lookup follows the rule given in the full review
- [ ] #2 A test covers the case described in the full review
- [ ] #3 npm, pnpm and Volta installs still work, checked on Windows
- [ ] #4 The change that contains the fix also records the rule in the CLI lookup decisions (decision-8 and decision-15)
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: moved from v0.5 into v0.4.1 at the user's decision, to release both security fixes together with TASK-61.
<!-- SECTION:NOTES:END -->
