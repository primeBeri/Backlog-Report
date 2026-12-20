---
id: TASK-38
title: Move this repository's Backlog.md data to backlog.md 2.0
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:15Z'
updated_date: '2026-12-20T22:13:37Z'
field_updated_at:
  status: '2026-12-20T22:13:34.921Z'
  content: '2026-12-20T22:13:37.647Z'
labels: []
milestone: m-2
dependencies:
  - TASK-32
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
modified_files:
  - CLAUDE.md
  - backlog/config.yml
priority: medium
type: chore
ordinal: 38000
workflow_history:
  - at: '2026-12-20T22:13:19Z'
    checked: {ac: [2, 3, 4]}
  - at: '2026-12-20T22:13:34Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
This repository's own Backlog.md data is on 1.57.4. Section 7 of the review explains why the move needs care: a global 2.0 install upgrades every 1.x Backlog project on the machine at its next `backlog` command (including the `backlog instructions overview` this repo's CLAUDE.md asks for at session start); the user-scoped Backlog MCP server (`backlog mcp start`) fails under 2.0; `.claude/settings.local.json` allowlists 1.x guide commands; and 2.0 rewrites the Backlog section of CLAUDE.md on upgrade. Do not start without the user, since it changes tools machine-wide.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every Backlog.md project on the machine is committed before 2.0 goes on PATH, and the user agrees to the move
- [x] #2 The upgrade diff of backlog/, CLAUDE.md and AGENTS.md is reviewed before it is committed
- [x] #3 The user-scoped Backlog MCP server is removed and .claude/settings.local.json no longer allowlists 1.x-only commands
- [x] #4 npm test and npm run build pass after the move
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

- [2026-12-20 22:13] working · Upgrade reviewed; tests and build pass — 2.0.3 global; upgrade diff = config backlog_data_version + CLAUDE.md block; init no-op; MCP removed; allowlist updated; 380 pass, build ok

- [2026-12-20 22:13] done · Done; PR open for the user to merge
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Moved this repository and the machine to backlog.md 2.0.3 with the user's agreement.

- Before the switch: dry runs of 2.0.3 on clones of huml-dotnet, RadKit and SpaceHubNG. RadKit's unrelated-history branch made task IDs ambiguous; RadKit's agent removed it and a re-test was clean. Every Backlog.md project on the machine had backlog/ committed.
- Machine: removed the user-scoped Backlog MCP server (claude mcp remove backlog -s user); stopped the 1.57.4 MCP and --watch processes that locked backlog.exe; npm install -g backlog.md@2.0.3; backlog --version gives 2.0.3.
- This repository: task list, --completed, --archived and doctor ran clean. The in-place upgrade changed only backlog/config.yml (backlog_data_version v2.0.2) and the Backlog block in CLAUDE.md (plain Markdown, no HTML); no records changed and no AGENTS.md was created. backlog init Backlog-Report --no-agent-instructions changed nothing (trialled first on scratch copies).
- .claude/settings.local.json (gitignored, local only): backlog instructions task-creation, which 2.0 refuses, replaced with backlog agent-instructions; the other allowlisted commands work on 2.0.3.
- CLAUDE.md: the 1.57.4-only rules now say the global CLI is 2.0.3 and 1.57.4 is prefix-installed for its fixtures and smoke test; the Testing line notes the desktop app can now be checked on 2.x; m-3 lists TASK-44 to TASK-49.
- Verification: npm test 380 pass, 0 fail; npm run build passes (fixtures current, type check, adapter boundary, plugin validate).

Follow-ups for the user: restart Claude sessions (backlog-report caches the CLI profile per session); each other project upgrades at its next backlog command, then run backlog init there; SpaceHubNG's CLAUDE.md and its Backlog skill still point to the MCP tools; huml-dotnet and RadKit still allowlist mcp__backlog__* tools.
<!-- SECTION:FINAL_SUMMARY:END -->
