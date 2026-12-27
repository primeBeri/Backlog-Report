---
id: TASK-71
title: Make the build fail on type errors and run it in CI
status: To Do
assignee: []
created_date: '2026-12-27T18:25:38Z'
labels: []
milestone: m-6
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: high
type: chore
ordinal: 70000
workflow_history:
  - at: '2026-12-27T18:25:38Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review Q2. Without the generated Claude Code types, which every fresh clone lacks, `npm run build` skips the type check and still exits 0. There is no CI. hooks/lib needs none of those types, so it can always be checked. scripts/check-adapter.mjs also let 10 of 12 planted violations through.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 npm run build always type-checks hooks/lib, and exits with an error on a type error there, with or without the generated types
- [ ] #2 A GitHub Actions workflow runs the build and the tests on pull requests and on main
- [ ] #3 The adapter check allows only listed imports in every file under hooks except register.tsx, and has tests with the violations the review planted
- [ ] #4 README and CLAUDE.md say what is and is not checked without the generated types
<!-- AC:END -->
