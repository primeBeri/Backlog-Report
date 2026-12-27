// Records backlog CLI output for tests/fixtures/backlog-<version>/ in scratch
// projects (TASK-31). It never runs inside this repository: backlog.md 2.x
// upgrades any 1.x project it touches, this repository's own data included.
//
//   node scripts/record-fixtures.mjs --cli <path to backlog.md/cli.js> --dir <scratch folder outside the repo>
//     [--legacy-cli <path to a 1.x cli.js>]   (also records the accidental workspace root, review B3)
//
// Each scratch project is a git repository with a commit before the first
// backlog command. Output goes to <dir>/out/; check each file, then copy the
// ones the tests need into tests/fixtures/backlog-<version>/ and run
// `npm run fixtures`.
import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const arg = name => {
  const i = process.argv.indexOf(name)
  return i === -1 ? undefined : process.argv[i + 1]
}
const cli = arg('--cli')
const legacyCli = arg('--legacy-cli')
const dirArg = arg('--dir')
if (!cli || !dirArg) {
  console.error('usage: node scripts/record-fixtures.mjs --cli <cli.js> --dir <scratch folder> [--legacy-cli <1.x cli.js>]')
  process.exit(2)
}
const dir = resolve(dirArg)
/** True when `inner` is `outer` or inside it. */
const within = (inner, outer) => {
  const rel = relative(outer, inner)
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}
if (within(dir, repo) || within(repo, dir) || within(process.cwd(), dir)) {
  console.error(`Refusing to record in ${dir}: it is inside this repository, holds it, or holds the current folder. backlog.md 2.x would upgrade the repository's own Backlog.md data. Pass a scratch folder such as C:\\temp\\backlog-fixtures.`)
  process.exit(1)
}

const out = join(dir, 'out')
rmSync(dir, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
const log = text => appendFileSync(join(out, 'RECORDING.log'), `${text}\n`)

const run = (cwd, args, using = cli) => {
  const ran = spawnSync(process.execPath, [using, ...args], { cwd, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } })
  log(`[${relative(dir, cwd) || '.'}] backlog ${args.map(a => (/\s/.test(a) ? JSON.stringify(a) : a)).join(' ')} -> ${ran.status}`)
  return { exitCode: ran.status ?? 1, stdout: ran.stdout ?? '', stderr: ran.stderr ?? '' }
}
const must = (cwd, args, using) => {
  const ran = run(cwd, args, using)
  if (ran.exitCode !== 0) throw new Error(`backlog ${args.join(' ')} failed in ${cwd}: ${ran.stderr || ran.stdout}`)
  return ran
}
const save = (name, text) => writeFileSync(join(out, name), text)
const json = (cwd, name, args) => save(name, must(cwd, args).stdout)
const triple = (cwd, name, args) => {
  const ran = run(cwd, args)
  save(`${name}.stdout`, ran.stdout)
  save(`${name}.stderr`, ran.stderr)
  save(`${name}.exitcode`, `${ran.exitCode}\n`)
  return ran
}
const git = (cwd, ...args) => {
  const ran = spawnSync('git', args, { cwd, encoding: 'utf8' })
  if (ran.status !== 0) throw new Error(`git ${args.join(' ')}: ${ran.stderr}`)
}
/** A git repository with one commit, before any backlog command touches it. */
const scratch = name => {
  const cwd = join(dir, name)
  mkdirSync(cwd, { recursive: true })
  writeFileSync(join(cwd, 'README.md'), `Scratch project for backlog-report fixtures (${name}).\n`)
  git(cwd, 'init', '-q')
  git(cwd, '-c', 'user.name=fixtures', '-c', 'user.email=fixtures@example.invalid', 'add', '-A')
  git(cwd, '-c', 'user.name=fixtures', '-c', 'user.email=fixtures@example.invalid', 'commit', '-q', '-m', 'scratch')
  return cwd
}
const sleep = ms => new Promise(done => setTimeout(done, ms))

/** Runs `task list --json --watch` while `during` makes edits; saves stdout and stderr. */
const watch = async (cwd, name, during, extra = []) => {
  const child = spawn(process.execPath, [cli, ...extra, 'task', 'list', '--json', '--watch'], { cwd })
  let stdout = ''
  let stderr = ''
  child.stdout.on('data', chunk => (stdout += chunk))
  child.stderr.on('data', chunk => (stderr += chunk))
  await sleep(1500)
  await during()
  await sleep(1500)
  child.kill()
  await sleep(300)
  save(`${name}.raw`, stdout)
  save(`${name}.stderr`, stderr)
}

