---
updated_date: '2026-12-20T18:16:16Z'
id: decision-4
title: >-
  Elapsed time counts from the first log entry of the current spell (TASK-18,
  FR-11)
date: '2026-12-19T12:49:20Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
FR-11 asks for the time since the task entered In Progress, from `workflowHistory`. backlog.md 1.57.4 has no workflowHistory (not in `task <id> --json`, not in the file; found in TASK-2). The mod must stay CLI-only, must not change the log format, and the installed v0.1.0 reads the same files.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Derive the start from the report log already in the notes: the timestamp of the earliest log entry after the newest `done` entry (the first report of the current spell of work). Show it only while the task is in the configured In Progress status and that start is in the past; otherwise hide it. Computed by a pure function with an injected clock; no new data is written. TASK-18's AC #1 to #3 and title are reworded to say this.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- A move to In Progress is not itself recorded: the clock starts at the first report, so it reads short by however long Claude worked before its first report_progress call (the prompt guidance asks for a call at task start).
- A task moved back to To Do and resumed without a `done` report keeps counting from its first spell.
- Once a newer backlog.md exposes workflowHistory, the source can switch with no format change.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- A marker line written by report_progress: writes something new to task files, and misses moves made with the CLI (Claude usually changes status that way).
- `updatedAt`: changes on every edit, so it measures time since the last edit, not since the start.
- The mod notes status changes it sees in the watch and keeps them in `$.store`: misses every move made while no session runs, and the data would live outside the task file.
- git history of the task file: not CLI-only.
- Move FR-11 to a later milestone: left the Should row undone although a CLI-only source exists.
<!-- SECTION:ALTERNATIVES:END -->

