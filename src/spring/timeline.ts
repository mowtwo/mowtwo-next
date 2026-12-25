import { clamp01 } from '../eggs/timing'

/** One clock for picture and music: every cue is a bar of the score. */
export const BPM = 138
export const BEAT = 60 / BPM
export const BAR = BEAT * 4

export const CUE = {
  lanterns: 1, // windows and lanterns light up, one pair per half bar
  tune: 3,
  boat: 3.2, // the boat brings this year's animal home, asleep
  ashore: 6, // hops onto the quay without waking
  settled: 7.5,
  mask: 8,
  feast: 9, // nine dishes, one per beat
  crackers: 11.5, // midnight: doors open, firecrackers, everyone awake
  crackersEnd: 14.5,
  horns: 14, // the mask puts on the animal's ears or horns
  scrolls: 16,
  finale: 19, // fireworks, coins and red packets, title
  nap: 22.6, // and back to sleep
  end: 24.5,
} as const

export const at = (bar: number) => bar * BAR
export const DURATION = at(CUE.end)
export const span = (t: number, fromBar: number, toBar: number) => clamp01((t - at(fromBar)) / at(toBar - fromBar))

export type Shell = { bar: number; x: number; y: number; z: number; color: string; core: string; size: number }
/** single shells through the tune, then the finale; the score reads the same list for its booms */
export const SHELLS: Shell[] = [
  { bar: 5, x: -3.4, y: 4.4, z: -11, color: '#ffcf6a', core: '#ff6a3a', size: 2.6 },
  { bar: 7, x: 4.2, y: 5.2, z: -12, color: '#ff5a6e', core: '#ffd9a0', size: 2.8 },
  { bar: 9, x: 0.4, y: 5.8, z: -12, color: '#7fe0ff', core: '#ffffff', size: 3 },
  { bar: 12.5, x: -4.6, y: 5.4, z: -12, color: '#ff8a4a', core: '#ffe08a', size: 2.8 },
  { bar: 15, x: 3.6, y: 4.8, z: -11, color: '#c58aff', core: '#ffd0f0', size: 2.7 },
  { bar: 17, x: -2.2, y: 5.6, z: -12, color: '#8affb0', core: '#fff2b0', size: 3 },
  { bar: 19, x: 0, y: 5.6, z: -11, color: '#ffc94f', core: '#ff3b30', size: 4 },
  { bar: 19.5, x: -4.6, y: 4.6, z: -12, color: '#ff4d5e', core: '#ffd27a', size: 3 },
  { bar: 20, x: 4.6, y: 4.9, z: -12, color: '#66d9ff', core: '#ffffff', size: 3 },
  { bar: 20.5, x: -1.8, y: 6.4, z: -13, color: '#ffe27a', core: '#ff8a3a', size: 3.4 },
  { bar: 21, x: 2.6, y: 6, z: -12, color: '#ff7ac8', core: '#fff0c0', size: 3.2 },
  { bar: 21.75, x: -5, y: 5.6, z: -12, color: '#9bff9b', core: '#ffffff', size: 2.8 },
  { bar: 22.5, x: 0.6, y: 5.4, z: -11, color: '#ffb23a', core: '#ff3b30', size: 4 },
]
