/** The grounds people fight over: boxes, and what can be seen or walked between them. For two sides it is the same place turned half round, so nobody has the better end. */
export type Box = { x: number; z: number; w: number; d: number; h: number; k: 'steel' | 'crate' | 'bag' | 'wall' | 'stone' | 'tree' | 'rock' }
export type P3 = { x: number; y: number; z: number }
export type GroundId = 'yard' | 'town' | 'wild'
type Two = [number, number]
type Plan = { id: GroundId; half: Two; boxes: Box[]; pads?: Two[]; packs: Two[]; loot?: Two[]; drops: Two[]; /** where each of many arrives; two sides line up at their ends */ starts?: Two[] }
export const R = 0.36
export const TALL = 1.5
const STEP = 0.55
const over = (b: Box, x: number, z: number, pad: number) => Math.abs(x - b.x) < b.w / 2 + pad && Math.abs(z - b.z) < b.d / 2 + pad
export class Ground {
  readonly id: GroundId; readonly half: Two; readonly boxes: Box[]; readonly pads: Two[]; readonly packs: Two[]; readonly loot: Two[]; readonly drops: Two[]; readonly starts: Two[]
  private W: number; private D: number; private high: number[]
  constructor(p: Plan) {
    Object.assign(this, { pads: [], loot: [], starts: [], ...p })
    this.id = p.id; this.half = p.half; this.boxes = p.boxes; this.packs = p.packs; this.drops = p.drops; this.pads = p.pads ?? []; this.loot = p.loot ?? []; this.starts = p.starts ?? []
    // a map of squares a metre wide, for those who have to find their own way
    this.W = p.half[0] * 2 - 1; this.D = p.half[1] * 2 - 1
    this.high = Array.from({ length: this.W * this.D }, (_, i) => { const [x, z] = this.mid(i); return this.boxes.reduce((h, b) => (over(b, x, z, b.k === 'stone' ? 0.05 : R) ? Math.max(h, b.h) : h), 0) })
  }
  /** what you would stand on, coming from height y */
  floorAt(x: number, z: number, y: number) {
    let h = 0
    for (const b of this.boxes) if (b.h > h && b.h <= y + STEP && over(b, x, z, 0.12)) h = b.h
    return h
  }
  /** out of the walls again, by the shortest way */
  push(p: P3, step = STEP) {
    const [hx, hz] = this.half
    p.x = Math.max(R - hx, Math.min(hx - R, p.x))
    p.z = Math.max(R - hz, Math.min(hz - R, p.z))
    let hit = false
    for (const b of this.boxes) {
      if (b.h <= p.y + step || !over(b, p.x, p.z, R)) continue
      const [dx, dz] = [p.x - b.x, p.z - b.z]
      const [ax, az] = [b.w / 2 + R - Math.abs(dx), b.d / 2 + R - Math.abs(dz)]
      if (ax < az) p.x += ax * (Math.sign(dx) || 1); else p.z += az * (Math.sign(dz) || 1)
      hit = true
    }
    return hit
  }
  /** how far a straight line gets before something solid, up to `far` */
  reach(x: number, y: number, z: number, dx: number, dy: number, dz: number, far: number) {
    let best = far
    if (dy < 0) best = Math.min(best, -y / dy)
    for (const b of this.boxes) {
      let [t0, t1] = [0, best]
      for (const [o, d, lo, hi] of [[x, dx, b.x - b.w / 2, b.x + b.w / 2], [z, dz, b.z - b.d / 2, b.z + b.d / 2], [y, dy, 0, b.h]] as const) {
        if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { t0 = 1; t1 = 0; break } continue }
        const [p, q] = [(lo - o) / d, (hi - o) / d]
        t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q))
        if (t0 > t1) break
      }
      if (t0 <= t1) best = t0
    }
    return best
  }
  sees(a: P3, b: P3) {
    const [dx, dy, dz] = [b.x - a.x, b.y - a.y, b.z - a.z]
    const d = Math.hypot(dx, dy, dz)
    return d < 0.01 || this.reach(a.x, a.y, a.z, dx / d, dy / d, dz / d, d) >= d - 0.02
  }
  private cell(x: number, z: number) { return Math.max(0, Math.min(this.W - 1, Math.round(x + this.half[0] - 1))) + this.W * Math.max(0, Math.min(this.D - 1, Math.round(z + this.half[1] - 1))) }
  private mid(i: number): Two { return [(i % this.W) - this.half[0] + 1, Math.floor(i / this.W) - this.half[1] + 1] }
  openAt(x: number, z: number) { return this.high[this.cell(x, z)] === 0 }
  /** the next few places to walk to on the way there; walls and other people's boxes are gone round */
  route(from: P3, x: number, z: number): Two[] {
    const { W, D, high } = this
    const [a, b] = [this.cell(from.x, from.z), this.cell(x, z)]
    if (a === b) return [[x, z]]
    const prev = new Int32Array(W * D).fill(-1)
    const line = [a]
    prev[a] = a
    for (let k = 0; k < line.length && prev[b] < 0; k++) {
      const i = line[k]
      const [cx, cz] = [i % W, Math.floor(i / W)]
      for (const [dx, dz] of WAYS) {
        const [nx, nz] = [cx + dx, cz + dz]
        if (nx < 0 || nz < 0 || nx >= W || nz >= D) continue
        const j = nz * W + nx
        if (prev[j] >= 0 || high[j] > high[i] + STEP) continue
        if (dx && dz && (high[cz * W + nx] > high[i] + STEP || high[nz * W + cx] > high[i] + STEP)) continue
        prev[j] = i
        line.push(j)
      }
    }
    if (prev[b] < 0) return []
    const out: Two[] = [[x, z]]
    for (let i = prev[b]; i !== a; i = prev[i]) out.unshift(this.mid(i))
    return out
  }
}
const WAYS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const
const twin = (b: Box[]): Box[] => [...b, ...b.map((q) => ({ ...q, x: -q.x, z: -q.z }))]
const twins = (p: Two[]): Two[] => [...p, ...p.map(([x, z]): Two => [-x, -z])]
/* ------------------------------------------------------------- small and quick: for those with powers */
const west: Box[] = [
  { x: -9.4, z: -7, w: 5, d: 2.1, h: 2.3, k: 'steel' }, { x: -6.2, z: 3.2, w: 2.1, d: 4.6, h: 2.3, k: 'steel' },
  { x: -7.4, z: -1.2, w: 1.2, d: 1.2, h: 1, k: 'crate' }, { x: -13, z: -11, w: 1.3, d: 1.3, h: 1.1, k: 'crate' }, { x: -4.4, z: -11.6, w: 1.3, d: 1.3, h: 1.1, k: 'crate' },
  { x: -11.2, z: 1.2, w: 0.7, d: 3.4, h: 0.85, k: 'bag' }, { x: -3.4, z: -5.4, w: 3.2, d: 0.7, h: 0.85, k: 'bag' }, { x: -12.4, z: -4, w: 0.7, d: 2.2, h: 0.85, k: 'bag' },
  // half a house: a back wall, a door, a window you can shoot through
  { x: -10, z: 12.2, w: 6.4, d: 0.35, h: 2.7, k: 'wall' }, { x: -13.1, z: 10, w: 0.35, d: 4.6, h: 2.7, k: 'wall' }, { x: -12, z: 7.7, w: 2.3, d: 0.35, h: 2.7, k: 'wall' }, { x: -8, z: 7.7, w: 2.2, d: 0.35, h: 0.85, k: 'wall' }, { x: -6.9, z: 11.2, w: 0.35, d: 2.2, h: 2.7, k: 'wall' },
  // the way up to the middle
  { x: -4, z: 0, w: 1.2, d: 2.6, h: 0.5, k: 'stone' }, { x: -2.8, z: 0, w: 1.2, d: 2.6, h: 1, k: 'stone' },
]
export const YARD = new Ground({
  id: 'yard', half: [18, 14], boxes: [{ x: 0, z: 0, w: 4.4, d: 3.8, h: 1.5, k: 'stone' }, ...twin(west)],
  pads: [[-9.8, 10], [9.8, -10], [0, -9.4], [0, 9.4]], packs: twins([[-14.6, 6], [-4.2, 7.4]]), drops: twins([[0, -6.8], [-14.6, -2]]),
})
/* ------------------------------------------------------------- walls with a door, or a window to shoot out of */
type Side = 'door' | 'window' | 'solid'
const wall = (x: number, z: number, len: number, long: boolean, s: Side): Box[] => {
  const at = (a: number, l: number, h: number): Box => (long ? { x: x + a, z, w: l, d: 0.35, h, k: 'wall' } : { x, z: z + a, w: 0.35, d: l, h, k: 'wall' })
  if (s === 'solid') return [at(0, len, 2.7)]
  const gap = s === 'door' ? 2.2 : 1.9
  const part = (len - gap) / 2
  return [at(-(gap + part) / 2, part, 2.7), at((gap + part) / 2, part, 2.7), ...(s === 'window' ? [at(0, gap, 0.85)] : [])]
}
/** north, south, west, east */
const house = (x: number, z: number, w: number, d: number, n: Side, s: Side, we: Side, e: Side): Box[] => [...wall(x, z - d / 2, w, true, n), ...wall(x, z + d / 2, w, true, s), ...wall(x - w / 2, z, d - 0.36, false, we), ...wall(x + w / 2, z, d - 0.36, false, e)]
/* ------------------------------------------------------------- a small town: long enough to have to think */
const streets: Box[] = [
  ...house(-18, -13, 10, 8, 'window', 'door', 'solid', 'door'), ...house(-17, 13, 9, 9, 'door', 'window', 'door', 'window'), ...house(-5, -15, 7, 7, 'solid', 'window', 'door', 'door'),
  { x: -10, z: -3.5, w: 5.2, d: 2.1, h: 2.3, k: 'steel' }, { x: -7.6, z: 7, w: 2.1, d: 5.2, h: 2.3, k: 'steel' }, { x: -23, z: 2, w: 2.1, d: 5, h: 2.3, k: 'steel' },
  { x: -14, z: 1.4, w: 1.3, d: 1.3, h: 1.1, k: 'crate' }, { x: -12.7, z: 1.4, w: 1.2, d: 1.2, h: 0.9, k: 'crate' }, { x: -18.6, z: -4.4, w: 1.3, d: 1.3, h: 1.1, k: 'crate' }, { x: -4.6, z: 12.6, w: 1.3, d: 1.3, h: 1.1, k: 'crate' }, { x: -17, z: -14.6, w: 1.2, d: 1.2, h: 1, k: 'crate' }, { x: -15.4, z: 14.4, w: 1.2, d: 1.2, h: 1, k: 'crate' },
  { x: -19, z: 3.4, w: 0.7, d: 3.4, h: 0.85, k: 'bag' }, { x: -5, z: -7.4, w: 3.4, d: 0.7, h: 0.85, k: 'bag' }, { x: -11.4, z: -8, w: 0.7, d: 2.6, h: 0.85, k: 'bag' }, { x: -4.4, z: 3.6, w: 2.4, d: 0.7, h: 0.85, k: 'bag' },
  { x: -4.3, z: 0, w: 1.3, d: 2.6, h: 0.5, k: 'stone' }, { x: -3.1, z: 0, w: 1.2, d: 2.6, h: 1, k: 'stone' },
]
export const TOWN = new Ground({
  id: 'town', half: [30, 21], boxes: [{ x: 0, z: 0, w: 5, d: 4.4, h: 1.5, k: 'stone' }, ...twin(streets)],
  packs: twins([[-18, 6.4], [-14, -6]]), drops: twins([[-1, -9.4], [-21, -2]]),
})
/* ------------------------------------------------------------- a whole valley: nine farms, and a lot of grass between them. The same one every time */
const wild = (): Plan => {
  let seed = 20261226
  const r = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff }
  const H = 56
  const boxes: Box[] = []
  const loot: Two[] = []
  const packs: Two[] = []
  const doors: Side[][] = [['door', 'window', 'window', 'door'], ['window', 'door', 'door', 'solid'], ['door', 'door', 'window', 'window'], ['solid', 'door', 'window', 'door']]
  const room = (x: number, z: number, w: number, d: number) => boxes.every((b) => Math.abs(b.x - x) > (b.w + w) / 2 + 1.7 || Math.abs(b.z - z) > (b.d + d) / 2 + 1.7)
  // farms first, so that everything else has to go round them
  const farms: Two[] = []
  for (let i = 0; i < 9; i++) {
    const [x, z] = [Math.round(((i % 3) - 1) * 35 + (r() - 0.5) * 9), Math.round((Math.floor(i / 3) - 1) * 35 + (r() - 0.5) * 9)]
    const [w, d] = [9 + Math.floor(r() * 3), 8 + Math.floor(r() * 3)]
    farms.push([x, z])
    boxes.push(...house(x, z, w, d, ...(doors[Math.floor(r() * doors.length)] as [Side, Side, Side, Side])))
    loot.push([x - 2, z - 2], [x + 2, z + 1.6], [x + 2, z - 2], [x - 2, z + 2], [x + w / 2 + 2.4, z], [x, z + d / 2 + 2.4])
    if (i % 2 === 0) packs.push([x, z])
  }
  const put = (n: number, k: Box['k'], size: () => [number, number, number]) => { for (let i = 0, tries = 0; i < n && tries < n * 30; tries++) { const [x, z, [w, d, h]] = [Math.round((r() * 2 - 1) * (H - 4)), Math.round((r() * 2 - 1) * (H - 4)), size()]; if (!room(x, z, w, d) || farms.some(([a, b]) => Math.abs(a - x) < 9 && Math.abs(b - z) < 9)) continue; boxes.push({ x, z, w, d, h, k }); i++ } }
  put(12, 'steel', () => (r() < 0.5 ? [5.2, 2.1, 2.3] : [2.1, 5.2, 2.3]))
  put(26, 'rock', () => { const s = 1.4 + r() * 1.6; return [s, s, 1 + r() * 0.9] })
  put(16, 'bag', () => (r() < 0.5 ? [3.2, 0.7, 0.85] : [0.7, 3.2, 0.85]))
  put(14, 'crate', () => [1.3, 1.3, 1.1])
  put(62, 'tree', () => [0.6, 0.6, 3.4])
  const clear = (x: number, z: number) => boxes.every((b) => !over(b, x, z, 1.2))
  for (let i = 0; i < 26;) { const [x, z] = [Math.round((r() * 2 - 1) * (H - 5)), Math.round((r() * 2 - 1) * (H - 5))]; if (clear(x, z)) { loot.push([x, z]); i++ } }
  const starts: Two[] = []
  for (let gap = 26; starts.length < 12; gap *= 0.985) { const [x, z] = [Math.round((r() * 2 - 1) * (H - 5)), Math.round((r() * 2 - 1) * (H - 5))]; if (clear(x, z) && starts.every(([a, b]) => Math.hypot(a - x, b - z) > gap)) starts.push([x, z]) }
  const drops: Two[] = []
  while (drops.length < 6) { const [x, z] = [Math.round((r() * 2 - 1) * 28), Math.round((r() * 2 - 1) * 28)]; if (clear(x, z)) drops.push([x, z]) }
  return { id: 'wild', half: [H, H], boxes, loot, packs, drops, starts }
}
export const WILD = new Ground(wild())
export const GROUNDS: Record<GroundId, Ground> = { yard: YARD, town: TOWN, wild: WILD }
