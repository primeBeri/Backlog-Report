// FR-10 and FR-7 share the plugin's one status line (decision-3): while the
// newest entry needs the user, the FR-7 marker, word for word; otherwise one
// entry such as `BACK-12 · 3/5 AC · Running tests`; nothing with no task.
import { needsYouStatus } from './needs-you.ts'
import type { PaneState } from './pane-state.ts'

/** The longest step the entry shows, ellipsis included. */
export const STATUS_STEP_MAX = 40

/** The line last sent to the status line; null when it is clear. */
export type StatusShown = string | null
export type StatusChange = { next: StatusShown; status?: string | null }

const cut = (text: string, max: number): string => {
  const flat = text.replace(/\s+/g, ' ').trim()

  return flat.length <= max ? flat : `${flat.slice(0, max - 1)}…`
}

/** The status line for a pane state; null for none. Loading has no line of its own (see statusChange). */
export const statusLine = (state: PaneState): StatusShown => {
  // A Done card (FR-12) is no active task: no entry.
  if (state.kind !== 'task' || state.vm.done) return null
  const marker = needsYouStatus(state)
  if (marker) return marker
  const { header, progress, current } = state.vm

  // TASK-24: at a 2.x workspace root the entry starts with the project's name.
  return [header.project?.name, header.id, progress ? `${progress.checked}/${progress.total} AC` : undefined, current ? cut(current.step, STATUS_STEP_MAX) : undefined]
    .filter(Boolean)
    .join(' · ')
}

/** What to send for a new pane state, given the line last sent. */
export const statusChange = (previous: StatusShown, state: PaneState): StatusChange => {
  // Loading says nothing new: keep the line as it is.
  if (state.kind === 'loading') return { next: previous }
  const line = statusLine(state)

  return line === previous ? { next: previous } : { next: line, status: line }
}
