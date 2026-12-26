---
updated_date: '2026-12-26T10:32:50Z'
id: decision-16
title: >-
  Keep the stale-report hint in the compact layout; draw compact errors as one
  line without Retry (TASK-42)
date: '2026-12-20T22:53:53Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The review (RB-13) found that the compact layout (mobile, and the desktop widget) drew a Retry button where clicks may not reach, and a stale-report hint outside the original PRD compact set of header, banner and current step. TASK-42 AC 2 allows either trimming the hint or amending the PRD. The PRD's Surfaces NFR was already amended in v0.3 (TASK-37) to list the stale hint in the compact set: "Mobile and the desktop widget show a compact layout: banner, header, current step and the stale-report hint".
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- The compact layout keeps the stale hint, as the PRD already says: it is one line and answers the PRD goal "can tell … whether Claude needs them" when the report has gone quiet.
- In the compact layout an error is one line of text, `<error title>. Run /report to try again.`, truncated to fit, with no Retry button. /report rebuilds the pane and restarts the watch, as Retry does.
- The full layout keeps the error's lines and its Retry button.
- The PRD's "planned for v0.4" sentence, doc-1 and CLAUDE.md are updated to say so.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- A widget or phone shows a failure without a control that may not work; the user acts from the prompt (/report) instead.
- Unlike Retry, /report does not ask backlog --version again; a CLI upgraded mid-session is picked up at the next session or from the full pane's Retry.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Trim the hint from the compact layout: loses the only sign of a stale report on a phone, and the PRD already lists it.
- Keep Retry in the widget: it may not take clicks there.
- Show nothing on error in the compact layout: the user cannot tell a failure from an idle pane.
<!-- SECTION:ALTERNATIVES:END -->

