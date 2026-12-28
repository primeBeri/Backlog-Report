// Shared set-up for mod tests: stand-ins for the engine calls the mod makes,
// a session start, and mounting the Task Report pane on a named surface.
import type { On } from 'claude-code'
import { mock, type Engine } from 'claude-code/testing'

import type { PaneState } from '../../hooks/lib/pane-state.ts'
import { shouldWatch } from '../../hooks/lib/watch-rule.ts'
import { activeCli, createFakeBacklog, json, jsonOf, ok, type CliVersion, type FakeBacklog, type Route } from './fake-backlog.ts'

declare const setTimeout: (run: () => void, ms: number) => unknown

export const SURFACES = ['terminal', 'desktop', 'vscode', 'mobile'] as const
export type Surface = (typeof SURFACES)[number]

export const PANE_ID = 'backlog-report'
/** What `$.session.cwd()` answers (TASK-67: a Windows path, as its one use is the Windows CLI lookup). */
export const PROJECT_DIR = 'C:\\work\\shop'


export const paneTarget = (surface: Surface, placement: 'dock' | 'inline' | 'widget' = 'dock') =>
  ({
    plugin: 'backlog-report',
    component: 'Pane',
    requestId: PANE_ID,
    surface,
    props: { title: 'Task Report', isFocused: false, bodyColumns: 60, placement, scroll: { offset: 0, bodyRows: 30 }, view: {} },
  }) as const

/** The mocked clock's time in every mod test: 18 Dec 2026, 15:00 local time (after every recorded log entry). */
export const NOW = new Date(2026, 11, 18, 15, 0).getTime()

export type FakeStore = {
  get: (key: string) => { value: unknown; version: number }
  set: (key: string, value: unknown, ifVersion?: number) => { isSet: boolean; version: number }
  delete: (key: string, ifVersion?: number) => { isDeleted: boolean; version: number }
  /** When set, every call is refused with this text, as when the store's own lock is not free in time. */
  refusal: string | undefined
}

/** `$.store` in memory, with the engine's versions (TASK-56): 0 while unset, a new one on every write, and a conditional write that lands only on its version. */
export const createFakeStore = (): FakeStore => {
  const held = new Map<string, { value: unknown; version: number }>()
  let last = 0
  const get = (key: string) => held.get(key) ?? { value: undefined, version: 0 }
  const misses = (key: string, ifVersion?: number) => ifVersion !== undefined && get(key).version !== ifVersion

  return {
    refusal: undefined,
    get,
    set: (key, value, ifVersion) => {
      if (misses(key, ifVersion)) return { isSet: false, version: get(key).version }
      held.set(key, { value: JSON.parse(JSON.stringify(value)), version: ++last })

      return { isSet: true, version: last }
    },
    delete: (key, ifVersion) => {
      if (misses(key, ifVersion)) return { isDeleted: false, version: get(key).version }

      return { isDeleted: held.delete(key), version: 0 }
    },
  }
}

const serveStore = (on: On): FakeStore => {
  const store = createFakeStore()
  on('store.get', (_, e) => {
    if (store.refusal) return { deny: store.refusal }
    const { value, version } = store.get(e.key)

    return e.isVersioned ? { value, version } : { value }
  })
  on('store.set', (_, e) => {
    if (store.refusal) return { deny: store.refusal }
    const got = store.set(e.key, e.value, e.ifVersion)

    return { value: e.ifVersion === undefined ? undefined : got }
  })
  on('store.delete', (_, e) => {
    if (store.refusal) return { deny: store.refusal }
    const got = store.delete(e.key, e.ifVersion)

    return { value: e.ifVersion === undefined ? undefined : got }
  })

  return store
}

/** Records what the mod asks of the engine's UI and registries; answers $.clock from NOW. */
/** Stand-in options: `openThrows` makes `$.ui.open` reject, as when no surface can place a pane. */
export type StandInOptions = { openThrows?: boolean; cli?: CliVersion }

