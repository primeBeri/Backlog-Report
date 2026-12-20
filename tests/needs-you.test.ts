import { expect } from 'claude-code/testing'

import { needsYouChange } from '../hooks/lib/needs-you.ts'
import { toViewModel as toViewModelFor } from '../hooks/lib/view-model.ts'
import type { PaneState } from '../hooks/lib/pane-state.ts'
import { json, liveTaskJson } from './support/fake-backlog.ts'
import { paneTarget, startSession, textsOf, world } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE
const toViewModel = (json: unknown) => toViewModelFor(json, PROFILE)

const TOOL = 'mcp__backlog-report__report_progress'
const report = (input: Record<string, unknown>) => ({ tool: TOOL, ...input }) as never

const stateWith = (line: string): PaneState => {
  const vm = toViewModel(JSON.parse(liveTaskJson('task.BACK-1.json', [['backlog', 'task', 'edit', 'BACK-1', '--append-notes', line]], 'BACK-1')))
  if (vm.kind !== 'task') throw new Error('expected a task')

  return { kind: 'task', vm }
}

test('needsYouChange: a change to blocked asks for one toast and a status marker', () => {
  const change = needsYouChange(null, stateWith('- [2026-12-18 14:10] blocked · Running tests — CI needs a secret'))

  expect(change.toast).toBe('BACK-1 needs you: blocked — CI needs a secret')
  expect(change.status).toBe('Needs you · BACK-1 · CI needs a secret')
  expect(change.next).not.toBeNull()
})

test('needsYouChange: the same needs-you state again asks for nothing', () => {
  const state = stateWith('- [2026-12-18 14:10] awaiting-approval · Plan ready — approve the plan')
  const first = needsYouChange(null, state)

  expect(needsYouChange(first.next, state)).toEqual({ next: first.next })
})

test('needsYouChange: a working entry after it clears the marker; nothing to clear asks for nothing', () => {
  const blocked = needsYouChange(null, stateWith('- [2026-12-18 14:10] blocked · Tests — need a secret'))
  const working = stateWith('- [2026-12-18 14:10] working · Tests')

  expect(needsYouChange(blocked.next, working)).toEqual({ next: null, status: null })
  expect(needsYouChange(null, working)).toEqual({ next: null })
  expect(needsYouChange(blocked.next, { kind: 'loading' })).toEqual({ next: blocked.next })
})

test('release AC 3: given state blocked with a note, the banner shows the note and a toast fires once', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)

  await $.tool.call(report({ taskId: 'BACK-1', step: 'Running tests', note: 'CI needs a TEST_DB_URL secret', state: 'blocked' }))
  await $.command.run({ command: 'report', args: '' } as never)
  await $.command.run({ command: 'report', args: 'BACK-1' } as never)

  for (const surface of ['terminal', 'mobile'] as const) {
    const ui = await $.ui.mount(paneTarget(surface))
    const texts = await textsOf(ui)
    expect(texts[0]).toBe('Needs you · Blocked')
    expect(texts[1]).toBe('CI needs a TEST_DB_URL secret')
    await ui.unmount()
  }
  expect(seen.toasts).toEqual(['BACK-1 needs you: blocked — CI needs a TEST_DB_URL secret'])
})

test('awaiting approval shows the banner, a toast and the status marker', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)

  await $.tool.call(report({ taskId: 'BACK-1', step: 'Plan written', note: 'Please approve the plan', state: 'awaiting-approval' }))

  const ui = await $.ui.mount(paneTarget('desktop'))
  expect((await textsOf(ui)).slice(0, 2)).toEqual(['Needs you · Awaiting your approval', 'Please approve the plan'])
  await ui.unmount()
  expect(seen.toasts).toEqual(['BACK-1 needs you: awaiting approval — Please approve the plan'])
  expect(seen.statuses.at(-1)).toBe('Needs you · BACK-1 · Please approve the plan')
})

test('the next working report clears the banner and the marker', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)
  await $.tool.call(report({ taskId: 'BACK-1', step: 'Running tests', note: 'CI needs a secret', state: 'blocked' }))
  expect(seen.statuses.at(-1)).toBe('Needs you · BACK-1 · CI needs a secret')

  await $.tool.call(report({ taskId: 'BACK-1', step: 'Running tests', note: 'secret added', state: 'working' }))

  // The marker is gone; since v0.2 the line shows the FR-10 entry instead of going blank (decision-3).
  expect(seen.statuses.at(-1)?.startsWith('Needs you')).toBe(false)
  expect(seen.statuses.at(-1)).toBe('BACK-1 · 2/5 AC · Running tests')
  const ui = await $.ui.mount(paneTarget('terminal'))
  const texts = await textsOf(ui)
  expect(texts.some(t => t.startsWith('Needs you'))).toBe(false)
  expect(texts).toContain('Now: Running tests')
  await ui.unmount()
  expect(seen.toasts.length).toBe(1)
})

test('a blocked line written with the CLI directly also raises the banner and one toast', async ($, on) => {
  const { fake, seen } = world(on)
  fake.liveTask('BACK-1', 'task.BACK-1.json')
  await startSession($)

  // Claude runs `backlog task edit BACK-1 --append-notes "- [...] blocked · ..."` itself:
  fake.run(['backlog', 'task', 'edit', 'BACK-1', '--append-notes', '- [2026-12-18 14:20] blocked · Deploying — need prod credentials'])
  await $.command.run({ command: 'report', args: '' } as never)

  const ui = await $.ui.mount(paneTarget('terminal'))
  expect((await textsOf(ui))[1]).toBe('need prod credentials')
  await ui.unmount()
  expect(seen.toasts).toEqual(['BACK-1 needs you: blocked — need prod credentials'])
  expect(json('task.BACK-1.json')).not.toContain('need prod credentials')
})

})
