// Reads the report log out of a task's implementation notes (decision-1).
// Only lines in the agreed format count; everything else in the notes is the
// person's own writing and is left alone.

export const REPORT_STATES = ['working', 'blocked', 'awaiting-approval', 'done'] as const
export type ReportState = (typeof REPORT_STATES)[number]
export type LogEntry = { timestamp: string; state: ReportState; step: string; note: string }
export type Log = { entries: LogEntry[]; current?: LogEntry }

/** How many entries the pane shows. */
export const LOG_SIZE = 5

const LINE = /^- \[(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})\] (working|blocked|awaiting-approval|done) · (.+?)(?: — (.*))?$/

const isRealDate = (year: number, month: number, day: number): boolean => {
  if (month < 1 || month > 12 || day < 1) return false
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()

  return day <= daysInMonth
}

/** Parses one notes line; undefined for anything not in the log format. */
export const parseLogLine = (line: string): LogEntry | undefined => {
  const match = LINE.exec(line.replace(/\r$/, ''))
  if (!match) return undefined
  const [, y, mo, d, h, mi, state, rawStep, rawNote] = match as unknown as string[]
  if (!isRealDate(Number(y), Number(mo), Number(d)) || Number(h) > 23 || Number(mi) > 59) return undefined
  const step = rawStep!.trim()
  if (step === '') return undefined

  return { timestamp: `${y}-${mo}-${d} ${h}:${mi}`, state: state as ReportState, step, note: (rawNote ?? '').trim() }
}

/**
 * Every log entry in the notes, newest first: by timestamp, then the later
 * line (an entry written later in the same minute).
 */
export const allLogEntries = (notes: string | null | undefined): LogEntry[] => {
  const found = (notes ?? '')
    .split('\n')
    .map((line, index) => ({ entry: parseLogLine(line), index }))
    .filter((one): one is { entry: LogEntry; index: number } => one.entry !== undefined)
  found.sort((a, b) => (a.entry.timestamp === b.entry.timestamp ? b.index - a.index : a.entry.timestamp < b.entry.timestamp ? 1 : -1))

  return found.map(one => one.entry)
}

/** The newest LOG_SIZE log entries, newest first, and the newest as the current step. */
export const parseLog = (notes: string | null | undefined): Log => {
  const entries = allLogEntries(notes).slice(0, LOG_SIZE)

  return entries[0] ? { entries, current: entries[0] } : { entries }
}
