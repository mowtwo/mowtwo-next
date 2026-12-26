/** The ground everybody fights over: boxes, and what can be seen or walked between them. Turn it half round and it is the same place, so nobody has the better end. */
export type Box = { x: number; z: number; w: number; d: number; h: number; k: 'steel' | 'crate' | 'bag' | 'wall' | 'stone' }
export const HALF: [number, number] = [18, 14]
const west: Box[] = [
  { x: -9.4, z: -7, w: 5, d: 2.1, h: 2.3, k: 'steel' }, { x: -6.2, z: 3.2, w: 2.1, d: 4.6, h: 2.3, k: 'steel' },
  { x: -7.4, z: -1.2, w: 1.2, d: 1.2, h: 1, k: 'crate' }, { x: -13, z: -11, w: 1.3, d: 1.3, h: 1.1, k: 'crate' }, { x: -4.4, z: -11.6, w: 1.3, d: 1.3, h: 1.1, k: 'crate' },
  { x: -11.2, z: 1.2, w: 0.7, d: 3.4, h: 0.85, k: 'bag' }, { x: -3.4, z: -5.4, w: 3.2, d: 0.7, h: 0.85, k: 'bag' }, { x: -12.4, z: -4, w: 0.7, d: 2.2, h: 0.85, k: 'bag' },
  // half a house: a back wall, a door, a window you can shoot through
  { x: -10, z: 12.2, w: 6.4, d: 0.35, h: 2.7, k: 'wall' }, { x: -13.1, z: 10, w: 0.35, d: 4.6, h: 2.7, k: 'wall' }, { x: -12, z: 7.7, w: 2.3, d: 0.35, h: 2.7, k: 'wall' }, { x: -8, z: 7.7, w: 2.2, d: 0.35, h: 0.85, k: 'wall' }, { x: -6.9, z: 11.2, w: 0.35, d: 2.2, h: 2.7, k: 'wall' },
  // the way up to the middle
  { x: -4, z: 0, w: 1.2, d: 2.6, h: 0.5, k: 'stone' }, { x: -2.8, z: 0, w: 1.2, d: 2.6, h: 1, k: 'stone' },
]
export const BOXES: Box[] = [{ x: 0, z: 0, w: 4.4, d: 3.8, h: 1.5, k: 'stone' }, ...west, ...west.map((b) => ({ ...b, x: -b.x, z: -b.z }))]
/** where somebody lies waiting to be picked up, and where the plasters are */
export const PADS: [number, number, number][] = [[0, 1.5, 0], [-9.8, 0, 10], [9.8, 0, -10], [0, 0, -9.4], [0, 0, 9.4]]
export const PACKS: [number, number, number][] = [[-14.6, 0, 6], [14.6, 0, -6], [-4.2, 0, 7.4], [4.2, 0, -7.4]]
export const R = 0.36
export const TALL = 1.5
const STEP = 0.55
const over = (b: Box, x: number, z: number, pad: number) => Math.abs(x - b.x) < b.w / 2 + pad && Math.abs(z - b.z) < b.d / 2 + pad
/** what you would stand on, coming from height y */
export function floorAt(x: number, z: number, y: number) {
  let h = 0
  for (const b of BOXES) if (b.h > h && b.h <= y + STEP && over(b, x, z, 0.12)) h = b.h
  return h
}
/** out of the walls again, by the shortest way */
export function push(p: { x: number; y: number; z: number }, step = STEP) {
  p.x = Math.max(R - HALF[0], Math.min(HALF[0] - R, p.x))
  p.z = Math.max(R - HALF[1], Math.min(HALF[1] - R, p.z))
  let hit = false
  for (const b of BOXES) {
    if (b.h <= p.y + step || !over(b, p.x, p.z, R)) continue
    const [dx, dz] = [p.x - b.x, p.z - b.z]
    const [ax, az] = [b.w / 2 + R - Math.abs(dx), b.d / 2 + R - Math.abs(dz)]
    if (ax < az) p.x += ax * (Math.sign(dx) || 1); else p.z += az * (Math.sign(dz) || 1)
    hit = true
  }
  return hit
}
/** how far a straight line gets before something solid, up to `far` */
export function reach(x: number, y: number, z: number, dx: number, dy: number, dz: number, far: number) {
  let best = far
  if (dy < 0) best = Math.min(best, -y / dy)
  for (const b of BOXES) {
    let [t0, t1] = [0, best]
    for (const [o, d, lo, hi] of [[x, dx, b.x - b.w / 2, b.x + b.w / 2], [y, dy, 0, b.h], [z, dz, b.z - b.d / 2, b.z + b.d / 2]] as const) {
      if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { t0 = 1; t1 = 0; break } continue }
      const [p, q] = [(lo - o) / d, (hi - o) / d]
      t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q))
      if (t0 > t1) break
    }
    if (t0 <= t1) best = t0
  }
  return best
}
export type P3 = { x: number; y: number; z: number }
export function sees(a: P3, b: P3) {
  const [dx, dy, dz] = [b.x - a.x, b.y - a.y, b.z - a.z]
  const d = Math.hypot(dx, dy, dz)
  return d < 0.01 || reach(a.x, a.y, a.z, dx / d, dy / d, dz / d, d) >= d - 0.02
}
/* a map of squares a metre wide, for those who have to find their own way */
const [W, D] = [HALF[0] * 2 - 1, HALF[1] * 2 - 1]
const cell = (x: number, z: number) => Math.max(0, Math.min(W - 1, Math.round(x + HALF[0] - 1))) + W * Math.max(0, Math.min(D - 1, Math.round(z + HALF[1] - 1)))
const mid = (i: number): [number, number] => [(i % W) - HALF[0] + 1, Math.floor(i / W) - HALF[1] + 1]
const HIGH = Array.from({ length: W * D }, (_, i) => { const [x, z] = mid(i); return BOXES.reduce((h, b) => (over(b, x, z, b.k === 'stone' ? 0.05 : R) ? Math.max(h, b.h) : h), 0) })
export const openAt = (x: number, z: number) => { const h = HIGH[cell(x, z)]; return h === 0 }
/** the next few places to walk to on the way there; walls and other people's boxes are gone round */
export function route(from: P3, x: number, z: number): [number, number][] {
  const [a, b] = [cell(from.x, from.z), cell(x, z)]
  if (a === b) return [[x, z]]
  const prev = new Int16Array(W * D).fill(-1)
  const line = [a]
  prev[a] = a
  for (let k = 0; k < line.length && prev[b] < 0; k++) {
    const i = line[k]
    const [cx, cz] = [i % W, Math.floor(i / W)]
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const [nx, nz] = [cx + dx, cz + dz]
      if (nx < 0 || nz < 0 || nx >= W || nz >= D) continue
      const j = nz * W + nx
      if (prev[j] >= 0 || HIGH[j] > HIGH[i] + STEP) continue
      if (dx && dz && (HIGH[cz * W + nx] > HIGH[i] + STEP || HIGH[nz * W + cx] > HIGH[i] + STEP)) continue
      prev[j] = i
      line.push(j)
    }
  }
  if (prev[b] < 0) return []
  const out: [number, number][] = [[x, z]]
  for (let i = prev[b]; i !== a; i = prev[i]) out.unshift(mid(i))
  return out
}
