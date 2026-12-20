---
id: TASK-30
title: Serialise the mod's writes and make the collapse safe
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T18:30:08Z'
updated_date: '2026-12-20T18:57:56Z'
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
- [x] #1 All edits the mod sends go through one queue, one at a time
- [x] #2 An edit refused with "being modified by another process" (2.0) is retried a bounded number of times
- [x] #3 On 1.57.4, report_progress checks that the logged line is in the fresh task JSON and tells Claude to report again if it is missing, without re-appending blindly
- [x] #4 The collapse waits about 3 s after the move to the final status, reads the task again and does nothing if the notes changed
- [x] #5 A fake-CLI test interleaves a report with a collapse and shows no line is lost
- [x] #6 decision-7, the PRD risks and the README describe the remaining risk, including that Claude may need to retry its own move to Done while a collapse runs
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. hooks/lib/write-queue.ts: a promise-chain queue and a landed-line check.
2. Client: edits go through the injected queue; a refusal matching 'is being modified by another process' is retried up to 3 times with an injected wait (the adapter passes $.clock.sleep).
3. Adapter: the collapse runs detached, plans from one read, sleeps 3 s, re-reads and writes only if the plan is unchanged (toast otherwise); report_progress re-reads the task after its edit and denies with 'call report_progress again' when the line is missing.
4. Tests: queue, retry, bounded retry, landed-line check, report interleaved with a waiting collapse; collapse tests move the mocked clock past the wait.
5. Docs: decision-7 consequences, PRD risk row, README.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implementation: createWriteQueue() in hooks/lib/write-queue.ts is module-level in the adapter and passed to every client, so report_progress and the collapse share it. LOCKED retries: 3, waits 400/800/1200 ms through $.clock.sleep. The landed-line check runs on every CLI version (on 2.0 the lock makes a lost line impossible, so it never fires there); it reuses the fresh read for the AC progress in the answer, so the result no longer depends on what the pane shows. The collapse compares the whole planned argv (kept notes and digest) before and after the 3 s wait.
Test changes: collapse tests now call passCollapseWait(seen) (moves the mocked clock 6 x 1 s) after each /report, because the collapse no longer runs inside the refresh. Three report_progress tests that served a fixed 'after' snapshot recorded with a different line now use the replaying fake (fake.liveTask): the landed-line check would rightly read the snapshot as a lost update. Assertions unchanged.
Checks: npm test 176 pass / 0 fail; npm run build exit 0 with the type check.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Serialised the mod's writes and made the collapse safe (W1, CC-1, RB-3, B4). All mod edits go through one queue; an edit refused by backlog.md 2.0's lock is retried up to 3 times; report_progress re-reads the task and, if its line is missing (a lost update on 1.57.4), tells Claude to report again instead of claiming success or re-appending; the collapse runs in the background, waits about 3 s after the move, re-reads, and writes nothing (with a toast) if the notes changed. A fake-CLI test sends a late done report while a collapse waits and shows the line survives. decision-7, the PRD risk table and the README describe the remaining risk, including Claude retrying its own move to Done on 2.0. 176 tests pass; build passes. Follow-up: TASK-37 restructures the README's version sections (the 2.0 lock note sits under the 1.57.4 heading for now).

Report log, collapsed by backlog-report: 1 report at 2026-12-20 18:54.
- Designing the write queue
<!-- SECTION:FINAL_SUMMARY:END -->
