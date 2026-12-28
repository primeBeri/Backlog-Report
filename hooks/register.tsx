// The adapter: the only module that imports the Claude Code mods API or calls
// `$`. Everything it draws or sends is computed by the pure modules in ./lib;
// this file only moves data between them and the engine.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderElement, Timer } from 'claude-code'

import { createBacklogClient, type BacklogClient } from './lib/backlog-client.ts'
import { buildEditArgs, reportProblem, type Report } from './lib/build-edit-args.ts'
import { createWriteQueue, hasLine } from './lib/write-queue.ts'
import { profileOf, type CliProfile } from './lib/cli-version.ts'
import { clean } from './lib/clean.ts'
import { statusMoves } from './lib/collapse.ts'
import { createDirectCliCache, findDirectCli } from './lib/direct-cli.ts'
import { createLease, type WithLease } from './lib/lease.ts'
import { runCollapse, type CollapseOutcome } from './lib/run-collapse.ts'
import { elsewhereCandidates, elsewhereToast, readElsewhere, type Elsewhere } from './lib/elsewhere.ts'
import { needsYouChange, type NeedsYouChange } from './lib/needs-you.ts'
import { statusChange, type StatusChange } from './lib/status-line.ts'
import { REPORT_STATES } from './lib/parse-log.ts'
import { PROMPT_SECTION_ID, PROMPT_SECTION_TEXT } from './lib/prompt-guide.ts'
import { keepShown, LOADING, refreshPane, TASK_NOT_FOUND, type PaneState } from './lib/pane-state.ts'
import { buildPaneTree, LATE_LINE, type PaneNode } from './lib/pane-tree.ts'
import { toViewModel } from './lib/view-model.ts'
import { DEFAULT_IN_PROGRESS } from './lib/select-active-task.ts'
import { createDebounce, FILE_CHECK_MS, FILE_CHECK_WINDOW_MS, REREAD_AFTER_FILE_CHANGE_MS, REREAD_AFTER_WATCH_MS, stampChanged, type FileStamp } from './lib/reread.ts'
import { schemaProblem } from './lib/schema.ts'
import { startWatch, type SpawnCli, type Watch } from './lib/watcher.ts'
import { shouldWatch } from './lib/watch-rule.ts'
import { isTaskId, NEEDS_PROJECT, parseRef, projectFor, projectsWith, refKey, summariesOf, type TaskRef } from './lib/task-ref.ts'

import type { BacklogReportView } from '../types/index.d.ts'

type $ = EngineInterface

// The state contract must be self-contained, so it restates PaneState; this
// line fails to compile if the two ever differ.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
export const CONTRACT_MATCHES_PANE_STATE: Same<BacklogReportView, PaneState> = true

const PANE = 'backlog-report'
const TITLE = 'Task Report'
const TOOL = 'mcp__backlog-report__report_progress'

const REPORT_TOOL = {
  name: 'report_progress',
  title: 'Report progress',
  description:
    'Report progress on the Backlog.md task you are working on. Writes one dated line to the task\'s implementation notes and checks any acceptance criteria you name, through the backlog CLI, and updates the Task Report pane beside the chat. Call it when you start a task, each time an acceptance criterion is met, when you are blocked or waiting for approval, and when you finish.',
  inputSchema: {
    type: 'object',
    properties: {
      taskId: { type: 'string', description: 'The Backlog.md task ID, for example "BACK-12".' },
      step: { type: 'string', description: 'What you are doing now, in a few words (one line).' },
      note: { type: 'string', description: 'Optional detail; for blocked or awaiting-approval, what you need from the user.' },
      checkAc: { type: 'array', items: { type: 'integer', minimum: 1 }, description: 'Numbers of acceptance criteria met since the last report.' },
      checkDod: { type: 'array', items: { type: 'integer', minimum: 1 }, description: 'Numbers of Definition of Done items met since the last report.' },
      state: { type: 'string', enum: [...REPORT_STATES], description: 'working, blocked, awaiting-approval or done.' },
      project: {
        type: 'string',
        description: 'backlog.md 2.x workspaces only: the project the task is in, as backlog workspace list names it ("." for the workspace root). Leave it out otherwise.',
      },
    },
    required: ['taskId', 'step', 'state'],
    additionalProperties: false,
  },
  isDeferred: false,
} as const

