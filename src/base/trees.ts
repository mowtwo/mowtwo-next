/** Trees out of a printer. They are finished in three seconds and over in sixty. No pictures in here. */
export type Tree = { area: string; x: number; z: number; /** seconds, on whatever clock the grove is asked with */ born: number; seed: number; /** when the axe came, and which way it will fall */ cut: { at: number; way: number } | null; /** torn out and thrown: from when, and at what */ fling?: { at: number; x: number; z: number } }
export const MOST = 5
export const PRINT = 2.8
export const LIFE = 60
/** when the axe lands, counted from the first swing; at the last one it goes over */
export const HITS = [0.26, 0.52, 0.78, 1.04] as const
export const DOWN = HITS[3] + 0.45
export const CLEAR = 2.9
/** the last bit of a tree nobody came for: it simply comes apart */
export const CRUMBLE = 1.6
/** how near it has to stand to be thrown, and how long it is in the air */
export const HAUL = 9
export const AIR = 0.5
export class Grove {
  all: Tree[] = []
  /** still standing there, and nobody at it with an axe */
  standing(area: string, now: number) { return this.all.filter((t) => t.area === area && !t.cut && !t.fling && now - t.born < LIFE) }
  plant(area: string, x: number, z: number, now: number, dice: () => number = Math.random): Tree | null {
    if (this.standing(area, now).length >= MOST) return null
    const t: Tree = { area, x, z, born: now, seed: dice() * 6.28, cut: null }
    this.all.push(t)
    return t
  }
  /** the one to go for: here if there is one, else wherever one is left with time to get there */
  prey(area: string, x: number, z: number, now: number): Tree | null {
    const done = (t: Tree) => now - t.born > PRINT
    const here = this.standing(area, now).filter(done).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]
    return here ?? this.all.filter((t) => t.area !== area && !t.cut && !t.fling && done(t) && LIFE - (now - t.born) > 8).sort((a, b) => b.born - a.born)[0] ?? null
  }
  /** all of those here that are finished, the oldest first: that is their number */
  here(area: string, now: number) { return this.standing(area, now).filter((t) => now - t.born > PRINT) }
  /** a tree that is being cut down does not wither first */
  fell(t: Tree, x: number, z: number, now: number) { t.cut = { at: now, way: Math.atan2(t.x - x, t.z - z) } }
  fling(t: Tree, x: number, z: number, at: number) { t.fling = { at, x, z } }
  /** clears away what is over; how many of them went by themselves */
  step(now: number) {
    let lost = 0
    this.all = this.all.filter((t) => {
      if (t.fling) return now < t.fling.at + AIR + 0.8
      if (t.cut) return now - t.cut.at < CLEAR
      if (now - t.born < LIFE + CRUMBLE) return true
      lost++
      return false
    })
    return lost
  }
}
/** 0 fresh off the printer, 1 finished */
export const wither = (t: Tree, now: number) => Math.max(0, Math.min(1, ((t.cut?.at ?? now) - t.born - PRINT) / (LIFE - PRINT)))
/** how far over it is, in radians: a shudder at every blow, then all the way */
export function lean(t: Tree, now: number) {
  if (!t.cut) return 0
  const u = now - t.cut.at
  if (u >= HITS[3]) { const k = Math.min(1, (u - HITS[3]) / (DOWN - HITS[3])); const b = u > DOWN ? Math.abs(Math.sin((u - DOWN) * 13)) * Math.exp(-(u - DOWN) * 7) * 0.12 : 0; return 0.09 + (1.47 - 0.09) * k * k - b }
  let a = 0
  HITS.forEach((h, i) => { if (u > h) a = i * 0.03 + Math.sin((u - h) * 40) * Math.exp(-(u - h) * 11) * 0.09 })
  return a
}
