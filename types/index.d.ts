// The $.state contract of backlog-report: the values the pane draws from.
export type BacklogReportPinned = { taskId: string } | null

declare module 'claude-code' {
  interface PluginState {
    'backlog-report': {
      /** The task last named by report_progress or /report <id>; null when none. */
      pinned: BacklogReportPinned
    }
  }
}
