// TASK-40: re-read the shown task when the watch cannot see a change (CC-5,
// PF-10, B9). The watch emits only when `task list --json` changes, so a hand
// edit to the notes alone, or a second edit in the same second, never reached
// the pane.
import type { On } from 'claude-code'
import { expect, test as plainTest } from 'claude-code/testing'

import { createDebounce, FILE_CHECK_WINDOW_MS, REREAD_AFTER_WATCH_MS, stampChanged, taskFileOf } from '../hooks/lib/reread.ts'
import { refreshPane } from '../hooks/lib/pane-state.ts'
import { createBacklogClient } from '../hooks/lib/backlog-client.ts'
import { V2_PROFILE } from '../hooks/lib/cli-version.ts'
import { json, jsonOf, ok, v2Cli } from './support/fake-backlog.ts'
import { endSession, forEachCli, paneTarget, progressText, sleep, startSession, textsOf, waitFor, world, testV2 } from './support/session.ts'

// Pure parts

testV2('TASK-40: the shown task file is the task JSON path, under the list entry tree path at a workspace root', () => {
  const view = JSON.parse(json('task.BACK-1.json'))
  expect(taskFileOf(view)).toBe('backlog/tasks/back-1 - Add-login-form.md')
  expect(taskFileOf(view, '.')).toBe('backlog/tasks/back-1 - Add-login-form.md')
  expect(taskFileOf(JSON.parse(jsonOf(v2Cli(), 'workspace.shop.task.BACK-1.json')), 'shop')).toBe('shop/backlog/tasks/back-1 - Shop-task.md')
  expect(taskFileOf({ task: { id: 'BACK-1' } })).toBeUndefined()
  expect(taskFileOf({ task: { path: 42 } })).toBeUndefined()
  expect(taskFileOf('nonsense')).toBeUndefined()
})

plainTest('TASK-40: a file stamp changes when its size or modification time does; no earlier stamp is no change', () => {
  const a = { size: 10, mtimeMs: 1000 }
  expect(stampChanged(a, { size: 10, mtimeMs: 1000 })).toBe(false)
  expect(stampChanged(a, { size: 11, mtimeMs: 1000 })).toBe(true)
  expect(stampChanged(a, { size: 10, mtimeMs: 1001 })).toBe(true)
  expect(stampChanged(undefined, a)).toBe(false)
  expect(stampChanged(a, undefined)).toBe(false)
})

plainTest('TASK-40 AC 1: the debounce runs once, after the last poke has waited its time', async () => {
  const waits: { ms: number; go: () => void }[] = []
  let runs = 0
  const poke = createDebounce(ms => new Promise<void>(go => waits.push({ ms, go })), () => {
    runs += 1
  })
  const first = poke(1200)
  const second = poke(1200)
  waits[0]!.go()
  await first
  expect(runs).toBe(0)
  waits[1]!.go()
  await second
  expect(runs).toBe(1)
  expect(waits.map(w => w.ms)).toEqual([1200, 1200])
})

