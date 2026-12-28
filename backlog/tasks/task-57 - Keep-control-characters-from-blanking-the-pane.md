---
id: TASK-57
title: Keep control characters from blanking the pane
status: Done
assignee:
  - '@claude'
created_date: '2026-12-27T18:25:32Z'
updated_date: '2026-12-28T01:55:45Z'
field_updated_at:
  status: '2026-12-28T01:55:45.410Z'
  assignee: '2026-12-28T01:53:12.290Z'
  content: '2026-12-28T01:55:45.410Z'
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
  - at: '2026-12-28T01:53:12Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T01:55:45Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Review F3. The engine refuses the whole pane tree when any text in it holds a control character such as ESC, so the user sees no task, no error and no Retry. A step or note quoting coloured test output is enough, and it is saved in the task file, so a restart does not help. With FORCE_COLOR set in the environment, every CLI error arrives coloured: the error screen is blank and a missing task is not recognised as missing. The v0.5 features draw more free text, so they depend on this.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A title, note, question, DoD item, final summary or error message holding ANSI sequences or control characters draws on all four surfaces without them
- [x] #2 report_progress writes no control characters into the task file, and its landed-line check still passes
- [x] #3 Toasts, the status line and the /report text are cleaned in the same way
- [x] #4 With FORCE_COLOR=1 inherited, CLI errors are classified and shown as they are without it
- [x] #5 Tabs, line breaks, emoji and text without control characters are unchanged
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Probe which characters the engine refuses, on all four surfaces, and how the real CLIs colour errors under FORCE_COLOR=1.
2. Red tests in tests/clean.test.tsx: the pure clean() rules, a task whose every text holds them on four surfaces, report_progress, toasts, status line, /report, and coloured CLI errors.
3. hooks/lib/clean.ts: remove whole ANSI sequences, then the other control characters except tab and line breaks. Use it where text enters (view model, list entries, CLI and watch errors, digest entries, the log line) and again where the pane, toasts, status line and /report text are drawn.
4. Leave hand-written notes as they are when the collapse writes them back.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Probed on Claude Code 2.1.358, all four surfaces: the engine refuses a drawing with any C0 control except tab, LF and CR, and with DEL or C1; bidirectional marks, zero-width characters and lone surrogates draw. FORCE_COLOR=1 colours stderr on 1.57.4, 2.0.6 and 2.1.1, never the JSON.
Red first: 31 of the new tests failed, then npm test 914 pass, 0 fail; type check run.
Choices: an ANSI string with no terminator loses only its ESC, so no text after it is lost. The collapse cleans the log lines it moves but writes hand-written notes back as they were. The mod does not set FORCE_COLOR=0 for the CLI (the review's extra suggestion): cleaning its errors is enough, and does not depend on the environment.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Control characters and ANSI sequences no longer blank the pane. clean() (hooks/lib/clean.ts) removes them where text enters the mod (task JSON, CLI and watch errors, what report_progress writes) and again where the pane, toasts, status line and /report text are drawn. Coloured CLI errors are classified as plain ones. Tabs, line breaks, emoji and ordinary text are unchanged.
<!-- SECTION:FINAL_SUMMARY:END -->
