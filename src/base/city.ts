/** The city of heroes, free of rendering: five marks to stand on, and somebody very tall to call. */
export const MARKS: { x: number; z: number; color: string; glow: [number, number, number] }[] = [
  { x: 5.9, z: -2.1, color: '#f0c020', glow: [2.7, 2, 0.3] },
  { x: 7.4, z: -2.8, color: '#2f7fe0', glow: [0.4, 1.2, 2.9] },
  { x: 9, z: -3.1, color: '#e0322c', glow: [2.9, 0.5, 0.35] },
  { x: 10.6, z: -2.8, color: '#2fa05a', glow: [0.4, 2.4, 0.9] },
  { x: 12.1, z: -2.1, color: '#f07ab0', glow: [2.8, 1, 1.9] },
]
/** seconds you have for all five */
const LIMIT = 12
export type Show = 'none' | 'here' | 'beam' | 'leaving'
export class City {
  lit = MARKS.map(() => false)
  private left = 0
  /** seconds since the big entrance, or -1 */
  boom = -1
  show: Show = 'none'
  t = 0
  /** seconds until the monster climbs out again */
  rest = 0
  step(dt: number, x: number, z: number): number | 'pose' | 'tired' | 'won' | null {
    if (this.boom >= 0 && (this.boom += dt) > 6) this.boom = -1
    this.rest = Math.max(0, this.rest - dt)
    this.t += dt
    if (this.show === 'here' && this.t > 28) {
      this.go('leaving')
      return 'tired'
    }
    if (this.show === 'beam' && this.t > 2.4) {
      this.rest = 14
      this.go('leaving')
      return 'won'
    }
    if (this.show === 'leaving' && this.t > 2) this.go('none')
    if (this.boom >= 0) return null
    if (this.left > 0 && (this.left -= dt) <= 0) this.lit = MARKS.map(() => false)
    const i = MARKS.findIndex((m) => Math.hypot(x - m.x, z - m.z) < 0.62)
    if (i < 0 || this.lit[i]) return null
    if (!this.lit.some(Boolean)) this.left = LIMIT
    this.lit = this.lit.map((v, k) => v || k === i)
    const n = this.lit.filter(Boolean).length
    if (n < MARKS.length) return n
    this.lit = MARKS.map(() => false)
    this.left = 0
    this.boom = 0
    return 'pose'
  }
  private go(s: Show) {
    this.show = s
    this.t = 0
  }
  /** hold the light up: come, then strike */
  raise(): 'come' | 'strike' | 'quiet' | null {
    if (this.show === 'none') {
      if (this.rest > 0) return 'quiet'
      this.go('here')
      return 'come'
    }
    if (this.show === 'here' && this.t > 1.2) {
      this.go('beam')
      return 'strike'
    }
    return null
  }
}
