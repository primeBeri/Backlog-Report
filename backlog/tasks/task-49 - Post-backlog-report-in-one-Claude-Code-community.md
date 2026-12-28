---
id: TASK-49
title: Post backlog-report in one Claude Code community
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-20T22:02:25Z'
updated_date: '2026-12-28T10:47:52Z'
field_updated_at:
  status: '2026-12-28T10:47:52.464Z'
  assignee: '2026-12-26T12:27:15.118Z'
  content: '2026-12-28T10:47:52.464Z'
labels:
  - outreach
milestone: m-5
dependencies:
  - TASK-44
  - TASK-62
documentation:
  - doc-3
priority: low
type: task
ordinal: 49000
workflow_history:
  - at: '2026-12-26T12:27:15Z'
    from: To Do
    status: In Progress
    checked: {ac: [1]}
  - at: '2026-12-27T18:25:44Z'
    from: In Progress
    status: To Do
  - at: '2026-12-28T10:47:52Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Catalogue and directory listings are passive; one short post with the README image in a place where Claude Code users gather can reach people who use Backlog.md with Claude. The 2026-12-20 research found no existing Backlog.md threads on Reddit, so where it would land well is unknown and needs checking at the time.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 One community is chosen (for example a Claude Code subreddit or a Show HN post) after reading its rules on self-promotion, and the choice is noted
- [ ] #2 The post discloses authorship, shows the pane image, says what the mod does in a few lines and gives the install command
- [ ] #3 The post link is recorded in the notes, and any bug reports or requests it brings are captured as tasks
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Read the rules of candidate communities and choose one
2. Draft the post; the user edits and posts it (Manual-Checks.md)
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26: chosen: DEV (dev.to), tag claudecode, which has several new posts a day. Its terms want substantial, on-topic posts not designed primarily for promotion, and its AI guidelines want AI assistance disclosed and no promotion of one's own program, so the draft is a short how-to with the mod as its example, and discloses both authorship and AI help. Whether that is enough is DEV's call. Not chosen: Show HN fits a small tool but forbids generated or AI-edited text, so it would have to be written by hand; r/ClaudeCode and r/ClaudeAI, whose rules could not be read by automated fetch; anthropics/claude-code has no discussions.

2026-12-27: on hold until v0.4.1 is released (TASK-62), at the user's decision, because npm now installs backlog.md 2.1.0, which v0.4.0 refuses. The drafted text is in Manual-Checks.md at commit b1266a8, in case the file is replaced by the v0.4.1 smoke test. Update its backlog.md versions before posting.

2026-12-27: leave backlog.md 1.57.4 out of the text when posting, as v0.4.1 is the last release that supports it (decision-18).

2026-12-28: the steps, and any text to post, are now in doc-3 (Outreach texts and steps), with the versions v0.4.1 was tested with. Manual-Checks.md holds the v0.4.1 smoke test.

2026-12-28, v0.4.1 released: DEV's rules read again and unchanged. Its AI guidelines say that AI-assisted articles should not promote the author's own program, so the draft may break them if posted as it stands; doc-3 now advises the user to write the post from it. The claudecode tag is active, and the image address works.
<!-- SECTION:NOTES:END -->
