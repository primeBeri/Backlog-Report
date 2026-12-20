import { expect } from 'claude-code/testing'

import { localMinuteMs } from '../hooks/lib/local-time.ts'
import { buildPaneTree, type PaneNode } from '../hooks/lib/pane-tree.ts'
import { STALE_AFTER_MS, staleHint } from '../hooks/lib/stale-hint.ts'
import { toViewModel as toViewModelFor, type TaskView } from '../hooks/lib/view-model.ts'
import { json, liveTaskJson } from './support/fake-backlog.ts'
import { endSession, NOW, paneTarget, startSession, textsOf, world } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE
const toViewModel = (json: unknown) => toViewModelFor(json, PROFILE)

const TOOL = 'mcp__backlog-report__report_progress'
const report = (input: Record<string, unknown>) => ({ tool: TOOL, ...input }) as never
const at = (y: number, mo: number, d: number, h: number, mi: number, s = 0) => new Date(y, mo - 1, d, h, mi, s).getTime()

/** BACK-1 (In Progress) with one more log line appended, as the CLI would show it. */
const withLine = (line: string): TaskView => {
  const vm = toViewModel(JSON.parse(liveTaskJson('task.BACK-1.json', [['backlog', 'task', 'edit', 'BACK-1', '--append-notes', line]], 'BACK-1')))
  if (vm.kind !== 'task') throw new Error('expected a task')

  return vm
}

const textsIn = (node: PaneNode): string[] => (node.type === 'Text' ? [node.text] : node.type === 'Box' ? node.children.flatMap(textsIn) : [])
const isHint = (text: string) => text.startsWith('No report since')

test('local time: a log timestamp is read as local date and time', () => {
  expect(localMinuteMs('2026-12-18 14:07')).toBe(at(2026, 12, 18, 14, 7))
  expect(localMinuteMs('2026-12-31 23:59')).toBe(at(2026, 12, 31, 23, 59))
  expect(localMinuteMs('2026-12-18 25:61')).toBeUndefined()
  expect(localMinuteMs('yesterday')).toBeUndefined()
})

test('TASK-20 AC 1: the hint shows once the newest entry is 10 minutes old, not before', () => {
  const vm = withLine('- [2026-12-18 15:00] working · Running tests')

  expect(STALE_AFTER_MS).toBe(10 * 60_000)
  expect(staleHint(vm, at(2026, 12, 18, 15, 9, 59), 'In Progress')).toBeUndefined()
  expect(staleHint(vm, at(2026, 12, 18, 15, 10), 'In Progress')).toBe('No report since 15:00: the report may be out of date.')
  expect(staleHint(vm, at(2026, 12, 18, 17, 30), 'In Progress')).toBe('No report since 15:00: the report may be out of date.')
})

test('TASK-20 AC 1: no hint while the user is needed, once Done, off In Progress, with no entry, or with an entry in the future', () => {
  const late = at(2026, 12, 18, 18, 0)
  const blocked = withLine('- [2026-12-18 15:00] blocked · Running tests — need a secret')
  const notInProgress = { ...withLine('- [2026-12-18 15:00] working · Tests'), header: { id: 'BACK-1', title: 'x', status: 'To Do', priority: null } }
  const done = toViewModel(JSON.parse(json('task.BACK-1.done.json'))) as TaskView
  const noEntries = toViewModel(JSON.parse(json('task.BACK-3.json'))) as TaskView

  expect(staleHint(blocked, late, 'In Progress')).toBeUndefined()
  expect(staleHint(notInProgress, late, 'In Progress')).toBeUndefined()
  expect(staleHint(done, late, 'In Progress')).toBeUndefined()
  expect(staleHint(noEntries, late, 'In Progress')).toBeUndefined()
  expect(staleHint(withLine('- [2026-12-18 19:00] working · Clock skew'), late, 'In Progress')).toBeUndefined()
})

test('TASK-20 AC 2: a newer report clears the hint', () => {
  const now = at(2026, 12, 18, 15, 12)
  expect(staleHint(withLine('- [2026-12-18 15:00] working · Tests'), now, 'In Progress')).toBeDefined()
  expect(staleHint(withLine('- [2026-12-18 15:11] working · Tests'), now, 'In Progress')).toBeUndefined()
})

