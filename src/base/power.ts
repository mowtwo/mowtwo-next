/** How hard this machine may work. Kept in this browser only: it belongs to the device, not to the save. */
export type Power = 'low' | 'mid' | 'high'
export const POWERS: Power[] = ['low', 'mid', 'high']
/** frames a second, pixels per point, samples for smooth edges, and shadows drawn every nth frame */
export const SPEC: Record<Power, { fps: number; dpr: number; msaa: number; shadow: number }> = {
  low: { fps: 30, dpr: 1, msaa: 0, shadow: 3 },
  mid: { fps: 60, dpr: 1.25, msaa: 2, shadow: 3 },
  high: { fps: 120, dpr: 1.75, msaa: 4, shadow: 1 },
}
/** behind a menu or the star map nothing needs to be smooth */
export const IDLE_FPS = 12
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
