// TASK-24 (FR-14, decision-11): backlog.md 2.0 workspaces. A task is named by
// (project, id); `--project <id>` goes before `task` on 2.x only and is never
// sent to 1.57.4.
import { expect, test } from 'claude-code/testing'

import { buildEditArgs } from '../hooks/lib/build-edit-args.ts'
import { V1_PROFILE } from '../hooks/lib/cli-version.ts'
import { planCollapse, statusMoves } from '../hooks/lib/collapse.ts'
import { selectActiveTask } from '../hooks/lib/select-active-task.ts'
import { statusLine } from '../hooks/lib/status-line.ts'
import { isRef, parseRef, projectArgs, projectsWith, refKey, summariesOf } from '../hooks/lib/task-ref.ts'
import { toViewModel, type TaskView } from '../hooks/lib/view-model.ts'
import { fixture, jsonOf, ok, recorded, type FakeBacklog, type Route, v2Cli, v2Profile } from './support/fake-backlog.ts'
import { endSession, paneTarget, passCollapseWait, settleStartup, sleep, startSession, textsOf, viewOf, waitFor, world, testV2 } from './support/session.ts'

const TOOL = 'mcp__backlog-report__report_progress'
const AT = () => new Date(2026, 11, 20, 14, 5)

const listOf = (name: 'workspace.root.task-list.json' | 'accidental.task-list.json') =>
  (JSON.parse(jsonOf(v2Cli(), name)) as { tasks: { id: string; status: string; project?: unknown; projectName?: unknown }[] }).tasks

/** Every backlog argv after `backlog`, `--version` left out. */
const sent = (fake: FakeBacklog) => fake.calls.filter(argv => argv[0] === 'backlog' && argv[1] !== '--version').map(argv => argv.slice(1))
const withProject = (fake: FakeBacklog) => sent(fake).filter(args => args.includes('--project'))

/** A two-project workspace root (`.` = Root, `shop` = Shop), BACK-1 In Progress in both. */
const rootWorld: Route[] = [
  ['task list --json', () => ok(jsonOf(v2Cli(), 'workspace.root.task-list.json'))],
  ['--project . task BACK-1 --json', () => ok(jsonOf(v2Cli(), 'workspace.dot.task.BACK-1.json'))],
  ['--project shop task BACK-1 --json', () => ok(jsonOf(v2Cli(), 'workspace.shop.task.BACK-1.json'))],
]

/** B3: a 1.x project the 2.0 upgrade turned into a workspace root (`projects: ["src"]`). */
const accidentalWorld: Route[] = [
  ['task list --json', () => ok(jsonOf(v2Cli(), 'accidental.task-list.json'))],
  ['--project . task BACK-1 --json', () => ok(jsonOf(v2Cli(), 'accidental.dot.task.BACK-1.json'))],
]

// ---- pure parts -------------------------------------------------------------

test('TASK-24 AC 1: a task is keyed by (project, id): refKey and parseRef round-trip, and a bare id matches any project', () => {
  expect(refKey({ id: 'BACK-1' })).toBe('BACK-1')
  expect(refKey({ id: 'BACK-1', project: 'shop' })).toBe('shop/BACK-1')
  expect(refKey({ id: 'BACK-1', project: '.' })).toBe('./BACK-1')
  expect(parseRef('shop/BACK-1')).toEqual({ project: 'shop', id: 'BACK-1' })
  expect(parseRef('./BACK-1')).toEqual({ project: '.', id: 'BACK-1' })
  expect(parseRef(' BACK-1 ')).toEqual({ id: 'BACK-1' })
  expect(isRef({ id: 'BACK-1', project: 'shop' }, { id: 'back-1' })).toBe(true)
  expect(isRef({ id: 'BACK-1', project: 'shop' }, { id: 'BACK-1', project: '.' })).toBe(false)
  expect(isRef({ id: 'BACK-1' }, { id: 'BACK-1', project: 'shop' })).toBe(false)
})

