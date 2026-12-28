// A fake `backlog` CLI for `claude plugin test`. The test environment runs no
// processes, so the fake stands where the engine would: its hooks on
// `process.run` and `process.spawn` sit beneath the mod, answer each argv
// from recorded fixtures, and record every argv they receive (doc-1).
//
// createFakeBacklog(version) behaves like one recorded CLI version (TASK-31):
// 1.57.4 (no lock, one index per --check-ac, Done accepted with open AC, no
// global --project) or a 2.x one, 2.0.0, 2.0.6, 2.1.0 or 2.1.1 (comma lists in --check-ac, Done refused with
// open AC and, from 2.1.0, open DoD items, the file-lock refusal, a global --project before `task`). Both
// refuse flags their `task edit` does not know. See the fixture READMEs.
import type { On } from 'claude-code'

import { V1_PROFILE, type CliProfile } from '../../hooks/lib/cli-version.ts'
import { CLI_VERSIONS, FIXTURES, type CliVersion, type FixtureKey, type FixtureName } from '../fixtures/fixtures.generated.ts'

/** The recorded 2.x versions: they behave alike but for their JSON and `refusesOpenDod`, so the fake treats them as one (TASK-51, TASK-53). */
export type V2Version = Exclude<CliVersion, '1.57.4'>
export const isV2 = (version: CliVersion): version is V2Version => version !== '1.57.4'
export const V2_VERSIONS: readonly V2Version[] = CLI_VERSIONS.filter(isV2)

/** The 2.x version forEachV2 is running (the oldest recorded one outside it). */
let currentV2: V2Version = V2_VERSIONS[0]!
export const useV2 = (version: V2Version): void => {
  currentV2 = version
}
export const v2Cli = (): V2Version => currentV2

/** The schemaVersion each recorded 2.x version emits, written out here so the tests do not repeat the mod's own rule. */
const V2_SCHEMA = { '2.0.0': 2, '2.0.6': 2, '2.1.0': 3, '2.1.1': 3 } as const satisfies Record<V2Version, number>

/** The profile the mod detects for a recorded CLI version. */
export const cliProfileOf = (version: CliVersion): CliProfile => (isV2(version) ? { version, major: 2, schema: V2_SCHEMA[version] } : V1_PROFILE)

/** The profile of the 2.x version testV2 is running. */
export const v2Profile = (): CliProfile => cliProfileOf(v2Cli())

export type { CliVersion } from '../fixtures/fixtures.generated.ts'

export type CliReply = { exitCode: number; stdout: string; stderr: string }

/** A route: argv after `backlog`, joined with spaces, or a test on the argv. */
export type Route = [match: string | ((args: readonly string[]) => boolean), reply: CliReply | (() => CliReply)]

export const ok = (stdout: string): CliReply => ({ exitCode: 0, stdout, stderr: '' })

/** The CLI version the fixture helpers read when none is named: 1.57.4, or the one forEachCli is running. */
let currentCli: CliVersion = '1.57.4'
export const useCli = (version: CliVersion): void => {
  currentCli = version
}
export const activeCli = (): CliVersion => currentCli

/** A recorded file of a CLI version (1.57.4 when not named). */
export const fixture = (name: string, version: CliVersion = currentCli): string => {
  const text = (FIXTURES as Record<string, string>)[`${version}/${name}`]
  if (text === undefined) throw new Error(`no fixture ${version}/${name}`)

  return text
}

/** The recorded stdout, stderr and exit code of a fixture group such as `no-project.task-list`. */
export const recorded = (base: string, version: CliVersion = currentCli): CliReply => ({
  exitCode: Number(fixture(`${base}.exitcode`, version).trim()),
  stdout: fixture(`${base}.stdout`, version),
  stderr: fixture(`${base}.stderr`, version),
})

/** A recorded JSON file, by name: 1.57.4's, or the version forEachCli is running. */
export const json = (name: FixtureName | FixtureName<V2Version>): string => fixture(name, currentCli)

