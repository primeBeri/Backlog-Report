---
id: TASK-31
title: Add version-aware fixtures and fake CLI for backlog.md 1.57.4 and 2.0.0
status: To Do
assignee: []
created_date: '2026-12-20T18:30:09Z'
updated_date: '2026-12-20T18:35:32Z'
labels: []
milestone: m-2
dependencies: []
references:
  - Review-2026-12-20-v0.2-v0.3-Backlog-2.0.md
  - tests/fixtures/backlog-1.57.4/README.md
priority: high
type: chore
ordinal: 31000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
D1 (decision-9) makes v0.3 support backlog.md 1.57.4 and 2.0 side by side, so the tests need recorded output from both and a fake CLI that behaves like either. Today the fake accepts any `task edit` argv and models 1.57.4 only (STD-7), gen-fixtures is hard-wired to one version and keys by bare file name (STD-12), and check-adapter crashes on a subfolder (RB-11). The review recorded a candidate 2.0.0 fixture set (53 files) outside the repo, copied on 2026-12-20 to C:\Users\Shady\source\repos\Shade666\Backlog-Report-evidence\fixtures-2.0.0 (not committed); check each file before committing it. B3 and B7 in section 2 of the review describe the 2.0 behaviours to model. Release-critical for v0.3.0.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 tests/fixtures/backlog-2.0.0/ holds recorded 2.0.0 output and a README of the differences from 1.57.4, including the accidental workspace root (B3) and Done not refused with open DoD items (B7)
- [ ] #2 The recording script refuses to run inside this repository
- [ ] #3 gen-fixtures reads every tests/fixtures/backlog-*/ folder and keys fixtures by version and file name
- [ ] #4 createFakeBacklog(version) models --version, comma lists in --check-ac (2.0), the Done refusal with open AC (2.0), the lock refusal (2.0) and refusal of unknown flags
- [ ] #5 The fake watch can push stderr text
- [ ] #6 check-adapter walks subfolders
- [ ] #7 The existing tests pass unchanged against the 1.57.4 fake
<!-- AC:END -->