testV2('TASK-24 AC 2: only 2.x list entries keep a project; 1.57.4\'s project is a task field and is dropped', () => {
  const v1 = summariesOf(JSON.parse(jsonOf('1.57.4', 'task-list.one-in-progress.json')).tasks, V1_PROFILE)
  expect(v1.every(task => !('project' in task))).toBe(true)
  // Even a 1.57.4 entry with a project value set keeps none.
  expect(summariesOf([{ id: 'BACK-1', status: 'To Do', project: 'shop' }], V1_PROFILE)[0]).toEqual({ id: 'BACK-1', status: 'To Do', updatedAt: null, createdAt: null })

  const single = summariesOf(JSON.parse(jsonOf(v2Cli(), 'task-list.one-in-progress.json')).tasks, v2Profile())
  expect(single.every(task => !('project' in task))).toBe(true)

  const root = summariesOf(listOf('workspace.root.task-list.json') as never, v2Profile())
  expect(root.map(task => [task.project, task.id, task.projectName])).toEqual([
    ['.', 'BACK-1', 'Root'],
    ['.', 'BACK-2', 'Root'],
    ['shop', 'BACK-1', 'Shop'],
  ])
  expect(projectsWith(root, 'back-1')).toEqual(['.', 'shop'])
  expect(projectsWith(root, 'BACK-2')).toEqual(['.'])
  expect(projectArgs(v2Profile(), 'shop')).toEqual(['--project', 'shop'])
  expect(projectArgs(V1_PROFILE, 'shop')).toEqual([])
  expect(projectArgs(v2Profile(), undefined)).toEqual([])
})

testV2('TASK-24 AC 1: the pin and the last active task select by (project, id)', () => {
  const root = summariesOf(listOf('workspace.root.task-list.json') as never, v2Profile())
  expect(selectActiveTask(root, 'shop/BACK-1')).toEqual({ kind: 'task', taskId: 'BACK-1', project: 'shop', projectName: 'Shop' })
  expect(selectActiveTask(root, './BACK-1')).toEqual({ kind: 'task', taskId: 'BACK-1', project: '.', projectName: 'Root' })
  // A pinned To Do task in one project is not mistaken for the same id elsewhere.
  const none = root.map(task => ({ ...task, status: 'To Do' }))
  expect(selectActiveTask(none, 'shop/BACK-1')).toMatchObject({ taskId: 'BACK-1', project: 'shop' })
  expect(selectActiveTask(none, null, 'In Progress', 'shop/BACK-1')).toMatchObject({ taskId: 'BACK-1', project: 'shop', onlyIfDone: true })
  // A pin in a project the list does not show is read as it is (TASK-33 AC 4), never as another project's BACK-1.
  expect(selectActiveTask(none, 'nope/BACK-1')).toEqual({ kind: 'task', taskId: 'BACK-1', project: 'nope', unlisted: true })
})

testV2('TASK-24 AC 1: the collapse map is keyed by (project, id), so a move in one project leaves the same id elsewhere alone', () => {
  const root = summariesOf(listOf('workspace.root.task-list.json') as never, v2Profile())
  const first = statusMoves({}, root, 'In Progress')
  expect(first.next).toEqual({ './BACK-1': 'In Progress', 'shop/BACK-1': 'In Progress' })
  const moved = statusMoves(first.next, root.map(task => (task.project === 'shop' ? { ...task, status: 'Done' } : task)), 'In Progress')
  expect(moved.moved).toEqual(['shop/BACK-1'])
})

test('TASK-24 AC 2 and AC 6: edit arguments put --project before task on 2.x only', () => {
  const report = { taskId: 'BACK-1', step: 'Starting', state: 'working' as const, checkAc: [1], project: 'shop' }
  const line = '- [2026-12-20 14:05] working · Starting'
  // 1.57.4: never --project (it would rewrite the task's project field).
  expect(buildEditArgs(report, AT, V1_PROFILE)).toEqual(['task', 'edit', 'BACK-1', '--check-ac', '1', '--append-notes', line])
  expect(buildEditArgs(report, AT)).toEqual(['task', 'edit', 'BACK-1', '--check-ac', '1', '--append-notes', line])
  // 2.0, a single project: no project, no --project.
  const { project: _p, ...single } = report
  expect(buildEditArgs(single, AT, v2Profile())).toEqual(['task', 'edit', 'BACK-1', '--check-ac', '1', '--append-notes', line])
  // 2.0, a workspace root and the accidental root (`.`).
  expect(buildEditArgs(report, AT, v2Profile())).toEqual(['--project', 'shop', 'task', 'edit', 'BACK-1', '--check-ac', '1', '--append-notes', line])
  expect(buildEditArgs({ ...report, project: '.' }, AT, v2Profile()).slice(0, 5)).toEqual(['--project', '.', 'task', 'edit', 'BACK-1'])
})

