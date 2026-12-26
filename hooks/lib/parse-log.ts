// Reads the report log out of a task's implementation notes (decision-1).
// Only lines in the agreed format count; everything else in the notes is the
// person's own writing and is left alone.

export const REPORT_STATES = ['working', 'blocked', 'awaiting-approval', 'done'] as const
export type ReportState = (typeof REPORT_STATES)[number]
export type LogEntry = { timestamp: string; state: ReportState; step: string; note: string }
export type Log = { entries: LogEntry[]; current?: LogEntry }

/** How many entries the pane shows. */
export const LOG_SIZE = 5

// The note separator is the first " — " not followed by another em dash, so a
// step that ends in " —" keeps it (TASK-39); the note may hold more " — ".
const LINE = /^- \[(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})\] (working|blocked|awaiting-approval|done) · (.+?)(?: — (?!—)(.*))?$/

const FENCE_OPEN = /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/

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
 * TASK-39: which lines are part of a fenced code block (CommonMark: a run of
 * three or more backticks or tildes, indented at most three spaces, closed by
 * a run of the same character at least as long, or by the end of the notes).
 * Log-format lines in a fence are an example, not a report.
 */
export const fencedLines = (lines: readonly string[]): boolean[] => {
  let fence: { char: string; length: number } | undefined
  return lines.map(raw => {
    const line = raw.replace(/\r$/, '')
    if (fence) {
      const close = new RegExp(`^ {0,3}${fence.char === '`' ? '`' : '~'}{${fence.length},}\\s*$`)
      if (close.test(line)) fence = undefined
      return true
    }
    const open = FENCE_OPEN.exec(line)
    if (open) fence = { char: open[1]![0]!, length: open[1]!.length }
    return open !== null
  })
}

/** The log entries in the notes, in file order, with their line numbers; lines in code fences are skipped. */
export const logLines = (notes: string | null | undefined): { entry: LogEntry; index: number }[] => {
  const lines = (notes ?? '').split('\n')
  const fenced = fencedLines(lines)

  return lines.flatMap((line, index) => {
    const entry = fenced[index] ? undefined : parseLogLine(line)
    return entry ? [{ entry, index }] : []
  })
}

/**
 * Every log entry in the notes, newest first. Newest means last appended
 * (TASK-39): report_progress only ever appends, so file order is the order of
 * the reports, whatever their clock times say (a DST fall-back or a skewed
 * clock can write an earlier time after a later one).
 */
export const allLogEntries = (notes: string | null | undefined): LogEntry[] => logLines(notes).map(one => one.entry).reverse()

/** The newest LOG_SIZE log entries, newest first, and the newest as the current step. */
export const parseLog = (notes: string | null | undefined): Log => {
  const entries = allLogEntries(notes).slice(0, LOG_SIZE)

  return entries[0] ? { entries, current: entries[0] } : { entries }
}
