import { expect } from 'claude-code/testing'

import { json, ok, recorded } from './support/fake-backlog.ts'
import { paneTarget, progressText, startSession, waitFor, world } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE

const TOOL = 'mcp__backlog-report__report_progress'
// The stand-ins' mocked clock reads 18 Dec 2026 15:00 local time (NOW).

/**
 * BACK-1 as the real CLI would show it after each edit (2 / 5, then 3 / 5 with
 * the logged line in its notes). The replaying fake, since report_progress
 * checks that its line landed (TASK-30); a fixed snapshot recorded with
 * another line would read as a lost update.
 */
const liveTask = (fake: ReturnType<typeof world>['fake']) => fake.liveTask('BACK-1', 'task.BACK-1.json')

const report = (input: Record<string, unknown>) => ({ tool: TOOL, ...input }) as never

test('report_progress is registered with taskId, step, note, checkAc, state, (TASK-24) project and (TASK-23) checkDod', async ($, on) => {
  const { seen } = world(on)
  await startSession($)
  const spec = seen.toolSpecs[0] as { name: string; inputSchema?: { properties?: Record<string, { enum?: string[]; type?: string }>; required?: string[] }; isDeferred?: unknown } | undefined

  expect(spec?.name).toBe('report_progress')
  expect(Object.keys(spec?.inputSchema?.properties ?? {}).sort()).toEqual(['checkAc', 'checkDod', 'note', 'project', 'state', 'step', 'taskId'])
  expect([...(spec?.inputSchema?.required ?? [])].sort()).toEqual(['state', 'step', 'taskId'])
  expect(spec?.inputSchema?.properties?.state?.enum).toEqual(['working', 'blocked', 'awaiting-approval', 'done'])
  expect(spec?.inputSchema?.properties?.checkAc?.type).toBe('array')
  expect(spec?.isDeferred).toBe(false)
  expect(seen.commands).toEqual(['report'])
})

test('release AC 2: checkAc [3] sends one task edit with --check-ac 3 and the dated line, and the pane shows 3 / 5 within 2 s', async ($, on) => {
  const { fake } = world(on)
  liveTask(fake)
  await startSession($)
  const ui = await $.ui.mount(paneTarget('terminal'))
  expect(await progressText(ui)).toContain('2 / 5')

  const started = Date.now()
  const result = await $.tool.call(report({ taskId: 'BACK-1', step: 'Password is masked', note: 'input type=password', checkAc: [3], state: 'working' }))

  expect(fake.edits()).toEqual([
    ['backlog', 'task', 'edit', 'BACK-1', '--check-ac', '3', '--append-notes', '- [2026-12-18 15:00] working · Password is masked — input type=password'],
  ])
  await waitFor(async () => ((await progressText(ui)) ?? '').includes('3 / 5'), 2000)
  expect(Date.now() - started).toBeLessThan(2000)
  expect(JSON.stringify(result)).toContain('3 / 5')
  await ui.unmount()
})

test('checkAc [3, 4] checks both AC in one task edit: the pane shows 4 / 5', async ($, on) => {
  const { fake } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json') // replays each edit sent, as 1.57.4 reads it
  await startSession($)

  await $.tool.call(report({ taskId: 'BACK-1', step: 'Password rules', checkAc: [3, 4], state: 'working' }))

  expect(fake.edits()).toEqual([
    ['backlog', 'task', 'edit', 'BACK-1', '--check-ac', '3', '--check-ac', '4', '--append-notes', '- [2026-12-18 15:00] working · Password rules'],
  ])
  const ui = await $.ui.mount(paneTarget('terminal'))
  expect(await progressText(ui)).toContain('4 / 5')
  await ui.unmount()
})

/**
 * Claude Code 2.1.353 refuses a plugin tool's result unless it is a string, an
 * array of content blocks or undefined ("a result that does not match its
 * output shape"), and the model then reads the call as failed although the
 * edit landed. The 2.1.352 API declarations say `unknown` and the test kit does
 * not check the shape, so this test does.
 */
const isContentBlocks = (value: unknown) =>
  Array.isArray(value) && value.every(block => typeof block === 'object' && block !== null && typeof (block as { type?: unknown }).type === 'string')

