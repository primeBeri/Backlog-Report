// TASK-41: find backlog.md's cli.js behind a .cmd shim that is not in the npm
// global layout (pnpm, Volta, local installs), and do not cache a failed lookup.
import { expect, test } from 'claude-code/testing'

import { cliPathsInShim, createDirectCliCache, findDirectCli } from '../hooks/lib/direct-cli.ts'

// The npm shim, as written by npm's cmd-shim for backlog.md 2.0.3 (read from this machine, 2026-12-20).
const NPM_SHIM = [
  '@ECHO off',
  'GOTO start',
  ':find_dp0',
  'SET dp0=%~dp0',
  'EXIT /b',
  ':start',
  'SETLOCAL',
  'CALL :find_dp0',
  '',
  'IF EXIST "%dp0%\\node.exe" (',
  '  SET "_prog=%dp0%\\node.exe"',
  ') ELSE (',
  '  SET "_prog=node"',
  ')',
  '',
  'endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & set PATHEXT=%PATHEXT:;.JS;=;% & "%_prog%"  "%dp0%\\node_modules\\backlog.md\\cli.js" %*',
].join('\r\n')

// pnpm's shim, from the template in @zkochan/cmd-shim's generateCmdShim (bundled in pnpm 10's dist):
// node's own path as the program, the target relative to the shim (%~dp0\...) and NODE_PATH set.
const PNPM_SHIM = [
  '@SETLOCAL',
  '@IF NOT DEFINED NODE_PATH (',
  '  @SET "NODE_PATH=C:\\Users\\me\\AppData\\Local\\pnpm\\global\\5\\.pnpm\\backlog.md@2.0.3\\node_modules\\backlog.md\\node_modules;C:\\Users\\me\\AppData\\Local\\pnpm\\global\\5\\.pnpm\\node_modules"',
  ') ELSE (',
  '  @SET "NODE_PATH=C:\\Users\\me\\AppData\\Local\\pnpm\\global\\5\\.pnpm\\backlog.md@2.0.3\\node_modules\\backlog.md\\node_modules;%NODE_PATH%"',
  ')',
  '@"C:\\Program Files\\nodejs\\node.exe"  "%~dp0\\global\\5\\.pnpm\\backlog.md@2.0.3\\node_modules\\backlog.md\\cli.js" %*',
].join('\r\n')
const PNPM_DIR = 'C:\\Users\\me\\AppData\\Local\\pnpm'
const PNPM_CLI = 'C:\\Users\\me\\AppData\\Local\\pnpm\\global\\5\\.pnpm\\backlog.md@2.0.3\\node_modules\\backlog.md\\cli.js'

// The same template with an absolute target and the @IF EXIST "%~dp0\node.exe" form.
const PNPM_ABSOLUTE_SHIM = [
  '@SETLOCAL',
  '@IF EXIST "%~dp0\\node.exe" (',
  '  "%~dp0\\node.exe"  "D:\\tools\\pnpm-store\\backlog.md\\cli.js" %*',
  ') ELSE (',
  '  @SET PATHEXT=%PATHEXT:;.JS;=;%',
  '  node  "D:\\tools\\pnpm-store\\backlog.md\\cli.js" %*',
  ')',
].join('\r\n')

