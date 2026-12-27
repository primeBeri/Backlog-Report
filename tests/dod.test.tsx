// TASK-23 (FR-13, decision-9 D6): the Definition of Done as a second
// checklist, a checkDod input, and the open count on the Done card. 1.57.4
// and 2.0.x accept Done while DoD items are open (B7), so the pane is the reminder.
import { expect, test } from 'claude-code/testing'

import { buildEditArgs, reportProblem } from '../hooks/lib/build-edit-args.ts'
import { V1_PROFILE } from '../hooks/lib/cli-version.ts'
import { buildPaneTree, dodLeftOpen } from '../hooks/lib/pane-tree.ts'
import { compactViewModel, openDod, toViewModel, type TaskView } from '../hooks/lib/view-model.ts'
import { cliProfileOf, jsonOf, liveTaskJson, ok, recorded, v2Cli, v2Profile } from './support/fake-backlog.ts'
import { passCollapseWait, paneTarget, startSession, textsOf, world, testV2 } from './support/session.ts'

const TOOL = 'mcp__backlog-report__report_progress'
const AT = () => new Date(2026, 11, 20, 14, 5)
const vmOf = (text: string, cli = v2Profile()) => toViewModel(JSON.parse(text), cli) as TaskView

/** Both recorded tasks with DoD items: 1.57.4's own `--dod` items, and 2.0's BACK-4 with one inherited from the project default. */
const SETS = [
  { cli: '1.57.4' as const, profile: V1_PROFILE, id: 'TASK-2', file: 'task.TASK-2.dod.json' as const, items: [['Tests pass', true], ['Docs updated', false]] },
  ...(['2.0.0', '2.1.0'] as const).map(cli => ({ cli, profile: cliProfileOf(cli), id: 'BACK-4', file: 'task.BACK-4.json' as const, items: [['Tests pass', false], ['Docs updated', false]] })),
]

for (const set of SETS) {
  test(`[${set.cli}] TASK-23 AC 1 and AC 3: the view model carries the DoD items with their checked state`, () => {
    const vm = toViewModel(JSON.parse(jsonOf(set.cli, set.file as never)), set.profile) as TaskView
    expect(vm.kind).toBe('task')
    expect(vm.dod?.map(item => [item.text, item.checked])).toEqual(set.items)
    expect(vm.dod?.map(item => item.index)).toEqual([1, 2])
    expect(openDod(vm)).toBe(set.items.filter(([, checked]) => !checked).length)
    // Mobile and the widget keep the compact facts: no checklist.
    expect('dod' in compactViewModel(vm)).toBe(false)
  })

  test(`[${set.cli}] TASK-23 AC 1: the pane draws the DoD as a second checklist after the AC bar`, async ($, on) => {
    const list = JSON.parse(jsonOf(set.cli, 'task-list.one-in-progress.json')) as { tasks: Record<string, unknown>[] }
    list.tasks = [{ ...list.tasks[0], id: set.id, title: 'With DoD' }]
    world(on, [['task list --json', ok(JSON.stringify(list))], [`task ${set.id} --json`, ok(jsonOf(set.cli, set.file as never))]], { cli: set.cli })
    await startSession($)
    const ui = await $.ui.mount(paneTarget('terminal'))
    const texts = await textsOf(ui)
    await ui.unmount()

    const at = texts.findIndex(line => line.startsWith('Definition of Done'))
    expect(at).toBeGreaterThan(texts.findIndex(line => line.startsWith('Acceptance criteria') || line.startsWith('Now:')))
    expect(texts.slice(at, at + 3)).toEqual([
      `Definition of Done ${set.items.filter(([, c]) => c).length} / 2`,
      `${set.items[0]![1] ? '[x]' : '[ ]'} Tests pass`,
      '[ ] Docs updated',
    ])
  })
}

