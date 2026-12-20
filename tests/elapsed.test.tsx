import { expect } from 'claude-code/testing'

import { elapsedFor, formatElapsed, spellStart } from '../hooks/lib/elapsed.ts'
import { buildPaneTree, type PaneNode } from '../hooks/lib/pane-tree.ts'
import { compactViewModel, toViewModel as toViewModelFor, type TaskView } from '../hooks/lib/view-model.ts'
import { json, liveTaskJson, ok, type Route } from './support/fake-backlog.ts'
import { endSession, paneTarget, startSession, textsOf, world } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
// These are decision-4's tests: on 2.0 they run on tasks with an empty
// workflowHistory, as a task migrated from 1.x has, so the log rule applies
// (TASK-35 AC 2). The history rule is tested in tests/history.test.tsx.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE
/** A task with no workflowHistory entries, as backlog.md 2.x shows a task migrated from 1.x. */
const migrated = (value: unknown): unknown => {
  const task = (value as { task?: Record<string, unknown> }).task
  if (task && 'workflowHistory' in task) task.workflowHistory = []

  return value
}
const toViewModel = (json: unknown) => toViewModelFor(migrated(json), PROFILE)
const ROUTES: Route[] = [
  ['task list --json', ok(json('task-list.one-in-progress.json'))],
  ['task BACK-1 --json', ok(JSON.stringify(migrated(JSON.parse(json('task.BACK-1.json')))))],
]

const at = (y: number, mo: number, d: number, h: number, mi: number) => new Date(y, mo - 1, d, h, mi).getTime()
const MIN = 60_000
const RECORDED_NOTES = (JSON.parse(json('task.BACK-1.json')) as { task: { implementationNotes: string } }).task.implementationNotes

/** BACK-1 (In Progress, first entry 09:12) with more log lines appended, as the CLI would show it. */
const withLines = (...lines: string[]): TaskView => {
  const vm = toViewModel(JSON.parse(liveTaskJson('task.BACK-1.json', lines.map(line => ['backlog', 'task', 'edit', 'BACK-1', '--append-notes', line]), 'BACK-1')))
  if (vm.kind !== 'task') throw new Error('expected a task')

  return vm
}

const textsIn = (node: PaneNode): string[] => (node.type === 'Text' ? [node.text] : node.type === 'Box' ? node.children.flatMap(textsIn) : [])
const isElapsed = (text: string) => text.startsWith('In progress for')

test('TASK-18 AC 1: the spell starts at the earliest log entry, over every entry and not just the 5 shown', () => {
  expect(spellStart(RECORDED_NOTES)).toBe('2026-12-18 09:12')
  // Hand-written lines and lines not in the log format never count.
  expect(spellStart('Started by hand at 08:00\n- [2026-12-18 08:30] thinking · no\n- [2026-12-18 10:00] working · Go')).toBe('2026-12-18 10:00')
  // TASK-39: file order decides, not the timestamp: the first line appended in the spell starts it.
  expect(spellStart('- [2026-12-18 11:00] working · B\n- [2026-12-18 10:00] working · A')).toBe('2026-12-18 11:00')
  expect(spellStart('- [2026-12-18 12:00] done · Old spell\n- [2026-12-18 11:00] working · Reopened, clock skewed back')).toBe('2026-12-18 11:00')
  const many = Array.from({ length: 8 }, (_, i) => `- [2026-12-18 1${i}:00] working · Step ${i}`).join('\n')
  expect(spellStart(many)).toBe('2026-12-18 10:00')
})

test('TASK-18 AC 1: the view model carries the spell start; the compact facts leave it out', () => {
  const vm = withLines()

  expect(vm.spellStart).toBe('2026-12-18 09:12')
  expect('spellStart' in compactViewModel(vm)).toBe(false)
})

test('TASK-18 AC 1: the pane shows the time since the spell started, on the mocked 15:00', async ($, on) => {
  world(on, ROUTES)
  await startSession($)

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount(paneTarget(surface))
    expect((await textsOf(ui)).filter(isElapsed)).toEqual(['In progress for 5h 48m'])
    await ui.unmount()
  }
})

