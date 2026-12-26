---
id: TASK-44
title: Add a screenshot or GIF of the Task Report pane to the README
status: Done
assignee:
  - '@claude'
created_date: '2026-12-20T22:01:57Z'
updated_date: '2026-12-26T12:27:10Z'
field_updated_at:
  status: '2026-12-26T12:27:10.006Z'
  assignee: '2026-12-26T12:23:45.657Z'
  content: '2026-12-26T12:27:10.006Z'
labels:
  - outreach
milestone: m-3
dependencies:
  - TASK-43
modified_files:
  - README.md
  - docs/task-report-pane.png
priority: medium
type: docs
ordinal: 44000
workflow_history:
  - at: '2026-12-26T12:23:45Z'
    from: To Do
    status: In Progress
  - at: '2026-12-26T12:27:10Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The README has no images. Every place backlog-report will be put forward (the Claude plugin directory, the Claude Code mod catalogues, the Backlog.md maintainer) judges a pane mod mostly by how it looks, so this comes before any of the outreach tasks. Done after the v0.4.0 release so the image shows the released pane. Found in the awareness research of 2026-12-20.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The README shows at least one image of the pane near the top, with alt text, beside a real Backlog.md task with AC progress, current step and log entries
- [x] #2 The image file is committed in the repository and referenced by a relative path, not hotlinked
- [x] #3 The image shows no private project names, paths or personal details
- [x] #4 The README still renders correctly on GitHub and in the plugin listing
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Check the screenshot for private details
2. Commit it as docs/task-report-pane.png and link it near the top of the README with alt text
3. Merge, then check the README GitHub renders
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-26: the screenshot was checked before committing: it shows only the neutral demo project v04-demo and its C:\Temp folder, no private project names or personal details, and its PNG metadata holds only size and time. It includes the orange stale-report hint, which is a real feature of the pane.

Merged in PR #15. GitHub's rendered README shows the image from docs/task-report-pane.png (HTTP 200, image/png). The plugin directory shows the README as the listing and asks for Markdown image syntax, which this uses; there is no live listing to look at yet.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The README shows a desktop screenshot of the Task Report pane under its first paragraph, with alt text and a relative path. It comes from a neutral demo project.
<!-- SECTION:FINAL_SUMMARY:END -->