const pinnedAtom = atom({ plugin: 'backlog-report', key: 'pinned' } as const, null)
const autoOpenedAtom = atom({ plugin: 'backlog-report', key: 'autoOpened' } as const, false)
const announcedAtom = atom({ plugin: 'backlog-report', key: 'announced' } as const, null)
const statusAtom = atom({ plugin: 'backlog-report', key: 'status' } as const, null)
const lastActiveAtom = atom({ plugin: 'backlog-report', key: 'lastActive' } as const, null)
// TASK-33 (decision-9 D8): when the pin was set and when lastActive became a new task; the newer wins.
const pinnedAtAtom = atom({ plugin: 'backlog-report', key: 'pinnedAt' } as const, 0)
const lastActiveAtAtom = atom({ plugin: 'backlog-report', key: 'lastActiveAt' } as const, 0)
const nowAtom = atom({ plugin: 'backlog-report', key: 'now' } as const, 0)
const watchedAtom = atom({ plugin: 'backlog-report', key: 'watched' } as const, {} as Record<string, string>)
const noticesAtom = atom({ plugin: 'backlog-report', key: 'notices' } as const, [] as string[])
// TASK-50: tasks report_progress named, the other ones that need the user, and the needs-you keys already toasted.
const reportedAtom = atom({ plugin: 'backlog-report', key: 'reported' } as const, [] as string[])
const elsewhereAtom = atom({ plugin: 'backlog-report', key: 'elsewhere' } as const, [] as Elsewhere[])
const toastedAtom = atom({ plugin: 'backlog-report', key: 'toasted' } as const, [] as string[])
// Change the tag when PaneState changes shape: a reload keeps what the old code stored.
const viewAtom = atom({ plugin: 'backlog-report', key: 'view' } as const, LOADING, { shape: 'view-9' })

/** The CLI without its cmd.exe shim, looked up on a refusal (decision-8) and kept once found; a failed lookup is not kept (TASK-41). */
let directCli: (() => Promise<string[] | undefined>) | undefined
/** One queue for every edit the mod sends (TASK-30). */
const writes = createWriteQueue()

const clientFor = ($: $): BacklogClient =>
  createBacklogClient((argv, init) => $.process.run(argv, init), {
    direct: () =>
      (directCli ??= createDirectCliCache(() =>
        findDirectCli(
          argv => $.process.run(argv),
          path => $.fs.read(path) as Promise<string>,
          () => $.session.cwd(),
        ),
      ))(),
    queue: writes,
    wait: ms => $.clock.sleep(ms),
    onNotice: line => void noticeOnce($, line).catch(() => {}),
  })

/** TASK-56: one collapse of a task at a time, across this user's sessions. */
const leaseFor = ($: $): WithLease =>
  createLease(
    {
      get: key => $.store.get(key, { isVersioned: true }),
      set: (key, value, ifVersion) => $.store.set(key, value, { ifVersion }),
      delete: (key, ifVersion) => $.store.delete(key, { ifVersion }),
    },
    { now: () => $.clock.now(), sleep: ms => $.clock.sleep(ms) },
  )

/** Every toast the mod shows, without control characters (TASK-57). */
const toast = ($: $, text: string): void => {
  $.ui.toast(clean(text))
}

/** B5 (decision-9 D3): the upgrade notice of backlog.md 2.x, as one toast per notice per session. */
async function noticeOnce($: $, line: string): Promise<void> {
  let fresh = false
  await update($, noticesAtom, seen => {
    fresh = !seen.includes(line)

    return fresh ? [...seen, line] : seen
  })
  if (fresh) toast($, `backlog.md upgraded this project's Backlog.md files: "${line}". Review the change with git status and commit it.`)
}

type Detected = { ok: true; cli: CliProfile } | { ok: false; state: PaneState }

/**
 * TASK-32 (decision-10): one `backlog --version` for the module's life,
 * awaited by every refresh (session.start, /report, Retry, the watch's
 * values), the collapse and report_progress, so none of them races it. A
 * failure is not kept: the next call asks again. Retry always asks again.
 */
let detected: Promise<Detected> | undefined

function detect($: $): Promise<Detected> {
  detected ??= (async (): Promise<Detected> => {
    const got = await clientFor($).version()
    if (!got.ok) return { ok: false, state: { kind: 'error', code: got.error.code, message: got.error.message } }
    const profile = profileOf(got.value)

    return profile.ok ? { ok: true, cli: profile.profile } : { ok: false, state: { kind: 'error', code: 'unsupported', message: profile.message } }
  })()
  const mine = detected
  void mine.then(found => {
    if (!found.ok && detected === mine) detected = undefined
  })

  return mine
}

