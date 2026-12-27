// TASK-32: one `backlog --version`, the version rule, and 2.x upgrade notices.
import { expect, test } from 'claude-code/testing'

import { fixture, jsonOf, ok, v2Cli } from './support/fake-backlog.ts'
import { endSession, paneTarget, settleStartup, sleep, startSession, textsOf, waitFor, world, testV2 } from './support/session.ts'

const TOOL = 'mcp__backlog-report__report_progress'
const VERSION = 'backlog --version'
const said = (fake: { calls: string[][] }, line: string) => fake.calls.filter(argv => argv.join(' ') === line).length

testV2('TASK-32 AC 1: one backlog --version is shared by session.start, /report, report_progress and the watch, and nothing races it', async ($, on) => {
  const { fake } = world(on, undefined, { cli: v2Cli() })
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  const release = fake.hold('--version')

  void $.session.start({ cwd: '/project', surface: 'terminal', isInteractive: true } as never)
  const command = $.command.run({ command: 'report', args: '' } as never)
  const tool = $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Starting', state: 'working' } as never)
  await waitFor(() => release.waiting() >= 1)
  await sleep(100)
  // Until the version is known, no other backlog command has run.
  expect(fake.calls.filter(argv => argv[0] === 'backlog')).toEqual([])

  release()
  await Promise.all([command, tool])
  await settleStartup($)
  fake.watch.push(jsonOf(v2Cli(), 'task-list.one-in-progress.json'))
  await sleep(100)
  await endSession($)

  expect(said(fake, VERSION)).toBe(1)
  expect(fake.edits().length).toBe(1)
})

test('TASK-32 AC 2: a CLI major other than 1 or 2 shows the version error, draws no task data, and report_progress sends no edit', async ($, on) => {
  const { fake } = world(on)
  fake.route('--version', ok('3.0.0\n'))
  await startSession($)

  const ui = await $.ui.mount(paneTarget('terminal'))
  const texts = await textsOf(ui)
  expect(texts[0]).toBe('Unsupported backlog version')
  expect(texts.join('\n')).toContain('backlog.md 3.0.0 is not supported')
  expect(texts.join('\n')).not.toMatch(/Add login form|BACK-1/)
  await ui.unmount()

  const answer = await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Starting', state: 'working' } as never)
  expect(JSON.stringify(answer)).toContain('backlog.md 3.0.0 is not supported')
  expect(fake.edits()).toEqual([])
  expect(fake.calls.filter(argv => argv[1] === 'task').length).toBe(0)
})

testV2('TASK-32 AC 2: Retry asks for the version again (backlog.md switched from 3.0.0 to 2.x)', async ($, on) => {
  const { fake } = world(on, undefined, { cli: v2Cli() })
  let version = '3.0.0\n'
  fake.route('--version', () => ok(version))
  await startSession($)
  const ui = await $.ui.mount(paneTarget('terminal'))
  expect((await textsOf(ui))[0]).toBe('Unsupported backlog version')

  version = `${v2Cli()}\n`
  await ui.press({ key: 'retry' })
  expect(await ui.find({ type: 'Text', text: 'Add login form' })).toBeDefined()
  await ui.unmount()
  await endSession($)
})

testV2('TASK-32 AC 4: the upgrade notice from a call that worked is toasted once; the B3 warning on every call is never toasted', async ($, on) => {
  const { fake, seen } = world(on, undefined, { cli: v2Cli() })
  const notice = fixture('upgrade.first-command.stderr', v2Cli())
  let first = true
  fake.route('task list --json', () => {
    const stderr = first ? notice : `${notice.split('\n')[1]}\n`
    first = false
    return { exitCode: 0, stdout: jsonOf(v2Cli(), 'task-list.one-in-progress.json'), stderr }
  })
  await startSession($)
  await $.command.run({ command: 'report', args: '' } as never)
  await $.command.run({ command: 'report', args: '' } as never)

  const toasts = seen.toasts.filter(t => t.includes('upgraded'))
  expect(toasts).toEqual([
    // The notice as this version words it (2.0.4 reworded it).
    `backlog.md upgraded this project's Backlog.md files: "${notice.split('\n')[0]!.trim()}". Review the change with git status and commit it.`,
  ])
  expect(seen.toasts.some(t => t.includes('Cannot read project src'))).toBe(false)
})

testV2('TASK-32 AC 4: a refused edit\'s deny text carries the refusal without the upgrade notice (B6)', async ($, on) => {
  const { fake, seen } = world(on, undefined, { cli: v2Cli() })
  await startSession($)
  const refusal = fixture('edit.check-ac-out-of-range.stderr', v2Cli())
  fake.route(args => args[0] === 'task' && args[1] === 'edit', { exitCode: 1, stdout: '', stderr: `${fixture('upgrade.legacy-data.stderr', '2.0.0')}${refusal}` })

  const answer = JSON.stringify(await $.tool.call({ tool: TOOL, taskId: 'BACK-1', step: 'Done', checkAc: [9], state: 'done' } as never))

  expect(answer).toContain('Acceptance criterion #9 not found')
  expect(answer).not.toContain('Upgraded Backlog 1.x data')
  expect(answer).not.toContain('Updated Backlog instructions')
  // The notice is still shown, once.
  await waitFor(() => seen.toasts.some(t => t.includes('Upgraded Backlog 1.x data')))
  expect(seen.toasts.filter(t => t.includes('Upgraded Backlog 1.x data')).length).toBe(1)
})
