---
id: TASK-24
title: Support Backlog.md 2.0 workspaces (FR-14)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:57Z'
updated_date: '2026-12-20T18:30:10Z'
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
- [ ] #1 List entries that carry a project are keyed by (project, id) for the active task, the pin, the last active task and the collapse
- [ ] #2 On CLI major 2, task view and edit calls pass --project <entry project> before task, which also covers the accidental workspace root; --project is never sent to 1.57.4
- [ ] #3 report_progress takes an optional project input, and a "Choose a project" refusal returns a deny that tells Claude to pass it
- [ ] #4 /report <project>/<id> selects a task in a given project
- [ ] #5 At a workspace root the header and status line show the project name
- [ ] #6 Argument tests cover 1.57.4, a 2.0 single project, a 2.0 workspace root and the 2.0 accidental workspace root
- [ ] #7 A decision records where --project goes and what it means on each CLI version
<!-- AC:END -->
