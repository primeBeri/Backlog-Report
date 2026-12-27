---
id: TASK-84
title: Drop support for backlog.md 1.x
status: To Do
assignee: []
created_date: '2026-12-27T19:05:01Z'
updated_date: '2026-12-27T19:07:55Z'
field_updated_at:
  content: '2026-12-27T19:07:55.400Z'
labels: []
milestone: m-6
dependencies:
  - TASK-62
decisions:
  - decision-18
priority: high
type: chore
ordinal: 83000
workflow_history:
  - at: '2026-12-27T19:05:02Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-18 supports the current and the previous schemaVersion, so v0.5 leaves out backlog.md 1.x (schemaVersion 1). 1.x is the default profile throughout hooks/lib, needs guards around --project, lacks questions, workflowHistory and workspaces, and has its own warnings about concurrent edits. Removing it before register.tsx is split leaves less to move. It must not reach main before v0.4.1, the last release for 1.x, is tagged.

If npm's latest backlog.md emits a newer schemaVersion by then, apply the policy again: the two newest stay.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 With backlog.md 1.57.4 on PATH the pane shows that it is not supported, names the version to install, and warns that 2.x upgrades project files on its first command, so commit first
- [ ] #2 With backlog.md 1.57.4 on PATH, report_progress sends no edit and its answer gives the same reason
- [ ] #3 Apart from the refusal message in AC #1, hooks/ has no 1.x branch, default profile or install command; the 2.x upgrade notice and the recorder's --legacy-cli option stay
- [ ] #4 The recordings are one set per supported schemaVersion, from its newest release, and the main suites run on those sets only; upgrade.legacy-data.stderr, now only in the 2.0.0 set, moves to a kept set
- [ ] #5 Everything the mod does on the remaining versions is unchanged, including the elapsed time of a task with an empty workflowHistory
- [ ] #6 The README, plugin.json, PRD and CLAUDE.md no longer say that 1.x is supported, and the README says that v0.4.1 is the last release for it
- [ ] #7 No document links to a removed fixture folder, the kept fixture READMEs describe their files without the removed sets, and the method in doc-2 names a folder that exists
<!-- AC:END -->
