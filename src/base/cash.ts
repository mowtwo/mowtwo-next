/** A great deal of money, falling. No pictures in here. */
export type Bill = { x: number; z: number; /** when it lets go, and how long it takes */ late: number; fall: number; seed: number; /** since it was picked up */ got: number | null }
export const BILLS = 48
export const WORTH = 100
const SKY = 7.5
export const PICK = 0.32
/** when each thing is said once the last one is in hand, when it goes, and when that is over */
export const [ONE, TWO, GONE, OVER] = [0.5, 3.4, 5.4, 7.2]
export class Cash {
  t = 0
  bills: Bill[]
  got = 0
  /** since the last one was picked up */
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
  get left() { return this.bills.length - this.got }
  /** in the hand and in the bag, which are the same money */
  get held() { return this.end !== null && this.end > GONE ? 0 : this.got }
  /** what happened: some more picked up, the two things said about it, gone, over */
  step(dt: number, x: number, z: number, reach = true): ('more' | 'one' | 'two' | 'gone' | 'over')[] {
    const news: ReturnType<Cash['step']> = []
    this.t += dt
    if (this.end !== null) {
      const was = this.end
      this.end += dt
      for (const [k, at] of [['one', ONE], ['two', TWO], ['gone', GONE], ['over', OVER]] as const) if (was < at && this.end >= at) news.push(k)
    }
    let more = false
    for (const b of this.bills) {
      if (b.got !== null) { b.got += dt; continue }
      if (!reach || this.t < b.late || this.high(b) > 1.1 || Math.hypot(b.x - x, b.z - z) > 1.05) continue
      b.got = 0
      this.got++
      more = true
    }
    if (more) news.push('more')
    if (this.end === null && !this.left) this.end = 0
    return news
  }
}
