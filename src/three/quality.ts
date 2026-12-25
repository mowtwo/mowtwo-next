/**
 * How much picture this device gets. The cost of the scene is almost entirely
 * pixels (HDR buffers for the bloom), so the budget is counted in pixels, not in
 * device-pixel-ratio: a 2x laptop window is four times a phone screen.
 */
type Nav = Navigator & { deviceMemory?: number }

/** few GB of memory or few cores: Chrome reports both, Safari only the cores */
export const lite = (() => {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as Nav
  return (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4
})()

const BUDGET = lite ? 1.5e6 : 3.6e6

/** `step` goes up each time the frame rate drops */
export function dprFor(step: number) {
  const area = Math.max(1, window.innerWidth * window.innerHeight)
  const fit = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((BUDGET * Math.pow(0.7, step)) / area))
  return Math.max(0.6, Math.round(fit * 20) / 20)
}
export const MAX_STEP = 3
