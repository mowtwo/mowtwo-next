/**
 * The one soft piece of ground on the little planet: a round field you can vacuum up, layer by
 * layer. It fills itself in again, and something else is buried there when it has. No rendering.
 */
export const FIELD = { x: 0, z: -27, r: 7, rim: 9.8 }
/** cells along one side */
export const N = 60
const W = N + 1
const CELL = (FIELD.r * 2 + 0.4) / N
const FROM = -FIELD.r - 0.2
/** seconds before a hole starts to close, and how fast it does */
export const REST = 10
const HEAL = 0.32
const FLOOR = 1.9
/** how far ahead of you it pulls, and how wide */
export const REACH = 2.1
const WIDE = 1.2
export const KINDS = ['ore', 'crystal', 'resin', 'scrap', 'fossil', 'shell', 'box'] as const
export type Kind = (typeof KINDS)[number]
/** likelier first */
const LOT: Kind[] = ['ore', 'ore', 'crystal', 'crystal', 'resin', 'resin', 'scrap', 'scrap', 'scrap', 'fossil', 'fossil', 'shell', 'shell', 'ore', 'resin', 'box', 'box', 'crystal', 'scrap', 'fossil', 'resin', 'ore', 'shell']
export type Find = { kind: Kind; x: number; z: number; y: number; turn: number; /** on its way up the hose: 0 … 1 */ fly: number; /** gone until then */ due: number }
export type Pulled = Kind | 'clay' | 'joke' | 'fresh'

const HILLS: [number, number, number, number][] = [[-2.4, -1.6, 1.5, 2.3], [2.9, 1.7, 1.1, 1.9], [1.6, -3.4, 0.9, 1.6], [-2.6, 3.1, 0.7, 1.7], [0.4, 0.5, 0.35, 1.4]]
/** the lie of the land before anybody touched it; x and z from the middle */
export function lie(x: number, z: number): number {
  const d = Math.hypot(x, z) / FIELD.r
  if (d >= 1) return 0
  return (HILLS.reduce((h, [a, b, up, r]) => h + up * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)), 0) + (Math.sin(x * 2.3) * Math.cos(z * 1.9) + 1) * 0.07) * (1 - d ** 4)
}
/** how deep it can go there */
const most = (x: number, z: number, h: number) => (h + FLOOR) * Math.max(0, Math.min(1, (FIELD.r - 0.25 - Math.hypot(x, z)) / 1.3))
export const spotOf = (i: number): [number, number] => [FROM + (i % W) * CELL, FROM + Math.floor(i / W) * CELL]