testV2('TASK-23 AC 2 and AC 3: no checklist when the task has no DoD items, on either CLI', () => {
  for (const [text, cli] of [
    [jsonOf('1.57.4', 'task.BACK-1.json'), V1_PROFILE],
    [jsonOf(v2Cli(), 'task.BACK-1.json'), v2Profile()],
    [jsonOf(v2Cli(), 'task.BACK-5.no-dod.json'), v2Profile()],
  ] as const) {
    const vm = vmOf(text, cli)
    expect(vm.dod).toBeUndefined()
    expect(JSON.stringify(buildPaneTree({ kind: 'task', vm }, 'full'))).not.toContain('Definition of Done')
  }
  // Malformed items are skipped.
  const odd = JSON.parse(jsonOf(v2Cli(), 'task.BACK-1.json')) as { task: { definitionOfDone: unknown[] } }
  odd.task.definitionOfDone = [null, { checked: true }, { index: 3, text: 'Kept', checked: 'yes' }]
  expect(vmOf(JSON.stringify(odd)).dod).toEqual([{ index: 3, text: 'Kept', checked: false }])
})

test('TASK-23 AC 4: checkDod sends one --check-dod per item in the same edit, after the AC', () => {
  const report = { taskId: 'BACK-4', step: 'Docs written', state: 'working' as const, checkAc: [1], checkDod: [1, 2] }
  const args = buildEditArgs(report, AT, v2Profile())
  expect(args).toEqual(['task', 'edit', 'BACK-4', '--check-ac', '1', '--check-dod', '1', '--check-dod', '2', '--append-notes', '- [2026-12-20 14:05] working · Docs written'])
  expect(buildEditArgs(report, AT, V1_PROFILE)).toEqual(args)
  expect(reportProblem({ ...report, checkDod: [0] })).toContain('checkDod')
  expect(reportProblem({ ...report, checkDod: '1' as never })).toContain('checkDod')
})

testV2('TASK-23 AC 5: the Done card says how many DoD items were left open', () => {
  const vm = vmOf(jsonOf(v2Cli(), 'task.BACK-4.done-open-dod.json'))
  expect(vm.done).toBeTruthy()
  expect(dodLeftOpen(1)).toBe('1 DoD item left open')
  expect(dodLeftOpen(2)).toBe('2 DoD items left open')
  for (const layout of ['full', 'compact'] as const) expect(JSON.stringify(buildPaneTree({ kind: 'task', vm }, layout))).toContain('1 DoD item left open')
  // With every item checked, nothing is said.
  const closed = JSON.parse(jsonOf(v2Cli(), 'task.BACK-4.done-open-dod.json')) as { task: { definitionOfDone: { checked: boolean }[] } }
  closed.task.definitionOfDone.forEach(item => (item.checked = true))
  expect(JSON.stringify(buildPaneTree({ kind: 'task', vm: vmOf(JSON.stringify(closed)) }, 'full'))).not.toContain('left open')
})

test('[1.57.4] TASK-23 AC 4 and AC 6: report_progress checks DoD items through the 1.57.4 fake and says the DoD progress', async ($, on) => {
  const { fake } = world(on, [['task list --json', ok(jsonOf('1.57.4', 'task-list.one-in-progress.json'))], ['task BACK-1 --json', ok(jsonOf('1.57.4', 'task.BACK-1.json'))]], { cli: '1.57.4' })
  fake.liveTask('TASK-2', 'task.TASK-2.dod.json')
  await startSession($)
  const answer = JSON.stringify(await $.tool.call({ tool: TOOL, taskId: 'TASK-2', step: 'Docs written', state: 'working', checkDod: [2] } as never))

  expect(fake.edits().map(argv => argv.slice(1, 6))).toEqual([['task', 'edit', 'TASK-2', '--check-dod', '2']])
  expect(answer).toContain('0 / 1 AC. 2 / 2 DoD.')
})