/** A recorded JSON file of the active version with its schemaVersion replaced (the derived wrong-version files, for either version). */
export const withSchema = (name: FixtureName | FixtureName<V2Version>, schemaVersion: unknown): string =>
  JSON.stringify({ ...(JSON.parse(json(name)) as object), schemaVersion }, null, 2)

/** A schemaVersion the active CLI version does not emit: 2 for 1.57.4, 1 for 2.x. */
export const otherSchema = (): number => (isV2(currentCli) ? 1 : 2)

/** A recorded JSON file of any CLI version. */
export const jsonOf = <V extends CliVersion>(version: V, name: FixtureName<V>): string => FIXTURES[`${version}/${name}` as FixtureKey]

/** Where the npm shim's own cli.js sits when `fake.cmdShim` is on. */
export const SHIM_DIR = 'C:\\Users\\me\\AppData\\Roaming\\npm'
export const SHIM_CLI = `${SHIM_DIR}\\node_modules\\backlog.md\\cli.js`

/** A call through `node <cli.js>` (the CLI without its cmd.exe shim) read as the `backlog` call it is. */
export const asBacklog = (argv: readonly string[]): string[] => (argv[0] === 'node' && argv[1] === SHIM_CLI ? ['backlog', ...argv.slice(2)] : [...argv])

/** The project a 2.x call names with the global `--project <id>` before `task`, and the args without it. */
export const splitProject = (args: readonly string[]): { project?: string; rest: string[] } =>
  args[0] === '--project' && args[1] !== undefined ? { project: args[1], rest: args.slice(2) } : { rest: [...args] }

/** The engine's refusal on Windows when an argument holds a line end and `backlog` is an npm .cmd shim (seen live, 2026-12-19). */
const cmdLineEnd = () => new Error('$.process.run(backlog) failed to start: EINVAL: a line end or Ctrl-Z cannot go through cmd.exe')

/** The engine's own words when a command cannot start (seen in a real session, doc-1). */
const notFound = (argv: readonly string[]) =>
  new Error(`$.process.run(${argv[0]}) failed to start: ENOENT: Command '${argv[0]}' not found or is in an unsafe location`)

/** The engine's refusal when a child outlives `timeoutMs` ("still running" per the API docs). */
export const timedOut = (argv: readonly string[], ms: number) =>
  new Error(`$.process.run(${argv[0]}) timed out after ${ms} ms: the command was still running`)

const matches = (match: Route[0], args: readonly string[]) => (typeof match === 'string' ? match === args.join(' ') : match(args))

/** The same on 2.0.0 and 2.0.6 (their `task edit --help` is identical, 2026-12-26). */
const V2_EDIT_FLAGS = ['--force', '--take-over', '-h', '--help', '-t', '--title', '-d', '--description', '--desc', '-s', '--status', '--priority', '--type', '-a', '--assignee', '--clear-assignees', '-m', '--milestone', '--clear-milestone', '--due-date', '--clear-due-date', '--ordinal', '--ac', '--acceptance-criteria', '--check-ac', '--uncheck-ac', '--remove-ac', '--clear-ac', '--dod', '--check-dod', '--uncheck-dod', '--remove-dod', '--plan', '--append-plan', '--notes', '--append-notes', '--final-summary', '--append-final-summary', '--clear-final-summary', '--comment', '--comment-author', '--modified-file', '--add-modified-file', '--remove-modified-file', '--clear-modified-files', '-l', '--label', '--add-label', '--remove-label', '--clear-labels', '--dep', '--depends-on', '--add-dep', '--remove-dep', '--clear-deps', '--ref', '--add-ref', '--remove-ref', '--clear-refs', '--doc', '--add-doc', '--remove-doc', '--clear-docs', '--decision', '--add-decision', '--remove-decision', '--clear-decisions', '--plain']

/** 2.1.0 renames --comment-author to --author (`task edit --help`, 2026-12-27). */
const V2_1_EDIT_FLAGS = V2_EDIT_FLAGS.map(flag => (flag === '--comment-author' ? '--author' : flag))

