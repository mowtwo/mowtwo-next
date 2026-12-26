import type { Box, Ground, P3 } from './ground.ts'

/** Something on wheels that only moves when somebody walks next to it. Two halves: each side gets to push it once. Pure. */
type Two = [number, number]
/** how near you have to be */
export const NEAR = 4.6
/** metres a second, with one, two, three of you */
const PACE = [0, 1.35, 1.75, 2.05]
/** seconds more at every stop */
export const MORE = 60
/** left alone for this long it rolls back, but never past a stop */
const LEFT = 9
export type CartNews = 'stop' | 'home' | 'late'
export class Cart {
  readonly box: Box = { x: 0, z: 0, w: 3.4, d: 2, h: 1.5, k: 'cart' }
  readonly at: Ground
  private way: Two[]
  private len: number[] = [0]
  readonly all: number
  /** how far along the stops are; the last one is the end */
  readonly stops: number[]
  /** whose turn it is to push */
  side: 0 | 1 = 0
  u = 0
  yaw = Math.PI / 2
  stop = 0
  /** how many are pushing, and whether somebody is in the way */
  by = 0
  fight = false
  /** nobody near it since */
  idle = 0
  /** the clock has run out, and it is only still going because somebody has a hand on it */
  over = 0
  constructor(at: Ground) {
    this.way = at.way
    for (let i = 1; i < this.way.length; i++) this.len.push(this.len[i - 1] + Math.hypot(this.way[i][0] - this.way[i - 1][0], this.way[i][1] - this.way[i - 1][1]))
    this.all = this.len[this.len.length - 1]
    this.stops = [this.to(-2), this.to(27), this.all]
    this.at = at.with(this.box)
    this.put(0)
  }
  /** how far along the road is level with x */
  private to(x: number) { const i = this.way.findIndex((p) => p[0] >= x); const [a, b] = [this.way[i - 1], this.way[i]]; return this.len[i - 1] + ((x - a[0]) / (b[0] - a[0])) * (this.len[i] - this.len[i - 1]) }
  spot(u: number): Two {
    let i = this.len.findIndex((n) => n >= u); if (i < 1) i = u <= 0 ? 1 : this.len.length - 1
    const k = Math.max(0, Math.min(1, (u - this.len[i - 1]) / (this.len[i] - this.len[i - 1])))
    return [0, 1].map((j) => this.way[i - 1][j] + (this.way[i][j] - this.way[i - 1][j]) * k) as Two
  }
  get x() { return this.box.x }
  get z() { return this.box.z }
  /** percent of the way */
  get done() { return (this.u / this.all) * 100 }
  /** where it could not roll back past */
  private get floor() { return this.stop ? this.stops[this.stop - 1] : 0 }
  put(u: number) {
    this.u = Math.max(0, Math.min(this.all, u))
    ;[this.box.x, this.box.z] = this.spot(this.u)
    const [a, b] = [this.spot(Math.max(0, this.u - 1.5)), this.spot(Math.min(this.all, this.u + 1.5))]
    this.yaw = Math.atan2(b[0] - a[0], b[1] - a[1])
  }
  swap() { this.side = this.side ? 0 : 1; this.stop = 0; this.idle = this.over = this.by = 0; this.fight = false; this.put(0) }
  /** `near`: how many of each side are next to it. `out`: there is no time left */
  step(dt: number, near: Two, out: boolean): CartNews | null {
    const [on, off] = [near[this.side], near[1 - this.side]]
    this.by = Math.min(3, on); this.fight = on > 0 && off > 0
    this.idle = on ? 0 : this.idle + dt
    if (out) { this.over = on ? 0 : this.over + dt; if (this.over > 1.2) return 'late' }
    if (on && !off) {
      this.put(this.u + PACE[this.by] * dt)
      if (this.u >= this.stops[this.stop] - 1e-3) { this.stop++; return this.stop >= this.stops.length ? 'home' : 'stop' }
    } else if (!on && this.idle > LEFT && this.u > this.floor) this.put(Math.max(this.floor, this.u - 0.7 * dt))
    return null
  }
  /** where each side comes back to: closer up as the cart gets further */
  home(team: number): Two { return team === this.side ? ([[-45, 0], [-20, 0], [4, 0]] as Two[])[Math.min(2, this.stop)] : ([[17, 0], [43, 0], [46, 0]] as Two[])[Math.min(2, this.stop)] }
  /**
   * What somebody is there for. Pushing: two with the cart, one ahead of it on the road, one looking on
   * from a height or coming round the side. Stopping: the same, seen from the front, and as soon as it
   * moves with nobody in the way, whoever is nearest gets in the way. `n`: which of the living you are.
   * `held`: one of yours is there already. `far`: how far they may stray.
   */
  job(n: number, team: number, kit: string, held: boolean): P3 & { far: number; high?: true } {
    const push = team === this.side
    const kinds: Record<string, number> = { hammer: 0, vet: 1, ball: 2, flash: 2, blade: 2, comet: 3, scope: 3 }
    const part = n === 0 ? 0 : n === 1 ? 1 : kinds[kit] === 3 ? 3 : 2
    const beside = (a: number, b: number): P3 => { const [s, c] = [Math.sin(this.yaw), Math.cos(this.yaw)]; return { x: this.x + s * a + c * b, y: 0, z: this.z + c * a - s * b } }
    const ahead = (m: number, b: number): P3 => { const [x, z] = this.spot(this.u + m); return { x, y: 0, z: z + b } }
    if (push ? part < 2 : !held && part < 2 && this.by > 0) return { ...beside(push ? -2.6 : 2.6, n % 2 ? 1.7 : -1.7), far: 2.2 }
    if (part === 3) {
      const near = this.at.heights.map(([x, z]) => ({ x, z, d: Math.abs(x - this.x - (push ? 4 : 12)) })).sort((a, b) => a.d - b.d)[n % 2]
      if (near && near.d < 17) return { x: near.x, y: 2, z: near.z, far: 3, high: true }
    }
    if (part === 2) return { ...ahead(push ? 9 : 5, n % 2 ? 6 : -6), far: 9 }
    return { ...ahead(push ? 3 : 8, n % 2 ? 3 : -3), far: 5 }
  }
}