/** `$.process.spawn` as the watcher takes it: return() ends the child at once. */
const spawnFor =
  ($: $): SpawnCli =>
  argv => {
    const stream = $.process.spawn({ argv })

    return {
      next: async () => {
        const piece = await stream.next()

        return piece.done ? { done: true, value: { code: piece.value?.code ?? null } } : { done: false, value: { stream: piece.value.stream, text: piece.value.text } }
      },
      return: async () => {
        await stream.return(undefined as never)

        return { done: true, value: { code: null } }
      },
    }
  }

/** Turns a plain pane node into the surface's element of the same name. */
type Drawn = ReturnType<typeof h>

const toElement = (node: PaneNode, els: Record<string, unknown>, onAction: (action: 'retry') => Promise<void>): Drawn => {
  const tag = els[node.type] as Parameters<typeof h>[0]
  switch (node.type) {
    case 'Box':
      return h(tag, node.props, ...node.children.map(child => toElement(child, els, onAction)))
    case 'Text':
      return h(tag, node.props, node.text)
    case 'Progress':
      return h(tag, node.props)
    case 'Button':
      return h(tag, { ...node.props, onPress: () => onAction(node.action) })
  }
}

/** The task a pane state shows, as a reference (with its 2.x workspace project). */
const shownRef = (state: PaneState): TaskRef | undefined =>
  state.kind === 'task' ? { id: state.vm.header.id, ...(state.vm.header.project ? { project: state.vm.header.project.id } : {}) } : undefined

/** What /report <id> found for the id asked (TASK-33). */
type Asked =
  | { kind: 'none' }
  | { kind: 'found'; ref: TaskRef; status: string }
  | { kind: 'missing'; asked: string }
  | { kind: 'no-id'; asked: string }
  | { kind: 'unread'; asked: string; message: string }

const label = (ref: TaskRef): string => (ref.project === undefined ? ref.id : `${ref.project}/${ref.id}`)

const summary = (state: PaneState, asked: Asked): string => {
  const header = state.kind === 'task' ? state.vm.header : undefined
  const shown = header ? `${header.project ? `${header.project.name} · ` : ''}${header.id} ${header.title}` : undefined
  const ref = shownRef(state)
  let before = ''
  if (asked.kind === 'missing') before = `No task ${asked.asked} was found. `
  if (asked.kind === 'no-id') before = `"${asked.asked}" is not a task ID (for example BACK-12, or shop/BACK-12 in a workspace). `
  if (asked.kind === 'unread') before = `backlog could not read ${asked.asked}: ${asked.message.trim()} `
  // A late view (TASK-60) says nothing about which task comes first.
  if (asked.kind === 'found' && ref && header && state.kind === 'task' && !state.isLate) {
    const want = asked.ref
    const isShown = ref.id.toLowerCase() === want.id.toLowerCase() && (want.project === undefined || ref.project?.toLowerCase() === want.project.toLowerCase())
    if (!isShown)
      before = `${label(want)} (${asked.status}) is pinned, but ${header.project ? `${header.project.name} · ` : ''}${header.id} is ${header.status} and comes first: the pane shows the pinned task while it is ${inProgress} or no task is. `
  }
  if (shown) return `${before}Task Report: ${shown}${state.kind === 'task' && state.vm.progress ? ` (${state.vm.progress.label} AC)` : ''}.${state.kind === 'task' && state.isLate ? ` ${LATE_LINE}` : ''}`

  return `${before}Task Report: ${state.kind === 'empty' || state.kind === 'error' ? state.message : 'loading.'}`
}

/** Pins a task (report_progress, /report <id>) by its refKey, and notes when (D8). */
async function pin($: $, key: string): Promise<void> {
  const now = await $.clock.now()
  await update($, pinnedAtom, () => key)
  await update($, pinnedAtAtom, () => now)
}

/** The CLI's own id in `task <id> --json` output (it reads `1` and `task-1` as TASK-1); undefined if absent. */
const idIn = (json: unknown): string | undefined => {
  const id = (json as { task?: { id?: unknown } } | null)?.task?.id

  return typeof id === 'string' && id.trim() !== '' ? id : undefined
}

const sameStatus = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()

