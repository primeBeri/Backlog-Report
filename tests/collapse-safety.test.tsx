// TASK-56 (decision-7 as amended): the collapse replaces a whole section, so it
// runs in one session at a time and never resends a text planned from an older read.
import { expect } from 'claude-code/testing'

import { createBacklogClient } from '../hooks/lib/backlog-client.ts'
import { createLease, type WithLease } from '../hooks/lib/lease.ts'
import { runCollapse } from '../hooks/lib/run-collapse.ts'
import { createWriteQueue } from '../hooks/lib/write-queue.ts'
import { cliProfileOf, createFakeBacklog, fixture, ok, v2Cli, type FakeBacklog } from './support/fake-backlog.ts'
import { createFakeStore, endSession, forEachCli, NOW, passCollapseWait, sleep, startSession, testV2, world } from './support/session.ts'

const LEASE = 'collapse:back-1'
const HAND = 'Hand-written while the collapse was refused.'

/** BACK-1 moves to Done with the CLI: the list and the task read Done, with every edit applied. */
const finishBack1 = (fake: FakeBacklog) => {
  fake.route('task list --json', ok(fixture('task-list.back-1-done.json', fake.version)))
  fake.liveTask('BACK-1', 'task.BACK-1.done.json')
}

type Task = { implementationNotes: string | null; finalSummary: string | null }
/** BACK-1 as the CLI shows it now, outside the mod's own calls. */
const taskNow = (fake: FakeBacklog): Task => (JSON.parse(fake.run(['backlog', 'task', 'BACK-1', '--json']).stdout) as { task: Task }).task
const digests = (fake: FakeBacklog): number => (taskNow(fake).finalSummary ?? '').split('\n').filter(line => line.startsWith('Report log')).length
const collapseEdits = (fake: FakeBacklog) => fake.edits().filter(argv => argv.includes('--notes'))
const logLinesLeft = (fake: FakeBacklog) => (taskNow(fake).implementationNotes ?? '').split('\n').filter(line => line.includes('· Running tests'))

/** The edit another session's mod sends for the same move. */
const OTHER_COLLAPSE = ['backlog', 'task', 'edit', 'BACK-1', '--notes', 'Kept by the other session.', '--append-final-summary', 'Report log, collapsed by backlog-report: 5 reports.']

