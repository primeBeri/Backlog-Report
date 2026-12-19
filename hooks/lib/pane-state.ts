// What the pane shows, rebuilt from the CLI on every refresh (the mod's own
// state is only a cache of this): list → active task → task JSON → view model.
import type { BacklogClient, CliErrorCode } from './backlog-client.ts'
import { schemaProblem } from './schema.ts'
import { selectActiveTask, type TaskSummary } from './select-active-task.ts'
import { toViewModel, type TaskView } from './view-model.ts'

export type PaneErrorCode = CliErrorCode | 'watch-failed' | 'schema' | 'bad-json'

export type PaneState =
  | { kind: 'loading' }
  | { kind: 'empty'; message: string }
  | { kind: 'task'; vm: TaskView }
  | { kind: 'error'; code: PaneErrorCode; message: string }

export const LOADING: PaneState = { kind: 'loading' }

export type RefreshInput = {
  client: BacklogClient
  /** The pinned task id (report_progress or /report <id>), or null. */
  pinned: string | null
  inProgress: string
  /** A task list already in hand (a watch value); read from the CLI when absent. */
  list?: unknown
}

export const computePaneState = async ({ client, pinned, inProgress, list }: RefreshInput): Promise<PaneState> => {
  let listJson = list
  if (listJson === undefined) {
    const listed = await client.listTasks()
    if (!listed.ok) return { kind: 'error', code: listed.error.code, message: listed.error.message }
    listJson = listed.value
  }
  const listProblem = schemaProblem(listJson, 'task-list')
  if (listProblem) return { kind: 'error', ...listProblem }

  const active = selectActiveTask((listJson as { tasks: TaskSummary[] }).tasks, pinned, inProgress)
  if (active.kind === 'empty') return active

  const got = await client.getTask(active.taskId)
  if (!got.ok) return { kind: 'error', code: got.error.code, message: got.error.message }
  const vm = toViewModel(got.value)

  return vm.kind === 'error' ? { kind: 'error', code: vm.code, message: vm.message } : { kind: 'task', vm }
}
