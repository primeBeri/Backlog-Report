---
id: TASK-62
title: Verify and release v0.4.1
status: Done
assignee: []
created_date: '2026-12-27T18:25:34Z'
updated_date: '2026-12-28T10:43:39Z'
field_updated_at:
  status: '2026-12-28T10:43:39.296Z'
  content: '2026-12-28T10:43:39.296Z'
labels: []
milestone: m-4
dependencies:
  - TASK-53
  - TASK-54
  - TASK-55
  - TASK-56
  - TASK-57
  - TASK-58
  - TASK-59
  - TASK-60
  - TASK-61
  - TASK-67
references:
  - Review-2026-12-27-v0.4.md
decisions:
  - decision-18
priority: high
type: task
ordinal: 61000
workflow_history:
  - at: '2026-12-27T18:25:34Z'
    status: To Do
  - at: '2026-12-28T02:16:43Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T02:32:09Z'
    checked: {ac: [2]}
  - at: '2026-12-28T10:07:48Z'
    checked: {ac: [1, 3]}
  - at: '2026-12-28T10:40:37Z'
    checked: {ac: [4]}
  - at: '2026-12-28T10:43:39Z'
    from: In Progress
    status: Done
    checked: {ac: [5]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.4.1 makes the mod work with the backlog.md version that npm installs now, and fixes the review defects that write wrong data or leave the pane blank or stale. The outreach tasks wait for this release. The review ran on Linux with the test kit only, so Windows and a real pane still need a person to check them.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 All tasks in the v0.4.1 milestone are Done, or moved out with the reason noted
- [x] #2 Build, with the type check actually run, and all tests pass on the current Claude Code release
- [x] #3 A manual smoke test passes on Windows in the terminal on 1.57.4, 2.0.6 and 2.1.0, and in the desktop app on 2.x, including two sessions open on one project
- [x] #4 npm latest for backlog.md is checked on the release day and works by following the README
- [x] #5 The README and CLAUDE.md describe v0.4.1, and the release is tagged v0.4.1
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Bump the version to 0.4.1 in package.json, package-lock.json and plugin.json.
2. Bring CLAUDE.md, the README and the PRD up to v0.4.1.
3. Headless checks of the mod on the real 1.57.4, 2.0.6 and 2.1.1 in scratch projects under C:\temp.
4. Overwrite Manual-Checks.md with the smoke test for AC 3 and TASK-67 AC 3.
5. Run the build with the type check and all tests on the current Claude Code, check AC 2, and open the PR.
AC 1, 3, 4 and 5 (the tag) stay open for the user.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: TASK-67 added. AC #3 now covers each schemaVersion that v0.4.1 supports (decision-18): it adds 2.0.6, the previous one. v0.4.1 is the last release for backlog.md 1.x.

2026-12-28, prepared for the smoke test. Version 0.4.1 in package.json, package-lock.json and plugin.json; the README, CLAUDE.md and the PRD describe v0.4.1.
AC 2: Claude Code 2.1.358, build exit 0 with the type check run against the 2.1.358 declarations, 1234 tests pass, 0 fail.
Checked on Windows without a pane to look at: headless sessions on 1.57.4, 2.0.6 and 2.1.1 (reports, AC checks, a refused task ID, the multi-line collapse), and two sessions on one project with 2.1.1, where three moves to Done left one digest each. Every set-up block in Manual-Checks.md was run in PowerShell and Git Bash.
Left for the user: AC 1 (TASK-67 waits for its Windows check), AC 3 (the smoke test in Manual-Checks.md), AC 4 (npm latest on the release day; it is 2.1.1 today) and the tag in AC 5.

2026-12-28: the user reports that the Windows smoke test passed (Manual-Checks.md, sections A to F): terminal on 1.57.4, 2.0.6 and 2.1.0, two sessions on 2.1.1, the desktop app on the global 2.1.0. Exception: E4, the small widget, could not be run, because this desktop version has no minimise control on the Task Report pane. The automated tests cover that layout, and AC 3 does not name it. Every other task in m-4 is Done.
Left: AC 4 (npm latest on the release day) and AC 5 (the tag).

npm latest is backlog.md 2.1.1 on the release day; installed by the README, the pane draws.

2026-12-28: AC 5 checked. PR #25 is merged; the annotated tag v0.4.1 is on its merge commit fa14930, where package.json says 0.4.1; the GitHub release v0.4.1 is published, not a draft, and marked latest. CLAUDE.md now says that v0.4.1 is released.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
backlog-report v0.4.1 is released (2026-12-28) for backlog.md 1.57.4, 2.0.x and 2.1.x, tested with 1.57.4, 2.0.0, 2.0.6, 2.1.0 and 2.1.1. It is the last release that supports backlog.md 1.x.

- All other tasks in m-4 are Done, and the build, the type check and 1234 tests passed on Claude Code 2.1.358.
- The Windows smoke test passed in the terminal, with two sessions on one project, in the desktop app, and on npm, pnpm and Volta installs.
- npm's latest backlog.md was 2.1.1 on the release day and works by following the README.

Not checked by hand: the small widget layout in the desktop app, because the version used has no control to minimise the pane. The automated tests cover it.
<!-- SECTION:FINAL_SUMMARY:END -->
