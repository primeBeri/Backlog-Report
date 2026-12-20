// Log timestamps are local `YYYY-MM-DD HH:MM` (decision-1). Read as a local
// date and time, so the date carries the count across midnight.

const STAMP = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/

/** Milliseconds since the epoch for a log timestamp; undefined if it is not a real local minute. */
export const localMinuteMs = (timestamp: string): number | undefined => {
  const match = STAMP.exec(timestamp)
  if (!match) return undefined
  const [y, mo, d, h, mi] = match.slice(1).map(Number) as [number, number, number, number, number]
  const at = new Date(y, mo - 1, d, h, mi)
  // new Date rolls 25:61 or 31 Feb over into the next unit: refuse those.
  if (at.getFullYear() !== y || at.getMonth() !== mo - 1 || at.getDate() !== d || at.getHours() !== h || at.getMinutes() !== mi) return undefined

  return at.getTime()
}

/** The timestamp's `HH:MM` when it falls on the same local day as `now`, else the whole timestamp. */
export const shortStamp = (timestamp: string, now: number): string => {
  const today = new Date(now)
  const pad = (n: number) => String(n).padStart(2, '0')
  const day = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`

  return timestamp.startsWith(`${day} `) ? timestamp.slice(11) : timestamp
}
