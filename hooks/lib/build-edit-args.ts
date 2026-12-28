// Turns one report_progress call into the arguments of a single
// `backlog task edit` call. An argument array, never a shell string, so a
// note holding quotes or symbols reaches the CLI exactly as written.
import { clean } from './clean.ts'
import { V1_PROFILE, type CliProfile } from './cli-version.ts'
import { REPORT_STATES, type ReportState } from './parse-log.ts'
import { isTaskId, projectArgs } from './task-ref.ts'

/** `project`: backlog.md 2.x workspace project id (`.` is the root); never sent to 1.x (TASK-24). */
/** `checkDod`: Definition of Done items met (TASK-23), one `--check-dod` each. */
export type Report = { taskId: string; step: string; note?: string; checkAc?: number[]; checkDod?: number[]; state: ReportState; project?: string }

const pad = (n: number): string => String(n).padStart(2, '0')

/** `YYYY-MM-DD HH:MM` in local time. */
export const formatLocalMinute = (at: Date): string =>
  `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())} ${pad(at.getHours())}:${pad(at.getMinutes())}`

/** One line of text without control characters (TASK-57): line breaks and runs of space become one space. */
const oneLine = (text: string): string => clean(text).replace(/\s+/g, ' ').trim()

/** Checks a report and says what is wrong with it, or nothing. */
export const reportProblem = (report: Partial<Report>): string | undefined => {
  if (typeof report.taskId !== 'string' || report.taskId.trim() === '') return 'taskId is required (for example "BACK-12").'
  if (!isTaskId(report.taskId)) return `taskId "${oneLine(report.taskId).slice(0, 80)}" is not a task ID. Give the ID alone, for example "BACK-12"; in a workspace, name the project in project.`
  if (!REPORT_STATES.includes(report.state as ReportState)) return `state must be one of ${REPORT_STATES.join(', ')}.`
  if (typeof report.step !== 'string' || oneLine(report.step) === '') return 'step must not be empty.'
  if (report.note !== undefined && typeof report.note !== 'string') return 'note must be text.'
  const ac = report.checkAc ?? []
  if (!Array.isArray(ac) || !ac.every(n => Number.isInteger(n) && n > 0)) return 'checkAc must be a list of AC numbers (1, 2, 3, ...).'
  const dod = report.checkDod ?? []
  if (!Array.isArray(dod) || !dod.every(n => Number.isInteger(n) && n > 0)) return 'checkDod must be a list of Definition of Done item numbers (1, 2, 3, ...).'
  if (report.project !== undefined && (typeof report.project !== 'string' || !/^\S+$/.test(report.project.trim()))) return 'project must be a workspace project id such as "shop", or "." for the workspace root.'

  return undefined
}

/** The log line for a report at a given time (decision-1 format). */
export const logLine = (report: Report, at: Date): string => {
  // An em dash on its own in the step (` — `, or at its start or end) becomes
  // a hyphen, and so does one that starts the note: either would sit next to
  // the note separator and move it (TASK-39). Readers older than v0.4 split at
  // the first ` — `, so the line stays unambiguous for them too.
  const step = oneLine(report.step).replace(/(^|\s)—(?=\s|$)/g, '$1-')
  const note = oneLine(report.note ?? '').replace(/^—/, '-')

  return `- [${formatLocalMinute(at)}] ${report.state} · ${step}${note ? ` — ${note}` : ''}`
}

/**
 * `[--project <id>] task edit <id> [--check-ac 1 --check-ac 3] [--check-dod 2] --append-notes "<line>"`;
 * throws a clear Error on a bad report. One flag per AC: backlog.md 1.57.4
 * reads only the leading integer of a value, so "--check-ac 1,3" would check
 * #1 alone. `--project` goes before `task`, on backlog.md 2.x only
 * (decision-11): on 1.57.4 it would rewrite the task's project field.
 */
export const buildEditArgs = (report: Report, now: () => Date, cli: CliProfile = V1_PROFILE): string[] => {
  const problem = reportProblem(report)
  if (problem) throw new Error(problem)
  const ac = report.checkAc ?? []
  const dod = report.checkDod ?? []

  return [
    ...projectArgs(cli, report.project),
    'task', 'edit', report.taskId.trim(),
    ...ac.flatMap(n => ['--check-ac', String(n)]),
    ...dod.flatMap(n => ['--check-dod', String(n)]),
    '--append-notes', logLine(report, now()),
  ]
}