const version = must(dir, ['--version']).stdout.trim()
log(`backlog.md ${version}, recorded ${new Date().toISOString()}`)
const major = Number.parseInt(version, 10)
/** Rounds of parallel edits before the recorder gives up on a lock refusal. */
const LOCK_ROUNDS = 10

const NOTES = [
  '- [2026-12-18 09:12] working · Reading the auth module',
  '',
  'Hand-written: the old form used jQuery, remove it later.',
  '',
  '- [2026-12-18 10:40] working · Form renders — added LoginForm component',
  '',
  '- [2026-12-18 25:61] working · Bad time line',
  '',
  '- [2026-12-18 11:05] thinking · Unknown state line',
  '',
  '- [2026-12-18 13:20] working · Email is validated — regex plus server check',
  '',
  '- [2026-12-18 14:05] blocked · Running tests — CI needs a TEST_DB_URL secret, please add it',
  '- [2026-12-18 14:07] working · Running tests',
].join('\n')
const SUMMARY = 'Login form added: validation, masking, error messages and a stored session.'
const CHECK_3 = '- [2026-12-18 14:30] working · Password is masked — input type=password'

// --- The 1.57.4 scenario, replayed (same tasks, notes and edits) ---
const sample = scratch('sample')
must(sample, ['init', 'Sample', '--defaults', '--task-prefix', 'back'])
must(sample, ['task', 'create', 'Add login form', '-d', 'Users sign in with email and password.', '--priority', 'high',
  '--ac', 'Form renders', '--ac', 'Email is validated', '--ac', 'Password is masked', '--ac', 'Errors are shown', '--ac', 'Session is stored'])
must(sample, ['task', 'create', 'Write docs', '--priority', 'low'])
must(sample, ['task', 'create', 'Fix flaky test', '--priority', 'medium', '--ac', 'Test passes 20 times'])
json(sample, 'task-list.none-in-progress.json', ['task', 'list', '--json'])
must(sample, ['task', 'edit', 'BACK-1', '-s', 'In Progress', '--check-ac', '1', '--check-ac', '2', '--append-notes', NOTES])
json(sample, 'task.BACK-1.json', ['task', 'BACK-1', '--json'])
json(sample, 'task.BACK-2.json', ['task', 'BACK-2', '--json'])
json(sample, 'task-list.one-in-progress.json', ['task', 'list', '--json'])
must(sample, ['task', 'edit', 'BACK-3', '-s', 'In Progress'])
json(sample, 'task.BACK-3.json', ['task', 'BACK-3', '--json'])
json(sample, 'task-list.several-in-progress.json', ['task', 'list', '--json'])

// Refusals, before anything else changes BACK-1.
triple(sample, 'edit.check-ac-out-of-range', ['task', 'edit', 'BACK-1', '--check-ac', '9'])
triple(sample, 'edit.unknown-task', ['task', 'edit', 'BACK-99', '--append-notes', 'x'])
triple(sample, 'task.unknown', ['task', 'BACK-99', '--json'])
triple(sample, 'edit.unknown-flag', ['task', 'edit', 'BACK-1', '--no-such-flag', 'x'])
triple(sample, 'global.unknown-option', ['--project', 'shop', 'task', 'list', '--json'])
triple(sample, 'edit.done-with-open-ac', ['task', 'edit', 'BACK-1', '-s', 'Done'])
if (major >= 2) {
  // The file lock (B4): several edits at once, until one is refused. 2.0.4 and
  // later lock and recheck, so more parallel edits land and one round may refuse none (TASK-51).
  let lost
  for (let round = 1; round <= LOCK_ROUNDS && !lost; round++) {
    const children = Array.from({ length: 8 }, (_, n) =>
      new Promise(done => {
        const child = spawn(process.execPath, [cli, 'task', 'edit', 'BACK-2', '--append-notes', `parallel ${round}.${n}`], { cwd: sample })
        let stderr = ''
        child.stderr.on('data', chunk => (stderr += chunk))
        child.on('close', code => done({ code, stderr }))
      }))
    const results = await Promise.all(children)
    lost = results.find(one => one.code !== 0 && /being modified by another process/.test(one.stderr))
    log(`lock race, round ${round}: ${results.map(one => one.code).join(' ')}`)
  }
  if (!lost) throw new Error(`no lock refusal in ${LOCK_ROUNDS} rounds of parallel edits: check how backlog.md ${version} locks a task`)
  save('edit.locked.stderr', lost.stderr)
  save('edit.locked.exitcode', `${lost.code}\n`)
  must(sample, ['task', 'edit', 'BACK-2', '--notes', ''])
}

