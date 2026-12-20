import { expect } from 'claude-code/testing'

import { compactViewModel, toViewModel as toViewModelFor } from '../hooks/lib/view-model.ts'
import { json, otherSchema, withSchema } from './support/fake-backlog.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE
const toViewModel = (json: unknown) => toViewModelFor(json, PROFILE)

const parsed = (name: Parameters<typeof json>[0]) => JSON.parse(json(name))
const withNotes = (notes: string) => {
  const task = parsed('task.BACK-1.json')
  task.task.implementationNotes = notes

  return task
}

test('toViewModel: the header holds the task ID, title, status and priority', () => {
  const vm = toViewModel(parsed('task.BACK-1.json'))

  expect(vm.kind).toBe('task')
  expect(vm.kind === 'task' && vm.header).toEqual({ id: 'BACK-1', title: 'Add login form', status: 'In Progress', priority: 'high' })
})

test('toViewModel: AC progress is checked out of total, 2 / 5 for the recorded task', () => {
  const vm = toViewModel(parsed('task.BACK-1.json'))

  expect(vm.kind === 'task' && vm.progress).toEqual({ checked: 2, total: 5, label: '2 / 5' })
  const after = toViewModel(parsed('task.BACK-1.after-check-ac-3.json'))
  expect(after.kind === 'task' && after.progress?.label).toBe('3 / 5')
})

test('toViewModel: with 0 AC there is no progress bar', () => {
  const vm = toViewModel(parsed('task.BACK-2.json'))

  expect(vm.kind === 'task' && vm.progress).toBeNull()
  expect(vm.kind === 'task' && vm.header.priority).toBe('low')
})

test('toViewModel: JSON with a schemaVersion other than 1 gives a version error and no task data', () => {
  for (const text of [withSchema('task.BACK-1.json', 99), withSchema('task-list.one-in-progress.json', otherSchema())]) {
    const vm = toViewModel(JSON.parse(text))

    expect(vm.kind).toBe('error')
    expect(vm.kind === 'error' && vm.code).toBe('schema')
    expect(vm.kind === 'error' && vm.message).toMatch(/schemaVersion/)
    expect(JSON.stringify(vm)).not.toContain('Add login form')
    expect(JSON.stringify(vm)).not.toContain('BACK-1')
  }
})

test('toViewModel: anything that is not task JSON is a clear error', () => {
  expect(toViewModel(null).kind).toBe('error')
  expect(toViewModel({ schemaVersion: 1, kind: 'task-view' }).kind).toBe('error')
  expect(toViewModel(parsed('task-list.one-in-progress.json')).kind).toBe('error')
})

test('toViewModel: the current step and the 5 newest log entries come from the notes', () => {
  const vm = toViewModel(parsed('task.BACK-1.json'))
  if (vm.kind !== 'task') throw new Error('expected a task')

  expect(vm.current?.step).toBe('Running tests')
  expect(vm.log.map(e => e.timestamp)).toEqual(['2026-12-18 14:07', '2026-12-18 14:05', '2026-12-18 13:20', '2026-12-18 10:40', '2026-12-18 09:12'])
})

test('toViewModel: the newest entry blocked or awaiting approval gives needs-you with its reason', () => {
  const blocked = toViewModel(withNotes('- [2026-12-18 14:05] blocked · Running tests — CI needs a TEST_DB_URL secret'))
  expect(blocked.kind === 'task' && blocked.needsYou).toEqual({ state: 'blocked', reason: 'CI needs a TEST_DB_URL secret' })

  const waiting = toViewModel(withNotes('- [2026-12-18 14:05] awaiting-approval · Plan ready for review'))
  expect(waiting.kind === 'task' && waiting.needsYou).toEqual({ state: 'awaiting-approval', reason: 'Plan ready for review' })
})

test('toViewModel: a later working entry clears needs-you', () => {
  const vm = toViewModel(parsed('task.BACK-1.json'))

  expect(vm.kind === 'task' && vm.needsYou).toBeNull()
})

test('compactViewModel: the mobile variant holds only the header, banner and current step', () => {
  const vm = toViewModel(withNotes('- [2026-12-18 14:05] blocked · Running tests — CI needs a secret'))
  const compact = compactViewModel(vm)

  expect(compact).toEqual({
    kind: 'task',
    header: { id: 'BACK-1', title: 'Add login form', status: 'In Progress', priority: 'high' },
    progress: { checked: 2, total: 5, label: '2 / 5' },
    needsYou: { state: 'blocked', reason: 'CI needs a secret' },
    current: { timestamp: '2026-12-18 14:05', state: 'blocked', step: 'Running tests', note: 'CI needs a secret' },
  })
  expect('log' in compact).toBe(false)
})

})
