---
updated_date: '2026-12-20T19:38:29Z'
id: decision-3
title: 'Status line: one composed entry, needs-you marker takes precedence (TASK-17)'
date: '2026-12-19T12:49:19Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
FR-10 adds a status line entry (`TASK-12 · 3/5 AC · Running tests`). FR-7 (v0.1) already uses the status line for the needs-you marker (`Needs you · <id> · <reason>`). `$.ui.status` holds one line per plugin, so the two must share it.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Compose one line from the pane state on every refresh:
- needs-you (newest entry blocked or awaiting-approval): the v0.1 marker, word for word;
- otherwise, a task view that is not a Done card: `<id> · <checked>/<total> AC · <step>` (the AC part left out with no AC, the step part with no report), the step cut to 40 characters with an ellipsis;
- loading: leave the line as it is;
- empty, error, Done card: clear it.
The last line sent is kept in `$.state` (key `status`) and `$.ui.status` is called only when the line changes, so a reload neither repeats nor strands it.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The v0.1 marker text and toast are unchanged.
- After needs-you clears, the line shows the progress entry instead of going blank, so the v0.1 test "the next working report clears the banner and the marker" now asserts that the line no longer starts with "Needs you" (it asserted undefined).
- One more `$.state` key in the contract.
- Amended for v0.3 (proposed with it): at a backlog.md 2.x workspace root the entry starts with the project's name (`Shop · BACK-1 · 0/1 AC`, TASK-24, decision-11); an unanswered 2.x task question shows the same marker form, with the question as the reason (`Needs you · BACK-4 · <question>`, TASK-34, FR-15). The rule above is otherwise unchanged.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Both at once (`Needs you · … | TASK-12 · 3/5 AC · …`): long, and truncation would eat the reason.
- Prefix the entry (`⚠ TASK-12 · …`): changes the v0.1 marker text.
- Keep the marker only while needs-you and never show progress then: chosen, it is this option.
<!-- SECTION:ALTERNATIVES:END -->

