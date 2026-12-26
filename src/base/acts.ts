import { HITS } from './trees.ts'
import { TIMES } from './sign.ts'
import { feastFrame } from './feast.ts'
import type { L } from '../i18n/types.ts'
import type { Game } from './game.ts'
import type { PoseId } from './kits.ts'
import { CLASH } from './fairy.ts'
import { riteOf } from './rites.ts'
import type { Rival, Side } from './sideways.ts'

/**
 * What a body does besides walking. Everybody has the same joints: two arms, two legs, a head and
 * the whole of them. A place can ask for a move (hopscotch, water, a jump), and you can ask for one.
 * Arms and legs: [forward and back, outwards]; negative is forward.
 */
type Limb = [number, number]
export type Frame = { y?: number; /** forward, with the blow */ z?: number; lean?: number; roll?: number; turn?: number; arms: [Limb, Limb]; legs: [Limb, Limb]; head?: [number, number] }
export const ACT_IDS = ['wave', 'bow', 'clap', 'cheer', 'dance', 'sit', 'press', 'lie'] as const
export type ActId = (typeof ACT_IDS)[number] | 'munch' | 'lock' | 'plant' | 'chop'
const PI = Math.PI
const { sin, cos, abs, min, max } = Math
const DOWN: Limb = [0, 0.14]
const STILL: [Limb, Limb] = [[0, 0], [0, 0]]
/** 0 → 1 → 0 over the length of it, quick at both ends */
const hump = (t: number, long: number, edge = 0.25) => max(0, min(1, t / edge, (long - t) / edge))

