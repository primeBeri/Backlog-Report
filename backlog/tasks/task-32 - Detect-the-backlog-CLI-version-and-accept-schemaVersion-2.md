---
id: TASK-32
title: Detect the backlog CLI version and accept schemaVersion 2
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:10Z'
updated_date: '2026-12-20T21:31:28Z'
labels: []
milestone: m-2
dependencies:
  - TASK-31
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: high
type: feature
ordinal: 32000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Every 2.0 JSON output carries `schemaVersion: 2`, which decision-2 refuses, so the pane is blank on npm-latest backlog.md (B1). The review found that every field the mod reads keeps its name and shape in schema 2, so the read path needs the version check to follow the CLI's major version rather than a fixed value. The first 2.0 command in a 1.x project upgrades it and prints a notice on stderr, which the mod drops today and which can leak into report_progress's deny text (B5, B6); D3 in decision-9 says to show it once. Release-critical for v0.3.0.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 One shared backlog --version result is awaited by session.start, /report, the watch and report_progress, so none of them races it
- [x] #2 CLI majors 1 and 2 are accepted and the expected schemaVersion follows the major; any other value, or a mismatch, shows the version error and draws no task data
- [x] #3 The collapse on Done works on 2.0
- [x] #4 An upgrade notice on stderr from a successful call is shown once as a toast and stripped from deny and error text; a warning repeated on every call is not toasted repeatedly
- [x] #5 The main test suites run against both the 1.57.4 and the 2.0.0 fixtures
- [x] #6 A new decision records the version rule and supersedes decision-2
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Pure: cli-version.ts profileOf(--version stdout) → {version, major, schema}; schemaProblem/toViewModel/planCollapse take the profile.
2. Client: version(), upgrade-notice split + onNotice.
3. Adapter: one cached detect() promise awaited by every path; unsupported major = own error code with no watch; notices toasted once.
4. Tests: forEachCli over the main suites; tests/version.test.tsx for detection, mismatch, notices; schema-message tests rewritten.
5. decision-10 (proposed), decision-2 superseded-by link.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Files: hooks/lib/cli-version.ts (new), schema.ts, view-model.ts, collapse.ts, pane-state.ts, error-copy.ts, backlog-client.ts, watch-rule.ts, register.tsx (view shape view-4, notices atom), types/index.d.ts (error codes 'unsupported', state key notices).
Tests changed on purpose: tests/schema-message.test.ts replaced the TASK-28 'not supported yet' copy tests with the TASK-32 mismatch copy; TASK-21 AC3 write-count predicate now treats backlog --version as a read; 1.57.4-only fixtures used on 2.0 runs are derived with withSchema(). 323 tests pass (main suites run on 1.57.4 and 2.0.0); npm run build passes with the type check.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The mod now asks `backlog --version` once (a shared promise every path awaits) and expects schemaVersion 1 from backlog.md 1.x and 2 from 2.x. Any other major shows 'Unsupported backlog version' and starts no watch; a mismatch shows the version error and draws no task data. 2.x upgrade notices are toasted once per session and stripped from error and deny text. The main suites run on both the 1.57.4 and 2.0.0 fakes (323 tests). decision-10 (proposed) records the rule and is linked as superseding decision-2.

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:06.
- Adding shared version detection

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:13.
- Version detection done — 323 tests pass on both fakes; decision-10 proposed
<!-- SECTION:FINAL_SUMMARY:END -->