testV2('TASK-40: refreshPane names the shown task file, under the project tree path at a 2.x workspace root', async () => {
  const listJson = JSON.parse(jsonOf(v2Cli(), 'workspace.root.task-list.json'))
  const replies: Record<string, string> = {
    'backlog --project shop task BACK-1 --json': jsonOf(v2Cli(), 'workspace.shop.task.BACK-1.json'),
    'backlog task BACK-1 --json': json('task.BACK-1.json'),
  }
  const run = async (argv: readonly string[]) => ({ exitCode: 0, stdout: replies[argv.join(' ')] ?? '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false })
  const client = createBacklogClient(run)
  const atRoot = await refreshPane({ client, pinned: 'shop/BACK-1', inProgress: 'In Progress', list: listJson, cli: V2_PROFILE })
  expect(atRoot.file).toBe('shop/backlog/tasks/back-1 - Shop-task.md')
  const plain = await refreshPane({ client, pinned: null, inProgress: 'In Progress', list: JSON.parse(json('task-list.one-in-progress.json')) })
  expect(plain.file).toBe('backlog/tasks/back-1 - Add-login-form.md')
})

// Mod tests, on both CLI fakes

/** Answers `$.fs.stat` for the shown task file from a stamp the test moves; other paths are missing. */
const fileStat = (on: On, file = 'backlog/tasks/back-1 - Add-login-form.md') => {
  const stamp = { size: 1000, mtimeMs: 1_000_000, stats: 0 }
  on('fs.stat', (_, e) => {
    stamp.stats += 1
    // The engine resolves the path against the working folder before the hooks see it.
    if (!e.path.replaceAll('\\', '/').endsWith(`/${file}`)) return { deny: 'ENOENT: no such file' }

    return { value: { kind: 'file' as const, size: stamp.size, mtimeMs: stamp.mtimeMs, isLink: false } }
  })

  return stamp
}

/** Lets what the mod started run, so a wait it asked for is held before the clock moves. */
const settle = async (seen: { clock: { settle: () => Promise<void> } }) => {
  await sleep(30)
  await seen.clock.settle()
  await sleep(30)
}

forEachCli((CLI, test) => {
  const taskReads = (fake: ReturnType<typeof world>['fake']) => fake.calls.filter(argv => /^backlog task BACK-1 --json$/.test(argv.join(' '))).length

  test('TASK-40 AC 1: about 1.2 s after a watch value the shown task is read once more, and two values close together give one re-read', async ($, on) => {
    const { fake, seen } = world(on)
    await startSession($, 'terminal', { keepWatch: true })
    fake.watch.push(jsonOf(CLI, 'task-list.one-in-progress.json'))
    await waitFor(() => taskReads(fake) === 2)
    fake.watch.push(jsonOf(CLI, 'task-list.one-in-progress.json'))
    await waitFor(() => taskReads(fake) === 3)
    await settle(seen)

    await seen.clock.advance(REREAD_AFTER_WATCH_MS - 200)
    await settle(seen)
    expect(taskReads(fake)).toBe(3)
    await seen.clock.advance(400)
    await waitFor(() => taskReads(fake) === 4)
    await settle(seen)
    await seen.clock.advance(5_000)
    await settle(seen)
    expect(taskReads(fake)).toBe(4)
    await endSession($)
  })

  test('TASK-40 AC 2: a second edit within the same second, which the watch does not see, reaches the pane', async ($, on) => {
    const { fake, seen } = world(on)
    await startSession($, 'terminal', { keepWatch: true })
    const ui = await $.ui.mount(paneTarget('terminal'))
    // The first edit changes the list (the watch sends it); the second, in the same second, does not.
    fake.watch.push(jsonOf(CLI, 'task-list.one-in-progress.json'))
    await waitFor(() => taskReads(fake) >= 2)
    fake.route('task BACK-1 --json', ok(jsonOf(CLI, 'task.BACK-1.after-check-ac-3.json')))
    await settle(seen)

    await seen.clock.advance(REREAD_AFTER_WATCH_MS + 100)
    const elapsed = await waitFor(async () => ((await progressText(ui)) ?? '').includes('3 / 5'))
    expect(elapsed).toBeLessThan(2000)
    await ui.unmount()
    await endSession($)
  })

  test('TASK-40 AC 2: a notes-only edit made by hand, with no watch value, reaches the pane', async ($, on) => {
    const { fake, seen } = world(on)
    const stamp = fileStat(on)
    await startSession($, 'terminal', { keepWatch: true })
    const ui = await $.ui.mount(paneTarget('terminal'))
    await settle(seen)
    await seen.clock.advance(1_000)
    await settle(seen)
    const before = taskReads(fake)

    // Someone adds a log line to the notes in an editor: the list does not change.
    const view = JSON.parse(jsonOf(CLI, 'task.BACK-1.json'))
    view.task.implementationNotes += '\n- [2026-12-18 14:50] working · Edited by hand'
    fake.route('task BACK-1 --json', ok(JSON.stringify(view)))
    stamp.mtimeMs += 5_000
    stamp.size += 48

    await seen.clock.advance(1_000)
    await settle(seen)
    await seen.clock.advance(500)
    const elapsed = await waitFor(async () => (await textsOf(ui)).some(text => text.includes('Edited by hand')))
    expect(elapsed).toBeLessThan(2000)
    expect(taskReads(fake)).toBe(before + 1)
    expect(fake.edits()).toEqual([])
    await ui.unmount()
    await endSession($)
  })

  test('TASK-40 AC 3: while the file does not change, neither the minute tick nor the file check makes a CLI call', async ($, on) => {
    const { fake, seen } = world(on)
    const stamp = fileStat(on)
    await startSession($, 'terminal', { keepWatch: true })
    await settle(seen)
    await seen.clock.advance(2_000)
    await settle(seen)
    const before = fake.calls.length

    for (let minute = 0; minute < 3; minute++) {
      await seen.clock.advance(60_000)
      await sleep(20)
    }

    expect(fake.calls.length).toBe(before)
    expect(stamp.stats).toBeGreaterThan(0)
    await endSession($)
  })

  test('TASK-40: the file checks stop after a quiet spell, and a prompt resumes them and catches up on a hand edit', { timeoutMs: 20_000 }, async ($, on) => {
    const { fake, seen } = world(on)
    const stamp = fileStat(on)
    on('prompt.submit', (_, e) => ({ text: e.text }) as never)
    await startSession($, 'terminal', { keepWatch: true })
    await settle(seen)
    await seen.clock.advance(FILE_CHECK_WINDOW_MS + 5_000)
    await settle(seen)
    const stats = stamp.stats
    await seen.clock.advance(60_000)
    await settle(seen)
    expect(stamp.stats).toBe(stats)

    // Edited by hand while the checks were stopped: nothing is read yet.
    const view = JSON.parse(jsonOf(CLI, 'task.BACK-1.json'))
    view.task.implementationNotes += '\n- [2026-12-18 14:50] working · Edited while quiet'
    fake.route('task BACK-1 --json', ok(JSON.stringify(view)))
    stamp.mtimeMs += 5_000
    const before = taskReads(fake)

    await $.prompt.submit({ text: 'What is next?' } as never)
    await settle(seen)
    await seen.clock.advance(1_000)
    await settle(seen)
    await seen.clock.advance(500)
    await waitFor(() => taskReads(fake) === before + 1)
    await endSession($)
  })

  test('TASK-40: when the file cannot be checked, the pane still works and nothing is retried in a loop of CLI calls', async ($, on) => {
    const { fake, seen } = world(on)
    fileStat(on, 'somewhere/else.md')
    await startSession($, 'terminal', { keepWatch: true })
    await settle(seen)
    const before = fake.calls.length
    await seen.clock.advance(10_000)
    await settle(seen)

    expect(fake.calls.length).toBe(before)
    await endSession($)
  })

  test('TASK-40: the file check stops when the session ends', async ($, on) => {
    const { seen } = world(on)
    const stamp = fileStat(on)
    await startSession($, 'terminal', { keepWatch: true })
    await endSession($)
    const before = stamp.stats
    await seen.clock.advance(10_000)
    await sleep(30)

    expect(stamp.stats).toBe(before)
  })
})
