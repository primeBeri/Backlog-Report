// TASK-40: the watch emits only when `task list --json` changes, so a hand
// edit to a task's notes alone, or a second edit in the same second, never
// reaches the pane through it (CC-5, PF-10, B9). Two things fill the gap,
// both ending in the same `task <id> --json` read of the shown task:
//
// - about 1.2 s after each watch value, the shown task is read once more,
//   debounced (catches a second edit in the same second);
// - the shown task's file is checked with a stat (size and modification time,
//   never its text) once a second for five minutes after any activity (a
//   refresh, which every watch value, report_progress and /report cause, or a
//   submitted prompt); a change is read through the CLI shortly after (catches
//   a hand edit that changes nothing in the list). After a quiet spell the
//   checks stop until the next activity, which then catches up.
//
// Task data still comes only from the CLI (CLAUDE.md "CLI only"): the file is
// a trigger, never parsed. The minute tick stays free of CLI calls.

/** How long after a watch value the shown task is read again. */
export const REREAD_AFTER_WATCH_MS = 1_200
/** How long after a file change is seen the shown task is read again (edits often come in bursts). */
export const REREAD_AFTER_FILE_CHANGE_MS = 300
/** How often the shown task's file is checked. */
export const FILE_CHECK_MS = 1_000
/** How long after the last activity the checks go on. */
export const FILE_CHECK_WINDOW_MS = 5 * 60_000

/** What a stat of the task file says: enough to see that it changed. */
export type FileStamp = { size: number; mtimeMs: number }

/**
 * The shown task's file, relative to the session folder: the `path` in the
 * `task <id> --json` output (both CLI versions give it, relative to the
 * project), under the list entry's `treePath` at a backlog.md 2.x workspace
 * root. Undefined when the JSON gives no path.
 */
export const taskFileOf = (json: unknown, treePath?: string): string | undefined => {
  const path = (json as { task?: { path?: unknown } } | null)?.task?.path
  if (typeof path !== 'string' || path.trim() === '') return undefined
  const tree = (treePath ?? '').trim().replace(/[\\/]+$/, '')

  return tree === '' || tree === '.' ? path : `${tree}/${path}`
}

/** Whether a later stamp shows the file changed; with either missing, nothing is known to have changed. */
export const stampChanged = (before: FileStamp | undefined, after: FileStamp | undefined): boolean =>
  before !== undefined && after !== undefined && (before.size !== after.size || before.mtimeMs !== after.mtimeMs)

/**
 * A debounce over an injected wait: each poke waits its own time, and only the
 * last poke's wait runs `run`. Resolves when that poke's wait is over (and its
 * run, if it was the last).
 */
export const createDebounce = (wait: (ms: number) => Promise<void>, run: () => unknown) => {
  let latest = 0

  return async (ms: number): Promise<void> => {
    latest += 1
    const mine = latest
    await wait(ms)
    if (mine === latest) await run()
  }
}