/** `long`: seconds until it is over; without it, until you move */
export const ACTS: Record<ActId, { name: L; d: string; long?: number; f: (t: number) => Frame }> = {
  wave: { name: { en: 'Wave', zh: '挥手' }, long: 2.4, d: 'M7 12V7a1.500 1.500 0 0 1 3 0v4V5a1.500 1.500 0 0 1 3 0v6V6a1.500 1.500 0 0 1 3 0v8a6 6 0 0 1-11 3l-2-4a1.300 1.300 0 0 1 2-1.500ZM19 4l1.500-1.500M20 8h2', f: (t) => ({ roll: sin(t * 9) * 0.03, arms: [[-0.2, 2.5 + sin(t * 11) * 0.35], DOWN], legs: STILL, head: [0, 0.15] }) },
  bow: { name: { en: 'Bow', zh: '鞠躬' }, long: 2, d: 'M7 20v-7l7-4M14 9a2.500 2.500 0 1 0 4 1.500M7 13l5 3M7 20h3', f: (t) => { const k = hump(t, 2, 0.5); return { arms: [[-k * 0.2, 0.05], [-k * 0.2, 0.05]], legs: STILL, head: [k * 0.5, 0], lean: k * 0.75 } } },
  clap: { name: { en: 'Clap', zh: '鼓掌' }, long: 2.6, d: 'm6 13 5-5a1.400 1.400 0 0 1 2 2l5-3M9 16l6-6a1.400 1.400 0 0 1 2 2l-6 7a4 4 0 0 1-6-6M12 3v2M7 4l1 2M17 4l-1 2', f: (t) => { const k = abs(sin(t * 10)); return { arms: [[-1.35, -0.62 + k * 0.6], [-1.35, -0.62 + k * 0.6]], legs: STILL, y: k * 0.015, head: [0.05, 0] } } },
  cheer: { name: { en: 'Cheer', zh: '欢呼' }, long: 2.6, d: 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4M5 4l5 7v4l-2 6M19 4l-5 7v4l2 6', f: (t) => { const k = abs(sin(t * 6)); return { y: k * 0.3, arms: [[-2.7 + k * 0.3, 0.5], [-2.7 + k * 0.3, 0.5]], legs: [[-k * 0.3, k * 0.2], [k * 0.3, k * 0.2]], head: [-0.2, 0] } } },
  // everybody has seen this one, at a hotpot restaurant, whether they wanted to or not
  dance: { name: { en: 'That hotpot dance', zh: '科目三' }, d: 'M13 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4M5 9l5-1 4 2 4-3M12 9l-1 5 4 3-1 5M11 14l-4 2-3 4', f: (t) => { const b = t * 7; const s = sin(b); const o = sin(b / 2); return { y: abs(s) * 0.07, roll: o * 0.13, turn: o * 0.35, arms: [[-1.2 + s * 0.55, 0.5 + cos(b) * 0.35], [-1.2 - s * 0.55, 0.5 - cos(b) * 0.35]], legs: [[max(0, s) * 0.5, max(0, s) * 0.55], [max(0, -s) * 0.5, max(0, -s) * 0.55]], head: [abs(s) * 0.1, -o * 0.3] } } },
  sit: { name: { en: 'Sit down', zh: '坐下' }, d: 'M9 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4M9 8v7h6l3 5M9 15l-2 5M9 10l5 2', f: (t) => ({ y: -0.27, lean: -0.06, arms: [[0.45, 0.3], [0.45, 0.3]], legs: [[-1.5, 0.22 + sin(t * 3) * 0.05], [-1.5, 0.22 - sin(t * 3) * 0.05]], head: [0, sin(t * 0.8) * 0.25] }) },
  press: { name: { en: 'Push-ups', zh: '俯卧撑' }, d: 'M3 18h18M5 16l5-4 8 1M8 13l-1 5M18 13a2 2 0 1 0 1-4 2 2 0 0 0-1 4', f: (t) => { const k = 0.5 + 0.5 * cos(t * 4); return { y: 0.12, lean: PI / 2 - 0.12 - k * 0.24, arms: [[-1.5 + k * 0.1, 0.2 + (1 - k) * 0.7], [-1.5 + k * 0.1, 0.2 + (1 - k) * 0.7]], legs: [[0.1, 0], [0.1, 0]], head: [-0.4, 0] } } },
  lie: { name: { en: 'Lie flat', zh: '躺平' }, d: 'M3 17h18M4 14a2 2 0 1 0 4 0 2 2 0 0 0-4 0M9 15l5-2 6 2M15 6h4l-4 4h4', f: (t) => ({ y: 0.24, lean: -PI / 2, arms: [[-2.8, 0.6], [-2.8, 0.6]], legs: [[0, 0.25], [-0.5 + sin(t * 1.6) * 0.15, 0.1]], head: [0.25, 0] }) },
  // the key goes back over the shoulder; the head does not turn
  lock: { name: { en: 'Out, and lock it', zh: '下车锁车' }, d: '', long: 3.2, f: (t) => { const k = hump(t - 0.45, 1.5, 0.22); const cool = hump(t - 1.9, 1.3, 0.3); return { lean: -0.05 * k, arms: [[0.9 * k - 0.7 * cool, 0.14 + 0.95 * k], [-0.25 - 0.9 * cool, 0.14 - 0.5 * cool]], legs: [[0.12 * k, 0.1], [-0.12 * k, 0.1]], head: [-0.08 * k + 0.1 * cool, sin(t * 3) * 0.04] } } },
  // down on one knee, both hands out, following the nozzle up
  plant: { name: { en: 'Plant', zh: '种树' }, d: '', long: 2.8, f: (t) => { const k = hump(t, 2.8, 0.35); const u = min(1, t / 2.6); return { y: -0.16 * k * (1 - u), lean: 0.2 * k * (1 - u), arms: [[-k * (0.7 + u * 1.7) + sin(t * 20) * 0.03, 0.06], [-k * (0.5 + u * 1.5), 0.2]], legs: [[-1.1 * k * (1 - u), 0.1], [0.7 * k * (1 - u), 0.1]], head: [0.25 * k - u * 0.6 * k, 0] } } },
  // wind up, through, and stand there laughing
  chop: { name: { en: 'Chop', zh: '砍树' }, d: '', long: 3.6, f: (t) => {
    if (t > HITS[3] + 0.3) { const q = min(1, (t - HITS[3] - 0.3) / 0.25); return { y: abs(sin(t * 13)) * 0.03, lean: -0.22 * q, head: [-0.35 * q, 0], arms: [[-2.7 * q, 0.35], [0.45 * q, 0.95 * q]], legs: [[-0.1, 0.24], [0.1, 0.24]] } }
    const n = HITS.findIndex((h) => t <= h + 0.12)
    const u = (HITS[max(0, n)] - t) / 0.6
    // back slowly, forward at once
    const w = u > 0.18 ? min(1, (1 - u) / 0.6) : max(-0.35, u / 0.18)
    return { turn: 0.7 * w - 0.15, lean: 0.16 - 0.2 * w, arms: [[-1.35 - 1.15 * w, 0.1 + 0.3 * w], [-1.3 - 1.1 * w, -0.45]], legs: [[-0.3, 0.2], [0.3, 0.2]], head: [0.1, -0.5 * w] }
  } },
  munch: { name: { en: 'Eat', zh: '吃' }, d: '', long: 2.2, f: (t) => { const near = max(...MUNCH.map((b) => max(0, 1 - abs(t - b) / 0.22))); return { arms: [[-1.75 - near * 0.5, -0.42], [-1.75 - near * 0.5, -0.42]], legs: STILL, head: [near * 0.18 + abs(sin(t * 13)) * 0.05, 0] } } },
  // lifted high, a long look, the whole head goes in; then hands on hips, enormously pleased
}

const MUNCH = [0.55, 1.15, 1.75]
/** the one who eats a dragon fruit: half of it, and then the other half */
/** squares of chalk: where they are, and how many feet each one wants */
export type Hop = { x: number; z: number; feet: 1 | 2 }
/** where you are on them: which square is nearest, and how far through the jump you are (0 and 1 are on the ground) */
export function hopOf(hops: Hop[] | undefined, x: number, z: number) {
  if (!hops) return null
  const [first, last] = [hops[0], hops[hops.length - 1]]
  const step = (last.z - first.z) / (hops.length - 1)
  if (abs(x - first.x) > 0.95) return null
  const at = (z - first.z) / step
  if (at < -0.45 || at > hops.length - 0.55) return null
  const n = max(0, min(hops.length - 1, Math.round(at)))
  return { n, u: at - Math.floor(at), feet: hops[n].feet }
}
const hopping = (n: number, u: number, feet: 1 | 2, pace: number, t: number): Frame => {
  const up = 4 * u * (1 - u) * pace
  const w = sin(t * 7) * 0.12 * (1 - pace * 0.6)
  if (feet === 2) return { y: up * 0.4, arms: [[-0.5 * up, 0.7 + up * 0.6], [-0.5 * up, 0.7 + up * 0.6]], legs: [[-0.2 * up, 0.42], [-0.2 * up, 0.42]] }
  // the other foot next time
  const [a, b]: [Limb, Limb] = [[-0.25 * up, 0], [1.25, 0.1]]
  return { y: up * 0.4, roll: w * 0.6 + (n % 2 ? -0.09 : 0.09), arms: [[-0.35 * up, 1.25 + w], [-0.35 * up, 1.25 - w]], legs: n % 2 ? [a, b] : [b, a], head: [0.22, 0] }
}
const swimming = (t: number, k: number): Frame => ({ y: 0.1 * k, lean: 0.42 * k, arms: [[-1.5 - sin(t * 5) * 1.5, 0.25], [-1.5 + sin(t * 5) * 1.5, 0.25]], legs: [[sin(t * 9) * 0.45, 0.05], [-sin(t * 9) * 0.45, 0.05]], head: [-0.35 * k, 0] })
const FIDGETS: ((u: number) => Frame)[] = [
  (u) => ({ y: u * 0.03, lean: -0.08 * u, arms: [[-3 * u, 0.14 + 0.1 * u], [-3 * u, 0.14 + 0.1 * u]], legs: STILL, head: [-0.25 * u, 0] }),
  (u) => ({ arms: [[-1.5 * u, -0.35 * u + 0.14], DOWN], legs: STILL, head: [0.4 * u, -0.25 * u] }),
  (u) => ({ roll: 0.05 * u, turn: 0.2 * u, arms: [[0.1, 0.14], [0.5 * u, 0.5 * u + 0.14]], legs: [[0, 0], [-0.25 * u, 0.1 * u]], head: [0, 0.8 * u] }),
]
/** fists up, one foot in front */
const ready = (t: number): Frame => ({ y: abs(sin(t * 6)) * 0.03, turn: 0.35, lean: 0.06, arms: [[-1.35, -0.2], [-1.05, -0.1]], legs: [[-0.35, 0.14], [0.35, 0.14]] })
/** out fast, back slowly */
const snapTo = (t: number, at: number, end: number) => (t < at ? (t / at) ** 2 : max(0, 1 - ((t - at) / (end - at)) ** 1.6))
/** `k`: how far out it is; `u`: how much of it is over; `w`: winding up, 0 to 1; `t`: seconds since it began */
const blow = (id: PoseId, k: number, u: number, w: number, t: number, big: boolean): Frame => {
  if (id === 'jab') return { z: 0.18 * k, turn: 0.35 - 0.95 * k, lean: 0.1 + 0.1 * k, arms: [[-1.35 - 0.25 * k, -0.2 + 0.1 * k], [-0.9 + k * 0.9, 0.1]], legs: [[0.4, 0.12], [-0.55 * k - 0.1, 0.12]] }
  if (id === 'cross') return { z: 0.24 * k, turn: 0.35 + 0.75 * k, lean: 0.12 + 0.14 * k, arms: [[-0.8 + k * 0.9, 0.15], [-1.3 - 0.3 * k, -0.15]], legs: [[-0.6 * k - 0.1, 0.12], [0.5, 0.12]] }
  if (id === 'upper') return { y: 0.42 * k, z: 0.15 * k, turn: -0.5 * k + 0.2, lean: 0.25 - 0.45 * k, arms: [[0.6 - 3.5 * k, 0.05], [-0.7, 0.3]], legs: [[-0.9 * k, 0.05], [0.35, 0.1]], head: [-0.35 * k, 0] }
  if (id === 'kick') return { z: 0.2 * k, turn: -0.4 * k, lean: -0.42 * k, arms: [[0.6 * k, 0.6], [-0.7, 0.4]], legs: [[-1.55 * k, 0], [0.9 * k, 0.1]] }
  if (id === 'sweep') return { y: -0.1 * k, turn: u * PI * 2, lean: 0.3 * k, arms: [[0.5, 0.8], [-0.4, 0.8]], legs: [[-1.35 * k, 0.1], [0.1, 0.25]] }
  if (id === 'smash') return w < 1 ? { lean: -0.12 * w, turn: 1.1 * w, z: -0.12 * w, arms: [[-0.8, 0.1], [0.9 * w, 0.25]], legs: [[-0.5, 0.15], [0.45, 0.15]] } : { z: 0.42 * k, turn: -0.75 * k, lean: 0.34 * k, arms: [[0.8 * k, 0.3], [-1.55 * k - 0.1, 0.05]], legs: [[0.75 * k, 0.12], [-0.85 * k, 0.12]] }
  if (id === 'knee') return { y: 0.16 * k, z: 0.2 * k, lean: -0.22 * k, arms: [[0.5 * k - 0.4, 0.2], [0.5 * k - 0.4, 0.2]], legs: [[-1.75 * k, 0], [0.4 * k, 0.05]] }
  if (id === 'lift') return { y: 0.12 * k - 0.06 * (1 - k), z: 0.18 * k, lean: 0.4 - 0.75 * k, turn: 0.4 - 0.7 * k, arms: [[0.7 - 3.6 * k, 0.1], [0.4 - 2.2 * k, 0.15]], legs: [[-0.5, 0.15], [0.45, 0.15]], head: [-0.3 * k, 0] }
  if (id === 'rise') return { y: 0.1, turn: u * PI * 4, lean: -0.1, arms: [[-3, 0.05], [0.5, 0.4]], legs: [[-0.75, 0.05], [0.3, 0.05]], head: [-0.3, 0] }
  if (id === 'axe') return w < 1 ? { lean: -0.3 * w, arms: [[-2.9 * w, 0.1], [-2.9 * w, 0.1]], legs: [[0.6 * w, 0.1], [0.9 * w, 0.1]] } : { lean: 0.55 * k, z: 0.15 * k, arms: [[-2.6 + 2 * k, 0], [-2.6 + 2 * k, 0]], legs: [[-0.5, 0.15], [0.5, 0.15]] }
  if (id === 'palm') return w < 1 ? { lean: 0.15 * w, turn: 1 * w, y: big ? sin(t * 60) * 0.02 : 0, arms: [[-0.6, 0.3], [0.95 * w, 0.3]], legs: [[-0.55, 0.15], [0.5, 0.15]] } : { z: 0.25, turn: -0.55, lean: 0.42, arms: [[0.9, 0.5], [-1.65, 0]], legs: [[sin(t * 30) * 0.9, 0.08], [-sin(t * 30) * 0.9, 0.08]] }
  // one side, then the other
  if (id === 'claw') { const b = sin(t * (big ? 34 : 17)); return { z: 0.16, turn: b * 0.75, lean: 0.24 + abs(b) * 0.12, arms: [[-1.7 - b * 1.1, 0.35 - b * 0.4], [-1.7 + b * 1.1, 0.35 + b * 0.4]], legs: [[-0.6, 0.15], [0.55, 0.15]] } }
  if (id === 'flurry') { const b = sin(t * 40); return { z: 0.1 + abs(b) * 0.05, turn: b * 0.3, lean: 0.2, arms: [[-1.2 - b * 0.4, -0.05], [-1.2 + b * 0.4, -0.05]], legs: [[-0.65, 0.18], [0.6, 0.18]] } }
  if (id === 'stretch') return w < 1 ? { lean: -0.2 * w, turn: 1.2 * w, y: big ? sin(t * 60) * 0.025 : 0, arms: [[-1, 0.2], [1.5 * w, 0.3]], legs: [[-0.6, 0.18], [0.5, 0.18]] } : { z: 0.2 * k, lean: 0.3 * k, turn: -0.6 * k, arms: [[0.7 * k, 0.3], [-1.58, 0]], legs: [[0.7, 0.12], [-0.75, 0.12]] }
  if (id === 'stamp') return w < 1 ? { lean: 0.1, turn: 0.9 * w, arms: [[-0.4, 0.3], [0.7 * w, 0.9]], legs: [[-0.4, 0.2], [0.4, 0.2]] } : { y: -0.06 * k, lean: 0.5 * k, turn: -0.7 * k, arms: [[0.6, 0.4], [-1.1 * k, -0.3]], legs: [[0.6, 0.15], [-0.75, 0.15]] }
  if (id === 'fly') return w < 1 ? { turn: w * PI * 2, lean: -0.1, arms: [[-0.6, 0.9], [-0.6, 0.9]], legs: [[-1.2 * w, 0.1], [-0.9 * w, 0.1]] } : { y: 0.25, lean: -0.95, turn: -0.35, arms: [[0.5, 0.7], [-0.4, 0.8]], legs: [[-0.75, 0], [0.55, 0.1]], head: [0.5, 0] }
  if (id === 'beam') return w < 1 ? { y: -0.04 + sin(t * 60) * 0.02, lean: 0.14, turn: 0.75, arms: [[0.75, 0.1], [0.75, 0.1]], legs: [[-0.5, 0.2], [0.5, 0.2]] } : { z: 0.12, lean: 0.24 + sin(t * 70) * 0.015, arms: [[-1.6, -0.35], [-1.6, -0.35]], legs: [[-0.6, 0.15], [0.55, 0.15]] }
  return { y: 0.14 * k, z: 0.1 * k, turn: u * PI * 2, lean: -0.2 * k, arms: [[-0.4, 1.1], [-0.4, 1.1]], legs: [[-1.5 * k, 0.1], [0, 0]] }
}
const HURT: Frame = { lean: -0.38, y: 0.04, z: -0.12, arms: [[-0.9, 0.9], [-0.6, 0.8]], legs: [[-0.5, 0.1], [0.2, 0.1]], head: [-0.45, 0.2] }
const BLOCK: Frame = { y: -0.05, lean: 0.12, z: -0.06, arms: [[-2, -0.5], [-2, -0.5]], legs: [[-0.45, 0.2], [0.4, 0.2]], head: [0.25, 0] }
export function fightFrame(s: Side, t: number): Frame | null {
  if (s.warp) return { arms: [[-2.9, 0.1], [-2.9, 0.1]], legs: STILL }
  const q = s.move
  if (q) {
    const { m } = q
    // a move that lands several times goes out several times
    const more = [0, ...(m.more ?? [])]
    const i = min(q.n, more.length - 1)
    const start = i ? (q.from === 99 ? m.at : q.from) + more[i - 1] : 0
    const lands = (q.from === 99 ? m.at : q.from) + more[i]
    const k = q.n > 0 && more.length > 1 && i ? snapTo(max(0, q.t - start), max(0.02, lands - start), max(0.06, lands - start) + 0.2) : snapTo(q.t, m.at, max(m.end, m.at + 0.16))
    return blow(m.pose, k, min(1, q.t / max(m.end, m.at + more[more.length - 1])), min(1, q.t / m.at), q.t, m.rank > 3)
  }
  if (s.sore < 0.38) return HURT
  if (s.guarding) return BLOCK
  if (s.won && s.rival.t > 0.8 && s.rival.t < 5) return ACTS.cheer.f(t)
  return s.fighting && s.ground && abs(s.vx) < 1 ? ready(t) : null
}
export function rivalFrame(r: Rival, t: number): Frame | null {
  const u = r.t
  if (r.mode === 'wait') return { arms: [[-0.9, -0.75], [-0.9, -0.75]], legs: [[0, 0.15], [0, 0.15]], y: sin(t * 2) * 0.01 }
  if (r.mode === 'enter') return r.y ? { arms: [[0.9, 0.9], [0.9, 0.9]], legs: [[-0.9, 0.1], [0.5, 0.1]], lean: 0.2 } : { y: -0.05, lean: 0.4, arms: [[-0.4, 0.2], [0.9, 0.5]], legs: [[-0.7, 0.2], [0.6, 0.2]] }
  if (r.mode === 'wind') return r.kind === 'wave' || r.kind === 'spear' ? { lean: 0.1, turn: 0.8, y: sin(t * 60) * 0.02, arms: [[0.8, 0.1], [0.8, 0.1]], legs: [[-0.45, 0.2], [0.45, 0.2]] } : r.kind === 'leap' ? { y: -0.08, lean: 0.4, arms: [[0.9, 0.3], [0.9, 0.3]], legs: [[-0.5, 0.2], [0.5, 0.2]] } : r.kind === 'heavy' ? { lean: -0.25, turn: 0.9, arms: [[-1.3, 0], [1.1, 0.3]], legs: [[-0.7, 0.1], [0.5, 0.1]] } : { lean: -0.1, turn: 0.5, arms: [[-1.2, -0.1], [0.4, 0.3]], legs: [[-0.4, 0.1], [0.4, 0.1]] }
  if (r.mode === 'blow') return r.kind === 'wave' || r.kind === 'spear' ? { z: 0.12, lean: 0.24, arms: [[-1.6, r.kind === 'wave' ? -0.35 : 0], [r.kind === 'wave' ? -1.6 : 0.5, r.kind === 'wave' ? -0.35 : 0.3]], legs: [[-0.6, 0.15], [0.55, 0.15]] } : r.kind === 'leap' ? blow('kick', 1, 0, 1, 0, false) : blow(r.kind === 'heavy' ? 'smash' : 'jab', snapTo(u, 0.03, 0.32), 0, 1, u, false)
  if (r.mode === 'rest') return { lean: 0.34 + sin(t * 9) * 0.04, arms: [[-0.35, 0.05], [-0.35, 0.05]], legs: [[-0.3, 0.15], [0.3, 0.15]], head: [0.3, 0] }
  if (r.mode === 'hit') return HURT
  if (r.mode === 'guard') return BLOCK
  if (r.mode === 'air' || (r.mode === 'down' && r.y > 0)) return { y: 0.15, lean: -min(1.45, u * 4.5), arms: [[-1.6, 0.9], [-1.4, 0.9]], legs: [[-0.7, 0.1], [-0.3, 0.1]], head: [-0.4, 0] }
  if (r.mode === 'lie' || r.mode === 'down') { const up = r.mode === 'lie' && u > 0.4 ? (u - 0.4) / 0.2 : 0; return { y: 0.22 * (1 - up), lean: (-PI / 2) * (1 - up), arms: [[-0.2, 1.3], [-0.2, 1.3]], legs: [[0, 0.25], [-0.3, 0.2]] } }
  return ready(t)
}
/** what the place, or you, want the body to do just now; null: only walk */
export function frameOf(g: Game, t: number): Frame | null {
  const rite = riteOf(g.morph)
  if (rite && g.morph) {
    // whole turns are taken off, or whoever has been spinning would unwind at the end
    const f = rite.frame(g.morph.t)
    return { ...f, turn: (f.turn ?? 0) - PI * 2 * Math.round((f.turn ?? 0) / (PI * 2)) }
  }
  if (g.area.id === 'fairy' && g.clash.t < CLASH.long) return g.clash.t < 1.9 ? { lean: -0.12, arms: [[-1.7, -0.5], [-1.7, -0.5]], legs: [[-0.25, 0.12], [0.35, 0.12]] } : g.clash.t < CLASH.hit + 0.5 ? { lean: 0.14, arms: [[0.4, 0.5], [-1.55, 0.05]], legs: [[-0.3, 0.15], [0.35, 0.15]] } : { arms: [[0.4, 0.85], [-2.35, -0.3]], legs: [[0, 0.04], [-0.5, 0.3]], roll: 0.12, head: [0, 0.25] }
  if (g.feast) return feastFrame(g.feast)
  if (g.bed) return { y: 0.52, lean: -PI / 2, arms: [[0, 0.1], [-0.6, -0.2]], legs: STILL, head: [0.1, 0.2] }
  if (g.ride || g.area.drive) return null
  if (g.cast) {
    const { m, style, t: q } = g.cast
    const { go, end } = TIMES[style]
    // forearms crossed, one up and one across: whatever it is comes off the edge of the hand
    if (m.id === 'ray-ult' || m.id === 'horn-ult') return q < go ? { lean: -0.06, turn: 0.5 * (1 - q / go), arms: [[-1.2 - q * 1.6, 1.3 * (1 - q / go)], [-1.2, 1.3 * (1 - q / go)]], legs: [[-0.35, 0.16], [0.35, 0.16]] } : { lean: 0.12 + sin(q * 70) * 0.012, arms: [[-2.15, -0.42], [-1.35, -0.62]], legs: [[-0.45, 0.18], [0.45, 0.18]] }
    return blow(m.pose, q < go ? 0 : max(0, 1 - max(0, q - end + 0.35) / 0.35), min(1, q / end), min(1, q / go), q, true)
  }
  if (g.gun && !g.hook && !g.up && !g.act && !g.area.side && !g.area.deep) { const w = sin(g.stride) * min(1, g.pace); return { y: abs(w) * 0.04, lean: 0.08 * min(1, g.pace), turn: 0.12, arms: [[-1.42, 0.02], [-1.34, -0.38]], legs: [[w * 0.75, 0], [-w * 0.75, 0]], head: [0, -0.1] } }
  if (g.hook) return { lean: 0.3, arms: [[-1.6, 0], [0.5, 0.3]], legs: [[0.6, 0.1], [0.3, 0.1]], head: [-0.3, 0] }
  if (g.area.side && !g.side.move && g.side.claw && g.side.claw.mode !== 'back') {
    const { mode, x, y } = g.side.claw
    // the arm goes where the rope goes
    const a = -PI / 2 - Math.atan2(y - g.side.y - 1, Math.max(0.2, abs(x - g.x)))
    return mode === 'pull' || mode === 'hang' ? { lean: mode === 'pull' ? 0.25 : 0, arms: [[a, 0.05], [mode === 'pull' ? 0.7 : 0.1, 0.25]], legs: mode === 'pull' ? [[0.7, 0.1], [0.35, 0.1]] : [[-0.5 + sin(t * 2) * 0.12, 0.08], [0.1 + sin(t * 2) * 0.12, 0.08]] } : { lean: mode === 'reel' ? -0.2 : 0.15, arms: [[a, 0], [0.5, 0.3]], legs: [[-0.5, 0.12], [0.45, 0.12]] }
  }
  if (g.jet > 0 && !(g.area.side && g.side.move)) return { lean: 0.12, arms: [[0.35, 0.75], [0.35, 0.75]], legs: [[0.35, 0.05], [0.15, 0.05]] }
  if (g.hop.y > 0 && g.hop.spin < 1) return { arms: [[-1.3, 0.25], [-1.3, 0.25]], legs: [[-1.9, 0.08], [-1.7, 0.08]], head: [0.5, 0] }
  if (g.hop.y > 0) return g.hop.v > 0 ? { arms: [[-2.5, 0.35], [-2.5, 0.35]], legs: [[-0.7, 0.05], [0.5, 0.05]] } : { arms: [[-1.1, 1.2], [-1.1, 1.2]], legs: [[-0.4, 0.12], [0.1, 0.12]] }
  if (g.act) return ACTS[g.act.id].f(g.act.t)
  if (g.area.side) {
    const s = g.side
    const f = fightFrame(s, t)
    if (f) return f
    if (s.ground) return null
    if (s.fly) return { lean: min(0.7, abs(s.vx) * 0.12), y: sin(t * 3) * 0.05, arms: [[0.3, 0.6 + sin(t * 3) * 0.1], [0.3, 0.6 + sin(t * 3) * 0.1]], legs: [[0.3, 0.06], [0.12, 0.06]] }
    return s.vy > 0 ? { arms: [[-2.7, 0.2], [-0.4, 0.5]], legs: [[-0.95, 0], [0.55, 0]] } : { arms: [[-1.2, 1.5 + sin(t * 18) * 0.2], [-1.2, 1.5 - sin(t * 18) * 0.2]], legs: [[-0.5, 0.1], [0.3, 0.1]] }
  }
  if (g.area.deep ? g.sea.swims : g.swim) return swimming(t, min(1, 0.25 + g.pace))
  if (g.up) return null
  if (g.area.id === 'street' && g.rope.air >= 0) { const u = g.rope.height; return { y: u, arms: [[-0.4 - u, 0.5 + u], [-0.4 - u, 0.5 + u]], legs: [[-u * 1.5, 0.05], [u * 0.9, 0.05]] } }
  const h = hopOf(g.area.hops, g.x, g.z)
  if (h && (g.pace > 0.1 || h.feet === 1)) return hopping(h.n, h.u, h.feet, min(1, g.pace), t)
  // nobody stands quite still for long
  if (g.still > 7) { const n = Math.floor(g.still / 7); const u = hump(g.still % 7, 2.2, 0.5); if (u > 0) return FIDGETS[n % FIDGETS.length](u) }
  return null
}
