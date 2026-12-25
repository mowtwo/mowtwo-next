import { clamp01 } from '../eggs/timing'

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

/** 0 → 1 between two bars */
export const span = (t: number, fromBar: number, toBar: number) => clamp01((t - at(fromBar)) / at(toBar - fromBar))

export { clamp01, outBack, outBounce, smooth } from '../eggs/timing'