// Module state: a reload starts it over, and session.start runs again after one.
let inProgress = DEFAULT_IN_PROGRESS
let collapseOn = true
let watch: Watch | undefined
let tick: Timer | undefined
let generation = 0
/** Bumped by session.start and session.end, so start-up work that outlives its session starts no watch. */
let sessionCount = 0
// TASK-40: the re-read of the shown task that the watch cannot see a reason for.
/** The newest task list: a watch value as soon as it arrives, or what a finished refresh read. A re-read reuses it, so only `task <id> --json` runs. */
let lastList: unknown
/** The shown task's file (relative to the session folder) and its last stat. */
let shownFile: string | undefined
let fileStamp: FileStamp | undefined
let fileCheck: Timer | undefined
let checkingFile = false
/** The checks run until this time (mocked in tests), FILE_CHECK_WINDOW_MS after the last activity. */
let checkUntil = 0
let rereadPoke: ((ms: number) => Promise<void>) | undefined
/** TASK-58: whether the newest refresh is still running, and whether a re-read fell due meanwhile. */
let isRefreshing = false
let isRereadDue = false

/** The time the pane's time-based parts read (decision-5): now, written to $.state. */
async function stamp($: $): Promise<void> {
  const now = await $.clock.now()
  await update($, nowAtom, () => now)
}

/** One tick a minute keeps the stale hint and elapsed time current; no CLI or model calls. */
function ensureTicking($: $): void {
  if (tick !== undefined) return
  tick = $.clock.every(60_000, () => void stamp($).catch(() => {}))
}

function stopTicking(): void {
  tick?.cancel()
  tick = undefined
}

/**
 * TASK-40: reads the shown task again after `ms`, debounced: only the last
 * request runs. Only while the watch runs, so a failed watch's message is
 * never drawn over (TASK-29) and nothing runs after the session ends.
 */
function rereadSoon($: $, ms: number): void {
  rereadPoke ??= createDebounce(
    wait => $.clock.sleep(wait),
    () => reread($),
  )
  void rereadPoke(ms).catch(() => {})
}

/**
 * TASK-58: reads the shown task again from the last list. A refresh still
 * running may hold a newer list, so the re-read waits for it to end instead of
 * replacing it, and then runs once.
 */
async function reread($: $): Promise<void> {
  if (watch === undefined) return
  if (isRefreshing) {
    isRereadDue = true

    return
  }
  await refresh($, lastList)
}

/**
 * TASK-40: once a second, a stat of the shown task's file (never its text); a
 * change asks for a re-read. No CLI call otherwise. The checks run for
 * FILE_CHECK_WINDOW_MS after the last activity, then stop until the next.
 */
function keepCheckingFile($: $, now: number): void {
  checkUntil = Math.max(checkUntil, now + FILE_CHECK_WINDOW_MS)
  if (fileCheck !== undefined) return
  fileCheck = $.clock.every(FILE_CHECK_MS, () => void checkFile($).catch(() => {}))
}

async function checkFile($: $): Promise<void> {
  const file = shownFile
  if ((await $.clock.now()) > checkUntil) {
    fileCheck?.cancel()
    fileCheck = undefined

    return
  }
  if (checkingFile || file === undefined || watch === undefined) return
  checkingFile = true
  try {
    const stat = await $.fs.stat(file)
    const now: FileStamp = { size: stat.size, mtimeMs: stat.mtimeMs }
    // The pane may have moved to another task while the stat ran.
    if (file !== shownFile) return
    const changed = stampChanged(fileStamp, now)
    fileStamp = now
    if (changed) rereadSoon($, REREAD_AFTER_FILE_CHANGE_MS)
  } catch {
    // No such file here (a project found above the session folder, say): no check, and no CLI call.
    fileStamp = undefined
  } finally {
    checkingFile = false
  }
}

function stopFileChecking(): void {
  fileCheck?.cancel()
  fileCheck = undefined
  checkUntil = 0
  shownFile = undefined
  fileStamp = undefined
  lastList = undefined
  rereadPoke = undefined
  isRereadDue = false
}

/** Rebuilds the pane from the CLI (or from a watch value); the newest refresh wins. */
async function refresh($: $, list?: unknown): Promise<PaneState> {
  generation += 1
  const mine = generation
  isRefreshing = true
  // TASK-58: a watch value's list is the newest from the moment it arrives, however long this refresh takes.
  if (list !== undefined) lastList = list
  try {
    return await rebuild($, mine, list)
  } finally {
    if (mine === generation) {
      isRefreshing = false
      if (isRereadDue) {
        isRereadDue = false
        void reread($).catch(() => {})
      }
    }
  }
}

