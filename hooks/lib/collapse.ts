// TASK-21: once a task is Done, its report log moves out of the notes into a
// short digest appended to the final summary (decision-7). Only lines in the
// log format move; every other line of the notes is the person's own and
// stays as written. The write is one `backlog task edit`, which 1.57.4
// applies all or nothing.
import { allLogEntries, logLines, type LogEntry } from './parse-log.ts'
import { clean } from './clean.ts'
import { V1_PROFILE, type CliProfile } from './cli-version.ts'
import { schemaProblem } from './schema.ts'
import type { TaskSummary } from './select-active-task.ts'
import { projectArgs, refKey, refOf } from './task-ref.ts'
import { toViewModel } from './view-model.ts'

export type Split = { kept: string; entries: LogEntry[] }
export type CollapsePlan = { args: string[]; entries: number }
/** Tasks seen In Progress this session, by refKey (`project/id` at a 2.x workspace root), each with its status at the last refresh. */
export type Watched = Record<string, string>

const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()

/**
 * The trigger (decision-7): every task seen In Progress this session is
 * watched; a watched task whose list status changes to anything but In
 * Progress is a candidate, once per change. Whether that status is final is
 * the CLI's to say (planCollapse). Tasks gone from the list are dropped.
 */
export const statusMoves = (watched: Watched, tasks: readonly TaskSummary[], inProgress: string): { next: Watched; moved: string[] } => {
  const next: Watched = {}
  const moved: string[] = []
  for (const task of tasks) {
    const key = refKey(refOf(task))
    const before = watched[key]
    if (same(task.status, inProgress)) next[key] = task.status
    else if (before !== undefined) {
      next[key] = task.status
      if (!same(before, task.status)) moved.push(key)
    }
  }

  return { next, moved }
}

const NEEDED = { blocked: 'blocked', 'awaiting-approval': 'awaiting approval' } as const

/** The notes without their log lines (blank-line runs squeezed to one), and the log entries, oldest first. Lines in code fences stay (TASK-39). */
export const splitNotes = (notes: string | null | undefined): Split => {
  const text = (notes ?? '').replace(/\r\n?/g, '\n')
  const lines = text.split('\n')
  const logIndexes = new Set(logLines(text).map(one => one.index))
  const kept: string[] = []
  for (const [index, line] of lines.entries()) {
    if (logIndexes.has(index)) continue
    const blank = line.trim() === ''
    if (blank && (kept.length === 0 || kept.at(-1)?.trim() === '')) continue
    kept.push(blank ? '' : line)
  }
  while (kept.length > 0 && kept.at(-1) === '') kept.pop()

  return { kept: kept.join('\n'), entries: allLogEntries(text).reverse().map(entry => ({ ...entry, step: clean(entry.step), note: clean(entry.note) })) }
}

/** A line that starts a digest this mod wrote, first or later. */
const DIGEST_HEADING = /^Report log(?: \d+ \(after the task was reopened\))?, collapsed by backlog-report: /

/** How many digests a final summary already holds (TASK-39). */
export const digestCount = (summary: string | null | undefined): number => (summary ?? '').replace(/\r\n?/g, '\n').split('\n').filter(line => DIGEST_HEADING.test(line)).length

/**
 * A heading with the count and span, one bullet per distinct step (with its
 * latest note), one per time the user was needed. `earlier` is how many
 * digests the final summary already holds: a task reopened and finished again
 * gets a numbered heading (TASK-39), the first keeps the v0.3 one.
 */
export const logDigest = (entries: readonly LogEntry[], earlier = 0): string => {
  const first = entries[0]?.timestamp ?? ''
  const last = entries.at(-1)?.timestamp ?? ''
  const count = entries.length === 1 ? '1 report' : `${entries.length} reports`
  const span = first === last ? `${count} at ${first}.` : `${count} from ${first} to ${last}.`
  const steps = new Map<string, string>()
  for (const entry of entries) {
    const needed = entry.state === 'blocked' || entry.state === 'awaiting-approval'
    if (!steps.has(entry.step)) steps.set(entry.step, '')
    if (!needed && entry.note) steps.set(entry.step, entry.note)
  }
  const needs = entries.flatMap(entry =>
    entry.state === 'blocked' || entry.state === 'awaiting-approval' ? [`- Needed you (${NEEDED[entry.state]}, ${entry.timestamp}): ${entry.note || entry.step}`] : [],
  )

  const title = earlier > 0 ? `Report log ${earlier + 1} (after the task was reopened)` : 'Report log'

  return [`${title}, collapsed by backlog-report: ${span}`, ...[...steps].map(([step, note]) => `- ${step}${note ? ` — ${note}` : ''}`), ...needs].join('\n')
}

/**
 * The one `task edit` that collapses a task's log, from fresh
 * `backlog task <id> --json` output; undefined unless the JSON is the
 * expected schema, the CLI shows the task completed and not archived, and a
 * log line is left. `project` (a 2.x workspace project, which the task view does not carry)
 * goes before `task` on 2.x only (decision-11).
 */
export const planCollapse = (json: unknown, cli: CliProfile = V1_PROFILE, project?: string): CollapsePlan | undefined => {
  if (schemaProblem(json, 'task-view', cli)) return undefined
  const vm = toViewModel(json, cli)
  // An archived task is read-only (TASK-33): its log stays as it is.
  if (vm.kind !== 'task' || !vm.done || vm.done.archived) return undefined
  const task = (json as { task: { id: string; implementationNotes?: string | null; finalSummary?: string | null } }).task
  const { kept, entries } = splitNotes(task.implementationNotes)
  if (entries.length === 0) return undefined

  return { args: [...projectArgs(cli, project), 'task', 'edit', task.id, '--notes', kept, '--append-final-summary', logDigest(entries, digestCount(task.finalSummary))], entries: entries.length }
}
