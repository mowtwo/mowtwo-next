/**
 * One phone call, and his big brother turns up with everybody: a ring on the ground where you
 * pointed, a line of mortars behind you, and seven seconds of it. Pure: no pictures.
 */
export const COME = 1.25
export const LAST = 7
export const REST = 15
export const WIDE = 3.1
export const EVERY = 0.17
export const AIR = 0.75
/** how far off you may point */
export const FAR = 10
export type Shell = { x: number; z: number; from: number; t: number; hit: boolean }
export class Legion {
  t = 0
  shells: Shell[] = []
  private next = COME
  private n = 0
  x: number; z: number; yaw: number
  /** the brother first, then the crews: where they stand */
  posts: [number, number][]
  constructor(x: number, z: number, yaw: number, posts: [number, number][]) { this.x = x; this.z = z; this.yaw = yaw; this.posts = posts }
  get over() { return this.t > COME + LAST + AIR + 1.2 }
  /** who fires now: nobody before they are in place, nobody after the time is up. What has come down since */
  step(dt: number, roll: () => number = Math.random): { fired: number; down: Shell[] } {
    this.t += dt
    let fired = 0
    while (this.next <= this.t && this.next < COME + LAST) {
      const [a, r] = [roll() * Math.PI * 2, Math.sqrt(roll()) * WIDE]
      this.shells.push({ x: this.x + Math.sin(a) * r, z: this.z + Math.cos(a) * r, from: 1 + (this.n++ % Math.max(1, this.posts.length - 1)), t: this.t - this.next, hit: false })
      this.next += EVERY; fired++
    }
    const down: Shell[] = []
    for (const s of this.shells) { s.t += dt; if (!s.hit && s.t >= AIR) { s.hit = true; down.push(s) } }
    this.shells = this.shells.filter((s) => s.t < AIR + 0.7)
    return { fired, down }
  }
}
/** a line behind whoever called, the brother at their shoulder; only where there is room */
export function postsFor(x: number, z: number, yaw: number, free: (x: number, z: number) => boolean): [number, number][] {
  const [sx, sz] = [Math.sin(yaw), Math.cos(yaw)]
  const at = (side: number, back: number): [number, number] => [x + sz * side - sx * back, z - sx * side - sz * back]
  const out: [number, number][] = []
  for (const [side, back] of [[1.1, 0.1], [-1.9, 1.5], [-0.65, 1.9], [0.65, 1.9], [1.9, 1.5]]) { const p = [at(side, back), at(side * 0.7, back), at(-side, back), at(side, -back * 0.4)].find((q) => free(...q)); if (p) out.push(p) }
  return out.length ? out : [[x, z]]
}
