// TASK-34 (FR-15, decision-9 D5): an unanswered backlog.md 2.x task question
// raises Needs you, read-only, from the task JSON the pane already reads.
import { expect, test } from 'claude-code/testing'

import { V1_PROFILE } from '../hooks/lib/cli-version.ts'
import { needsYouChange } from '../hooks/lib/needs-you.ts'
import { statusLine } from '../hooks/lib/status-line.ts'
import { FEEDBACK_REASON, toViewModel, type TaskView } from '../hooks/lib/view-model.ts'
import { cliProfileOf, jsonOf, ok, v2Cli, v2Profile } from './support/fake-backlog.ts'
import { endSession, paneTarget, settleStartup, sleep, textsOf, waitFor, world, testV2 } from './support/session.ts'

type BACK4 = 'task.BACK-4.json' | 'task.BACK-4.question.json' | 'task.BACK-4.two-questions.json' | 'task.BACK-4.one-answered.json' | 'task.BACK-4.answered.json'
const vm4 = (name: BACK4) => toViewModel(JSON.parse(jsonOf(v2Cli(), name)), v2Profile()) as TaskView
const Q1 = 'Which columns should this export include?'
const Q2 = 'Should dates be in UTC?'

/** BACK-4's JSON with notes holding a log line at a local minute (the log's own time format). */
const withLog = (name: BACK4, line: string) => {
  const view = JSON.parse(jsonOf(v2Cli(), name)) as { task: { implementationNotes: string | null } }
  view.task.implementationNotes = line

  return toViewModel(view, v2Profile()) as TaskView
}
const local = (iso: string) => {
  const at = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')

  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())} ${pad(at.getHours())}:${pad(at.getMinutes())}`
}

testV2('TASK-34 AC 1: an unanswered question raises Needs you, with the oldest unanswered question as the reason', () => {
  expect(vm4('task.BACK-4.json').needsYou).toBeNull()
  expect(vm4('task.BACK-4.question.json').needsYou).toEqual({ state: 'question', reason: Q1, question: 1 })
  expect(vm4('task.BACK-4.two-questions.json').needsYou).toEqual({ state: 'question', reason: Q1, question: 1 })
  // Once #1 is answered, #2 is the oldest unanswered one.
  expect(vm4('task.BACK-4.one-answered.json').needsYou).toEqual({ state: 'question', reason: Q2, question: 2 })
  // needsFeedback with no open question still asks for the user.
  const flagged = JSON.parse(jsonOf(v2Cli(), 'task.BACK-4.json')) as { task: { needsFeedback: boolean } }
  flagged.task.needsFeedback = true
  expect((toViewModel(flagged, v2Profile()) as TaskView).needsYou).toEqual({ state: 'question', reason: FEEDBACK_REASON, question: 0 })
})

testV2('TASK-34 AC 1: one toast per question, and the status marker', () => {
  const asked = { kind: 'task' as const, vm: vm4('task.BACK-4.two-questions.json') }
  const first = needsYouChange(null, asked)
  expect(first.toast).toBe(`BACK-4 needs you: a question — ${Q1}`)
  expect(first.status).toBe(`Needs you · BACK-4 · ${Q1}`)
  expect(statusLine(asked)).toBe(`Needs you · BACK-4 · ${Q1}`)
  // The same question again: no second toast.
  expect(needsYouChange(first.next, asked).toast).toBeUndefined()
  // The next question: its own toast.
  const next = needsYouChange(first.next, { kind: 'task', vm: vm4('task.BACK-4.one-answered.json') })
  expect(next.toast).toBe(`BACK-4 needs you: a question — ${Q2}`)
})

testV2('TASK-34 AC 2: answering every question clears the banner and the marker', () => {
  const answered = { kind: 'task' as const, vm: vm4('task.BACK-4.answered.json') }
  expect(answered.vm.needsYou).toBeNull()
  const before = needsYouChange(null, { kind: 'task', vm: vm4('task.BACK-4.question.json') })
  expect(needsYouChange(before.next, answered)).toEqual({ next: null, status: null })
})

testV2('TASK-34 AC 3: a log blocker and a question show one banner with the newer reason', () => {
  const asked = Date.parse((JSON.parse(jsonOf(v2Cli(), 'task.BACK-4.question.json')) as { task: { questions: { createdAt: string }[] } }).task.questions[0]!.createdAt)
  const older = withLog('task.BACK-4.question.json', `- [${local(new Date(asked - 3_600_000).toISOString())}] blocked · Waiting on the API — need a token`)
  expect(older.needsYou).toEqual({ state: 'question', reason: Q1, question: 1 })
  const newer = withLog('task.BACK-4.question.json', `- [${local(new Date(asked + 3_600_000).toISOString())}] blocked · Waiting on the API — need a token`)
  expect(newer.needsYou).toEqual({ state: 'blocked', reason: 'need a token' })
  // With the question answered, the blocker alone.
  expect(withLog('task.BACK-4.answered.json', `- [${local(new Date(asked - 3_600_000).toISOString())}] blocked · Waiting — need a token`).needsYou).toEqual({ state: 'blocked', reason: 'need a token' })
})

test('TASK-53 AC 3: a question is open until its first answer, in answer (2.0.x) or answers (2.1.0)', () => {
  const answer = { index: 1, body: 'Yes.', createdAt: '2026-12-27T10:00:00Z', author: null }
  const cases = [
    ['2.0.6', {}, true],
    ['2.0.6', { answer: null }, true],
    ['2.0.6', { answer }, false],
    ['2.1.0', { answers: [] }, true],
    ['2.1.0', { answers: [answer] }, false],
    ['2.1.0', { answers: [answer, { ...answer, index: 2 }] }, false],
    ['2.1.1', { answers: [] }, true],
    ['2.1.1', { answers: [answer] }, false],
  ] as const
  for (const [version, given, open] of cases) {
    const view = JSON.parse(jsonOf(version, 'task.BACK-4.json')) as { task: Record<string, unknown> }
    view.task.questions = [{ index: 1, body: Q1, createdAt: '2026-12-27T09:00:00Z', author: null, ...given }]
    const { needsYou } = toViewModel(view, cliProfileOf(version)) as TaskView
    expect(needsYou).toEqual(open ? { state: 'question', reason: Q1, question: 1 } : null)
  }
})

test('TASK-34 AC 5: schemaVersion 1 reads no questions (1.57.4 has none) and behaves as before', () => {
  // A schema-1 task with a questions field, as if one appeared, is not read on 1.x.
  const v1 = JSON.parse(jsonOf('1.57.4', 'task.BACK-1.json')) as { task: Record<string, unknown> }
  v1.task.questions = [{ index: 1, body: 'Ignored?', createdAt: '2026-12-18T10:00:00Z', answer: null }]
  v1.task.needsFeedback = true
  expect((toViewModel(v1, V1_PROFILE) as TaskView).needsYou).toBeNull()
  expect('questions' in (JSON.parse(jsonOf('1.57.4', 'task.BACK-1.json')) as { task: object }).task).toBe(false)
})

testV2('TASK-34 AC 1, AC 2 and AC 4: through the mod, a question raises the banner, toast and marker; answering clears them; no extra calls, no writes', async ($, on) => {
  const { fake, seen } = world(
    on,
    [
      ['task list --json', ok(jsonOf(v2Cli(), 'task-list.needs-feedback.json'))],
      ['task BACK-4 --json', ok(jsonOf(v2Cli(), 'task.BACK-4.question.json'))],
    ],
    { cli: v2Cli() },
  )
  await $.session.start({ cwd: '/project', surface: 'terminal', isInteractive: true } as never)
  await settleStartup($)

  const ui = await $.ui.mount(paneTarget('terminal'))
  const texts = await textsOf(ui)
  await ui.unmount()
  expect(texts.slice(0, 2)).toEqual(['Needs you · Question', Q1])
  await waitFor(() => seen.toasts.length > 0)
  expect(seen.toasts).toEqual([`BACK-4 needs you: a question — ${Q1}`])
  expect(seen.statuses.at(-1)).toBe(`Needs you · BACK-4 · ${Q1}`)

  // The question is answered (with `backlog task answer`, outside the mod); the watch shows the change.
  fake.route('task BACK-4 --json', ok(jsonOf(v2Cli(), 'task.BACK-4.answered.json')))
  fake.watch.push(jsonOf(v2Cli(), 'task-list.questions-answered.json'))
  await waitFor(() => seen.statuses.at(-1) !== `Needs you · BACK-4 · ${Q1}`)
  await sleep(50)
  await endSession($)
  expect(seen.statuses.at(-1)).toBe('BACK-4 · 0/2 AC')
  expect(seen.toasts.length).toBe(1)

  // AC 4: only the reads a refresh always makes (list, then the task), and no edit.
  const reads = fake.calls.filter(argv => argv[0] === 'backlog' && argv[1] !== '--version').map(argv => argv.slice(1).join(' '))
  expect(new Set(reads)).toEqual(new Set(['task list --json', 'task BACK-4 --json', 'task list --json --watch']))
  expect(reads.filter(line => line === 'task BACK-4 --json').length).toBe(2)
  expect(fake.edits()).toEqual([])
})
