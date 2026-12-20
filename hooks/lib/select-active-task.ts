// FR-1: which task the pane reports on.
//
// 1. The pinned task (last named by report_progress or /report <id>) while it
//    is In Progress.
// 2. Otherwise the one task In Progress, or, with several, the most recently
//    updated: updatedAt, then createdAt, then the higher id number. That is
//    the task most likely being worked on now (the fallback FR-1 left open).
// 3. With none In Progress, the pinned task if it still exists (an explicit
//    /report <id> on a To Do or finished task still shows it).
// 4. Otherwise the last task shown In Progress this session, on condition
//    the CLI shows it in its final status (FR-12, decision-6): the Done card
//    stays until another task becomes active. The caller checks the condition.
// 5. Otherwise an empty state that names the command.
//
// At a backlog.md 2.x workspace root a task is named by (project, id)
// (TASK-24): the pin and the last active task are `project/id` keys there, and
// a pin without a project matches the id in any project.
import { isRef, parseRef } from './task-ref.ts'

export type TaskSummary = {
  id: string
  status: string
  updatedAt: string | null
  createdAt: string | null
  /** backlog.md 2.x at a workspace root: the entry's project id (`.` is the root). */
  project?: string
  /** backlog.md 2.x at a workspace root: the entry's project name. */
  projectName?: string
}
export type ActiveTask = { kind: 'task'; taskId: string; project?: string; projectName?: string; onlyIfDone?: true } | { kind: 'empty'; message: string }

// Only a string project is a workspace project (summariesOf leaves none on 1.x; raw 1.57.4 entries hold null).
const chosen = (task: TaskSummary, onlyIfDone?: true): ActiveTask => ({
  kind: 'task',
  taskId: task.id,
  ...(typeof task.project === 'string' ? { project: task.project } : {}),
  ...(typeof task.project === 'string' && typeof task.projectName === 'string' ? { projectName: task.projectName } : {}),
  ...(onlyIfDone ? { onlyIfDone } : {}),
})

export const DEFAULT_IN_PROGRESS = 'In Progress'

export const emptyMessage = (inProgress: string): string =>
  `No task is ${inProgress}. Start one, or run /report <id> to show a task.`

const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()

const idNumber = (id: string): number => Number(/(\d+)(?!.*\d)/.exec(id)?.[1] ?? 0)

const newestFirst = (a: TaskSummary, b: TaskSummary): number =>
  (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '') ||
  (b.createdAt ?? '').localeCompare(a.createdAt ?? '') ||
  idNumber(b.id) - idNumber(a.id)

export const selectActiveTask = (
  tasks: readonly TaskSummary[],
  pinned: string | null,
  inProgress: string = DEFAULT_IN_PROGRESS,
  lastActive: string | null = null,
): ActiveTask => {
  const pinRef = pinned ? parseRef(pinned) : undefined
  const working = tasks.filter(task => same(task.status, inProgress))
  const workingPin = pinRef ? working.find(task => isRef(task, pinRef)) : undefined
  if (workingPin) return chosen(workingPin)
  const [newest] = [...working].sort(newestFirst)
  if (newest) return chosen(newest)
  const pin = pinRef ? tasks.find(task => isRef(task, pinRef)) : undefined
  if (pin) return chosen(pin)
  const lastRef = lastActive ? parseRef(lastActive) : undefined
  const last = lastRef ? tasks.find(task => isRef(task, lastRef)) : undefined
  if (last) return chosen(last, true)

  return { kind: 'empty', message: emptyMessage(inProgress) }
}
