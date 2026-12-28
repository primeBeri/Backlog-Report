// TASK-60: backlog.md 2.x can spend 10 s on its own `git fetch origin` in a
// read (seen on Windows: `task list` took 10.3 s with an origin that hangs),
// and the mod stopped the read at 10 s, on every Retry again.
import { expect, test as plainTest } from 'claude-code/testing'

import { createBacklogClient, exitFailure } from '../hooks/lib/backlog-client.ts'
import { LEASE_MS } from '../hooks/lib/lease.ts'
import { READ_TIMEOUT_MS } from '../hooks/lib/backlog-client.ts'
import { LATE_LINE } from '../hooks/lib/pane-tree.ts'
import { json, ok, recorded, timedOut } from './support/fake-backlog.ts'
import { endSession, forEachCli, paneTarget, startSession, SURFACES, textsOf, viewOf, waitFor, world } from './support/session.ts'

/** What 2.0.6 and 2.1.1 write to stderr when the fetch fails or takes too long (2026-12-28). */
const REFS = 'Failed to refresh remote refs: showing the last fetched branches.\n'
const TOOL = 'mcp__backlog-report__report_progress'

plainTest('TASK-60 AC 1: a read that takes 10.5 s succeeds', async () => {
  const client = createBacklogClient(async (argv, init) => {
    const limit = init?.timeoutMs ?? 30_000
    if (limit < 10_500) throw timedOut(argv, limit)

    return { exitCode: 0, stdout: json('task-list.one-in-progress.json'), stderr: REFS }
  })
  expect((await client.listTasks()).ok).toBe(true)
  expect((await client.getTask('BACK-1')).ok).toBe(true)
})

plainTest('TASK-60: the collapse lease still outlasts four tries of a read and an edit', () => {
  expect(LEASE_MS).toBeGreaterThan(4 * (READ_TIMEOUT_MS + 30_000))
})

plainTest('TASK-60 AC 2: the remote-refs line is not part of an error', () => {
  const plain = recorded('task.unknown')
  expect(exitFailure({ ...plain, stderr: REFS + plain.stderr }).message).toBe(exitFailure(plain).message)
  expect(exitFailure({ exitCode: 3, stdout: '', stderr: REFS }).message).toBe('backlog exited with code 3')
})

forEachCli((_CLI, test) => {
  test('TASK-60 AC 2: the remote-refs line reaches neither Claude, nor /report, nor the pane', async ($, on) => {
    const { fake } = world(on)
    await startSession($, 'terminal', { keepWatch: true })
    const refused = recorded('edit.check-ac-out-of-range')
    fake.route(args => args[1] === 'edit', { ...refused, stderr: REFS + refused.stderr })
    const got = JSON.stringify(await $.tool.call({ tool: TOOL, taskId: 'BACK-1', state: 'working', step: 'x', checkAc: [9] } as never))
    expect(got).toContain('not found')
    expect(got).not.toContain('remote refs')

    fake.route('task BACK-99 --json', { exitCode: 1, stdout: '', stderr: `${REFS}boom\n` })
    const answer = (await $.command.run({ command: 'report', args: 'BACK-99' } as never)) as { text?: string }
    expect(answer.text?.startsWith('backlog could not read BACK-99: boom Task Report: BACK-1')).toBe(true)

    fake.watch.pushStderr(REFS)
    fake.watch.end(1)
    await waitFor(async () => (await viewOf($))?.kind === 'error')
    expect(await viewOf($)).toEqual({ kind: 'error', code: 'watch-failed', message: 'The backlog watch stopped (exit code 1).' })
    await endSession($)
  })

  for (const slow of ['task list --json', 'task BACK-1 --json']) {
    test(`TASK-60 AC 3: when \`${slow}\` times out while a task shows, the task stays and is said to be out of date`, async ($, on) => {
      const { fake, seen } = world(on)
      await startSession($)
      const before = await viewOf($)
      const statuses = [...seen.statuses]
      fake.hang(slow)
      const answer = (await $.command.run({ command: 'report', args: '' } as never)) as { text?: string }

      expect(answer.text).toBe(`Task Report: BACK-1 Add login form (2 / 5 AC). ${LATE_LINE}`)
      expect(await viewOf($)).toEqual({ ...before, isLate: true } as never)
      expect(seen.statuses).toEqual(statuses)
      for (const surface of SURFACES) {
        const ui = await $.ui.mount(paneTarget(surface))
        const texts = await textsOf(ui)
        expect(texts).toContain('Add login form')
        expect(texts).toContain(LATE_LINE)
        expect((await ui.find({ type: 'Button', key: 'retry' })) !== undefined).toBe(surface !== 'mobile')
        await ui.unmount()
      }
      await endSession($)
    })
  }

  test('TASK-60 AC 3: Retry keeps the task while the CLI is still slow, and a read that works clears the line', async ($, on) => {
    const { fake } = world(on)
    await startSession($)
    let isSlow = true
    fake.route('task list --json', () => {
      if (isSlow) throw timedOut(['backlog'], 20_000)

      return ok(json('task-list.one-in-progress.json'))
    })
    await $.command.run({ command: 'report', args: '' } as never)
    const ui = await $.ui.mount(paneTarget('desktop'))
    await ui.press({ key: 'retry' })
    expect(await textsOf(ui)).toContain('Add login form')
    expect(await textsOf(ui)).toContain(LATE_LINE)

    isSlow = false
    await ui.press({ key: 'retry' })
    expect(await textsOf(ui)).toContain('Add login form')
    expect(await textsOf(ui)).not.toContain(LATE_LINE)
    await ui.unmount()
    await endSession($)
  })

  test('TASK-60: a time-out with no task on show is still the error with Retry', async ($, on) => {
    const { fake } = world(on)
    fake.hang('task list --json')
    await startSession($)
    const view = await viewOf($)
    expect(view).toEqual({ kind: 'error', code: 'timeout', message: 'backlog task list --json did not answer within 20 seconds.' })
    await endSession($)
  })
})
