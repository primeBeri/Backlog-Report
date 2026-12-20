import { expect } from 'claude-code/testing'

import { selectActiveTask, type TaskSummary } from '../hooks/lib/select-active-task.ts'
import { json } from './support/fake-backlog.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE

const tasksOf = (name: Parameters<typeof json>[0]): TaskSummary[] => JSON.parse(json(name)).tasks

const summary = (id: string, status: string, updatedAt: string | null, createdAt = '2026-12-18T09:00:00Z'): TaskSummary => ({ id, status, updatedAt, createdAt })

test('selectActiveTask: with one task In Progress, that task is chosen', () => {
  expect(selectActiveTask(tasksOf('task-list.one-in-progress.json'), null)).toEqual({ kind: 'task', taskId: 'BACK-1' })
})

test('selectActiveTask: with several In Progress, the pinned task is chosen', () => {
  expect(selectActiveTask(tasksOf('task-list.several-in-progress.json'), 'BACK-3')).toEqual({ kind: 'task', taskId: 'BACK-3' })
  expect(selectActiveTask(tasksOf('task-list.several-in-progress.json'), 'BACK-1')).toEqual({ kind: 'task', taskId: 'BACK-1' })
})

test('selectActiveTask: a pinned id matches whatever its case', () => {
  expect(selectActiveTask(tasksOf('task-list.several-in-progress.json'), 'back-3')).toEqual({ kind: 'task', taskId: 'BACK-3' })
})

test('selectActiveTask: with several In Progress and none pinned, the most recently updated wins', () => {
  const tasks = [
    summary('BACK-1', 'In Progress', '2026-12-18T10:00:00Z'),
    summary('BACK-2', 'In Progress', '2026-12-18T12:00:00Z'),
    summary('BACK-3', 'In Progress', null, '2026-12-18T11:00:00Z'),
  ]
  expect(selectActiveTask(tasks, null)).toEqual({ kind: 'task', taskId: 'BACK-2' })
})

test('selectActiveTask: the fallback reads createdAt when nothing was updated, then the higher id', () => {
  expect(selectActiveTask([summary('BACK-1', 'In Progress', null, '2026-12-18T10:00:00Z'), summary('BACK-2', 'In Progress', null, '2026-12-18T09:00:00Z')], null)).toEqual({ kind: 'task', taskId: 'BACK-1' })
  expect(selectActiveTask([summary('BACK-9', 'In Progress', null), summary('BACK-10', 'In Progress', null)], null)).toEqual({ kind: 'task', taskId: 'BACK-10' })
})

test('selectActiveTask: a pin on a task no longer In Progress gives way to the In Progress one', () => {
  expect(selectActiveTask(tasksOf('task-list.one-in-progress.json'), 'BACK-2')).toEqual({ kind: 'task', taskId: 'BACK-1' })
})

test('selectActiveTask: with none In Progress, a pinned task that exists is still shown', () => {
  expect(selectActiveTask(tasksOf('task-list.none-in-progress.json'), 'BACK-2')).toEqual({ kind: 'task', taskId: 'BACK-2' })
})

test('selectActiveTask: with none In Progress and no pin, the empty state names /report <id>', () => {
  const chosen = selectActiveTask(tasksOf('task-list.none-in-progress.json'), null)

  expect(chosen.kind).toBe('empty')
  expect(chosen.kind === 'empty' && chosen.message).toContain('/report <id>')
  // TASK-33 AC 4: a pin that is not in the list is read with task <id> --json (the pane shows the empty state if the CLI has no such task).
  expect(selectActiveTask(tasksOf('task-list.none-in-progress.json'), 'BACK-99')).toEqual({ kind: 'task', taskId: 'BACK-99', unlisted: true })
  expect(selectActiveTask([], null).kind).toBe('empty')
})

test('selectActiveTask: the In Progress status name is configurable and defaults to "In Progress"', () => {
  const tasks = [summary('BACK-1', 'In Progress', null), summary('BACK-2', 'Doing', null)]

  expect(selectActiveTask(tasks, null)).toEqual({ kind: 'task', taskId: 'BACK-1' })
  expect(selectActiveTask(tasks, null, 'Doing')).toEqual({ kind: 'task', taskId: 'BACK-2' })
  expect(selectActiveTask(tasks, null, 'doing')).toEqual({ kind: 'task', taskId: 'BACK-2' })
})

})
