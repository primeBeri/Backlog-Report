// A fake `backlog` CLI for `claude plugin test`. The test environment runs no
// processes, so the fake stands where the engine would: its hooks on
// `process.run` and `process.spawn` sit beneath the mod, answer each argv
// from recorded fixtures, and record every argv they receive (doc-1).
import type { On } from 'claude-code'

import { FIXTURES, type FixtureName } from '../fixtures/fixtures.generated.ts'

export type CliReply = { exitCode: number; stdout: string; stderr: string }

/** A route: argv after `backlog`, joined with spaces, or a test on the argv. */
export type Route = [match: string | ((args: readonly string[]) => boolean), reply: CliReply | (() => CliReply)]

export const ok = (stdout: string): CliReply => ({ exitCode: 0, stdout, stderr: '' })

/** The recorded stdout, stderr and exit code of a fixture group such as `no-project.task-list`. */
export const recorded = (base: string): CliReply => ({
  exitCode: Number(fixture(`${base}.exitcode`).trim()),
  stdout: fixture(`${base}.stdout`),
  stderr: fixture(`${base}.stderr`),
})

export const fixture = (name: string): string => {
  const text = (FIXTURES as Record<string, string>)[name]
  if (text === undefined) throw new Error(`no fixture ${name}`)

  return text
}

export const json = (name: FixtureName): string => FIXTURES[name]

/** Where the npm shim's own cli.js sits when `fake.cmdShim` is on. */
export const SHIM_DIR = 'C:\\Users\\me\\AppData\\Roaming\\npm'
export const SHIM_CLI = `${SHIM_DIR}\\node_modules\\backlog.md\\cli.js`

/** A call through `node <cli.js>` (the CLI without its cmd.exe shim) read as the `backlog` call it is. */
export const asBacklog = (argv: readonly string[]): string[] => (argv[0] === 'node' && argv[1] === SHIM_CLI ? ['backlog', ...argv.slice(2)] : [...argv])

/** The engine's refusal on Windows when an argument holds a line end and `backlog` is an npm .cmd shim (seen live, 2026-12-19). */
const cmdLineEnd = () => new Error('$.process.run(backlog) failed to start: EINVAL: a line end or Ctrl-Z cannot go through cmd.exe')

/** The engine's own words when a command cannot start (seen in a real session, doc-1). */
const notFound = (argv: readonly string[]) =>
  new Error(`$.process.run(${argv[0]}) failed to start: ENOENT: Command '${argv[0]}' not found or is in an unsafe location`)

/** The engine's refusal when a child outlives `timeoutMs` ("still running" per the API docs). */
export const timedOut = (argv: readonly string[], ms: number) =>
  new Error(`$.process.run(${argv[0]}) timed out after ${ms} ms: the command was still running`)

const matches = (match: Route[0], args: readonly string[]) => (typeof match === 'string' ? match === args.join(' ') : match(args))

type Waiter = (piece: { text: string } | { end: number }) => void

/** A watch stream the test feeds piece by piece. */
export class FakeWatch {
  private queue: ({ text: string } | { end: number })[] = []
  private waiter: Waiter | undefined
  starts = 0
  /** How many watch processes were stopped or ended (the stream closed). */
  closed = 0

