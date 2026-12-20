// FR-7: when the newest log entry is blocked or awaiting approval, the user
// gets a banner (drawn from the view model), one toast per change, and a
// status-line marker that stays until a later entry clears it.
import type { PaneState } from './pane-state.ts'

/** The needs-you state last announced, as a key; null when none is. */
export type Announced = string | null
export type NeedsYouChange = { next: Announced; toast?: string; status?: string | null }

const WORDS = { blocked: 'blocked', 'awaiting-approval': 'awaiting approval' } as const

export const needsYouKey = (state: PaneState): Announced => {
  if (state.kind !== 'task' || !state.vm.needsYou) return null
  const { header, current, needsYou } = state.vm

  return [header.id, current?.timestamp, needsYou.state, needsYou.reason].join('|')
}

/** The FR-7 status marker for a state that needs the user; undefined otherwise. */
export const needsYouStatus = (state: PaneState): string | undefined =>
  state.kind === 'task' && state.vm.needsYou ? `Needs you · ${state.vm.header.id} · ${state.vm.needsYou.reason}` : undefined

/** What to announce for a new pane state, given what was announced before. */
export const needsYouChange = (previous: Announced, state: PaneState): NeedsYouChange => {
  // Loading says nothing new: keep the marker as it is.
  if (state.kind === 'loading') return { next: previous }
  const key = needsYouKey(state)
  if (key === previous) return { next: previous }
  if (key === null || state.kind !== 'task' || !state.vm.needsYou) return { next: null, status: null }
  const { header, needsYou } = state.vm

  return {
    next: key,
    toast: `${header.id} needs you: ${WORDS[needsYou.state]} — ${needsYou.reason}`,
    status: needsYouStatus(state),
  }
}
