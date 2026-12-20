---
id: TASK-38
title: Move this repository's Backlog.md data to backlog.md 2.0
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:15Z'
updated_date: '2026-12-20T22:09:23Z'
labels: []
milestone: m-2
dependencies:
  - TASK-32
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: medium
type: chore
ordinal: 38000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
This repository's own Backlog.md data is on 1.57.4. Section 7 of the review explains why the move needs care: a global 2.0 install upgrades every 1.x Backlog project on the machine at its next `backlog` command (including the `backlog instructions overview` this repo's CLAUDE.md asks for at session start); the user-scoped Backlog MCP server (`backlog mcp start`) fails under 2.0; `.claude/settings.local.json` allowlists 1.x guide commands; and 2.0 rewrites the Backlog section of CLAUDE.md on upgrade. Do not start without the user, since it changes tools machine-wide.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every Backlog.md project on the machine is committed before 2.0 goes on PATH, and the user agrees to the move
- [ ] #2 The upgrade diff of backlog/, CLAUDE.md and AGENTS.md is reviewed before it is committed
- [ ] #3 The user-scoped Backlog MCP server is removed and .claude/settings.local.json no longer allowlists 1.x-only commands
- [ ] #4 npm test and npm run build pass after the move
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Commit every Backlog.md project on the machine (done: extraction-testing's task-025 was the only change).
2. Remove the user-scoped Backlog MCP server.
3. npm install -g backlog.md@2.0.3 (the guide asks for 2.0.2 or later).
4. In this repo, on this branch: backlog task list / --completed / --archived / doctor, then backlog init keeping the name; review the diff of backlog/, CLAUDE.md and AGENTS.md before committing.
5. Drop 1.x-only commands from .claude/settings.local.json; update CLAUDE.md's 1.57.4 rules.
6. npm test and npm run build; PR for the user to merge.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-20: the user agreed to the move (dry runs of 2.0.3 on clones of huml-dotnet, RadKit and SpaceHubNG passed after RadKit's unrelated branch was removed). Backlog projects found: Backlog-Report, ClaudePKM, extraction-testing, huml-dotnet, RadKit, SpaceHub-Plan, SpaceHubNG, C:\Users\Shady\src\SpaceHub2-owner, the plugin marketplace checkout and C:\temp scratch projects; all have backlog/ committed (extraction-testing's task-025 committed as 2d6b1ab).

- [2026-12-20 22:09] working · Switching the global CLI to 2.0.3
<!-- SECTION:NOTES:END -->
