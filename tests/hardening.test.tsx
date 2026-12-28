// TASK-29: the watch-failure, tool-result and session-start paths.
import { expect } from 'claude-code/testing'

import { JsonStreamReader, MAX_VALUE_CHARS } from '../hooks/lib/json-stream.ts'
import { startWatch, STDERR_KEEP, type SpawnCli, type WatchFailure, type WatchPiece } from '../hooks/lib/watcher.ts'
import { shouldWatch } from '../hooks/lib/watch-rule.ts'
import { json, ok, recorded } from './support/fake-backlog.ts'
import { endSession, passCollapseWait, paneTarget, settleStartup, sleep, startSession, textsOf, waitFor, world } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE

const TOOL = 'mcp__backlog-report__report_progress'
const BLOCKED = '- [2026-12-18 14:30] blocked · Deploying — the staging key expired, please renew it'

test('TASK-29 AC 1: a watch failure is still shown when a slow refresh that started earlier finishes afterwards', async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($, 'terminal', { keepWatch: true })
  const release = fake.hold('task BACK-1 --json')

  // A watch value starts a refresh, which waits on the slow CLI...
  fake.watch.push(json('task-list.one-in-progress.json'))
  await waitFor(() => release.waiting() === 1)
  // ...the watch dies meanwhile, and then the slow read answers.
  fake.watch.end(1)
  await waitFor(() => fake.watch.closed === 1)
  release()
  await sleep(100)

  const ui = await $.ui.mount(paneTarget('terminal'))
  expect((await textsOf(ui))[0]).toBe('Live updates stopped')
  await ui.unmount()
  await endSession($)
})

test('TASK-29 AC 2: a watch failure clears the status line entry and the Needs-you marker', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  fake.run(['backlog', 'task', 'edit', 'BACK-1', '--append-notes', BLOCKED])
  await startSession($, 'terminal', { keepWatch: true })
  expect(seen.statuses.at(-1)).toBe('Needs you · BACK-1 · the staging key expired, please renew it')

  fake.watch.end(1)
  await waitFor(() => seen.statuses.at(-1) === undefined)
  expect(seen.statuses.at(-1)).toBeUndefined()
  await endSession($)
})

test('TASK-29 AC 3: report_progress returns its result string once the edit has landed, even when opening the pane throws', async ($, on) => {
  const { fake, seen } = world(on, undefined, { openThrows: true })
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)

  const answer = (await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Password is masked', checkAc: [3], state: 'working' } as never)) as { result?: unknown; deny?: unknown }

  expect(answer.deny).toBeUndefined()
  expect(typeof answer.result).toBe('string')
  expect(answer.result).toContain('Reported on BACK-1. 3 / 5 AC.')
  expect(fake.edits().length).toBe(1)
})