testV2('TASK-24 AC 1 and AC 2: the collapse edit carries the project on 2.x only', () => {
  const done = JSON.parse(jsonOf(v2Cli(), 'workspace.shop.task.BACK-1.json')) as { task: Record<string, unknown> & { dependencyGraph: { nodes: Record<string, unknown>[] } } }
  done.task.status = 'Done'
  done.task.implementationNotes = '- [2026-12-20 14:05] working · Starting'
  done.task.dependencyGraph.nodes[0]!.completed = true
  expect(planCollapse(done, v2Profile(), 'shop')?.args.slice(0, 5)).toEqual(['--project', 'shop', 'task', 'edit', 'BACK-1'])
  expect(planCollapse(done, v2Profile())?.args.slice(0, 3)).toEqual(['task', 'edit', 'BACK-1'])
  const v1 = JSON.parse(jsonOf('1.57.4', 'task.BACK-1.done.json'))
  expect(planCollapse(v1, V1_PROFILE, 'shop')?.args.slice(0, 3)).toEqual(['task', 'edit', 'BACK-1'])
})

testV2('TASK-24 AC 5: the status line starts with the project name at a workspace root', () => {
  const vm = toViewModel(JSON.parse(jsonOf(v2Cli(), 'workspace.shop.task.BACK-1.json')), v2Profile()) as TaskView
  expect(statusLine({ kind: 'task', vm })).toBe('BACK-1 · 0/1 AC')
  expect(statusLine({ kind: 'task', vm: { ...vm, header: { ...vm.header, project: { id: 'shop', name: 'Shop' } } } })).toBe('Shop · BACK-1 · 0/1 AC')
})

// ---- through the mod: the argument tests of AC 6 ------------------------------

test('TASK-24 AC 6: on 1.57.4 nothing sends --project, even when report_progress is given one', async ($, on) => {
  const { fake } = world(on, undefined, { cli: '1.57.4' })
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)
  const answer = await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Starting', state: 'working', project: 'shop' } as never)
  expect(JSON.stringify(answer)).toContain('Reported on BACK-1.')
  await $.command.run({ command: 'report', args: 'shop/BACK-1' } as never)

  expect(withProject(fake)).toEqual([])
  expect(fake.edits().map(argv => argv.slice(1, 4))).toEqual([['task', 'edit', 'BACK-1']])
})

testV2('TASK-24 AC 6: on a 2.0 single project nothing sends --project', async ($, on) => {
  const { fake } = world(on, undefined, { cli: v2Cli() })
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)
  const answer = await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Starting', state: 'working', checkAc: [3] } as never)
  expect(JSON.stringify(answer)).toContain('Reported on BACK-1.')

  expect(withProject(fake)).toEqual([])
  expect(fake.edits().map(argv => argv.slice(1, 4))).toEqual([['task', 'edit', 'BACK-1']])
})

testV2('TASK-24 AC 2, AC 5 and AC 6: at a 2.0 workspace root the pane reads with --project before task and shows the project name', async ($, on) => {
  const { fake, seen } = world(on, rootWorld, { cli: v2Cli() })
  fake.workspaceRoot()
  await startSession($)

  // Both BACK-1 are In Progress; shop's was created last, so it is the newest.
  const view = await viewOf($)
  expect(view?.kind).toBe('task')
  expect(sent(fake)).toContainEqual(['--project', 'shop', 'task', 'BACK-1', '--json'])
  // No bare task read at the root.
  expect(sent(fake).filter(args => args[0] === 'task' && args[1] !== 'list')).toEqual([])

  const ui = await $.ui.mount(paneTarget('terminal'))
  const texts = await textsOf(ui)
  expect(texts.slice(0, 3)).toEqual(['Shop', 'BACK-1', 'Shop task'])
  await ui.unmount()
  expect(seen.statuses.at(-1)).toBe('Shop · BACK-1 · 0/1 AC')
})

