import { expect, test } from 'claude-code/testing'

import { buildEditArgs } from '../hooks/lib/build-edit-args.ts'
import { parseLogLine } from '../hooks/lib/parse-log.ts'

// 18 Dec 2026, 14:05 local time: the clock is injected so tests do not depend on now.
const now = () => new Date(2026, 11, 18, 14, 5, 59)

test('buildEditArgs: checkAc [3] and state working give one task edit argument array', () => {
  expect(buildEditArgs({ taskId: 'BACK-1', step: 'Running tests', note: 'all green', checkAc: [3], state: 'working' }, now)).toEqual([
    'task', 'edit', 'BACK-1', '--check-ac', '3', '--append-notes', '- [2026-12-18 14:05] working · Running tests — all green',
  ])
})

test('buildEditArgs: with checkAc empty or missing, --check-ac is left out', () => {
  const line = '- [2026-12-18 14:05] blocked · Running tests — CI needs a secret'
  expect(buildEditArgs({ taskId: 'BACK-1', step: 'Running tests', note: 'CI needs a secret', state: 'blocked' }, now)).toEqual(['task', 'edit', 'BACK-1', '--append-notes', line])
  expect(buildEditArgs({ taskId: 'BACK-1', step: 'Running tests', note: 'CI needs a secret', checkAc: [], state: 'blocked' }, now)).toEqual(['task', 'edit', 'BACK-1', '--append-notes', line])
})

test('buildEditArgs: several AC numbers give one --check-ac flag each (1.57.4 reads only the first of "1,3,5")', () => {
  expect(buildEditArgs({ taskId: 'BACK-1', step: 'Done', checkAc: [1, 3, 5], state: 'done' }, now).slice(3, 9)).toEqual(['--check-ac', '1', '--check-ac', '3', '--check-ac', '5'])
})

test('buildEditArgs: without a note the line has no note part', () => {
  expect(buildEditArgs({ taskId: 'BACK-1', step: 'Running tests', state: 'working' }, now).at(-1)).toBe('- [2026-12-18 14:05] working · Running tests')
})

test('buildEditArgs: the local date and time come from the injected clock', () => {
  const morning = () => new Date(2027, 0, 2, 9, 7)
  expect(buildEditArgs({ taskId: 'BACK-1', step: 'Start', state: 'working' }, morning).at(-1)).toBe('- [2027-01-02 09:07] working · Start')
})

test('buildEditArgs: an invalid state, an empty step or a missing taskId is rejected with a clear error', () => {
  expect(() => buildEditArgs({ taskId: 'BACK-1', step: 'x', state: 'thinking' } as never, now)).toThrow(/state must be one of working, blocked, awaiting-approval, done/)
  expect(() => buildEditArgs({ taskId: 'BACK-1', step: '   ', state: 'working' }, now)).toThrow(/step must not be empty/)
  expect(() => buildEditArgs({ step: 'x', state: 'working' } as never, now)).toThrow(/taskId is required/)
  expect(() => buildEditArgs({ taskId: ' ', step: 'x', state: 'working' }, now)).toThrow(/taskId is required/)
})

test('buildEditArgs: AC numbers must be positive whole numbers', () => {
  expect(() => buildEditArgs({ taskId: 'BACK-1', step: 'x', state: 'working', checkAc: [0] }, now)).toThrow(/checkAc/)
  expect(() => buildEditArgs({ taskId: 'BACK-1', step: 'x', state: 'working', checkAc: [1.5] }, now)).toThrow(/checkAc/)
})

test('buildEditArgs: notes with quotes, symbols and line breaks stay one parseable log line', () => {
  const args = buildEditArgs({ taskId: 'BACK-1', step: 'Fix "quoted" $HOME — step', note: "it's done;\nrm -rf / && echo `x`", state: 'working' }, now)
  const line = args.at(-1)!

  expect(line.includes('\n')).toBe(false)
  expect(parseLogLine(line)).toEqual({ timestamp: '2026-12-18 14:05', state: 'working', step: 'Fix "quoted" $HOME - step', note: "it's done; rm -rf / && echo `x`" })
})