testV2('TASK-23 AC 4, AC 5 and AC 6: on BACK-4 (a DoD default inherited from config), checkDod lands, and Done with one left open shows the count', async ($, on) => {
  const list = JSON.parse(jsonOf(v2Cli(), 'task-list.needs-feedback.json')) as { tasks: Record<string, unknown>[] }
  const { fake } = world(on, [['task list --json', ok(JSON.stringify(list))]], { cli: v2Cli() })
  fake.liveTask('BACK-4', 'task.BACK-4.json')
  await startSession($)
  const answer = JSON.stringify(await $.tool.call({ tool: TOOL, taskId: 'BACK-4', step: 'Tests pass', state: 'working', checkAc: [1, 2], checkDod: [1] } as never))
  expect(answer).toContain('2 / 2 AC. 1 / 2 DoD.')
  expect(fake.applied().map(argv => argv.slice(1))).toEqual([
    ['task', 'edit', 'BACK-4', '--check-ac', '1', '--check-ac', '2', '--check-dod', '1', '--append-notes', '- [2026-12-18 15:00] working · Tests pass'],
  ])
  // The card is the reminder of an item left open: 2.0.x accepts this Done as it is (B7), 2.1.0 only with the person's --force.
  expect(fake.run(['backlog', 'task', 'edit', 'BACK-4', '-s', 'Done', '--force']).exitCode).toBe(0)
  list.tasks = list.tasks.map(task => (task.id === 'BACK-4' ? { ...task, status: 'Done' } : task))
  fake.route('task list --json', ok(JSON.stringify(list)))
  await $.command.run({ command: 'report', args: '' } as never)
  const ui = await $.ui.mount(paneTarget('mobile'))
  const texts = await textsOf(ui)
  await ui.unmount()
  expect(texts).toContain('Done')
  expect(texts).toContain('1 DoD item left open')
})

test('TASK-54 AC 3: on 2.1.0, after Done is refused with a DoD item open, the pane keeps the task In Progress, with no Done card and no collapse', async ($, on) => {
  const list = JSON.parse(jsonOf('2.1.0', 'task-list.needs-feedback.json')) as { tasks: Record<string, unknown>[] }
  const { fake, seen } = world(on, [], { cli: '2.1.0' })
  // The list always shows BACK-4 as the accepted edits left it.
  const statusNow = () => (JSON.parse(liveTaskJson('task.BACK-4.json', fake.applied(), 'BACK-4', '2.1.0')) as { task: { status: string } }).task.status
  fake.route('task list --json', () => ok(JSON.stringify({ ...list, tasks: list.tasks.map(task => (task.id === 'BACK-4' ? { ...task, status: statusNow() } : task)) })))
  fake.liveTask('BACK-4', 'task.BACK-4.json')
  await startSession($)
  await $.tool.call({ tool: TOOL, taskId: 'BACK-4', step: 'Tests pass', state: 'working', checkAc: [1, 2], checkDod: [1] } as never)
  const collapses = () => fake.edits().filter(argv => argv.includes('--notes')).length
  const drawn = async () => {
    await $.command.run({ command: 'report', args: '' } as never)
    await passCollapseWait(seen)
    const ui = await $.ui.mount(paneTarget('terminal'))
    const texts = await textsOf(ui)
    await ui.unmount()

    return texts
  }

  expect(fake.run(['backlog', 'task', 'edit', 'BACK-4', '-s', 'Done'])).toEqual(recorded('edit.done-with-open-dod', '2.1.0'))
  const refused = await drawn()
  expect(refused).toContain('Definition of Done 1 / 2')
  expect(refused.some(line => line.includes('Tests pass'))).toBe(true)
  expect(refused).not.toContain('Done')
  expect(refused.join('\n')).not.toContain('left open')
  expect(collapses()).toBe(0)

  // The same world does draw the card and collapse the log once the move lands.
  fake.run(['backlog', 'task', 'edit', 'BACK-4', '-s', 'Done', '--force'])
  const done = await drawn()
  expect(done).toContain('Done')
  expect(done).toContain('1 DoD item left open')
  expect(collapses()).toBe(1)
})
