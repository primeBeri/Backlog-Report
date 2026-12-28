// TASK-57: the engine refuses a whole drawing when any text in it holds a
// control character (ESC, NUL, DEL, C1, ...), so one in a task file or in a
// coloured CLI error blanked the pane.
import { expect, test as plainTest } from 'claude-code/testing'

import { buildEditArgs, logLine } from '../hooks/lib/build-edit-args.ts'
import { clean, cleanAll } from '../hooks/lib/clean.ts'
import { exitFailure } from '../hooks/lib/backlog-client.ts'
import { splitNotes } from '../hooks/lib/collapse.ts'
import { cliProfileOf, isV2, json, jsonOf, liveTaskJson, ok, recorded, type CliReply, type CliVersion } from './support/fake-backlog.ts'
import { endSession, forEachCli, paneTarget, startSession, SURFACES, testV2, textsOf, viewOf, waitFor, world } from './support/session.ts'
import { v2Cli } from './support/fake-backlog.ts'

const RED = '\x1b[31m'
const RESET = '\x1b[0m'
/** What the engine refuses in a drawing (probed on all four surfaces, Claude Code 2.1.358). */
const REFUSED = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/

plainTest('TASK-57: clean removes whole ANSI sequences', () => {
  expect(clean(`${RED}FAIL${RESET} 2 tests`)).toBe('FAIL 2 tests')
  expect(clean('\x1b[1;38;5;196mred\x1b[m and \x1b[2K\x1b[1Aup')).toBe('red and up')
  expect(clean('\x1b]0;window title\x07text')).toBe('text')
  expect(clean('\x1b]8;;https://example.com\x1b\\link\x1b]8;;\x1b\\')).toBe('link')
  expect(clean('\x9b31mred\x9b0m')).toBe('red')
  expect(clean('\x1b(Bplain\x1b7')).toBe('plain')
})

plainTest('TASK-57: clean removes every other control character the engine refuses, and an unfinished sequence loses no text after it', () => {
  for (let code = 0; code < 0xa0; code++) {
    const char = String.fromCharCode(code)
    expect(REFUSED.test(clean(`a${char}b`))).toBe(false)
  }
  expect(clean('a\x00b\x07c\x7fd\x85e')).toBe('abcde')
  expect(clean('before \x1b]0;never ended\nafter')).toBe('before ]0;never ended\nafter')
  expect(clean('cut \x1b[')).toBe('cut [')
})

plainTest('TASK-57 AC 5: tabs, line breaks, emoji and ordinary text are unchanged', () => {
  for (const text of ['a\tb\nc\r\nd', '👩‍💻 ✅ é ü 日本語 — · …', '[31m written out', '- [2026-12-18 14:05] working · Step — note', '']) expect(clean(text)).toBe(text)
  const value = { a: ['x', 1, null, true], b: { c: 'tab\there' } }
  expect(cleanAll(value)).toEqual(value)
})

plainTest('TASK-57 AC 2: the log line holds no control characters, and a step of nothing else is refused', () => {
  const report = { taskId: 'BACK-1', state: 'blocked' as const, step: `Running ${RED}tests${RESET}`, note: `\x1b[1m2 failed\x1b[22m\x07:\x00 see log` }
  expect(logLine(report, new Date(2026, 11, 18, 14, 5))).toBe('- [2026-12-18 14:05] blocked · Running tests — 2 failed: see log')
  expect(() => buildEditArgs({ ...report, step: `${RED}${RESET}` }, () => new Date())).toThrow('step must not be empty')
})

plainTest('TASK-57: the collapse cleans the log lines it moves, and leaves hand-written notes as they are', () => {
  const notes = `By hand ${RED}red${RESET}\n- [2026-12-18 14:05] working · Running ${RED}tests${RESET}`
  expect(splitNotes(notes)).toEqual({ kept: `By hand ${RED}red${RESET}`, entries: [{ timestamp: '2026-12-18 14:05', state: 'working', step: 'Running tests', note: '' }] })
})

/** A CLI answer as FORCE_COLOR=1 gives it (seen on 1.57.4, 2.0.6 and 2.1.1): the text in red, resets around it. */
const coloured = (reply: CliReply): CliReply => ({ ...reply, stderr: reply.stderr === '' ? '' : `${RESET}${RED}${reply.stderr.trimEnd()}${RESET}\n` })

/** BACK-1 with every text the pane can show dirtied. */
const dirtyTask = (cli: CliVersion): string => {
  const view = JSON.parse(jsonOf(cli, 'task.BACK-1.json'))
  view.task.title = `Add ${RED}login${RESET} form\x07`
  view.task.priority = `hi\x1b[1mgh${RESET}`
  view.task.definitionOfDone = [{ index: 1, text: `Docs ${RED}updated${RESET}\x00`, checked: false }]
  view.task.implementationNotes = `- [2026-12-18 14:50] working · Ran ${RED}unit${RESET} tests\n- [2026-12-18 14:55] blocked · Ran ${RED}all${RESET} tests — ${RED}2 failed${RESET}\x9b0m, ask\x85`

  return JSON.stringify(view)
}

