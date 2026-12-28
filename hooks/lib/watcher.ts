// Keeps `backlog task list --json --watch` running and hands on each value it
// writes, so the pane refreshes on any change to a task file, whoever made it.
// The process runs for the session; stop() ends it (leaving the loop kills
// the child), and the engine kills it too when the mod unloads.
import { clean } from './clean.ts'
import { runFailure, splitNotices } from './backlog-client.ts'
import { JsonStreamReader } from './json-stream.ts'

export type WatchFailure = { code: 'watch-failed' | 'cli-missing' | 'no-project'; message: string }
export type WatchPiece = { stream: 'stdout' | 'stderr'; text: string }
/** Starts the child; the adapter wraps `$.process.spawn`. */
export type SpawnCli = (argv: readonly string[]) => AsyncIterator<WatchPiece, { code: number | null }>

export type Watch = { stop: () => void; done: Promise<void> }

export const WATCH_ARGV = ['backlog', 'task', 'list', '--json', '--watch'] as const

const NO_PROJECT = /No Backlog\.md project found/i

/** How much of the watch's stderr is kept: its tail (backlog.md 2.0 can warn about once a second, TASK-29). */
export const STDERR_KEEP = 4096

export const startWatch = (options: {
  spawn: SpawnCli
  onValue: (value: unknown) => void
  onFailed: (failure: WatchFailure) => void
}): Watch => {
  let stopped = false
  let child: AsyncIterator<WatchPiece, { code: number | null }> | undefined
  let wake: () => void = () => {}
  const stopSignal = new Promise<'stopped'>(resolve => {
    wake = () => resolve('stopped')
  })

  const run = async (): Promise<void> => {
    const reader = new JsonStreamReader()
    let stderr = ''
    let code: number | null = null
    try {
      child = options.spawn(WATCH_ARGV)
      for (;;) {
        const piece = await Promise.race([child.next(), stopSignal])
        if (stopped || piece === 'stopped') return
        if (piece.done) {
          code = piece.value.code
          break
        }
        if (piece.value.stream === 'stderr') stderr = (stderr + piece.value.text).slice(-STDERR_KEEP)
        else for (const value of reader.push(piece.value.text)) options.onValue(value)
      }
    } catch (thrown) {
      if (stopped) return
      const failure = runFailure(thrown)
      options.onFailed(failure.code === 'cli-missing' ? { code: 'cli-missing', message: failure.message } : { code: 'watch-failed', message: `The backlog watch failed: ${failure.message}` })

      return
    }
    if (stopped) return
    stderr = splitNotices(clean(stderr)).rest
    if (NO_PROJECT.test(stderr)) options.onFailed({ code: 'no-project', message: stderr.trim() })
    else options.onFailed({ code: 'watch-failed', message: `The backlog watch stopped (exit code ${code ?? 'none'}).${stderr.trim() ? ` ${stderr.trim()}` : ''}` })
  }

  const done = run()

  return {
    stop: () => {
      if (stopped) return
      stopped = true
      wake()
      void child?.return?.({ code: null })
    },
    done,
  }
}
