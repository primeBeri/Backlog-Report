// When to (re)start `backlog task list --json --watch` after a refresh: one
// rule for session.start, Retry, /report and report_progress (TASK-29).
// A watch cannot help while the CLI is missing or of a version the mod does
// not support, there is no project, or the CLI does not answer; for any other
// state it keeps the pane current.
import type { PaneState } from './pane-state.ts'

export const shouldWatch = (state: PaneState): boolean =>
  state.kind !== 'error' || state.code === 'schema' || state.code === 'failed' || state.code === 'bad-json'
