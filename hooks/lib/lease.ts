// TASK-56 (decision-7): one session at a time does a piece of work. The lease
// is a value in the plugin's store, which every session of this user shares:
// only one conditional write of a version lands. It runs out by itself, so a
// session that died holding it blocks nobody for long.

/** `$.store`, as the lease uses it: a key stands at version 0 while unset, and a write lands only on the version named. */
export type LeaseStore = {
  get: (key: string) => Promise<{ value: unknown; version: number }>
  set: (key: string, value: unknown, ifVersion: number) => Promise<{ isSet: boolean; version: number } | undefined>
  delete: (key: string, ifVersion: number) => Promise<unknown>
}
export type LeaseClock = { now: () => Promise<number>; sleep: (ms: number) => Promise<void> }

/** Runs `work` while this session alone holds `key`; `isHeld` is false when the lease was not free in time and `work` did not run. */
export type WithLease = <T>(key: string, work: () => Promise<T>) => Promise<{ isHeld: true; value: T } | { isHeld: false }>

/** Longer than a collapse can take: four tries of a 20 s read and a 30 s edit, and the edits queued before it. */
export const LEASE_MS = 5 * 60_000
/** How often a taken lease is asked for again, and the wait between. */
export const LEASE_TRIES = 10
export const LEASE_WAIT_MS = 1_000

/** Whether a stored lease still counts at `now`. One that ends later than any lease could is from a clock set back. */
const isRunning = (value: unknown, now: number): boolean => {
  const until = (value as { until?: unknown } | null | undefined)?.until

  return typeof until === 'number' && until > now && until <= now + LEASE_MS
}

export const createLease = (store: LeaseStore, clock: LeaseClock): WithLease => {
  /** The version this session's lease stands at, or undefined when another holds it or the store refused. */
  const take = async (key: string): Promise<number | undefined> => {
    try {
      const { value, version } = await store.get(key)
      const now = await clock.now()
      if (isRunning(value, now)) return undefined
      const got = await store.set(key, { until: now + LEASE_MS }, version)

      return got?.isSet ? got.version : undefined
    } catch {
      return undefined
    }
  }

  return async (key, work) => {
    let mine = await take(key)
    for (let tries = 1; mine === undefined && tries < LEASE_TRIES; tries++) {
      await clock.sleep(LEASE_WAIT_MS)
      mine = await take(key)
    }
    if (mine === undefined) return { isHeld: false }
    try {
      return { isHeld: true, value: await work() }
    } finally {
      // One that cannot be given back runs out.
      await store.delete(key, mine).catch(() => {})
    }
  }
}