test('TASK-18 AC 2: after a done entry, work counts from the first entry after it', () => {
  const resumed = withLines('- [2026-12-18 14:30] done · Finished', '- [2026-12-18 14:50] working · Fixing review comments', '- [2026-12-18 14:55] working · Re-running tests')

  expect(resumed.spellStart).toBe('2026-12-18 14:50')
  expect(elapsedFor(resumed, at(2026, 12, 18, 15, 0), 'In Progress')).toBe('In progress for 10m')
  expect(spellStart('- [2026-12-18 09:00] working · A\n- [2026-12-18 10:00] done · A\n- [2026-12-18 11:00] working · B\n- [2026-12-18 12:00] done · B\n- [2026-12-18 13:00] working · C')).toBe('2026-12-18 13:00')
})

test('TASK-18 AC 3: hidden with no entry in the spell, a start in the future, off In Progress, or once Done', () => {
  const now = at(2026, 12, 18, 15, 0)
  const endedSpell = withLines('- [2026-12-18 14:30] done · Finished')
  const noEntries = toViewModel(JSON.parse(json('task.BACK-3.json'))) as TaskView
  const toDo = { ...withLines(), header: { id: 'BACK-1', title: 'Add login form', status: 'To Do', priority: 'high' } }
  const done = toViewModel(JSON.parse(json('task.BACK-1.done.json'))) as TaskView

  expect(endedSpell.spellStart).toBeUndefined()
  expect(elapsedFor(endedSpell, now, 'In Progress')).toBeUndefined()
  expect(spellStart(null)).toBeUndefined()
  expect(elapsedFor(noEntries, now, 'In Progress')).toBeUndefined()
  expect(elapsedFor(withLines(), at(2026, 12, 18, 9, 0), 'In Progress')).toBeUndefined()
  expect(elapsedFor(toDo, now, 'In Progress')).toBeUndefined()
  expect(elapsedFor(done, now, 'In Progress')).toBeUndefined()
  expect(elapsedFor(withLines(), now, 'in progress')).toBe('In progress for 5h 48m')
})

test('TASK-18 AC 3: the compact layout and the Done card draw no elapsed time', () => {
  const context = { now: at(2026, 12, 18, 15, 0), inProgress: 'In Progress' }
  const done = toViewModel(JSON.parse(json('task.BACK-1.done.json'))) as TaskView

  expect(textsIn(buildPaneTree({ kind: 'task', vm: withLines() }, 'full', context)).filter(isElapsed)).toEqual(['In progress for 5h 48m'])
  expect(textsIn(buildPaneTree({ kind: 'task', vm: withLines() }, 'compact', context)).filter(isElapsed)).toEqual([])
  expect(textsIn(buildPaneTree({ kind: 'task', vm: done }, 'full', context)).filter(isElapsed)).toEqual([])
  expect(textsIn(buildPaneTree({ kind: 'task', vm: withLines() }, 'full')).filter(isElapsed)).toEqual([])
})

test('TASK-18 AC 4: the time is formatted from an injected clock', () => {
  expect(formatElapsed(0)).toBe('under a minute')
  expect(formatElapsed(59_999)).toBe('under a minute')
  expect(formatElapsed(MIN)).toBe('1m')
  expect(formatElapsed(59 * MIN)).toBe('59m')
  expect(formatElapsed(60 * MIN)).toBe('1h 00m')
  expect(formatElapsed(5 * 60 * MIN + 48 * MIN)).toBe('5h 48m')
  expect(formatElapsed(25 * 60 * MIN + 30 * MIN)).toBe('1d 1h')
  // Across midnight: the date in the start timestamp counts.
  expect(elapsedFor(withLines('- [2026-12-18 14:30] done · x', '- [2026-12-18 23:50] working · Night shift'), at(2026, 12, 19, 0, 20), 'In Progress')).toBe('In progress for 30m')
})

test('TASK-18 AC 4: on the mocked clock the minute tick moves the elapsed time on', { timeoutMs: 20_000 }, async ($, on) => {
  const { seen } = world(on, ROUTES)
  await startSession($, 'terminal', { keepWatch: true })

  const ui = await $.ui.mount(paneTarget('terminal'))
  expect((await textsOf(ui)).filter(isElapsed)).toEqual(['In progress for 5h 48m'])
  await seen.clock.advance(60 * MIN)
  expect((await textsOf(ui)).filter(isElapsed)).toEqual(['In progress for 6h 48m'])
  expect(seen.modelCalls).toBe(0)
  await ui.unmount()
  await endSession($)
})

})
