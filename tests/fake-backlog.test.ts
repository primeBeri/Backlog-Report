import { expect, test } from 'claude-code/testing'

import { fakeBacklog, json, ok, recorded } from './support/fake-backlog.ts'

test('the fake backlog CLI replays a recorded fixture and records the argv', async (_, on) => {
  const fake = fakeBacklog(on, [['task list --json', ok(json('task-list.one-in-progress.json'))]])

  const ran = fake.run(['backlog', 'task', 'list', '--json'])

  expect(ran.exitCode).toBe(0)
  expect(JSON.parse(ran.stdout).schemaVersion).toBe(1)
  expect(fake.calls).toEqual([['backlog', 'task', 'list', '--json']])
})

test('the fake backlog CLI replays a recorded failure', async (_, on) => {
  const fake = fakeBacklog(on, [['task list --json', recorded('no-project.task-list')]])

  const ran = fake.run(['backlog', 'task', 'list', '--json'])

  expect(ran.exitCode).toBe(1)
  expect(ran.stderr).toContain('No Backlog.md project found')
})

test('the fake backlog CLI accepts any task edit and records it', async (_, on) => {
  const fake = fakeBacklog(on)

  expect(fake.run(['backlog', 'task', 'edit', 'BACK-1', '--check-ac', '3']).stdout).toBe('Updated task BACK-1\n')
  expect(fake.edits()).toEqual([['backlog', 'task', 'edit', 'BACK-1', '--check-ac', '3']])
})

test('a missing backlog fails to start, as the engine reports it', async (_, on) => {
  const fake = fakeBacklog(on)
  fake.missing = true

  expect(() => fake.run(['backlog', 'task', 'list', '--json'])).toThrow(/failed to start: ENOENT/)
})

test('the fake backlog CLI streams the watch in the pieces the test sends', async (_, on) => {
  const fake = fakeBacklog(on)
  fake.watch.push('{"a":')
  fake.watch.push('1}')
  fake.watch.end(0)

  const pieces: string[] = []
  const stream = fake.spawn(['backlog', 'task', 'list', '--json', '--watch'])
  for (let piece = await stream.next(); !piece.done; piece = await stream.next()) pieces.push(piece.value)

  expect(pieces).toEqual(['{"a":', '1}'])
  expect(fake.watch.starts).toBe(1)
})
