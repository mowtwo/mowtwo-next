import type { L } from '../i18n/types.ts'
import { l } from './cast.ts'

/** Three small things that go by the beat, each left lying about in its place like the chalk squares. */

/* ---------- the long rope, on the street ---------- */
export const ROPE = { x: 10.4, z: 8.4, reach: 1.7, y: 1.2, r: 1.17 }
const AIR = 0.46
const DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
/** the rhyme every school has; it counts by itself */
const verse = (n: number): L => {
  const i = Math.floor(n / 4)
  if (i < 2) return [l('小皮球，香蕉梨', 'Little ball, banana, pear'), l('马兰开花二十一', 'Flowers open, twenty-one')][i]
  const d = 2 + (Math.floor((i - 2) / 2) % 8)
  const [a, b] = [DIGITS[d], DIGITS[d + 1]]
  return i % 2 ? l(`${a}八${a}九${b}十一`, `${d}8, ${d}9, ${d + 1}1`) : l(`${a}五六，${a}五七`, `${d}5, 6, ${d}5, 7`)
}
export type RopeNews = 'over' | 'trip'
export class Rope {
  /** 0 and 1: on the ground, in the middle */
  phase = 0.3
  n = 0
  best = 0
  inside = false
  /** seconds since you left the ground; below 0 you are on it */
  air = -1
  private stopped = 0
  /** the first turn after stepping in is free */
  private free = false
  get height() { return this.air < 0 ? 0 : Math.sin((this.air / AIR) * Math.PI) * 0.55 }
  get turn() { return Math.max(0.64, 1.12 - this.n * 0.012) }
  get still() { return this.stopped > 0 }
  get line() { return verse(this.n) }
  jump() {
    if (!this.inside || this.air >= 0) return false
    this.air = 0
    return true
  }
  step(dt: number, x: number, z: number): RopeNews | null {
    const inside = Math.abs(x - ROPE.x) < 1.05 && Math.abs(z - ROPE.z) < 0.55
    if (inside && !this.inside) this.free = true
    if (!inside) this.n = 0
    this.inside = inside
    if (this.air >= 0) { this.air += dt; if (this.air >= AIR) this.air = -1 }
    if (this.stopped > 0) {
      this.stopped -= dt
      if (this.stopped <= 0) { this.phase = 0.05; this.free = true }
      return null
    }
    this.phase += dt / this.turn
    if (this.phase < 1) return null
    this.phase -= 1
    if (!inside) return null
    if (this.height > 0.13) {
      this.free = false
      this.n++
      this.best = Math.max(this.best, this.n)
      return 'over'
    }
    if (this.free) { this.free = false; return null }
    this.n = 0
    this.phase = 0
    this.stopped = 1.3
    return 'trip'
  }
}
/** how many it takes, and what it is worth the first time */
export const ROPE_PRIZES: [number, number][] = [[10, 10], [30, 20], [60, 40]]

/* ---------- planks with notes in them, on the long pier ---------- */
/** eight to a crossing, and a line of the tune is seven notes and a breath */
export const KEYS = Array.from({ length: 8 }, (_, i) => 4.86 + i * 0.86)
const SCALE: Record<string, number> = { 5: 392, 6: 440, 7: 494, 1: 523, 2: 587, 3: 659, 4: 698, '^5': 784, '^6': 880 }
const A = ['1', '1', '^5', '^5', '^6', '^6', '^5', '']
const B = ['4', '4', '3', '3', '2', '2', '1', '']
const C = ['^5', '^5', '4', '4', '3', '3', '2', '']
const TUNE = [...A, ...B, ...C, ...C, ...A, ...B]
export class Planks {
  at = 0
  /** the plank under your foot, and when each was last trodden */
  on = -1
  lit = KEYS.map(() => -99)
  now = 0
  private last = -99
  /** a new plank: its note (0: a breath), and whether that was the end of the tune */
  step(dt: number, x: number, z: number): { hz: number; low: number; done: boolean } | null {
    const now = (this.now += dt)
    const i = Math.abs(x) < 1.6 ? KEYS.findIndex((k) => Math.abs(k - z) < 0.43) : -1
    if (i === this.on) return null
    this.on = i
    if (i < 0) return null
    // a long rest, and you begin that line again
    if (now - this.last > 6) this.at -= this.at % 8
    this.last = this.lit[i] = now
    const note = TUNE[this.at]
    const low = this.at % 4 ? 0 : [131, 165, 175, 131, 175, 131, 196, 131, 165, 196, 165, 196, 131, 165, 175, 131][this.at / 4 % 16]
    this.at = (this.at + 1) % TUNE.length
    return { hz: note ? SCALE[note] : 0, low, done: this.at === 0 }
  }
}

/* ---------- the laughing choir ---------- */
const BPM = 122
export const LEAD = 2.4
/** pitch and length in beats; the Ninth, as laughed */
const ODE = '3 3 4 5 5 4 3 2 1 1 2 3 3* 2- 2= 3 3 4 5 5 4 3 2 1 1 2 3 2* 1- 1= 2 2 3 1 2 3- 4- 3 1 2 3- 4- 3 2 1 2 0= 3 3 4 5 5 4 3 2 1 1 2 3 2* 1- 1='
const LONG: Record<string, number> = { '': 1, '-': 0.5, '*': 1.5, '=': 2 }
const HZ = [196, 262, 294, 330, 349, 392]
export type Sung = { t: number; lane: 0 | 1 | 2; hz: number; long: number }
export const SCORE: Sung[] = (() => {
  let beat = 0
  return ODE.split(' ').map((w) => {
    const p = Number(w[0])
    const long = LONG[w.slice(1)]
    const n: Sung = { t: LEAD + (beat * 60) / BPM, lane: p < 3 ? 0 : p === 3 ? 1 : 2, hz: HZ[p], long: (long * 60) / BPM }
    beat += long
    return n
  })
})()
export const FINISH = SCORE[SCORE.length - 1].t + 1.8
export const BEAT = 60 / BPM
const NEAR = 0.17
export class Choir {
  t = 0
  /** per note: not yet, sung, or let go by */
  got: (boolean | null)[] = SCORE.map(() => null)
  /** per third of the choir: when it last sang, and whether it was the wrong moment */
  sang = [-9, -9, -9]
  sour = [-9, -9, -9]
  run = 0
  get hits() { return this.got.filter(Boolean).length }
  get share() { return this.hits / SCORE.length }
  /** 0 → 1 while a third of them breathes in for its next note */
  breath(lane: number) {
    const n = SCORE.find((s, i) => this.got[i] === null && s.lane === lane)
    return n ? Math.max(0, 1 - Math.abs(n.t - this.t) / 0.5) : 0
  }
  step(dt: number) {
    this.t += dt
    SCORE.forEach((n, i) => { if (this.got[i] === null && this.t > n.t + NEAR) { this.got[i] = false; this.run = 0 } })
    return this.t > FINISH
  }
  /** wave at a third of them; the note they sing, or null: nothing was due */
  wave(lane: number): Sung | null {
    let [best, gap] = [-1, NEAR]
    SCORE.forEach((n, i) => { const d = Math.abs(n.t - this.t); if (n.lane === lane && this.got[i] === null && d <= gap) [best, gap] = [i, d] })
    if (best < 0) { this.sour[lane] = this.t; this.run = 0; return null }
    this.got[best] = true
    this.sang[lane] = this.t
    this.run++
    return SCORE[best]
  }
}
/** which third a singer stands in */
export const thirdOf = (x: number) => (x < -0.6 ? 0 : x > 0.6 ? 2 : 1)
