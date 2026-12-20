import { expect } from 'claude-code/testing'

import { json, ok } from './support/fake-backlog.ts'
import { endSession, paneTarget, progressText, SURFACES, startSession, textsOf, waitFor, world } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE

test('release AC 1: given one task In Progress, /report opens the "Task Report" pane with its ID, title and 2 / 5', async ($, on) => {
  const { seen } = world(on)
  await startSession($)

  const ran = await $.command.run({ command: 'report', args: '' } as never)

  expect(seen.commands).toContain('report')
  expect(seen.commands).not.toContain('backlog')
  expect(seen.opened.at(-1)).toEqual({ id: 'backlog-report', title: 'Task Report' })
  expect((ran as { text: string }).text).toContain('BACK-1')
  const ui = await $.ui.mount(paneTarget('terminal'))
  expect(await ui.find({ type: 'Text', text: 'BACK-1' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'Add login form' })).toBeDefined()
  expect(await progressText(ui)).toContain('2 / 5')
  await ui.unmount()
})

test('the CLI is reached through the adapter: task list, then the active task', async ($, on) => {
  const { fake } = world(on)
  await startSession($)

  expect(fake.calls).toContainEqual(['backlog', 'task', 'list', '--json'])
  expect(fake.calls).toContainEqual(['backlog', 'task', 'BACK-1', '--json'])
  expect(fake.calls).toContainEqual(['backlog', 'task', 'list', '--json', '--watch'])
})

test('/report <id> makes that task the active one', async ($, on) => {
  const { fake } = world(on, [
    ['task list --json', ok(json('task-list.several-in-progress.json'))],
    ['task BACK-1 --json', ok(json('task.BACK-1.json'))],
    ['task BACK-3 --json', ok(json('task.BACK-3.json'))],
  ])
  await startSession($)

  await $.command.run({ command: 'report', args: 'BACK-3' } as never)

  expect(fake.calls).toContainEqual(['backlog', 'task', 'BACK-3', '--json'])
  const ui = await $.ui.mount(paneTarget('desktop'))
  expect(await ui.find({ type: 'Text', text: 'Fix flaky test' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'Add login form' })).toBeUndefined()
  await ui.unmount()
})

test('the pane shows the current step in one line and the 5 newest log entries, newest first', async ($, on) => {
  world(on)
  await startSession($)

  const ui = await $.ui.mount(paneTarget('terminal'))
  const texts = await textsOf(ui)
  expect(texts).toContain('Now: Running tests')
  const log = texts.filter(t => /^2026-12-18 \d\d:\d\d /.test(t))
  expect(log).toEqual([
    '2026-12-18 14:07 working · Running tests',
    '2026-12-18 14:05 blocked · Running tests — CI needs a TEST_DB_URL secret, please add it',
    '2026-12-18 13:20 working · Email is validated — regex plus server check',
    '2026-12-18 10:40 working · Form renders — added LoginForm component',
    '2026-12-18 09:12 working · Reading the auth module',
  ])
  expect(texts.some(t => t.includes('jQuery'))).toBe(false)
  await ui.unmount()
})

test('with no active task, the empty state names the /report <id> command', async ($, on) => {
  world(on, [['task list --json', ok(json('task-list.none-in-progress.json'))]])
  await startSession($)

  const ui = await $.ui.mount(paneTarget('terminal'))
  expect((await ui.find({ type: 'Text', text: '/report <id>' }))?.text).toContain('No task is In Progress')
  await ui.unmount()
})

test('the In Progress status name comes from the inProgressStatus option', { options: { inProgressStatus: 'To Do' } }, async ($, on) => {
  world(on, [
    ['task list --json', ok(json('task-list.one-in-progress.json'))],
    ['task BACK-3 --json', ok(json('task.BACK-3.json'))],
  ])
  await startSession($)

  // BACK-2 and BACK-3 are both To Do; the fallback picks the higher id.
  const ui = await $.ui.mount(paneTarget('terminal'))
  expect(await ui.find({ type: 'Text', text: 'Fix flaky test' })).toBeDefined()
  await ui.unmount()
})

test('on mobile and in the desktop widget the pane is compact: header, progress and current step, no log', async ($, on) => {
  world(on)
  await startSession($, 'mobile')

  for (const target of [paneTarget('mobile'), paneTarget('desktop', 'widget')]) {
    const ui = await $.ui.mount(target)
    const texts = await textsOf(ui)
    expect(texts).toContain('BACK-1')
    expect(texts).toContain('Now: Running tests')
    expect(await progressText(ui)).toContain('2 / 5')
    expect(texts.some(t => t.startsWith('2026-12-18 13:20'))).toBe(false)
    await ui.unmount()
  }
})

test('the pane tree is drawn on every surface', async ($, on) => {
  world(on)
  await startSession($)

  for (const surface of SURFACES) {
    const ui = await $.ui.mount(paneTarget(surface))
    expect(await ui.find({ type: 'Text', text: 'Add login form' })).toBeDefined()
    expect((await ui.find({ type: 'Text', text: 'In Progress' }))?.text).toContain('high')
    await ui.unmount()
  }
})

test('drawing the pane makes no model calls', async ($, on) => {
  const { seen } = world(on)
  await startSession($)
  await $.command.run({ command: 'report', args: '' } as never)

  for (const surface of SURFACES) {
    const ui = await $.ui.mount(paneTarget(surface))
    await ui.unmount()
  }

  expect(seen.modelCalls).toBe(0)
})

test('each watch value refreshes the active task', async ($, on) => {
  const { fake } = world(on)
  await startSession($, 'terminal', { keepWatch: true })
  // Any task read: the first recorded value has BACK-1 and BACK-3 In Progress, and the newer of the two is read.
  const taskReads = () => fake.calls.filter(argv => /^backlog task BACK-\d+ --json$/.test(argv.join(' '))).length
  const before = taskReads()

  const raw = json('watch.raw')
  fake.watch.push(raw.slice(0, raw.indexOf('{\n  "schemaVersion"', 1)))

  await waitFor(() => taskReads() === before + 1)
  await endSession($)
})

test('release AC 5: an edit made with the CLI directly updates the pane through the watch within 2 s', async ($, on) => {
  const { fake } = world(on)
  await startSession($, 'terminal', { keepWatch: true })
  const ui = await $.ui.mount(paneTarget('terminal'))
  expect(await progressText(ui)).toContain('2 / 5')

  // Someone runs `backlog task edit BACK-1 --check-ac 3 ...` outside the tool:
  fake.route('task BACK-1 --json', ok(json('task.BACK-1.after-check-ac-3.json')))
  const raw = json('watch.raw')
  const second = raw.indexOf('{\n  "schemaVersion"', 1)
  fake.watch.push(raw.slice(second, raw.indexOf('{\n  "schemaVersion"', second + 1)))

  const elapsed = await waitFor(async () => (await progressText(ui) ?? '').includes('3 / 5'), 2000)
  expect(elapsed).toBeLessThan(2000)
  expect(fake.edits()).toEqual([])
  await ui.unmount()
  await endSession($)
})

test('the watch process is stopped when the session ends or the mod unloads', async ($, on) => {
  const { fake } = world(on)
  await startSession($, 'terminal', { keepWatch: true })
  expect(fake.watch.starts).toBe(1)

  await $.session.end({ reason: 'unload', sessionId: 'test', resume: { id: 'test' } } as never)

  await waitFor(() => fake.watch.closed === 1)
})

})
