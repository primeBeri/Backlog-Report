// TASK-33: active-task selection and /report messages. The newer of the pin
// and the last active task wins (decision-9 D8, decision-6 amended); the pin
// is the CLI's own id; /report tells a missing id from a task not shown; a
// task that left the list (2.x archives finished tasks, B8) is read with
// `task <id> --json`, and an archived Done task draws a read-only Done card.
import { expect, test as plain } from 'claude-code/testing'

import { V2_PROFILE } from '../hooks/lib/cli-version.ts'
import { planCollapse } from '../hooks/lib/collapse.ts'
import { buildPaneTree, ARCHIVED_NOTE } from '../hooks/lib/pane-tree.ts'
import { selectActiveTask, type TaskSummary } from '../hooks/lib/select-active-task.ts'
import { toViewModel, type TaskView } from '../hooks/lib/view-model.ts'
import { json, jsonOf, liveTaskJson, ok, recorded, type FakeBacklog, v2Cli } from './support/fake-backlog.ts'
import { forEachCli, paneTarget, startSession, textsOf, viewOf, world, testV2 } from './support/session.ts'

const TOOL = 'mcp__backlog-report__report_progress'
const tasksOf = (text: string) => (JSON.parse(text) as { tasks: TaskSummary[] }).tasks
const reply = async ($: { command: { run: (e: never) => Promise<unknown> } }, args: string) =>
  ((await $.command.run({ command: 'report', args } as never)) as { text: string }).text
const shownId = async ($: never) => {
  const view = await viewOf($)

  return view?.kind === 'task' ? view.vm.header.id : view?.kind
}
const lists = (fake: FakeBacklog, name: Parameters<typeof json>[0]) => fake.route('task list --json', ok(json(name)))

