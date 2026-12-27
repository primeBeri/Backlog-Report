---
updated_date: '2026-12-27T19:17:54Z'
title: >-
  Choose the JSON schemaVersion from the backlog CLI's version (TASK-32,
  TASK-53)
id: decision-10
date: '2026-12-20T19:11:36Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
decision-2 made the mod expect schemaVersion 1, the value backlog.md 1.57.4 emits. backlog.md 2.0.0 (npm latest since 2026-12-19) emits schemaVersion 2 on every JSON output, so v0.2 drew only a version error for anyone on 2.0. decision-9 (D1) has v0.3 support both lines side by side. The review found every field the mod reads keeps its name and shape in schema 2, so the version number is what tells the two apart, and the CLI itself says which line it is.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- The mod runs `backlog --version` once per module load (a shared promise) before any other backlog command; session.start, /report, Retry, the watch's values, the collapse and report_progress all await it. A failed detection is not kept, and Retry always asks again.
- Each backlog.md line expects the one schemaVersion it emits: 1 from 1.x, 2 from 2.0.x and 3 from every 2.x from 2.1.0 on (amended 2026-12-27, TASK-53; until then the major version alone decided, 1 or 2). Any major other than 1 and 2 is refused as 'Unsupported backlog version' (its own error code, which starts no watch), and report_progress then sends no edit.
- The major version still decides what the CLI can do: questions, workflowHistory and the global --project are read or sent on every 2.x. The schemaVersion only says how the JSON is shaped (amended 2026-12-27, TASK-53).
- JSON whose schemaVersion differs from the one the detected version emits (for example 2 from backlog.md 2.1.0, 3 from 2.0.6, or 99) is a version error that draws no task data, as before.
- backlog.md 2.x upgrade notices on stderr ('Upgraded Backlog 1.x data …', 'Updated Backlog instructions …') are shown once per session as a toast and stripped from deny and error text; other stderr, such as the accidental workspace root's 'Cannot read project …' on every call, is never toasted.
- Supersedes decision-2 once accepted (its status then becomes superseded; the link is set now).
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- One extra CLI call per session (and per Retry). `backlog --version` has no side effects on either version (checked in the review: git status stays clean).
- The mod accepts any 1.x or 2.x, not only the tested releases; a later minor that changes a field the mod reads without a new schemaVersion would draw wrongly rather than show a version error. The README names the tested versions.
- backlog.md can raise the schemaVersion in a minor release, as 2.1.0 did. A later 2.x that does so shows a version error until a release of this mod adds it (decision-18 says which ones are kept).
- The pure modules take a CliProfile (default: 1.57.4), and the test suites run once per recorded CLI version.
- A 2.x upgrade notice now reaches the user (decision-9 D3); the mod's first command can still be the one that upgrades a 1.x project.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Accept schemaVersion 1 or 2 regardless of the CLI: would draw a 1.x project's JSON from a 2.x binary that has not upgraded it (not seen, but unguarded), and hides a mismatched PATH.
- Read the version from each JSON's schemaVersion alone, with no --version call: cannot tell an unsupported 3.x from a supported line, and gives no early answer for report_progress, which must know the CLI before it builds the edit (TASK-24's --project rule depends on the major).
- Detect per call: more CLI calls, and a race between the watch and the first refresh.
<!-- SECTION:ALTERNATIVES:END -->

