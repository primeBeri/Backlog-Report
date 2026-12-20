import { expect } from 'claude-code/testing'

import { buildPaneTree, type PaneNode } from '../hooks/lib/pane-tree.ts'
import { selectActiveTask, type TaskSummary } from '../hooks/lib/select-active-task.ts'
import { statusLine } from '../hooks/lib/status-line.ts'
import { toViewModel as toViewModelFor } from '../hooks/lib/view-model.ts'
import { json, ok, type Route } from './support/fake-backlog.ts'
import { endSession, paneTarget, startSession, SURFACES, textsOf, world } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE
const toViewModel = (json: unknown) => toViewModelFor(json, PROFILE)

const SUMMARY = 'Login form added: validation, masking, error messages and a stored session.'
const PLACEHOLDER = 'No final summary was written.'

const parsed = (name: Parameters<typeof json>[0]) => JSON.parse(json(name)) as unknown
const tasksOf = (name: Parameters<typeof json>[0]): TaskSummary[] => (parsed(name) as { tasks: TaskSummary[] }).tasks

/** The recorded "BACK-1 Done" list with BACK-3 moved back to In Progress: another task becomes active. */
const back3Active = (): string => {
  const list = parsed('task-list.back-1-done.json') as { tasks: { id: string; status: string }[] }
  for (const task of list.tasks) if (task.id === 'BACK-3') task.status = 'In Progress'

  return JSON.stringify(list)
}

const textsIn = (node: PaneNode): string[] =>
  node.type === 'Text' ? [node.text] : node.type === 'Box' ? node.children.flatMap(textsIn) : node.type === 'Progress' ? [node.props.label] : []

/** BACK-1 is In Progress at session start, then moves to Done with the CLI (no report_progress, so nothing is pinned). */
const finishBack1 = (fake: ReturnType<typeof world>['fake']) => {
  fake.route('task list --json', ok(json('task-list.back-1-done.json')))
  fake.route('task BACK-1 --json', ok(json('task.BACK-1.done.json')))
}

test('TASK-19 AC 1: the view model marks a task the CLI shows completed as done, with its final summary', () => {
  const done = toViewModel(parsed('task.BACK-1.done.json'))
  const noSummary = toViewModel(parsed('task.BACK-3.done-no-summary.json'))
  const working = toViewModel(parsed('task.BACK-1.json'))

  expect(done.kind === 'task' && done.done).toEqual({ summary: SUMMARY })
  expect(noSummary.kind === 'task' && noSummary.done).toEqual({ summary: null })
  expect(working.kind === 'task' && 'done' in working).toBe(false)
})

test('TASK-19 AC 1: the pane tree draws a Done card with the final summary and no current step or log', () => {
  const vm = toViewModel(parsed('task.BACK-1.done.json'))
  if (vm.kind !== 'task') throw new Error('expected a task')

  for (const layout of ['full', 'compact'] as const) {
    const texts = textsIn(buildPaneTree({ kind: 'task', vm }, layout))
    expect(texts).toContain('BACK-1')
    expect(texts).toContain('Done')
    expect(texts).toContain(SUMMARY)
    expect(texts.some(t => t.startsWith('Now:') || t === 'Log')).toBe(false)
  }
})

test('TASK-19 AC 1: when the active task is moved to Done with the CLI, the pane shows its final summary on every surface', async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($)
  finishBack1(fake)

  await $.command.run({ command: 'report', args: '' } as never)
  await endSession($)

  for (const surface of SURFACES) {
    const ui = await $.ui.mount(paneTarget(surface))
    const texts = await textsOf(ui)
    expect(texts).toContain('Done')
    expect(texts).toContain(SUMMARY)
    expect(texts).toContain('Add login form')
    await ui.unmount()
  }
  // No active task now: the FR-10 entry is cleared.
  expect(seen.statuses.at(-1)).toBeUndefined()
  expect(statusLine({ kind: 'task', vm: toViewModel(parsed('task.BACK-1.done.json')) as never })).toBeNull()
})