// A real pnpm 10.29.1 shim from a local install (`pnpm add backlog.md@2.0.3` in a scratch folder, 2026-12-20):
// the target is relative to the shim, through `..`, and the file is named backlog.CMD.
const PNPM_LOCAL_SHIM = [
  '@SETLOCAL',
  '@IF NOT DEFINED NODE_PATH (',
  '  @SET "NODE_PATH=C:\\Temp\\v04-pnpm\\node_modules\\.pnpm\\backlog.md@2.0.3\\node_modules\\backlog.md\\node_modules;C:\\Temp\\v04-pnpm\\node_modules\\.pnpm\\backlog.md@2.0.3\\node_modules;C:\\Temp\\v04-pnpm\\node_modules\\.pnpm\\node_modules;C:\\Temp\\v04-pnpm\\node_modules;C:\\Temp\\node_modules;C:\\node_modules;C:\\temp\\v04-pnpm\\node_modules\\.pnpm\\node_modules"',
  ') ELSE (',
  '  @SET "NODE_PATH=C:\\Temp\\v04-pnpm\\node_modules\\.pnpm\\backlog.md@2.0.3\\node_modules\\backlog.md\\node_modules;C:\\Temp\\v04-pnpm\\node_modules\\.pnpm\\backlog.md@2.0.3\\node_modules;C:\\Temp\\v04-pnpm\\node_modules\\.pnpm\\node_modules;C:\\Temp\\v04-pnpm\\node_modules;C:\\Temp\\node_modules;C:\\node_modules;C:\\temp\\v04-pnpm\\node_modules\\.pnpm\\node_modules;%NODE_PATH%"',
  ')',
  '@IF EXIST "%~dp0\\node.exe" (',
  '  "%~dp0\\node.exe"  "%~dp0\\..\\.pnpm\\backlog.md@2.0.3\\node_modules\\backlog.md\\cli.js" %*',
  ') ELSE (',
  '  @SET PATHEXT=%PATHEXT:;.JS;=;%',
  '  node  "%~dp0\\..\\.pnpm\\backlog.md@2.0.3\\node_modules\\backlog.md\\cli.js" %*',
  ')',
].join('\r\n')

test('TASK-41 AC 3: a real pnpm local-install shim resolves through .. to the package\'s cli.js', () => {
  expect(cliPathsInShim(PNPM_LOCAL_SHIM, 'C:\\temp\\v04-pnpm\\node_modules\\.bin')).toEqual(['C:\\temp\\v04-pnpm\\node_modules\\.pnpm\\backlog.md@2.0.3\\node_modules\\backlog.md\\cli.js'])
})

// Volta's Windows shim names no path: it runs the tool through volta, which keeps
// packages under %VOLTA_HOME%\tools\image\packages\<name> beside %VOLTA_HOME%\bin.
const VOLTA_SHIM = '@echo off\r\nvolta run %~n0 %*\r\n'
const VOLTA_DIR = 'C:\\Users\\me\\AppData\\Local\\Volta\\bin'
const VOLTA_CLI = 'C:\\Users\\me\\AppData\\Local\\Volta\\tools\\image\\packages\\backlog.md\\node_modules\\backlog.md\\cli.js'

test('TASK-41 AC 3: the npm shim text names the cli.js beside the shim', () => {
  expect(cliPathsInShim(NPM_SHIM, 'C:\\Users\\me\\AppData\\Roaming\\npm')).toEqual(['C:\\Users\\me\\AppData\\Roaming\\npm\\node_modules\\backlog.md\\cli.js'])
})

test('TASK-41 AC 3: the pnpm shim text names its cli.js, relative to the shim or absolute', () => {
  expect(cliPathsInShim(PNPM_SHIM, PNPM_DIR)).toEqual([PNPM_CLI])
  expect(cliPathsInShim(PNPM_ABSOLUTE_SHIM, 'C:\\pnpm')).toEqual(['D:\\tools\\pnpm-store\\backlog.md\\cli.js'])
})

test('TASK-41 AC 3: a Volta shim names no path; the cli.js is looked for in Volta\'s package image', () => {
  expect(cliPathsInShim(VOLTA_SHIM, VOLTA_DIR)).toEqual([VOLTA_CLI])
})

test('TASK-41: a path with .. or a trailing-backslash %~dp0 is folded; a shim for another tool gives nothing', () => {
  expect(cliPathsInShim('@node "%~dp0\\..\\lib\\node_modules\\backlog.md\\cli.js" %*', 'C:\\x\\bin')).toEqual(['C:\\x\\lib\\node_modules\\backlog.md\\cli.js'])
  expect(cliPathsInShim('@node "%~dp0\\node_modules\\other-tool\\cli.js" %*', 'C:\\x')).toEqual([])
  expect(cliPathsInShim('', 'C:\\x')).toEqual([])
})

