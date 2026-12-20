// FR-11: how long the task has been worked on. backlog.md 1.57.4 has no
// workflowHistory, so the start is the first log entry of the current spell:
// the earliest entry after the newest `done` entry (decision-4). Pure: the
// time comes in from outside (decision-5 ticks it once a minute).
import { localMinuteMs } from './local-time.ts'
import { allLogEntries } from './parse-log.ts'
import type { TaskView } from './view-model.ts'

const MINUTE = 60_000

const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()

/** The timestamp of the current spell's first entry; undefined when the spell has none (or the newest entry is `done`). */
export const spellStart = (notes: string | null | undefined): string | undefined => {
  const newestFirst = allLogEntries(notes)
  const lastDone = newestFirst.findIndex(entry => entry.state === 'done')
  const spell = lastDone === -1 ? newestFirst : newestFirst.slice(0, lastDone)

  return spell.at(-1)?.timestamp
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
  const start = localMinuteMs(vm.spellStart)
  if (start === undefined || now < start) return undefined

  return `In progress for ${formatElapsed(now - start)}`
}
