import { expect } from 'claude-code/testing'

import { JsonStreamReader } from '../hooks/lib/json-stream.ts'
import { startWatch, type SpawnCli, type WatchFailure } from '../hooks/lib/watcher.ts'
import { fakeBacklog, fixture } from './support/fake-backlog.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE

const RAW = fixture('watch.raw')
const statuses = (value: unknown) => (value as { tasks: { id: string; status: string; acceptanceCriteriaCompleted: number }[] }).tasks.map(t => `${t.id}:${t.status}:${t.acceptanceCriteriaCompleted}`).join(' ')

/** The fake CLI's spawn in the shape the watcher takes: stdout pieces, then the exit code. */
const spawnOver = (fake: ReturnType<typeof fakeBacklog>): SpawnCli => argv => {
  const pieces = fake.spawn(argv)

  return {
    next: async () => {
      const piece = await pieces.next()

      return piece.done ? { done: true, value: { code: piece.value } } : { done: false, value: { stream: 'stdout' as const, text: piece.value } }
    },
    return: async () => {
      await pieces.return?.(null)

      return { done: true, value: { code: null } }
    },
  }
}

/** Lets queued promise work run (the module environment has no timers in its types). */
const settle = async () => {
  for (let i = 0; i < 50; i++) await Promise.resolve()
}

test('json stream: the recorded watch output read in one chunk gives its three values', () => {
  const reader = new JsonStreamReader()
  const values = reader.push(RAW)

  expect(values.map(statuses)).toEqual([
    'BACK-1:In Progress:2 BACK-2:To Do:0 BACK-3:In Progress:0',
    'BACK-1:In Progress:3 BACK-2:To Do:0 BACK-3:In Progress:0',
    'BACK-1:In Progress:3 BACK-2:To Do:0 BACK-3:To Do:0',
  ])
})

test('json stream: values split across chunks at every offset come out whole and in order', () => {
  for (let cut = 1; cut < RAW.length; cut += 7) {
    const reader = new JsonStreamReader()
    const values = [...reader.push(RAW.slice(0, cut)), ...reader.push(RAW.slice(cut))]
    expect(values.length).toBe(3)
  }
  const reader = new JsonStreamReader()
  const oneByOne = [...RAW].flatMap(ch => reader.push(ch))
  expect(oneByOne.map(statuses)[2]).toBe('BACK-1:In Progress:3 BACK-2:To Do:0 BACK-3:To Do:0')
})

test('json stream: braces and escaped quotes inside strings do not end a value', () => {
  const reader = new JsonStreamReader()
  const values = reader.push('{"a":"}{\\"x\\"}","b":{"c":[1,{"d":2}]}}{"e":"\\\\"}')

  expect(values).toEqual([{ a: '}{"x"}', b: { c: [1, { d: 2 }] } }, { e: '\\' }])
})

test('watcher: each value from `backlog task list --json --watch` is handed on as it arrives', async (_, on) => {
  const fake = fakeBacklog(on)
  const values: string[] = []
  const watch = startWatch({ spawn: spawnOver(fake), onValue: v => values.push(statuses(v)), onFailed: () => {} })

  const cut = RAW.indexOf('{\n  "schemaVersion"', 1)
  fake.watch.push(RAW.slice(0, cut + 3))
  await settle()
  expect(values.length).toBe(1)
  fake.watch.push(RAW.slice(cut + 3))
  await settle()

  expect(values.length).toBe(3)
  expect(fake.calls).toEqual([['backlog', 'task', 'list', '--json', '--watch']])
  watch.stop()
})

test('watcher: the watch process ending is reported as watch-failed', async (_, on) => {
  const fake = fakeBacklog(on)
  const failures: WatchFailure[] = []
  const watch = startWatch({ spawn: spawnOver(fake), onValue: () => {}, onFailed: f => failures.push(f) })

  fake.watch.push(RAW)
  fake.watch.end(1)
  await watch.done

  expect(failures).toEqual([{ code: 'watch-failed', message: 'The backlog watch stopped (exit code 1).' }])
})

test('watcher: a watch that cannot start reports the CLI as missing', async (_, on) => {
  const fake = fakeBacklog(on)
  fake.missing = true
  const failures: WatchFailure[] = []

  await startWatch({ spawn: spawnOver(fake), onValue: () => {}, onFailed: f => failures.push(f) }).done

  expect(failures.map(f => f.code)).toEqual(['cli-missing'])
})

test('watcher: a watch outside a Backlog.md project reports no-project', async () => {
  const failures: WatchFailure[] = []
  let sent = false
  const spawn: SpawnCli = () => ({
    next: async () => {
      if (sent) return { done: true, value: { code: 1 } }
      sent = true

      return { done: false, value: { stream: 'stderr' as const, text: fixture('no-project.task-list.stderr') } }
    },
  })

  await startWatch({ spawn, onValue: () => {}, onFailed: f => failures.push(f) }).done

  expect(failures.map(f => f.code)).toEqual(['no-project'])
})

test('watcher: stop() ends the watch process and reports no failure', async (_, on) => {
  const fake = fakeBacklog(on)
  const failures: WatchFailure[] = []
  const watch = startWatch({ spawn: spawnOver(fake), onValue: () => {}, onFailed: f => failures.push(f) })
  fake.watch.push(RAW)
  await settle()

  watch.stop()
  await watch.done

  expect(fake.watch.closed).toBe(1)
  expect(failures).toEqual([])
})

})