/** `task edit` flags each version knows (`backlog task edit --help`, 2026-12-20), and those that take no value. */
const EDIT_FLAGS: Record<CliVersion, string[]> = {
  '1.57.4': ['-t', '--title', '-d', '--description', '--desc', '-a', '--assignee', '-s', '--status', '-l', '--label', '--add-label', '--priority', '--type', '--project', '--due-date', '--clear-due-date', '--ordinal', '-m', '--milestone', '--clear-milestone', '--plain', '--remove-label', '--clear-labels', '--ac', '--dod', '--remove-ac', '--remove-dod', '--check-ac', '--check-dod', '--uncheck-ac', '--uncheck-dod', '--acceptance-criteria', '--clear-ac', '--plan', '--notes', '--comment', '--comment-author', '--final-summary', '--append-plan', '--append-notes', '--append-final-summary', '--clear-final-summary', '--clear-deps', '--depends-on', '--dep', '--ref', '--add-ref', '--remove-ref', '--clear-refs', '--modified-file', '--doc', '--add-doc', '--remove-doc', '--clear-docs', '-h', '--help'],
  '2.0.0': V2_EDIT_FLAGS,
  '2.0.6': V2_EDIT_FLAGS,
  '2.1.0': V2_1_EDIT_FLAGS,
  // 2.1.1 adds --revision (`task edit --help`, 2026-12-28).
  '2.1.1': [...V2_1_EDIT_FLAGS, '--revision'],
}
const NO_VALUE = /^(--plain|--force|--take-over|-h|--help|--clear-.*)$/

/** The first flag of `task edit <id> ...` (args after `backlog`) that the version does not know, if any. */
export const unknownEditFlag = (version: CliVersion, args: readonly string[]): string | undefined => {
  for (let i = 3; i < args.length; i++) {
    const flag = args[i]!
    if (!flag.startsWith('-')) continue
    if (!EDIT_FLAGS[version].includes(flag)) return flag
    if (!NO_VALUE.test(flag)) i += 1
  }

  return undefined
}

/** Whether a move to Done is refused while DoD items are open, as recorded: from 2.1.0 on (TASK-54). */
const refusesOpenDod = (version: V2Version): boolean => recorded('edit.done-with-open-dod', version).exitCode !== 0

/** The AC indexes one `--check-ac` value checks: its leading integer on 1.57.4, a comma list on 2.0. */
const checkedBy = (version: CliVersion, value: string): number[] =>
  version === '1.57.4' ? [Number.parseInt(value, 10)] : value.split(',').map(part => Number.parseInt(part.trim(), 10))

type Piece = { text: string; stream: 'stdout' | 'stderr' } | { end: number }
type Waiter = (piece: Piece) => void

/** A watch stream the test feeds piece by piece. */
export class FakeWatch {
  private queue: Piece[] = []
  private waiter: Waiter | undefined
  starts = 0
  /** How many watch processes were stopped or ended (the stream closed). */
  closed = 0

  push(text: string): void {
    this.deliver({ text, stream: 'stdout' })
  }

  /** Writes to the watch's stderr, as 2.0 does once a second in an accidental workspace root (B3). */
  pushStderr(text: string): void {
    this.deliver({ text, stream: 'stderr' })
  }

  /** Ends the watch process with an exit code. */
  end(code = 1): void {
    this.deliver({ end: code })
  }

  /** Wakes a pending read when the process is killed. */
  cancel(): void {
    this.queue = []
    const waiter = this.waiter
    this.waiter = undefined
    waiter?.({ end: -1 })
  }

  private deliver(piece: Piece): void {
    const waiter = this.waiter
    if (waiter) {
      this.waiter = undefined
      waiter(piece)
    } else {
      this.queue.push(piece)
    }
  }

