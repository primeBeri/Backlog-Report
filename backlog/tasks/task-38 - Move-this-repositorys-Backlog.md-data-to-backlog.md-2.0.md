---
id: TASK-38
title: Move this repository's Backlog.md data to backlog.md 2.0
status: To Do
assignee: []
created_date: '2026-12-20T18:30:15Z'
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
- [ ] #1 Every Backlog.md project on the machine is committed before 2.0 goes on PATH, and the user agrees to the move
- [ ] #2 The upgrade diff of backlog/, CLAUDE.md and AGENTS.md is reviewed before it is committed
- [ ] #3 The user-scoped Backlog MCP server is removed and .claude/settings.local.json no longer allowlists 1.x-only commands
- [ ] #4 npm test and npm run build pass after the move
<!-- AC:END -->
