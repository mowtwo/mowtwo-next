import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLocale } from '../../i18n/context'
import { rock } from '../shape'
import { along, stepAt, type Track, type TrackId } from '../tracks'
import { b, block, bone, pair, person, prism, put } from './person'
import { box, flat, type G, Lit, painted, Solid, type V3 } from './shared'

/** One course and nothing else: the road, what keeps you on it, and the country round it. */
const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 24634.63; return v - Math.floor(v) }
type Look = { sky: [string, string, string]; fog: string; far: [number, number]; ground: string; bank: string; tar: string; rail: [string, string]; sun: { color: string; power: number; at: V3 }; air: { up: string; down: string; power: number } }
const LOOK: Record<TrackId, Look> = {
  // the end of an autumn afternoon
  pass: { sky: ['#34508c', '#e89a6a', '#ffd9a0'], fog: '#dca888', far: [60, 210], ground: '#7a7440', bank: '#6a5a3c', tar: '#4c4d58', rail: ['#eef0f2', '#c8ccd2'], sun: { color: '#ffb878', power: 3, at: [-16, 13, 9] }, air: { up: '#ffdcc8', down: '#6a5a50', power: 1.35 } },
  // noon by the sea
  port: { sky: ['#1f74d0', '#7cc0f0', '#eaf6f6'], fog: '#cfe6ee', far: [80, 240], ground: '#d4c6a6', bank: '#c4b08a', tar: '#5c606c', rail: ['#e8edf2', '#d8323a'], sun: { color: '#fff3dc', power: 3.1, at: [10, 22, -6] }, air: { up: '#eaf6ff', down: '#b8a888', power: 1.75 } },
  // race day, thin cloud
  eight: { sky: ['#6e9cc8', '#b4cfe0', '#eef2ee'], fog: '#d4e0e4', far: [80, 240], ground: '#79ad58', bank: '#6a9a4e', tar: '#50545e', rail: ['#e4e8ec', '#b8bec6'], sun: { color: '#fffaf0', power: 2.4, at: [8, 20, 12] }, air: { up: '#f0f6ff', down: '#88a070', power: 1.9 } },
}
/* ---------------- how high the ground is ---------------- */
const sea = (x: number, z: number) => Math.max(z - 56 - Math.max(0, -10 - x) * 9, x - 108)
function lay(t: Track) {
  const near = t.at.map((p, i) => ({ x: p[0], z: p[1], y: t.y[i] })).filter((_, i) => i % 2 === 0)
  return (x: number, z: number): { y: number; d: number } => {
    let [d2, y0, sum, all] = [Infinity, 0, 0, 0]
    for (const p of near) { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d2) [d2, y0] = [q, p.y]; const w = 1 / (q + 4) ** 2; sum += w * p.y; all += w }
    const d = Math.sqrt(d2)
    if (t.id === 'eight') return { y: 0, d }
    if (d < t.wide + 2.6) return { y: y0, d }
    const k = Math.min(1, (d - t.wide - 2.6) / 5)
    let y = y0 + (sum / all - y0) * k
    // the mountain goes on up on one side
    if (t.id === 'pass') y += Math.max(0, d - 14) * 0.42 * (0.7 + 0.5 * Math.sin(x * 0.05) * Math.cos(z * 0.043))
    else { const s = sea(x, z); if (s > 0 && d > 8) y = Math.min(y, -Math.min(4, s * 0.7)); else if (z < -20 && d > 12) y += Math.min(46, (d - 12) * 0.8) }
    return { y, d }
  }
}
function land(t: Track, high: ReturnType<typeof lay>) {
  const [xs, zs] = [t.at.map((p) => p[0]), t.at.map((p) => p[1])]
  const pad = 62
  const [x0, x1, z0, z1] = [Math.min(...xs) - pad, Math.max(...xs) + pad, Math.min(...zs) - pad, Math.max(...zs) + pad]
  const step = t.id === 'eight' ? 40 : 2.6
  const [nx, nz] = [Math.ceil((x1 - x0) / step), Math.ceil((z1 - z0) / step)]
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2)
  const at = g.attributes.position
  const paint = new Float32Array(at.count * 3)
  const [a, c, r, q] = [new THREE.Color(LOOK[t.id].ground), new THREE.Color(LOOK[t.id].bank), new THREE.Color(t.id === 'pass' ? '#a8602c' : '#e8dcc0'), new THREE.Color()]
  for (let i = 0; i < at.count; i++) {
    const { y, d } = high(at.getX(i), at.getZ(i))
    at.setY(i, y - (d < t.wide + 4 ? 0.42 : 0.12))
    q.copy(a).lerp(d < 14 ? c : r, d < 14 ? 0.65 : rnd(i) * (t.id === 'eight' ? 0.05 : 0.45)).toArray(paint, i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(paint, 3))
  g.computeVertexNormals()
  return g
}
/* ---------------- the road ---------------- */
/** a ribbon from `a` to `z` off the middle, `up` over it at either edge */
function ribbon(t: Track, a: number, z: number, up: [number, number] = [0, 0], pick: (i: number) => boolean = () => true, tint?: (i: number) => string) {
  const [at, idx, col]: [number[], number[], number[]] = [[], [], []]
  const c = new THREE.Color()
  const n = t.at.length
  const side = (i: number, w: number, h: number): V3 => { const p = along(t, i); return [p.x + Math.cos(p.yaw) * w, p.y + h, p.z - Math.sin(p.yaw) * w] }
  for (let i = 0; i < (t.loop ? n : n - 1); i++) {
    if (!pick(i)) continue
    const k = at.length / 3
    at.push(...side(i, a, up[0]), ...side(i, z, up[1]), ...side(i + 1, a, up[0]), ...side(i + 1, z, up[1]))
    idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
    if (tint) { c.set(tint(i)); for (let q = 0; q < 4; q++) col.push(c.r, c.g, c.b) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  if (tint) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
const bendy = (t: Track, i: number) => t.turns.some((q) => i >= q.from - 3 && i <= q.to + 2)
const between = (r: [number, number] | undefined, i: number) => !!r && i >= r[0] && i < r[1]
const kerbs = (t: Track) => mergeGeometries([1, -1].map((s) => ribbon(t, s * (t.wide - 0.75), s * (t.wide - 0.05), [0.035, 0.06], (i) => bendy(t, i), (i) => (Math.floor(i / 2) % 2 ? '#f4f2ea' : '#d8302a'))))
/** a rail on posts, or a wall where there is town behind it */
const rails = (t: Track) => {
  const w = t.wide + 0.12
  const tint = (i: number) => (t.id === 'port' ? (Math.floor(i / 3) % 2 ? LOOK.port.rail[0] : LOOK.port.rail[1]) : LOOK[t.id].rail[0])
  return mergeGeometries([1, -1].flatMap((s) => (t.id === 'pass' ? [ribbon(t, s * w, s * (w + 0.05), [0.42, 0.78], undefined, tint), ribbon(t, s * (w + 0.05), s * (w + 0.2), [0.78, 0.74], undefined, tint)] : [ribbon(t, s * w, s * (w + 0.02), [-0.3, 0.8], undefined, tint), ribbon(t, s * (w + 0.02), s * (w + 0.26), [0.8, 0.8], undefined, tint), ribbon(t, s * (w + 0.26), s * (w + 0.28), [0.8, -0.4], undefined, tint)])))
}
/** down the side of it to the ground: a bank, except where it is a bridge */
const skirts = (t: Track) => mergeGeometries([1, -1].map((s) => ribbon(t, s * (t.wide + 0.1), s * (t.wide + (t.id === 'eight' ? 3.4 : 2)), [-0.02, t.id === 'eight' ? -6.6 : -0.7], (i) => !between(t.over, i))))
const spot = (t: Track, s: number, w: number, y = 0): { p: V3; yaw: number } => { const p = along(t, s); return { p: [p.x + Math.cos(p.yaw) * w, p.y + y, p.z - Math.sin(p.yaw) * w], yaw: p.yaw } }
const turned = (g: G[], at: V3, yaw: number) => g.map((q) => q.rotateY(yaw).translate(...at))

/** arrows on the outside of every bend, posts, the gantry, the flag */
const signs = (t: Track): G[] => {
  const out: G[] = []
  for (const q of t.turns) if (q.grade < 5) for (let i = q.from; i <= q.to; i += q.grade < 3 ? 4 : 6) {
    // the outside of a bend to the right is the left: + is the left hand, looking along
    const { p, yaw } = spot(t, i, q.way * (t.wide + 0.75), 0)
    if (between(t.over, stepAt(t, i))) continue
    out.push(...turned([put(block(1.3, 0.95, 0.08, 0.02), '#f4d23a', [0, 1.35, 0]), ...[-0.3, 0.12].flatMap((u) => [bone('#1c1e24', [u * q.way, 1.68, -0.06], [(u + 0.24) * q.way * -1 + u * q.way * 2, 1.35, -0.06], 0.07, 0.07), bone('#1c1e24', [u * q.way, 1.02, -0.06], [(u + 0.24) * q.way * -1 + u * q.way * 2, 1.35, -0.06], 0.07, 0.07)]), put(box, '#5a5e66', [0, 0.4, 0.02], [0.1, 1, 0.1])], p, yaw - q.way * 0.5))
  }
  if (t.id === 'pass') for (let i = 0; i < t.at.length; i += 3) for (const s of [1, -1]) { const { p, yaw } = spot(t, i, s * (t.wide + 0.24), 0.3); out.push(put(box, '#9aa0a8', p, [0.12, 0.95, 0.12], [0, yaw, 0])) }
  const arch = (s: number, c: string) => { const { p, yaw } = spot(t, s, 0); out.push(...turned([...pair((k) => [put(block(0.5, 6, 0.5, 0.06), '#e8ecf0', [k * (t.wide + 1), 3, 0])]), put(block(t.wide * 2 + 2.6, 1.2, 0.5, 0.06), c, [0, 5.7, 0]), ...Array.from({ length: 14 }, (_, k) => put(box, (k + Math.floor(k / 7)) % 2 ? '#ffffff' : '#16181e', [-t.wide + 0.7 + (k % 7) * 1.3, 5.45 + Math.floor(k / 7) * 0.5, -0.27], [1.3, 0.5, 0.04]))], p, yaw)) }
  arch(t.loop ? 4 : 5, '#d8302a')
  if (!t.loop) arch(t.total, '#1c2a5a')
  return out
}
/** the chequered line itself */
const line = (t: Track) => { const { p, yaw } = spot(t, t.loop ? 4 : t.total, 0, 0.05); return mergeGeometries(Array.from({ length: 24 }, (_, k) => put(box, (k + Math.floor(k / 12)) % 2 ? '#ffffff' : '#16181e', [((k % 12) - 5.5) * (t.wide / 6), 0, (Math.floor(k / 12) - 0.5) * 0.7], [t.wide / 6, 0.02, 0.7])).map((g) => g.rotateY(yaw).translate(...p))) }

/* ---------------- the country ---------------- */
type High = ReturnType<typeof lay>
const scatter = (n: number, box4: [number, number, number, number], high: High, least: number, seed = 0) => { const out: { x: number; z: number; y: number; d: number; i: number }[] = []; for (let i = 0; i < n; i++) { const [x, z] = [box4[0] + rnd(i + seed) * (box4[1] - box4[0]), box4[2] + rnd(i + seed + 0.41) * (box4[3] - box4[2])]; const { y, d } = high(x, z); if (d > least) out.push({ x, z, y, d, i }) } return out }
const mountain = (t: Track, high: High): G[] => [
  // cedars, and maples that have turned
  ...scatter(620, [-125, 150, -205, 200], high, t.wide + 2.4).filter((q) => q.d < 48).flatMap(({ x, z, y, i }): G[] => {
    const s = 0.9 + rnd(i * 1.7) * 0.7
    if (rnd(i * 2.3) > 0.45) return [bone('#5a4030', [x, y - 0.4, z], [x, y + 1.4 * s, z], 0.2, 0.18), ...[0, 1, 2].map((k) => put(prism(0.06, (1.6 - k * 0.38) * s, 2 * s, 6), ['#2f5a3c', '#38684a', '#437a52'][k], [x, y + (1.9 + k * 1.3) * s, z]))]
    const c = [['#d8622c', '#e8883a'], ['#c8402c', '#e06a34'], ['#e8b03a', '#f0c85a']][i % 3]
    return [bone('#5a4030', [x, y - 0.4, z], [x, y + 2 * s, z], 0.2 * s, 0.14 * s), put(rock, c[0], [x, y + 2.9 * s, z], [1.4 * s, 1.1 * s, 1.4 * s]), put(rock, c[1], [x + 0.7 * s, y + 2.5 * s, z + 0.4 * s], [0.9 * s, 0.7 * s, 0.9 * s])]
  }),
  // the tofu car's fans, on the bank between the hairpins
  ...[[42, -2.5], [44, 13], [40, 29.5], [44, 46], [42, 62]].flatMap(([x, z], k) => [0, 1, 2, 3].flatMap((i) => { const [u, v] = [x + i * 1.5, z + (i % 2) * 0.4]; return person({ top: ['#d8463c', '#3a6ab0', '#e8c04a', '#4a9a6a'][(i + k) % 4], legs: '#2c3040', arms: i % 2 ? ['up', 'up'] : ['down', 'up'], mouth: 'open', brow: '#1c1a1c', extra: [b('#241a16', [0, 1.78, -0.04], [0.23, 0.17, 0.22])] }).map((g) => g.scale(0.85, 0.85, 0.85).rotateY(k % 2 ? 0 : PI).translate(u, high(u, v).y - 0.1, v)) })),
  // the rink at the top, shut for the season
  ...turned([put(block(15, 4, 9, 0.1), '#c8d4dc', [0, 1.6, 0]), put(block(16, 0.5, 10, 0.1), '#4a6a8a', [0, 3.8, 0]), put(block(6, 1, 0.2, 0.04), '#e8f4fa', [0, 2.9, -4.6])], [44, high(44, -140).y, -140], 0.5),
]
const VILLA = ['#f2d8b0', '#f0b890', '#e8c8a0', '#f6e8cc', '#e8a888', '#f4dcc4']
const harbour = (t: Track, high: High): G[] => [
  ...scatter(520, [-120, 150, -110, 52], high, t.wide + 6.4, 3).reduce<ReturnType<typeof scatter>>((a, q) => (a.length < 120 && a.every((o) => Math.hypot(o.x - q.x, o.z - q.z) > 10.5) && sea(q.x, q.z) < -4 ? [...a, q] : a), []).flatMap(({ x, z, y, i }): G[] => {
    const [w, d, h] = [6 + rnd(i) * 2.4, 6 + rnd(i + 0.2) * 2, 5 + rnd(i + 0.5) * 9]
    const c = VILLA[i % VILLA.length]
    return [put(block(w, h + 3, d, 0.05), c, [x, y + h / 2 - 1.5, z]), put(new THREE.ConeGeometry(Math.max(w, d) * 0.76, 1.8, 4), '#c8623c', [x, y + h + 0.85, z], [1, 1, 1], [0, PI / 4, 0]), ...[1, -1].flatMap((s) => { const out: G[] = []; for (let v = 1.4; v < h - 0.8; v += 2.2) for (let u = -w / 2 + 1.3; u < w / 2 - 0.6; u += 1.9) out.push(put(box, '#4a7a92', [x + u, y + v, z + s * (d / 2 + 0.01)], [0.8, 1.2, 0.05]), put(box, i % 2 ? '#3f8a72' : '#4a78a8', [x + u + 0.58, y + v, z + s * (d / 2 + 0.03)], [0.3, 1.24, 0.06])); return out })]
  }),
  // the casino, looking down on the bend it gave its name to
  ...turned([put(block(16, 7, 9, 0.1), '#f4e2b8', [0, 3, 0]), ...pair((s) => [put(prism(1.6, 1.8, 10, 10), '#f4e2b8', [s * 6.6, 5, 4]), put(b('#5a9a8a', [0, 0, 0], [1.9, 1.5, 1.9]), '#5a9a8a', [s * 6.6, 10.4, 4])]), put(b('#5a9a8a', [0, 0, 0], [3.6, 2.4, 3.6]), '#5a9a8a', [0, 6.8, 0]), ...[-3, -1, 1, 3].map((x) => put(prism(0.3, 0.34, 4.6, 8), '#fffaf0', [x, 2.4, 4.9]))], [62, high(62, -76).y, -76], 0),
  // yachts, all of them bigger than they need to be
  ...Array.from({ length: 22 }, (_, i) => { const [x, z, s] = [4 + (i % 8) * 12 + rnd(i) * 3, 66 + Math.floor(i / 8) * 17 + rnd(i + 0.4) * 4, 0.8 + rnd(i + 0.8) * 0.6]; return turned([put(block(3, 1.4, 9.4, 0.4), '#ffffff', [0, 0.1, 0]), put(block(2.3, 1, 5, 0.25), '#f4f8fa', [0, 1.2, -0.8]), put(block(2.35, 0.4, 4.6, 0.06), '#2a4258', [0, 1.3, -0.7]), put(block(1.7, 0.8, 2.6, 0.2), '#ffffff', [0, 2, -1.2]), bone('#c8ccd2', [0, 2.2, -1.6], [0, 4.4, -2.1], 0.06, 0.04)], [x, -1.4, z], PI + (rnd(i + 0.1) - 0.5) * 0.24).map((g) => (s > 5 ? g.scale(s, s, s) : g)) }).flat(),
  // the pool that the bends go round
  ...turned([put(block(15, 0.3, 7, 0.06), '#f2ece0', [0, 0, 0]), put(box, '#3ab8dc', [0, 0.17, 0], [13, 0.06, 5])], [-38, high(-38, 60).y + 0.1, 61], 0.15),
]
const circuit = (t: Track): G[] => {
  const stand = (s: number, w: number, long: number): G[] => { const { p, yaw } = spot(t, s, w); return turned([0, 1, 2, 3, 4, 5].flatMap((k) => [put(box, k % 2 ? '#c8ccd2' : '#b4b9c0', [Math.sign(w) * k * 1.3, 0.5 + k * 0.42, 0], [1.3, 1 + k * 0.84, long]), ...Array.from({ length: Math.floor(long / 1.05) }, (_, i) => (rnd(i * 3.1 + k * 7 + s) > 0.25 ? [b(['#e8463c', '#3a6ab8', '#f0c84a', '#f4f0e8', '#4aa06a'][Math.floor(rnd(i + k * 5.5 + s) * 5)], [Math.sign(w) * k * 1.3, 1.45 + k * 0.84, -long / 2 + 0.7 + i * 1.05], [0.26, 0.34, 0.26]), b('#e8b890', [Math.sign(w) * k * 1.3, 1.95 + k * 0.84, -long / 2 + 0.7 + i * 1.05], 0.19)] : [])).flat()]).concat([put(block(9.4, 0.2, long + 1, 0.05), '#d8302a', [Math.sign(w) * 3.4, 8.4, 0], 1, [0, 0, Math.sign(w) * 0.12]), ...[-1, 0, 1].map((k) => bone('#e8ecf0', [Math.sign(w) * 7.4, 0, k * long * 0.42], [Math.sign(w) * 7.4, 8.6, k * long * 0.42], 0.16, 0.14))]), p, yaw) }
  const over = t.over!
  return [
    ...stand(16, 10, 44), ...stand(228, 11, 20), ...stand(290, 11, 26),
    // tyres on the outside of the slow ones
    ...t.turns.filter((q) => q.grade < 3).flatMap((q) => { const out: G[] = []; for (let i = q.from; i < q.to; i += 1) { const { p } = spot(t, i, q.way * (t.wide + 1.7)); if (p[1] < 0.5) out.push(...[0, 1].map((k) => put(prism(0.5, 0.5, 0.42, 10), (i + k) % 4 ? '#22242c' : '#e8ecf0', [p[0], 0.24 + k * 0.44, p[2]]))) } return out }),
    // what the bridge stands on, either side of the road below
    ...[over[0] - 0.5, over[1] + 0.5].map((s) => { const { p, yaw } = spot(t, s, 0); return put(box, '#b8b4aa', [p[0], p[1] / 2 - 0.3, p[2]], [t.wide * 2 + 0.6, p[1] + 0.2, 0.9], [0, yaw, 0]) }),
    // the big wheel behind the last straight, the one everybody photographs
    ...Array.from({ length: 16 }, (_, k) => [bone('#e8ecf0', [20, 19, -92], [20 + Math.cos((k * PI) / 8) * 16, 19 + Math.sin((k * PI) / 8) * 16, -92], 0.12, 0.1), bone('#e86a7a', [20 + Math.cos((k * PI) / 8) * 16, 19 + Math.sin((k * PI) / 8) * 16, -92], [20 + Math.cos(((k + 1) * PI) / 8) * 16, 19 + Math.sin(((k + 1) * PI) / 8) * 16, -92], 0.2, 0.2), b(['#ff6a7a', '#ffc94a', '#5ac8a8', '#6aa8f0'][k % 4], [20 + Math.cos((k * PI) / 8) * 16, 17.8 + Math.sin((k * PI) / 8) * 16, -92], 1.1)]).flat(), ...pair((s) => [bone('#c8ccd2', [20 + s * 8, 0, -92], [20, 19, -92], 0.5, 0.4)]),
    ...scatter(260, [-165, 145, -125, 180], lay(t), 15, 9).filter((q) => !(q.z < -84 && Math.abs(q.x - 20) < 19)).slice(0, 130).flatMap(({ x, z, i }) => { const s = 0.9 + rnd(i) * 0.7; return [bone('#6d5138', [x, 0, z], [x, 2.2 * s, z], 0.24 * s, 0.16 * s), put(rock, i % 2 ? '#4f8a44' : '#639c4e', [x, 3.2 * s, z], [1.8 * s, 1.5 * s, 1.8 * s])] }),
  ]
}
const heavens = ([a, c, e]: Look['sky']) => painted(8, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, a); g.addColorStop(0.36, c); g.addColorStop(0.5, e); g.addColorStop(1, e); x.fillStyle = g; x.fillRect(0, 0, 8, 512) })

export function Course({ t }: { t: Track }) {
  const { t: say } = useLocale()
  const look = LOOK[t.id]
  const scene = useThree((s) => s.scene)
  const dome = useRef<THREE.Mesh>(null)
  const m = useMemo(() => {
    const high = lay(t)
    const roof = t.roof
    const w = t.wide
    return {
      high, land: land(t, high), sky: heavens(look.sky), tar: ribbon(t, -w, w, [0.02, 0.02]), verge: skirts(t), kerbs: kerbs(t), rails: rails(t), line: line(t),
      edge: mergeGeometries([1, -1].map((s) => ribbon(t, s * (w - 0.95), s * (w - 0.8), [0.03, 0.03]))), dash: ribbon(t, -0.08, 0.08, [0.03, 0.03], (i) => i % 6 < 3),
      // overhead as well as either side
      tunnel: roof && mergeGeometries([ribbon(t, w + 0.3, w + 0.5, [0, 6.2], (i) => between(roof, i)), ribbon(t, -w - 0.3, -w - 0.5, [0, 6.2], (i) => between(roof, i)), ribbon(t, w + 0.5, -w - 0.5, [6.2, 6.2], (i) => between(roof, i))]),
      lamps: roof && mergeGeometries([w - 0.6, 0.8 - w].map((s) => ribbon(t, s, s - 0.2, [6.05, 6.05], (i) => between(roof, i) && i % 3 === 0))),
      deck: t.over && mergeGeometries([ribbon(t, w + 0.4, -w - 0.4, [-0.6, -0.6], (i) => between(t.over, i)), ...[1, -1].map((s) => ribbon(t, s * (w + 0.4), s * (w + 0.42), [-0.6, 0.9], (i) => between(t.over, i)))]),
    }
  }, [t, look])
  useEffect(() => () => { for (const g of Object.values(m)) if (g instanceof THREE.BufferGeometry || g instanceof THREE.Texture) g.dispose() }, [m])
  // the same lamps as in town, turned to another hour, and back again afterwards
  useEffect(() => {
    const was: (() => void)[] = []
    scene.traverse((o) => {
      if (o instanceof THREE.HemisphereLight) { const k = [o.color.clone(), o.groundColor.clone(), o.intensity] as const; was.push(() => { o.color.copy(k[0]); o.groundColor.copy(k[1]); o.intensity = k[2] }); o.color.set(look.air.up); o.groundColor.set(look.air.down); o.intensity = look.air.power }
      if (o instanceof THREE.DirectionalLight && o.castShadow) { const k = [o.color.clone(), o.intensity] as const; was.push(() => { o.color.copy(k[0]); o.intensity = k[1] }); o.color.set(look.sun.color); o.intensity = look.sun.power }
    })
    return () => was.forEach((f) => f())
  }, [scene, look])
  useFrame(({ camera }) => void dome.current?.position.set(camera.position.x, camera.position.y * 0.6, camera.position.z))
  const name = say(t.name)
  const banner = useMemo(() => painted(1024, 128, (x) => { x.fillStyle = '#1c2a5a'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#fff'; x.font = '500 78px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, 512, 68, 980) }), [name])
  const gate = spot(t, t.loop ? 4 : 5, 0, 7)
  return (
    <>
      <color attach="background" args={[look.fog]} />
      <fog attach="fog" args={[look.fog, ...look.far]} />
      <mesh ref={dome} renderOrder={-9}><sphereGeometry args={[250, 24, 14]} /><meshBasicMaterial map={m.sky} side={THREE.BackSide} depthWrite={false} toneMapped={false} fog={false} /></mesh>
      <mesh geometry={m.land} receiveShadow><meshStandardMaterial vertexColors roughness={1} flatShading={t.id === 'pass'} /></mesh>
      <mesh geometry={m.verge} receiveShadow><meshStandardMaterial color={look.bank} roughness={1} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={m.tar} receiveShadow><meshStandardMaterial color={look.tar} roughness={0.88} side={THREE.DoubleSide} /></mesh>
      {[m.edge, m.dash].map((g, i) => <mesh key={i} geometry={g} receiveShadow><meshStandardMaterial color="#f2f0e6" roughness={0.8} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-8} /></mesh>)}
      <mesh geometry={m.kerbs} receiveShadow><meshStandardMaterial vertexColors roughness={0.7} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={m.rails} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.45} metalness={0.25} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={m.line}><meshStandardMaterial vertexColors roughness={0.8} /></mesh>
      {m.tunnel && <mesh geometry={m.tunnel} castShadow receiveShadow><meshStandardMaterial color="#c8bca4" roughness={0.9} side={THREE.DoubleSide} /></mesh>}
      {m.lamps && <mesh geometry={m.lamps}><meshBasicMaterial color={[2.6, 2, 1.1]} toneMapped={false} side={THREE.DoubleSide} /></mesh>}
      {m.deck && <mesh geometry={m.deck} castShadow><meshStandardMaterial color="#d8d4ca" roughness={0.8} side={THREE.DoubleSide} /></mesh>}
      <Solid rough={0.6} build={() => signs(t)} />
      <Solid rough={0.9} build={() => (t.id === 'pass' ? mountain(t, m.high) : t.id === 'port' ? harbour(t, m.high) : circuit(t))} />
      <mesh position={gate.p} rotation={[0, gate.yaw + PI, 0]}><planeGeometry args={[t.wide * 2, 1.15]} /><meshBasicMaterial map={banner} side={THREE.DoubleSide} toneMapped={false} /></mesh>
      {t.id === 'port' && <mesh position={[60, -1.1, 120]} rotation={flat}><planeGeometry args={[520, 420]} /><meshStandardMaterial color="#2f94bc" roughness={0.16} metalness={0.2} /></mesh>}
      <Lit color={[2.4, 0.5, 0.3]} build={() => { const { p, yaw } = spot(t, t.loop ? 4 : 5, 0, 5); return turned([-1, 0, 1].map((k) => b('#fff', [k * 0.9, 0, -0.35], 0.24)), p, yaw) }} />
    </>
  )
}
