/** A great deal of money, falling. No pictures in here. */
export type Bill = { x: number; z: number; /** when it lets go, and how long it takes */ late: number; fall: number; seed: number; /** since it was picked up */ got: number | null }
export const BILLS = 48
export const WORTH = 100
const SKY = 7.5
export const PICK = 0.32
/** nobody leaves money lying about for longer than this */
export const KEEP = 5
/** as much as anybody can carry */
export const FULL_PURSE = 99_999
/** every note in the purse keeps the big one raining this much longer */
export const EACH = 0.1
export const lasts = (dollars: number) => (dollars / WORTH) * EACH
/** how many blows a note is worth in a fight, where nobody will stand still for a minute and a half; and the most one move takes */
export const MOST = 4000
/** when it is counted out loud once the last one is in hand, when it has gone into the purse, and when that is over */
export const [ONE, GONE, OVER] = [0.5, 1.6, 2.2]
/** money coming down on one place, for as long as there is any */
export class Storm {
  x: number
  z: number
  /** before the first of it lands, then for how much longer */
  wait: number
  left: number
  t = 0
  constructor(x: number, z: number, secs: number, wait = 0.6) { this.x = x; this.z = z; this.left = secs; this.wait = wait }
  get on() { return this.wait <= 0 && this.left > 0 }
  step(dt: number) { this.t += dt; if (this.wait > 0) this.wait -= dt; else this.left -= dt; return this.left > 0 }
}
export class Cash {
  t = 0
  bills: Bill[]
  got = 0
  /** and as many somebody else had */
  lost = 0
  /** since the last one was picked up, or went */
  end: number | null = null
  constructor(x: number, z: number, free: (x: number, z: number) => boolean, dice: () => number = Math.random) {
    // only where you can walk to in a straight line: nobody should have to leave money behind
    const open: [number, number][] = []
    for (let i = 0; i < 900 && open.length < BILLS; i++) {
      const [a, r] = [dice() * Math.PI * 2, 0.9 + Math.sqrt(dice()) * 3.9]
      let ok = true
      for (let d = 0.3; d < r + 0.15 && ok; d += 0.3) ok = free(x + Math.sin(a) * d, z + Math.cos(a) * d)
      if (ok) open.push([x + Math.sin(a) * r, z + Math.cos(a) * r])
    }
    this.bills = open.map(([bx, bz], i) => ({ x: bx, z: bz, late: 0.15 + (i / BILLS) * 2.6 + dice() * 0.3, fall: 1.9 + dice() * 1.1, seed: dice() * 6.28, got: null }))
  }
  /** how high it still is */
  high(b: Bill) { return Math.max(0, 1 - Math.max(0, this.t - b.late) / b.fall) * SKY }
  /** lying there for this long; below nothing while it is still in the air */
  lies(b: Bill) { return this.t - b.late - b.fall }
  /** all of it is down: time enough for the next lot */
  get down() { return this.bills.every((b) => b.got !== null || this.lies(b) >= 0) }
  get left() { return this.bills.length - this.got - this.lost }
  /** what happened: some more picked up, what is said about it, put away, over */
  step(dt: number, x: number, z: number, reach = true): ('more' | 'one' | 'gone' | 'over')[] {
    const news: ReturnType<Cash['step']> = []
    this.t += dt
    if (this.end !== null) {
      const was = this.end
      this.end += dt
      for (const [k, at] of [['one', ONE], ['gone', GONE], ['over', OVER]] as const) if (was < at && this.end >= at) news.push(k)
    }
    let more = false
    for (const b of this.bills) {
      if (b.got !== null) { b.got += dt; continue }
      if (this.lies(b) >= KEEP) { if (this.lies(b) - dt < KEEP) this.lost++; continue }
      if (!reach || this.t < b.late || this.high(b) > 1.1 || Math.hypot(b.x - x, b.z - z) > 1.05) continue
      b.got = 0
      this.got++
      more = true
    }
    if (more) news.push('more')
    if (this.end === null && !this.left) this.end = this.got ? 0 : OVER - 0.001
    return news
  }
}
