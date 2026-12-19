import { expect, test } from 'claude-code/testing'

import { createBacklogClient } from '../hooks/lib/backlog-client.ts'
import { CMD_LINE_END, findDirectCli } from '../hooks/lib/direct-cli.ts'
import { fakeBacklog, SHIM_CLI } from './support/fake-backlog.ts'

const runOver = (fake: ReturnType<typeof fakeBacklog>) => async (argv: readonly string[]) => fake.run(argv)

test('direct CLI: the engine\'s cmd.exe line-end refusal is recognised', () => {
  expect(CMD_LINE_END.test('backlog-report: $.process.run(backlog) failed to start: EINVAL: a line end or Ctrl-Z cannot go through cmd.exe')).toBe(true)
  expect(CMD_LINE_END.test('ENOENT: Command not found')).toBe(false)
})

test('direct CLI: behind an npm .cmd shim, node and the shim\'s own cli.js are found and checked against backlog --version', async (_, on) => {
  const fake = fakeBacklog(on)
  fake.cmdShim = true

  expect(await findDirectCli(runOver(fake))).toEqual(['node', SHIM_CLI])
  expect(fake.calls).toEqual([['where.exe', 'backlog'], ['backlog', '--version'], ['node', SHIM_CLI, '--version']])
})

test('direct CLI: nothing is found when there is no .cmd shim or the versions differ', async (_, on) => {
  const noShim = fakeBacklog(on)
  noShim.route('--version', { exitCode: 0, stdout: '1.57.4\n', stderr: '' })
  expect(await findDirectCli(runOver(noShim))).toBeUndefined()

  const other = fakeBacklog(on)
  other.cmdShim = true
  other.route(args => args[0] === '--version' && other.calls.at(-1)?.[0] === 'node', { exitCode: 0, stdout: '2.0.0\n', stderr: '' })
  expect(await findDirectCli(runOver(other))).toBeUndefined()
})

test('direct CLI: the client sends a multi-line edit through node only after the shim refuses it, and reads stay on backlog', async (_, on) => {
  const fake = fakeBacklog(on)
  fake.cmdShim = true
  const client = createBacklogClient(runOver(fake), { direct: () => findDirectCli(runOver(fake)) })

  expect((await client.edit(['task', 'edit', 'BACK-1', '--append-notes', 'one line'])).ok).toBe(true)
  expect((await client.edit(['task', 'edit', 'BACK-1', '--notes', 'line 1\nline 2'])).ok).toBe(true)

  expect(fake.calls[0]).toEqual(['backlog', 'task', 'edit', 'BACK-1', '--append-notes', 'one line'])
  expect(fake.calls.at(-1)).toEqual(['node', SHIM_CLI, 'task', 'edit', 'BACK-1', '--notes', 'line 1\nline 2'])
})

test('direct CLI: with no direct CLI found the refusal comes back as a failure, nothing written', async (_, on) => {
  const fake = fakeBacklog(on)
  fake.cmdShim = true
  const client = createBacklogClient(runOver(fake), { direct: async () => undefined })

  const got = await client.edit(['task', 'edit', 'BACK-1', '--notes', 'a\nb'])
  expect(got.ok).toBe(false)
  expect(got.ok ? '' : got.error.message).toMatch(/line end or Ctrl-Z cannot go through cmd\.exe/)
  expect(fake.calls).toEqual([['backlog', 'task', 'edit', 'BACK-1', '--notes', 'a\nb']])
  expect(fake.edits()).toEqual([])
})
