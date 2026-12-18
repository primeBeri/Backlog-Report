---
id: TASK-4
title: Implement parseLog(notes)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:43Z'
labels: []
milestone: m-0
dependencies:
  - TASK-3
references:
  - PRD Backlog Task Report pane for Claude Code.md
priority: high
type: feature
ordinal: 4000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The pane's current step and log come from implementation notes (see decision-1). Notes also hold hand-written text that must be left alone, so only lines in the agreed format may be read. This pure function is the core of FR-5 and release AC 4.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Lines in the format `- [YYYY-MM-DD HH:MM] <state> · <step> — <note>` (for example `- [2026-12-18 14:05] working · Running tests`) are parsed into timestamp, state, step and note
- [ ] #2 Lines with an invalid date or time are treated as malformed and ignored
- [ ] #3 A line with no note part (no ` — <note>`) is parsed with an empty note
- [ ] #4 Hand-written and malformed lines, and lines with an unknown state, are ignored
- [ ] #5 The result holds at most the 5 newest entries, newest first
- [ ] #6 The newest entry is exposed as the current step; with no entries there is no current step
- [ ] #7 Unit tests cover each case above
<!-- AC:END -->