forEachCli((CLI, test) => {
  test('TASK-56 AC 1: while another session holds the collapse nothing is written, and once it has collapsed the log there is one digest', async ($, on) => {
    const { fake, seen } = world(on)
    await startSession($)
    finishBack1(fake)
    const theirs = seen.store.set(LEASE, { until: NOW + 60_000 }, 0)

    await $.command.run({ command: 'report', args: '' } as never)
    await passCollapseWait(seen)
    expect(collapseEdits(fake)).toEqual([])

    fake.run(OTHER_COLLAPSE)
    seen.store.delete(LEASE, theirs.version)
    await passCollapseWait(seen)
    await endSession($)

    expect(collapseEdits(fake)).toEqual([OTHER_COLLAPSE])
    expect(digests(fake)).toBe(1)
    // Nothing was wrong: the other session said so already.
    expect(seen.toasts).toEqual([])
  })

  test('TASK-56: the lease is given back after the collapse, and one left by a session that died is taken over once it has run out', async ($, on) => {
    const { fake, seen } = world(on)
    await startSession($)
    finishBack1(fake)
    seen.store.set(LEASE, { until: NOW - 1 }, 0)

    await $.command.run({ command: 'report', args: '' } as never)
    await passCollapseWait(seen)
    await endSession($)

    expect(digests(fake)).toBe(1)
    expect(seen.store.get(LEASE)).toEqual({ value: undefined, version: 0 })
  })

  test('TASK-56: with the lease never free, or the store refusing, the notes stay as they are and one toast says so', async ($, on) => {
    const { fake, seen } = world(on)
    await startSession($)
    finishBack1(fake)
    const before = taskNow(fake)
    seen.store.refusal = 'ELOCKED: the store is busy'

    await $.command.run({ command: 'report', args: '' } as never)
    for (let step = 0; step < 4; step++) await passCollapseWait(seen)
    await endSession($)

    expect(collapseEdits(fake)).toEqual([])
    expect(taskNow(fake)).toEqual(before)
    expect(seen.toasts).toEqual(['backlog-report left the report log of BACK-1 as it is: another session was still writing to it.'])
  })

  test('TASK-56 AC 1: two sessions that see one move to Done at the same moment leave one digest; without the lease they leave two', async (_, on) => {
    const alone: WithLease = async (_key, work) => ({ isHeld: true, value: await work() })
    const twoSessions = async (withLease?: WithLease) => {
      const fake = createFakeBacklog(CLI)(on)
      finishBack1(fake)
      const store = createFakeStore()
      const clock = { now: async () => NOW, sleep: () => sleep(5) }
      const stored = { get: async (key: string) => store.get(key), set: async (key: string, value: unknown, ifVersion: number) => store.set(key, value, ifVersion), delete: async (key: string, ifVersion: number) => store.delete(key, ifVersion) }
      // Each session has its own client, write queue and lease; the CLI and the store are shared. Every call takes a moment.
      const session = () => {
        const run = async (argv: readonly string[]) => {
          await sleep(5)

          return fake.run(argv)
        }
        const client = createBacklogClient(run, { queue: createWriteQueue(), wait: clock.sleep })

        return runCollapse({ client, cli: cliProfileOf(CLI), withLease: withLease ?? createLease(stored, clock), sleep: clock.sleep }, { id: 'BACK-1' })
      }
      const outcomes = await Promise.all([session(), session()])

      return { digests: digests(fake), kinds: outcomes.map(outcome => outcome.kind).sort() }
    }

    expect(await twoSessions(alone)).toEqual({ digests: 2, kinds: ['collapsed', 'collapsed'] })
    expect(await twoSessions()).toEqual({ digests: 1, kinds: ['collapsed', 'nothing'] })
  })
})

testV2('TASK-56 AC 2, AC 3: a collapse refused by the lock is planned again from a fresh read, so the line the other writer saved stays', async ($, on) => {
  const { fake, seen } = world(on, undefined, { cli: v2Cli() })
  await startSession($)
  finishBack1(fake)
  fake.lock(1, () => void fake.run(['backlog', 'task', 'edit', 'BACK-1', '--append-notes', HAND]))

  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await passCollapseWait(seen)
  await endSession($)

  const [refused, landed, ...more] = collapseEdits(fake)
  expect(more).toEqual([])
  expect(refused?.join('\n')).not.toContain(HAND)
  expect(landed?.join('\n')).toContain(HAND)
  expect((taskNow(fake).implementationNotes ?? '').split('\n')).toContain(HAND)
  expect(logLinesLeft(fake)).toEqual([])
  expect(digests(fake)).toBe(1)
})

testV2('TASK-56 AC 2: when the task is reopened while the collapse is refused, nothing more is written', async ($, on) => {
  const { fake, seen } = world(on, undefined, { cli: v2Cli() })
  await startSession($)
  finishBack1(fake)
  fake.lock(1, () => fake.liveTask('BACK-1', 'task.BACK-1.json'))

  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await passCollapseWait(seen)
  await endSession($)

  // Only the refused edit was sent, and the task reads as reopened.
  expect(collapseEdits(fake).length).toBe(1)
  const reopened = (JSON.parse(fixture('task.BACK-1.json', v2Cli())) as { task: Task }).task
  expect(taskNow(fake)).toEqual(reopened)
  expect(seen.toasts).toEqual([])
})

testV2('TASK-56 AC 2: a task that stays locked is left alone after the last try, and a toast gives the refusal', async ($, on) => {
  const { fake, seen } = world(on, undefined, { cli: v2Cli() })
  await startSession($)
  finishBack1(fake)
  fake.lock(4)

  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await passCollapseWait(seen)
  await endSession($)

  expect(collapseEdits(fake).length).toBe(4)
  expect(digests(fake)).toBe(0)
  expect(seen.toasts.length).toBe(1)
  expect(seen.toasts[0]).toContain('could not collapse the report log of BACK-1: Edit failed: BACK-1 is being modified by another process')
})
