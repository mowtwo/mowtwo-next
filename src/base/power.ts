/** How hard this machine may work. Kept in this browser only: it belongs to the device, not to the save. */
export type Power = 'low' | 'mid' | 'high'
export const POWERS: Power[] = ['low', 'mid', 'high']
/** frames a second, pixels per point, samples for smooth edges, and shadows drawn every nth frame */
export const SPEC: Record<Power, { fps: number; dpr: number; msaa: number; shadow: number }> = {
  low: { fps: 30, dpr: 1, msaa: 0, shadow: 3 },
  mid: { fps: 60, dpr: 1.25, msaa: 2, shadow: 3 },
  high: { fps: 120, dpr: 1.75, msaa: 4, shadow: 1 },
}
/** pixels drawn at most, in millions: a big window on a big screen must not cost three times as much */
const MOST: Record<Power, number> = { low: 2.1, mid: 3.7, high: 8.3 }
export const fitDpr = (power: Power, dpr: number, w: number, h: number) => Math.min(dpr, Math.max(0.75, Math.sqrt((MOST[power] * 1e6) / Math.max(1, w * h))))
/** behind a menu or the star map nothing needs to be smooth */
export const IDLE_FPS = 12
/** nobody has touched anything for a while and nothing is under way: the sea may roll more slowly */
export const CALM_FPS = 24
const CALM_AFTER = 3000
/** when somebody last did something, and since when it has been at full speed */
export const tempo = { touched: 0, awake: 0 }
export function paceFor(fps: number, now: number, busy: boolean, focused: boolean) {
  if (busy) tempo.touched = now
  const at = !focused ? IDLE_FPS : now - tempo.touched > CALM_AFTER ? CALM_FPS : fps
  if (at < fps) tempo.awake = now
  return Math.min(fps, at)
}
/** slow because asked to be is not slow because it cannot keep up */
export const strained = (now: number) => now - tempo.awake > 6000
const KEY = 'm2.base.power'
export function readPower(): Power {
  try {
    return POWERS.find((p) => p === localStorage.getItem(KEY)) ?? 'mid'
  } catch {
    return 'mid'
  }
}
export function writePower(p: Power) {
  try {
    localStorage.setItem(KEY, p)
  } catch {
    // private mode: it holds until the page closes
  }
}