  next(): Promise<Piece> {
    const piece = this.queue.shift()
    if (piece) return Promise.resolve(piece)

    return new Promise(resolve => {
      this.waiter = resolve
    })
  }
}

type TaskShape = {
  id: string
  status: string
  implementationNotes: string | null
  finalSummary?: string | null
  acceptanceCriteria: { index: number; checked: boolean }[]
  acceptanceCriteriaCompleted: number
  definitionOfDone?: { index: number; checked: boolean }[]
  dependencyGraph?: { nodes?: { id: string; status?: string; completed?: boolean }[] }
}

/**
 * The recorded task as the CLI would show it after the edits sent so far:
 * each --append-notes line appended to the notes, each --check-ac and
 * --check-dod checked the way the version reads it, a status set with -s
 * (Done marks its own dependency-graph node completed), and --notes,
 * --final-summary and --append-final-summary applied as the CLI does (seen in
 * a scratch project, 2026-12-19: --notes replaces, an empty value clears to
 * null; appends join with a blank line). A 2.x global `--project <id>` is
 * read before `task`; `project` picks the edits sent to that project.
 */
export const liveTaskJson = (base: string, edits: readonly (readonly string[])[], id: string, version: CliVersion = currentCli, project?: string): string => {
  const view = JSON.parse(fixture(base, version)) as { task: TaskShape }
  const task = view.task
  for (const raw of edits) {
    const { project: sentTo, rest } = splitProject(raw.slice(1))
    const argv = ['backlog', ...rest]
    if (argv[3] !== id || sentTo !== project) continue
    argv.forEach((flag, i) => {
      const value = argv[i + 1] ?? ''
      if (flag === '--check-ac') for (const n of checkedBy(version, value)) task.acceptanceCriteria.forEach(ac => { if (ac.index === n) ac.checked = true })
      if (flag === '--check-dod') for (const n of checkedBy(version, value)) (task.definitionOfDone ?? []).forEach(item => { if (item.index === n) item.checked = true })
    })
    const join = (before: string | null | undefined, added: string) => [before, added].filter(Boolean).join('\n\n') || null
    argv.forEach((flag, i) => {
      const value = argv[i + 1] ?? ''
      if (flag === '--notes') task.implementationNotes = value === '' ? null : value
      if (flag === '--append-notes') task.implementationNotes = join(task.implementationNotes, value)
      if (flag === '--final-summary') task.finalSummary = value === '' ? null : value
      if (flag === '--append-final-summary') task.finalSummary = join(task.finalSummary, value)
      if (flag === '-s' || flag === '--status') {
        task.status = value
        const self = task.dependencyGraph?.nodes?.find(node => node.id === task.id)
        if (self) Object.assign(self, { status: value, completed: value.toLowerCase() === 'done' })
      }
    })
  }
  task.acceptanceCriteriaCompleted = task.acceptanceCriteria.filter(ac => ac.checked).length

  return JSON.stringify(view, null, 2)
}

