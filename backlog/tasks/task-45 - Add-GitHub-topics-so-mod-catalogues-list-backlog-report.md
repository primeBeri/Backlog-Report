---
id: TASK-45
title: Add GitHub topics so mod catalogues list backlog-report
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-20T22:02:07Z'
updated_date: '2026-12-28T10:47:51Z'
field_updated_at:
  status: '2026-12-28T10:47:51.708Z'
  assignee: '2026-12-26T12:27:11.108Z'
  content: '2026-12-28T10:47:51.708Z'
labels:
  - outreach
milestone: m-5
dependencies:
  - TASK-44
  - TASK-62
references:
  - https://github.com/karanb192/awesome-claude-code-mods
  - https://github.com/testy-cool/awesome-claude-code-mods
documentation:
  - doc-3
priority: low
type: chore
ordinal: 45000
workflow_history:
  - at: '2026-12-26T12:27:11Z'
    from: To Do
    status: In Progress
    checked: {ac: [1]}
  - at: '2026-12-27T18:25:44Z'
    from: In Progress
    status: To Do
  - at: '2026-12-28T10:47:51Z'
    from: To Do
    status: In Progress
    checked: {ac: [2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The repository has no GitHub topics, and backlog-report is missing from the largest Claude Code mod catalogue (karanb192/awesome-claude-code-mods, about 9,900 mods on 2026-12-20). That catalogue discovers mods by scanning GitHub and, per its README, usually picks up a repository with the claude-code-mod topic within a few hours of its next push. testy-cool/awesome-claude-code-mods then announces new entries from that scan in a weekly issue. Waits for the README image so the listing shows it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 primeBeri/Backlog-Report carries the topics claude-code-mod, claude-code-plugin and backlog-md
- [x] #2 After the next push, the repository appears in the karanb192/awesome-claude-code-mods catalogue, or the reason it does not (for example a validation warning) is recorded in the notes
- [ ] #3 Any access warnings the catalogue reports for the mod are reviewed and either fixed or explained in the README
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Add the three topics
2. After the next push, look for the mod in the catalogue
3. Review its access warnings
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26: topics claude-code-mod, claude-code-plugin and backlog-md added. Not in the catalogue yet: its last published scan is dated 2026-12-23, before the topics, and its open scan PR (karanb192/awesome-claude-code-mods#712) does not name the mod either. A scan finds a repository by its topic within a few hours of its next push, but the mod appears only when the maintainer merges that scan's PR. Look again on 2026-12-30: search https://mods.aidojo.si/mods.json for primeBeri/Backlog-Report. For AC #3, expect access level L2 (it runs processes); the README's new 'What it can access' section explains it.

2026-12-27: on hold until v0.4.1 is released (TASK-62), at the user's decision, because npm now installs backlog.md 2.1.0, which v0.4.0 refuses. The topics stay on, so the catalogue may still list the mod by itself meanwhile.

2026-12-28: the steps, and any text to post, are now in doc-3 (Outreach texts and steps), with the versions v0.4.1 was tested with. Manual-Checks.md holds the v0.4.1 smoke test.

2026-12-28, v0.4.1 released: the catalogue was scanned today (10,538 mods) and does not list the mod. Reason: its scanner has found the repository but not checked it yet; it is number 18,406 of 21,270 in the deferred list of data/discovery.json. No validation problem is recorded. The way round the queue is a pull request that adds one line to data/seeds.txt (contributing.md); the user decides (doc-3, section 3). AC 3 waits for the listing.
<!-- SECTION:NOTES:END -->
