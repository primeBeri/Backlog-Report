import { expect } from 'claude-code/testing'

import { logDigest, planCollapse as planCollapseFor, splitNotes, statusMoves } from '../hooks/lib/collapse.ts'
import { allLogEntries } from '../hooks/lib/parse-log.ts'
import { json, liveTaskJson, ok, recorded, SHIM_CLI, withSchema } from './support/fake-backlog.ts'
import { endSession, passCollapseWait, paneTarget, startSession, textsOf, world, PROJECT_DIR } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE
const planCollapse = (json: unknown) => planCollapseFor(json, PROFILE)

const RECORDED_NOTES = (JSON.parse(json('task.BACK-1.json')) as { task: { implementationNotes: string } }).task.implementationNotes
const SUMMARY = 'Login form added: validation, masking, error messages and a stored session.'

/** Every line of the recorded notes that is not in the log format, in order. */
const KEPT = [
  'Hand-written: the old form used jQuery, remove it later.',
  '',
  '- [2026-12-18 25:61] working · Bad time line',
  '',
  '- [2026-12-18 11:05] thinking · Unknown state line',
].join('\n')

const DIGEST = [
  'Report log, collapsed by backlog-report: 5 reports from 2026-12-18 09:12 to 2026-12-18 14:07.',
  '- Reading the auth module',
  '- Form renders — added LoginForm component',
  '- Email is validated — regex plus server check',
  '- Running tests',
  '- Needed you (blocked, 2026-12-18 14:05): CI needs a TEST_DB_URL secret, please add it',
].join('\n')

const COLLAPSE_EDIT = ['backlog', 'task', 'edit', 'BACK-1', '--notes', KEPT, '--append-final-summary', DIGEST]

type Fake = ReturnType<typeof world>['fake']

/** BACK-1 moves to Done with the CLI (as Claude does): the list and the task now read Done, with every edit applied. */
const finishBack1 = (fake: Fake) => {
  fake.route('task list --json', ok(json('task-list.back-1-done.json')))
  fake.liveTask('BACK-1', 'task.BACK-1.done.json')
}

const modEdits = (fake: Fake) => fake.edits().filter(argv => argv.includes('--notes') || argv.includes('--append-final-summary'))
const liveTask = (fake: Fake) => JSON.parse(liveTaskJson('task.BACK-1.done.json', fake.edits(), 'BACK-1')).task as { implementationNotes: string | null; finalSummary: string | null }

test('TASK-21 AC 2: splitting the notes keeps every line not in the log format, blank runs squeezed', () => {
  const { kept, entries } = splitNotes(RECORDED_NOTES)

  expect(kept).toBe(KEPT)
  expect(entries.map(e => e.timestamp)).toEqual(['2026-12-18 09:12', '2026-12-18 10:40', '2026-12-18 13:20', '2026-12-18 14:05', '2026-12-18 14:07'])
  expect(splitNotes('- [2026-12-18 09:00] working · Only a log line').kept).toBe('')
  expect(splitNotes('Notes by hand\r\n\r\n\r\n- [2026-12-18 09:00] working · x\r\nMore by hand').kept).toBe('Notes by hand\n\nMore by hand')
  expect(splitNotes(null)).toEqual({ kept: '', entries: [] })
})

test('TASK-21 AC 1: the digest has the count and span, each distinct step with its latest note, and each time the user was needed', () => {
  expect(logDigest(allLogEntries(RECORDED_NOTES).reverse())).toBe(DIGEST)
  expect(logDigest(allLogEntries('- [2026-12-18 09:00] awaiting-approval · Plan — approve it').reverse())).toBe(
    'Report log, collapsed by backlog-report: 1 report at 2026-12-18 09:00.\n- Plan\n- Needed you (awaiting approval, 2026-12-18 09:00): approve it',
  )
  expect(logDigest(allLogEntries('- [2026-12-18 09:00] working · A\n- [2026-12-18 09:00] working · B').reverse()).split('\n')[0]).toBe(
    'Report log, collapsed by backlog-report: 2 reports at 2026-12-18 09:00.',
  )
})

test('TASK-21 AC 1, AC 3: the plan is one `task edit` replacing the notes and appending the digest to the final summary', () => {
  expect(planCollapse(JSON.parse(liveTaskJson('task.BACK-1.done.json', [], 'BACK-1')))).toEqual({ args: COLLAPSE_EDIT.slice(1), entries: 5 })
})