export type FakeBacklog = {
  /** The CLI version this fake behaves as. */
  version: CliVersion
  /** Every argv the mod ran, `backlog` included, in order (run and spawn). */
  calls: string[][]
  /** The argv of `task edit` calls that ran (a call refused before it started is not one), as `backlog` calls. */
  edits: () => string[][]
  /** The `task edit` calls the CLI accepted (exit 0): what a live task replays. */
  applied: () => string[][]
  /** Calls refused before they started (the cmd.exe line-end refusal). */
  refused: Set<string[]>
  routes: Route[]
  /** Puts a route ahead of the others, so it wins. */
  route: (match: Route[0], reply: Route[1]) => void
  /** Serves `task <id> --json` (with `--project` first on 2.x when given) from a recorded task with every accepted edit applied. */
  liveTask: (id: string, base: string, project?: string) => void
  watch: FakeWatch
  /** When true, `backlog` is not on PATH: every run and spawn fails to start. */
  missing: boolean
  /**
   * When true, `backlog` is an npm .cmd shim as on Windows: an argument with a
   * line end is refused before it starts, `where.exe $PATH:backlog` finds the shim,
   * and `node <SHIM_CLI> ...` runs the CLI itself.
   */
  cmdShim: boolean
  /** The PATH folders with a backlog.cmd, in order, when `cmdShim` is on; only SHIM_DIR holds the CLI (TASK-67). */
  shimDirs: string[]
  /** The timeout each run asked for, in call order (undefined for the engine's default). */
  timeouts: (number | undefined)[]
  /** Holds every run matching `match` until the returned release is called (a slow CLI). */
  hold: (match: Route[0]) => (() => void) & { waiting: () => number }
  /** Runs matching `match` never answer: they reject as the engine does at the run's timeout. */
  hang: (match: Route[0]) => void
  /**
   * 2.x only: the next `times` task edits are refused because another process
   * holds the task (B4). `during` is what that process does meanwhile, run
   * once, at the first refusal (TASK-56).
   */
  lock: (times?: number, during?: () => void) => void
  /**
   * 2.x only: the project is a workspace root (B2) or an accidental one (B3,
   * `accidental`): a `task edit` with no `--project` is refused with the
   * recorded text, and with `accidental` every call also writes the recorded
   * "Cannot read project src" warning to stderr.
   */
  workspaceRoot: (kind?: 'root' | 'accidental') => void
  /** What `$.process.run(argv)` gets: records the argv, then answers it or throws as the engine does. */
  run: (argv: readonly string[], timeoutMs?: number) => CliReply
  /** What `$.process.spawn({ argv })` streams: records the argv, then the watch's stdout pieces and its exit code. */
  spawn: (argv: readonly string[]) => AsyncIterator<string, number | null>
}

