---
id: TASK-54
title: >-
  Keep the Done card covered on backlog.md 2.1.0, where Done with DoD items open
  needs --force
status: To Do
assignee: []
created_date: '2026-12-27T08:44:10Z'
updated_date: '2026-12-27T18:37:38Z'
field_updated_at:
  content: '2026-12-27T18:37:38.027Z'
labels: []
milestone: m-4
dependencies:
  - TASK-53
references:
  - Review-2026-12-27-v0.4.md
priority: medium
type: enhancement
ordinal: 53000
workflow_history:
  - at: '2026-12-27T08:44:10Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 2.1.0 refuses Done while Definition of Done items are unchecked, unless --force is given. Recorded on 2.1.0 (scratch, 2026-12-27): task edit BACK-4 -s Done with 2 DoD items open exits 1 with "Unchecked Definition of Done items: 2. Check them with --check-dod 2 or use --force to finish anyway. No changes were applied." 2.0.6 accepted the same edit. The mod never sends -s or --force, so the report and collapse paths are unaffected.

What changes for the mod: CLAUDE.md's hard constraint says neither 1.57.4 nor 2.0 refuses Done with DoD items open; that is now true only up to 2.0.6. The fixture task.BACK-4.done-open-dod can no longer be recorded through the CLI without --force, so the Done card's "N DoD items left open" path (TASK-23 AC 4, AC 5 and AC 6) has no 2.1.0 data. That card can still come from --force or a hand edit, so it should stay covered. Depends on TASK-53 for the 2.1.0 fixture set.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 CLAUDE.md's hard constraint and the PRD or README wherever they say Done with DoD items open is allowed say which versions refuse it (2.1.0 onward without --force), and that the mod never passes --force
- [ ] #2 The 2.1.0 fixture set records task edit -s Done with --force on a task with DoD items open, and the TASK-23 Done-card count test reads it on 2.1.0
- [ ] #3 On 2.1.0, after a refused move to Done with DoD items open (tested against the recorded refusal), the pane still draws the task as In Progress, with no Done card and no collapse
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: moved into v0.4.1 with TASK-53, because it uses the same recordings and corrects a CLAUDE.md rule that 2.1.0 makes untrue.

2026-12-27: AC #3 reworded. It asked the mod to show the CLI's refusal, but the mod never moves a task to Done, so it never receives that refusal; it goes to whoever ran the command.
<!-- SECTION:NOTES:END -->
