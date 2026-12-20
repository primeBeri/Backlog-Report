import { expect } from 'claude-code/testing'

import { STATUS_STEP_MAX, statusChange, statusLine } from '../hooks/lib/status-line.ts'
import { toViewModel as toViewModelFor } from '../hooks/lib/view-model.ts'
import type { PaneState } from '../hooks/lib/pane-state.ts'
import { json, liveTaskJson, ok } from './support/fake-backlog.ts'
import { startSession, world } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE
const toViewModel = (json: unknown) => toViewModelFor(json, PROFILE)

const TOOL = 'mcp__backlog-report__report_progress'
const report = (input: Record<string, unknown>) => ({ tool: TOOL, ...input }) as never

const taskState = (base: Parameters<typeof liveTaskJson>[0], id: string, ...lines: string[]): PaneState => {
  const vm = toViewModel(JSON.parse(liveTaskJson(base, lines.map(line => ['backlog', 'task', 'edit', id, '--append-notes', line]), id)))
  if (vm.kind !== 'task') throw new Error('expected a task')

  return { kind: 'task', vm }
}

test('TASK-17 AC 1: the entry is `<id> · <checked>/<total> AC · <step>`', () => {
  expect(statusLine(taskState('task.BACK-1.json', 'BACK-1'))).toBe('BACK-1 · 2/5 AC · Running tests')
  expect(statusLine(taskState('task.BACK-1.after-check-ac-3.json', 'BACK-1', '- [2026-12-18 15:00] working · Writing docs'))).toBe('BACK-1 · 3/5 AC · Writing docs')
})

test('TASK-17 AC 1: with no AC the AC part is left out; with no report the step part is', () => {
  expect(statusLine(taskState('task.BACK-2.json', 'BACK-2', '- [2026-12-18 15:00] working · Outlining'))).toBe('BACK-2 · Outlining')
  expect(statusLine(taskState('task.BACK-3.json', 'BACK-3'))).toBe('BACK-3 · 0/1 AC')
  expect(statusLine(taskState('task.BACK-2.json', 'BACK-2'))).toBe('BACK-2')
})

test('TASK-17 AC 2: a long step is cut with an ellipsis so the entry stays on one line', () => {
  const long = 'Rewriting the session store so tokens rotate on every request and old ones expire'
  const line = statusLine(taskState('task.BACK-1.json', 'BACK-1', `- [2026-12-18 15:00] working · ${long}`)) ?? ''
  const step = line.split(' · ').at(-1) ?? ''

  expect(line.startsWith('BACK-1 · 2/5 AC · Rewriting the session')).toBe(true)
  expect(step.endsWith('…')).toBe(true)
  expect(step.length).toBe(STATUS_STEP_MAX)
  expect(line).not.toMatch(/[\r\n]/)
  expect(statusLine(taskState('task.BACK-1.json', 'BACK-1', `- [2026-12-18 15:00] working · ${'x'.repeat(STATUS_STEP_MAX)}`))).toBe(`BACK-1 · 2/5 AC · ${'x'.repeat(STATUS_STEP_MAX)}`)
})

test('TASK-17 AC 3: no entry with no active task or an error; loading keeps the line as it is', () => {
  expect(statusLine({ kind: 'empty', message: 'No task is In Progress.' })).toBeNull()
  expect(statusLine({ kind: 'error', code: 'cli-missing', message: 'x' })).toBeNull()
  expect(statusChange('BACK-1 · 2/5 AC · Running tests', { kind: 'empty', message: 'none' })).toEqual({ next: null, status: null })
  expect(statusChange('BACK-1 · 2/5 AC · Running tests', { kind: 'loading' })).toEqual({ next: 'BACK-1 · 2/5 AC · Running tests' })
  expect(statusChange(null, { kind: 'empty', message: 'none' })).toEqual({ next: null })
})

test('TASK-17 AC 4: while needs-you lasts the FR-7 marker takes the line, word for word', () => {
  const blocked = taskState('task.BACK-1.json', 'BACK-1', '- [2026-12-18 15:00] blocked · Running tests — CI needs a secret')

  expect(statusLine(blocked)).toBe('Needs you · BACK-1 · CI needs a secret')
  expect(statusChange('BACK-1 · 2/5 AC · Running tests', blocked)).toEqual({ next: 'Needs you · BACK-1 · CI needs a secret', status: 'Needs you · BACK-1 · CI needs a secret' })
  expect(statusChange('Needs you · BACK-1 · CI needs a secret', blocked)).toEqual({ next: 'Needs you · BACK-1 · CI needs a secret' })
})

test('TASK-17 AC 1: a report puts the entry on the status line', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)
  expect(seen.statuses.at(-1)).toBe('BACK-1 · 2/5 AC · Running tests')

  await $.tool.call(report({ taskId: 'BACK-1', step: 'Masking the password field', checkAc: [3], state: 'working' }))

  expect(seen.statuses.at(-1)).toBe('BACK-1 · 3/5 AC · Masking the password field')
})

test('TASK-17 AC 1: the line is sent only when it changes', async ($, on) => {
  const { seen } = world(on)
  await startSession($)
  await $.command.run({ command: 'report', args: '' } as never)
  await $.command.run({ command: 'report', args: '' } as never)

  expect(seen.statuses).toEqual(['BACK-1 · 2/5 AC · Running tests'])
})

test('TASK-17 AC 2: a long step reported through the tool stays on one line', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)

  await $.tool.call(report({ taskId: 'BACK-1', step: 'Rewriting the session store so tokens rotate on every request', state: 'working' }))

  const line = seen.statuses.at(-1) ?? ''
  expect(line.endsWith('…')).toBe(true)
  expect(line.length).toBeLessThanOrEqual('BACK-1 · 2/5 AC · '.length + STATUS_STEP_MAX)
})

test('TASK-17 AC 3: the entry is hidden when no task is active', async ($, on) => {
  const none = world(on, [['task list --json', ok(json('task-list.none-in-progress.json'))]])
  await startSession($)
  expect(none.seen.statuses).toEqual([])
})

test('TASK-17 AC 3: the entry clears when the active task stops being In Progress', async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($)
  expect(seen.statuses.at(-1)).toBe('BACK-1 · 2/5 AC · Running tests')

  fake.route('task list --json', ok(json('task-list.none-in-progress.json')))
  await $.command.run({ command: 'report', args: '' } as never)

  expect(seen.statuses.at(-1)).toBeUndefined()
})

test('TASK-17 AC 4: the needs-you marker replaces the entry, and the entry returns when it clears', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)

  await $.tool.call(report({ taskId: 'BACK-1', step: 'Running tests', note: 'CI needs a secret', state: 'blocked' }))
  expect(seen.statuses.at(-1)).toBe('Needs you · BACK-1 · CI needs a secret')
  expect(seen.toasts).toEqual(['BACK-1 needs you: blocked — CI needs a secret'])

  await $.tool.call(report({ taskId: 'BACK-1', step: 'Running tests again', state: 'working' }))
  expect(seen.statuses.at(-1)).toBe('BACK-1 · 2/5 AC · Running tests again')
  expect(seen.toasts.length).toBe(1)
})

})
