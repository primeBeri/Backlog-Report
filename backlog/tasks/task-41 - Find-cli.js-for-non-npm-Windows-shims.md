---
id: TASK-41
title: Find cli.js for non-npm Windows shims
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:47Z'
updated_date: '2026-12-20T22:50:51Z'
field_updated_at:
  status: '2026-12-20T22:50:45.733Z'
  assignee: '2026-12-20T22:46:51.560Z'
  content: '2026-12-20T22:50:51.688Z'
labels: []
milestone: m-3
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
decisions:
  - decision-15
modified_files:
  - hooks/lib/direct-cli.ts
  - hooks/register.tsx
  - tests/shim-texts.test.ts
priority: low
type: bug
ordinal: 41000
workflow_history:
  - at: '2026-12-20T22:46:51Z'
    from: To Do
    status: In Progress
  - at: '2026-12-20T22:50:37Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-20T22:50:45Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
On Windows, multi-line edits go through `node …/backlog.md/cli.js` because the engine refuses line breaks through the cmd.exe shim (decision-8). `findDirectCli` assumes the npm global shim layout, so pnpm, Volta and local installs cannot collapse a multi-line log, and a negative result is cached for the whole session (RB-5, RW-11 in the review).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The cli.js path is read from the text of the backlog .cmd shim when the npm layout does not match
- [x] #2 A failed lookup is not cached for the session
- [x] #3 Tests cover npm, pnpm and Volta shim texts
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Read the real npm shim and pnpm's shim template (@zkochan/cmd-shim, bundled in pnpm) on this machine.
2. Failing tests with npm, pnpm (template and a real local-install shim) and Volta texts, and for the no-cache rule.
3. cliPathsInShim and a readText option on findDirectCli, npm layout first; createDirectCliCache keeps only a success.
4. Adapter passes $.fs.read and uses the cache.
5. Record decision-15 (proposed, amends decision-8).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
npm shim text read from the global backlog.cmd; pnpm template read from pnpm 10.29.1's dist (generateCmdShim); a real pnpm shim made with a local `pnpm add backlog.md@2.0.3` in C:\temp\v04-pnpm (deleted after), whose resolved cli.js answers --version 2.0.3. Volta is not installed here: its shim text (`volta run %~n0 %*`) and package image path come from Volta's layout and are unverified live; the version check guards a wrong guess. npm test 419 pass / 0 fail; npm run build exits 0 with the type check.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Multi-line edits (the collapse) now reach the CLI through node behind non-npm Windows shims.

- The npm layout is tried first, unchanged; if it does not answer, the backlog .cmd shim's text is read and each quoted backlog.md script path in it (with %~dp0 / %dp0% expanded and .. folded) is tried. A Volta shim, which names no path, is looked up in Volta's package image.
- Every candidate must answer node <cli.js> --version exactly as backlog --version.
- A found CLI is kept for the module's life; a failed lookup is not kept.

Evidence: tests/shim-texts.test.ts (12 tests: npm text from this machine, pnpm template and a real pnpm 10.29.1 local-install shim, Volta, folding, version mismatch, unreadable shim, the cache); the existing direct-cli tests are unchanged and pass; npm test 419 pass / 0 fail; npm run build exits 0. Decision-15 (proposed) amends decision-8. Risk: the Volta layout is not verified live (Volta is not installed here); a wrong guess fails the version check and writes nothing.

Report log, collapsed by backlog-report: 3 reports from 2026-12-20 22:46 to 2026-12-20 22:50.
- Reading direct-cli lookup
- Shim text lookup and no-cache rule pass tests — 419 pass / 0 fail; real pnpm shim checked; Volta layout unverified live; decision-15 proposed
- Done; committing

Report log, collapsed by backlog-report: 3 reports from 2026-12-20 22:46 to 2026-12-20 22:50.
- Reading direct-cli lookup
- Shim text lookup and no-cache rule pass tests — 419 pass / 0 fail; real pnpm shim checked; Volta layout unverified live; decision-15 proposed
- Done; committing
<!-- SECTION:FINAL_SUMMARY:END -->
