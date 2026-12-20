---
updated_date: '2026-12-20T21:31:01Z'
id: decision-11
title: >-
  Name a task by (project, id) and send --project before task on backlog.md 2.x
  only (TASK-24)
date: '2026-12-20T19:20:02Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
backlog.md 2.0 adds workspaces. At a workspace root, `task <id> --json` for an id in several projects and every bare `task edit` exit 1 until `--project <id>` is passed (B2). The 2.0 upgrade can turn an ordinary 1.x project into such a root when its config keeps a `projects:` entry naming an existing folder (B3); `--project .` works there. In 2.0, `--project` is a global selector placed before `task`; `--project` after `task edit` is an unknown option. In 1.57.4 the global form is an unknown option, and `--project` after `task edit` rewrites the task's project field. Only 2.0 list entries carry `project`, `treePath` and `projectName` (1.57.4's `project` is a task field, usually null); task views carry none of them. decision-9 D4 asks for full workspace support in v0.3.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- A task is named by (project, id). Pins, the last active task and the collapse map store it as `project/id` (`./BACK-1` for the root project) when the list entry carries a project, and as the bare id otherwise. A bare id still matches the id in any project.
- The project comes from the 2.x list entry only (`summariesOf`); on CLI major 1 every entry's project is dropped.
- On CLI major 2, task reads and edits for an entry with a project send `--project <entry.project>` as the first arguments, before `task`. This covers the accidental root, whose entries carry `project: "."`. A 2.0 single project has no entry project, so its arguments are unchanged.
- `--project` is never sent to backlog.md 1.x, in any position: buildEditArgs, planCollapse and the client get the project only through `projectFor(cli, …)`, which gives none on major 1.
- report_progress takes an optional `project` input (ignored on 1.x). Without one, when 2.x refuses the edit for want of a project (nothing is applied), the mod reads the task list once: if the id is in exactly one project it sends the edit again with that project; otherwise it denies, naming the projects and telling Claude to call again with `project`.
- `/report <project>/<id>` selects a task in a named project. At a root the pane header (before the id) and the status-line entry start with the project's name (`projectName`, else its id).
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The pane, report_progress and the collapse work at a 2.x workspace root and at the accidental root with no setting.
- At a root, a report without `project` for an id in one project costs one refused edit and one list read before the edit lands; for an id in several projects Claude gets a deny and must call again.
- Old session values (bare ids) still select, since a bare id matches any project.
- The view's header gains an optional project (state shape view-5).
- TASK-25 (m-3) can build per-project scoping and grouping on the (project, id) key.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- A configured project passed to every call (TASK-24's first premise): wrong for both CLIs, and on 1.57.4 it would rewrite task data.
- Always send `--project` on 2.x (`.` by default): picks the wrong project at a root, and adds a flag a 2.0 single project does not need (there, `--project shop` is refused as an unknown project; `--project .` was not recorded).
- Deny at once when report_progress has no project at a root: correct but makes Claude call twice even when the list names one project, which is every call at the accidental root.
<!-- SECTION:ALTERNATIVES:END -->

