/** One clock for picture and music: every cue below is a bar of the score. */
export const BPM = 168
export const BEAT = 60 / BPM
export const BAR = BEAT * 4

export const CUE = {
  tree: 0.4, // tiers drop in, bottom to top
  lights: 4, // the tune starts; the string winds up the tree
  lightsEnd: 10,
  baubles: 6,
  mask: 8,
  gifts: 9,
  hat: 12,
  starFall: 17.5,
  star: 20, // star lands, title appears
  end: 27,
} as const

export const at = (bar: number) => bar * BAR
export const DURATION = at(CUE.end)

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
/** 0 → 1 between two bars */
export const span = (t: number, fromBar: number, toBar: number) => clamp01((t - at(fromBar)) / at(toBar - fromBar))
export const smooth = (x: number) => x * x * (3 - 2 * x)
export const outBack = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2))
export const outBounce = (x: number) => {
  const n = 7.5625
  const d = 2.75
  if (x < 1 / d) return n * x * x
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375
  return n * (x -= 2.625 / d) * x + 0.984375
}
