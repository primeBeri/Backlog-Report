// Release acceptance criteria 4 and 8 of the PRD, named as such. The others
// are named in pane, report-progress, needs-you and errors tests.
import type { Plugin } from 'claude-code/testing'
import { expect, type Engine } from 'claude-code/testing'

import { endSession, paneTarget, startSession, textsOf, world } from './support/session.ts'
import { forEachCli } from './support/session.ts'
import { cliProfileOf } from './support/fake-backlog.ts'

// TASK-32 AC 5: every test here runs on the 1.57.4 and the 2.0.0 fixtures.
forEachCli((CLI, test) => {
const PROFILE = cliProfileOf(CLI)
void PROFILE

test('release AC 4: given a hand-written line in implementation notes, it does not appear in the log', async ($, on) => {
  world(on)
  await startSession($)

  // task.BACK-1.json's notes hold "Hand-written: the old form used jQuery, remove it later."
  // plus a line with an impossible time and one with an unknown state.
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount(paneTarget(surface))
    const texts = await textsOf(ui)
    expect(texts.some(t => t.startsWith('2026-12-18 14:07'))).toBe(true)
    expect(texts.some(t => t.includes('jQuery'))).toBe(false)
    expect(texts.some(t => t.includes('Hand-written'))).toBe(false)
    expect(texts.some(t => t.includes('Bad time line'))).toBe(false)
    expect(texts.some(t => t.includes('Unknown state line'))).toBe(false)
    await ui.unmount()
  }
})

/**
 * A stand-in for backlog-pane: its own /backlog command and its own pane,
 * with state only it holds. The kit runs an inline plugin's register on its
 * own, so its state lives inside register and shows in its pane: the
 * selected task and how many times /backlog ran.
 */
const backlogPane: Plugin = {
  name: 'backlog-pane',
  register: on => {
    const own = { selected: 'BACK-2', commandsRun: 0 }
    on('session.start', async ($, e, next) => {
      const started = await next(e)
      await $.command.register({ name: 'backlog', description: 'Open the Backlog board' })

      return started
    })
    on('command.run', { command: 'backlog' }, async $ => {
      own.commandsRun += 1
      await $.ui.open({ id: 'backlog-pane', title: 'Backlog' })

      return { text: 'Opened the Backlog board.' }
    })
    on('ui.render', { component: 'Pane', requestId: 'backlog-pane' }, async ($, e) => {
      const { Box, Text } = $.ui.resolve(e)

      return (
        <Box flexDirection="column">
          <Text>Backlog board</Text>
          <Text>{`Selected: ${own.selected}`}</Text>
          <Text>{`Opened: ${own.commandsRun}`}</Text>
        </Box>
      )
    })
  },
}

const backlogTarget = {
  ...paneTarget('terminal'),
  plugin: 'backlog-pane',
  requestId: 'backlog-pane',
  props: { ...paneTarget('terminal').props, title: 'Backlog' },
} as const

const boardTexts = async ($: Engine) => {
  const ui = await $.ui.mount(backlogTarget)
  const texts = await textsOf(ui)
  await ui.unmount()

  return texts
}

test('release AC 8: with backlog-pane loaded too, /report and /backlog both work and neither pane changes the other', { plugins: [backlogPane] }, async ($, on) => {
  const { fake, seen } = world(on)
  await $.session.start({ cwd: '/project', surface: 'terminal', isInteractive: true } as never)
  await endSession($)

  // Both commands are registered, each under its own name.
  expect(seen.commands).toContain('report')
  expect(seen.commands).toContain('backlog')

  // /report opens the Task Report pane; backlog-pane's command is not run.
  const report = await $.command.run({ command: 'report', args: '' } as never)
  await endSession($) // /report starts the watch again; an open watch slows every act
  expect((report as { text: string }).text).toContain('BACK-1')
  expect(await boardTexts($)).toEqual(['Backlog board', 'Selected: BACK-2', 'Opened: 0'])
  const reportBefore = await $.ui.mount(paneTarget('terminal'))
  const reportTexts = await textsOf(reportBefore)
  expect(reportTexts).toContain('BACK-1')
  expect(reportTexts).not.toContain('Backlog board')
  await reportBefore.unmount()

  // /backlog opens backlog-pane's own pane and asks nothing of the backlog CLI through this mod.
  const callsBefore = fake.calls.length
  const board = await $.command.run({ command: 'backlog', args: '' } as never)
  expect((board as { text: string }).text).toBe('Opened the Backlog board.')
  expect(fake.calls.length).toBe(callsBefore)
  expect(seen.opened).toContainEqual({ id: 'backlog-report', title: 'Task Report' })
  expect(seen.opened).toContainEqual({ id: 'backlog-pane', title: 'Backlog' })
  expect(await boardTexts($)).toEqual(['Backlog board', 'Selected: BACK-2', 'Opened: 1'])

  // The Task Report pane draws the same after /backlog ran.
  const reportAfter = await $.ui.mount(paneTarget('terminal'))
  expect(await textsOf(reportAfter)).toEqual(reportTexts)
  await reportAfter.unmount()

  // /report <id> leaves backlog-pane's own selection alone.
  await $.command.run({ command: 'report', args: 'BACK-1' } as never)
  await endSession($)
  expect(await boardTexts($)).toEqual(['Backlog board', 'Selected: BACK-2', 'Opened: 1'])
})

})
