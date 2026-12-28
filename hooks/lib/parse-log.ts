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

/** Indentation, any list markers (`-`, `*`, `+`, `1.`, `1)`), then the fence. */
const FENCE_OPEN = /^([ \t]*)((?:(?:[-*+]|\d{1,9}[.)])[ \t]+)*)(`{3,}(?=[^`]*$)|~{3,})/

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

/** The column a text's end falls on, with tab stops every four columns. */
const columnsOf = (text: string): number => {
  let column = 0
  for (const char of text) column += char === '\t' ? 4 - (column % 4) : 1

  return column
}

type Fence = { char: string; length: number; /** For a fence on a list item's own line, the column its text starts at; else 0. */ indent: number }

/** The fence a line opens: a run of three or more backticks or tildes, indented at most three spaces or after list markers (TASK-59). */
const openedBy = (line: string): Fence | undefined => {
  const match = FENCE_OPEN.exec(line)
  if (!match) return undefined
  const [, before, markers, run] = match as unknown as [string, string, string, string]
  if (markers === '' && columnsOf(before) > 3) return undefined

  return { char: run[0]!, length: run.length, indent: markers === '' ? 0 : columnsOf(before + markers) }
}

/** Where an open fence ends: the last line it covers, or undefined when nothing closes it. */
const lastLineOf = (fence: Fence, lines: readonly string[], from: number): number | undefined => {
  for (let index = from; index < lines.length; index++) {
    const line = lines[index]!
    const text = line.trim()
    const column = columnsOf(line.slice(0, line.length - line.trimStart().length))
    if (column <= fence.indent + 3 && text.length >= fence.length && text === fence.char.repeat(text.length)) return index
    // A fence on a list item's line ends with the item: at the first text left of the item's own.
    if (text !== '' && column < fence.indent) return index - 1
  }

  return undefined
}

/**
 * TASK-39, TASK-59: which lines are part of a fenced code block, as in
 * CommonMark: closed by a run of the same character at least as long, or by
 * the end of the list item whose line opened it. Unlike CommonMark, a fence
 * that nothing closes is ordinary text, so it cannot hide the reports after it.
 * Log-format lines in a fence are an example, not a report.
 */
export const fencedLines = (raw: readonly string[]): boolean[] => {
  const lines = raw.map(line => line.replace(/\r$/, ''))
  const fenced = lines.map(() => false)
  // Once a fence outside a list is known to stay open, so does every later one at least as long: no second search.
  const unclosed = new Map<string, number>()
  for (let index = 0; index < lines.length; index++) {
    const fence = openedBy(lines[index]!)
    if (!fence || (fence.indent === 0 && fence.length >= (unclosed.get(fence.char) ?? Infinity))) continue
    const last = lastLineOf(fence, lines, index + 1)
    if (last === undefined) {
      if (fence.indent === 0) unclosed.set(fence.char, fence.length)
      continue
    }
    fenced.fill(true, index, last + 1)
    index = last
  }

  return fenced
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
