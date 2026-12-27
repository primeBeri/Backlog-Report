---
id: TASK-57
title: Keep control characters from blanking the pane
status: To Do
assignee: []
created_date: '2026-12-27T18:25:32Z'
labels: []
milestone: m-4
dependencies: []
references:
  - Review-2026-12-27-v0.4.md
priority: high
type: bug
ordinal: 56000
workflow_history:
  - at: '2026-12-27T18:25:32Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F3. The engine refuses the whole pane tree when any text in it holds a control character such as ESC, so the user sees no task, no error and no Retry. A step or note quoting coloured test output is enough, and it is saved in the task file, so a restart does not help. With FORCE_COLOR set in the environment, every CLI error arrives coloured: the error screen is blank and a missing task is not recognised as missing. The v0.5 features draw more free text, so they depend on this.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A title, note, question, DoD item, final summary or error message holding ANSI sequences or control characters draws on all four surfaces without them
- [ ] #2 report_progress writes no control characters into the task file, and its landed-line check still passes
- [ ] #3 Toasts, the status line and the /report text are cleaned in the same way
- [ ] #4 With FORCE_COLOR=1 inherited, CLI errors are classified and shown as they are without it
- [ ] #5 Tabs, line breaks, emoji and text without control characters are unchanged
<!-- AC:END -->
