// TASK-58: the re-read of TASK-40 used the list of the last refresh that had
// finished, so one that fell due while a slow refresh was still reading threw
// that refresh's newer list away and drew the old one again.
import type { On } from 'claude-code'
import { expect } from 'claude-code/testing'

import { REREAD_AFTER_WATCH_MS } from '../hooks/lib/reread.ts'
import { fixture, ok, type FakeBacklog } from './support/fake-backlog.ts'
import { endSession, forEachCli, passCollapseWait, paneTarget, progressText, sleep, startSession, viewOf, waitFor, world } from './support/session.ts'

type List = { tasks: { id: string; status: string }[] }

/** BACK-1 has just moved to Done and BACK-3 to In Progress: the list, and each task as the CLI shows it. */
const moveOn = (fake: FakeBacklog): string => {
  const list = JSON.parse(fixture('task-list.back-1-done.json', fake.version)) as List
  for (const task of list.tasks) if (task.id === 'BACK-3') task.status = 'In Progress'
  const text = JSON.stringify(list)
  fake.route('task list --json', ok(text))
  fake.liveTask('BACK-1', 'task.BACK-1.done.json')
  fake.route('task BACK-3 --json', ok(fixture('task.BACK-3.json', fake.version)))

  return text
}

const shownId = async ($: Parameters<typeof viewOf>[0]): Promise<string | undefined> => {
  const view = await viewOf($)

  return view?.kind === 'task' ? view.vm.header.id : view?.kind
}
const collapses = (fake: FakeBacklog) => fake.edits().filter(argv => argv.includes('--notes'))

type Seen = ReturnType<typeof world>['seen']
const pass = async (seen: Seen, ms: number) => {
  await sleep(30)
  await seen.clock.advance(ms)
  await sleep(30)
}

const fileStat = (on: On) => {
  const stamp = { size: 1000, mtimeMs: 1_000_000 }
  on('fs.stat', () => ({ value: { kind: 'file' as const, ...stamp, isLink: false } }))

  return stamp
}

forEachCli((_CLI, test) => {
  test('TASK-58 AC 1: with the task read held past the re-read delay, the new task shows and the finished one is collapsed once', async ($, on) => {
    const { fake, seen } = world(on)
    await startSession($, 'terminal', { keepWatch: true })
    const list = moveOn(fake)
    const release = fake.hold('task BACK-3 --json')
    fake.watch.push(list)
    await waitFor(() => release.waiting() === 1)
    await pass(seen, REREAD_AFTER_WATCH_MS + 500)
    release()

    await waitFor(async () => (await shownId($)) === 'BACK-3')
    await passCollapseWait(seen)
    expect(await shownId($)).toBe('BACK-3')
    expect(collapses(fake).length).toBe(1)
    await endSession($)
  })

  test('TASK-58 AC 2: the same holds when the re-read comes from a file change', async ($, on) => {
    const { fake, seen } = world(on)
    const stamp = fileStat(on)
    await startSession($, 'terminal', { keepWatch: true })
    await pass(seen, 1_000)
    const list = moveOn(fake)
    const release = fake.hold('task BACK-3 --json')
    fake.watch.push(list)
    await waitFor(() => release.waiting() === 1)
    stamp.mtimeMs += 5_000
    await pass(seen, 1_000)
    await pass(seen, 1_000)
    release()

    await waitFor(async () => (await shownId($)) === 'BACK-3')
    await passCollapseWait(seen)
    expect(await shownId($)).toBe('BACK-3')
    expect(collapses(fake).length).toBe(1)
    await endSession($)
  })

  test('TASK-58 AC 3: a re-read that falls due while /report reads a newer list does not replace it', async ($, on) => {
    const { fake, seen } = world(on)
    await startSession($, 'terminal', { keepWatch: true })
    fake.watch.push(fixture('task-list.one-in-progress.json', fake.version))
    await sleep(30)
    moveOn(fake)
    const release = fake.hold('task BACK-3 --json')
    const answer = $.command.run({ command: 'report', args: '' } as never) as Promise<{ text?: string }>
    await waitFor(() => release.waiting() === 1)
    await pass(seen, REREAD_AFTER_WATCH_MS + 500)
    release()

    expect((await answer).text).toContain('BACK-3')
    await pass(seen, 500)
    expect(await shownId($)).toBe('BACK-3')
    await endSession($)
  })

  test('TASK-58 AC 4: a second edit made while the refresh was still reading reaches the pane once it has finished', async ($, on) => {
    const { fake, seen } = world(on)
    await startSession($, 'terminal', { keepWatch: true })
    const ui = await $.ui.mount(paneTarget('terminal'))
    let reads = 0
    // The held read is answered as the task was before the second edit; every later one shows it.
    fake.route('task BACK-1 --json', () => ok(fixture(++reads === 1 ? 'task.BACK-1.json' : 'task.BACK-1.after-check-ac-3.json', fake.version)))
    const release = fake.hold('task BACK-1 --json')
    fake.watch.push(fixture('task-list.one-in-progress.json', fake.version))
    await waitFor(() => release.waiting() === 1)
    await pass(seen, REREAD_AFTER_WATCH_MS + 500)
    expect(release.waiting()).toBe(1)
    release()

    await waitFor(async () => ((await progressText(ui)) ?? '').includes('3 / 5'))
    await pass(seen, 5_000)
    expect(reads).toBe(2)
    await ui.unmount()
    await endSession($)
  })
})
