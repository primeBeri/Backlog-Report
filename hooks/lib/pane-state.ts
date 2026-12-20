// What the pane shows, rebuilt from the CLI on every refresh (the mod's own
// state is only a cache of this): list → active task → task JSON → view model.
import type { BacklogClient, CliErrorCode } from './backlog-client.ts'
import { V1_PROFILE, type CliProfile } from './cli-version.ts'
import { schemaProblem } from './schema.ts'
import { emptyMessage, selectActiveTask, type ActiveTask, type TaskSummary } from './select-active-task.ts'
import { projectFor, summariesOf } from './task-ref.ts'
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
  const tasks = summariesOf((listJson as { tasks: TaskSummary[] }).tasks, cli)

  return { state: await stateFor(client, selectActiveTask(tasks, pinned, inProgress, lastActive, lastActiveNewer), inProgress, cli), tasks }
}

/** The CLI's words for an id it has no task for (both versions). */
export const TASK_NOT_FOUND = /^Task \S+ not found\b/m

const stateFor = async (client: BacklogClient, active: ActiveTask, inProgress: string, cli: CliProfile): Promise<PaneState> => {
  if (active.kind === 'empty') return active
  const none: PaneState = { kind: 'empty', message: emptyMessage(inProgress) }
  const otherwise = (): Promise<PaneState> | PaneState => (active.otherwise ? stateFor(client, active.otherwise, inProgress, cli) : none)

  const got = await client.getTask(active.taskId, projectFor(cli, active.project))
  // TASK-33: a task that left the list and that the CLI no longer has (deleted) is no active task.
  if (!got.ok && active.unlisted && TASK_NOT_FOUND.test(got.error.message)) return otherwise()
  if (!got.ok) return { kind: 'error', code: got.error.code, message: got.error.message }
  const vm = toViewModel(got.value, cli, inProgress)
  // The last active task is kept only as a Done card; anything else is no active task.
  if (active.onlyIfDone && vm.kind === 'task' && !vm.done) return otherwise()
  if (vm.kind === 'error') return { kind: 'error', code: vm.code, message: vm.message }
  // TASK-24: the task view has no project; at a 2.x workspace root the list entry names it.
  const project = projectFor(cli, active.project)

  return { kind: 'task', vm: project === undefined ? vm : { ...vm, header: { ...vm.header, project: { id: project, name: active.projectName ?? project } } } }
}
