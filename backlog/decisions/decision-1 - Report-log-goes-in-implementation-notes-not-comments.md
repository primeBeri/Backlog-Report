---
updated_date: '2026-12-18T21:29:04Z'
id: decision-1
title: Report log goes in implementation notes, not comments
date: '2026-12-18T21:27:11Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
PRD open question 2 asked whether report_progress should log to implementation notes or comments. Backlog.md's guide says implementation notes are for execution progress and comments are for discussion.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Each report is appended to the task's implementation notes as one line in the format '- [YYYY-MM-DD HH:MM] <state> · <step> — <note>' (local date and time, for example '- [2026-12-18 14:05] working · Running tests'), via 'backlog task edit --append-notes'. Only lines in that format are shown in the pane's log. The date is included from v0.1 so no task file in git ever holds an undated log line, and the parser never needs to accept two formats.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
The log is versioned with the task file and readable after the session. Hand-written notes sit alongside log lines and are ignored by the parser. Long tasks grow their notes; see the v0.2 task to collapse log lines into the final summary on Done.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Comments: rejected, because Backlog.md reserves them for discussion rather than execution progress.
Time only ([HH:MM]): rejected, because a log that spans more than one day cannot be ordered or aged, and adding the date later would leave old and new formats mixed in task files already in git.
<!-- SECTION:ALTERNATIVES:END -->

