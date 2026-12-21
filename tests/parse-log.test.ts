import { expect, test } from 'claude-code/testing'

import { parseLog } from '../hooks/lib/parse-log.ts'
import { json } from './support/fake-backlog.ts'

const notesOf = (name: Parameters<typeof json>[0]): string => JSON.parse(json(name)).task.implementationNotes

test('parseLog: a dated log line is parsed into timestamp, state, step and note', () => {
  const log = parseLog('- [2026-12-18 14:05] blocked · Running tests — CI needs a secret')

  expect(log.entries).toEqual([{ timestamp: '2026-12-18 14:05', state: 'blocked', step: 'Running tests', note: 'CI needs a secret' }])
})

test('parseLog: every state is accepted', () => {
  const states = ['working', 'blocked', 'awaiting-approval', 'done']
  const notes = states.map((state, i) => `- [2026-12-18 10:0${i}] ${state} · Step ${i}`).join('\n')

  expect(parseLog(notes).entries.map(e => e.state)).toEqual([...states].reverse())
})

test('parseLog: a line with an invalid date or time is ignored', () => {
  const notes = [
    '- [2026-12-18 25:61] working · Bad time',
    '- [2026-13-01 10:00] working · Bad month',
    '- [2026-02-30 10:00] working · No such day',
    '- [2026-12-18 24:00] working · Hour 24',
    '- [26-12-18 10:00] working · Short year',
    '- [2026-12-18 10:00] working · Good',
  ].join('\n')

  expect(parseLog(notes).entries.map(e => e.step)).toEqual(['Good'])
})

test('parseLog: a line with no note part has an empty note', () => {
  expect(parseLog('- [2026-12-18 14:07] working · Running tests').entries[0]?.note).toBe('')
})

test('parseLog: hand-written, malformed and unknown-state lines are ignored', () => {
  const notes = [
    'Hand-written: the old form used jQuery.',
    '- [2026-12-18 11:05] thinking · Unknown state',
    '- [2026-12-18 11:05] working Running tests',
    '- [2026-12-18 11:05] working · ',
    '* [2026-12-18 11:05] working · Wrong bullet',
    '  - [2026-12-18 11:05] working · Indented',
    '- [2026-12-18 11:05] Working · Capitalised state',
    '- [2026-12-18 14:07] working · Running tests',
  ].join('\n')

  expect(parseLog(notes).entries).toEqual([{ timestamp: '2026-12-18 14:07', state: 'working', step: 'Running tests', note: '' }])
})

test('parseLog: the recorded notes give only their dated log lines, newest first', () => {
  const log = parseLog(notesOf('task.BACK-1.json'))

  expect(log.entries.map(e => `${e.timestamp} ${e.state} ${e.step}`)).toEqual([
    '2026-12-18 14:07 working Running tests',
    '2026-12-18 14:05 blocked Running tests',
    '2026-12-18 13:20 working Email is validated',
    '2026-12-18 10:40 working Form renders',
    '2026-12-18 09:12 working Reading the auth module',
  ])
})

test('parseLog: at most the 5 newest entries are kept, newest first, across days', () => {
  // TASK-39: newest means last appended, so the file order is the report order.
  const notes = [
    ...Array.from({ length: 6 }, (_, i) => `- [2026-12-18 1${i}:00] working · Step ${i}`),
    '- [2026-12-19 09:00] working · Day two',
  ].join('\n')

  expect(parseLog(notes).entries.map(e => e.step)).toEqual(['Day two', 'Step 5', 'Step 4', 'Step 3', 'Step 2'])
})

test('parseLog: two entries in the same minute keep the later line first', () => {
  const notes = '- [2026-12-18 14:05] blocked · First\n- [2026-12-18 14:05] working · Second'

  expect(parseLog(notes).entries.map(e => e.step)).toEqual(['Second', 'First'])
})

test('parseLog: the newest entry is the current step; with no entries there is none', () => {
  expect(parseLog(notesOf('task.BACK-1.json')).current?.step).toBe('Running tests')
  expect(parseLog('Only a hand-written note.').current).toBeUndefined()
  expect(parseLog(null).current).toBeUndefined()
  expect(parseLog(null).entries).toEqual([])
})

test('parseLog: Windows line endings are accepted', () => {
  expect(parseLog('- [2026-12-18 14:05] working · A — note\r\n- [2026-12-18 14:06] working · B\r\n').entries.map(e => `${e.step}|${e.note}`)).toEqual(['B|', 'A|note'])
})