test('TASK-20 AC 3: across midnight the date in the timestamp counts', () => {
  const vm = withLine('- [2026-12-18 23:55] working · Nightly build')

  expect(staleHint(vm, at(2026, 12, 18, 23, 59), 'In Progress')).toBeUndefined()
  expect(staleHint(vm, at(2026, 12, 19, 0, 4), 'In Progress')).toBeUndefined()
  expect(staleHint(vm, at(2026, 12, 19, 0, 5), 'In Progress')).toBe('No report since 2026-12-18 23:55: the report may be out of date.')
  // An entry from a past day at a later clock time is still old, never "in the future".
  const back3 = toViewModel(JSON.parse(liveTaskJson('task.BACK-3.json', [['backlog', 'task', 'edit', 'BACK-3', '--append-notes', '- [2026-12-17 23:00] working · Old']], 'BACK-3'))) as TaskView
  expect(staleHint(back3, at(2026, 12, 18, 1, 0), 'In Progress')).toBe('No report since 2026-12-17 23:00: the report may be out of date.')
})

test('TASK-20 AC 4: the pane tree draws the hint from an injected time, and nothing time-based without one', () => {
  const vm = withLine('- [2026-12-18 15:00] working · Running tests')
  const late = { now: at(2026, 12, 18, 15, 30), inProgress: 'In Progress' }

  for (const layout of ['full', 'compact'] as const) {
    expect(textsIn(buildPaneTree({ kind: 'task', vm }, layout, late)).filter(isHint)).toEqual(['No report since 15:00: the report may be out of date.'])
    expect(textsIn(buildPaneTree({ kind: 'task', vm }, layout)).filter(isHint)).toEqual([])
  }
})

test('TASK-20 AC 1, AC 2, AC 4: on the mocked clock the hint appears 10 minutes after a report and the next report clears it', { timeoutMs: 20_000 }, async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($, 'terminal', { keepWatch: true })
  await $.tool.call(report({ taskId: 'BACK-1', step: 'Running tests', state: 'working' }))

  const ui = await $.ui.mount(paneTarget('terminal'))
  expect((await textsOf(ui)).filter(isHint)).toEqual([])

  await seen.clock.advance(9 * 60_000)
  expect((await textsOf(ui)).filter(isHint)).toEqual([])

  await seen.clock.advance(60_000)
  expect((await textsOf(ui)).filter(isHint)).toEqual(['No report since 15:00: the report may be out of date.'])
  expect(seen.modelCalls).toBe(0)

  await $.tool.call(report({ taskId: 'BACK-1', step: 'Tests pass', state: 'working' }))
  expect((await textsOf(ui)).filter(isHint)).toEqual([])
  await ui.unmount()
  await endSession($)
})

test('TASK-20 AC 3, AC 4: a report at 23:55 turns stale at 00:05 the next day on the mocked clock', { timeoutMs: 20_000 }, async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($, 'terminal', { keepWatch: true })
  await seen.clock.set(at(2026, 12, 18, 23, 55))
  await $.tool.call(report({ taskId: 'BACK-1', step: 'Nightly build', state: 'working' }))

  const ui = await $.ui.mount(paneTarget('desktop'))
  await seen.clock.advance(9 * 60_000)
  expect((await textsOf(ui)).filter(isHint)).toEqual([])
  await seen.clock.advance(60_000)
  expect((await textsOf(ui)).filter(isHint)).toEqual(['No report since 2026-12-18 23:55: the report may be out of date.'])
  await ui.unmount()
  await endSession($)
})

test('TASK-20 AC 4: with the recorded task at the mocked 15:00, the 14:07 entry already shows the hint', async ($, on) => {
  world(on)
  await startSession($)
  expect(NOW).toBe(at(2026, 12, 18, 15, 0))

  const ui = await $.ui.mount(paneTarget('mobile'))
  expect((await textsOf(ui)).filter(isHint)).toEqual(['No report since 14:07: the report may be out of date.'])
  await ui.unmount()
})

})