/** A process runner that answers where.exe, backlog --version, and node <cli> --version for one real cli.js. */
const machine = (shimDir: string, realCli: string, version = '2.0.3') => {
  const calls: string[][] = []
  const run = async (argv: readonly string[]) => {
    calls.push([...argv])
    const reply = (stdout: string, exitCode = 0) => ({ exitCode, stdout, stderr: exitCode ? 'Error: Cannot find module' : '', isStdoutTruncated: false, isStderrTruncated: false })
    if (argv[0] === 'where.exe') return reply(`${shimDir}\\backlog\r\n${shimDir}\\backlog.cmd\r\n`)
    if (argv.join(' ') === 'backlog --version') return reply(`${version}\n`)
    if (argv[0] === 'node' && argv[2] === '--version') return argv[1] === realCli ? reply(`${version}\n`) : reply('', 1)

    return reply('', 1)
  }

  return { run, calls }
}

test('TASK-41 AC 1: when the npm layout does not match, the cli.js path is read from the pnpm shim text', async () => {
  const { run, calls } = machine(PNPM_DIR, PNPM_CLI)
  const read: string[] = []
  const found = await findDirectCli(run, async path => {
    read.push(path)
    return PNPM_SHIM
  })

  expect(found).toEqual(['node', PNPM_CLI])
  expect(read).toEqual([`${PNPM_DIR}\\backlog.cmd`])
  expect(calls).toEqual([
    ['where.exe', '$PATH:backlog'],
    ['backlog', '--version'],
    ['node', `${PNPM_DIR}\\node_modules\\backlog.md\\cli.js`, '--version'],
    ['node', PNPM_CLI, '--version'],
  ])
})

test('TASK-41 AC 1: behind a Volta shim the cli.js in Volta\'s package image is used once it answers the same version', async () => {
  const { run } = machine(VOLTA_DIR, VOLTA_CLI)

  expect(await findDirectCli(run, async () => VOLTA_SHIM)).toEqual(['node', VOLTA_CLI])
})

test('TASK-41 AC 1: the npm layout is still tried first, and the shim is not read when it matches', async () => {
  const npmDir = 'C:\\Users\\me\\AppData\\Roaming\\npm'
  const { run } = machine(npmDir, `${npmDir}\\node_modules\\backlog.md\\cli.js`)
  let reads = 0

  expect(await findDirectCli(run, async () => {
    reads += 1
    return NPM_SHIM
  })).toEqual(['node', `${npmDir}\\node_modules\\backlog.md\\cli.js`])
  expect(reads).toBe(0)
})

test('TASK-41: a shim path that answers another version, or a shim that cannot be read, gives nothing', async () => {
  const { run } = machine(PNPM_DIR, 'C:\\elsewhere\\cli.js')
  expect(await findDirectCli(run, async () => PNPM_SHIM)).toBeUndefined()
  const second = machine(PNPM_DIR, PNPM_CLI)
  expect(await findDirectCli(second.run, async () => {
    throw new Error('EACCES')
  })).toBeUndefined()
  expect(await findDirectCli(second.run)).toBeUndefined()
})

test('TASK-41 AC 2: a failed lookup is not cached, a found one is, and callers at the same moment share one lookup', async () => {
  const answers: (string[] | undefined)[] = [undefined, ['node', 'C:\\a\\cli.js'], ['node', 'C:\\b\\cli.js']]
  let lookups = 0
  const direct = createDirectCliCache(async () => answers[lookups++])

  expect(await direct()).toBeUndefined()
  const [one, two] = await Promise.all([direct(), direct()])
  expect(one).toEqual(['node', 'C:\\a\\cli.js'])
  expect(two).toEqual(['node', 'C:\\a\\cli.js'])
  expect(await direct()).toEqual(['node', 'C:\\a\\cli.js'])
  expect(lookups).toBe(2)
})
