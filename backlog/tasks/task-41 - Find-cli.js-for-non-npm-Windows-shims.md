---
id: TASK-41
title: Find cli.js for non-npm Windows shims
status: To Do
assignee: []
created_date: '2026-12-20T18:30:47Z'
labels: []
milestone: m-3
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: low
type: bug
ordinal: 41000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
On Windows, multi-line edits go through `node …/backlog.md/cli.js` because the engine refuses line breaks through the cmd.exe shim (decision-8). `findDirectCli` assumes the npm global shim layout, so pnpm, Volta and local installs cannot collapse a multi-line log, and a negative result is cached for the whole session (RB-5, RW-11 in the review).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The cli.js path is read from the text of the backlog .cmd shim when the npm layout does not match
- [ ] #2 A failed lookup is not cached for the session
- [ ] #3 Tests cover npm, pnpm and Volta shim texts
<!-- AC:END -->
