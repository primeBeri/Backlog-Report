---
id: TASK-3
title: Scaffold the mod project and fake backlog CLI
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:42Z'
updated_date: '2026-12-19T00:21:21Z'
labels: []
milestone: m-0
dependencies:
  - TASK-1
  - TASK-2
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: task
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The repo has no package manifest, build or tests yet. Every v0.1 feature is built test-first, so a working build, a test runner and a fake CLI must exist before the first failing test can be written. Engine calls must sit behind one thin adapter because the mods API is early access.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The TypeScript project builds with one command and one passing test runs with another
- [x] #2 A fake `backlog` executable replays the recorded fixtures and records the arguments it was called with
- [x] #3 Exactly one adapter module imports the Claude Code mods API; pure modules do not
- [x] #4 CLAUDE.md lists the real build and test commands and no longer says the project is pre-implementation
- [x] #5 The folder has a .gitignore that excludes build output and dependencies
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Repo root is the plugin folder: .claude-plugin/plugin.json (engines claude-code >=2.1.352), hooks/hooks.json, hooks/register.tsx as the single adapter (the only file importing claude-code or touching $ or h).
2. Pure modules under hooks/lib/*.ts; the pane is built as a plain node tree there and turned into elements in the adapter.
3. Vendor the 2.1.352 API declarations under vendor/ so tsc type-checks without a loaded session.
4. package.json scripts: fixtures (generate a TS module from the recorded files, since tests cannot read files), build (fixtures check, tsc, adapter-boundary check, claude plugin validate), test (claude plugin test .).
5. Fake backlog CLI in tests/support: answers process.run/process.spawn by argv from fixtures and records argv (see doc-1).
6. One passing smoke test; .gitignore and .gitattributes (fixtures kept byte-exact); update CLAUDE.md commands.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Repo root is the plugin folder. Build: npm run build (fixtures check, tsc 7.1.2, adapter check, claude plugin validate). Test: npm test (claude plugin test .).
Adaptation (per doc-1): the fake backlog is not an executable but the process.run/process.spawn stand-in; the test kit's $ has no process noun, so the fake also exposes run/spawn methods for direct tests, and the hooks are exercised through the mod from TASK-8 on.
Decision: the API declarations are vendored under vendor/ so tsc runs without a loaded session; flagged for the user to review before the repo is published (TASK-15).
Real-session probe: $.process.run(['backlog', ...]) works on Windows via PATH; a missing command rejects with "failed to start: ENOENT".

2026-12-19: AC re-checked with one --check-ac flag per AC. The earlier finalisation passed a comma list (--check-ac 1,2,3), which backlog.md 1.57.4 reads as the first index only while still exiting 0, so only #1 had been recorded. The indices are the ones the finalisation meant to check; no AC was judged anew. Found during TASK-16.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Scaffolded the mod at the repo root: plugin.json (engines >=2.1.352, $.state contract), hooks.json, a stub adapter hooks/register.tsx, tsconfig (TS 7, noEmit, .ts imports), package.json with build and test scripts, a fixtures generator (tests cannot read files), an adapter-boundary check, the fake backlog CLI at the $.process boundary, .gitignore and .gitattributes (fixtures kept byte-exact). npm run build exits 0 and npm test passes 5/5. CLAUDE.md now lists the commands and layout. Follow-up: README and LICENSE file come with TASK-15; validate warns about them meanwhile.
<!-- SECTION:FINAL_SUMMARY:END -->
