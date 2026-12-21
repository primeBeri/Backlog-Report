// FR-11: how long the task has been worked on. backlog.md 1.57.4 has no
// workflowHistory, so the start is the first log entry of the current spell:
// the first entry appended after the last `done` entry (decision-4; file
// order since TASK-39). On
// backlog.md 2.x the start is the newest move into In Progress that its
// workflowHistory records, in UTC to the second (TASK-35); a task with no
// such entry (one migrated from 1.x) keeps the decision-4 rule. Pure: the
// time comes in from outside (decision-5 ticks it once a minute).
import { localMinuteMs } from './local-time.ts'
import { allLogEntries } from './parse-log.ts'
import type { TaskView } from './view-model.ts'

const MINUTE = 60_000

const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()

/** The timestamp of the current spell's first entry, in file order; undefined when the spell has none (or the last appended entry is `done`). */
export const spellStart = (notes: string | null | undefined): string | undefined => {
  const newestFirst = allLogEntries(notes)
  const lastDone = newestFirst.findIndex(entry => entry.state === 'done')
  const spell = lastDone === -1 ? newestFirst : newestFirst.slice(0, lastDone)

  return spell.at(-1)?.timestamp
}

type HistoryEntry = { at?: unknown; from?: unknown; status?: unknown }

/** TASK-35: the `at` (UTC ISO) of the newest workflowHistory entry that moved the task into In Progress; undefined with none. */
export const historyStart = (history: unknown, inProgress: string): string | undefined => {
  const entries = Array.isArray(history) ? (history as HistoryEntry[]) : []
  const moves = entries.filter(
    entry =>
      entry &&
      typeof entry.at === 'string' &&
      !Number.isNaN(Date.parse(entry.at)) &&
      typeof entry.status === 'string' &&
      same(entry.status, inProgress) &&
      !(typeof entry.from === 'string' && same(entry.from, inProgress)),
  )
  const newest = moves.reduce<HistoryEntry | undefined>((best, entry) => (!best || Date.parse(entry.at as string) >= Date.parse(best.at as string) ? entry : best), undefined)

  return newest?.at as string | undefined
}

/** Milliseconds for a spell start: a UTC ISO time from workflowHistory, or a local log minute. */
export const startMs = (stamp: string): number | undefined => {
  if (/^\d{4}-\d{2}-\d{2}T/.test(stamp)) {
    const at = Date.parse(stamp)

    return Number.isNaN(at) ? undefined : at
  }

  return localMinuteMs(stamp)
}

/** `under a minute`, `12m`, `5h 48m`, `2d 3h`. */
export const formatElapsed = (ms: number): string => {
  const minutes = Math.floor(ms / MINUTE)
  if (minutes < 1) return 'under a minute'
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ${String(minutes % 60).padStart(2, '0')}m`

  return `${Math.floor(hours / 24)}d ${hours % 24}h`
}

/** `In progress for 5h 48m`, or undefined when there is no usable history or the task is not In Progress. */
export const elapsedFor = (vm: TaskView, now: number, inProgress: string): string | undefined => {
  if (vm.done || !vm.spellStart || !same(vm.header.status, inProgress)) return undefined
  const start = startMs(vm.spellStart)
  if (start === undefined || now < start) return undefined

  return `In progress for ${formatElapsed(now - start)}`
}
