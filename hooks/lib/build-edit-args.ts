// Turns one report_progress call into the arguments of a single
// `backlog task edit` call. An argument array, never a shell string, so a
// note holding quotes or symbols reaches the CLI exactly as written.
import { REPORT_STATES, type ReportState } from './parse-log.ts'

export type Report = { taskId: string; step: string; note?: string; checkAc?: number[]; state: ReportState }

const pad = (n: number): string => String(n).padStart(2, '0')

/** `YYYY-MM-DD HH:MM` in local time. */
export const formatLocalMinute = (at: Date): string =>
  `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())} ${pad(at.getHours())}:${pad(at.getMinutes())}`

/** One line of text: line breaks and runs of space become one space. */
const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim()

/** Checks a report and says what is wrong with it, or nothing. */
export const reportProblem = (report: Partial<Report>): string | undefined => {
  if (typeof report.taskId !== 'string' || report.taskId.trim() === '') return 'taskId is required (for example "BACK-12").'
  if (!REPORT_STATES.includes(report.state as ReportState)) return `state must be one of ${REPORT_STATES.join(', ')}.`
  if (typeof report.step !== 'string' || report.step.trim() === '') return 'step must not be empty.'
  if (report.note !== undefined && typeof report.note !== 'string') return 'note must be text.'
  const ac = report.checkAc ?? []
  if (!Array.isArray(ac) || !ac.every(n => Number.isInteger(n) && n > 0)) return 'checkAc must be a list of AC numbers (1, 2, 3, ...).'

  return undefined
}

/** The log line for a report at a given time (decision-1 format). */
export const logLine = (report: Report, at: Date): string => {
  // The step may not contain the note separator, or the parser would split it there.
  const step = oneLine(report.step).replaceAll(' — ', ' - ')
  const note = oneLine(report.note ?? '')

  return `- [${formatLocalMinute(at)}] ${report.state} · ${step}${note ? ` — ${note}` : ''}`
}

/**
 * `task edit <id> [--check-ac 1 --check-ac 3] --append-notes "<line>"`; throws
 * a clear Error on a bad report. One flag per AC: backlog.md 1.57.4 reads only
 * the leading integer of a value, so "--check-ac 1,3" would check #1 alone.
 */
export const buildEditArgs = (report: Report, now: () => Date): string[] => {
  const problem = reportProblem(report)
  if (problem) throw new Error(problem)
  const ac = report.checkAc ?? []

  return [
    'task', 'edit', report.taskId.trim(),
    ...ac.flatMap(n => ['--check-ac', String(n)]),
    '--append-notes', logLine(report, now()),
  ]
}
