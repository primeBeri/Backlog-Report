// TASK-21, TASK-30, TASK-56 (decision-7): when the collapse reads, waits and
// writes. What it writes is collapse.ts's planCollapse.
import type { BacklogClient } from './backlog-client.ts'
import type { CliProfile } from './cli-version.ts'
import { planCollapse, type CollapsePlan } from './collapse.ts'
import type { WithLease } from './lease.ts'
import { refKey, type TaskRef } from './task-ref.ts'

/** How long the collapse waits after the move before it reads the task again (TASK-30). */
export const COLLAPSE_WAIT_MS = 3_000

export type CollapseDeps = {
  client: Pick<BacklogClient, 'getTask' | 'editPlanned'>
  cli: CliProfile
  withLease: WithLease
  sleep: (ms: number) => Promise<void>
}

export type CollapseOutcome =
  /** Not in its final status, no log left (another session may have collapsed it), or not readable. */
  | { kind: 'nothing' }
  /** The notes changed during the wait. */
  | { kind: 'changed' }
  /** Another session kept the lease. */
  | { kind: 'busy' }
  | { kind: 'failed'; message: string }
  | { kind: 'collapsed'; entries: number }

const samePlan = (a: CollapsePlan, b: CollapsePlan): boolean => JSON.stringify(a.args) === JSON.stringify(b.args)

/**
 * Plans from a fresh read, waits for the edits around the move to settle, then,
 * alone among this user's sessions, reads again and writes only if the plan is
 * unchanged. A refusal by the CLI's file lock means that someone else has just
 * written, so the next try is planned from a new read, never sent as it was.
 */
export const runCollapse = async ({ client, cli, withLease, sleep }: CollapseDeps, ref: TaskRef): Promise<CollapseOutcome> => {
  const planNow = async (): Promise<CollapsePlan | undefined> => {
    const got = await client.getTask(ref.id, ref.project)

    return got.ok ? planCollapse(got.value, cli, ref.project) : undefined
  }

  const settled = await planNow()
  if (!settled) return { kind: 'nothing' }
  await sleep(COLLAPSE_WAIT_MS)

  const work = async (): Promise<CollapseOutcome> => {
    let sent: CollapsePlan | undefined
    let isChanged = false
    const edited = await client.editPlanned(async () => {
      const plan = await planNow()
      isChanged = sent === undefined && plan !== undefined && !samePlan(plan, settled)
      if (isChanged) return undefined
      sent = plan

      return plan?.args
    })
    if (!edited.ok) return { kind: 'failed', message: edited.error.message }
    if (isChanged) return { kind: 'changed' }

    return sent ? { kind: 'collapsed', entries: sent.entries } : { kind: 'nothing' }
  }
  const done = await withLease(`collapse:${refKey(ref).toLowerCase()}`, work)

  return done.isHeld ? done.value : { kind: 'busy' }
}
