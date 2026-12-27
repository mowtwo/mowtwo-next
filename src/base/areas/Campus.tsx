import * as THREE from 'three'
import { ARCADE, AXIS, BOOKS, COMB, DRUM, EAST, EAT, GYMNASIUM, HOOPS, HOUSES, type House, out, POOLS, ROADS, SEATS, SOUTH, TRACK } from '../campus'
import { PEAK } from '../peak'
import { block, bone, pair, prism, rock, solid } from '../shape'
import { box, flat, type G, painted, put, type V3 } from './shared'

/** The buildings themselves. Used twice: life size on top, and small, seen from the road at the bottom. */
const PI = Math.PI
export const rnd = (i: number) => { const v = Math.sin(i * 63.7 + 5.9) * 43758.5453; return v - Math.floor(v) }
const [HX, HZ] = PEAK
export const [WALL, TRIM, BRICK, GLASS] = ['#ece4d4', '#c9bda4', '#b8603f', '#5f8ea8']
const LOOK = { purple: ['#e9e3da', '#5d5672', '#8d8798'], red: ['#f0e2cf', '#b04a38', '#c98a6a'], grey: ['#ddd8ca', '#6f7276', '#9a978c'] } as const
type Glass = { at: V3; size: V3 }
/** the panes in the two long sides, floor by floor; every one of them is somebody's */
const panes = (w: number, d: number, h: number, floor = 1.05): Glass[] => {
  const n = Math.max(2, Math.round(w / 0.85))
  return Array.from({ length: Math.max(1, Math.floor((h - 0.3) / floor)) }, (_, f) => Array.from({ length: n }, (_, i) => ([1, -1] as const).map((s): Glass => ({ at: [(-w / 2) + (w * (i + 0.5)) / n, 0.75 + f * floor, (s * d) / 2], size: [(w / n) * 0.62, 0.56, 0.05] }))).flat()).flat()
}
const place = (g: G, o: { x: number; z: number; turn?: number }): G => g.rotateY(o.turn ?? 0).translate(o.x, 0, o.z)
const hip = (w: number, d: number, y: number, rise: number, over = 0.22): G => { const [a, b] = [w / 2 + over, d / 2 + over]; const r = Math.max(0.05, a - b); return solid([[-a, y, -b], [a, y, -b], [-a, y, b], [a, y, b], [-a, y + 0.1, -b], [a, y + 0.1, -b], [-a, y + 0.1, b], [a, y + 0.1, b], [-r, y + rise, 0], [r, y + rise, 0]]) }
const house = (h: House, i: number): G[] => {
  const [wall, roof, base] = LOOK[h.kind]
  // a wing that runs away from you still has its windows on the long side
  const o = h.d > h.w ? { ...h, turn: (h.turn ?? 0) + PI / 2, w: h.d, d: h.w } : h
  const yard = o.d > 2.9
  return [
    // every building has a way in, with a step and a small roof over it
    put(box, '#4a3428', [0, 0.5, o.d / 2 + 0.03], [0.56, 0.98, 0.07]), put(box, '#ffe0a0', [0, 0.74, o.d / 2 + 0.07], [0.4, 0.3, 0.02]), put(box, base, [0, 1.06, o.d / 2 + 0.2], [0.86, 0.06, 0.44]), put(box, TRIM, [0, 0.04, o.d / 2 + 0.24], [0.8, 0.08, 0.4]),
    put(block(o.w, h.h, o.d, 0.05), wall, [0, h.h / 2, 0]), put(box, base, [0, 0.16, 0], [o.w + 0.08, 0.32, o.d + 0.08]),
    ...Array.from({ length: Math.floor((h.h - 0.3) / 1.05) }, (_, f) => put(box, base, [0, 1.17 + f * 1.05, 0], [o.w + 0.06, 0.07, o.d + 0.1])),
    ...(h.kind === 'grey' ? [put(box, roof, [0, h.h + 0.09, 0], [o.w + 0.16, 0.18, o.d + 0.16]), ...[-0.25, 0.25].map((k) => put(box, '#3e5268', [o.w * k, h.h + 0.26, 0], [o.w * 0.36, 0.05, o.d * 0.6], [0.28, 0, 0])), put(prism(0.16, 0.16, 0.34, 8), '#c8ccd4', [o.w * (i % 2 ? 0.02 : -0.02), h.h + 0.36, -o.d * 0.2])]
      : yard ? [ // four roofs round a hole
        ...pair((s) => [put(hip(o.w, 1, h.h, 0.55), roof, [0, 0, s * (o.d / 2 - 0.5)]), put(hip(o.d, 1, h.h, 0.55), roof, [s * (o.w / 2 - 0.5), 0, 0], 1, [0, PI / 2, 0])]), put(box, '#2d3440', [0, h.h + 0.03, 0], [o.w - 2, 0.05, o.d - 2]),
        ...(h.h > 3.8 ? [put(box, '#a8d0dc', [0, h.h + 0.34, 0], [o.w - 1.9, 0.3, o.d - 1.9]), ...[-0.3, 0, 0.3].map((k) => put(box, WALL, [(o.w - 1.9) * k, h.h + 0.5, 0], [0.05, 0.04, o.d - 1.9]))] : [])]
        : [put(hip(o.w, o.d, h.h, 0.3 + o.d * 0.28), roof)]),
    ...(h.kind === 'red' ? Array.from({ length: Math.round(o.w) }, (_, k) => put(box, ['#d8584a', '#4a7ac0', '#f0c84a', '#f4f0e6'][(k + i) % 4], [-o.w / 2 + 0.5 + k, 1.55, o.d / 2 + 0.14], [0.2, 0.34, 0.02])) : []),
  ].map((g) => place(g, o))
}
type Stands = { x: number; z: number; w: number; d: number; h: number; turn?: number; floor?: number }
const along = <T extends Stands>(h: T): T => (h.d > h.w ? { ...h, turn: (h.turn ?? 0) + PI / 2, w: h.d, d: h.w } : h)
/** the glass of one building; four panes in ten have somebody still up */
const glazed = (h: Stands, n: number, lit: boolean): G[] => { const o = along(h); return panes(o.w, o.d, o.h, o.floor).flatMap((q, i) => ((rnd(n * 41 + i) < 0.4) === lit ? [place(put(box, lit ? '#ffffff' : GLASS, q.at, [q.size[0], q.size[1], 0.07]), o)] : [])) }
/** the same building from far enough away: walls, roof, and a dark line where the windows are */
const shape = (h: Stands, wall: string, roof: string, flatTop = false): G[] => { const o = along(h); const f = o.floor ?? 1.05; return [put(box, wall, [0, o.h / 2, 0], [o.w, o.h, o.d]), put(box, flatTop ? roof : TRIM, [0, o.h + 0.05, 0], [o.w + 0.1, 0.14, o.d + 0.1]), ...(flatTop ? [] : [put(hip(o.w, o.d, o.h, 0.3 + Math.min(1.5, o.d) * 0.28), roof)]), ...Array.from({ length: Math.max(1, Math.floor((o.h - 0.3) / f)) }, (_, i) => put(box, '#a9b4ba', [0, 0.75 + i * f, 0], [o.w * 0.94, 0.42, o.d + 0.03]))].map((g) => place(g, o)) }