forEachCli((CLI, test) => {
  test('TASK-57 AC 1, AC 3: control characters in the title, notes and DoD draw nowhere, and the pane still draws on all four surfaces', async ($, on) => {
    const { fake, seen } = world(on)
    fake.route('task BACK-1 --json', ok(dirtyTask(CLI)))
    await startSession($)
    const answer = (await $.command.run({ command: 'report', args: '' } as never)) as { text?: string }

    for (const surface of SURFACES) {
      const ui = await $.ui.mount(paneTarget(surface))
      const texts = await textsOf(ui)
      expect(texts).toContain('Add login form')
      expect(texts).toContain('2 failed, ask')
      if (surface !== 'mobile') expect(texts).toContain('[ ] Docs updated')
      expect(texts.some(text => REFUSED.test(text))).toBe(false)
      await ui.unmount()
    }
    expect(seen.toasts).toEqual(['BACK-1 needs you: blocked — 2 failed, ask'])
    expect(seen.statuses).toEqual(['Needs you · BACK-1 · 2 failed, ask'])
    expect(answer.text).toBe('Task Report: BACK-1 Add login form (2 / 5 AC).')
  })

  test('TASK-57 AC 1: a final summary with control characters draws on the Done card', async ($, on) => {
    const { fake } = world(on)
    const view = JSON.parse(jsonOf(CLI, 'task.BACK-1.done.json'))
    view.task.finalSummary = `All ${RED}green${RESET}\x00\n\tand indented`
    fake.route('task BACK-1 --json', ok(JSON.stringify(view)))
    await startSession($)
    for (const surface of SURFACES) {
      const ui = await $.ui.mount(paneTarget(surface))
      expect(await textsOf(ui)).toContain('All green\n\tand indented')
      await ui.unmount()
    }
  })

  test('TASK-57 AC 2: report_progress with coloured output writes a clean line, and its landed-line check passes', async ($, on) => {
    const { fake } = world(on)
    fake.liveTask('BACK-1', 'task.BACK-1.json')
    await startSession($)
    const got = (await $.tool.call({ tool: 'mcp__backlog-report__report_progress', taskId: 'BACK-1', state: 'working', step: `Ran ${RED}tests${RESET}`, note: `\x1b[32m12 passed${RESET}\x07` } as never)) as { result?: string }

    expect(got.result).toContain('working · Ran tests — 12 passed')
    expect(fake.edits().length).toBe(1)
    expect(fake.edits()[0]!.some(arg => REFUSED.test(arg))).toBe(false)
  })

  test('TASK-57 AC 4: coloured CLI errors are classified and shown as plain ones are', async ($, on) => {
    const { fake } = world(on, [['task list --json', coloured(recorded('no-project.task-list'))]])
    await startSession($)
    for (const surface of SURFACES) {
      const ui = await $.ui.mount(paneTarget(surface))
      const texts = await textsOf(ui)
      expect(texts[0]!.startsWith('No Backlog.md project here')).toBe(true)
      if (surface !== 'mobile') expect(texts).toContain('No Backlog.md project found. Run `backlog init` to initialize.')
      await ui.unmount()
    }

    fake.route('task BACK-99 --json', coloured(recorded('task.unknown')))
    fake.route('task list --json', ok(json('task-list.one-in-progress.json')))
    fake.route('task BACK-1 --json', ok(json('task.BACK-1.json')))
    const answer = (await $.command.run({ command: 'report', args: 'BACK-99' } as never)) as { text?: string }
    expect(answer.text).toBe('No task BACK-99 was found. Task Report: BACK-1 Add login form (2 / 5 AC).')
    await endSession($)
  })

  test('TASK-57 AC 4: a coloured refusal reaches Claude as plain text', async ($, on) => {
    const { fake } = world(on)
    const plain = recorded('edit.check-ac-out-of-range')
    fake.route(args => args[1] === 'edit', coloured(plain))
    await startSession($)
    const got = (await $.tool.call({ tool: 'mcp__backlog-report__report_progress', taskId: 'BACK-1', state: 'working', step: 'x', checkAc: [9] } as never)) as { deny?: string; message?: string }

    expect(JSON.stringify(got)).toContain(JSON.stringify(plain.stderr.trim()).slice(1, -1))
    expect(exitFailure(coloured(plain))).toEqual(exitFailure(plain))
  })

  test('TASK-57: a watch that stops with a coloured error shows a readable message', async ($, on) => {
    const { fake } = world(on)
    await startSession($, 'terminal', { keepWatch: true })
    fake.watch.pushStderr(`${RESET}${RED}watch broke${RESET}\n`)
    fake.watch.end(1)
    await waitFor(async () => (await viewOf($))?.kind === 'error')
    const ui = await $.ui.mount(paneTarget('terminal'))
    expect(await textsOf(ui)).toContain('The backlog watch stopped (exit code 1). watch broke')
    await ui.unmount()
    await endSession($)
  })
})

testV2('TASK-57 AC 1: a question with control characters raises a clean banner', async ($, on) => {
  const cli = v2Cli()
  const { fake, seen } = world(on, undefined, { cli })
  expect(isV2(cli) && cliProfileOf(cli).major).toBe(2)
  const view = JSON.parse(liveTaskJson('task.BACK-1.json', [], 'BACK-1', cli))
  view.task.questions = [{ index: 1, body: `Which ${RED}colour${RESET}?\x07`, createdAt: '2026-12-18T14:59:00.000Z', answer: null, ...(cli.startsWith('2.0') ? {} : { answers: [] }) }]
  fake.route('task BACK-1 --json', ok(JSON.stringify(view)))
  await startSession($)
  const ui = await $.ui.mount(paneTarget('mobile'))
  expect(await textsOf(ui)).toContain('Which colour?')
  await ui.unmount()
  expect(seen.toasts).toEqual(['BACK-1 needs you: a question — Which colour?'])
})
