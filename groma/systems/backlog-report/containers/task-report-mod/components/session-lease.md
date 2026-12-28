---
type: C4 Component
title: Session lease
status: stable
groma:
  id: session-lease
  parent: task-report-mod
  code:
    - scanner: typescript
      file: hooks/lib/lease.ts
description: Lets one session at a time do a piece of work
---

Several Claude Code sessions can be open on one project and would all see a task finish. The lease is an expiring value in the mod's store, which the user's sessions share, taken with a conditional write. One left by a session that died runs out after five minutes.

## Relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/lease.ts](../../../../../../hooks/lib/lease.ts) | [hooks/register.tsx](../../../../../../hooks/register.tsx) | Stores leases through | Injected functions |

## Derived relationships

| Source | Target | Description | Technology |
| --- | --- | --- | --- |
| [hooks/lib/lease.ts](../../../../../../hooks/lib/lease.ts) | [hooks/register.tsx](../../../../../../hooks/register.tsx) | Invokes supplied callbacks: delete, get, now, set, sleep | typescript |
