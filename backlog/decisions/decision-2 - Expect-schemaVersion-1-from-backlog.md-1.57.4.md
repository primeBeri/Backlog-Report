---
updated_date: '2026-12-20T21:31:01Z'
superseded_by: decision-10
id: decision-2
title: Expect schemaVersion 1 from backlog.md 1.57.4
date: '2026-12-18T23:48:31Z'
status: superseded
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The PRD and CLAUDE.md said the CLI's JSON is at schemaVersion 2. Recording fixtures for TASK-2 showed that backlog.md 1.57.4, the pinned CLI, emits schemaVersion 1 on task list --json, task <id> --json and every task list --json --watch value. Expecting 2 would make the pane refuse every response from the pinned CLI.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
The mod expects schemaVersion 1, the value backlog.md 1.57.4 emits. Any other value, 2 included, is an unknown version: the pane shows a version error and draws no task data (FR compatibility rule and release AC 7 keep their intent, with 'unknown' meaning not 1). The user chose this on 2026-12-18.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
CLAUDE.md's hard constraint is updated to schemaVersion 1. Moving to the Backlog.md 2.0 line means re-recording fixtures and widening the check deliberately.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Accept 1 and 2: rejected, because the 2.0 JSON shape is unverified and could be drawn wrongly.
Keep 2: rejected, because the pane would refuse every response from the pinned CLI.
<!-- SECTION:ALTERNATIVES:END -->

