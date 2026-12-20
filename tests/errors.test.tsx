import { expect, type Engine } from 'claude-code/testing'

import { json, ok, recorded, otherSchema, withSchema } from './support/fake-backlog.ts'
import { endSession, paneTarget, startSession, textsOf, waitFor, world } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE

const SURFACES = ['terminal', 'desktop'] as const

test('release AC 6: given no backlog on PATH, the pane shows the install hint and a Retry button', async ($, on) => {
  const { fake } = world(on)
  fake.missing = true
  await startSession($)

  for (const surface of SURFACES) {
    const ui = await $.ui.mount(paneTarget(surface))
    const texts = await textsOf(ui)
    expect(texts[0]).toBe('The backlog CLI is not installed')
    expect(texts.some(t => t.includes('npm install -g backlog.md@1.57.4'))).toBe(true)
    expect((await ui.find({ type: 'Button', key: 'retry' }))?.text).toBe('Retry')
    await ui.unmount()
  }
})

test('given no Backlog.md project, the pane shows a plain message and a Retry button', async ($, on) => {
  world(on, [['task list --json', recorded('no-project.task-list')]])
  await startSession($)

  const ui = await $.ui.mount(paneTarget('terminal'))
  const texts = await textsOf(ui)
  expect(texts[0]).toBe('No Backlog.md project here')
  expect(texts).toContain('No Backlog.md project found. Run `backlog init` to initialize.')
  expect(await ui.find({ type: 'Button', key: 'retry' })).toBeDefined()
  await ui.unmount()
})

const expectVersionError = async ($: Engine, version: RegExp) => {
  const ui = await $.ui.mount(paneTarget('terminal'))
  const texts = await textsOf(ui)
  expect(texts[0]).toBe('Unsupported backlog version')
  expect(texts.join('\n')).toMatch(version)
  expect(texts.join('\n')).not.toMatch(/Add login form|Now:|Acceptance criteria|BACK-1/)
  expect(await ui.find({ type: 'Button', key: 'retry' })).toBeDefined()
  await ui.unmount()
}

test('release AC 7: given task list JSON with an unknown schemaVersion, the pane shows a version error and draws no task data', async ($, on) => {
  // 1.57.4 answering with schemaVersion 2, or 2.0.0 with 1: a mismatch with the CLI's major version (decision-10).
  world(on, [['task list --json', ok(withSchema('task-list.one-in-progress.json', otherSchema()))]])
  await startSession($)

  await expectVersionError($, new RegExp(`schemaVersion ${otherSchema()}`))
})

test('release AC 7: given task JSON with an unknown schemaVersion, the pane shows a version error and draws no task data', async ($, on) => {
  world(on, [
    ['task list --json', ok(json('task-list.one-in-progress.json'))],
    ['task BACK-1 --json', ok(withSchema('task.BACK-1.json', 99))],
  ])
  await startSession($)

  await expectVersionError($, /schemaVersion 99/)
})

test('given the watch fails, the pane shows a plain message and Retry restarts the watch', async ($, on) => {
  const { fake } = world(on)
  await startSession($, 'terminal', { keepWatch: true })
  expect(fake.watch.starts).toBe(1)

  fake.watch.end(1)
  const ui = await $.ui.mount(paneTarget('terminal'))
  await waitFor(async () => (await textsOf(ui))[0] === 'Live updates stopped')
  expect((await textsOf(ui)).join('\n')).toContain('exit code 1')

  await ui.press({ key: 'retry' })

  expect(fake.watch.starts).toBe(2)
  expect(await ui.find({ type: 'Text', text: 'Add login form' })).toBeDefined()
  await ui.unmount()
  await endSession($)
})

test('Retry recovers to the normal pane once the cause is fixed, without reloading the mod', async ($, on) => {
  const { fake } = world(on)
  fake.missing = true
  await startSession($)
  const ui = await $.ui.mount(paneTarget('desktop'))
  expect((await textsOf(ui))[0]).toBe('The backlog CLI is not installed')
  expect(fake.watch.starts).toBe(0)

  // Still missing: Retry shows the same error.
  await ui.press({ key: 'retry' })
  expect((await textsOf(ui))[0]).toBe('The backlog CLI is not installed')

  fake.missing = false
  await ui.press({ key: 'retry' })

  expect(await ui.find({ type: 'Text', text: 'Add login form' })).toBeDefined()
  expect(fake.watch.starts).toBe(1)
  await ui.unmount()
  await endSession($)
})

test('after a failed watch, the next successful refresh starts the watch again', async ($, on) => {
  const { fake } = world(on)
  await startSession($, 'terminal', { keepWatch: true })
  fake.watch.end(1)
  await waitFor(() => fake.watch.closed === 1)

  await $.command.run({ command: 'report', args: '' } as never)

  expect(fake.watch.starts).toBe(2)
  await endSession($)
})

})
