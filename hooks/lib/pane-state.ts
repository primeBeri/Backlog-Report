// What the pane shows, rebuilt from the CLI on every refresh (the mod's own
// state is only a cache of this): list → active task → task JSON → view model.
import type { BacklogClient, CliErrorCode } from './backlog-client.ts'
import { V1_PROFILE, type CliProfile } from './cli-version.ts'
import { schemaProblem } from './schema.ts'
import { emptyMessage, selectActiveTask, type ActiveTask, type TaskSummary } from './select-active-task.ts'
import { taskFileOf } from './reread.ts'
import { projectFor, summariesOf } from './task-ref.ts'
import { toViewModel, type TaskView } from './view-model.ts'

export type PaneErrorCode = CliErrorCode | 'watch-failed' | 'schema' | 'bad-json' | 'unsupported'

export type PaneState =
  | { kind: 'loading' }
  | { kind: 'empty'; message: string }
  /** `isLate`: a later read timed out, so this is the last good view and may be out of date (TASK-60). */
  | { kind: 'task'; vm: TaskView; isLate?: true }
  | { kind: 'error'; code: PaneErrorCode; message: string }

export const LOADING: PaneState = { kind: 'loading' }

/** TASK-60: a read that timed out says nothing about the task on show, so that view stays, marked late. */
export const keepShown = (shown: PaneState, next: PaneState): PaneState =>
  next.kind === 'error' && next.code === 'timeout' && shown.kind === 'task' ? { ...shown, isLate: true } : next

/**
 * A refresh's pane state, the task list it read (null when there was none to
 * read), and for TASK-40 the shown task's file relative to the session folder,
 * when the CLI named one, and the list JSON it used.
 */
export type Refreshed = { state: PaneState; tasks: TaskSummary[] | null; file?: string; list?: unknown }

export type RefreshInput = {
  client: BacklogClient
  /** The pinned task (report_progress or /report <id>), as a refKey (`project/id` at a 2.x workspace root), or null. */
  pinned: string | null
  inProgress: string
  /** The last task shown In Progress this session (FR-12), as a refKey; null when none. */
  lastActive?: string | null
  /** Whether the last active task became so after the pin was set (decision-9 D8, TASK-33). */
  lastActiveNewer?: boolean
  /** A task list already in hand (a watch value); read from the CLI when absent. */
  list?: unknown
  /** The detected CLI (decision-10); 1.57.4 when absent. */
  cli?: CliProfile
}

export const computePaneState = async (input: RefreshInput): Promise<PaneState> => (await refreshPane(input)).state

/** computePaneState, also handing back the task list it read. */
export const refreshPane = async ({ client, pinned, inProgress, lastActive = null, lastActiveNewer = false, list, cli = V1_PROFILE }: RefreshInput): Promise<Refreshed> => {
  let listJson = list
  if (listJson === undefined) {
    const listed = await client.listTasks()
    if (!listed.ok) return { state: { kind: 'error', code: listed.error.code, message: listed.error.message }, tasks: null }
    listJson = listed.value
  }
  const listProblem = schemaProblem(listJson, 'task-list', cli)
  if (listProblem) return { state: { kind: 'error', ...listProblem }, tasks: null }
  const entries = (listJson as { tasks: TaskSummary[] }).tasks
  const tasks = summariesOf(entries, cli)
  const shown = await stateFor(client, selectActiveTask(tasks, pinned, inProgress, lastActive, lastActiveNewer), inProgress, cli, treePaths(entries, cli))

  return { state: shown.state, tasks, list: listJson, ...(shown.file === undefined ? {} : { file: shown.file }) }
}

/** backlog.md 2.x workspace roots: each project's folder (`treePath`), by project id, from the list entries. */
const treePaths = (entries: readonly unknown[], cli: CliProfile): Map<string, string> => {
  const found = new Map<string, string>()
  if (cli.major !== 2) return found
  for (const entry of entries as { project?: unknown; treePath?: unknown }[]) {
    if (typeof entry?.project === 'string' && typeof entry.treePath === 'string') found.set(entry.project, entry.treePath)
  }

  return found
}

/** The CLI's words for an id it has no task for (both versions). */
export const TASK_NOT_FOUND = /^Task \S+ not found\b/m

type Shown = { state: PaneState; file?: string }

const stateFor = async (client: BacklogClient, active: ActiveTask, inProgress: string, cli: CliProfile, trees: Map<string, string>): Promise<Shown> => {
  if (active.kind === 'empty') return { state: active }
  const none: Shown = { state: { kind: 'empty', message: emptyMessage(inProgress) } }
  const otherwise = (): Promise<Shown> | Shown => (active.otherwise ? stateFor(client, active.otherwise, inProgress, cli, trees) : none)

  const got = await client.getTask(active.taskId, projectFor(cli, active.project))
  // TASK-33: a task that left the list and that the CLI no longer has (deleted) is no active task.
  if (!got.ok && active.unlisted && TASK_NOT_FOUND.test(got.error.message)) return otherwise()
  if (!got.ok) return { state: { kind: 'error', code: got.error.code, message: got.error.message } }
  const vm = toViewModel(got.value, cli, inProgress)
  // The last active task is kept only as a Done card; anything else is no active task.
  if (active.onlyIfDone && vm.kind === 'task' && !vm.done) return otherwise()
  if (vm.kind === 'error') return { state: { kind: 'error', code: vm.code, message: vm.message } }
  // TASK-24: the task view has no project; at a 2.x workspace root the list entry names it.
  const project = projectFor(cli, active.project)
  const file = taskFileOf(got.value, project === undefined ? undefined : trees.get(project))
  const state: PaneState = { kind: 'task', vm: project === undefined ? vm : { ...vm, header: { ...vm.header, project: { id: project, name: active.projectName ?? project } } } }

  return file === undefined ? { state } : { state, file }
}
