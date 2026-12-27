// TASK-50 (decision-17): one focused task, plus an "Also needs you" line for
// each other task report_progress named this session that is still In
// Progress and needs the user.
import { expect, test as plainTest } from 'claude-code/testing'

import { createBacklogClient } from '../hooks/lib/backlog-client.ts'
import { V1_PROFILE } from '../hooks/lib/cli-version.ts'
import { ELSEWHERE_MAX, elsewhereCandidates, elsewhereLine, readElsewhere, type Elsewhere } from '../hooks/lib/elsewhere.ts'
import { buildPaneTree, type PaneNode } from '../hooks/lib/pane-tree.ts'
import { summariesOf } from '../hooks/lib/task-ref.ts'
import { toViewModel, type TaskView } from '../hooks/lib/view-model.ts'
import { json, jsonOf, liveTaskJson, ok, type Route, v2Cli, type CliVersion, v2Profile } from './support/fake-backlog.ts'
import { endSession, forEachCli, paneTarget, sleep, startSession, textsOf, waitFor, world, testV2 } from './support/session.ts'

const TOOL = 'mcp__backlog-report__report_progress'
const report = (input: Record<string, unknown>) => ({ tool: TOOL, ...input }) as never
const listOf = (cli: CliVersion, name: 'task-list.several-in-progress.json' | 'workspace.root.task-list.json') => summariesOf((JSON.parse(jsonOf(cli, name as never)) as { tasks: never[] }).tasks, cli === '1.57.4' ? V1_PROFILE : v2Profile())
const textsIn = (node: PaneNode): string[] => (node.type === 'Text' ? [node.text] : node.type === 'Box' ? node.children.flatMap(textsIn) : [])

// ---- pure parts -------------------------------------------------------------

plainTest('TASK-50 AC 3: only reported, In Progress tasks other than the focused one are candidates, at most 5', () => {
  const several = listOf('1.57.4', 'task-list.several-in-progress.json')
  expect(elsewhereCandidates(['BACK-1', 'BACK-3'], several, { id: 'BACK-1' }, 'In Progress')).toEqual([{ id: 'BACK-3' }])
  // BACK-2 is To Do; an id never reported is not read; the focused task is not either.
  expect(elsewhereCandidates(['BACK-2', 'BACK-1'], several, { id: 'BACK-1' }, 'In Progress')).toEqual([])
  expect(elsewhereCandidates(['back-3'], several, { id: 'BACK-1' }, 'In Progress')).toEqual([{ id: 'BACK-3' }])
  expect(elsewhereCandidates([], several, { id: 'BACK-1' }, 'In Progress')).toEqual([])

  const many = Array.from({ length: 8 }, (_, i) => ({ id: `BACK-${i + 10}`, status: 'In Progress', updatedAt: null, createdAt: null }))
  expect(elsewhereCandidates(many.map(t => t.id), many, undefined, 'In Progress').length).toBe(ELSEWHERE_MAX)
})

testV2('TASK-50 AC 3: at a 2.x workspace root candidates keep their project and name; the same id in the focused project is left out', () => {
  const root = listOf(v2Cli(), 'workspace.root.task-list.json')
  expect(elsewhereCandidates(['shop/BACK-1', './BACK-1'], root, { id: 'BACK-1', project: '.' }, 'In Progress')).toEqual([{ id: 'BACK-1', project: 'shop', projectName: 'Shop' }])
})

const blockedBack3 = (cli: CliVersion) =>
  liveTaskJson('task.BACK-3.json', [['backlog', 'task', 'edit', 'BACK-3', '--append-notes', '- [2026-12-18 14:40] blocked · Reproducing — CI runner is offline, please restart it']], 'BACK-3', cli)

