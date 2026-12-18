// `backlog task list --json --watch` writes complete, pretty-printed JSON
// values back to back. A value can span pieces and one piece can hold several,
// so values are found by matching braces outside strings, never by lines.

export class JsonStreamReader {
  private buffer = ''
  /** Where scanning resumes in the buffer. */
  private scanned = 0
  private depth = 0
  private inString = false
  private escaped = false
  private start = -1

  /** Feeds a piece of output; returns the values it completed, in order. */
  push(text: string): unknown[] {
    this.buffer += text
    const values: unknown[] = []
    for (let i = this.scanned; i < this.buffer.length; i++) {
      const ch = this.buffer[i]
      if (this.inString) {
        if (this.escaped) this.escaped = false
        else if (ch === '\\') this.escaped = true
        else if (ch === '"') this.inString = false
      } else if (ch === '"') {
        if (this.depth > 0) this.inString = true
      } else if (ch === '{' || ch === '[') {
        if (this.depth === 0) this.start = i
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
    this.scanned = this.buffer.length

    return values
  }
}
