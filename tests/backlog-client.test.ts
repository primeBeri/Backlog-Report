import { expect, test } from 'claude-code/testing'

import { createBacklogClient } from '../hooks/lib/backlog-client.ts'
import { fakeBacklog, json, ok, recorded } from './support/fake-backlog.ts'

const clientOver = (fake: ReturnType<typeof fakeBacklog>) => createBacklogClient(async argv => fake.run(argv))

test('backlog client: getTask runs `backlog task <id> --json` and returns parsed JSON', async (_, on) => {
  const fake = fakeBacklog(on, [['task BACK-1 --json', ok(json('task.BACK-1.json'))]])

  const got = await clientOver(fake).getTask('BACK-1')

  expect(got.ok && (got.value as { task: { id: string } }).task.id).toBe('BACK-1')
  expect(fake.calls).toEqual([['backlog', 'task', 'BACK-1', '--json']])
})

test('backlog client: listTasks runs `backlog task list --json` and returns parsed JSON', async (_, on) => {
  const fake = fakeBacklog(on, [['task list --json', ok(json('task-list.several-in-progress.json'))]])

  const got = await clientOver(fake).listTasks()

  expect(got.ok && (got.value as { tasks: unknown[] }).tasks.length).toBe(3)
  expect(fake.calls).toEqual([['backlog', 'task', 'list', '--json']])
})

test('backlog client: edit runs `backlog task edit ...` and returns the CLI output', async (_, on) => {
  const fake = fakeBacklog(on)

  const got = await clientOver(fake).edit(['task', 'edit', 'BACK-1', '--check-ac', '3'])

  expect(got).toEqual({ ok: true, value: 'Updated task BACK-1\n' })
  expect(fake.edits()).toEqual([['backlog', 'task', 'edit', 'BACK-1', '--check-ac', '3']])
})

test('backlog client: a missing backlog executable is a CLI-missing error', async (_, on) => {
  const fake = fakeBacklog(on)
  fake.missing = true

  const got = await clientOver(fake).listTasks()

  expect(got.ok === false && got.error.code).toBe('cli-missing')
})

test('backlog client: running outside a Backlog.md project is a no-project error', async (_, on) => {
  const fake = fakeBacklog(on, [['task list --json', recorded('no-project.task-list')], ['task BACK-1 --json', recorded('no-project.task')]])
  const client = clientOver(fake)

  for (const got of [await client.listTasks(), await client.getTask('BACK-1')]) {
    expect(got.ok === false && got.error.code).toBe('no-project')
    expect(got.ok === false && got.error.message).toContain('No Backlog.md project found')
  }
})

test('backlog client: any other non-zero exit keeps its stderr intact', async (_, on) => {
  const refusal = recorded('edit.check-ac-out-of-range')
  const fake = fakeBacklog(on, [['task edit BACK-1 --check-ac 9', refusal], ['task BACK-99 --json', recorded('task.unknown')]])
  const client = clientOver(fake)

  const edited = await client.edit(['task', 'edit', 'BACK-1', '--check-ac', '9'])
  expect(edited).toEqual({ ok: false, error: { code: 'failed', message: refusal.stderr.trim(), stderr: refusal.stderr, exitCode: 1 } })

  const missingTask = await client.getTask('BACK-99')
  expect(missingTask.ok === false && missingTask.error.stderr).toContain('Task BACK-99 not found')
})

test('backlog client: output that is not JSON is a failed error, not a crash', async (_, on) => {
  const fake = fakeBacklog(on, [['task list --json', ok('not json')]])

  const got = await clientOver(fake).listTasks()

  expect(got.ok === false && got.error.code).toBe('failed')
})

test('backlog client: any other failure to run is reported as failed with its text', async () => {
  const client = createBacklogClient(async () => {
    throw new Error('$.process.run(backlog) failed: EPERM: operation not permitted')
  })

  const got = await client.listTasks()
  expect(got.ok === false && got.error).toEqual({ code: 'failed', message: '$.process.run(backlog) failed: EPERM: operation not permitted' })
})

test('TASK-29 AC 4: reads ask for a 20 s timeout, and a read the engine kills at it is reported as timeout', async () => {
  const inits: unknown[] = []
  const client = createBacklogClient(async (argv, init) => {
    inits.push(init)
    throw new Error(`$.process.run(${argv[0]}) timed out after 10000 ms: the command was still running`)
  })

  const got = await client.listTasks()
  expect(got.ok === false && got.error).toEqual({ code: 'timeout', message: 'backlog task list --json did not answer within 20 seconds.' })
  await client.getTask('BACK-1')
  await client.edit(['task', 'edit', 'BACK-1', '--append-notes', 'x'])
  // Reads take 20 s (TASK-60); an edit keeps the engine's default, so a slow write is never cut off part way.
  expect(inits).toEqual([{ timeoutMs: 20_000 }, { timeoutMs: 20_000 }, undefined])
})
