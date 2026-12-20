---
updated_date: '2026-12-20T18:36:27Z'
id: decision-9
title: v0.3 scope after the backlog.md 2.0 review (D1 to D9)
date: '2026-12-20T18:29:00Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
backlog.md 2.0.0 has been npm `latest` since 2026-12-19. Its JSON is at `schemaVersion: 2`, so v0.2 shows only a version error to anyone who installs backlog.md today, and 2.0 workspaces make `task <id> --json` and `task edit` fail without `--project`. The review in Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md (section 5) put nine questions, D1 to D9, about v0.2 and v0.3 scope. The user answered them on 2026-12-20.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- D1: from v0.3 the mod supports both backlog.md 1.57.4 and 2.0, choosing behaviour from the detected CLI major version and the matching schemaVersion. Revisit dropping 1.x around v0.5.
- D2 (settled): v0.2.0 shipped for backlog.md 1.57.4 only, after the TASK-28 docs pass.
- D3: once 2.0 is supported, the mod's first `backlog` call may be the one that upgrades a 1.x project. The upgrade notice is shown once as a toast, and the README says to commit first.
- D4: full workspace support in v0.3, treated as release-critical: entries keyed by (project, id), the global `--project` placed before `task` on CLI 2.x only and never sent to 1.57.4, and a `project` input on report_progress.
- D5: add FR-15 (Should): an unanswered 2.0 task question raises Needs you, read-only (no extra CLI calls, no writes).
- D6: FR-13 (Definition of Done) moves from Could to Should.
- D7 (settled): the Claude Code minimum is `>=2.1.353` (TASK-28).
- D8: when a pinned task and the last active task compete, the newer of the two wins; decision-6 is amended in the selection task.
- D9: a new milestone "v0.4: several tasks and polish" takes TASK-25 and the low-severity polish items. It is not started until v0.3 is released.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- m-2 is renamed "v0.3: Backlog.md 2.0 support, DoD, workspaces" and restructured as in section 6.2 of the review. v0.3.0 (TASK-27) is gated on the review's release-critical tasks plus the DoD checklist (TASK-23) and FR-15 (TASK-34), as the user asked on 2026-12-20; the other m-2 tasks may follow as v0.3.x.
- decision-2 (schemaVersion 1 only) will be superseded by the version-detection task.
- The PRD, CLAUDE.md and README scope rows change in the v0.3 docs task (FR-13 to Should, FR-14 rewritten for 2.0 workspaces, FR-15 added).
- The test suites must run against both a 1.57.4 and a 2.0.0 fake CLI.
- m-3 ends with its own release task, which tags v0.4.0.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- 2.0 only: breaks users who followed the v0.2 README and stayed on 1.57.4.
- 1.57.4 only: npm-latest users keep a blank pane.
- A workspace notice only: report_progress stays broken for users hit by the accidental workspace root after the upgrade.
- Block or opt in to the upgrade: cannot work, since the agent's own `backlog` commands trigger it and 2.0 cannot detect a pending upgrade without performing it.
- Defer FR-15, or read and write questions: 2.0's agent guide steers Claude to `task ask`, which bypasses the banner; writing questions adds scope.
- Keep FR-13 as Could: neither CLI refuses Done with open DoD items, so the pane is the only reminder.
- Keep everything in m-2: makes v0.3 too large.
<!-- SECTION:ALTERNATIVES:END -->

