---
id: TASK-32
title: Detect the backlog CLI version and accept schemaVersion 2
status: To Do
assignee: []
created_date: '2026-12-20T18:30:10Z'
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
- [ ] #1 One shared backlog --version result is awaited by session.start, /report, the watch and report_progress, so none of them races it
- [ ] #2 CLI majors 1 and 2 are accepted and the expected schemaVersion follows the major; any other value, or a mismatch, shows the version error and draws no task data
- [ ] #3 The collapse on Done works on 2.0
- [ ] #4 An upgrade notice on stderr from a successful call is shown once as a toast and stripped from deny and error text; a warning repeated on every call is not toasted repeatedly
- [ ] #5 The main test suites run against both the 1.57.4 and the 2.0.0 fixtures
- [ ] #6 A new decision records the version rule and supersedes decision-2
<!-- AC:END -->
