/** Christmas-week easter egg: when it exists, and who still gets to see it. */

/** gone from Monday 4 Jan 2027, in the visitor's own time zone (last day: Sunday 3 Jan) */
const ENDS_AT = new Date(2027, 0, 4).getTime()
const KEY = 'm2.xmas-2026'

export const inSeason = () => Date.now() < ENDS_AT

function read(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return 'blocked' // can't remember a "no", so never auto-play
  }
}

export function rememberSeen() {
  try {
    localStorage.setItem(KEY, 'seen')
  } catch {
    /* ignore */
  }
}

/** first visit only; `?xmas` plays it on demand while the season lasts */
export function shouldAutoplay() {
  if (!inSeason()) return false
  if (new URLSearchParams(window.location.search).has('xmas')) return true
  return read() === null && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