/** The work of refresh `mine`: reads, and draws if no newer refresh has started. */
async function rebuild($: $, mine: number, list?: unknown): Promise<PaneState> {
  const pinned = await read($, pinnedAtom)
  const lastActive = await read($, lastActiveAtom)
  const lastActiveNewer = (await read($, lastActiveAtAtom)) > (await read($, pinnedAtAtom))
  const found = await detect($)
  const { state: answered, tasks, file, list: used } = found.ok
    ? await refreshPane({ client: clientFor($), pinned, inProgress, lastActive, lastActiveNewer, cli: found.cli, ...(list === undefined ? {} : { list }) })
    : { state: found.state, tasks: null, file: undefined, list: undefined }
  const state = keepShown(await read($, viewAtom), answered)
  const isLate = state.kind === 'task' && state.isLate === true
  // TASK-50: other reported tasks still In Progress that need the user (no read unless there are any).
  const candidates = found.ok && tasks && !isLate ? elsewhereCandidates(await read($, reportedAtom), tasks, shownRef(state), inProgress) : []
  const elsewhere = found.ok && candidates.length > 0 ? await readElsewhere({ client: clientFor($), candidates, cli: found.cli, inProgress }) : []
  if (mine === generation) {
    if (used !== undefined) lastList = used
    // TASK-40: a new shown file starts its checks from the next stat.
    if (file !== shownFile && !isLate) {
      shownFile = file
      fileStamp = undefined
    }
    // FR-12: remember the task last shown In Progress, so its Done card can follow;
    // D8: and when it became the last active task.
    const ref = shownRef(state)
    if (ref && state.kind === 'task' && sameStatus(state.vm.header.status, inProgress)) {
      const key = refKey(ref)
      let changed = false
      await update($, lastActiveAtom, previous => {
        changed = previous !== key

        return key
      })
      if (changed) {
        const now = await $.clock.now()
        await update($, lastActiveAtAtom, () => now)
      }
    }
    await stamp($)
    ensureTicking($)
    keepCheckingFile($, await $.clock.now())
    await update($, viewAtom, (): PaneState => state)
    if (!isLate) await update($, elsewhereAtom, (): Elsewhere[] => elsewhere)
    await announce($, state)
    for (const item of elsewhere) if (await toastOnce($, item.key)) toast($, elsewhereToast(item))
    // TASK-21: a task seen In Progress this session moved off it; the CLI says whether it is final.
    if (tasks) {
      let moved: string[] = []
      await update($, watchedAtom, watched => {
        const seen = statusMoves(watched, tasks, inProgress)
        moved = seen.moved

        return seen.next
      })
      // In the background: the collapse waits before it writes (TASK-30), and nothing should wait on it.
      if (collapseOn) for (const key of moved) void collapseOnce($, key).catch(() => {})
    }
  }

  return state
}

/** What the collapse of `id` says in a toast; undefined when there was nothing to do. */
const collapseToast = (id: string, outcome: CollapseOutcome): string | undefined => {
  switch (outcome.kind) {
    case 'nothing':
      return undefined
    case 'changed':
      return `backlog-report left the report log of ${id} as it is: its notes changed while the collapse waited.`
    case 'busy':
      return `backlog-report left the report log of ${id} as it is: another session was still writing to it.`
    case 'failed':
      return `backlog-report could not collapse the report log of ${id}: ${outcome.message}`
    case 'collapsed':
      return `backlog-report collapsed ${outcome.entries} report log ${outcome.entries === 1 ? 'entry' : 'entries'} of ${id} into its final summary.`
  }
}

/**
 * TASK-21 (decision-7): moves the report log of a task just seen leaving In
 * Progress into its final summary, if the CLI shows it in its final status
 * (runCollapse). Each move is handled once (statusMoves), so a refusal is not
 * tried again later.
 */
async function collapseOnce($: $, key: string): Promise<void> {
  const found = await detect($)
  if (!found.ok) return
  // TASK-24: the key is `project/id` at a 2.x workspace root.
  const { id, project: named } = parseRef(key)
  const project = projectFor(found.cli, named)
  const outcome = await runCollapse(
    { client: clientFor($), cli: found.cli, withLease: leaseFor($), sleep: ms => $.clock.sleep(ms) },
    { id, ...(project === undefined ? {} : { project }) },
  )
  const words = collapseToast(id, outcome)
  if (words) toast($, words)
  if (outcome.kind === 'collapsed') await refresh($)
}

