---
id: TASK-29
title: Harden the watch-failure, tool-result and session-start paths
status: To Do
assignee: []
created_date: '2026-12-20T18:30:07Z'
labels: []
milestone: m-2
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: high
type: bug
ordinal: 29000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The review found several paths where the pane or the tool misreports after a failure: a refresh already in flight overwrites "Live updates stopped" and leaves a frozen pane that looks normal (CC-2, RB-4); a watch failure leaves a stale status line and Needs-you marker (CC-8); report_progress can read as failed after its edit has landed, and `tool.run` has no `.catch` (RB-6, flagged by the validator); session.start awaits two CLI calls with a 30 s timeout (RB-7); JsonStreamReader wedges for good on a truncated value and watcher stderr is uncapped (RB-2), which 2.0 makes likely because of its once-a-second "Cannot read project" warning in an accidental workspace root. Two decisions rely on behaviour no test covers (STD-8), and one test cannot fail (STD-9). Release-critical for v0.3.0. See section 4 of the review.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A watch failure is still shown when a slow refresh that started earlier completes afterwards
- [ ] #2 A watch failure clears the status line entry and the Needs-you marker
- [ ] #3 report_progress always returns a string once its edit has landed, even if the refresh or opening the pane throws, and tool.run has a .catch
- [ ] #4 session.start does not await the first refresh; CLI reads time out after 10 s and show "backlog did not answer" with a Retry button
- [ ] #5 JsonStreamReader resynchronises after an unbalanced bracket or truncated value, and its buffer and the watcher stderr are capped
- [ ] #6 Retry and session.start share one rule for starting the watch
- [ ] #7 Tests cover no Needs-you toast on a Done card and no CLI calls on the minute tick, and the "refused move to Done collapses nothing" test is rewritten so it can fail
<!-- AC:END -->
