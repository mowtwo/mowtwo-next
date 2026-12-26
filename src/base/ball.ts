/** The hamster's ball: how long it lasts, what it takes, and what it does from above. No pictures. */
export const ROLL = 10
export const REST = 8
/** cracks before it bursts */
export const SHELL = 3
/** the big one: straight up, a moment to look down, straight down */
export const POUND = { up: 10.5, down: -26, hang: 0.14, wide: 3.8, hurt: 140, rest: 6 }
export type Hop = { y: number; v: number }
export class Ball {
  /** seconds rolled, and what is left of the outside */
  t = 0
  shell = SHELL
  /** since the last crack */
  hit = 9
  pound: { t: number; hang: number } | null = null
  /** until the big one is ready again */
  tired = 0
  get left() { return Math.max(0, ROLL - this.t) }
  /** the rest it costs: as much of it as was used, but always some */
  get price() { return Math.max(2, REST * Math.min(1, this.t / ROLL), this.shell <= 0 ? REST : 0) }
  /** one more crack; true when that was the last */
  crack() { this.shell--; this.hit = 0; return this.shell <= 0 }
  slam(h: Hop) { if (this.pound || this.tired > 0) return false; this.pound = { t: 0, hang: 0 }; this.tired = POUND.rest; h.v = POUND.up; h.y = Math.max(0.01, h.y); return true }
  /** over: time is up. land: it has come down */
  step(dt: number, h: Hop): 'over' | 'land' | null {
    this.t += dt; this.hit += dt; this.tired = Math.max(0, this.tired - dt)
    const p = this.pound
    if (p) {
      p.t += dt
      // at the top it stops, thinks, and goes
      if (h.v <= 0 && h.y > 0 && p.hang < POUND.hang) { p.hang += dt; h.v = 17 * dt } else if (p.hang >= POUND.hang && h.v > POUND.down) h.v = POUND.down
      if (p.t > 0.1 && h.y <= 0) { this.pound = null; return 'land' }
      return null
    }
    return this.t >= ROLL && h.y <= 0 ? 'over' : null
  }
}