plainTest('TASK-50 AC 1, AC 3: readElsewhere reads each candidate once and keeps those that need the user, with --project on 2.x only', async () => {
  const calls: string[] = []
  const replies: Record<string, string> = {
    'backlog task BACK-3 --json': blockedBack3('1.57.4'),
    'backlog task BACK-1 --json': json('task.BACK-1.json'),
  }
  const run = async (argv: readonly string[]) => {
    calls.push(argv.join(' '))
    return { exitCode: 0, stdout: replies[argv.join(' ')] ?? '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false }
  }
  const client = createBacklogClient(run)
  const found = await readElsewhere({ client, candidates: [{ id: 'BACK-3' }, { id: 'BACK-1' }], cli: V1_PROFILE, inProgress: 'In Progress' })

  expect(found.map(item => [item.id, item.title, item.state, item.reason])).toEqual([['BACK-3', 'Fix flaky test', 'blocked', 'CI runner is offline, please restart it']])
  expect(calls).toEqual(['backlog task BACK-3 --json', 'backlog task BACK-1 --json'])

  // On 1.x a candidate's project (there should be none) is never sent.
  calls.length = 0
  await readElsewhere({ client, candidates: [{ id: 'BACK-3', project: 'shop' }], cli: V1_PROFILE, inProgress: 'In Progress' })
  expect(calls).toEqual(['backlog task BACK-3 --json'])
  calls.length = 0
  await readElsewhere({ client, candidates: [{ id: 'BACK-3', project: 'shop', projectName: 'Shop' }], cli: v2Profile(), inProgress: 'In Progress' })
  expect(calls).toEqual(['backlog --project shop task BACK-3 --json'])
})

plainTest('TASK-50 AC 1: the line names the project, id, title, kind of need and reason', () => {
  const item: Elsewhere = { key: 'k', id: 'BACK-3', title: 'Fix flaky test', state: 'blocked', reason: 'CI runner is offline' }
  expect(elsewhereLine(item)).toBe('Also needs you · BACK-3 Fix flaky test: blocked — CI runner is offline')
  expect(elsewhereLine({ ...item, state: 'awaiting-approval', project: { id: 'shop', name: 'Shop' } })).toBe('Also needs you · Shop · BACK-3 Fix flaky test: awaiting approval — CI runner is offline')
  expect(elsewhereLine({ ...item, state: 'question' })).toBe('Also needs you · BACK-3 Fix flaky test: a question — CI runner is offline')
})

plainTest('TASK-50 AC 1: the pane tree draws the lines under the banner in both layouts, and on a Done card; none without any', () => {
  const vm = toViewModel(JSON.parse(json('task.BACK-1.json'))) as TaskView
  const elsewhere: Elsewhere[] = [{ key: 'k', id: 'BACK-3', title: 'Fix flaky test', state: 'blocked', reason: 'CI runner is offline' }]
  const line = 'Also needs you · BACK-3 Fix flaky test: blocked — CI runner is offline'
  for (const layout of ['full', 'compact'] as const) {
    const texts = textsIn(buildPaneTree({ kind: 'task', vm }, layout, { elsewhere }))
    expect(texts.filter(t => t === line).length).toBe(1)
    expect(texts.indexOf(line)).toBeLessThan(texts.indexOf('BACK-1'))
    expect(textsIn(buildPaneTree({ kind: 'task', vm }, layout)).some(t => t.startsWith('Also needs you'))).toBe(false)
  }
  const done = toViewModel(JSON.parse(json('task.BACK-1.done.json'))) as TaskView
  expect(textsIn(buildPaneTree({ kind: 'task', vm: done }, 'full', { elsewhere }))).toContain(line)
})

// ---- the mod, on both CLI fakes ----------------------------------------------

forEachCli((CLI, test) => {
  const several: Route[] = [['task list --json', ok(jsonOf(CLI, 'task-list.several-in-progress.json'))]]
  const otherReads = (fake: ReturnType<typeof world>['fake'], id: string) => fake.calls.filter(argv => argv.join(' ') === `backlog task ${id} --json`).length
  const needsToasts = (seen: ReturnType<typeof world>['seen']) => seen.toasts.filter(t => t.includes('needs you'))

  test('TASK-50 AC 1, AC 2: a subagent blocked on BACK-3 stays visible as a line while the pane follows BACK-1, with no second toast for the same reason', async ($, on) => {
    const { fake, seen } = world(on, several)
    fake.liveTask('BACK-1', 'task.BACK-1.json')
    fake.liveTask('BACK-3', 'task.BACK-3.json')
    await startSession($)
    await $.tool.call(report({ taskId: 'BACK-3', step: 'Reproducing', note: 'CI runner is offline, please restart it', state: 'blocked' }))
    await $.tool.call(report({ taskId: 'BACK-1', step: 'Writing the form', state: 'working' }))

    const ui = await $.ui.mount(paneTarget('terminal'))
    const texts = await textsOf(ui)
    expect(texts).toContain('Also needs you · BACK-3 Fix flaky test: blocked — CI runner is offline, please restart it')
    expect(texts).toContain('BACK-1')
    // One toast for that reason: the banner's, when BACK-3 was focused.
    expect(needsToasts(seen)).toEqual(['BACK-3 needs you: blocked — CI runner is offline, please restart it'])
    await ui.unmount()

    const mobile = await $.ui.mount(paneTarget('mobile'))
    expect(await textsOf(mobile)).toContain('Also needs you · BACK-3 Fix flaky test: blocked — CI runner is offline, please restart it')
    await mobile.unmount()
  })

  test('TASK-50 AC 2: a new reason on the other task toasts once, and a working entry there removes its line', async ($, on) => {
    const { fake, seen } = world(on, several)
    fake.liveTask('BACK-1', 'task.BACK-1.json')
    fake.liveTask('BACK-3', 'task.BACK-3.json')
    await startSession($)
    await $.tool.call(report({ taskId: 'BACK-3', step: 'Reproducing', state: 'working' }))
    await $.tool.call(report({ taskId: 'BACK-1', step: 'Writing the form', state: 'working' }))
    expect(needsToasts(seen)).toEqual([])

    // The subagent records a blocker on BACK-3 with the CLI; the next refresh sees it.
    fake.run(['backlog', 'task', 'edit', 'BACK-3', '--append-notes', '- [2026-12-18 14:50] awaiting-approval · Fix plan — approve the retry wrapper'])
    await $.command.run({ command: 'report', args: '' } as never)
    await $.command.run({ command: 'report', args: '' } as never)
    expect(needsToasts(seen)).toEqual(['BACK-3 needs you: awaiting approval — approve the retry wrapper'])
    let ui = await $.ui.mount(paneTarget('terminal'))
    expect(await textsOf(ui)).toContain('Also needs you · BACK-3 Fix flaky test: awaiting approval — approve the retry wrapper')
    await ui.unmount()

    fake.run(['backlog', 'task', 'edit', 'BACK-3', '--append-notes', '- [2026-12-18 14:55] working · Retry wrapper approved'])
    await $.command.run({ command: 'report', args: '' } as never)
    ui = await $.ui.mount(paneTarget('terminal'))
    expect((await textsOf(ui)).some(t => t.startsWith('Also needs you'))).toBe(false)
    await ui.unmount()
    expect(needsToasts(seen).length).toBe(1)
  })

  test('TASK-50 AC 3: a session that reports on one task reads no other task, even with another In Progress', async ($, on) => {
    const { fake } = world(on, several)
    fake.liveTask('BACK-1', 'task.BACK-1.json')
    fake.liveTask('BACK-3', 'task.BACK-3.json')
    await startSession($)
    // Before any report FR-1 may focus BACK-3 (the newer of the two); from the report on, BACK-1 is focused.
    const before = otherReads(fake, 'BACK-3')
    await $.tool.call(report({ taskId: 'BACK-1', step: 'Writing the form', state: 'working' }))
    await $.command.run({ command: 'report', args: '' } as never)

    expect(otherReads(fake, 'BACK-3')).toBe(before)
  })

  test('TASK-50 AC 3: the minute tick reads no other task', async ($, on) => {
    const { fake, seen } = world(on, several)
    fake.liveTask('BACK-1', 'task.BACK-1.json')
    fake.liveTask('BACK-3', 'task.BACK-3.json')
    await startSession($)
    await $.tool.call(report({ taskId: 'BACK-3', step: 'Reproducing', state: 'working' }))
    await $.tool.call(report({ taskId: 'BACK-1', step: 'Writing the form', state: 'working' }))
    await endSession($)
    const before = fake.calls.length
    await seen.clock.advance(3 * 60_000)
    await sleep(30)

    expect(fake.calls.length).toBe(before)
  })
})

// ---- a 2.0 workspace root ------------------------------------------------------

const rootWorld: Route[] = [
  ['task list --json', () => ok(jsonOf(v2Cli(), 'workspace.root.task-list.json'))],
  ['--project . task BACK-1 --json', () => ok(jsonOf(v2Cli(), 'workspace.dot.task.BACK-1.json'))],
]

testV2('TASK-50 AC 4: at a 2.0 workspace root the other project\'s task is read with --project before task and named with its project', async ($, on) => {
  const { fake } = world(on, rootWorld, { cli: v2Cli() })
  fake.workspaceRoot()
  fake.liveTask('BACK-1', 'workspace.shop.task.BACK-1.json', 'shop')
  fake.liveTask('BACK-1', 'workspace.dot.task.BACK-1.json', '.')
  await startSession($)
  await $.tool.call(report({ taskId: 'BACK-1', project: 'shop', step: 'Pricing', note: 'which currency?', state: 'blocked' }))
  await $.tool.call(report({ taskId: 'BACK-1', project: '.', step: 'Root work', state: 'working' }))

  const ui = await $.ui.mount(paneTarget('terminal'))
  await waitFor(async () => (await textsOf(ui)).some(t => t.startsWith('Also needs you')))
  expect(await textsOf(ui)).toContain('Also needs you · Shop · BACK-1 Shop task: blocked — which currency?')
  expect(fake.calls.some(argv => argv.join(' ') === 'backlog --project shop task BACK-1 --json')).toBe(true)
  expect(fake.calls.some(argv => argv[1] === 'task' && argv.includes('--project'))).toBe(false)
  await ui.unmount()
})
