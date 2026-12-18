---
id: TASK-5
title: Implement buildEditArgs(report)
status: To Do
assignee: []
created_date: '2026-12-18T21:28:44Z'
labels: []
milestone: m-0
dependencies:
  - TASK-3
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - https://github.com/MrLesk/Backlog.md/blob/main/CLI-INSTRUCTIONS.md
priority: high
type: feature
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The report_progress tool must write only through `backlog task edit`, so Backlog.md's own validation still applies. Building the argument array in a pure function lets the exact CLI call be tested without Claude Code, and avoids shell quoting bugs with notes that contain quotes or symbols.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A report with checkAc [3] and state working gives `task edit <id> --check-ac 3 --append-notes "- [YYYY-MM-DD HH:MM] working · <step> — <note>"` as an argument array
- [ ] #2 When checkAc is empty or missing, `--check-ac` is left out
- [ ] #3 Several AC numbers are joined with commas
- [ ] #4 The local date and time come from an injected clock so tests are deterministic
- [ ] #5 An invalid state, an empty step or a missing taskId is rejected with a clear error
- [ ] #6 Unit tests cover each case above
<!-- AC:END -->
