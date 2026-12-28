// TASK-39: report log parsing edge cases from the review (CC-6, CC-7, CC-10).
import { expect, test } from 'claude-code/testing'

import { buildEditArgs } from '../hooks/lib/build-edit-args.ts'
import { logDigest, planCollapse, splitNotes } from '../hooks/lib/collapse.ts'
import { V1_PROFILE } from '../hooks/lib/cli-version.ts'
import { allLogEntries, fencedLines, parseLog, parseLogLine } from '../hooks/lib/parse-log.ts'
import { liveTaskJson } from './support/fake-backlog.ts'

const now = () => new Date(2026, 11, 18, 14, 5)
const stepNote = (line: string) => {
  const entry = parseLogLine(line)
  return entry ? `${entry.step}|${entry.note}` : undefined
}

// AC 1

test('TASK-39 AC 1: a step that ends in an em dash keeps it, and what follows the separator is the note', () => {
  expect(stepNote('- [2026-12-18 14:05] working · Compare A — — all green')).toBe('Compare A —|all green')
  expect(stepNote('- [2026-12-18 14:05] working · Compare A —')).toBe('Compare A —|')
  expect(stepNote('- [2026-12-18 14:05] working · Compare A — —')).toBe('Compare A — —|')
})

test('TASK-39 AC 1: with two em dash separators the step ends at the first and the note keeps the second', () => {
  expect(stepNote('- [2026-12-18 14:05] working · Running tests — 3 failed — retrying')).toBe('Running tests|3 failed — retrying')
  expect(stepNote('- [2026-12-18 14:05] working · Compare A — — B — C')).toBe('Compare A —|B — C')
})

test('TASK-39 AC 1: report_progress writes a line that parses back into the step and note it was given', () => {
  const cases: [string, string, string, string][] = [
    // step, note, expected step, expected note
    ['Compare A —', 'all green', 'Compare A -', 'all green'],
    ['A — — B', 'x', 'A - - B', 'x'],
    ['— Leading', '', '- Leading', ''],
    ['Step', '— starts with a dash', 'Step', '- starts with a dash'],
    ['Step', 'one — two — three', 'Step', 'one — two — three'],
    ['Range 1—3', 'em—dash inside words', 'Range 1—3', 'em—dash inside words'],
  ]
  for (const [step, note, wantStep, wantNote] of cases) {
    const line = buildEditArgs({ taskId: 'BACK-1', step, note, state: 'working' }, now).at(-1)!
    expect(stepNote(line)).toBe(`${wantStep}|${wantNote}`)
  }
})

// AC 2

test('TASK-39 AC 2: the last appended log line is the current entry, even when its clock time is earlier (DST fall-back, clock skew)', () => {
  const notes = ['- [2026-10-25 01:50] working · First pass', '- [2026-10-25 01:55] blocked · Needs a secret — add TEST_DB_URL', '- [2026-10-25 01:10] working · Secret added, running again'].join('\n')
  const log = parseLog(notes)

  expect(log.current?.step).toBe('Secret added, running again')
  expect(log.current?.state).toBe('working')
  expect(log.entries.map(e => e.step)).toEqual(['Secret added, running again', 'Needs a secret', 'First pass'])
})

test('TASK-39 AC 2: a later line with a skewed-back clock clears a blocked banner', () => {
  const notes = ['- [2026-12-18 14:05] blocked · Waiting — approve the plan', '- [2026-12-18 13:59] working · Approved, building'].join('\n')

  expect(parseLog(notes).current?.state).toBe('working')
})

// AC 3

const FENCED = [
  'Example of the format:',
  '```text',
  '- [2026-12-18 09:00] working · Inside a backtick fence',
  '```',
  '~~~',
  '- [2026-12-18 09:01] blocked · Inside a tilde fence — not a blocker',
  '~~~',
  '- [2026-12-18 10:00] working · Real entry',
  '   ````md',
  '- [2026-12-18 09:02] working · Inside an indented four-backtick fence',
  '```',
  '- [2026-12-18 09:03] working · A shorter fence does not close it',
  '````',
  '- [2026-12-18 10:05] working · Second real entry',
].join('\n')

test('TASK-39 AC 3: log-format lines inside code fences are not parsed', () => {
  expect(parseLog(FENCED).entries.map(e => e.step)).toEqual(['Second real entry', 'Real entry'])
  // Changed by TASK-59 AC 2: a fence that is never closed hides nothing.
  expect(allLogEntries('```\n- [2026-12-18 09:00] working · In a fence never closed').map(e => e.step)).toEqual(['In a fence never closed'])
})

test('TASK-39 AC 3: fencedLines marks the fence lines and everything between them', () => {
  expect(fencedLines(['a', '```js', 'b', '```', 'c', '~~~~', '```', 'd'])).toEqual([false, true, true, true, false, false, false, false])
  expect(fencedLines(['~~~~', '```', 'd', '~~~~~'])).toEqual([true, true, true, true])
})

test('TASK-39 AC 3: the collapse keeps log-format lines inside code fences as they are', () => {
  const { kept, entries } = splitNotes(FENCED)

  expect(entries.map(e => e.step)).toEqual(['Real entry', 'Second real entry'])
  expect(kept).toBe(FENCED.split('\n').filter(line => !line.endsWith('Real entry') && !line.endsWith('Second real entry')).join('\n'))
})

// AC 4

const DONE_FIXTURE = 'task.BACK-1.done.json'
const firstCollapse = () => planCollapse(JSON.parse(liveTaskJson(DONE_FIXTURE, [], 'BACK-1', '1.57.4')), V1_PROFILE)!

test('TASK-39 AC 4: the first digest keeps its v0.3 heading', () => {
  expect(firstCollapse().args.at(-1)!.split('\n')[0]).toBe('Report log, collapsed by backlog-report: 5 reports from 2026-12-18 09:12 to 2026-12-18 14:07.')
})

test('TASK-39 AC 4: a task reopened and finished again gets a labelled second digest, and a third gets its own number', () => {
  const first = ['backlog', ...firstCollapse().args]
  const reopened = ['backlog', 'task', 'edit', 'BACK-1', '--append-notes', '- [2026-12-19 09:00] working · Fixing a regression — reopened']
  const second = planCollapse(JSON.parse(liveTaskJson(DONE_FIXTURE, [first, reopened], 'BACK-1', '1.57.4')), V1_PROFILE)!
  const secondDigest = second.args.at(-1)!

  expect(secondDigest.split('\n')[0]).toBe('Report log 2 (after the task was reopened), collapsed by backlog-report: 1 report at 2026-12-19 09:00.')
  expect(secondDigest).toBe(logDigest(allLogEntries('- [2026-12-19 09:00] working · Fixing a regression — reopened'), 1))

  const again = ['backlog', 'task', 'edit', 'BACK-1', '--append-notes', '- [2026-12-20 09:00] working · Once more']
  const third = planCollapse(JSON.parse(liveTaskJson(DONE_FIXTURE, [first, reopened, ['backlog', ...second.args], again], 'BACK-1', '1.57.4')), V1_PROFILE)!
  expect(third.args.at(-1)!.split('\n')[0]).toBe('Report log 3 (after the task was reopened), collapsed by backlog-report: 1 report at 2026-12-20 09:00.')
})

test('TASK-39 AC 4: a hand-written final summary with no digest does not count as one', () => {
  expect(logDigest(allLogEntries('- [2026-12-19 09:00] working · Only'), 0).split('\n')[0]).toBe('Report log, collapsed by backlog-report: 1 report at 2026-12-19 09:00.')
})