/**
 * FR-7: one toast per change to needs-you. FR-10 and FR-7 share the status
 * line (decision-3): the marker while needs-you lasts, else the task entry.
 */
async function announce($: $, state: PaneState): Promise<void> {
  let change: NeedsYouChange = { next: null }
  // update may run the function again on a conflicting write: act only on the run that landed.
  await update($, announcedAtom, previous => {
    change = needsYouChange(previous, state)

    return change.next
  })
  // TASK-50: a reason already toasted as an Also needs you line is not toasted again.
  if (change.toast && change.next !== null && (await toastOnce($, change.next))) toast($, change.toast)
  let line: StatusChange = { next: null }
  await update($, statusAtom, previous => {
    line = statusChange(previous, state)

    return line.next
  })
  if (line.status !== undefined) $.ui.status(line.status === null ? undefined : clean(line.status))
}

/** TASK-50: whether a needs-you key is new this session (and records it): one toast per reason, banner or line. */
async function toastOnce($: $, key: string): Promise<boolean> {
  let fresh = false
  await update($, toastedAtom, seen => {
    fresh = !seen.includes(key)

    return fresh ? [...seen, key] : seen
  })

  return fresh
}

async function showFailure($: $, failure: { code: 'watch-failed' | 'cli-missing' | 'no-project'; message: string }): Promise<void> {
  // Forget the dead watch, so the next successful refresh starts a new one.
  watch = undefined
  // A refresh already in flight must not draw over the failure (TASK-29).
  generation += 1
  isRefreshing = false
  isRereadDue = false
  const state: PaneState = { kind: 'error', code: failure.code, message: failure.message }
  await update($, viewAtom, (): PaneState => state)
  // No live data: clear the status line entry and any Needs-you marker.
  await announce($, state)
}

/** Starts the watch if none is running and the state allows one (shouldWatch). */
function ensureWatching($: $, state: PaneState): void {
  if (watch === undefined && shouldWatch(state)) startWatching($)
}

function startWatching($: $): void {
  watch?.stop()
  watch = startWatch({
    spawn: spawnFor($),
    // Background work: a failure here (the session ending under it) must not go unhandled.
    onValue: value => {
      void refresh($, value).catch(() => {})
      // TASK-40: a second edit in the same second changes nothing the watch sees.
      rereadSoon($, REREAD_AFTER_WATCH_MS)
    },
    onFailed: failure => void showFailure($, failure).catch(() => {}),
  })
}

function stopWatching(): void {
  watch?.stop()
  watch = undefined
}

