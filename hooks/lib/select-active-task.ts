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

export type TaskSummary = { id: string; status: string; updatedAt: string | null; createdAt: string | null }
export type ActiveTask = { kind: 'task'; taskId: string; onlyIfDone?: true } | { kind: 'empty'; message: string }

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
  const pin = pinned ? tasks.find(task => same(task.id, pinned)) : undefined
  const working = tasks.filter(task => same(task.status, inProgress))
  if (pin && working.includes(pin)) return { kind: 'task', taskId: pin.id }
  const [newest] = [...working].sort(newestFirst)
  if (newest) return { kind: 'task', taskId: newest.id }
  if (pin) return { kind: 'task', taskId: pin.id }
  const last = lastActive ? tasks.find(task => same(task.id, lastActive)) : undefined
  if (last) return { kind: 'task', taskId: last.id, onlyIfDone: true }

  return { kind: 'empty', message: emptyMessage(inProgress) }
}
