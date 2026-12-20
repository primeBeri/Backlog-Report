// What the pane shows, rebuilt from the CLI on every refresh (the mod's own
// state is only a cache of this): list → active task → task JSON → view model.
import type { BacklogClient, CliErrorCode } from './backlog-client.ts'
import { V1_PROFILE, type CliProfile } from './cli-version.ts'
import { schemaProblem } from './schema.ts'
import { emptyMessage, selectActiveTask, type TaskSummary } from './select-active-task.ts'
import { toViewModel, type TaskView } from './view-model.ts'

export type PaneErrorCode = CliErrorCode | 'watch-failed' | 'schema' | 'bad-json' | 'unsupported'

export type PaneState =
  | { kind: 'loading' }
  | { kind: 'empty'; message: string }
  | { kind: 'task'; vm: TaskView }
  | { kind: 'error'; code: PaneErrorCode; message: string }

export const LOADING: PaneState = { kind: 'loading' }

/** A refresh's pane state, and the task list it read (null when there was none to read). */
export type Refreshed = { state: PaneState; tasks: TaskSummary[] | null }

export type RefreshInput = {
  client: BacklogClient
  /** The pinned task id (report_progress or /report <id>), or null. */
  pinned: string | null
  inProgress: string
  /** The last task shown In Progress this session (FR-12); null when none. */
  lastActive?: string | null
  /** A task list already in hand (a watch value); read from the CLI when absent. */
  list?: unknown
  /** The detected CLI (decision-10); 1.57.4 when absent. */
  cli?: CliProfile
}

export const computePaneState = async (input: RefreshInput): Promise<PaneState> => (await refreshPane(input)).state

/** computePaneState, also handing back the task list it read. */
export const refreshPane = async ({ client, pinned, inProgress, lastActive = null, list, cli = V1_PROFILE }: RefreshInput): Promise<Refreshed> => {
  let listJson = list
  if (listJson === undefined) {
    const listed = await client.listTasks()
    if (!listed.ok) return { state: { kind: 'error', code: listed.error.code, message: listed.error.message }, tasks: null }
    listJson = listed.value
  }
  const listProblem = schemaProblem(listJson, 'task-list', cli)
  if (listProblem) return { state: { kind: 'error', ...listProblem }, tasks: null }
  const tasks = (listJson as { tasks: TaskSummary[] }).tasks

  return { state: await stateFor(client, tasks, pinned, inProgress, lastActive, cli), tasks }
}

const stateFor = async (client: BacklogClient, tasks: TaskSummary[], pinned: string | null, inProgress: string, lastActive: string | null, cli: CliProfile): Promise<PaneState> => {
  const active = selectActiveTask(tasks, pinned, inProgress, lastActive)
  if (active.kind === 'empty') return active

  const got = await client.getTask(active.taskId)
  if (!got.ok) return { kind: 'error', code: got.error.code, message: got.error.message }
  const vm = toViewModel(got.value, cli)
  // The last active task is kept only as a Done card; anything else is no active task.
  if (active.onlyIfDone && vm.kind === 'task' && !vm.done) return { kind: 'empty', message: emptyMessage(inProgress) }

  return vm.kind === 'error' ? { kind: 'error', code: vm.code, message: vm.message } : { kind: 'task', vm }
}