  push(text: string): void {
    this.deliver({ text })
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

  private deliver(piece: { text: string } | { end: number }): void {
    const waiter = this.waiter
    if (waiter) {
      this.waiter = undefined
      waiter(piece)
    } else {
      this.queue.push(piece)
    }
  }

  next(): Promise<{ text: string } | { end: number }> {
    const piece = this.queue.shift()
    if (piece) return Promise.resolve(piece)

    return new Promise(resolve => {
      this.waiter = resolve
    })
  }
}

/**
 * The recorded task as the CLI would show it after the edits sent so far:
 * each --append-notes line appended to the notes, each --check-ac checked
 * the way 1.57.4 reads it, and --notes, --final-summary and
 * --append-final-summary applied as 1.57.4 does (seen in a scratch project,
 * 2026-12-19: --notes replaces, an empty value clears to null; appends join
 * with a blank line).
 */
export const liveTaskJson = (base: FixtureName, edits: readonly (readonly string[])[], id: string): string => {
  const view = JSON.parse(FIXTURES[base]) as { task: { implementationNotes: string | null; finalSummary?: string | null; acceptanceCriteria: { index: number; checked: boolean }[]; acceptanceCriteriaCompleted: number } }
  const task = view.task
  for (const argv of edits) {
    if (argv[3] !== id) continue
    // As backlog.md 1.57.4: each --check-ac takes one index, read as its leading
    // integer, so "--check-ac 1,3" checks only #1 (and exits 0). Repeat the flag.
    argv.forEach((flag, i) => {
      if (flag !== '--check-ac') return
      const n = Number.parseInt(argv[i + 1] ?? '', 10)
      task.acceptanceCriteria.forEach(ac => { if (ac.index === n) ac.checked = true })
    })
    const join = (before: string | null | undefined, added: string) => [before, added].filter(Boolean).join('\n\n') || null
    argv.forEach((flag, i) => {
      const value = argv[i + 1] ?? ''
      if (flag === '--notes') task.implementationNotes = value === '' ? null : value
      if (flag === '--append-notes') task.implementationNotes = join(task.implementationNotes, value)
      if (flag === '--final-summary') task.finalSummary = value === '' ? null : value
      if (flag === '--append-final-summary') task.finalSummary = join(task.finalSummary, value)
    })
  }
  task.acceptanceCriteriaCompleted = task.acceptanceCriteria.filter(ac => ac.checked).length

  return JSON.stringify(view, null, 2)
}

export type FakeBacklog = {
  /** Every argv the mod ran, `backlog` included, in order (run and spawn). */
  calls: string[][]
  /** The argv of `task edit` calls that ran (a call refused before it started is not one), as `backlog` calls. */
  edits: () => string[][]
  /** Calls refused before they started (the cmd.exe line-end refusal). */
  refused: Set<string[]>
  routes: Route[]
  /** Puts a route ahead of the others, so it wins. */
  route: (match: Route[0], reply: Route[1]) => void
  /** Serves `task <id> --json` from a recorded task with every edit sent so far applied. */
  liveTask: (id: string, base: FixtureName) => void
  watch: FakeWatch
  /** When true, `backlog` is not on PATH: every run and spawn fails to start. */
  missing: boolean
  /**
   * When true, `backlog` is an npm .cmd shim as on Windows: an argument with a
   * line end is refused before it starts, `where.exe backlog` finds the shim,
   * and `node <SHIM_CLI> ...` runs the CLI itself.
   */
  cmdShim: boolean
  /** The timeout each run asked for, in call order (undefined for the engine's default). */
  timeouts: (number | undefined)[]
  /** Holds every run matching `match` until the returned release is called (a slow CLI). */
  hold: (match: Route[0]) => (() => void) & { waiting: () => number }
  /** Runs matching `match` never answer: they reject as the engine does at the run's timeout. */
  hang: (match: Route[0]) => void
  /** What `$.process.run(argv)` gets: records the argv, then answers it or throws as the engine does. */
  run: (argv: readonly string[], timeoutMs?: number) => CliReply
  /** What `$.process.spawn({ argv })` streams: records the argv, then the watch's pieces and its exit code. */
  spawn: (argv: readonly string[]) => AsyncIterator<string, number | null>
}

export const fakeBacklog = (on: On, routes: Route[] = []): FakeBacklog => {
  const holds: { match: Route[0]; until: Promise<void>; waiting: number }[] = []
  const hangs: Route[0][] = []
  const fake: FakeBacklog = {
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
    calls: [],
    edits: () => fake.calls.filter(argv => !fake.refused.has(argv)).map(asBacklog).filter(argv => argv[1] === 'task' && argv[2] === 'edit'),
    refused: new Set(),
    routes: [...routes],
    route: (match, reply) => {
      fake.routes.unshift([match, reply])
    },
    liveTask: (id, base) => {
      fake.route(`task ${id} --json`, () => ok(liveTaskJson(base, fake.edits(), id)))
    },
    watch: new FakeWatch(),
    missing: false,
    cmdShim: false,
    run: (argv, timeoutMs) => {
      const call = [...argv]
      fake.calls.push(call)
      fake.timeouts.push(timeoutMs)
      if (argv[0] === 'backlog' && !fake.missing && hangs.some(match => matches(match, argv.slice(1)))) throw timedOut(argv, timeoutMs ?? 30_000)
      if (fake.cmdShim && !fake.missing) {
        if (argv[0] === 'where.exe' && argv[1] === 'backlog') return ok(`${SHIM_DIR}\\backlog\r\n${SHIM_DIR}\\backlog.cmd\r\n`)
        if (argv[0] === 'node' && argv[1] === SHIM_CLI) return answer(asBacklog(argv))
        if (argv[0] === 'backlog' && argv.some(arg => /[\r\n\x1a]/.test(arg))) {
          fake.refused.add(call)
          throw cmdLineEnd()
        }
      }
      if (argv[0] !== 'backlog' || fake.missing) throw notFound(argv)

      return answer(argv)
    },
    spawn: argv => {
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

          return { done: false, value: piece.text }
        },
        return: async () => {
          close()

          return { done: true, value: null }
        },
      }
    },
  }

  const answer = (argv: readonly string[]): CliReply => {
    const args = argv.slice(1)
    const key = args.join(' ')
    for (const [match, reply] of fake.routes) {
      const hit = typeof match === 'string' ? match === key : match(args)
      if (hit) return typeof reply === 'function' ? reply() : reply
    }
    if (args[0] === 'task' && args[1] === 'edit') return ok(`Updated task ${args[2]}\n`)
    if (key === '--version') return ok('1.57.4\n')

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
    let pieces: AsyncIterator<string, number | null>
    try {
      pieces = fake.spawn(e.argv)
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
        yield { stream: 'stdout' as const, text: piece.value }
      }
    } finally {
      await pieces.return?.(null)
    }
  })

  return fake
}
