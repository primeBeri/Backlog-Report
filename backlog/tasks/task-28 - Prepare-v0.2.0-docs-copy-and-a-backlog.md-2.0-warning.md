---
id: TASK-28
title: Prepare v0.2.0 docs, copy and a backlog.md 2.0 warning
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T16:27:47Z'
updated_date: '2026-12-20T16:31:24Z'
labels: []
milestone: m-1
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: medium
type: docs
ordinal: 28000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 2.0.0 became npm latest on 2026-12-19. It emits schemaVersion 2, which v0.2 refuses (decision-2), and its first command upgrades a 1.x project's files in place. A user who runs a plain `npm i -g backlog.md` today gets a blank pane whose error simply says to downgrade. The review in Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md (section 6.1) lists the docs and copy fixes to make before v0.2.0 ships as "backlog.md 1.57.4 only". Its other findings (2.0 support, workspaces, the write queue) are later work and out of scope here. Also from the review: v0.2 was only ever tested on Claude Code 2.1.353, and the README and PRD no longer describe what v0.2 actually built for FR-11 and FR-12.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 README Requirements say v0.2 supports backlog.md 1.57.4 only, that backlog.md 2.0 (npm latest) shows a version error, and that any `backlog` command under 2.0 upgrades the project files, so commit first
- [x] #2 The schemaVersion error names the version found, says backlog.md 2.0 is not supported yet, and still offers `npm install -g backlog.md@1.57.4`; a test checks the new text
- [x] #3 plugin.json engines is >=2.1.353, and README, CLAUDE.md and doc-1 state the same minimum
- [x] #4 README says the collapse squeezes runs of blank lines in the kept notes, and warns that 1.57.4 does not lock task files, so parallel agents should not report on one task
- [x] #5 The PRD carries "As built (v0.2)" notes for FR-11 and FR-12 that point to decision-4 and decision-6
- [x] #6 Manual-Checks.md warns about backlog.md 2.0 and commits the scratch project before the checks; its release steps accept decisions 3-8 before the merge and publish written release notes saying "backlog.md 1.57.4 only" and listing the known validator warnings
- [x] #7 npm test and npm run build pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. schema.ts: new error text (version found, 2.0 not supported yet, the 1.57.4 install line); update the tests that assert it (test first).
2. plugin.json engines >=2.1.353; README, CLAUDE.md and doc-1 (via backlog doc update) say the same.
3. README: 1.57.4-only and 2.0 warning in Requirements; the collapse's blank-line squeeze; the no-lock caveat.
4. PRD: As built (v0.2) notes under FR-11 and FR-12.
5. Manual-Checks.md: 2.0 warning and a scratch-project commit in Before you start; accept decisions before the merge; written release notes.
6. npm test, npm run build; commit, push, update PR #4.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
- [2026-12-20 16:27] working · Starting: schema error text first

- [2026-12-20 16:29] working · Code, README, engines, doc-1 and PRD done; Manual-Checks next

Done 2026-12-20. schema.ts: schemaVersion 2 or later now reads as backlog.md 2.0 or later, not supported yet, with a git status caution and the 1.57.4 install line; other versions keep the plain message (tests/schema-message.test.ts, red then green). engines >=2.1.353 in plugin.json, README, CLAUDE.md and doc-1 (via backlog doc update). README: 2.0 warning in Requirements, Done card lasts for the session, the collapse squeezes blank-line runs, the 1.57.4 no-lock caveat. PRD: As built (v0.2) notes for FR-11 and FR-12. Manual-Checks.md: 2.0 stop check and a scratch-project commit in Before you start, a disable step for the installed copy, decisions accepted and pushed before the merge, written release notes (dry-run in PowerShell; the middle dot was dropped because it garbled on the console). Also added the README clause that the Done card lasts for the rest of the session (review STD-10). npm test 157 pass 0 fail; npm run build exit 0 with the type check run; validator warnings: CLAUDE.md at the plugin root, no icon, plus the gating-hook-without-.catch note.

- [2026-12-20 16:31] done · Docs, copy and 2.0 warning finished — 157 tests pass, build passes
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Prepared v0.2.0 to ship as backlog.md 1.57.4 only, per section 6.1 of the 2026-12-20 review. backlog.md 2.0 (npm latest since 2026-12-19) emits schemaVersion 2, which v0.2 refuses. The pane's version error now names 2.0 as not supported yet, cautions to check git status because 2.0 upgrades project files, and still gives the 1.57.4 install line. The README warns about 2.0 in Requirements and fixes three inaccuracies (Done card lifetime, blank-line squeeze, no file lock in 1.57.4). The Claude Code minimum is now 2.1.353, the only build v0.2 was tested on, across plugin.json, README, CLAUDE.md and doc-1. The PRD notes how FR-11 and FR-12 were built (decision-4, decision-6). Manual-Checks.md stops on a 2.x CLI, commits the scratch project first, accepts decisions 3-8 before the merge and publishes written release notes. Tests: 157 pass; build passes. The terminal and desktop smoke pass ran on f772504; this change is docs plus one error string, covered by tests, so it was not re-run. Out of scope here and left for m-2 planning: 2.0 support, workspaces, the write queue.
<!-- SECTION:FINAL_SUMMARY:END -->