forEachCli((cli, test) => {
  test('TASK-33 AC 2: with none In Progress, the newer of the pin and the last active task is chosen; a tie goes to the pin', () => {
    const tasks = tasksOf(json('task-list.back-1-done.json'))
    expect(selectActiveTask(tasks, 'BACK-2', 'In Progress', 'BACK-1', true)).toEqual({ kind: 'task', taskId: 'BACK-1', onlyIfDone: true, otherwise: { kind: 'task', taskId: 'BACK-2' } })
    expect(selectActiveTask(tasks, 'BACK-2', 'In Progress', 'BACK-1', false)).toEqual({ kind: 'task', taskId: 'BACK-2', otherwise: { kind: 'task', taskId: 'BACK-1', onlyIfDone: true } })
    expect(selectActiveTask(tasks, 'BACK-2', 'In Progress', 'BACK-1')).toMatchObject({ taskId: 'BACK-2' })
    // An In Progress task still comes first, and a pinned In Progress task before it.
    const working = tasksOf(json('task-list.several-in-progress.json'))
    expect(selectActiveTask(working, 'BACK-2', 'In Progress', 'BACK-2', true)).toMatchObject({ taskId: 'BACK-3' })
    expect(selectActiveTask(working, 'BACK-1', 'In Progress', 'BACK-3', true)).toEqual({ kind: 'task', taskId: 'BACK-1' })
  })

  test('TASK-33 AC 2: an old pin no longer outranks the just-finished task\'s Done card', async ($, on) => {
    const { fake, seen } = world(on, [
      ['task list --json', ok(json('task-list.none-in-progress.json'))],
      ['task BACK-1 --json', ok(json('task.BACK-1.json'))],
      ['task BACK-2 --json', ok(json('task.BACK-2.json'))],
    ])
    await startSession($)
    // 1. The user pins BACK-2 to look at it.
    expect(await reply($, 'BACK-2')).toContain('Task Report: BACK-2')
    // 2. A minute later BACK-1 is started: it is shown, and becomes the last active task.
    await seen.clock.advance(60_000)
    lists(fake, 'task-list.one-in-progress.json')
    expect(await reply($, '')).toContain('Task Report: BACK-1')
    // 3. BACK-1 is finished: its Done card, not the older pin.
    lists(fake, 'task-list.back-1-done.json')
    fake.route('task BACK-1 --json', ok(json('task.BACK-1.done.json')))
    await $.command.run({ command: 'report', args: '' } as never)
    const view = await viewOf($ as never)
    expect(view?.kind === 'task' && view.vm.header.id).toBe('BACK-1')
    expect(view?.kind === 'task' && view.vm.done).toBeTruthy()
  })

  test('TASK-33 AC 2: a pin set after the last active task started wins once that task is Done', async ($, on) => {
    const { fake, seen } = world(on, [
      ['task list --json', ok(json('task-list.one-in-progress.json'))],
      ['task BACK-1 --json', ok(json('task.BACK-1.json'))],
      ['task BACK-2 --json', ok(json('task.BACK-2.json'))],
    ])
    await startSession($)
    await seen.clock.advance(60_000)
    await reply($, 'BACK-2')
    lists(fake, 'task-list.back-1-done.json')
    fake.route('task BACK-1 --json', ok(json('task.BACK-1.done.json')))
    await $.command.run({ command: 'report', args: '' } as never)
    expect(await shownId($ as never)).toBe('BACK-2')
  })

  test('TASK-33 AC 2: when the newer last active task is not Done, the pin is shown, as before', async ($, on) => {
    const { fake, seen } = world(on, [
      ['task list --json', ok(json('task-list.none-in-progress.json'))],
      ['task BACK-1 --json', ok(json('task.BACK-1.json'))],
      ['task BACK-2 --json', ok(json('task.BACK-2.json'))],
    ])
    await startSession($)
    await reply($, 'BACK-2')
    await seen.clock.advance(60_000)
    lists(fake, 'task-list.one-in-progress.json')
    await $.command.run({ command: 'report', args: '' } as never)
    // BACK-1 goes back to To Do: not Done, so no card; the pin shows.
    lists(fake, 'task-list.none-in-progress.json')
    await $.command.run({ command: 'report', args: '' } as never)
    expect(await shownId($ as never)).toBe('BACK-2')
  })

  test('TASK-33 AC 1: /report on a task that exists but is not shown says why, and pins it', async ($, on) => {
    const { fake } = world(on, [
      ['task list --json', ok(json('task-list.one-in-progress.json'))],
      ['task BACK-1 --json', ok(json('task.BACK-1.json'))],
      ['task BACK-2 --json', ok(json('task.BACK-2.json'))],
    ])
    await startSession($)
    const text = await reply($, 'BACK-2')

    expect(text).not.toContain('No task')
    expect(text).toBe('BACK-2 (To Do) is pinned, but BACK-1 is In Progress and comes first: the pane shows the pinned task while it is In Progress or no task is. Task Report: BACK-1 Add login form (2 / 5 AC).')
    // The pin holds: with nothing In Progress, BACK-2 shows.
    lists(fake, 'task-list.none-in-progress.json')
    await $.command.run({ command: 'report', args: '' } as never)
    expect(await shownId($ as never)).toBe('BACK-2')
  })

  test('TASK-33 AC 1: /report on an id the CLI does not have says so, and changes no pin', async ($, on) => {
    const { fake } = world(on, [
      ['task list --json', ok(json('task-list.several-in-progress.json'))],
      ['task BACK-1 --json', ok(json('task.BACK-1.json'))],
      ['task BACK-3 --json', ok(json('task.BACK-3.json'))],
      ['task BACK-99 --json', recorded('task.unknown')],
    ])
    await startSession($)
    await reply($, 'BACK-1')
    const text = await reply($, 'BACK-99')

    expect(text).toBe('No task BACK-99 was found. Task Report: BACK-1 Add login form (2 / 5 AC).')
    // The pin is still BACK-1 (not the newest In Progress, BACK-3).
    await $.command.run({ command: 'report', args: '' } as never)
    expect(await shownId($ as never)).toBe('BACK-1')
    void fake
  })

  test('TASK-33 AC 3: the pin is the CLI\'s own id, so /report 1 sticks to BACK-1', async ($, on) => {
    world(on, [
      ['task list --json', ok(json('task-list.several-in-progress.json'))],
      ['task BACK-1 --json', ok(json('task.BACK-1.json'))],
      ['task BACK-3 --json', ok(json('task.BACK-3.json'))],
      // Both CLIs read `1` as BACK-1 (checked on 1.57.4 and 2.0.0 in scratch projects, 2026-12-20).
      ['task 1 --json', ok(json('task.BACK-1.json'))],
    ])
    await startSession($)
    // With no pin, the newest In Progress task (BACK-3) shows.
    expect(await shownId($ as never)).toBe('BACK-3')
    expect(await reply($, '1')).toBe('Task Report: BACK-1 Add login form (2 / 5 AC).')
    await $.command.run({ command: 'report', args: '' } as never)
    expect(await shownId($ as never)).toBe('BACK-1')
  })

  test('TASK-33 AC 3: report_progress pins the CLI\'s own id too', async ($, on) => {
    const { fake } = world(on, [
      ['task list --json', ok(json('task-list.several-in-progress.json'))],
      ['task BACK-3 --json', ok(json('task.BACK-3.json'))],
    ])
    fake.route('task BACK-1 --json', ok(json('task.BACK-1.json')))
    // The CLI reads `1` as BACK-1: the edits sent to `1` show in BACK-1's JSON.
    fake.route('task 1 --json', () => ok(liveTaskJson('task.BACK-1.json', fake.applied(), '1')))
    await startSession($)
    const answer = JSON.stringify(await $.tool.call({ tool: TOOL, taskId: '1', step: 'Starting', state: 'working' } as never))
    expect(answer).toContain('Reported on 1.')
    await $.command.run({ command: 'report', args: '' } as never)
    expect(await shownId($ as never)).toBe('BACK-1')
  })
})

