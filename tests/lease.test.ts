// TASK-56: the lease that lets one session at a time collapse a task's log.
import { expect, test } from 'claude-code/testing'

import { createLease, LEASE_MS, LEASE_TRIES, type LeaseStore } from '../hooks/lib/lease.ts'
import { createFakeStore } from './support/session.ts'

const KEY = 'collapse:back-1'

/** A store and a clock that moves only by sleeping; `onSleep` is what others do meanwhile. */
const setUp = (onSleep: (slept: number) => void = () => {}) => {
  const store = createFakeStore()
  const shared: LeaseStore = {
    get: async key => store.get(key),
    set: async (key, value, ifVersion) => store.set(key, value, ifVersion),
    delete: async (key, ifVersion) => store.delete(key, ifVersion),
  }
  const time = { now: 1_000_000, slept: 0 }
  const clock = {
    now: async () => time.now,
    sleep: async (ms: number) => {
      time.now += ms
      onSleep(++time.slept)
    },
  }

  return { store, shared, time, withLease: createLease(shared, clock) }
}

test('TASK-56: the work runs while the lease is held, and the lease is given back, also when the work fails', async () => {
  const { store, withLease, time } = setUp()
  const got = await withLease(KEY, async () => store.get(KEY).value)
  expect(got).toEqual({ isHeld: true, value: { until: time.now + LEASE_MS } })
  expect(store.get(KEY).version).toBe(0)

  let thrown = ''
  await withLease(KEY, async () => Promise.reject(new Error('no'))).catch((error: Error) => (thrown = error.message))
  expect(thrown).toBe('no')
  expect(store.get(KEY).version).toBe(0)
})

test('TASK-56: a held lease is waited for, and taken once it is given back', async () => {
  const { store, withLease, time } = setUp(slept => {
    if (slept === 3) store.delete(KEY)
  })
  store.set(KEY, { until: time.now + LEASE_MS })
  expect(await withLease(KEY, async () => 'ran')).toEqual({ isHeld: true, value: 'ran' })
  expect(time.slept).toBe(3)
})

test('TASK-56: a lease that is never free, or a store that refuses, means the work does not run', async () => {
  const { store, shared, withLease, time } = setUp()
  const theirs = store.set(KEY, { until: time.now + LEASE_MS })
  let ran = false
  const work = async () => void (ran = true)
  expect(await withLease(KEY, work)).toEqual({ isHeld: false })
  expect(time.slept).toBe(LEASE_TRIES - 1)
  // The other session's lease is untouched.
  expect(store.get(KEY).version).toBe(theirs.version)

  const refusing = createLease({ ...shared, get: async () => Promise.reject(new Error('ELOCKED')) }, { now: async () => 0, sleep: async () => {} })
  expect(await refusing(KEY, work)).toEqual({ isHeld: false })
  // An engine that answers nothing to a conditional write gives no lease either.
  const silent = createLease({ ...shared, get: async () => ({ value: undefined, version: 0 }), set: async () => undefined }, { now: async () => 0, sleep: async () => {} })
  expect(await silent(KEY, work)).toEqual({ isHeld: false })
  expect(ran).toBe(false)
})

test('TASK-56: a lease that ran out, is malformed, or ends later than any lease can is taken over by one session only', async () => {
  for (const left of [{ until: 999_999 }, 'nonsense', null, {}, { until: 1_000_000 + LEASE_MS + 1 }]) {
    const { store, shared, time, withLease } = setUp()
    store.set(KEY, left)
    expect(await withLease(KEY, async () => 'ran')).toEqual({ isHeld: true, value: 'ran' })
    expect(time.slept).toBe(0)

    // Both read the old lease; one conditional write lands.
    store.set(KEY, left)
    const { version } = store.get(KEY)
    const [first, second] = [await shared.set(KEY, { until: 1 }, version), await shared.set(KEY, { until: 2 }, version)]
    expect([first?.isSet, second?.isSet]).toEqual([true, false])
  }
})

test('TASK-56: a session whose lease was taken over does not give the new holder\'s away', async () => {
  const { store, withLease } = setUp()
  await withLease(KEY, async () => void store.set(KEY, { until: 2_000_000 }))
  expect(store.get(KEY).value).toEqual({ until: 2_000_000 })
})
