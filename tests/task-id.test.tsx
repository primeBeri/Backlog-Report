// TASK-61: a taskId is checked before it reaches the CLI, and a report whose
// line could not be read back is not said to be logged.
import { expect, test as plainTest } from 'claude-code/testing'

import { buildEditArgs, reportProblem } from '../hooks/lib/build-edit-args.ts'
import { isTaskId } from '../hooks/lib/task-ref.ts'
import { json, ok, timedOut, type CliReply } from './support/fake-backlog.ts'
import { endSession, forEachCli, startSession, viewOf, world } from './support/session.ts'

const TOOL = 'mcp__backlog-report__report_progress'
/** Forms that name a task on 1.57.4, 2.0.6 and 2.1.1, or could with an unusual prefix in config.yml. */
const IDS = ['BACK-1', 'back-1', 'TASK-12.3', 'task-1.2.3', '1', '042', '1.1', ' BACK-7 ', 'MyApp-3', 'my_app-3', 'web-app-12', 'É-1']
/** Forms no CLI reads as a task. */
const NOT_IDS = ['BACK', 'BACK-', 'Add login form', 'BACK-1 BACK-2', 'BACK-1,BACK-2', '#1', '-1', '--plain', '-BACK-1', 'shop/BACK-1', 'BACK-1\nBACK-2', '\x1b[31mBACK-1', '"BACK-1"', '.1', '.']

plainTest('TASK-61 AC 1, AC 2: task IDs are told from other text', () => {
  expect(IDS.filter(id => !isTaskId(id))).toEqual([])
  expect(NOT_IDS.filter(isTaskId)).toEqual([])
  for (const taskId of IDS) expect(reportProblem({ taskId, step: 'x', state: 'working' })).toBeUndefined()
  for (const taskId of NOT_IDS) expect(() => buildEditArgs({ taskId, step: 'x', state: 'working' }, () => new Date())).toThrow(/is not a task ID/)
})

plainTest('TASK-61: a long text that is no ID is refused at once', () => {
  const started = Date.now()
  expect(isTaskId(`${'1a.-'.repeat(50_000)}!`)).toBe(false)
  expect(Date.now() - started).toBeLessThan(500)
})

const report = (taskId: string, more: object = {}) => ({ tool: TOOL, taskId, step: 'Starting', state: 'working', ...more }) as never

forEachCli((_CLI, test) => {
  test('TASK-61 AC 1: report_progress refuses a taskId that is no ID, says what one looks like, and calls no CLI', async ($, on) => {
    const { fake, seen } = world(on)
    await startSession($)
    const before = fake.calls.length
    for (const taskId of NOT_IDS) {
      const answer = JSON.stringify(await $.tool.call(report(taskId, { checkAc: [1] })))
      expect(answer).toContain('is not a task ID')
      expect(answer).toContain('BACK-12')
    }
    expect(fake.calls.length).toBe(before)
    expect(seen.opened).toEqual([])
  })

  test('TASK-61 AC 3: /report asks the CLI nothing about text that is no ID, says so, and pins nothing', async ($, on) => {
    const { fake } = world(on)
    await startSession($)
    const before = fake.calls.length
    const answer = (await $.command.run({ command: 'report', args: '--plain' } as never)) as { text?: string }
    expect(answer.text).toBe('"--plain" is not a task ID (for example BACK-12, or shop/BACK-12 in a workspace). Task Report: BACK-1 Add login form (2 / 5 AC).')
    expect(fake.calls.slice(before).some(argv => argv.includes('--plain'))).toBe(false)
    // Unpinned: with nothing In Progress there is no task to show but the last active one.
    fake.route('task list --json', ok(json('task-list.none-in-progress.json')))
    await $.command.run({ command: 'report', args: '' } as never)
    expect((await viewOf($))?.kind).toBe('empty')
    await endSession($)
  })

  const unread: [string, () => CliReply][] = [
    ['fails', () => ({ exitCode: 1, stdout: '', stderr: 'boom\n' })],
    ['times out', () => { throw timedOut(['backlog'], 20_000) }],
    ['is not JSON', () => ok('Usage: backlog task\n')],
    ['is not a task', () => ok('{"schemaVersion": 99, "kind": "other"}')],
  ]
  for (const [how, reply] of unread) {
    test(`TASK-61 AC 4: when the read after the edit ${how}, the answer says the line could not be confirmed, and nothing is pinned`, async ($, on) => {
      const { fake } = world(on)
      await startSession($)
      fake.route('task BACK-3 --json', reply)
      const got = (await $.tool.call(report('BACK-3'))) as { result?: string; isError?: boolean }

      // The edit was accepted, so this is no refusal: Claude must not send it again blindly.
      expect(got.isError ?? false).toBe(false)
      expect(got.result).toContain('could not be confirmed')
      expect(got.result).toContain('- [2026-12-18 15:00] working · Starting')
      expect(got.result).not.toContain('Reported on')
      expect(fake.edits().length).toBe(1)

      // BACK-3 is not pinned: with nothing In Progress the pane does not follow it.
      fake.route('task BACK-3 --json', ok(json('task.BACK-3.json')))
      fake.route('task list --json', ok(json('task-list.none-in-progress.json')))
      await $.command.run({ command: 'report', args: '' } as never)
      const view = await viewOf($)
      expect(view?.kind === 'task' ? view.vm.header.id : view?.kind).toBe('empty')
      await endSession($)
    })
  }
})
