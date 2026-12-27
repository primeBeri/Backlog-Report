import { expect, test } from 'claude-code/testing'

import { fakeBacklog, json, ok, recorded, v2Cli } from './support/fake-backlog.ts'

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

// TASK-31: the fake behaves as either recorded CLI version.
import { endSession, paneTarget, startSession, textsOf, waitFor, world, testV2 } from './support/session.ts'
import { createFakeBacklog, fixture as fixtureOf, jsonOf, liveTaskJson } from './support/fake-backlog.ts'

const view = (text: string) => (JSON.parse(text) as { task: { status: string; acceptanceCriteria: { checked: boolean }[]; implementationNotes: string | null } }).task

testV2('TASK-31 AC 4: each fake answers --version with its own version', async (_, on) => {
  expect(createFakeBacklog('1.57.4')(on).run(['backlog', '--version']).stdout).toBe('1.57.4\n')
  expect(createFakeBacklog(v2Cli())(on).run(['backlog', '--version']).stdout).toBe(`${v2Cli()}\n`)
})

testV2('TASK-31 AC 4: a comma list in --check-ac checks every index on 2.0 and only the first on 1.57.4', async (_, on) => {
  for (const [version, checked] of [['1.57.4', 3], ['2.0.0', 4], ['2.0.6', 4], ['2.1.0', 4]] as const) {
    const fake = createFakeBacklog(version)(on)
    fake.liveTask('BACK-1', 'task.BACK-1.json')
    fake.run(['backlog', 'task', 'edit', 'BACK-1', '--check-ac', '3,4'])
    expect(view(fake.run(['backlog', 'task', 'BACK-1', '--json']).stdout).acceptanceCriteria.filter(ac => ac.checked).length).toBe(checked)
  }
})

testV2('TASK-31 AC 4: 2.0 refuses Done while AC are open, with its recorded words; 1.57.4 accepts it', async (_, on) => {
  const v2 = createFakeBacklog(v2Cli())(on)
  v2.liveTask('BACK-1', 'task.BACK-1.json')
  const refused = v2.run(['backlog', 'task', 'edit', 'BACK-1', '-s', 'Done'])
  expect(refused.exitCode).toBe(1)
  expect(refused.stderr).toBe(fixtureOf('edit.done-with-open-ac.stderr', v2Cli()))
  expect(view(v2.run(['backlog', 'task', 'BACK-1', '--json']).stdout).status).toBe('In Progress')
  // With every AC checked in the same edit, or --force, the move lands.
  expect(v2.run(['backlog', 'task', 'edit', 'BACK-1', '--check-ac', '3', '--check-ac', '4', '--check-ac', '5', '-s', 'Done']).exitCode).toBe(0)
  expect(view(v2.run(['backlog', 'task', 'BACK-1', '--json']).stdout).status).toBe('Done')

  const v1 = createFakeBacklog('1.57.4')(on)
  v1.liveTask('BACK-1', 'task.BACK-1.json')
  expect(v1.run(['backlog', 'task', 'edit', 'BACK-1', '-s', 'Done']).exitCode).toBe(0)
})

testV2('TASK-31 AC 4: the 2.0 lock refusal, and lock() is refused on the 1.57.4 fake', async (_, on) => {
  const v2 = createFakeBacklog(v2Cli())(on)
  v2.lock(1)
  const refused = v2.run(['backlog', 'task', 'edit', 'BACK-7', '--append-notes', 'x'])
  expect(refused.exitCode).toBe(1)
  expect(refused.stderr).toBe('Edit failed: BACK-7 is being modified by another process; retry if appropriate.\nNo changes were applied.\n')
  expect(v2.run(['backlog', 'task', 'edit', 'BACK-7', '--append-notes', 'x']).exitCode).toBe(0)
  expect(() => createFakeBacklog('1.57.4')(on).lock()).toThrow(/no file lock/)
})

testV2('TASK-31 AC 4: unknown flags are refused as each CLI words it, and a global --project is refused by 1.57.4', async (_, on) => {
  const v1 = createFakeBacklog('1.57.4')(on)
  expect(v1.run(['backlog', 'task', 'edit', 'BACK-1', '--force', '-s', 'Done']).stderr).toContain("error: unknown option '--force'")
  // A value that starts with "-" is a value, not a flag.
  expect(v1.run(['backlog', 'task', 'edit', 'BACK-1', '--append-notes', '- [2026-12-18 15:00] working · x']).exitCode).toBe(0)
  expect(v1.run(['backlog', '--project', 'shop', 'task', 'list', '--json'])).toEqual({ exitCode: 1, stdout: '', stderr: fixtureOf('global.unknown-option.stderr') })

  const v2 = createFakeBacklog(v2Cli())(on)
  expect(v2.run(['backlog', 'task', 'edit', 'BACK-1', '--project', 'shop']).stderr).toContain("error: unknown option '--project'")
  expect(v2.run(['backlog', 'task', 'edit', 'BACK-1', '--force', '--append-notes', 'x']).exitCode).toBe(0)
})

testV2('TASK-31: on 2.0 a live task is kept per project, read and edited with --project before task', async (_, on) => {
  const v2 = createFakeBacklog(v2Cli())(on)
  v2.liveTask('BACK-1', 'workspace.shop.task.BACK-1.json', 'shop')
  v2.run(['backlog', '--project', 'shop', 'task', 'edit', 'BACK-1', '--append-notes', '- [2026-12-18 15:00] working · Shop'])
  v2.run(['backlog', '--project', '.', 'task', 'edit', 'BACK-1', '--append-notes', '- [2026-12-18 15:00] working · Root'])
  const notes = view(v2.run(['backlog', '--project', 'shop', 'task', 'BACK-1', '--json']).stdout).implementationNotes ?? ''
  expect(notes).toContain('Shop')
  expect(notes).not.toContain('Root')
  expect(view(liveTaskJson('workspace.shop.task.BACK-1.json', v2.applied(), 'BACK-1', v2Cli(), 'shop')).implementationNotes).toBe(notes)
  expect(JSON.parse(jsonOf(v2Cli(), 'workspace.root.task-list.json')).tasks.map((t: { project: string }) => t.project)).toEqual(['.', '.', 'shop'])
})

testV2('TASK-51 AC 4: the recorded workspace has shop\'s BACK-1 created later than the root\'s, as the selection tests rely on', () => {
  const tasks = (JSON.parse(jsonOf(v2Cli(), 'workspace.root.task-list.json')) as { tasks: { id: string; project: string; createdAt: string }[] }).tasks
  const created = (project: string) => Date.parse(tasks.find(task => task.id === 'BACK-1' && task.project === project)!.createdAt)
  expect(created('shop')).toBeGreaterThan(created('.'))
})

testV2('TASK-31 AC 5: the fake watch pushes stderr text: the mod reads it as the watch\'s stderr', async ($, on) => {
  const { fake } = world(on, undefined, { cli: v2Cli() })
  await startSession($, 'terminal', { keepWatch: true })
  fake.watch.pushStderr(fixtureOf('accidental.watch.stderr', v2Cli()).split('\n')[0] + '\n')
  fake.watch.end(1)
  const ui = await $.ui.mount(paneTarget('terminal'))
  await waitFor(async () => (await textsOf(ui))[0] === 'Live updates stopped')
  expect((await textsOf(ui)).join('\n')).toContain('Cannot read project src.')
  await ui.unmount()
  await endSession($)
})