test('TASK-21 AC 4: no plan unless the CLI shows the task completed, and none with no log line left or unexpected JSON', () => {
  expect(planCollapse(JSON.parse(json('task.BACK-1.json')))).toBeUndefined()
  expect(planCollapse(JSON.parse(json('task.BACK-3.done-no-summary.json')))).toBeUndefined()
  const collapsed = liveTaskJson('task.BACK-1.done.json', [COLLAPSE_EDIT], 'BACK-1')
  expect(planCollapse(JSON.parse(collapsed))).toBeUndefined()
  expect(planCollapse(JSON.parse(withSchema('task.BACK-1.json', 99)))).toBeUndefined()
  expect(planCollapse('nonsense')).toBeUndefined()
})

test('TASK-21 AC 4: only a watched task moving off In Progress is a candidate, once per move', () => {
  const list = (pairs: [string, string][]) => pairs.map(([id, status]) => ({ id, status, updatedAt: null, createdAt: null }))

  const start = statusMoves({}, list([['BACK-1', 'In Progress'], ['BACK-2', 'Done']]), 'In Progress')
  expect(start).toEqual({ next: { 'BACK-1': 'In Progress' }, moved: [] })
  const done = statusMoves(start.next, list([['BACK-1', 'Done'], ['BACK-2', 'Done']]), 'In Progress')
  expect(done).toEqual({ next: { 'BACK-1': 'Done' }, moved: ['BACK-1'] })
  expect(statusMoves(done.next, list([['BACK-1', 'Done']]), 'In Progress').moved).toEqual([])
  // Paused, then finished: each change off In Progress is checked (the CLI decides if it is final).
  const paused = statusMoves(start.next, list([['BACK-1', 'To Do']]), 'In Progress')
  expect(paused.moved).toEqual(['BACK-1'])
  expect(statusMoves(paused.next, list([['BACK-1', 'Done']]), 'In Progress').moved).toEqual(['BACK-1'])
  // Archived tasks leave the list and are no longer watched.
  expect(statusMoves(start.next, list([]), 'In Progress')).toEqual({ next: {}, moved: [] })
})

test('TASK-21 AC 1: the log collapses even when the pane moves on to another task already In Progress (v0.2 live check)', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)
  await $.tool.call({ tool: 'mcp__backlog-report__report_progress', taskId: 'BACK-1', step: 'Wrapping up', state: 'working' } as never)
  const others = JSON.parse(json('task-list.back-1-done.json')) as { tasks: { id: string; status: string }[] }
  for (const task of others.tasks) if (task.id === 'BACK-3') task.status = 'In Progress'
  fake.route('task list --json', ok(JSON.stringify(others)))
  fake.route('task BACK-3 --json', ok(json('task.BACK-3.json')))
  fake.liveTask('BACK-1', 'task.BACK-1.done.json')

  const reply = (await $.command.run({ command: 'report', args: '' } as never)) as { text: string }
  await passCollapseWait(seen)
  await endSession($)

  expect(reply.text).toContain('BACK-3')
  expect(modEdits(fake).length).toBe(1)
  expect(modEdits(fake)[0]?.slice(0, 5)).toEqual(['backlog', 'task', 'edit', 'BACK-1', '--notes'])
  expect(liveTask(fake).implementationNotes).toBe(KEPT)
})

test('TASK-21 AC 1, AC 2: when the active task is moved to Done with the CLI, its log collapses into the final summary and hand-written notes stay', async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($)
  finishBack1(fake)

  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await endSession($)

  expect(modEdits(fake)).toEqual([COLLAPSE_EDIT])
  const task = liveTask(fake)
  expect(task.implementationNotes).toBe(KEPT)
  expect(task.finalSummary).toBe(`${SUMMARY}\n\n${DIGEST}`)
  expect(seen.toasts).toContain('backlog-report collapsed 5 report log entries of BACK-1 into its final summary.')

  const ui = await $.ui.mount(paneTarget('terminal'))
  const texts = await textsOf(ui)
  expect(texts).toContain('Done')
  expect(texts.some(t => t.includes('Report log, collapsed by backlog-report'))).toBe(true)
  await ui.unmount()
})

test('TASK-21 AC 3: every write goes through `backlog task edit`, and the mod never sets a status', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)
  await $.tool.call({ tool: 'mcp__backlog-report__report_progress', taskId: 'BACK-1', step: 'Finishing', checkAc: [3], state: 'done' } as never)
  finishBack1(fake)
  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await endSession($)

  // Reads: JSON, the watch, and (since TASK-32) the one `backlog --version`.
  const reads = (argv: string[]) => argv.at(-1) === '--json' || (argv[2] === 'list' && argv.includes('--watch')) || argv.join(' ') === 'backlog --version'
  const writes = fake.calls.filter(argv => !reads(argv))
  expect(writes.length).toBe(2)
  expect(writes.every(argv => argv[0] === 'backlog' && argv[1] === 'task' && argv[2] === 'edit')).toBe(true)
  expect(writes.some(argv => argv.includes('-s') || argv.includes('--status'))).toBe(false)
})

