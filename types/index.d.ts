// The $.state contract of backlog-report: the values the pane draws from.
// Self-contained by rule (no imports). hooks/register.tsx checks at compile
// time that BacklogReportView matches PaneState in hooks/lib/pane-state.ts.

export type BacklogReportLogEntry = {
  timestamp: string
  state: 'working' | 'blocked' | 'awaiting-approval' | 'done'
  step: string
  note: string
}

export type BacklogReportTaskView = {
  kind: 'task'
  /** project: at a backlog.md 2.x workspace root, the task's project (id and name). */
  header: { id: string; title: string; status: string; priority: string | null; project?: { id: string; name: string } }
  progress: { checked: number; total: number; label: string } | null
  current?: BacklogReportLogEntry
  log: BacklogReportLogEntry[]
  /** FR-7, and FR-15: `question` for an unanswered backlog.md 2.x task question (its index; 0 for needsFeedback alone). */
  needsYou: { state: 'blocked' | 'awaiting-approval' | 'question'; reason: string; question?: number } | null
  /** Present only when the task is in its final status: the pane draws the Done card (read-only when archived). */
  done?: { summary: string | null; archived?: true }
  /** FR-11: when the current spell started: a UTC ISO time from 2.x workflowHistory, or the spell's first log entry (local minute). */
  spellStart?: string
  /** FR-13: the Definition of Done items, present only when the task has any. */
  dod?: { index: number; text: string; checked: boolean }[]
}

export type BacklogReportView =
  | { kind: 'loading' }
  | { kind: 'empty'; message: string }
  /** isLate: a later read timed out, so this is the last good view (TASK-60). */
  | { kind: 'task'; vm: BacklogReportTaskView; isLate?: true }
  | { kind: 'error'; code: 'cli-missing' | 'no-project' | 'failed' | 'timeout' | 'watch-failed' | 'schema' | 'bad-json' | 'unsupported'; message: string }

export type BacklogReportPinned = string | null

/** TASK-50: another task report_progress named this session that needs the user. `key` is its needs-you key. */
export type BacklogReportElsewhere = {
  key: string
  id: string
  title: string
  project?: { id: string; name: string }
  state: 'blocked' | 'awaiting-approval' | 'question'
  reason: string
}

declare module 'claude-code' {
  interface PluginState {
    'backlog-report': {
      /** The task last named by report_progress or /report <id>, by the CLI's own id, as `project/id` at a 2.x workspace root; null when none. */
      pinned: BacklogReportPinned
      /** When the pin was last set (ms); 0 when never. Against lastActiveAt, the newer wins (TASK-33). */
      pinnedAt: number
      /** What the pane shows, rebuilt from the CLI on every refresh. */
      view: Shaped<BacklogReportView>
      /** Whether report_progress has opened the pane this session (it does so once). */
      autoOpened: boolean
      /** The needs-you state last announced by toast and status marker; null when none. */
      announced: string | null
      /** The status line last sent (FR-10 entry or FR-7 marker); null when clear. */
      status: string | null
      /** The task last shown in the In Progress status this session (FR-12 Done card), as `project/id` at a 2.x workspace root; null when none. */
      lastActive: string | null
      /** When lastActive last changed to a different task (ms); 0 when never (TASK-33). */
      lastActiveAt: number
      /** The time the stale hint and elapsed time are drawn for: written by each refresh and a one-minute tick. */
      now: number
      /** Tasks seen In Progress this session, by `project/id` at a 2.x workspace root, each with its status at the last refresh (TASK-21 trigger). */
      watched: Record<string, string>
      /** backlog.md 2.x upgrade notices already shown as a toast this session (TASK-32). */
      notices: string[]
      /** Tasks report_progress named this session, by `project/id` at a 2.x workspace root (TASK-50). */
      reported: string[]
      /** Other reported In Progress tasks that need the user, drawn as Also needs you lines (TASK-50). */
      elsewhere: BacklogReportElsewhere[]
      /** Needs-you keys already toasted this session, by the banner or an Also needs you line, so one reason toasts once (TASK-50). */
      toasted: string[]
    }
  }
}