// ---- AC 4: tasks that left the list ---------------------------------------

forEachCli((cli, test) => {
  test('TASK-33 AC 4: a pinned task that left the list is read with task <id> --json; one the CLI no longer has gives the empty state', async ($, on) => {
    const { fake } = world(on, [
      ['task list --json', ok(json('task-list.none-in-progress.json'))],
      ['task BACK-2 --json', ok(json('task.BACK-2.json'))],
    ])
    await startSession($)
    await reply($, 'BACK-2')
    // BACK-2 leaves the list (archived on 2.x, or a list that no longer shows it).
    const list = JSON.parse(json('task-list.none-in-progress.json')) as { tasks: { id: string }[] }
    list.tasks = list.tasks.filter(task => task.id !== 'BACK-2')
    fake.route('task list --json', ok(JSON.stringify(list)))
    await $.command.run({ command: 'report', args: '' } as never)
    expect(await shownId($ as never)).toBe('BACK-2')

    // Deleted: the CLI has no BACK-2.
    fake.route('task BACK-2 --json', recorded('task.unknown'))
    const text = await reply($, '')
    expect(text).toBe('Task Report: No task is In Progress. Start one, or run /report <id> to show a task.')
  })
})

testV2('TASK-33 AC 4: an archived Done task draws a read-only Done card, and the collapse leaves it alone', () => {
  const vm = toViewModel(JSON.parse(jsonOf(v2Cli(), 'task.BACK-3.completed-archived.json')), V2_PROFILE) as TaskView
  expect(vm.done).toEqual({ summary: null, archived: true })
  const tree = JSON.stringify(buildPaneTree({ kind: 'task', vm }, 'full'))
  expect(tree).toContain('"Done"')
  expect(tree).toContain(ARCHIVED_NOTE)
  // Even with a log line left in its notes, no collapse is planned for an archived task.
  const json2 = JSON.parse(jsonOf(v2Cli(), 'task.BACK-3.completed-archived.json')) as { task: { implementationNotes: string | null } }
  json2.task.implementationNotes = '- [2026-12-20 14:05] done · Finished'
  expect(planCollapse(json2, V2_PROFILE)).toBeUndefined()
  // A 1.57.4 Done task is not archived.
  expect((toViewModel(JSON.parse(jsonOf('1.57.4', 'task.BACK-1.done.json'))) as TaskView).done?.archived).toBeUndefined()
})

testV2('TASK-33 AC 4: on 2.0, the last active task archived after Done keeps its Done card, read-only, with no writes', async ($, on) => {
  const active = JSON.parse(jsonOf(v2Cli(), 'task-list.back-3-archived.json')) as { tasks: Record<string, unknown>[] }
  active.tasks.push({ ...active.tasks[0], id: 'BACK-3', title: 'Fix flaky test', status: 'In Progress', updatedAt: (JSON.parse(jsonOf(v2Cli(), 'task.BACK-3.json')) as { task: { updatedAt: string } }).task.updatedAt })
  const { fake } = world(
    on,
    [
      ['task list --json', ok(JSON.stringify(active))],
      ['task BACK-3 --json', ok(jsonOf(v2Cli(), 'task.BACK-3.json'))],
    ],
    { cli: v2Cli() },
  )
  await startSession($)
  expect(await shownId($ as never)).toBe('BACK-3')
  // BACK-3 is finished and archived: it leaves the list; task BACK-3 --json reads it from completed/.
  fake.route('task list --json', ok(jsonOf(v2Cli(), 'task-list.back-3-archived.json')))
  fake.route('task BACK-3 --json', ok(jsonOf(v2Cli(), 'task.BACK-3.completed-archived.json')))
  await $.command.run({ command: 'report', args: '' } as never)

  const ui = await $.ui.mount(paneTarget('terminal'))
  const texts = await textsOf(ui)
  await ui.unmount()
  expect(texts).toContain('Done')
  expect(texts).toContain(ARCHIVED_NOTE)
  expect(fake.edits()).toEqual([])
})