testV2('TASK-24 AC 4: /report ./BACK-1 and /report shop/BACK-1 select BACK-1 in the named project', async ($, on) => {
  const { fake, seen } = world(on, rootWorld, { cli: v2Cli() })
  fake.workspaceRoot()
  await startSession($)
  const reads = () => sent(fake).filter(args => args.includes('--json') && !args.includes('list'))
  const root = await $.command.run({ command: 'report', args: './BACK-1' } as never)

  expect(JSON.stringify(root)).toContain('Task Report: Root · BACK-1 Root task')
  expect(reads().at(-1)).toEqual(['--project', '.', 'task', 'BACK-1', '--json'])
  expect(seen.statuses.at(-1)).toBe('Root · BACK-1 · 0/1 AC')
  const ui = await $.ui.mount(paneTarget('terminal'))
  expect((await textsOf(ui)).slice(0, 3)).toEqual(['Root', 'BACK-1', 'Root task'])
  await ui.unmount()

  // Root's BACK-1 is pinned and In Progress; shop's, though In Progress too, is not the pin.
  const shop = await $.command.run({ command: 'report', args: 'shop/BACK-1' } as never)
  expect(JSON.stringify(shop)).toContain('Task Report: Shop · BACK-1 Shop task')
  expect(reads().at(-1)).toEqual(['--project', 'shop', 'task', 'BACK-1', '--json'])

  // A project the workspace does not have: the CLI's refusal, and the pane stays on shop's BACK-1.
  fake.route('--project nope task BACK-1 --json', recorded('workspace.unknown-project', v2Cli()))
  const missing = await $.command.run({ command: 'report', args: 'nope/BACK-1' } as never)
  expect(JSON.stringify(missing)).toContain('backlog could not read nope/BACK-1: Unknown project')
  expect(JSON.stringify(missing)).toContain('Task Report: Shop · BACK-1 Shop task')
})

testV2('TASK-24 AC 3 and AC 6: report_progress with a project edits that project at a 2.0 workspace root', async ($, on) => {
  const { fake } = world(on, rootWorld, { cli: v2Cli() })
  fake.workspaceRoot()
  fake.liveTask('BACK-1', 'workspace.shop.task.BACK-1.json', 'shop')
  await startSession($)
  const answer = await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Starting', state: 'working', checkAc: [1], project: 'shop' } as never)

  expect(JSON.stringify(answer)).toContain('Reported on BACK-1 (project shop). 1 / 1 AC.')
  expect(fake.edits().map(argv => argv.slice(1, 6))).toEqual([['--project', 'shop', 'task', 'edit', 'BACK-1']])
  // The pin is the (project, id) pair: the pane follows shop's BACK-1, not the root's.
  const view = await viewOf($)
  expect(view?.kind === 'task' && view.vm.header).toMatchObject({ id: 'BACK-1', title: 'Shop task', project: { id: 'shop', name: 'Shop' } })
})