/** Serves one report_progress call: one task edit, then the pane redrawn from the task file. */
// The result is a plain string: Claude Code 2.1.353 refuses a plugin tool's
// result unless it is a string, an array of content blocks or undefined, and
// the model then reads the call as failed although the edit landed.
async function reportProgress($: $, input: Partial<Report>): Promise<{ result: string } | { deny: string }> {
  const problem = reportProblem(input)
  if (problem) return { deny: `report_progress: ${problem}` }
  const report = input as Report
  // The CLI version decides the argv and the JSON to expect (TASK-32): known before the edit.
  const found = await detect($)
  if (!found.ok) return { deny: `report_progress: ${found.state.kind === 'error' ? found.state.message : 'the backlog CLI could not be identified.'}` }
  const now = await $.clock.now()
  const id = report.taskId.trim()
  const client = clientFor($)
  // TASK-24 (decision-11): a workspace project goes before `task`, on 2.x only.
  let project = projectFor(found.cli, report.project)
  const { project: _given, ...plain } = report
  let args = buildEditArgs({ ...plain, ...(project === undefined ? {} : { project }) }, () => new Date(now), found.cli)
  let edited = await client.edit(args)
  if (!edited.ok && found.cli.major === 2 && project === undefined && NEEDS_PROJECT.test(edited.error.message)) {
    // A 2.x workspace root refused a task edit with no project, applying nothing.
    // If the task list shows the id in exactly one project, that is the task.
    const listed = await client.listTasks()
    const entries = listed.ok ? (listed.value as { tasks?: unknown }).tasks : undefined
    const where = Array.isArray(entries) ? projectsWith(summariesOf(entries, found.cli), id) : []
    if (where.length !== 1) {
      const known = where.length > 1 ? `${id} is in more than one project (${where.join(', ')})` : `the task list shows ${id} in no project`

      return {
        deny: `report_progress: this is a backlog.md workspace root, and ${known}. Call report_progress again with project set to the project the task is in ("." is the workspace root; backlog workspace list names the others). backlog said: ${edited.error.message}`,
      }
    }
    project = where[0]
    args = buildEditArgs({ ...plain, project }, () => new Date(now), found.cli)
    edited = await client.edit(args)
  }
  if (!edited.ok) return { deny: edited.error.message }

  // The edit has landed: from here on the answer is always the result string,
  // even if the pane cannot follow (TASK-29), or Claude would report again.
  const line = args.at(-1) ?? ''
  let fresh: Awaited<ReturnType<BacklogClient['getTask']>> | undefined
  try {
    fresh = await client.getTask(id, project)
  } catch {
    // The check and the progress below are courtesies; the edit has landed.
  }
  // TASK-33: the pin is the CLI's own id (it reads `1` as BACK-1). TASK-61: with no id from the CLI, nothing is pinned.
  const readBack = fresh?.ok && !schemaProblem(fresh.value, 'task-view', found.cli) ? fresh.value : undefined
  const pinId = idIn(readBack)
  const key = pinId === undefined ? undefined : refKey({ id: pinId, ...(project === undefined ? {} : { project }) })
  let state: PaneState = LOADING
  try {
    if (key !== undefined) {
      await pin($, key)
      await update($, reportedAtom, keys => (keys.includes(key) ? keys : [...keys, key]))
    }
    state = await refresh($)
    ensureWatching($, state)
  } catch {
    // The task file holds the report; the watch or the next refresh redraws the pane.
  }
  try {
    const alreadyOpened = await read($, autoOpenedAtom)
    if (!alreadyOpened) {
      await update($, autoOpenedAtom, () => true)
      await $.ui.open({ id: PANE, title: TITLE })
    }
  } catch {
    // No surface could place the pane: /report opens it later.
  }
  // TASK-61: the CLI accepted the edit, so this is no refusal, but nothing shows that the line is there.
  if (readBack === undefined || pinId === undefined) {
    const why = fresh && !fresh.ok ? fresh.error.message.trim() : 'backlog did not answer with the task'

    return {
      result: `backlog accepted the report on ${id}, but the task could not be read back, so the line could not be confirmed (${why.replace(/\.$/, '')}). Look at the task's implementation notes before you send this report again. Line: ${line}`,
    }
  }
  let progress = ''
  try {
    // TASK-30: 1.57.4 has no file lock, so a concurrent edit can drop the line although the edit said it worked.
    const notes = (readBack as { task?: { implementationNotes?: string | null } }).task?.implementationNotes
    if (notes !== undefined && !hasLine(notes, line)) {
      return {
        deny: `report_progress: the edit to ${id} exited without an error, but its line is not in the task's notes now: another edit to ${id} at the same moment may have overwritten it. Call report_progress again with the same input. Line: ${line}`,
      }
    }
    progress = ` ${progressFrom(readBack, id, state, found.cli) ?? ''}`.trimEnd()
  } catch {
    // Progress is a courtesy in the answer.
  }
  void state

  return { result: `Reported on ${id}${project === undefined ? '' : ` (project ${project})`}.${progress} Logged: ${line}` }
}

/** "2 / 5 AC." (and "1 / 2 DoD." with DoD items) for the reported task, from its fresh JSON, else from the pane when it shows that task. */
function progressFrom(json: unknown, id: string, state: PaneState, cli: CliProfile): string | undefined {
  const read = json === undefined ? undefined : toViewModel(json, cli)
  const vm = read?.kind === 'task' ? read : state.kind === 'task' && sameStatus(state.vm.header.id, id) ? state.vm : undefined
  const parts = [vm?.progress ? `${vm.progress.label} AC.` : undefined, vm?.dod ? `${vm.dod.filter(item => item.checked).length} / ${vm.dod.length} DoD.` : undefined]

  return parts.filter(Boolean).join(' ') || undefined
}

/**
 * TASK-33: what /report <id> names, read with `task <id> --json`, so the pin
 * is the CLI's own id (`1` → BACK-1) and a missing id is told apart from a
 * task that exists but is not shown. Nothing is pinned unless the read works.
 */
