// TASK-30: every edit the mod sends goes through one queue, one at a time, so
// the mod never races itself: backlog.md 1.57.4 writes with no lock (a lost
// update), and 2.0 refuses the second of two edits at once.

export type WriteQueue = <T>(work: () => Promise<T>) => Promise<T>

export const createWriteQueue = (): WriteQueue => {
  let tail: Promise<unknown> = Promise.resolve()

  return work => {
    const run = tail.then(work, work)
    tail = run.catch(() => {})

    return run
  }
}

/** True when `line` stands as a whole line in `notes` (TASK-30's landed-line check). */
export const hasLine = (notes: string | null | undefined, line: string): boolean =>
  (notes ?? '').split('\n').some(one => one.replace(/\r$/, '') === line)
