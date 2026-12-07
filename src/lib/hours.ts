function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** True when `now` falls between open and close. Handles closing after midnight. */
export function isOpenAt(now: Date, openTime: string, closeTime: string): boolean {
  const current = now.getHours() * 60 + now.getMinutes()
  const open = toMinutes(openTime)
  const close = toMinutes(closeTime)
  if (open === close) return true
  return open < close ? current >= open && current < close : current >= open || current < close
}