async function resolve($: $, typed: string): Promise<Asked> {
  if (!isTaskId(parseRef(typed).id)) return { kind: 'no-id', asked: typed }
  const found = await detect($)
  if (!found.ok) return { kind: 'unread', asked: typed, message: found.state.kind === 'error' ? found.state.message : '' }
  const want = parseRef(typed)
  const project = projectFor(found.cli, want.project)
  const got = await clientFor($).getTask(want.id, project)
  if (!got.ok) return TASK_NOT_FOUND.test(got.error.message) ? { kind: 'missing', asked: typed } : { kind: 'unread', asked: typed, message: got.error.message }
  const view = toViewModel(got.value, found.cli)
  if (view.kind !== 'task') return { kind: 'unread', asked: typed, message: view.message }

  return { kind: 'found', ref: { id: idIn(got.value) ?? want.id, ...(project === undefined ? {} : { project }) }, status: view.header.status }
}

/** Retry restarts the watch by the same rule session.start uses (shouldWatch). */
async function retry($: $): Promise<void> {
  // The CLI may have been installed or changed since: ask its version again.
  detected = undefined
  // A late view keeps its task while the CLI is asked again (TASK-60).
  await update($, viewAtom, (shown): PaneState => (shown.kind === 'task' ? shown : LOADING))
  const state = await refresh($)
  if (shouldWatch(state)) startWatching($)
}

export const register: Register = (on, options) => {
  const configured = options.inProgressStatus
  inProgress = typeof configured === 'string' && configured.trim() !== '' ? configured.trim() : DEFAULT_IN_PROGRESS
  collapseOn = options.collapseLogOnDone !== false

  on('session.start', async ($, e, next) => {
    const started = await next(e)
    await $.command.register({ name: 'report', description: 'Show the Task Report pane for the active Backlog.md task', argumentHint: '[task-id | project/task-id]' })
    await $.tool.register(REPORT_TOOL)
    // Not awaited (TASK-29): the session starts at once and the pane fills when the CLI answers.
    const session = ++sessionCount
    void refresh($)
      .then(state => {
        if (session === sessionCount) ensureWatching($, state)
      })
      .catch(() => {})

    return started
  })

  on('session.end', async ($, e, next) => {
    sessionCount += 1
    stopWatching()
    stopTicking()
    stopFileChecking()

    return next(e)
  })

  on('command.run', { command: 'report' }, async ($, e) => {
    const typed = String(e.args ?? '').trim().split(/\s+/)[0] || undefined
    const asked = typed ? await resolve($, typed) : { kind: 'none' as const }
    if (asked.kind === 'found') await pin($, refKey(asked.ref))
    const state = await refresh($)
    ensureWatching($, state)
    await $.ui.open({ id: PANE, title: TITLE })

    return { text: clean(summary(state, asked)) }
  })

  // TASK-40: a prompt is activity: the file checks resume (and catch up on a hand edit made while they were stopped).
  on('prompt.submit', async ($, e, next) => {
    if (watch !== undefined && shownFile !== undefined) keepCheckingFile($, await $.clock.now())

    return next(e)
  })

  on('prompt.compose', async ($, e, next) => {
    const composed = await next(e)

    return { sections: [...composed.sections.filter(section => section.id !== PROMPT_SECTION_ID), { id: PROMPT_SECTION_ID, text: PROMPT_SECTION_TEXT, scope: 'session' as const }] }
  })

  on('tool.run', { tool: TOOL }, async ($, e) => {
    const { taskId, step, note, checkAc, checkDod, state, project } = e as unknown as Partial<Report>

    // Nothing may escape as an unhandled failure: a throw before the edit is a deny Claude can read.
    return reportProgress($, {
      taskId,
      step,
      state,
      ...(note === undefined ? {} : { note }),
      ...(checkAc === undefined ? {} : { checkAc }),
      ...(checkDod === undefined ? {} : { checkDod }),
      ...(project === undefined ? {} : { project }),
    }).catch(thrown => ({
      deny: `report_progress could not run: ${thrown instanceof Error ? thrown.message : String(thrown)}`,
    }))
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const els = $.ui.resolve(e) as unknown as Record<string, unknown>
    const state = await read($, viewAtom)
    const layout = e.surface === 'mobile' || e.props.placement === 'widget' ? 'compact' : 'full'
    // Only a task view has time-based parts; reading `now` makes the minute tick redraw it.
    const now = state.kind === 'task' ? await read($, nowAtom) : 0
    const elsewhere = state.kind === 'task' ? await read($, elsewhereAtom) : []

    return toElement(buildPaneTree(state, layout, { now, inProgress, elsewhere }), els, async () => retry($)) as RenderElement
  })
}
