import type { Frame } from './acts.ts'

/** One person, one kind of fruit, and the ceremony it deserves. It comes out of the backpack, it goes down in two bites, and the mouth is redder for it. */
export type Feast = { t: number; quick: number; /** how red the mouth was when this one began */ from: number }
/** when: the fruit is in both hands; each bite; the mouth gets its colour; and what now? */
export const IN = 2.3
export const BITE = [3.15, 4.65]
export const KISS = 6.1
export const ASK = 7.7
export type FeastCue = 'out' | 'up' | 'grab' | 'bite' | 'last' | 'kiss' | 'ask'
export const CUES: [number, FeastCue][] = [[0.35, 'out'], [1, 'up'], [IN, 'grab'], [BITE[0], 'bite'], [BITE[1], 'last'], [KISS, 'kiss'], [ASK, 'ask']]
const { PI, sin, max, abs, min } = Math
const ease = (k: number) => { const u = max(0, min(1, k)); return u * u * (3 - 2 * u) }
export const nearBite = (t: number) => max(...BITE.map((b) => max(0, 1 - abs(t - b) / 0.32)))
export function feastFrame({ t }: Feast): Frame {
  if (t < 1) { const k = ease(t / 0.5); return { lean: 0.12 * k, turn: 0.25 * k, arms: [[-0.4 * k, 0.5], [0.9 * k, 0.3]], legs: [[0, 0.16], [0, 0.16]], head: [0, -0.5 * k] } }
  if (t < IN) { const k = ease((t - 1) / 0.4); return { y: sin(ease((t - 1) / 0.6) * PI) * 0.3, turn: ease((t - 1) / 0.7) * 2 * PI - 2 * PI, lean: -0.12 * k, arms: [[-2.9 * k, 0.3], [-2.9 * k, 0.3]], legs: [[-0.2 * k, 0.2], [0.2 * k, 0.2]], head: [-0.35 * k, 0] } }
  if (t < BITE[1] + 0.75) {
    const near = nearBite(t)
    // the cheeks have a lot to do in between
    const chew = t > BITE[0] ? (1 - near) * sin(t * 24) : 0
    return { y: near * 0.05 + abs(chew) * 0.012, lean: -0.14 + near * 0.4, arms: [[-1.75 + near * 0.15, -0.42], [-1.75 + near * 0.15, -0.42]], legs: [[-near * 0.25, 0.14], [near * 0.25, 0.14]], head: [-0.3 + near * 0.55, chew * 0.07] }
  }
  // hands on hips: the mouth is what there is to look at
  const k = ease((t - BITE[1] - 0.75) / 0.4)
  const pop = max(0, 1 - abs(t - KISS) / 0.3)
  return { y: pop * 0.03, lean: -0.05 - pop * 0.08, arms: [[0.35 * k, 0.75], [0.35 * k, 0.75]], legs: [[0, 0.16], [0, 0.16]], head: [-0.06 - pop * 0.12, sin(t * 1.6) * 0.1 * k] }
}
/** round from the side to the front while it is held up; close for the bites; closer still for the mouth. Angle, distance, height, what it looks at */
export function feastShot({ t }: Feast): [number, number, number, number] {
  if (t < IN) { const u = ease(t / IN); return [(1 - u) * 2.1 + 0.3, 4 - u * 1.1, 1.75 - u * 1, 1.15 + sin(u * PI) * 0.25] }
  const [a, b] = [ease((t - IN) / 0.5), ease((t - BITE[1] - 0.6) / 0.6)]
  const c = ease((t - ASK) / 0.6)
  const punch = max(...BITE.map((q) => (t > q ? Math.exp(-(t - q) * 6) : 0)))
  return [0.3 + a * 0.12 - b * 0.34, 2.9 - a * 0.75 - punch * 0.4 - b * 1.02 + c * 0.55, 0.75 + a * 0.35 - b * 0.06, 1.15 - a * 0.02 - b * 0.1]
}