/** A fake backlog CLI that behaves as one recorded version. */
export const createFakeBacklog =
  (version: CliVersion) =>
  (on: On, routes: Route[] = []): FakeBacklog => {
    const holds: { match: Route[0]; until: Promise<void>; waiting: number }[] = []
    const hangs: Route[0][] = []
    const lives = new Map<string, { id: string; base: string; project?: string }>()
    const rejected = new Set<string[]>()
    let locks = 0
    let otherWriter: (() => void) | undefined
    let rootRefusal: CliReply | undefined
    let warning = ''

    /** Every piece of a watch process, stderr included. */
    const open = (argv: readonly string[]): AsyncIterator<{ stream: 'stdout' | 'stderr'; text: string }, number | null> => {
      fake.calls.push([...argv])
      if (argv[0] !== 'backlog' || fake.missing) throw notFound(argv)
      fake.watch.starts += 1
      let finished = false
      const close = () => {
        if (finished) return
        finished = true
        fake.watch.closed += 1
        fake.watch.cancel()
      }

      // Like the engine's stream: return() ends the child at once, even mid-read.
      return {
        next: async () => {
          if (finished) return { done: true, value: null }
          const piece = await fake.watch.next()
          if (finished) return { done: true, value: null }
          if ('end' in piece) {
            close()

            return { done: true, value: piece.end }
          }

          return { done: false, value: { stream: piece.stream, text: piece.text } }
        },
        return: async () => {
          close()

          return { done: true, value: null }
        },
      }
    }

    const fake: FakeBacklog = {
      version,
      calls: [],
      edits: () =>
        fake.calls
          .filter(argv => !fake.refused.has(argv))
          .map(asBacklog)
          .filter(argv => {
            const { rest } = splitProject(argv.slice(1))
            return rest[0] === 'task' && rest[1] === 'edit'
          }),
      applied: () =>
        fake.calls
          .filter(argv => !fake.refused.has(argv) && !rejected.has(argv))
          .map(asBacklog)
          .filter(argv => {
            const { rest } = splitProject(argv.slice(1))
            return rest[0] === 'task' && rest[1] === 'edit'
          }),
      refused: new Set(),
      routes: [...routes],
      route: (match, reply) => {
        fake.routes.unshift([match, reply])
      },
      liveTask: (id, base, project) => {
        lives.set(`${project ?? ''}/${id}`, { id, base, ...(project === undefined ? {} : { project }) })
        fake.route(`${project === undefined ? '' : `--project ${project} `}task ${id} --json`, () => ok(liveTaskJson(base, fake.applied(), id, version, project)))
      },
      watch: new FakeWatch(),
      missing: false,
      cmdShim: false,
      shimDirs: [SHIM_DIR],
      timeouts: [],
      hold: match => {
        let release = () => {}
        const until = new Promise<void>(resolve => {
          release = resolve
        })
        const held = { match, until, waiting: 0 }
        holds.push(held)

        return Object.assign(
          () => {
            holds.splice(holds.indexOf(held), 1)
            release()
          },
          { waiting: () => held.waiting },
        )
      },
      hang: match => {
        hangs.push(match)
      },
      workspaceRoot: (kind = 'root') => {
        if (version === '1.57.4') throw new Error('backlog.md 1.57.4 has no workspaces: workspaceRoot() models 2.x only')
        rootRefusal = recorded(kind === 'root' ? 'workspace.root.edit' : 'accidental.edit', version)
        warning = kind === 'accidental' ? fixture('accidental.watch.stderr', version).split('\n')[0]!.trimEnd() + '\n' : ''
      },
      lock: (times = 1, during) => {
        if (version === '1.57.4') throw new Error('backlog.md 1.57.4 has no file lock: lock() models 2.x only')
        locks += times
        otherWriter = during
      },
      run: (argv, timeoutMs) => {
        const call = [...argv]
        fake.calls.push(call)
        fake.timeouts.push(timeoutMs)
        if (argv[0] === 'backlog' && !fake.missing && hangs.some(match => matches(match, argv.slice(1)))) throw timedOut(argv, timeoutMs ?? 30_000)
        let reply: CliReply
        if (fake.cmdShim && !fake.missing) {
          if (argv[0] === 'where.exe' && argv[1] === '$PATH:backlog') return ok(fake.shimDirs.map(dir => `${dir}\\backlog\r\n${dir}\\backlog.cmd\r\n`).join(''))
          if (argv[0] === 'node' && argv[1] === SHIM_CLI) {
            reply = warned(answer(asBacklog(argv)))
            if (reply.exitCode !== 0) rejected.add(call)

            return reply
          }
          if (argv[0] === 'backlog' && argv.some(arg => /[\r\n\x1a]/.test(arg))) {
            fake.refused.add(call)
            throw cmdLineEnd()
          }
        }
        if (argv[0] !== 'backlog' || fake.missing) throw notFound(argv)
        reply = warned(answer(argv))
        if (reply.exitCode !== 0) rejected.add(call)

        return reply
      },
      spawn: argv => {
        const pieces = open(argv)

        return {
          next: async () => {
            for (;;) {
              const piece = await pieces.next()
              if (piece.done) return piece
              if (piece.value.stream === 'stdout') return { done: false, value: piece.value.text }
            }
          },
          return: async () => {
            await pieces.return?.(null)

            return { done: true as const, value: null }
          },
        }
      },
    }

    const refusal = (stderr: string): CliReply => ({ exitCode: 1, stdout: '', stderr })
    /** B3: the accidental workspace root's warning, before every call's own stderr. */
    const warned = (reply: CliReply): CliReply => (warning ? { ...reply, stderr: warning + reply.stderr } : reply)

    /** 2.x refuses a move to Done while AC are open, and 2.1.0 while DoD items are, unless --force (B7, TASK-54); 1.57.4 accepts it. */
    const doneRefusal = (rest: readonly string[], project: string | undefined): CliReply | undefined => {
      if (!isV2(version) || rest.includes('--force')) return undefined
      const status = rest.findIndex(flag => flag === '-s' || flag === '--status')
      if (status === -1 || (rest[status + 1] ?? '').toLowerCase() !== 'done') return undefined
      const live = lives.get(`${project ?? ''}/${rest[2]}`)
      if (!live) return undefined
      const task = (JSON.parse(liveTaskJson(live.base, [...fake.applied(), ['backlog', ...(project ? ['--project', project] : []), ...rest]], live.id, version, project)) as { task: TaskShape }).task
      const unchecked = [
        { label: 'acceptance criteria', flag: '--check-ac', items: task.acceptanceCriteria },
        { label: 'Definition of Done items', flag: '--check-dod', items: refusesOpenDod(version) ? (task.definitionOfDone ?? []) : [] },
      ]
        .map(({ label, flag, items }) => ({ label, flag, open: items.filter(item => !item.checked).map(item => item.index) }))
        .filter(({ open }) => open.length > 0)
      if (unchecked.length === 0) return undefined
      const named = unchecked.map(({ label, open }) => `Unchecked ${label}: ${open.join(', ')}.`).join(' ')
      const flags = unchecked.map(({ flag, open }) => `${flag} ${open.join(',')}`).join(' ')

      return refusal(`${named} Check them with ${flags} or use --force to finish anyway.\nNo changes were applied.\n`)
    }

    const answer = (argv: readonly string[]): CliReply => {
      const args = argv.slice(1)
      const key = args.join(' ')
      const { project, rest } = splitProject(args)
      if (project !== undefined && version === '1.57.4') return recorded('global.unknown-option', version)
      const isEdit = rest[0] === 'task' && rest[1] === 'edit'
      if (isEdit && project === undefined && rootRefusal) return rootRefusal
      if (isEdit) {
        const unknown = unknownEditFlag(version, rest)
        if (unknown) return refusal(fixture('edit.unknown-flag.stderr', version).replace('--no-such-flag', unknown))
        if (locks > 0) {
          // The other process holds the lock: its own edit lands, this one is refused.
          const left = locks - 1
          const write = otherWriter
          locks = 0
          otherWriter = undefined
          write?.()
          locks = left

          return refusal(fixture('edit.locked.stderr', version).replace('BACK-2', rest[2] ?? ''))
        }
      }
      for (const [match, reply] of fake.routes) {
        if (matches(match, args)) return typeof reply === 'function' ? reply() : reply
      }
      if (isEdit) return doneRefusal(rest, project) ?? ok(`Updated task ${rest[2]}\n`)
      if (key === '--version') return ok(`${version}\n`)

      return { exitCode: 1, stdout: '', stderr: `fake backlog: no route for "${key}"\n` }
    }

    // A command that cannot start: the stand-in refuses the call with the engine's own words.
    on('process.run', async (_, e) => {
      const args = asBacklog(e.argv).slice(1)
      for (const held of [...holds]) {
        if (asBacklog(e.argv)[0] !== 'backlog' || !matches(held.match, args)) continue
        held.waiting += 1
        await held.until
      }
      try {
        return { value: { ...fake.run(e.argv, e.init?.timeoutMs), isStdoutTruncated: false, isStderrTruncated: false } }
      } catch (thrown) {
        return { deny: (thrown as Error).message }
      }
    })

    on('process.spawn', async function* (_, e, next) {
      let pieces: ReturnType<typeof open>
      try {
        pieces = open(e.argv)
      } catch (thrown) {
        return { deny: (thrown as Error).message }
      }
      // The engine kills a child whose stream is closed; here the dispatch's abort does that.
      const killed = new Promise<{ done: true; value: null }>(resolve => {
        next.signal.addEventListener('abort', () => resolve({ done: true, value: null }))
      })
      try {
        for (;;) {
          const piece = await Promise.race([pieces.next(), killed])
          if (piece.done) return { value: { code: piece.value, signal: null } }
          yield { stream: piece.value.stream, text: piece.value.text }
        }
      } finally {
        await pieces.return?.(null)
      }
    })

    return fake
  }

/** The 1.57.4 fake, as every test before v0.3 used it. */
export const fakeBacklog = createFakeBacklog('1.57.4')
