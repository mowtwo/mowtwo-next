import type { Move } from './kits.ts'

/**
 * The one big move everybody has, outside the ring as well: laid along the ground from where you
 * stand. It is the same one as in a fight; here is only how long each kind of it takes.
 */
export type Style = 'beam' | 'ball' | 'kick' | 'rush' | 'ride' | 'rain' | 'giant'
export const styleOf = (m: Move): Style => (m.fx === 'beam' ? 'beam' : m.shot === 'ride' ? 'ride' : m.shot === 'drop' ? (m.more ? 'rain' : 'giant') : m.shot ? 'ball' : m.pose === 'fly' ? 'kick' : 'rush')
/** `go`: when it is let loose; `hit`: when it gets there; `end`: when you may move again */
export const TIMES: Record<Style, { go: number; hit: number; end: number }> = {
  beam: { go: 0.6, hit: 0.75, end: 2 }, ball: { go: 0.5, hit: 0.88, end: 1.35 }, kick: { go: 0.72, hit: 0.98, end: 1.6 }, rush: { go: 0.3, hit: 0.95, end: 1.4 },
  ride: { go: 0.35, hit: 0.8, end: 1.4 }, rain: { go: 0.45, hit: 0.75, end: 1.9 }, giant: { go: 0.5, hit: 1, end: 1.7 },
}
/** goes there yourself: then there has to be room to stand. Otherwise only the thing does */
export const goes = (s: Style) => s === 'kick' || s === 'rush'
export const PEAK = 2.9
export type Cast = { m: Move; style: Style; t: number; yaw: number; far: number; fx: number; fz: number }
/** how high your feet are */
export const liftAt = (c: Cast) => {
  if (c.style !== 'kick') return 0
  const { go, hit } = TIMES.kick
  if (c.t < go) return PEAK * (1 - (1 - Math.min(1, c.t / (go * 0.8))) ** 2)
  return c.t < hit ? PEAK * (1 - ((c.t - go) / (hit - go)) ** 1.4) : 0
}
/** how much of the way there you are */
export const partAt = (c: Cast) => {
  if (!goes(c.style)) return 0
  const { go, hit } = TIMES[c.style]
  return Math.max(0, Math.min(1, (c.t - go) / (hit - go)))
}
