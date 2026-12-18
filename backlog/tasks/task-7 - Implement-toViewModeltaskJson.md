---
id: TASK-7
title: Implement toViewModel(taskJson)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:45Z'
labels: []
milestone: m-0
dependencies:
  - TASK-4
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 7000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pane must redraw from task JSON alone, never from its own memory, so the same view appears whether a report came from the tool, from Claude using the CLI, or from a person editing the task. A pure view-model builder makes that testable and lets the terminal, desktop and mobile layouts share one set of facts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The view model holds the task ID, title, status and priority
- [ ] #2 AC progress is given as checked out of total (for example 2 / 5); with 0 AC no progress bar is shown
- [ ] #3 JSON with a schemaVersion other than 2 gives a version error and no task data (release AC 7)
- [ ] #4 The needs-you state and its reason come from the newest log entry when its state is blocked or awaiting-approval
- [ ] #5 A compact variant holds only the header, banner and current step for mobile
- [ ] #6 Unit tests run against the recorded fixtures
<!-- AC:END -->
