---
id: TASK-48
title: Suggest backlog-report to awesome-claude-code
status: To Do
assignee: []
created_date: '2026-12-20T22:02:24Z'
updated_date: '2026-12-28T10:47:52Z'
field_updated_at:
  content: '2026-12-28T10:47:52.848Z'
labels:
  - outreach
milestone: m-5
dependencies:
  - TASK-45
  - TASK-46
  - TASK-62
references:
  - https://github.com/hesreallyhim/awesome-claude-code
priority: low
type: task
ordinal: 48000
workflow_history:
  - at: '2026-12-26T12:27:14Z'
    checked: {ac: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
hesreallyhim/awesome-claude-code (about 60k stars on 2026-12-20) is the most read Claude Code list but is selective: its CONTRIBUTING.md asks for recommendations only through the web issue form, warns that other routes can get an account restricted, and says projects should already have users before they are put forward. So this comes after the catalogue and directory listings have had time to bring some.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Signs of use are checked first (stars, installs, issues or mentions from others); if there are none worth citing, the task is moved out of m-3 with the reason noted
- [ ] #2 If it goes ahead, the recommendation is made through the repository's web issue form only, after rereading its CONTRIBUTING.md
- [ ] #3 The issue link and outcome are recorded in the notes
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26: moved out of m-3: no signs of use worth citing. 0 stars, 0 forks, no issues or mentions by others, 3 unique page visitors in 14 days. The 210 unique cloners in the same 14 days cannot be told apart from scanners and our own installs. The list's CONTRIBUTING.md now also closes a recommendation automatically unless the project is 14 days old with continued development (first commit 2026-12-18, so from 2027-01-01) or has 100 stars, asks for users first, and requires a human to fill in its web form. Look again once others star, mention or report issues on the mod.

2026-12-27: on hold until v0.4.1 is released (TASK-62), at the user's decision, because npm now installs backlog.md 2.1.0, which v0.4.0 refuses. The earlier reason for parking it still stands.

2026-12-28: looked again after v0.4.1. 1 star and no mentions found, so still parked.
<!-- SECTION:NOTES:END -->
