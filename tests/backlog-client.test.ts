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
    throw new Error('$.process.run(backlog) timed out after 30000 ms')
  })

  const got = await client.listTasks()
  expect(got.ok === false && got.error).toEqual({ code: 'failed', message: '$.process.run(backlog) timed out after 30000 ms' })
})