const comb = (): G[] => [
  // the white wall down the west
  put(block(1.3, COMB.h + 0.5, COMB.long, 0.05), '#f4f2ea', [-2.3, (COMB.h + 0.5) / 2, 0]), put(box, '#6f7276', [-2.3, COMB.h + 0.56, 0], [1.44, 0.14, COMB.long + 0.14]), ...Array.from({ length: 9 }, (_, i) => put(box, GLASS, [-2.97, 2.6, -5.6 + i * 1.4], [0.05, 2.6, 0.7])),
  ...COMB.teeth.flatMap((t, i) => [put(block(4, COMB.h, 1.4, 0.05), WALL, [0.3, COMB.h / 2, t]), put(box, '#7b7c80', [0.3, COMB.h + 0.08, t], [4.2, 0.18, 1.6]), put(box, '#8d8798', [0.3, 0.16, t], [4.06, 0.32, 1.48]), ...[1.17, 2.22, 3.27].map((y) => put(box, TRIM, [0.3, y, t], [4.06, 0.07, 1.5])), ...(i < 4 ? [put(box, TRIM, [-0.6, 2.2, t + 1.3], [0.9, 0.12, 1.2]), put(box, TRIM, [-0.6, 3.25, t + 1.3], [0.9, 0.12, 1.2])] : [])]),
  // the way in, at the end of the middle tooth
  put(block(0.12, 1.25, 0.8, 0.03), '#4a3428', [2.32, 0.62, 0]), put(block(0.9, 0.12, 1.3, 0.03), BRICK, [2.6, 1.42, 0]), ...pair((s) => [put(prism(0.05, 0.06, 1.4, 6), WALL, [2.95, 0.7, s * 0.54])]),
].map((g) => place(g, COMB))
const library = (): G[] => {
  const { x, z, w, d, h } = BOOKS
  return [
    put(block(w, h, d, 0.08), WALL, [x, h / 2, z]), put(box, '#8d8798', [x, 0.25, z], [w + 0.16, 0.5, d + 0.16]), put(hip(w, d, h, 1.5, 0.45), '#6f6e74', [x, 0, z]), put(box, TRIM, [x, h - 0.06, z], [w + 0.3, 0.16, d + 0.3]),
    ...[-2.9, -1.75, 1.75, 2.9].map((k) => put(block(0.22, h - 0.4, 0.2, 0.03), TRIM, [x + k, h / 2, z + d / 2 + 0.1])),
    // porch
    put(block(3, 0.3, 1.1, 0.04), '#6f6e74', [x, 2.95, z + d / 2 + 0.4]), ...pair((s) => [put(prism(0.12, 0.14, 2.8, 8), WALL, [x + s * 1.3, 1.4, z + d / 2 + 0.75])]), put(block(1.2, 1.5, 0.14), '#6a4326', [x, 0.8, z + d / 2 + 0.05]), put(box, '#e8c25a', [x, 0.8, z + d / 2 + 0.13], [0.03, 1.3, 0.02]), put(box, GLASS, [x, 2.1, z + d / 2 + 0.04], [1.3, 0.8, 0.06]), ...[0, 1].map((i) => put(box, TRIM, [x, 0.05 + i * 0.05, z + d / 2 + 0.75 - i * 0.2], [3.4 - i * 0.3, 0.07, 1])),
    // the drum at the back, all glass
    put(prism(DRUM.r, DRUM.r + 0.05, 5, 16), '#8fbccc', [DRUM.x, 2.5, DRUM.z]), ...Array.from({ length: 12 }, (_, i) => bone(WALL, [DRUM.x + Math.sin(i * 0.524) * 1.32, 0, DRUM.z + Math.cos(i * 0.524) * 1.32], [DRUM.x + Math.sin(i * 0.524) * 1.32, 5, DRUM.z + Math.cos(i * 0.524) * 1.32], 0.035, 0.035)), ...[1.3, 2.6, 3.9, 5].map((y) => put(new THREE.TorusGeometry(1.33, 0.045, 5, 24), WALL, [DRUM.x, y, DRUM.z], 1, flat)), put(new THREE.SphereGeometry(1.28, 16, 7, 0, PI * 2, 0, PI / 2), '#bfe4ee', [DRUM.x, 5, DRUM.z], [1, 0.8, 1]), bone('#e8c25a', [DRUM.x, 6, DRUM.z], [DRUM.x, 6.7, DRUM.z], 0.04, 0.015),
  ]
}
const eating = (): G[] => {
  const { x, z, w, d, h } = EAT
  const f = z + d / 2
  return [
    put(block(w, h, d, 0.06), WALL, [x, h / 2, z]), put(box, BRICK, [x, 0.2, z], [w + 0.1, 0.4, d + 0.1]), put(hip(w, d, h, 0.9), '#5d5672', [x, 0, z]), put(box, '#4a3428', [x + 1, 0.62, f + 0.03], [1.2, 1.2, 0.08]), put(box, '#ffe0a0', [x + 1, 0.72, f + 0.08], [1, 0.7, 0.02]), put(box, GLASS, [x - 1.1, 0.8, f + 0.03], [2, 0.8, 0.08]),
    ...Array.from({ length: 10 }, (_, i) => put(box, i % 2 ? '#f4f0e6' : '#e8622a', [x - 2.36 + i * 0.524, 1.42, f + 0.3], [0.524, 0.05, 0.66], [0.3, 0, 0])), put(prism(0.24, 0.3, 1.5, 8), '#a8a298', [x + 1.8, h + 0.8, z - 0.9]), put(prism(0.34, 0.34, 0.12, 8), '#8a8478', [x + 1.8, h + 1.6, z - 0.9]),
  ]
}
/** six floors, of which you may have one; round a yard you never see the bottom of */
const beds = (): G[] => {
  const { x, z, w, d, h } = EAST
  const f = x - w / 2
  return [
    put(block(w, h, d, 0.06), '#e6dcc4', [x, h / 2, z]), put(box, '#6fa38a', [x, 0.25, z], [w + 0.1, 0.5, d + 0.1]), ...pair((s) => [put(hip(w, 1.4, h, 0.6), '#5d5672', [x, 0, z + s * (d / 2 - 0.7)])]), put(box, '#2d3440', [x, h + 0.03, z], [w - 0.6, 0.05, d - 2.6]),
    ...[1, 2, 3, 4, 5].flatMap((n) => [put(box, '#cfc4a8', [f - 0.16, 0.5 + n * 1.12, z], [0.36, 0.09, d - 0.2]), bone('#8f9aa8', [f - 0.32, 0.9 + n * 1.12, z - d / 2 + 0.1], [f - 0.32, 0.9 + n * 1.12, z + d / 2 - 0.1], 0.025, 0.025), ...[-1.3, -0.45, 0.45, 1.3].flatMap((k, i) => [put(box, n === 5 ? '#2a2638' : GLASS, [f, 1.1 + n * 1.12, z + k], [0.05, 0.7, 0.5]), ...(n < 5 && (n + i) % 3 ? [put(box, ['#d8584a', '#4a7ac0', '#f0c84a', '#f4f0e6'][(n * 2 + i) % 4], [f - 0.3, 0.75 + n * 1.12, z + k], [0.03, 0.34, 0.26])] : [])])]),
    put(box, '#2a2420', [f - 0.03, 0.62, z], [0.08, 1.24, 1]), put(block(0.7, 0.1, 1.5, 0.03), '#5d5672', [f - 0.3, 1.34, z]),
  ]
}
/** a stand with a white awning, two pools under white tents, two goals, a hoop */
const sport = (): G[] => [
  ...[
    ...[0, 1, 2].map((i) => put(box, i % 2 ? '#d8d4ca' : '#c4c0b6', [-4.25 - i * 0.32, 0.2 + i * 0.2, -0.6], [0.34, 0.4 + i * 0.4, 6])), ...[-2.6, 1.4].flatMap((z) => [put(box, '#f6f7f8', [-4.7, 2.15, z], [1.5, 0.08, 1.9], [0, 0, 0.12]), ...pair((s) => [bone('#c8ccd4', [-5.1, 0, z + s * 0.8], [-5.1, 2.1, z + s * 0.8], 0.035, 0.03)])]),
    ...pair((s) => [bone('#f4f6f8', [-0.8, 0, s * 4.1], [-0.8, 0.9, s * 4.1], 0.04, 0.04), bone('#f4f6f8', [0.8, 0, s * 4.1], [0.8, 0.9, s * 4.1], 0.04, 0.04), bone('#f4f6f8', [-0.8, 0.9, s * 4.1], [0.8, 0.9, s * 4.1], 0.04, 0.04)]),
  ].map((g) => place(g, TRACK)),
  ...[
    put(box, '#d8d4ca', [0, 0.18, 0], [POOLS.w, 0.36, POOLS.d]), ...pair((s) => [put(box, '#58c8e8', [0, 0.37, s * 1.2], [2.6, 0.03, 1.9]), ...[-0.65, 0, 0.65].map((x) => put(box, '#f4f8fa', [x, 0.392, s * 1.2], [0.03, 0.01, 1.8])), put(solid([[-1.5, 2, s * 1.2 - 1.15], [1.5, 2, s * 1.2 - 1.15], [-1.5, 2, s * 1.2 + 1.15], [1.5, 2, s * 1.2 + 1.15], [-1.5, 2.06, s * 1.2 - 1.15], [1.5, 2.06, s * 1.2 + 1.15], [-0.7, 2.6, s * 1.2], [0.7, 2.6, s * 1.2]]), '#fbfaf4'), ...pair((q) => [-1, 1].map((k) => bone('#c8ccd4', [q * 1.42, 0.3, s * 1.2 + k * 1.08], [q * 1.42, 2.02, s * 1.2 + k * 1.08], 0.03, 0.03)))]),
  ].map((g) => place(g, POOLS)),
  ...pair((s) => [bone('#4a5a78', [0, 0, 0], [0.1, 3, 0], 0.09, 0.08), put(block(0.08, 1.1, 1.7, 0.02), '#f4f4f0', [0.4, 3.3, 0]), bone('#4a5a78', [0.1, 3, 0], [0.4, 3.2, 0], 0.05, 0.05), put(new THREE.TorusGeometry(0.27, 0.025, 6, 16), '#ff5a2a', [0.76, 3, 0], 1, flat)].map((g) => g.scale(0.55, 0.55, 0.55).rotateY(s > 0 ? 0 : PI).translate(HOOPS.x - s * 2.7, 0, HOOPS.z))),
]
const pond = (): G[] => [[AXIS + 4, 3.6], [AXIS - 2.9, 1.6]].flatMap(([x, w]) => [put(box, TRIM, [x, 0.14, 11.2], [w, 0.28, 0.9]), put(box, '#4aa0a8', [x, 0.285, 11.2], [w - 0.24, 0.02, 0.66]), ...[-0.3, 0.05, 0.32].map((k, i) => put(rock, i % 2 ? '#fff4e8' : '#f0702a', [x + w * k, 0.3, 11.2 + (i - 1) * 0.16], [0.12, 0.02, 0.05], [0, i, 0])), put(rock, '#5f9a52', [x + w * 0.4, 0.3, 11.05], [0.14, 0.02, 0.12])])
const gates = (): G[] => [
  ...pair((s) => [put(block(0.7, 3.4, 0.7, 0.05), BRICK, [AXIS + s * 2.7, 1.7, SOUTH]), put(block(0.95, 0.24, 0.95, 0.05), WALL, [AXIS + s * 2.7, 3.5, SOUTH])]),
  ...([[24.6, 15.4], [26.6, 11.6]] as const).flatMap(([x, z]) => [put(block(0.8, 2.6, 0.8, 0.05), WALL, [x, 1.3, z]), put(block(1, 0.2, 1, 0.05), '#5d5672', [x, 2.7, z])]), put(box, '#5d5672', [25.6, 3, 13.5], [0.5, 0.36, 4.9], [0, -0.485, 0]),
]
const slab = (): G[] => {
  const o: G[] = [put(block(HX * 2 + 1.6, 3.4, HZ * 2 + 1.6, 0.1), '#a9a294', [0, -1.72, 0])]
  const rail = (a: V3, b: V3) => { const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.4); for (let i = 0; i <= n; i++) o.push(put(box, WALL, [a[0] + ((b[0] - a[0]) * i) / n, 0.4, a[2] + ((b[2] - a[2]) * i) / n], [0.16, 0.8, 0.16])); o.push(bone(TRIM, [a[0], 0.84, a[2]], [b[0], 0.84, b[2]], 0.09, 0.09)) }
  const z = HZ + 0.4
  rail([-HX - 0.3, 0, z], [AXIS - 3.2, 0, z]); rail([AXIS + 3.2, 0, z], [HX + 0.3, 0, z]); rail([-HX - 0.3, 0, -6], [-HX - 0.3, 0, z]); rail([HX + 0.3, 0, 16], [HX + 0.3, 0, z])
  return o
}
export const tree = (x: number, y: number, z: number, s: number, i: number): G[] => [put(prism(0.1 * s, 0.17 * s, 1.1 * s, 5), '#6a4a34', [x, y + 0.5 * s, z]), put(rock, ['#4f8a4c', '#5f9a52', '#437a48'][i % 3], [x, y + 1.5 * s, z], [0.95 * s, 1.05 * s, 0.95 * s], [0, i, 0])]
/** trees go where nobody walks: along the back walls and the edges */
const GREEN = [
  [-26.8, -16, 1], [-24, -12, 1.1], [-25.6, -9.4, 1], [-27.2, -12.8, 1.2], [-27, 4.4, 1.1], [-26.6, 8, 1.2], [-25.4, 5, 0.9], [-15.6, -16.6, 0.9], [-14.8, -14, 0.8], [-15.4, -6, 0.9], [-12.6, -6.6, 0.9], [-20.2, 15.8, 1], [-19.6, 17.4, 0.8], [-10.6, 17.6, 0.9], [-5, 17.4, 1], [-4.6, 1.8, 0.8], [-9.2, 2.6, 0.8], [-9.6, 0, 0.8], [9.4, 12.4, 0.9], [9.6, 14.6, 1], [17.6, 13.4, 1.2], [17, 16.8, 1.1], [18.2, 10.8, 0.9], [19.6, 16.8, 1.1], [11.6, 8, 1], [15, 8.4, 0.9],
  [23.6, 2.6, 1.1], [26.4, 2.4, 1.1], [27, 9.6, 1], [13.4, -17.6, 0.9], [11.6, -14.6, 1], [13.2, -11.4, 0.9], [19, -17.8, 0.7], [27.4, -18, 0.8], [-24.6, 17.4, 1.2], [-27, 16, 1.1],
] as const
const teeth = (): Stands[] => COMB.teeth.map((t) => { const [x, z] = out(COMB, 0.3, t); return { w: 4, d: 1.4, h: COMB.h, x, z, turn: COMB.turn } })
/** a barrel roof on a brick box, with a door wide enough for a vaulting horse */
const gymnasium = (): G[] => {
  const { x, z, w, d, h } = GYMNASIUM
  return [put(block(w, h, d, 0.05), '#e8e4da', [x, h / 2, z]), put(box, BRICK, [x, 0.5, z], [w + 0.06, 1, d + 0.06]), put(new THREE.CylinderGeometry(d / 2 + 0.12, d / 2 + 0.12, w + 0.3, 18, 1, false, 0, PI), '#4a7a9a', [x, h - 0.02, z], [0.62, 1, 1], [0, 0, PI / 2]), ...[-2, -1, 0, 1, 2].map((k) => put(new THREE.TorusGeometry(d / 2 + 0.14, 0.04, 4, 16, PI), '#d8e0e6', [x + k * 1.2, h, z], [1, 0.62, 1], [0, PI / 2, 0])), ...pair((s) => Array.from({ length: 7 }, (_, i) => put(box, GLASS, [x - 2.25 + i * 0.75, 2.15, z + s * (d / 2 + 0.01)], [0.6, 0.5, 0.05]))), put(box, '#2f4a5a', [x, 0.62, z + d / 2 + 0.04], [1.3, 1.2, 0.06]), put(box, '#d8e0e6', [x, 0.62, z + d / 2 + 0.08], [0.03, 1.2, 0.02]), put(block(2, 0.1, 0.7, 0.02), '#d8402e', [x, 1.32, z + d / 2 + 0.34])]
}
const arcade = (): G[] => {
  const { x, z, w, d, h } = ARCADE
  const f = z + d / 2
  return [put(block(w, h, d, 0.05), '#f4ead8', [x, h / 2, z]), put(box, '#a8543a', [x, h + 0.06, z], [w + 0.2, 0.14, d + 0.2]), ...[0, 1, 2, 3, 4].flatMap((i) => { const a = x - 1.44 + i * 0.72; return [put(box, i === 2 ? '#4a3428' : '#5f8ea8', [a, 0.55, f + 0.02], [0.56, 1.05, 0.05]), ...[0, 1, 2].map((k) => put(box, k % 2 ? '#fff8ec' : ['#e87a8a', '#3a6ac8', '#e8a02a', '#22242c', '#2f9a5a'][i], [a - 0.24 + k * 0.24, 1.2, f + 0.22], [0.24, 0.03, 0.46], [0.35, 0, 0]))] })]
}
/** everything on the hill, one thing at a time, with a plain stand-in for when you are nowhere near it */
export type Piece = { x: number; z: number; build: () => G[]; lit?: () => G[]; far: () => G[] }
const some = (x: number, z: number, h: Stands, n: number, build: () => G[], far: () => G[]): Piece => ({ x, z, build: () => [...build(), ...glazed(h, n, false)], lit: () => glazed(h, n, true), far })
export const PIECES: Piece[] = [
  ...HOUSES.map((h, i) => some(h.x, h.z, h, i, () => house(h, i), () => shape(h, LOOK[h.kind][0], LOOK[h.kind][1], h.kind === 'grey'))),
  { x: COMB.x, z: COMB.z, build: () => [...comb(), ...teeth().flatMap((t, i) => glazed(t, 60 + i, false))], lit: () => teeth().flatMap((t, i) => glazed(t, 60 + i, true)), far: () => [...teeth().flatMap((t) => shape(t, WALL, '#7b7c80', true)), place(put(box, '#f4f2ea', [-2.3, (COMB.h + 0.5) / 2, 0], [1.3, COMB.h + 0.5, COMB.long]), COMB)] },
  some(BOOKS.x, BOOKS.z, { ...BOOKS, floor: 1.35 }, 70, library, () => [...shape({ ...BOOKS, floor: 1.35 }, WALL, '#6f6e74'), put(prism(DRUM.r, DRUM.r, 5.6, 10), '#8fbccc', [DRUM.x, 2.8, DRUM.z])]),
  some(EAT.x, EAT.z, EAT, 71, eating, () => shape(EAT, WALL, '#5d5672')), some(EAST.x, EAST.z, EAST, 72, beds, () => shape(EAST, '#e6dcc4', '#5d5672')),
  { x: GYMNASIUM.x, z: GYMNASIUM.z, build: gymnasium, lit: () => pair((s) => Array.from({ length: 7 }, (_, i) => put(box, '#fff', [GYMNASIUM.x - 2.25 + i * 0.75, 2.15, GYMNASIUM.z + s * (GYMNASIUM.d / 2 + 0.04)], [0.52, 0.42, 0.02]))), far: () => shape(GYMNASIUM, '#e8e4da', '#4a7a9a') }, { x: ARCADE.x, z: ARCADE.z, build: arcade, lit: () => [0, 1, 3, 4].map((i) => put(box, '#fff', [ARCADE.x - 1.44 + i * 0.72, 0.62, ARCADE.z + ARCADE.d / 2 + 0.05], [0.46, 0.7, 0.02])), far: () => shape(ARCADE, '#f4ead8', '#a8543a', true) },
  { x: TRACK.x, z: TRACK.z, build: () => sport(), far: () => [] }, ...GREEN.map(([x, z, s], i): Piece => ({ x, z, build: () => tree(x, 0, z, s, i), far: () => [put(rock, '#4f8a4c', [x, 1.3 * s, z], [0.95 * s, 1.25 * s, 0.95 * s])] })),
]
/** what is always there: the ground’s edge, the gates, the water */
export const ground = (): G[] => [...pond(), ...gates(), ...slab()]
/** all of it at once, seen from the road below */
export const campus = (): G[] => [...PIECES.flatMap((p) => p.far()), ...ground()]
/** benches along the paths, about knee high to whoever is this size */
export const benches = (): G[] => SEATS.flatMap(([x, z, a]) => [...[-0.09, 0.02, 0.13].map((k) => put(box, '#a8744a', [0, 0.24, k], [0.92, 0.03, 0.09])), ...[0.36, 0.47].map((y) => put(box, '#a8744a', [0, y, -0.17], [0.92, 0.08, 0.03], [-0.12, 0, 0])), ...pair((s) => [bone('#39424c', [s * 0.38, 0, 0.14], [s * 0.38, 0.24, 0.12], 0.02, 0.02), bone('#39424c', [s * 0.38, 0, -0.16], [s * 0.38, 0.52, -0.2], 0.02, 0.018)])].map((g) => g.rotateY(a).translate(x, 0, z)))
export const awake = (): G[] => PIECES.flatMap((p) => p.lit?.() ?? [])