export const standIns = (on: On, options: StandInOptions = {}) => {
  const seen = {
    opened: [] as { id: string; title?: string }[],
    toasts: [] as string[],
    statuses: [] as (string | undefined)[],
    commands: [] as string[],
    tools: [] as string[],
    toolSpecs: [] as Record<string, unknown>[],
    modelCalls: 0,
    clock: mock.clock(on, { now: NOW }),
    store: serveStore(on),
  }
  lastView = undefined
  const watchViews = async (_: unknown, e: { plugin?: string; key?: string; value?: unknown }, next: (e: never) => Promise<unknown>) => {
    if (e.plugin === 'backlog-report' && e.key === 'view') {
      const value = e.value as { shape?: string; value?: PaneState } | PaneState | undefined
      lastView = value && typeof value === 'object' && 'shape' in value && 'value' in value ? (value as { value: PaneState }).value : (value as PaneState)
    }

    return next(e as never)
  }
  on('state.set', watchViews as never)
  on('command.register', (_: unknown, e: { name: string }) => {
    seen.commands.push(e.name)

    return { value: { command: e.name } }
  })
  on('tool.register', (_, e) => {
    seen.tools.push(e.name)
    seen.toolSpecs.push(e as unknown as Record<string, unknown>)

    return { value: { tool: `mcp__backlog-report__${e.name}` } }
  })
  on('ui.open', (_, e) => {
    if (options.openThrows) throw new Error('no surface can place this pane')
    seen.opened.push({ id: e.id, ...(e.title === undefined ? {} : { title: e.title }) })

    return { value: { isPlaced: true } }
  })
  on('ui.toast', (_, e) => {
    seen.toasts.push(String(e.text))

    return { value: undefined }
  })
  on('ui.status', (_, e) => {
    seen.statuses.push(e.text)

    return { value: undefined }
  })
  on('model.complete', () => {
    seen.modelCalls += 1

    return { deny: 'no model calls in tests' }
  })
  on('model.fork', () => {
    seen.modelCalls += 1

    return { deny: 'no model calls in tests' }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: PROJECT_DIR }))
  on('session.end', (_, e) => ({ sessionId: e.sessionId }))

  return seen
}

/** The usual world: one task In Progress (BACK-1 at 2 / 5), on 1.57.4. */
export const oneInProgress: Route[] = [
  ['task list --json', ok(json('task-list.one-in-progress.json'))],
  ['task BACK-1 --json', ok(json('task.BACK-1.json'))],
]

/** The fake of the test now running: startSession waits on its watch. */
let current: FakeBacklog | undefined

/** The usual world on a given CLI version. */
export const oneInProgressOn = (cli: CliVersion): Route[] => [
  ['task list --json', ok(jsonOf(cli, 'task-list.one-in-progress.json'))],
  ['task BACK-1 --json', ok(jsonOf(cli, 'task.BACK-1.json'))],
]

export const world = (on: On, routes?: Route[], options: StandInOptions = {}) => {
  const cli = options.cli ?? activeCli()
  const fake = createFakeBacklog(cli)(on, routes ?? oneInProgressOn(cli))
  current = fake

  return { fake, seen: standIns(on, options) }
}

/** The last view the mod wrote to its state, seen from beneath its state.set calls. */
let lastView: PaneState | undefined

/** What the pane shows now, as the mod last wrote it. */
export const viewOf = async (_: Engine): Promise<PaneState | undefined> => lastView

/**
 * session.start does not wait for the first refresh (TASK-29): this waits
 * until it has drawn something and, when the state calls for one, started the watch.
 */
export const settleStartup = async ($: Engine) => {
  await waitFor(async () => {
    const view = await viewOf($)

    return view !== undefined && view.kind !== 'loading' && (!shouldWatch(view) || (current?.watch.starts ?? 1) > 0)
  })
}

