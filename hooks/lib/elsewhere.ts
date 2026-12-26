// TASK-50 (decision-17): the pane keeps one focused task (FR-1), and draws one
// "Also needs you" line for each other task that report_progress named this
// session, that the task list shows In Progress, and that needs the user by
// the banner's own rules (its last log entry is blocked or awaiting approval,
// or an unanswered backlog.md 2.x question). Only those tasks are read, at
// most ELSEWHERE_MAX, so a session that reports on one task makes no extra
// CLI call.
import type { BacklogClient } from './backlog-client.ts'
import type { CliProfile } from './cli-version.ts'
import { needsYouKey } from './needs-you.ts'
import type { TaskSummary } from './select-active-task.ts'
import { isRef, parseRef, projectFor, refOf, type TaskRef } from './task-ref.ts'
import { toViewModel, type NeedsYou } from './view-model.ts'

/** The most other tasks read per refresh. */
export const ELSEWHERE_MAX = 5

/** Another task that needs the user; `key` is its needs-you key, as the banner's (one toast per key). */
export type Elsewhere = {
  key: string
  id: string
  title: string
  project?: { id: string; name: string }
  state: NeedsYou['state']
  reason: string
}

export type Candidate = TaskRef & { projectName?: string }

const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()

/** The tasks to read: reported this session (refKeys), In Progress in the list, not the focused task; at most ELSEWHERE_MAX, in list order. */
export const elsewhereCandidates = (reported: readonly string[], tasks: readonly TaskSummary[], focused: TaskRef | undefined, inProgress: string): Candidate[] => {
  if (reported.length === 0) return []
  const refs = reported.map(parseRef)
  const picked: Candidate[] = []
  for (const task of tasks) {
    if (picked.length >= ELSEWHERE_MAX) break
    if (!same(task.status, inProgress)) continue
    if (focused && isRef(task, focused)) continue
    if (!refs.some(ref => isRef(task, ref))) continue
    picked.push({ ...refOf(task), ...(task.projectName === undefined ? {} : { projectName: task.projectName }) })
  }

  return picked
}

/** Reads each candidate once (`--project` before `task` on 2.x only) and keeps the ones that need the user. A failed read is skipped. */
export const readElsewhere = async (input: { client: BacklogClient; candidates: readonly Candidate[]; cli: CliProfile; inProgress: string }): Promise<Elsewhere[]> => {
  const found: Elsewhere[] = []
  for (const candidate of input.candidates) {
    const project = projectFor(input.cli, candidate.project)
    const got = await input.client.getTask(candidate.id, project)
    if (!got.ok) continue
    const vm = toViewModel(got.value, input.cli, input.inProgress)
    if (vm.kind !== 'task' || vm.done || !vm.needsYou) continue
    const header = project === undefined ? vm.header : { ...vm.header, project: { id: project, name: candidate.projectName ?? project } }
    const key = needsYouKey({ kind: 'task', vm: { ...vm, header } })
    if (key === null) continue
    found.push({
      key,
      id: header.id,
      title: header.title,
      ...(header.project ? { project: header.project } : {}),
      state: vm.needsYou.state,
      reason: vm.needsYou.reason,
    })
  }

  return found
}

const WORDS = { blocked: 'blocked', 'awaiting-approval': 'awaiting approval', question: 'a question' } as const

/** "Also needs you · [Project · ]BACK-3 Title: blocked — reason". */
export const elsewhereLine = (item: Elsewhere): string =>
  `Also needs you · ${item.project ? `${item.project.name} · ` : ''}${item.id} ${item.title}: ${WORDS[item.state]} — ${item.reason}`

/** The toast for another task's new need, worded as the banner's toast. */
export const elsewhereToast = (item: Elsewhere): string => `${item.id} needs you: ${WORDS[item.state]} — ${item.reason}`
