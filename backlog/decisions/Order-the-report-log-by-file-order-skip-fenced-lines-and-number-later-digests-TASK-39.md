---
updated_date: '2026-12-28T02:00:19Z'
id: decision-13
title: >-
  Order the report log by file order, skip fenced lines and number later digests
  (TASK-39)
date: '2026-12-20T22:33:55Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The review (CC-6, CC-7, CC-10) found three report log edge cases. A step ending in " —" written with a note gives "step — — note", which the parser split at the first " — ". The log was ordered by timestamp, so a DST fall-back or a skewed clock made an older entry current and could leave the Needs-you banner up after a later working report. The collapse (decision-7) removed log-format lines that sat in code fences as examples, and a task reopened and finished again got a second digest with the same heading as the first. The installed v0.3 reads the same task files, so the log line format cannot change.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- Order: the log is in file order. report_progress only appends, so the last appended log line is the current entry and the newest in the pane, whatever its clock time. The elapsed-time fallback of decision-4 follows the same order: the spell starts at the first entry appended after the last appended done entry.
- Separator: the parser splits a line at the first " — " that is not followed by another em dash, so a step may end in " —" and the note may hold more " — ". report_progress writes an em dash that stands alone in the step (" — ", or at its start or end) as a hyphen, and one that starts the note as a hyphen, so the lines it writes are unambiguous to v0.3 readers too.
- Fences (changed by TASK-59, 2026-12-28): lines inside a fenced code block are neither parsed nor removed by the collapse. A block is three or more backticks or tildes, indented at most three spaces or following list markers on a list item's line, closed by a run of the same character at least as long. A block opened on a list item's line also ends with that item. A fence that nothing closes is ordinary text: until v0.4.0 it ran to the end of the notes, as in CommonMark, and hid every later report.
- Digests: the first digest keeps the v0.3 heading "Report log, collapsed by backlog-report: …". When the final summary already holds n digests, the next is headed "Report log n+1 (after the task was reopened), collapsed by backlog-report: …".
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The log line format is unchanged, so v0.3 and v0.4 read each other's lines; v0.3 still misreads an old "step — — note" line that v0.4 now reads right.
- A line pasted out of order by hand becomes the current entry if it is last in the notes.
- Amends decision-4 (spell start by file order) and decision-7 (fenced lines stay; later digests are numbered).
- A log-format line in an unclosed fence now counts as a report (TASK-59): showing an example is a smaller fault than hiding a Blocked report.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Keep timestamp order and break ties by file order (v0.3): wrong after a DST fall-back.
- Store seconds or a sequence number in each line: changes the format the installed v0.3 reads.
- Strip every em dash from steps: changes steps such as "Range 1—3" for no gain.
<!-- SECTION:ALTERNATIVES:END -->

