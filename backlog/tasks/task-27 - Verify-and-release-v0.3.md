---
id: TASK-27
title: Verify and release v0.3
status: Done
assignee:
  - '@claude'
created_date: '2026-12-18T21:28:59Z'
updated_date: '2026-12-20T21:33:08Z'
labels: []
milestone: m-2
dependencies:
  - TASK-29
  - TASK-30
  - TASK-31
  - TASK-32
  - TASK-24
  - TASK-23
  - TASK-34
  - TASK-37
references:
  - PRD Backlog Task Report pane for Claude Code.md
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
priority: high
type: task
ordinal: 27000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
v0.3 adds backlog.md 2.0 support alongside 1.57.4 (decision-9), plus the Definition of Done checklist (FR-13) and unanswered questions as Needs you (FR-15). It ships once the tasks it depends on pass on both CLI versions and earlier behaviour is unchanged. The other m-2 tasks may follow as v0.3.x releases.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 All automated tests pass on both fixture sets, including the v0.1 release acceptance criteria
- [x] #2 A manual smoke test passes in the terminal on backlog.md 1.57.4 and 2.0.0, and in the desktop app on 1.57.4 (the desktop app on 2.x is not testable: it ignores a project's env.PATH)
- [x] #3 The 2.0 smoke test covers the upgrade notice on a committed 1.x copy, a two-project workspace root, the accidental workspace root, and a refused move to Done (open AC) giving no Done card and no collapse
- [x] #4 Coexistence with backlog-pane is checked again
- [x] #5 A report_progress note with cmd.exe metacharacters is stored verbatim through the Windows shim
- [x] #6 Build and tests are run again on the current Claude Code release
- [x] #7 The smoke test shows the Definition of Done checklist and the open-DoD line on the Done card, and a 2.0 question raising and clearing Needs you
- [x] #8 The release is tagged v0.3.0
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-20, prepared on feat/v0.3: version 0.3.0 in plugin.json, package.json and package-lock.json (not tagged).
AC #1: npm test 380 pass / 0 fail; the main suites run on the 1.57.4 and 2.0.0 fakes, release.test.tsx (the v0.1 release AC) included. AC #6: npm run build exits 0 with the type check, on Claude Code 2.1.353 (claude --version; the newest installed).
Headless live checks (claude -p --plugin-dir <repo>, installed copy disabled at local scope in each scratch project and re-enabled afterwards; 2.x put first on PATH for those commands only, with --strict-mcp-config):
- C:\temp\lc-v1 (1.57.4): /report drew BACK-1; report_progress checked AC #1 and DoD #1 and stored a note with & | < > ^ % "quoted" verbatim; after a move to Done the log collapsed into the final summary (multi-line edit through the Windows shim).
- C:\temp\lc-v2 (2.0.0): the same checks pass; a backlog task ask question raised the Needs-you toast and marker and answering cleared it in the same session; Done with AC #2 open was refused, the task stayed In Progress and nothing collapsed; after AC #2 the move to Done collapsed the log.
- C:\temp\lc-ws (2.0.0 two-project root): /report showed 'Root · BACK-1'; /report shop/BACK-1 explained why it was not shown; report_progress without project was denied naming both projects; with project shop it landed in shop.
- C:\temp\lc-acc (B3 accidental root): the first 2.x call upgraded it (one toast); report_progress without project landed with --project .; no 'Cannot read project' toast; header 'Legacy'.
- C:\temp\lc-up (committed 1.x copy): /report's first 2.x call upgraded AGENTS.md and the toast asked to review it with git status.
Toasts and status lines were read from --debug-file logs (headless sessions keep them there). Left for the user: AC #2, #3, #4, #5, #7 (manual smoke test in the terminal and the desktop app, per Manual-Checks.md) and #8 (tag).

2026-12-20: Manual-Checks.md rewritten for the v0.3 smoke test: sections A (terminal 1.57.4), B (terminal 2.x), C (upgrade notice), D (two-project root), E (accidental root), F (desktop 1.57.4), G (desktop 2.x), then known behaviour, failure capture, release and cleanup. 2.x reaches Claude sessions through each scratch project's .claude/settings.local.json env.PATH (checked headless in C:\temp\v03-envprobe: the mod and the Bash tool both ran 2.0.0 with the shell PATH on 1.57.4); the user-scoped Backlog MCP server under 2.x prints 'no longer supported' and exits 1, changing nothing.
Incident: during the headless checks one 2.0.0 command (task BACK-1 --plain) ran in this repository because its cd came after it. It wrote AGENTS.md and rewrote CLAUDE.md's Backlog.md block to the 2.0.0 instructions (committed by mistake in 1aab43f); it moved no task data and left backlog/config.yml unchanged. Reverted in 8fb8f39.

2026-12-20, from the user's smoke test: the desktop app on backlog.md 2.x is not testable with this desktop build, as the user decided. In C:\temp\v03-d2 (trusted, .claude/settings.local.json env.PATH with C:\temp\backlog-2 first) a desktop Code tab session's shell tool ran 1.57.4, also after app restarts, and a 2.x question raised no Needs you banner, so the mod's backlog calls were 1.57.4 too. Terminal Claude 2.1.353 honours the same setting. The only alternative, 2.x first on the user-level PATH, would reach every program and let the user-scoped Backlog MCP server upgrade other 1.x projects. Manual-Checks.md section G now records this; AC #2 is the user's to tick or reword.

2026-12-20: AC #2 reworded at the user's request to cover the desktop app on 1.57.4 only.

Accepted decision-10, decision-11, decision-12 and the v0.3 amendments to decisions 3, 4, 6, 7 and 8; decision-2 superseded.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
v0.3.0 released for backlog.md 1.57.4 and 2.0.x: smoke test passed in the terminal on 1.57.4 and 2.0.0 and in the desktop app on 1.57.4 (desktop on 2.x not testable: the app ignores a project's env.PATH); decisions 10-12 and the v0.3 amendments accepted; tagged and published.

Report log, collapsed by backlog-report: 3 reports from 2026-12-20 19:46 to 2026-12-20 21:25.
- Automated and headless checks pass — 380 tests, build OK; headless checks pass on 1.57.4 and 2.0.0
- Handed over for the manual smoke test
- Manual smoke test A to F passed
- Needed you (awaiting approval, 2026-12-20 20:00): Run Manual-Checks.md (AC #2, #3, #4, #5, #7), accept decisions 10-12 and the v0.3 amendments, then merge, tag v0.3.0 and release.
- Needed you (awaiting approval, 2026-12-20 21:25): User reports sections A to F passed (terminal on 1.57.4 and 2.0.0, desktop on 1.57.4); desktop on 2.x not testable (section G). Left for the user: AC #2 (tick or reword), accept decisions, merge, tag v0.3.0, release.
<!-- SECTION:FINAL_SUMMARY:END -->
