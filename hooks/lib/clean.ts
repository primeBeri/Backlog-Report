// TASK-57: the engine refuses a whole drawing when any text in it holds a
// control character other than a tab or a line break, so one ESC in a task
// file, or a CLI error coloured by FORCE_COLOR, would blank the pane. Text is
// cleaned where it enters the mod (task JSON, CLI errors, what
// report_progress writes) and once more where it is drawn.

/** Whole ANSI sequences: CSI (colours, cursor), OSC and the other strings up to their terminator, and the short escapes. */
const ANSI = /(?:\x1b\[|\x9b)[0-?]*[ -/]*[@-~]|(?:\x1b[\]PX^_]|[\x90\x98\x9d-\x9f])[^\x07\x1b\x9c\n]*(?:\x07|\x1b\\|\x9c)|\x1b[ -/]+[0-~]|\x1b[78=>cDEHMNOZ]/g

/** The control characters the engine refuses: C0 but for tab, LF and CR, then DEL and C1. */
const CONTROL = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/g

/** The text without ANSI sequences and control characters; tabs, line breaks and all other text stay. */
export const clean = (text: string): string => text.replace(ANSI, '').replace(CONTROL, '')

/** `clean` on every string in a JSON value. */
export const cleanAll = <T>(value: T): T => {
  if (typeof value === 'string') return clean(value) as T
  if (Array.isArray(value)) return value.map(cleanAll) as T
  if (typeof value === 'object' && value !== null) return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, cleanAll(one)])) as T

  return value
}
