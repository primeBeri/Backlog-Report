---
id: TASK-30
title: Serialise the mod's writes and make the collapse safe
status: To Do
assignee: []
created_date: '2026-12-20T18:30:08Z'
labels: []
milestone: m-2
dependencies:
  - TASK-29
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: high
type: bug
ordinal: 30000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
backlog.md 1.57.4 edits files read-modify-write with no lock. The review reproduced lost updates: a status edit racing an `--append-notes` edit lost one write in 2 of 5 and 2 of 6 trials, while report_progress still said "Logged" (W1, CC-1, RB-3). The collapse plans from one read and writes `--notes` later, so a line appended in between is lost. backlog.md 2.0 locks instead: the losing edit exits 1 with "TASK-n is being modified by another process", so the mod's background collapse can make report_progress, or Claude's own `task edit -s Done`, fail (B4). Release-critical for v0.3.0. See W1 and B4 in the review.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 All edits the mod sends go through one queue, one at a time
- [ ] #2 An edit refused with "being modified by another process" (2.0) is retried a bounded number of times
- [ ] #3 On 1.57.4, report_progress checks that the logged line is in the fresh task JSON and tells Claude to report again if it is missing, without re-appending blindly
- [ ] #4 The collapse waits about 3 s after the move to the final status, reads the task again and does nothing if the notes changed
- [ ] #5 A fake-CLI test interleaves a report with a collapse and shows no line is lost
- [ ] #6 decision-7, the PRD risks and the README describe the remaining risk, including that Claude may need to retry its own move to Done while a collapse runs
<!-- AC:END -->
