---
id: TASK-67
title: Harden the Windows lookup of the backlog CLI
status: Done
assignee:
  - '@claude'
created_date: '2026-12-27T18:25:36Z'
updated_date: '2026-12-28T10:07:48Z'
field_updated_at:
  status: '2026-12-28T10:07:48.024Z'
  assignee: '2026-12-28T02:07:11.785Z'
  content: '2026-12-28T10:07:48.024Z'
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
  - at: '2026-12-28T02:07:11Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T02:10:10Z'
    checked: {ac: [1, 2, 4]}
  - at: '2026-12-28T10:07:48Z'
    from: In Progress
    status: Done
    checked: {ac: [3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review S2 (security, low severity, not proven on Windows). The lookup in findDirectCli, used when the .cmd shim refuses a multi-line edit (decision-8), needs hardening. The details are kept out of this public repository until the fix is released; the user has them in the full review.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The lookup follows the rule given in the full review
- [x] #2 A test covers the case described in the full review
- [x] #3 npm, pnpm and Volta installs still work, checked on Windows
- [x] #4 The change that contains the fix also records the rule in the CLI lookup decisions (decision-8 and decision-15)
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Check on Windows how where.exe searches, with and without the PATH-only form.
2. Red tests in tests/direct-cli.test.ts for the lookup rule in the full review and the case it describes.
3. Change findDirectCli, and give it the session folder from the adapter.
4. Try npm and pnpm installs on this machine; leave AC 3 (npm, pnpm and Volta, by hand) for Manual-Checks.md.
5. Record the rule in decision-8 and decision-15.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-27: moved from v0.5 into v0.4.1 at the user's decision, to release both security fixes together with TASK-61.

The details came from the full review (kept by the user). Checked on Windows 11: where.exe lists the folder it runs in first, also with NoDefaultCurrentDirectoryInExePath set, and where.exe $PATH:backlog does not. Run outside the mod, the new lookup found the CLI of an npm global install (2.1.0), an npm install in its own prefix (2.1.1) and a pnpm 10.29.1 local install (2.1.1). Volta is not installed on this machine.
Red first: 6 tests failed; then npm test 996 pass, 0 fail, type check run. Taking the session folder out of the adapter makes 4 tests fail.
Choice: only a shim directly in the session folder is passed over, not one anywhere below it, so that node_modules\.bin installs keep working (decision-15).
AC 3 stays open for the user: npm, pnpm and Volta in a real session, with steps in Manual-Checks.md.

2026-12-28, evidence for AC 3, which stays open for the check by hand: headless sessions of the mod on Windows, each with the multi-line collapse, passed on installs in an npm prefix (1.57.4, 2.0.6, 2.1.1), a pnpm 10.29.1 global install and a portable Volta 2.0.2 install (both 2.1.1). The steps for real sessions are in Manual-Checks.md, section F.

2026-12-28: the user reports that npm, pnpm and Volta installs work in real sessions on Windows (Manual-Checks.md, section F).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The Windows lookup of the backlog CLI takes only an install found through PATH, and passes over a shim that sits directly in the project folder. npm, pnpm and Volta installs were checked on Windows, in headless sessions and by hand in real ones.
<!-- SECTION:FINAL_SUMMARY:END -->