test('TASK-29 AC 3: report_progress returns its result string even when the refresh after the edit cannot read the task', async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($)
  fake.route('task list --json', { exitCode: 1, stdout: '', stderr: 'boom\n' })
  fake.route('task BACK-1 --json', { exitCode: 1, stdout: '', stderr: 'boom\n' })

  const answer = (await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Still going', state: 'working' } as never)) as { result?: unknown; deny?: unknown }

  expect(answer.deny).toBeUndefined()
  // TASK-61 AC 4: it no longer says "Reported on" when the line could not be read back.
  expect(answer.result).toBe(
    "backlog accepted the report on BACK-1, but the task could not be read back, so the line could not be confirmed (boom). Look at the task's implementation notes before you send this report again. Line: - [2026-12-18 15:00] working · Still going",
  )

  // With the task readable and only the list failing, the line is confirmed.
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  const second = (await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Going on', state: 'working' } as never)) as { result?: unknown }
  expect(second.result).toBe('Reported on BACK-1. 2 / 5 AC. Logged: - [2026-12-18 15:00] working · Going on')
})

test('TASK-29 AC 4: session.start does not wait for the first refresh', async ($, on) => {
  const { fake, seen } = world(on)
  const release = fake.hold('task list --json')

  const started = $.session.start({ cwd: '/project', surface: 'terminal', isInteractive: true } as never).then(() => 'started')
  expect(await Promise.race([started, sleep(1500).then(() => 'blocked')])).toBe('started')

  release()
  await settleStartup($)
  await endSession($)
})

test('TASK-29 AC 4: a read the CLI does not answer within 20 s shows "backlog did not answer" with Retry, and Retry asks again', async ($, on) => {
  const { fake, seen } = world(on)
  fake.hang('task list --json')
  await startSession($)

  expect(fake.timeouts[fake.calls.findIndex(argv => argv.join(' ') === 'backlog task list --json')]).toBe(20_000)
  const ui = await $.ui.mount(paneTarget('desktop'))
  const texts = await textsOf(ui)
  expect(texts[0]).toBe('backlog did not answer')
  expect(texts).toContain('backlog task list --json did not answer within 20 seconds.')
  expect(fake.watch.starts).toBe(0)
  const asked = fake.calls.length
  await ui.press({ key: 'retry' })
  expect(fake.calls.length).toBeGreaterThan(asked)
  expect((await textsOf(ui))[0]).toBe('backlog did not answer')
  await ui.unmount()
})

test('TASK-29 AC 5: the stream reader resynchronises after a value cut off part way', () => {
  const reader = new JsonStreamReader()
  const one = json('task-list.one-in-progress.json')
  // A value cut off inside a string, then a whole one.
  expect(reader.push(`${one.slice(0, 120)}\n${one}\n`)).toEqual([JSON.parse(one)])
  // A value cut off between keys (an unbalanced bracket), then a whole one.
  const cut = one.slice(0, one.indexOf('"tasks"'))
  expect(reader.push(`${cut}\n${one}`)).toEqual([JSON.parse(one)])
  // A stray opening bracket in the middle of a line never wedges the reader.
  expect(reader.push('  {\n')).toEqual([])
  expect(reader.push(`${one}\n`)).toEqual([JSON.parse(one)])
  expect(reader.pending).toBe(0)
})

test('TASK-29 AC 5: the stream reader drops an unfinished value past its cap, and the watch keeps only the tail of stderr', async () => {
  const reader = new JsonStreamReader()
  reader.push(`{\n  "x": "${'a'.repeat(1000)}`)
  reader.push(`${'a'.repeat(MAX_VALUE_CHARS)}`)
  expect(reader.pending).toBe(0)
  expect(reader.push(`\n${json('task-list.one-in-progress.json')}`).length).toBe(1)

  const warning = 'Cannot read project src: missing backlog folder\n'
  const pieces: WatchPiece[] = Array.from({ length: 500 }, () => ({ stream: 'stderr' as const, text: warning }))
  const spawn: SpawnCli = () => ({
    next: async () => {
      const piece = pieces.shift()

      return piece ? { done: false, value: piece } : { done: true, value: { code: 1 } }
    },
  })
  let failed: WatchFailure | undefined
  const watch = startWatch({ spawn, onValue: () => {}, onFailed: failure => (failed = failure) })
  await watch.done
  expect(failed?.code).toBe('watch-failed')
  expect((failed?.message.length ?? 0)).toBeLessThan(STDERR_KEEP + 100)
})

test('TASK-29 AC 6: one rule says when to start the watch, for session.start, Retry, /report and report_progress', async ($, on) => {
  expect(shouldWatch({ kind: 'empty', message: 'x' })).toBe(true)
  expect(shouldWatch({ kind: 'error', code: 'failed', message: 'x' })).toBe(true)
  expect(shouldWatch({ kind: 'error', code: 'schema', message: 'x' })).toBe(true)
  for (const code of ['cli-missing', 'no-project', 'timeout', 'unsupported'] as const) expect(shouldWatch({ kind: 'error', code, message: 'x' })).toBe(false)

  // A failed read: session.start starts the watch, and so does Retry (it did not before).
  const { fake, seen } = world(on, [['task list --json', { exitCode: 1, stdout: '', stderr: 'disk hiccup\n' }]])
  await startSession($)
  expect(fake.watch.starts).toBe(1)
  const ui = await $.ui.mount(paneTarget('terminal'))
  expect((await textsOf(ui))[0]).toBe('The backlog CLI failed')
  await ui.press({ key: 'retry' })
  expect(fake.watch.starts).toBe(2)
  await ui.unmount()
  await endSession($)
})

test('TASK-29 AC 7: a Done card raises no Needs-you toast or marker, even when its newest entry is blocked (decision-6)', async ($, on) => {
  const { fake, seen } = world(on, [['task list --json', ok(json('task-list.back-1-done.json'))]])
  fake.liveTask('BACK-1', 'task.BACK-1.done.json')
  fake.run(['backlog', 'task', 'edit', 'BACK-1', '--append-notes', BLOCKED])
  await startSession($)

  const reply = (await $.command.run({ command: 'report', args: 'BACK-1' } as never)) as { text: string }
  await passCollapseWait(seen)
  await endSession($)

  expect(reply.text).toContain('BACK-1')
  const ui = await $.ui.mount(paneTarget('terminal'))
  expect(await textsOf(ui)).toContain('Done')
  await ui.unmount()
  expect(seen.toasts.filter(t => t.includes('needs you'))).toEqual([])
  expect(seen.statuses.filter(s => s?.startsWith('Needs you'))).toEqual([])
})

test('TASK-29 AC 7: the minute tick makes no CLI calls (decision-5)', async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($)
  const ui = await $.ui.mount(paneTarget('terminal'))
  const before = fake.calls.length

  await seen.clock.advance(5 * 60_000)
  await sleep(50)

  expect(fake.calls.length).toBe(before)
  await ui.unmount()
})

test('TASK-29 AC 7: the refused-move test can fail: an accepted move to Done collapses, a refused one does not', async ($, on) => {
  const { fake, seen } = world(on)
  // A stateful CLI: the list and the task read Done only once a move to Done was accepted.
  let accepted = false
  fake.route(args => args[0] === 'task' && args[1] === 'edit' && args.includes('-s'), () => recorded('edit.check-ac-out-of-range'))
  fake.route(args => args[0] === 'task' && args[1] === 'edit' && args.includes('-s') && !args.includes('--check-ac'), () => {
    accepted = true
    return ok('Updated task BACK-1\n')
  })
  fake.route('task list --json', () => ok(json(accepted ? 'task-list.back-1-done.json' : 'task-list.one-in-progress.json')))
  fake.route('task BACK-1 --json', () => ok(json(accepted ? 'task.BACK-1.done.json' : 'task.BACK-1.json')))
  const collapses = () => fake.edits().filter(argv => argv.includes('--notes'))
  await startSession($)

  // Refused as a whole: the task stays In Progress and nothing collapses.
  expect(fake.run(['backlog', 'task', 'edit', 'BACK-1', '--check-ac', '9', '-s', 'Done']).exitCode).toBe(1)
  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  expect(collapses()).toEqual([])

  // The same session with the move accepted does collapse: the check above can fail.
  expect(fake.run(['backlog', 'task', 'edit', 'BACK-1', '-s', 'Done']).exitCode).toBe(0)
  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await endSession($)
  expect(collapses().length).toBe(1)
})


})
