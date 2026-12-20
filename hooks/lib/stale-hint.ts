// The PRD's top risk: Claude forgets to report and the pane goes stale. Once
// the newest entry is 10 minutes old the pane says so. A pure function of
// the log and an injected time (decision-5 ticks that time once a minute).
import { localMinuteMs, shortStamp } from './local-time.ts'
import type { TaskView } from './view-model.ts'

export const STALE_AFTER_MS = 10 * 60_000

const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()

/**
 * The hint for a task, or undefined: only for a task In Progress, not Done,
 * whose newest entry is `working` (blocked and awaiting approval already
 * show the banner) and at least 10 minutes old.
 */
export const staleHint = (vm: TaskView, now: number, inProgress: string): string | undefined => {
  if (vm.done || !same(vm.header.status, inProgress) || vm.current?.state !== 'working') return undefined
  const at = localMinuteMs(vm.current.timestamp)
  if (at === undefined || now - at < STALE_AFTER_MS) return undefined

  return `No report since ${shortStamp(vm.current.timestamp, now)}: the report may be out of date.`
}