export class Dig {
  geared = false
  /** the switch is held down */
  on = false
  /** it is held down, and there is soft ground in front of it */
  pulling = false
  aim: [number, number] = [0, 0]
  clock = 0
  /** something changed: draw it again */
  dirty = true
  readonly lie = new Float32Array(W * W)
  readonly most = new Float32Array(W * W)
  readonly depth = new Float32Array(W * W)
  private touched = new Float32Array(W * W).fill(-99)
  finds: Find[]
  private soil = 0
  private laugh = 6
  private open = false
  private roll: () => number
  constructor(roll: () => number = Math.random) {
    this.roll = roll
    for (let i = 0; i < W * W; i++) {
      const [x, z] = spotOf(i)
      this.lie[i] = lie(x, z)
      this.most[i] = most(x, z, this.lie[i])
    }
    this.finds = LOT.map((kind, i) => this.bury(kind, i % 4 === 0))
  }
  private bury(kind: Kind, shallow = false): Find {
    const [a, r] = [this.roll() * Math.PI * 2, Math.sqrt(this.roll()) * (FIELD.r - 1.7)]
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r]
    return { kind, x, z, y: lie(x, z) - (shallow ? 0.05 : 0.3 + this.roll() * 1.1), turn: this.roll() * 6, fly: 0, due: 0 }
  }
  /** the ground there, now: world x and z */
  at(wx: number, wz: number, of: 'now' | 'depth' = 'now'): number {
    const [x, z] = [wx - FIELD.x, wz - FIELD.z]
    if (Math.hypot(x, z) >= FIELD.r) return 0
    const [u, v] = [(x - FROM) / CELL, (z - FROM) / CELL]
    const [i, k] = [Math.floor(u), Math.floor(v)]
    const [a, b] = [u - i, v - k]
    const q = (n: number) => (of === 'depth' ? this.depth[n] : this.lie[n] - this.depth[n])
    const n = k * W + i
    return (q(n) * (1 - a) + q(n + 1) * a) * (1 - b) + (q(n + W) * (1 - a) + q(n + W + 1) * a) * b
  }
  inside(wx: number, wz: number, pad = 0) {
    return Math.hypot(wx - FIELD.x, wz - FIELD.z) < FIELD.r + pad
  }
  step(dt: number, wx: number, wz: number, yaw: number): Pulled[] {
    const out: Pulled[] = []
    this.clock += dt
    const [tx, tz] = [wx + Math.sin(yaw) * REACH, wz + Math.cos(yaw) * REACH]
    this.aim = [tx, tz]
    this.pulling = this.on && this.geared && this.inside(tx, tz, -0.2)
    if (this.pulling) {
      const [ax, az] = [tx - FIELD.x, tz - FIELD.z]
      const near = (q: number) => [Math.max(0, Math.floor((q - WIDE - FROM) / CELL)), Math.min(N, Math.ceil((q + WIDE - FROM) / CELL))]
      const [[x0, x1], [z0, z1]] = [near(ax), near(az)]
      for (let k = z0; k <= z1; k++) for (let i = x0; i <= x1; i++) {
        const n = k * W + i
        const d = Math.hypot(FROM + i * CELL - ax, FROM + k * CELL - az) / WIDE
        if (d >= 1) continue
        const was = this.depth[n]
        this.depth[n] = Math.min(this.most[n], was + dt * 1.35 * (1 - d * d))
        this.touched[n] = this.clock
        this.soil += this.depth[n] - was
      }
      this.dirty = this.open = true
      // what the ground is made of adds up, too
      if (this.soil > 200) { this.soil = 0; out.push('clay') }
      if ((this.laugh -= dt) < 0) { this.laugh = 7 + this.roll() * 8; out.push('joke') }
      for (const f of this.finds) if (!f.due && !f.fly && Math.hypot(f.x - ax, f.z - az) < 0.95 && this.at(f.x + FIELD.x, f.z + FIELD.z) < f.y + 0.24) f.fly = 0.001
    }
    for (const f of this.finds) {
      if (f.fly && !f.due && (f.fly += dt * 2.4) >= 1) {
        f.due = this.clock + REST + 6 + this.roll() * 8
        f.fly = 0
        out.push(f.kind)
      } else if (f.due && this.clock > f.due) {
        // something else, somewhere else, and only where the ground is whole
        const next = this.bury(LOT[Math.floor(this.roll() * LOT.length)], this.roll() < 0.25)
        if (this.at(next.x + FIELD.x, next.z + FIELD.z, 'depth') < 0.04) Object.assign(f, next)
      }
    }
    if (this.open) {
      let left = 0
      for (let n = 0; n < W * W; n++) {
        if (!this.depth[n]) continue
        if (this.clock - this.touched[n] > REST) { this.depth[n] = Math.max(0, this.depth[n] - dt * HEAL); this.dirty = true }
        if (this.depth[n]) left++
      }
      if (!left) {
        // whole again. Whatever nobody found has moved
        this.open = false
        this.finds = this.finds.map((f) => (f.due ? f : this.bury(LOT[Math.floor(this.roll() * LOT.length)], this.roll() < 0.25)))
        out.push('fresh')
      }
    }
    return out
  }
}
