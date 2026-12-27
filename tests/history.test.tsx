// TASK-35 (FR-11, decision-4 amended): on backlog.md 2.x the elapsed time
// counts from the newest move into In Progress in workflowHistory (UTC to the
// second); with no such entry it falls back to the first log entry of the
// current spell (local minute).
import { expect, test } from 'claude-code/testing'

import { V1_PROFILE } from '../hooks/lib/cli-version.ts'
import { elapsedFor, historyStart, startMs } from '../hooks/lib/elapsed.ts'
import { localMinuteMs } from '../hooks/lib/local-time.ts'
import { toViewModel, type TaskView } from '../hooks/lib/view-model.ts'
import { jsonOf, ok, v2Cli, v2Profile } from './support/fake-backlog.ts'
import { paneTarget, startSession, textsOf, world, testV2 } from './support/session.ts'

type Entry = { at: string; from: string | null; status: string | null }
const entry = (at: string, from: string | null, status: string | null): Entry => ({ at, from, status })

/** 2.0's BACK-1 with a given history and given notes. */
const back1 = (history: Entry[] | undefined, notes: string | null = null) => {
  const view = JSON.parse(jsonOf(v2Cli(), 'task.BACK-1.json')) as { task: Record<string, unknown> }
  if (history === undefined) delete view.task.workflowHistory
  else view.task.workflowHistory = history.map(item => ({ ...item, checked: { ac: [], dod: [] }, unchecked: { ac: [], dod: [] } }))
  view.task.implementationNotes = notes

  return view
}
const pad = (n: number) => String(n).padStart(2, '0')
/** An instant as a log line's local `YYYY-MM-DD HH:MM`. */
const localStamp = (ms: number) => {
  const at = new Date(ms)

  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())} ${pad(at.getHours())}:${pad(at.getMinutes())}`
}

testV2('TASK-35 AC 1: the spell starts at the newest move into In Progress in workflowHistory', () => {
  /** The recorded history's newest entry, the move (or creation) into In Progress. */
  const recordedMove = (name: 'task.BACK-1.json' | 'task.BACK-4.json') => {
    const last = (JSON.parse(jsonOf(v2Cli(), name)) as { task: { workflowHistory: Entry[] } }).task.workflowHistory.at(-1)!
    expect(last.status).toBe('In Progress')
    expect(last.at).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/)

    return last.at
  }
  // Recorded: BACK-1 was created To Do, then moved to In Progress.
  expect((toViewModel(JSON.parse(jsonOf(v2Cli(), 'task.BACK-1.json')), v2Profile()) as TaskView).spellStart).toBe(recordedMove('task.BACK-1.json'))
  // Recorded: BACK-4 was created straight into In Progress (from null).
  expect((toViewModel(JSON.parse(jsonOf(v2Cli(), 'task.BACK-4.json')), v2Profile()) as TaskView).spellStart).toBe(recordedMove('task.BACK-4.json'))

  const history = [
    entry('2026-12-20T09:00:00Z', null, 'To Do'),
    entry('2026-12-20T10:00:00Z', 'To Do', 'In Progress'),
    entry('2026-12-20T11:00:00Z', 'In Progress', 'To Do'),
    entry('2026-12-20T12:00:00Z', 'To Do', 'In Progress'),
    // Checkbox changes and In Progress → In Progress are not moves into it.
    entry('2026-12-20T13:00:00Z', null, null),
    entry('2026-12-20T13:30:00Z', 'In Progress', 'In Progress'),
  ]
  expect(historyStart(history, 'In Progress')).toBe('2026-12-20T12:00:00Z')
  // Over the log rule, which would say 08:00.
  expect((toViewModel(back1(history, '- [2026-12-20 08:00] working · Early'), v2Profile()) as TaskView).spellStart).toBe('2026-12-20T12:00:00Z')
  // The configured status name counts.
  expect(historyStart([entry('2026-12-20T10:00:00Z', 'Ready', 'Doing')], 'Doing')).toBe('2026-12-20T10:00:00Z')
  expect(historyStart([entry('2026-12-20T10:00:00Z', 'Ready', 'Doing')], 'In Progress')).toBeUndefined()
})

testV2('TASK-35 AC 2: with no move into In Progress, elapsed time falls back to the decision-4 rule', () => {
  const notes = '- [2026-12-18 09:12] working · Starting\n- [2026-12-18 10:00] working · Next'
  // A task migrated from 1.x: empty history.
  expect((toViewModel(back1([], notes), v2Profile()) as TaskView).spellStart).toBe('2026-12-18 09:12')
  // No history field at all, or only moves into other statuses.
  expect((toViewModel(back1(undefined, notes), v2Profile()) as TaskView).spellStart).toBe('2026-12-18 09:12')
  expect((toViewModel(back1([entry('2026-12-18T08:00:00Z', null, 'To Do')], notes), v2Profile()) as TaskView).spellStart).toBe('2026-12-18 09:12')
  // An unreadable time does not count.
  expect(historyStart([{ at: 'yesterday', from: 'To Do', status: 'In Progress' }], 'In Progress')).toBeUndefined()
  // schemaVersion 1 never reads a history.
  const v1 = JSON.parse(jsonOf('1.57.4', 'task.BACK-1.json')) as { task: Record<string, unknown> }
  v1.task.workflowHistory = [{ at: '2026-12-18T14:00:00Z', from: 'To Do', status: 'In Progress' }]
  expect((toViewModel(v1, V1_PROFILE) as TaskView).spellStart).toBe('2026-12-18 09:12')
})

testV2('TASK-35 AC 3: UTC history and local log times are compared on one clock, whatever the local offset', () => {
  const moved = '2026-12-20T23:30:00Z'
  const instant = Date.parse(moved)
  // The machine's own offset on that date (0 in London in December, 330 minutes in India, …).
  const offsetMs = new Date(instant).getTimezoneOffset() * 60_000
  // The history time is read as UTC; a log minute is read as local time.
  expect(startMs(moved)).toBe(Date.UTC(2026, 11, 20, 23, 30))
  expect(startMs('2026-12-20 23:30')).toBe(localMinuteMs('2026-12-20 23:30'))
  // The same digits are two different instants unless the offset is 0: the gap is the offset.
  expect((startMs('2026-12-20 23:30') ?? 0) - (startMs(moved) ?? 0)).toBe(offsetMs)
  // The same instant, written each way, gives the same elapsed time.
  const now = instant + 95 * 60_000
  const fromHistory = toViewModel(back1([entry(moved, 'To Do', 'In Progress')]), v2Profile()) as TaskView
  const fromLog = toViewModel(back1([], `- [${localStamp(instant)}] working · Starting`), v2Profile()) as TaskView
  expect(elapsedFor(fromHistory, now, 'In Progress')).toBe('In progress for 1h 35m')
  expect(elapsedFor(fromLog, now, 'In Progress')).toBe('In progress for 1h 35m')
  // A move after midnight UTC on the next calendar day still counts from its instant.
  expect(elapsedFor(toViewModel(back1([entry('2026-12-21T00:10:00Z', 'To Do', 'In Progress')]), v2Profile()) as TaskView, Date.parse('2026-12-21T02:10:00Z'), 'In Progress')).toBe(
    'In progress for 2h 00m',
  )
})

testV2('TASK-35 AC 1: the pane shows the elapsed time from the history on 2.0', async ($, on) => {
  // The mocked clock reads 18 Dec 2026 15:00 local; the move into In Progress was 2 h 30 min before it.
  const moved = new Date(new Date(2026, 11, 18, 12, 30).getTime()).toISOString().replace(/\.\d{3}Z$/, 'Z')
  world(
    on,
    [
      ['task list --json', ok(jsonOf(v2Cli(), 'task-list.one-in-progress.json'))],
      ['task BACK-1 --json', ok(JSON.stringify(back1([entry(moved, 'To Do', 'In Progress')], '- [2026-12-18 14:00] working · Started late')))],
    ],
    { cli: v2Cli() },
  )
  await startSession($)
  const ui = await $.ui.mount(paneTarget('terminal'))
  const texts = await textsOf(ui)
  await ui.unmount()
  expect(texts.filter(text => text.startsWith('In progress for'))).toEqual(['In progress for 2h 30m'])
})
