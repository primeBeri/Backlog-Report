// FR-9: what the pane says for each way the CLI can fail. In the full layout
// every error offers Retry, which rebuilds the pane and restarts the watch; the
// compact layout draws one line from the title instead (TASK-42).
import type { PaneErrorCode } from './pane-state.ts'
import { INSTALL_2_COMMAND } from './cli-version.ts'
import { BACKLOG_CLI_2_VERSION, BACKLOG_CLI_VERSION } from './version.ts'

export type ErrorCopy = { title: string; lines: string[] }

export const INSTALL_COMMAND = `npm install -g backlog.md@${BACKLOG_CLI_VERSION}`

export const errorCopy = (code: PaneErrorCode, message: string): ErrorCopy => {
  switch (code) {
    case 'cli-missing':
      return {
        title: 'The backlog CLI is not installed',
        lines: [
          'backlog-report reads tasks through the backlog command, which was not found on PATH.',
          `Install backlog.md ${BACKLOG_CLI_2_VERSION} (${INSTALL_2_COMMAND}), or ${BACKLOG_CLI_VERSION} (${INSTALL_COMMAND}). backlog.md 2.x upgrades a 1.x project's files on its first command: commit first.`,
          'Then press Retry.',
        ],
      }
    case 'no-project':
      return {
        title: 'No Backlog.md project here',
        lines: [message, 'Open Claude Code in a folder with a Backlog.md project, or run backlog init there. Then press Retry.'],
      }
    case 'timeout':
      return { title: 'backlog did not answer', lines: [message, 'Press Retry to ask again.'] }
    case 'watch-failed':
      return { title: 'Live updates stopped', lines: [message, 'Retry restarts the watch.'] }
    case 'schema':
    case 'unsupported':
      return { title: 'Unsupported backlog version', lines: [message] }
    case 'bad-json':
    case 'failed':
      return { title: 'The backlog CLI failed', lines: [message] }
  }
}