// A copy of the project for the watch, so BACK-1's notes stay as recorded for the Done files.
const watched = join(dir, 'sample-watch')
spawnSync(process.platform === 'win32' ? 'robocopy' : 'cp', process.platform === 'win32' ? [sample, watched, '/E', '/NFL', '/NDL', '/NJH', '/NJS'] : ['-R', sample, watched])
await watch(watched, 'watch', async () => {
  must(watched, ['task', 'edit', 'BACK-1', '--check-ac', '3', '--append-notes', CHECK_3])
  json(watched, 'task.BACK-1.after-check-ac-3.json', ['task', 'BACK-1', '--json'])
  await sleep(1200)
  must(watched, ['task', 'edit', 'BACK-3', '-s', 'To Do'])
})

// Done, as Claude would: every AC checked (2.x refuses Done with open AC), a summary, then the move.
must(sample, ['task', 'edit', 'BACK-1', '--check-ac', '3', '--check-ac', '4', '--check-ac', '5', '--final-summary', SUMMARY, '-s', 'Done'])
json(sample, 'task.BACK-1.done.json', ['task', 'BACK-1', '--json'])
must(sample, ['task', 'edit', 'BACK-3', ...(major >= 2 ? ['--check-ac', '1'] : []), '-s', 'Done'])
json(sample, 'task.BACK-3.done-no-summary.json', ['task', 'BACK-3', '--json'])
json(sample, 'task-list.back-1-done.json', ['task', 'list', '--json'])

