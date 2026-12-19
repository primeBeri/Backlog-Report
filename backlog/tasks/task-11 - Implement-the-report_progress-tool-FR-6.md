---
id: TASK-11
title: Implement the report_progress tool (FR-6)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:48Z'
updated_date: '2026-12-19T00:07:30Z'
labels: []
milestone: m-0
dependencies:
  - TASK-5
  - TASK-8
  - TASK-10
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 11000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Claude needs one tool to call at each milestone that updates the task file and the pane together. Writing through the CLI keeps Backlog.md's validation, and opening the pane on the first call means the user does not need to remember `/report`.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The tool takes taskId, step, note (optional), checkAc (optional AC numbers) and state (working, blocked, awaiting-approval, done)
- [ ] #2 Each call makes exactly one `backlog task edit` call built by buildEditArgs
- [ ] #3 Given checkAc [3], the fake CLI receives `task edit <id> --check-ac 3 --append-notes "- [YYYY-MM-DD HH:MM] working · …"` and the pane shows 3 / 5 within 2 s (release AC 2)
- [ ] #4 The call makes taskId the active task
- [ ] #5 The pane opens by itself on the first call in a session, and not on later calls
- [ ] #6 When the CLI refuses the edit, the tool returns the CLI error text to Claude
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Mod tests first (tests/report-progress.test.ts): schema of the tool; exactly one task edit built by buildEditArgs; release AC 2 (checkAc [3] -> exact argv with the dated line, pane at 3 / 5 within 2 s); pins the task; opens the pane on the first call only; a CLI refusal comes back as the CLI's text; an invalid report is refused before any CLI call.
2. Adapter: register report_progress (isDeferred false) at session start; serve it from a tool.run hook: validate, buildEditArgs with the time from $.clock.now(), client.edit, then pin, refresh and open the pane once per session (an autoOpened $.state value, so a reload does not reopen it).
3. Return a short text result naming the task, AC progress and the logged line.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
7 mod tests in tests/report-progress.test.ts (red first: no tool.call implementation), then green.
Decisions: the tool is registered with isDeferred false so its schema is always in the prompt; the time comes from $.clock.now() (mocked to 18 Dec 2026 14:05 in tests) and is formatted in local time; an invalid report or a CLI refusal is returned as { deny }, which the model reads as an error result carrying the CLI's own text; the once-per-session auto-open is kept in a $.state value (autoOpened) so a mod reload does not reopen the pane.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented report_progress (registered as mcp__backlog-report__report_progress, served by a tool.run hook in the adapter). Each call validates the input, makes exactly one 'backlog task edit' built by buildEditArgs (with --check-ac when AC are named and a dated --append-notes line), pins the task, redraws the pane from the task file and opens the pane on the first call of the session only. CLI refusals reach Claude as the CLI's error text. 7 mod tests cover release AC 2 (exact argv, pane at 3 / 5 within 2 s); 76 tests pass; build passes.
<!-- SECTION:FINAL_SUMMARY:END -->
