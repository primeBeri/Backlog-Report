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
  expect(fake.calls).toEqual([['where.exe', '$PATH:backlog'], ['backlog', '--version'], ['node', SHIM_CLI, '--version']])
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

// TASK-67: which shims the lookup takes. where.exe answers in the order given, the first folder first.
const PROJECT = 'C:\\work\\shop'
const NPM = 'C:\\Users\\me\\AppData\\Roaming\\npm'
const cliIn = (folder: string) => `${folder}\\node_modules\\backlog.md\\cli.js`

/** A machine whose PATH lists these folders, each with a backlog.cmd beside its own cli.js of one version. */
const onPath = (...folders: string[]) => {
  const calls: string[][] = []
  const run = async (argv: readonly string[]) => {
    calls.push([...argv])
    const reply = (stdout: string, exitCode = 0) => ({ exitCode, stdout, stderr: '' })
    // Without the PATH-only form, where.exe looks in the folder it runs in first (seen on Windows 11, 2026-12-28).
    if (argv[0] === 'where.exe') return reply([...(argv[1] === '$PATH:backlog' ? [] : [PROJECT]), ...folders].map(folder => `${folder}\\backlog.cmd\r\n`).join(''))

    return argv.at(-1) === '--version' ? reply('2.1.1\n') : reply('', 1)
  }

  return { run, calls, ran: () => calls.filter(argv => argv[0] === 'node').map(argv => argv[1]) }
}

test('TASK-67: the lookup searches PATH only', async () => {
  const machine = onPath(NPM)
  expect(await findDirectCli(machine.run, undefined, async () => PROJECT)).toEqual(['node', cliIn(NPM)])
  expect(machine.ran()).toEqual([cliIn(NPM)])
})

test('TASK-67: a shim that sits directly in the project folder is passed over, however PATH spells that folder', async () => {
  for (const spelt of [PROJECT, 'c:\\WORK\\Shop', `${PROJECT}\\.`, 'C:/work/shop', 'C:\\work\\other\\..\\shop']) {
    const machine = onPath(spelt, NPM)
    expect(await findDirectCli(machine.run, undefined, async () => PROJECT)).toEqual(['node', cliIn(NPM)])
    expect(machine.ran()).toEqual([cliIn(NPM)])

    const only = onPath(spelt)
    expect(await findDirectCli(only.run, undefined, async () => `${PROJECT}\\`)).toBeUndefined()
    expect(only.ran()).toEqual([])
  }
})

test('TASK-67: an install inside the project that is on PATH still works (node_modules\\.bin)', async () => {
  const bin = `${PROJECT}\\node_modules\\.bin`
  const machine = onPath(bin, NPM)
  expect(await findDirectCli(machine.run, undefined, async () => PROJECT)).toEqual(['node', cliIn(bin)])
})

test('TASK-67: when the project folder is not known, nothing is looked up', async () => {
  const machine = onPath(NPM)
  expect(await findDirectCli(machine.run, undefined, async () => Promise.reject(new Error('no session')))).toBeUndefined()
  expect(machine.ran()).toEqual([])
})
