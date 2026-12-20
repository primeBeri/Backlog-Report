---
id: TASK-24
title: Support Backlog.md 2.0 workspaces (FR-14)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:57Z'
updated_date: '2026-12-20T21:31:27Z'
labels: []
milestone: m-2
dependencies:
  - TASK-32
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - https://github.com/MrLesk/Backlog.md/blob/main/CLI-INSTRUCTIONS.md
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: high
type: feature
ordinal: 24000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 2.0 adds workspaces. At a workspace root, `task <id> --json` and the bare `task edit` that report_progress sends both exit 1 until `--project <id>` is passed, so the core tool fails every time (B2). Ordinary single-project users can hit this: the 2.0 upgrade keeps an old `projects:` entry that names an existing folder and turns the project into a broken workspace root; `--project .` works there (B3, reproduced). In 2.0 `--project` is a global selector placed before `task`. On 1.57.4, `--project` after `task edit` rewrites the task's project field, so it must never be sent to 1.57.4. The original premise of this task (a configured project passed to every call) was wrong for both CLIs. D4 in decision-9: full support, release-critical.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 List entries that carry a project are keyed by (project, id) for the active task, the pin, the last active task and the collapse
- [x] #2 On CLI major 2, task view and edit calls pass --project <entry project> before task, which also covers the accidental workspace root; --project is never sent to 1.57.4
- [x] #3 report_progress takes an optional project input, and a "Choose a project" refusal returns a deny that tells Claude to pass it
- [x] #4 /report <project>/<id> selects a task in a given project
- [x] #5 At a workspace root the header and status line show the project name
- [x] #6 Argument tests cover 1.57.4, a 2.0 single project, a 2.0 workspace root and the 2.0 accidental workspace root
- [x] #7 A decision records where --project goes and what it means on each CLI version
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Pure hooks/lib/task-ref.ts: TaskRef (project, id), refKey/parseRef, summariesOf (project kept on CLI major 2 only), projectFor/projectArgs, projectsWith, NEEDS_PROJECT.
2. Selection, collapse map, edit args, collapse plan and client.getTask take the project; --project goes first, on major 2 only.
3. Adapter: pins/lastActive/collapse keys are refKeys; report_progress project input, retry with the only project the list names, else a deny; /report <project>/<id>; header and status line show the project name (view shape view-5).
4. Fake: workspaceRoot('root' | 'accidental'). Tests: tests/workspaces.test.tsx.
5. decision-11 (proposed).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Files: hooks/lib/task-ref.ts (new), select-active-task.ts, build-edit-args.ts, collapse.ts, backlog-client.ts, pane-state.ts, view-model.ts, status-line.ts, pane-tree.ts, register.tsx, types/index.d.ts; tests/support/fake-backlog.ts (workspaceRoot), tests/workspaces.test.tsx (17 tests).
Changed on purpose: tests/report-progress.test.ts's registration test now expects the project property.
At a root, a report without project for an id the list shows in one project is sent again with that project after 2.x's refusal (which applies nothing); with several, a deny names them. 339 tests pass; npm run build passes with the type check.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
backlog.md 2.x workspaces work: a task is named by (project, id), taken from 2.x list entries only. On CLI major 2, reads and edits of an entry with a project send `--project <project>` before `task`, which also fixes the accidental workspace root (B3, project `.`). Nothing sends --project to 1.57.4. report_progress takes an optional `project`. Without it, at a root, the mod uses the only project the list shows for the id, or denies and names the projects. `/report <project>/<id>` selects a task in a project. The header and status line show the project name at a root, and the collapse keys and edits by project. Argument tests cover 1.57.4, a 2.0 single project, a 2.0 root and the accidental root. decision-11 (proposed) records the rule.

Report log, collapsed by backlog-report: 1 report at 2026-12-20 19:20.
- Workspaces done — 339 tests pass; decision-11 proposed
<!-- SECTION:FINAL_SUMMARY:END -->