test('TASK-19 AC 1: a task pinned by report_progress and then moved to Done shows the Done card too', async ($, on) => {
  const { fake } = world(on)
  await startSession($)
  await $.tool.call({ tool: 'mcp__backlog-report__report_progress', taskId: 'BACK-1', step: 'Finishing', state: 'done' } as never)
  finishBack1(fake)

  await $.command.run({ command: 'report', args: '' } as never)
  await endSession($)

  const ui = await $.ui.mount(paneTarget('desktop'))
  expect(await textsOf(ui)).toContain(SUMMARY)
  await ui.unmount()
})

test('TASK-19 AC 2: selection keeps the last active task while it is Done and nothing else is active', () => {
  expect(selectActiveTask(tasksOf('task-list.back-1-done.json'), null, 'In Progress', 'BACK-1')).toEqual({ kind: 'task', taskId: 'BACK-1', onlyIfDone: true })
  expect(selectActiveTask(tasksOf('task-list.back-1-done.json'), null, 'In Progress', null).kind).toBe('empty')
  expect(selectActiveTask(JSON.parse(back3Active()).tasks, null, 'In Progress', 'BACK-1')).toEqual({ kind: 'task', taskId: 'BACK-3' })
  // TASK-33 AC 4: a last active task that left the list is read with task <id> --json, still only as a Done card.
  expect(selectActiveTask(tasksOf('task-list.back-1-done.json'), null, 'In Progress', 'BACK-99')).toEqual({ kind: 'task', taskId: 'BACK-99', onlyIfDone: true, unlisted: true })
})

test('TASK-19 AC 2: the Done card stays across refreshes until another task becomes active', async ($, on) => {
  const { fake } = world(on)
  await startSession($)
  finishBack1(fake)
  await $.command.run({ command: 'report', args: '' } as never)
  await $.command.run({ command: 'report', args: '' } as never)
  await endSession($)

  let ui = await $.ui.mount(paneTarget('terminal'))
  expect(await textsOf(ui)).toContain(SUMMARY)
  await ui.unmount()

  fake.route('task list --json', ok(back3Active()))
  fake.route('task BACK-3 --json', ok(json('task.BACK-3.json')))
  await $.command.run({ command: 'report', args: '' } as never)
  await endSession($)

  ui = await $.ui.mount(paneTarget('terminal'))
  const texts = await textsOf(ui)
  expect(texts).toContain('BACK-3')
  expect(texts).not.toContain(SUMMARY)
  expect(texts).not.toContain('Done')
  await ui.unmount()
})

test('TASK-19 AC 2: a last active task moved back to To Do gives the v0.1 empty state, not a card', async ($, on) => {
  const { fake } = world(on)
  await startSession($)
  fake.route('task list --json', ok(json('task-list.none-in-progress.json')))

  const reply = (await $.command.run({ command: 'report', args: '' } as never)) as { text: string }

  expect(reply.text).toBe('Task Report: No task is In Progress. Start one, or run /report <id> to show a task.')
})

test('TASK-19 AC 3: a Done task with no final summary shows a placeholder', async ($, on) => {
  const routes: Route[] = [
    ['task list --json', ok(json('task-list.several-in-progress.json'))],
    ['task BACK-1 --json', ok(json('task.BACK-1.json'))],
    ['task BACK-3 --json', ok(json('task.BACK-3.json'))],
  ]
  const { fake } = world(on, routes)
  await startSession($)
  await $.command.run({ command: 'report', args: 'BACK-3' } as never)
  fake.route('task list --json', ok(json('task-list.back-1-done.json')))
  fake.route('task BACK-3 --json', ok(json('task.BACK-3.done-no-summary.json')))

  await $.command.run({ command: 'report', args: '' } as never)
  await endSession($)

  for (const surface of ['terminal', 'mobile'] as const) {
    const ui = await $.ui.mount(paneTarget(surface))
    const texts = await textsOf(ui)
    expect(texts).toContain('BACK-3')
    expect(texts).toContain('Done')
    expect(texts).toContain(PLACEHOLDER)
    await ui.unmount()
  }
})

})