test('TASK-21 AC 4: a move to Done that the CLI refuses collapses nothing', async ($, on) => {
  const { fake, seen } = world(on)
  fake.route(args => args.includes('-s'), recorded('edit.check-ac-out-of-range'))
  await startSession($)

  // Claude's own command, refused as a whole: the task stays In Progress.
  expect(fake.run(['backlog', 'task', 'edit', 'BACK-1', '--check-ac', '9', '-s', 'Done']).exitCode).toBe(1)
  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await endSession($)

  expect(modEdits(fake)).toEqual([])
})

test('TASK-21 AC 4: a done report on a task still In Progress collapses nothing', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)

  await $.tool.call({ tool: 'mcp__backlog-report__report_progress', taskId: 'BACK-1', step: 'All AC met', state: 'done' } as never)
  await endSession($)

  expect(modEdits(fake)).toEqual([])
})

test('TASK-21 AC 4: a task already Done when the session started is never touched', async ($, on) => {
  const { fake, seen } = world(on, [
    ['task list --json', ok(json('task-list.back-1-done.json'))],
    ['task BACK-1 --json', ok(json('task.BACK-1.done.json'))],
  ])
  await startSession($)
  await $.command.run({ command: 'report', args: 'BACK-1' } as never)
  await passCollapseWait(seen)
  await endSession($)

  expect(modEdits(fake)).toEqual([])
})

test('TASK-21 AC 4: the task is read again just before writing; no longer Done there, nothing is written', async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($)
  fake.route('task list --json', ok(json('task-list.back-1-done.json')))
  let reads = 0
  // The refresh sees Done; the read just before writing sees it reopened.
  fake.route('task BACK-1 --json', () => ok(json(++reads === 1 ? 'task.BACK-1.done.json' : 'task.BACK-1.json')))

  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await endSession($)

  expect(reads).toBeGreaterThanOrEqual(2)
  expect(modEdits(fake)).toEqual([])
})

test('TASK-21: the log collapses once per task per session', async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($)
  finishBack1(fake)
  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  fake.run(['backlog', 'task', 'edit', 'BACK-1', '--append-notes', '- [2026-12-18 15:05] done · Late report'])
  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await endSession($)

  expect(modEdits(fake)).toEqual([COLLAPSE_EDIT])
})

test('TASK-21: a collapse the CLI refuses is reported once and not retried', async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($)
  finishBack1(fake)
  fake.route(args => args.includes('--notes'), { exitCode: 1, stdout: '', stderr: 'Implementation Notes has no section markers.\nNo changes were applied.\n' })

  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await endSession($)

  expect(modEdits(fake).length).toBe(1)
  expect(seen.toasts.filter(t => t.startsWith('backlog-report could not collapse'))).toEqual([
    'backlog-report could not collapse the report log of BACK-1: Implementation Notes has no section markers.\nNo changes were applied.',
  ])
})

test('TASK-21: the collapseLogOnDone option turns it off', { options: { collapseLogOnDone: false } }, async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($)
  finishBack1(fake)

  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await endSession($)

  expect(modEdits(fake)).toEqual([])
})

test('TASK-21 AC 1, AC 3: on Windows, where backlog is an npm .cmd shim that refuses line ends, the edit goes to the same CLI through node (v0.2 live check)', async ($, on) => {
  const { fake, seen } = world(on)
  fake.cmdShim = true
  await startSession($)
  finishBack1(fake)

  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await endSession($)

  expect(fake.calls.filter(argv => argv[0] === 'node' && argv[2] === 'task')).toEqual([['node', SHIM_CLI, ...COLLAPSE_EDIT.slice(1)]])
  expect(liveTask(fake).implementationNotes).toBe(KEPT)
  expect(liveTask(fake).finalSummary).toBe(`${SUMMARY}\n\n${DIGEST}`)
})

test('TASK-67: the collapse passes over a shim that sits directly in the session folder', async ($, on) => {
  const { fake, seen } = world(on)
  fake.cmdShim = true
  fake.shimDirs = [PROJECT_DIR, ...fake.shimDirs]
  await startSession($)
  finishBack1(fake)

  await $.command.run({ command: 'report', args: '' } as never)
  await passCollapseWait(seen)
  await endSession($)

  expect(new Set(fake.calls.filter(argv => argv[0] === 'node').map(argv => argv[1]))).toEqual(new Set([SHIM_CLI]))
  expect(liveTask(fake).implementationNotes).toBe(KEPT)
})

})