test('the tool answers with a result Claude Code accepts: a string naming the task, progress and logged line', async ($, on) => {
  const { fake } = world(on)
  liveTask(fake)
  await startSession($)

  const answer = (await $.tool.call(report({ taskId: 'BACK-1', step: 'Password is masked', checkAc: [3], state: 'working' }))) as { result?: unknown; content?: unknown; deny?: unknown }

  expect(answer.deny).toBeUndefined()
  const { result } = answer
  expect(typeof result === 'string' || result === undefined || isContentBlocks(result)).toBe(true)
  expect(typeof result).toBe('string')
  expect(result).toContain('BACK-1')
  expect(result).toContain('3 / 5')
  expect(result).toContain('- [2026-12-18 15:00] working · Password is masked')
  if (answer.content !== undefined) expect(isContentBlocks(answer.content)).toBe(true)
})

test('each call makes exactly one task edit, without --check-ac when none is met', async ($, on) => {
  const { fake } = world(on)
  await startSession($)

  await $.tool.call(report({ taskId: 'BACK-1', step: 'Running tests', state: 'working' }))

  expect(fake.edits()).toEqual([['backlog', 'task', 'edit', 'BACK-1', '--append-notes', '- [2026-12-18 15:00] working · Running tests']])
})

test('the call makes its taskId the active task', async ($, on) => {
  const { fake } = world(on, [
    ['task list --json', ok(json('task-list.several-in-progress.json'))],
    ['task BACK-1 --json', ok(json('task.BACK-1.json'))],
    ['task BACK-3 --json', ok(json('task.BACK-3.json'))],
  ])
  await startSession($)
  const ui = await $.ui.mount(paneTarget('terminal'))
  const before = (await ui.find({ type: 'Text', text: /Add login form|Fix flaky test/ }))?.text

  const other = before === 'Add login form' ? 'BACK-3' : 'BACK-1'
  await $.tool.call(report({ taskId: other, step: 'Starting', state: 'working' }))

  expect(fake.edits()[0]?.[3]).toBe(other)
  expect(await ui.find({ type: 'Text', text: other === 'BACK-3' ? 'Fix flaky test' : 'Add login form' })).toBeDefined()
  await ui.unmount()
})

test('the pane opens by itself on the first call in a session, and not on later calls', async ($, on) => {
  const { seen } = world(on)
  await startSession($)
  expect(seen.opened).toEqual([])

  await $.tool.call(report({ taskId: 'BACK-1', step: 'One', state: 'working' }))
  await $.tool.call(report({ taskId: 'BACK-1', step: 'Two', state: 'working' }))

  expect(seen.opened).toEqual([{ id: 'backlog-report', title: 'Task Report' }])
})

test('when the CLI refuses the edit, the tool returns the CLI error text to Claude', async ($, on) => {
  const { fake } = world(on)
  const refusal = recorded('edit.check-ac-out-of-range')
  fake.route(args => args[0] === 'task' && args[1] === 'edit', refusal)
  await startSession($)

  const result = await $.tool.call(report({ taskId: 'BACK-1', step: 'Done', checkAc: [9], state: 'done' }))

  expect(JSON.stringify(result)).toContain('Acceptance criterion #9 not found')
  expect(JSON.stringify(result)).toContain('No changes were applied.')
})

test('an invalid report is refused with a clear error and runs no CLI edit', async ($, on) => {
  const { fake } = world(on)
  await startSession($)

  const result = await $.tool.call(report({ taskId: 'BACK-1', step: '', state: 'working' }))

  expect(JSON.stringify(result)).toContain('step must not be empty')
  expect(fake.edits()).toEqual([])
})

test('the result gives the reported task\'s own AC progress, even when the pane shows another task (found in the v0.2 live check)', async ($, on) => {
  const { fake } = world(on)
  await startSession($)
  // BACK-3 (0 / 1 AC) is reported on while the pane follows BACK-1 (2 / 5), the newest In Progress.
  fake.liveTask('BACK-3', 'task.BACK-3.json')
  fake.route('task list --json', ok(json('task-list.one-in-progress.json')))

  const result = await $.tool.call({ tool: TOOL, taskId: 'BACK-3', step: 'Looking at the flaky test', state: 'working' } as never)

  expect(JSON.stringify(result)).toContain('Reported on BACK-3. 0 / 1 AC.')
  expect(JSON.stringify(result)).not.toContain('2 / 5')
})

})
