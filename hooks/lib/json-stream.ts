// `backlog task list --json --watch` writes complete, pretty-printed JSON
// values back to back. A value can span pieces and one piece can hold several,
// so values are found by matching braces outside strings, never by lines.
//
// The reader must never wedge (TASK-29): a value cut off part way (a CLI
// killed mid-write, a stray bracket) is dropped and the reader resynchronises
// on the next value, which pretty-printed output always starts at the start of
// a line. Pretty-printed JSON never breaks a line inside a string, so a line
// end there also means the value was cut off. The buffer is capped.

/** The most a single unfinished value may hold before it is dropped. */
export const MAX_VALUE_CHARS = 8 * 1024 * 1024

export class JsonStreamReader {
  private buffer = ''
  /** Where scanning resumes in the buffer. */
  private scanned = 0
  private depth = 0
  private inString = false
  private escaped = false
  private start = -1
  /** After a cut-off value: the next value counts only from the start of a line. */
  private resync = false

  /** How many characters wait for the rest of a value (for tests and the cap). */
  get pending(): number {
    return this.buffer.length
  }

  private drop(): void {
    this.depth = 0
    this.inString = false
    this.escaped = false
    this.start = -1
    this.resync = true
  }

  /** Feeds a piece of output; returns the values it completed, in order. */
  push(text: string): unknown[] {
    this.buffer += text
    const values: unknown[] = []
    for (let i = this.scanned; i < this.buffer.length; i++) {
      const ch = this.buffer[i]
      const lineStart = i === 0 || this.buffer[i - 1] === '\n'
      if (this.inString) {
        if (ch === '\n') this.drop()
        else if (this.escaped) this.escaped = false
        else if (ch === '\\') this.escaped = true
        else if (ch === '"') this.inString = false
      } else if (ch === '"') {
        if (this.depth > 0) this.inString = true
      } else if (ch === '{' || ch === '[') {
        // A new value at the start of a line while one is still open: the open one was cut off.
        if (this.depth > 0 && lineStart && ch === '{') this.drop()
        if (this.depth === 0) {
          if (this.resync && !lineStart) continue
          this.resync = false
          this.start = i
        }
        this.depth += 1
      } else if ((ch === '}' || ch === ']') && this.depth > 0) {
        this.depth -= 1
        if (this.depth === 0) {
          try {
            values.push(JSON.parse(this.buffer.slice(this.start, i + 1)))
          } catch {
            // Not a whole value after all: skip it rather than stop the watch.
          }
          this.buffer = this.buffer.slice(i + 1)
          i = -1
          this.start = -1
        }
      }
    }
    if (this.depth === 0) this.buffer = ''
    else if (this.start > 0) {
      // Keep only the open value.
      this.buffer = this.buffer.slice(this.start)
      this.start = 0
    }
    if (this.buffer.length > MAX_VALUE_CHARS) {
      this.buffer = ''
      this.drop()
    }
    this.scanned = this.buffer.length

    return values
  }
}