if (major >= 2) {
  // B8: an archived finished task leaves the list but still reads.
  must(sample, ['task', 'archive', 'BACK-3'])
  json(sample, 'task.BACK-3.completed-archived.json', ['task', 'BACK-3', '--json'])
  json(sample, 'task-list.back-3-archived.json', ['task', 'list', '--json'])

  // Definition of Done (FR-13), with and without project defaults, and a question (FR-15).
  // `config set definitionOfDone` is refused in 2.0.0 ("cannot be set directly"): the config file takes it.
  appendFileSync(join(sample, 'backlog', 'config.yml'), 'definition_of_done: ["Tests pass"]\n')
  log(`config.yml: definitionOfDone = ${must(sample, ['config', 'get', 'definitionOfDone']).stdout.trim()}`)
  must(sample, ['task', 'create', 'Export orders', '--priority', 'medium', '--ac', 'CSV export', '--ac', 'Excel export', '--dod', 'Docs updated', '-s', 'In Progress'])
  json(sample, 'task.BACK-4.json', ['task', 'BACK-4', '--json'])
  must(sample, ['task', 'ask', 'BACK-4', 'Which columns should this export include?'])
  json(sample, 'task.BACK-4.question.json', ['task', 'BACK-4', '--json'])
  json(sample, 'task-list.needs-feedback.json', ['task', 'list', '--json'])
  must(sample, ['task', 'ask', 'BACK-4', 'Should dates be in UTC?'])
  json(sample, 'task.BACK-4.two-questions.json', ['task', 'BACK-4', '--json'])
  must(sample, ['task', 'answer', 'BACK-4', '1', 'Order ID, date and total.'])
  json(sample, 'task.BACK-4.one-answered.json', ['task', 'BACK-4', '--json'])
  must(sample, ['task', 'answer', 'BACK-4', '2', 'Yes, UTC.'])
  json(sample, 'task.BACK-4.answered.json', ['task', 'BACK-4', '--json'])
  json(sample, 'task-list.questions-answered.json', ['task', 'list', '--json'])
  must(sample, ['task', 'edit', 'BACK-4', '--check-ac', '1', '--check-ac', '2', '--check-dod', '1'])
  // 2.1.0 refuses Done with DoD items open (2.0.x accepts it): keep the refusal, then the --force that finishes anyway, so the next file is always a Done task (TASK-53, TASK-54).
  const finished = triple(sample, 'edit.done-with-open-dod', ['task', 'edit', 'BACK-4', '-s', 'Done'])
  if (finished.exitCode !== 0) {
    const forced = triple(sample, 'edit.done-with-open-dod-forced', ['task', 'edit', 'BACK-4', '-s', 'Done', '--force'])
    if (forced.exitCode !== 0) throw new Error(`Done with --force was refused: ${forced.stderr}`)
  }
  json(sample, 'task.BACK-4.done-open-dod.json', ['task', 'BACK-4', '--json'])
  must(sample, ['task', 'create', 'No defaults', '--no-dod-defaults'])
  json(sample, 'task.BACK-5.no-dod.json', ['task', 'BACK-5', '--json'])

  // A two-project workspace root (B2): the root's own project and ./shop, both with a BACK-1.
  const ws = scratch('workspace')
  must(ws, ['init', 'Root', '--defaults', '--task-prefix', 'back'])
  must(ws, ['task', 'create', 'Root task', '--ac', 'Root AC', '-s', 'In Progress'])
  must(ws, ['task', 'create', 'Root only task'])
  const shop = join(ws, 'shop')
  mkdirSync(shop)
  must(shop, ['init', 'Shop', '--defaults', '--task-prefix', 'back'])
  // createdAt has whole seconds, and the tests rely on shop's BACK-1 being the newer one (TASK-51).
  await sleep(1100)
  must(shop, ['task', 'create', 'Shop task', '--ac', 'Shop AC', '-s', 'In Progress'])
  must(ws, ['workspace', 'add', 'shop'])
  json(ws, 'workspace.root.task-list.json', ['task', 'list', '--json'])
  triple(ws, 'workspace.root.task.BACK-1', ['task', 'BACK-1', '--json'])
  triple(ws, 'workspace.root.task.BACK-2', ['task', 'BACK-2', '--json'])
  triple(ws, 'workspace.root.edit', ['task', 'edit', 'BACK-2', '--append-notes', 'x'])
  json(ws, 'workspace.shop.task.BACK-1.json', ['--project', 'shop', 'task', 'BACK-1', '--json'])
  json(ws, 'workspace.dot.task.BACK-1.json', ['--project', '.', 'task', 'BACK-1', '--json'])
  triple(ws, 'workspace.shop.edit', ['--project', 'shop', 'task', 'edit', 'BACK-1', '--check-ac', '1', '--append-notes', '- [2026-12-18 14:40] working · Shop step'])
  json(ws, 'workspace.shop.task.BACK-1.after-edit.json', ['--project', 'shop', 'task', 'BACK-1', '--json'])
  triple(ws, 'workspace.unknown-project', ['--project', 'nope', 'task', 'BACK-1', '--json'])
  await watch(ws, 'workspace.root.watch', async () => {
    must(ws, ['--project', 'shop', 'task', 'edit', 'BACK-1', '--append-notes', '- [2026-12-18 14:41] working · Shop again'])
  })

  // B3: a 1.x project whose config names an existing folder as a project, upgraded by its first 2.x command.
  if (legacyCli) {
    const legacy = scratch('accidental')
    must(legacy, ['init', 'Legacy', '--defaults', '--task-prefix', 'back'], legacyCli)
    must(legacy, ['task', 'create', 'Legacy task', '--ac', 'One', '-s', 'In Progress'], legacyCli)
    appendFileSync(join(legacy, 'backlog', 'config.yml'), 'projects: ["src"]\n')
    mkdirSync(join(legacy, 'src'))
    writeFileSync(join(legacy, 'src', 'index.js'), '// app code\n')
    git(legacy, '-c', 'user.name=fixtures', '-c', 'user.email=fixtures@example.invalid', 'add', '-A')
    git(legacy, '-c', 'user.name=fixtures', '-c', 'user.email=fixtures@example.invalid', 'commit', '-q', '-m', '1.x project')
    const first = triple(legacy, 'accidental.first-command', ['task', 'list', '--json'])
    save('upgrade.first-command.stderr', first.stderr)
    json(legacy, 'accidental.task-list.json', ['task', 'list', '--json'])
    triple(legacy, 'accidental.task.BACK-1', ['task', 'BACK-1', '--json'])
    triple(legacy, 'accidental.edit', ['task', 'edit', 'BACK-1', '--append-notes', 'x'])
    json(legacy, 'accidental.dot.task.BACK-1.json', ['--project', '.', 'task', 'BACK-1', '--json'])
    triple(legacy, 'accidental.dot.edit', ['--project', '.', 'task', 'edit', 'BACK-1', '--append-notes', '- [2026-12-18 14:50] working · After the upgrade'])
    await watch(legacy, 'accidental.watch', async () => {
      must(legacy, ['--project', '.', 'task', 'edit', 'BACK-1', '--append-notes', '- [2026-12-18 14:51] working · Watched'])
    })
  }
}

// Outside any project.
const none = join(dir, 'no-project')
mkdirSync(none)
triple(none, 'no-project.task-list', ['task', 'list', '--json'])
triple(none, 'no-project.task', ['task', 'BACK-1', '--json'])

console.log(`recorded backlog.md ${version} into ${out}`)