testV2('TASK-24 AC 3: at a 2.0 workspace root, an id in two projects with no project input is a deny that tells Claude to pass one', async ($, on) => {
  const { fake } = world(on, rootWorld, { cli: v2Cli() })
  fake.workspaceRoot()
  await startSession($)
  const answer = JSON.stringify(await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Starting', state: 'working' } as never))

  expect(answer).toContain('BACK-1 is in more than one project (., shop)')
  expect(answer).toContain('Call report_progress again with project set to the project the task is in')
  expect(answer).toContain(recorded('workspace.root.edit', v2Cli()).stderr.trim().split('.')[0]!)
  // The one edit was refused by the CLI, which applied nothing.
  expect(fake.edits().length).toBe(1)
  expect(fake.applied()).toEqual([])
})

testV2('TASK-24 AC 3: at a 2.0 workspace root, an id in one project only is edited in that project without a project input', async ($, on) => {
  // The root's list without shop's BACK-1: BACK-1 is in the root project only.
  const list = JSON.parse(jsonOf(v2Cli(), 'workspace.root.task-list.json')) as { tasks: { project: string }[] }
  list.tasks = list.tasks.filter(task => task.project !== 'shop')
  const { fake } = world(on, [['task list --json', ok(JSON.stringify(list))]], { cli: v2Cli() })
  fake.workspaceRoot()
  fake.liveTask('BACK-1', 'workspace.dot.task.BACK-1.json', '.')
  await startSession($)
  const answer = JSON.stringify(await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Starting', state: 'working' } as never))

  expect(answer).toContain('Reported on BACK-1 (project .).')
  // The bare edit was refused (nothing applied); the second went to the root project.
  expect(fake.edits().map(argv => argv.slice(1, 4))).toEqual([['task', 'edit', 'BACK-1'], ['--project', '.', 'task']])
  expect(fake.applied().map(argv => argv.slice(1, 6))).toEqual([['--project', '.', 'task', 'edit', 'BACK-1']])
})

testV2('TASK-24 AC 2 and AC 6: the 2.0 accidental workspace root (B3) reads and edits with --project ., and its warning is not toasted', async ($, on) => {
  const { fake, seen } = world(on, accidentalWorld, { cli: v2Cli() })
  fake.workspaceRoot('accidental')
  fake.liveTask('BACK-1', 'accidental.dot.task.BACK-1.json', '.')
  await startSession($)

  expect((await viewOf($))?.kind).toBe('task')
  expect(sent(fake)).toContainEqual(['--project', '.', 'task', 'BACK-1', '--json'])
  const answer = JSON.stringify(await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Starting', state: 'working', checkAc: [1] } as never))

  expect(answer).toContain('Reported on BACK-1 (project .). 1 / 1 AC.')
  expect(fake.applied().map(argv => argv.slice(1, 6))).toEqual([['--project', '.', 'task', 'edit', 'BACK-1']])
  expect(seen.toasts.filter(toast => /Cannot read project/.test(toast))).toEqual([])
  expect(fixture('accidental.watch.stderr', v2Cli())).toContain('Cannot read project src')
})

testV2('TASK-24 AC 1: the collapse on Done reads and edits the task in its own project at a 2.0 workspace root', async ($, on) => {
  const { fake, seen } = world(on, rootWorld, { cli: v2Cli() })
  fake.workspaceRoot()
  fake.liveTask('BACK-1', 'workspace.shop.task.BACK-1.json', 'shop')
  await $.session.start({ cwd: '/project', surface: 'terminal', isInteractive: true } as never)
  await settleStartup($)
  await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Wiring the cart', state: 'working', checkAc: [1], project: 'shop' } as never)
  // Shop's BACK-1 moves to Done (as Claude would with the CLI); the watch shows the move.
  fake.run(['backlog', '--project', 'shop', 'task', 'edit', 'BACK-1', '-s', 'Done'])
  const list = JSON.parse(jsonOf(v2Cli(), 'workspace.root.task-list.json')) as { tasks: { project: string; status: string }[] }
  list.tasks.forEach(task => {
    if (task.project === 'shop') task.status = 'Done'
  })
  fake.watch.push(JSON.stringify(list, null, 2))
  await sleep(100)
  await passCollapseWait(seen)
  await waitFor(() => seen.toasts.some(toast => /collapsed/.test(toast)))
  await endSession($)

  const collapse = fake.applied().find(argv => argv.includes('--append-final-summary'))
  expect(collapse?.slice(1, 6)).toEqual(['--project', 'shop', 'task', 'edit', 'BACK-1'])
  // Nothing was read or written for the root's BACK-1 by the collapse.
  expect(fake.applied().filter(argv => argv.includes('.'))).toEqual([])
})

testV2('TASK-24 AC 5: at a root, /report on a To Do task in another project names the shown task with its project', async ($, on) => {
  const list = JSON.parse(jsonOf(v2Cli(), 'workspace.root.task-list.json')) as { tasks: { project: string; status: string }[] }
  list.tasks.forEach(task => {
    if (task.project === 'shop') task.status = 'To Do'
  })
  const shopTask = jsonOf(v2Cli(), 'workspace.shop.task.BACK-1.json').replaceAll('"In Progress"', '"To Do"')
  const { fake } = world(on, [['task list --json', ok(JSON.stringify(list))], rootWorld[1]!, ['--project shop task BACK-1 --json', ok(shopTask)]], { cli: v2Cli() })
  fake.workspaceRoot()
  await startSession($)
  const text = ((await $.command.run({ command: 'report', args: 'shop/BACK-1' } as never)) as { text: string }).text
  expect(text).toContain('shop/BACK-1 (To Do) is pinned, but Root · BACK-1 is In Progress and comes first')
})