/**
 * Starts the session. Unless `keepWatch`, the session's watch is then ended:
 * while a watch stream is open every act on a mounted drawing waits ~500 ms
 * for it to settle, so only the tests about the watch keep it running.
 */
export const startSession = async ($: Engine, surface: Surface = 'terminal', { keepWatch = false } = {}) => {
  await $.session.start({ cwd: '/project', surface, isInteractive: true } as never)
  await settleStartup($)
  if (!keepWatch) await endSession($)
}

export const endSession = async ($: Engine) => {
  await $.session.end({ reason: 'other', sessionId: 'test', resume: { id: 'test' } } as never)
}

/**
 * The progress bar's shown text ("Acceptance criteria 2 / 5"). Mobile keeps a
 * Progress element; the other surfaces' test drawings show it as its texts.
 */
export const progressText = async (ui: { find: (q: { type: string; text?: RegExp }) => Promise<{ text?: string } | undefined> }) =>
  (await ui.find({ type: 'Progress' }))?.text ?? (await ui.find({ type: 'Text', text: /^Acceptance criteria/ }))?.text

/**
 * Moves the mocked clock past the collapse's wait (TASK-30: about 3 s after
 * the move), in steps, so a wait that starts a little later is passed too.
 */
export const passCollapseWait = async (seen: { clock: { advance: (ms: number) => Promise<unknown> } }) => {
  for (let step = 0; step < 6; step++) {
    await seen.clock.advance(1_000)
    await sleep(20)
  }
}

export const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

/** Polls until `check` passes or `ms` elapse; resolves with the elapsed time. */
export const waitFor = async (check: () => boolean | Promise<boolean>, ms = 2000): Promise<number> => {
  const started = Date.now()
  for (;;) {
    if (await check()) return Date.now() - started
    if (Date.now() - started > ms) throw new Error(`condition not met within ${ms} ms`)
    await sleep(10)
  }
}

/** The shown text of every element of a type in a mounted pane. */
export const textsOf = async (ui: { findAll: (q: { type: string }) => Promise<readonly { text?: string }[]> }, type = 'Text') =>
  (await ui.findAll({ type })).map(found => found.text ?? '')

// TASK-32 AC 5: the main suites run once per recorded CLI version.
import { test as kitTest } from 'claude-code/testing'
import { CLI_VERSIONS } from '../fixtures/fixtures.generated.ts'
import { useCli, useV2, V2_VERSIONS } from './fake-backlog.ts'

/**
 * Registers a suite once per recorded CLI version: each test's name starts
 * with `[<version>]`, and while it registers and runs, the fixture helpers
 * (json, recorded, fixture, liveTaskJson) and world() read that version.
 */
export const forEachCli = (suite: (cli: CliVersion, test: typeof kitTest) => void) => {
  for (const cli of CLI_VERSIONS) {
    useCli(cli)
    const test = ((name: string, ...rest: unknown[]) => {
      const body = rest.at(-1) as (...args: unknown[]) => unknown
      const run = async (...args: unknown[]) => {
        useCli(cli)
        return body(...args)
      }

      return (kitTest as (...args: unknown[]) => unknown)(`[${cli}] ${name}`, ...rest.slice(0, -1), run)
    }) as unknown as typeof kitTest
    suite(cli, test)
  }
  useCli('1.57.4')
}

/**
 * Registers a 2.x-only test once per recorded 2.x version (TASK-51): while it
 * runs, v2Cli() names that version. The helpers' own default stays 1.57.4.
 */
export const testV2 = ((name: string, ...rest: unknown[]) => {
  for (const cli of V2_VERSIONS) {
    const body = rest.at(-1) as (...args: unknown[]) => unknown
    const run = async (...args: unknown[]) => {
      useV2(cli)
      try {
        return await body(...args)
      } finally {
        useV2(V2_VERSIONS[0]!)
      }
    }
    ;(kitTest as (...args: unknown[]) => unknown)(`[${cli}] ${name}`, ...rest.slice(0, -1), run)
  }
}) as unknown as typeof kitTest