/** lawn, roads, the paved line down the middle, the field at an angle */
export const plan = () => painted(1792, 1204, (x) => {
  const K = 32
  const at = (a: number, b: number): [number, number] => [(a + HX) * K, (b + HZ) * K]
  x.fillStyle = '#7f9f62'; x.fillRect(0, 0, 1792, 1204)
  for (let i = 0; i < 900; i++) { x.fillStyle = ['#88a86a', '#76965a', '#8fae70'][i % 3]; x.beginPath(); x.ellipse(rnd(i) * 1792, rnd(i + 999) * 1204, 26, 12, i, 0, 7); x.fill() }
  x.lineCap = x.lineJoin = 'round'
  const way = (extra: number, c: string) => { x.strokeStyle = c; for (const r of ROADS) { x.lineWidth = (r.w + extra) * K; x.beginPath(); r.at.forEach((p, i) => (i ? x.lineTo(...at(...p)) : x.moveTo(...at(...p)))); x.stroke() } }
  way(0.28, '#cfc8b6'); way(0, '#9b9a94')
  // everywhere somebody parks, waits or plays
  const pad = (a: number, b: number, w: number, d: number, c: string) => { x.fillStyle = c; const [p, q] = at(a - w / 2, b - d / 2); x.fillRect(p, q, w * K, d * K) }
  pad(16.6, -6, 5.4, 3.2, '#c8bea9'); pad(20.5, -9.5, 2.6, 5, '#c8bea9'); pad(-4, -8.7, 4, 1.4, '#b4694c')
  // the axis
  pad(AXIS, 11.2, 3.6, 15.8, '#c9a184'); x.strokeStyle = 'rgba(255,240,220,.4)'; x.lineWidth = 2; for (let z = 3.4; z < 19; z += 0.5) { x.beginPath(); x.moveTo(...at(AXIS - 1.8, z)); x.lineTo(...at(AXIS + 1.8, z)); x.stroke() } pad(AXIS, 11.2, 0.5, 15.8, '#b4694c')
  // courts, blue
  for (const [a, b, w, d] of [[HOOPS.x, HOOPS.z, HOOPS.w, HOOPS.d], [16.6, -4, 4.4, 2.6]]) { pad(a, b, w + 0.5, d + 0.5, '#5a8a72'); pad(a, b, w, d, '#3a6ac0'); x.strokeStyle = '#f4f6fa'; x.lineWidth = 4; const [p, q] = at(a - w / 2 + 0.15, b - d / 2 + 0.15); x.strokeRect(p, q, (w - 0.3) * K, (d - 0.3) * K); x.beginPath(); x.moveTo(...at(a, b - d / 2 + 0.15)); x.lineTo(...at(a, b + d / 2 - 0.15)); x.stroke(); x.beginPath(); x.arc(...at(a, b), 0.55 * K, 0, 7); x.stroke() }
  // the round terrace
  x.fillStyle = '#b4694c'; x.beginPath(); x.arc(...at(-4.4, -9), 1.7 * K, 0, 7); x.fill(); x.fillStyle = '#e4dccb'; x.beginPath(); x.arc(...at(-4.4, -9), 1.15 * K, 0, 7); x.fill()
  // the track
  x.save(); x.translate(...at(TRACK.x, TRACK.z)); x.rotate(-TRACK.turn)
  const oval = (w: number, l: number, c: string) => { x.fillStyle = c; x.beginPath(); x.roundRect((-w / 2) * K, (-l / 2) * K, w * K, l * K, (w / 2) * K); x.fill() }
  oval(TRACK.w, TRACK.long, '#c4643f'); x.strokeStyle = 'rgba(255,245,235,.75)'; x.lineWidth = 2; for (const i of [0.35, 0.7, 1.05]) { x.beginPath(); x.roundRect((-TRACK.w / 2 + i) * K, (-TRACK.long / 2 + i) * K, (TRACK.w - i * 2) * K, (TRACK.long - i * 2) * K, (TRACK.w / 2 - i) * K); x.stroke() }
  for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#5fa04e' : '#549446'; x.fillRect(-2.2 * K, (-4.1 + i * 0.911) * K, 4.4 * K, 0.92 * K) } x.strokeStyle = '#f4f8f0'; x.lineWidth = 3; x.strokeRect(-2.1 * K, -4 * K, 4.2 * K, 8 * K); x.beginPath(); x.moveTo(-2.1 * K, 0); x.lineTo(2.1 * K, 0); x.stroke(); x.beginPath(); x.arc(0, 0, 0.8 * K, 0, 7); x.stroke()
  x.restore()
})
