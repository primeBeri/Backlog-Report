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

/** The engine's own words when a command cannot start (seen in a real session, doc-1). */
const notFound = (argv: readonly string[]) =>
  new Error(`$.process.run(${argv[0]}) failed to start: ENOENT: Command '${argv[0]}' not found or is in an unsafe location`)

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
 * the way 1.57.4 reads it.
 */
export const liveTaskJson = (base: FixtureName, edits: readonly (readonly string[])[], id: string): string => {
  const view = JSON.parse(FIXTURES[base]) as { task: { implementationNotes: string | null; acceptanceCriteria: { index: number; checked: boolean }[]; acceptanceCriteriaCompleted: number } }
  const task = view.task
  for (const argv of edits) {
    if (argv[3] !== id) continue
    const at = (flag: string) => argv.indexOf(flag)
    // As backlog.md 1.57.4: each --check-ac takes one index, read as its leading
    // integer, so "--check-ac 1,3" checks only #1 (and exits 0). Repeat the flag.
    argv.forEach((flag, i) => {
      if (flag !== '--check-ac') return
      const n = Number.parseInt(argv[i + 1] ?? '', 10)
      task.acceptanceCriteria.forEach(ac => { if (ac.index === n) ac.checked = true })
    })
    if (at('--append-notes') > 0) task.implementationNotes = [task.implementationNotes, argv[at('--append-notes') + 1]].filter(Boolean).join('\n\n')
  }
  task.acceptanceCriteriaCompleted = task.acceptanceCriteria.filter(ac => ac.checked).length

  return JSON.stringify(view, null, 2)
}

export type FakeBacklog = {
  /** Every argv the mod ran, `backlog` included, in order (run and spawn). */
  calls: string[][]
  /** The argv of `task edit` calls only. */
  edits: () => string[][]
  routes: Route[]
  /** Puts a route ahead of the others, so it wins. */
  route: (match: Route[0], reply: Route[1]) => void
  /** Serves `task <id> --json` from a recorded task with every edit sent so far applied. */
  liveTask: (id: string, base: FixtureName) => void
  watch: FakeWatch
  /** When true, `backlog` is not on PATH: every run and spawn fails to start. */
  missing: boolean
  /** What `$.process.run(argv)` gets: records the argv, then answers it or throws as the engine does. */
  run: (argv: readonly string[]) => CliReply
  /** What `$.process.spawn({ argv })` streams: records the argv, then the watch's pieces and its exit code. */
  spawn: (argv: readonly string[]) => AsyncIterator<string, number | null>
}

export const fakeBacklog = (on: On, routes: Route[] = []): FakeBacklog => {
  const fake: FakeBacklog = {
    calls: [],
    edits: () => fake.calls.filter(argv => argv[1] === 'task' && argv[2] === 'edit'),
    routes: [...routes],
    route: (match, reply) => {
      fake.routes.unshift([match, reply])
    },
    liveTask: (id, base) => {
      fake.route(`task ${id} --json`, () => ok(liveTaskJson(base, fake.edits(), id)))
    },
    watch: new FakeWatch(),
    missing: false,
    run: argv => {
      fake.calls.push([...argv])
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

    return { exitCode: 1, stdout: '', stderr: `fake backlog: no route for "${key}"\n` }
  }

  // A command that cannot start: the stand-in refuses the call with the engine's own words.
  on('process.run', (_, e) => {
    try {
      return { value: { ...fake.run(e.argv), isStdoutTruncated: false, isStderrTruncated: false } }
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
