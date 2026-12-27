---
updated_date: '2026-12-27T19:07:49Z'
id: decision-18
title: Support the current and the previous backlog.md JSON schemaVersion
date: '2026-12-27T19:05:01Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
backlog.md 1.x emits schemaVersion 1 (last release 1.57.4), 2.0.x emits 2 and 2.1.0 emits 3. The schemaVersion, not the package version, is what decides whether the mod can read the CLI: 2.0.x and 2.1.0 share a major version but not a schema. Each supported schema costs recordings, a run of the main test suites and a manual smoke test on every release. 1.x costs the most: it has no questions, workflowHistory or workspaces, it needs guards around `--project`, and its CLI must never run in a 2.x project.

The schemaVersion changed twice in eight days, to 2 with 2.0.0 (2026-12-19) and to 3 with 2.1.0 (2026-12-26), so a strict count could drop a version that people installed days ago. Approved by the user on 2026-12-27.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- The mod supports two schemaVersions: the one that npm's latest backlog.md emits, and the one before it.
- Each is tested on the newest backlog.md release that emits it. Other releases with the same schemaVersion are accepted, but not recorded.
- A new schemaVersion can be added in any release. An old one is dropped only in a minor release (0.x), never in a patch, so for a while there can be three.
- An unsupported version shows a message that names a version to install, and draws no task data.
- Now: v0.4.1 supports schemaVersions 1, 2 and 3. v0.5 drops 1, and with it backlog.md 1.x (TASK-84).
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- v0.4.1 is the last release for backlog.md 1.x. To go on to v0.5, its users must install 2.x, whose first command upgrades their project files in place.
- From v0.5 the tests need two sets of recordings (2.0.6 and 2.1.0, or whatever is newest then), and the 1.57.4 smoke test is no longer needed. A 1.x CLI in its own prefix is still needed when a new 2.x set is recorded, for the upgrade notice and accidental-workspace cases (`--legacy-cli`).
- decision-10 still governs how the CLI is detected; TASK-53 amends it, because the major version no longer decides the schemaVersion.
- The weekly backlog.md release review checks each new schemaVersion against this policy.
- How many people still use 1.x was not checked.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Support only the latest schemaVersion: the least work, but the pane would stop for everyone on 2.0.x, npm's latest until 2026-12-26, although keeping schemaVersion 2 costs little.
- Keep every schemaVersion: no one is cut off, but the cost grows with each change, and there have been two in eight days.
- Drop schemaVersion 1 in v0.4.1: less to test now, but a patch release should not take away a version that works.
<!-- SECTION:ALTERNATIVES:END -->

