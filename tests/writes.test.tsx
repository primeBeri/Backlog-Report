// TASK-30: one queue for the mod's edits, 2.0's lock refusal retried, the
// landed-line check on 1.57.4, and a collapse that never loses a report.
import { expect } from 'claude-code/testing'

import { json, ok } from './support/fake-backlog.ts'
import { endSession, passCollapseWait, sleep, startSession, waitFor, world } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE

const TOOL = 'mcp__backlog-report__report_progress'
const report = (input: Record<string, unknown>) => ($call: { tool: { call: (e: never) => Promise<unknown> } }) => $call.tool.call({ tool: TOOL, ...input } as never)
const isEdit = (args: readonly string[]) => args[0] === 'task' && args[1] === 'edit'
/** backlog.md 2.0's refusal when another process holds the task (B4, reproduced in the review). */
const locked = (id: string) => ({ exitCode: 1, stdout: '', stderr: `${id} is being modified by another process; retry if appropriate. No changes were applied.\n` })

test('TASK-30 AC 1: the mod\'s edits go through one queue, one at a time', async ($, on) => {
  const { fake } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)
  const release = fake.hold(isEdit)

  const first = report({ taskId: 'BACK-1', step: 'One', state: 'working' })($)
  const second = report({ taskId: 'BACK-1', step: 'Two', state: 'working' })($)
  await waitFor(() => release.waiting() === 1)
  await sleep(100)
  // The second edit has not reached the CLI while the first is still running.
  expect(release.waiting()).toBe(1)

  release()
  await Promise.all([first, second])
  expect(fake.edits().map(argv => argv.at(-1))).toEqual(['- [2026-12-18 15:00] working · One', '- [2026-12-18 15:00] working · Two'])
})

test('TASK-30 AC 2: an edit refused because another process holds the task is tried again, and lands', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  let refusals = 2
  fake.route(args => isEdit(args) && refusals-- > 0, () => locked('BACK-1'))
  await startSession($)

  const answer = report({ taskId: 'BACK-1', step: 'Tests', state: 'working' })($) as Promise<{ result?: string; deny?: string }>
  await passCollapseWait(seen)
  const { result, deny } = await answer

  expect(deny).toBeUndefined()
  expect(result).toContain('Reported on BACK-1.')
  expect(fake.calls.filter(argv => argv[1] === 'task' && argv[2] === 'edit').length).toBe(3)
})

test('TASK-30 AC 2: the retries are bounded: a task that stays locked gives Claude the CLI\'s refusal', async ($, on) => {
  const { fake, seen } = world(on)
  fake.route(isEdit, () => locked('BACK-1'))
  await startSession($)

  const answer = report({ taskId: 'BACK-1', step: 'Tests', state: 'working' })($) as Promise<{ result?: string; deny?: string }>
  await passCollapseWait(seen)
  const text = JSON.stringify(await answer)

  expect(text).toContain('is being modified by another process')
  expect(fake.calls.filter(argv => argv[1] === 'task' && argv[2] === 'edit').length).toBe(4)
})

test('TASK-30 AC 3: when the logged line is not in the fresh task JSON, Claude is told to report again, and nothing is re-appended', async ($, on) => {
  // 1.57.4 lost the write: the edit said "Updated task", but the notes read as before.
  const { fake } = world(on)
  await startSession($)

  const answer = (await report({ taskId: 'BACK-1', step: 'Password is masked', checkAc: [3], state: 'working' })($)) as { result?: string; deny?: string }

  // A deny reaches Claude as an error result.
  const text = JSON.stringify(answer)
  expect(text).toContain('Error: report_progress: the edit to BACK-1 exited without an error')
  expect(text).toContain('its line is not in the task\'s notes now')
  expect(text).toContain('Call report_progress again with the same input.')
  expect(text).not.toContain('Reported on')
  expect(fake.edits().length).toBe(1)
})

test('TASK-30 AC 4, AC 5: a report sent while the collapse waits is not lost: the collapse sees the notes changed and writes nothing', async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($)
  // Claude moves BACK-1 to Done with the CLI; the mod sees the move and plans the collapse.
  fake.route('task list --json', ok(json('task-list.back-1-done.json')))
  fake.liveTask('BACK-1', 'task.BACK-1.done.json')
  await $.command.run({ command: 'report', args: '' } as never)

  // Within the wait, the late done report lands.
  const late = (await report({ taskId: 'BACK-1', step: 'All AC met', state: 'done' })($)) as { result?: string }
  expect(late.result).toContain('Logged: - [2026-12-18 15:00] done · All AC met')
  await passCollapseWait(seen)
  await endSession($)

  expect(fake.edits().filter(argv => argv.includes('--notes'))).toEqual([])
  const notes = (JSON.parse(fake.run(['backlog', 'task', 'BACK-1', '--json']).stdout) as { task: { implementationNotes: string } }).task.implementationNotes
  expect(notes.split('\n')).toContain('- [2026-12-18 15:00] done · All AC met')
  expect(seen.toasts).toContain('backlog-report left the report log of BACK-1 as it is: its notes changed while the collapse waited.')
})

test('TASK-30 AC 4: the collapse waits before writing, reading the task again first', async ($, on) => {
  const { fake, seen } = world(on)
  await startSession($)
  fake.route('task list --json', ok(json('task-list.back-1-done.json')))
  fake.liveTask('BACK-1', 'task.BACK-1.done.json')
  await $.command.run({ command: 'report', args: '' } as never)
  const reads = () => fake.calls.filter(argv => argv.join(' ') === 'backlog task BACK-1 --json').length
  await sleep(100)
  const readsBefore = reads()

  // Before the wait has passed, nothing is written.
  expect(fake.edits().filter(argv => argv.includes('--notes'))).toEqual([])
  await passCollapseWait(seen)
  await endSession($)

  expect(reads()).toBeGreaterThan(readsBefore)
  expect(fake.edits().filter(argv => argv.includes('--notes')).length).toBe(1)
})

})
