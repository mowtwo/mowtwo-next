/** Seven to borrow. Each is yours for seventy-seven seconds, then it wants seven to itself. Nothing of this is ever kept. */
export const [HOLD, REST, MANY] = [77, 7, 7]
/** a mark for each, on the wheel */
export const SIGILS = [
  'M4 17 3 7l5 4 4-7 4 7 5-4-1 10ZM4 20h16', 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16ZM12 7.500v9M14.500 9.500c-3-2-5.500 0-4 2l3 1.500c1.500 2-1 3.500-4 1.500', 'M4 8h7l-7 8h7M14 5h5l-5 6h5M15 15h4l-4 5h4',
  'M5 20c0-4 14-3 14-7S7 11 8 7c.5-3 6-4 9-2M17 5l3-1M17 5l3 1.500M12 6h.1', 'M12 21c-5 0-7-3-7-6 0-4 3-5 3-9 3 1 4 4 4 6 1-1 2-2 2-4 3 2 5 5 5 8 0 3-3 5-7 5Z', 'M12 20C4 14 3 10 4.500 7.500c2-3 6-2 7.500 1 1.500-3 5.500-4 7.500-1C21 10 20 14 12 20ZM9 12l3 2 3-2', 'M7 3v7M5 3v5c0 3 4 3 4 0V3M7 10v11M17 3c-3 2-3 8 0 9v9',
]
export class Sins {
  on: number | null = null
  until = 0
  /** when the next one may be had: they all rest together, after every change and after the last of it */
  free = 0
  /** `extra`: how long getting into it takes; that is not held against you */
  take(i: number, now: number, extra = 0) {
    if (this.on === i || this.wait(i, now) > 0) return false
    this.on = i
    this.free = now + extra + REST
    this.until = now + extra + HOLD
    return true
  }
  drop(now: number) {
    if (this.on === null) return
    this.free = now + REST
    this.on = null
  }
  /** the one you are is no wait: that is how you put it down */
  wait(i: number, now: number) { return i === this.on ? 0 : Math.max(0, this.free - now) }
  left(now: number) { return this.on === null ? 0 : Math.max(0, this.until - now) }
  /** the one after this that has had its rest */
  next(now: number) {
    for (let k = 1; k < MANY; k++) { const i = ((this.on ?? -1) + k) % MANY; if (!this.wait(i, now)) return i }
    return null
  }
}
