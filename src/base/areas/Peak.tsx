import { useMemo } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import type { Game } from '../game'
import { CAMPUS, PEAK } from '../peak'
import { block, bone, hull, pair, prism, rock, solid } from '../shape'
import { Chatter, hop, type Move, One, shake } from './cast'
import { ace, cat, guard, ladle, late, scoop, tail } from './pupils'
import { box, flat, type G, Gate, painted, put, Solid, Spin, type V3 } from './shared'
import { Falling, Lamp, Open, Sky } from './sky'

/** On top of the mountain: a square, a school, a great many stairs, and the clouds lower than you are. */
const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 63.7 + 5.9) * 43758.5453; return v - Math.floor(v) }
const [HX, HZ] = PEAK
const [WALL, TRIM, BRICK, ROOF, GLASS] = ['#ece4d4', '#c9bda4', '#b8603f', '#8f4a36', '#5f8ea8']
const windows = (x0: number, x1: number, n: number, y: number, z: number): G[] => Array.from({ length: n }, (_, i) => { const x = x0 + ((x1 - x0) * (i + 0.5)) / n; return [put(box, GLASS, [x, y, z], [((x1 - x0) / n) * 0.6, 0.95, 0.06]), put(box, TRIM, [x, y - 0.55, z + 0.05], [((x1 - x0) / n) * 0.72, 0.09, 0.2])] }).flat()
const hall = (): G[] => [
  put(block(19, 6.6, 3.6, 0.1), WALL, [0, 3.3, -9.9]), put(block(19.4, 0.9, 3.9, 0.08), BRICK, [0, 0.45, -9.9]), put(block(19.6, 0.35, 4.1, 0.08), ROOF, [0, 6.7, -9.9]),
  ...[1.9, 3.6, 5.3].flatMap((y) => [...windows(-9.2, -3, 5, y, -8.08), ...windows(3, 9.2, 5, y, -8.08)]),
  // porch, columns, steps
  put(block(5.6, 0.5, 2, 0.06), BRICK, [0, 4.15, -7.6]), put(solid([[-3, 4.4, -6.6], [3, 4.4, -6.6], [-3, 4.4, -8.4], [3, 4.4, -8.4], [0, 5.7, -6.7], [0, 5.7, -8.4]]), ROOF), ...[-2.3, -0.85, 0.85, 2.3].map((x) => put(prism(0.2, 0.25, 3.9, 8), WALL, [x, 1.95, -6.9])), put(block(1.7, 2.7, 0.14), '#4a3428', [0, 1.35, -8.04]), put(block(0.05, 2.5, 0.2), TRIM, [0, 1.35, -8.02]),
  // the clock tower, finished at last
  put(block(3, 4, 3, 0.08), WALL, [0, 8.7, -9.9]), put(block(3.3, 0.3, 3.3, 0.06), BRICK, [0, 10.8, -9.9]), put(new THREE.ConeGeometry(2.25, 1.8, 4), ROOF, [0, 11.85, -9.9], 1, [0, PI / 4, 0]), bone('#e8c25a', [0, 12.7, -9.9], [0, 13.6, -9.9], 0.05, 0.02), put(prism(0.92, 0.92, 0.12, 20), '#fbf7ec', [0, 9.2, -8.38], 1, [PI / 2, 0, 0]), ...Array.from({ length: 12 }, (_, i) => put(box, '#3a3430', [Math.sin(i * PI / 6) * 0.74, 9.2 + Math.cos(i * PI / 6) * 0.74, -8.3], [0.05, i % 3 ? 0.1 : 0.18, 0.04], [0, 0, -i * PI / 6])),
  bone('#2a2624', [0, 9.2, -8.26], [-0.4, 8.98, -8.26], 0.045, 0.03), bone('#2a2624', [0, 9.2, -8.24], [-0.06, 9.84, -8.24], 0.034, 0.02),
]
/** which way the library door looks */
const DOOR = 0.58
/** a round library, and the canteen: two floors, one queue */
const wings = (): G[] => [
  put(prism(3.1, 3.2, 4, 14), WALL, [-12.6, 2, -7.4]), put(prism(3.35, 3.35, 0.4, 14), BRICK, [-12.6, 4.1, -7.4]), put(new THREE.SphereGeometry(3, 14, 6, 0, PI * 2, 0, PI / 2), '#6f9a94', [-12.6, 4.3, -7.4], [1, 0.8, 1]), put(prism(0.3, 0.4, 0.9, 8), WALL, [-12.6, 7, -7.4]), ...Array.from({ length: 9 }, (_, i) => { const a = -0.5 + i * 0.36; return i === 3 ? [] : [put(box, GLASS, [-12.6 + Math.sin(a) * 3.12, 2.2, -7.4 + Math.cos(a) * 3.12], [0.62, 2.2, 0.1], [0, a, 0])] }).flat(),
  // the way in: oak, two pillars, a step
  ...[put(block(1.5, 2.3, 0.16), '#6a4326', [0, 1.2, 3.14]), put(box, '#c89a4a', [0, 1.2, 3.23], [0.04, 2.1, 0.02]), ...pair((s) => [put(prism(0.12, 0.14, 2.5, 8), WALL, [s * 0.92, 1.25, 3.45]), put(prism(0.05, 0.05, 0.05, 8), '#e8c25a', [s * 0.14, 1.15, 3.25], 1, [PI / 2, 0, 0])]), put(block(2.3, 0.62, 0.7, 0.05), BRICK, [0, 2.78, 3.4]), put(block(2.3, 0.12, 0.9, 0.03), TRIM, [0, 0.06, 3.5])].map((g) => g.rotateY(DOOR).translate(-12.6, 0, -7.4)),
  put(block(5.6, 5.4, 7.2, 0.08), WALL, [13, 2.7, -7.2]), put(block(5.8, 0.6, 7.4, 0.06), BRICK, [13, 0.3, -7.2]), put(block(6, 0.32, 7.6, 0.06), ROOF, [13, 5.5, -7.2]), ...windows(10.4, 15.6, 3, 4.1, -3.58), put(box, GLASS, [14.2, 1.65, -3.58], [2, 1.5, 0.06]), put(box, '#4a3428', [11.7, 1.2, -3.57], [1.5, 2.3, 0.08]), put(box, '#ffe0a0', [11.7, 1.5, -3.52], [1.2, 1.2, 0.02]),
  ...Array.from({ length: 10 }, (_, i) => put(box, i % 2 ? '#f4f0e6' : '#e8622a', [10.55 + i * 0.54, 2.72, -3.1], [0.54, 0.06, 1.1], [0.3, 0, 0])), ...[-9.4, -7.2, -5].flatMap((z) => [1.9, 4.1].map((y) => put(box, GLASS, [10.18, y, z], [0.06, 1, 1.3]))),
  // the chimney, and four trays put out to dry
  put(prism(0.3, 0.36, 1.7, 8), '#a8a298', [14.4, 6.4, -8.6]), put(prism(0.42, 0.42, 0.12, 8), '#8a8478', [14.4, 7.3, -8.6]),
]
/** the east dormitory: six floors, of which you may have one */
const dorm = (): G[] => [
  put(block(4.2, 10.2, 7, 0.08), '#e6dcc4', [13.5, 5.1, 1.4]), put(block(4.4, 0.3, 7.2, 0.06), ROOF, [13.5, 10.3, 1.4]), put(block(4.3, 0.6, 7.1, 0.05), '#6fa38a', [13.5, 0.3, 1.4]),
  ...[1, 2, 3, 4, 5].flatMap((f) => [put(box, '#cfc4a8', [11.2, 0.6 + f * 1.62, 1.4], [0.5, 0.1, 6.6]), bone('#8f9aa8', [11, 1.15 + f * 1.62, -1.8], [11, 1.15 + f * 1.62, 4.6], 0.03, 0.03), ...[-1.2, 0.5, 2.2, 3.9].flatMap((z, i) => [put(box, f === 5 ? '#2a2638' : GLASS, [11.38, 1.35 + f * 1.62, z], [0.06, 1, 0.9]), ...(f < 5 && (f + i) % 3 ? [put(box, ['#d8584a', '#4a7ac0', '#f0c84a', '#f4f0e6'][(f * 2 + i) % 4], [10.98, 0.95 + f * 1.62, z + 0.3], [0.03, 0.42, 0.34])] : [])])]),
  put(block(0.14, 1.3, 5.2, 0.03), '#8a2420', [10.95, 9.72, 1.4]), ...[-1, 3.8].map((z) => bone('#8f9aa8', [11, 9.7, z], [11.6, 9.7, z], 0.05, 0.05)),
  put(box, '#2a2420', [11.38, 1.05, 1.9], [0.08, 2.1, 1.3]), put(block(0.9, 0.14, 2, 0.03), ROOF, [11.05, 2.25, 1.9]),
]
/** a stall with posters on it, bicycles without saddles, benches, beds of flowers */
const yard = (): G[] => [
  put(block(2.5, 0.08, 0.85, 0.03), '#b8854e', [-6.6, 0.82, -4.6]), put(box, '#3a6ac8', [-6.6, 0.45, -4.2], [2.4, 0.7, 0.04]), ...pair((s) => pair((q) => [bone('#c8ccd4', [-6.6 + s * 1.3, 0, -4.6 + q * 0.5], [-6.6 + s * 1.3, 2.35, -4.6 + q * 0.5], 0.035, 0.035)])), ...Array.from({ length: 6 }, (_, i) => put(box, i % 2 ? '#f4f0e6' : '#3a8ae0', [-7.95 + i * 0.54, 2.5, -4.6], [0.54, 0.05, 1.5], [0, 0, (2.5 - i) * -0.05])), ...[0, 1, 2, 3].map((i) => put(box, ['#fffdf4', '#ffe06a', '#ff9ab0', '#a8e08a'][i], [-7.3 + i * 0.45, 0.88, -4.55], [0.26, 0.02, 0.34], [0, i * 0.4, 0])), put(prism(0.09, 0.07, 0.2, 10), '#d8483a', [-5.6, 0.96, -4.7]),
  // the shed
  ...[4.4, 8].map((x) => bone('#8f9aa8', [x, 0, -6.1], [x, 2, -6.1], 0.05, 0.05)), put(box, '#7ab0c8', [6.2, 2.05, -5.7], [4.2, 0.07, 1.7], [0.16, 0, 0]), ...Array.from({ length: 6 }, (_, i) => { const x = 4.6 + i * 0.64; const c = ['#3aa88a', '#d8483a', '#3a7ac0', '#e8b83a', '#8a5ac0', '#2a2d38'][i]; return [...pair((q) => [put(new THREE.TorusGeometry(0.31, 0.025, 5, 14), '#23262e', [x, 0.33, -5.55 + q * 0.47], 1, [0, PI / 2, 0])]), bone(c, [x, 0.33, -6.02], [x, 0.72, -5.7], 0.022, 0.022), bone(c, [x, 0.72, -5.7], [x, 0.76, -5.2], 0.026, 0.026), bone(c, [x, 0.3, -5.55], [x, 0.74, -5.2], 0.026, 0.026), bone(c, [x, 0.3, -5.55], [x, 0.86, -5.76], 0.022, 0.022), bone('#c8ccd4', [x, 0.33, -5.08], [x, 0.98, -5.24], 0.022, 0.02), bone('#23262e', [x - 0.2, 0.98, -5.24], [x + 0.2, 0.98, -5.24], 0.018, 0.018), ...(i === 3 ? [put(block(0.14, 0.06, 0.25, 0.03), '#23262e', [x, 0.89, -5.78])] : [])] }).flat(),
  ...[[-4.4, 4.4], [4.6, 6.6]].flatMap(([x, z]) => [...[-0.15, 0, 0.15].map((d) => put(box, '#a8794a', [x + d, 0.46, z], [0.12, 0.05, 1.8])), ...[-0.7, 0.7].map((d) => put(block(0.44, 0.44, 0.14, 0.03), '#a9a294', [x, 0.22, z + d]))]),
  ...[[-3.2, -5.4], [3.2, -5.4], [-8.4, 10.3], [8.4, 10.3]].flatMap(([x, z], k) => [put(block(1.9, 0.3, 0.7, 0.05), BRICK, [x, 0.15, z]), ...Array.from({ length: 9 }, (_, i) => put(rock, ['#ff8aa0', '#ffd75a', '#f4f0ff', '#5f9a52', '#4f8a4c'][(i * 2 + k) % 5], [x - 0.75 + i * 0.19, 0.38 + (i % 2) * 0.06, z + ((i % 3) - 1) * 0.17], 0.13))]),
]
/** rail round the edge, the posts at the top of the stairs, flagpole, a hoop, the notice */
const square = (): G[] => {
  const out: G[] = [put(block(HX * 2 + 1.6, 3.4, HZ * 2 + 2, 0.1), '#a9a294', [0, -1.72, -0.2])]
  const rail = (a: V3, b: V3) => { const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.1); for (let i = 0; i <= n; i++) out.push(put(prism(0.08, 0.11, 0.8, 6), WALL, [a[0] + ((b[0] - a[0]) * i) / n, 0.4, a[2] + ((b[2] - a[2]) * i) / n])); out.push(bone(TRIM, [a[0], 0.84, a[2]], [b[0], 0.84, b[2]], 0.09, 0.09)) }
  rail([-HX - 0.2, 0, -3.4], [-HX - 0.2, 0, 11.6]); rail([HX + 0.2, 0, -3], [HX + 0.2, 0, 11.6]); rail([-HX - 0.2, 0, 11.6], [-3.6, 0, 11.6]); rail([3.6, 0, 11.6], [HX + 0.2, 0, 11.6])
  for (const s of [-1, 1]) out.push(put(block(0.7, 3.4, 0.7, 0.05), BRICK, [s * 3.5, 1.7, 11]), put(block(0.95, 0.24, 0.95, 0.05), WALL, [s * 3.5, 3.5, 11]))
  out.push(put(prism(0.6, 0.75, 0.3, 8), WALL, [0, 0.15, -2.6]), put(prism(0.05, 0.08, 6, 8), '#d8dce4', [0, 3.2, -2.6]))
  // hoop on the left
  out.push(bone('#4a5a78', [-13, 0, -0.6], [-12.9, 3, -0.6], 0.09, 0.08), put(block(0.08, 1.1, 1.7, 0.02), '#f4f4f0', [-12.6, 3.3, -0.6]), put(new THREE.TorusGeometry(0.27, 0.025, 6, 16), '#ff5a2a', [-12.24, 3, -0.6], 1, flat))
  // the motto: four words, cut deep
  out.push(put(block(1.7, 0.95, 0.5, 0.16), '#8f8a7e', [0, 0.72, -2.45]))
  return out
}
/** 256 steps, going away down the hill. Every third of them is really there */
const STEP = 86
const stairs = (): G[] => [...Array.from({ length: STEP }, (_, i) => put(box, i % 2 ? '#b5ae9f' : '#c2bbab', [0, -0.55 - i * 0.24, 12.1 + i * 0.36], [6.6, 0.6, 0.4])), ...pair((s) => [bone('#8f8878', [s * 3.5, 0.2, 11.8], [s * 3.5, -0.25 - STEP * 0.24, 12 + STEP * 0.36], 0.2, 0.2)])]
/** the carp, all the way up, and the hat it is after */
const carp = () => painted(256, 1024, (x) => {
  const blob = (f: string, pts: [number, number][]) => { x.fillStyle = f; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.quadraticCurveTo((a + pts[i - 1][0]) / 2 + 12, (b + pts[i - 1][1]) / 2, a, b) : x.moveTo(a, b))); x.fill() }
  x.strokeStyle = 'rgba(70,150,190,.75)'; x.lineWidth = 7
  for (let i = 0; i < 26; i++) { x.beginPath(); const y = 260 + i * 30; for (let a = 0; a <= 256; a += 8) x.lineTo(a, y + Math.sin(a * 0.05 + i) * 9); x.stroke() }
  blob('#e8532a', [[128, 330], [196, 430], [186, 600], [150, 760], [128, 800], [106, 760], [66, 600], [60, 430], [128, 330]])
  blob('#ffd9a0', [[128, 380], [160, 470], [150, 640], [128, 740], [106, 640], [96, 470], [128, 380]])
  for (let r = 0; r < 8; r++) for (let k = -2; k <= 2; k++) { x.strokeStyle = '#a8301a'; x.lineWidth = 4; x.beginPath(); x.arc(128 + k * 24 + (r % 2) * 12, 470 + r * 34, 13, 0, PI); x.stroke() }
  for (const s of [-1, 1]) { blob('#f08a3a', [[128 + s * 54, 500], [128 + s * 118, 580], [128 + s * 104, 640], [128 + s * 50, 570]]); blob('#f08a3a', [[128, 770], [128 + s * 86, 930], [128 + s * 30, 900], [128, 850]]); x.fillStyle = '#fff'; x.beginPath(); x.arc(128 + s * 28, 410, 14, 0, 7); x.fill(); x.fillStyle = '#1b1a20'; x.beginPath(); x.arc(128 + s * 28, 405, 7, 0, 7); x.fill() }
  // the top scholar's hat: a black cap with a wing on either side
  x.fillStyle = '#1f1b28'; x.beginPath(); x.roundRect(80, 120, 96, 70, 26); x.fill(); x.beginPath(); x.roundRect(94, 74, 68, 66, 24); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 78, 164, 42, 13, s * -0.12, 0, 7); x.fill() }
  x.fillStyle = '#f0c030'; x.beginPath(); x.arc(128, 150, 13, 0, 7); x.fill(); x.fillRect(80, 180, 96, 10)
})
const tree = (x: number, y: number, z: number, s: number, i: number): G[] => [put(prism(0.1 * s, 0.17 * s, 1.1 * s, 5), '#6a4a34', [x, y + 0.5 * s, z]), put(rock, ['#4f8a4c', '#5f9a52', '#437a48'][i % 3], [x, y + 1.5 * s, z], [0.95 * s, 1.05 * s, 0.95 * s], [0, i, 0])]
/** the mountain itself, wider the further down you look, and woods all over it */
const mountain = (): G[] => {
  const out: G[] = [put(new THREE.CylinderGeometry(19, 36, 24, 18, 3), '#5c7f4c', [0, -14.9, -1], [1, 1, 0.86]), put(solid([[-4, -1.5, 12], [4, -1.5, 12], [-4, -22, 43], [4, -22, 43], [-12, -27, 10], [12, -27, 10], [-9, -27, 48], [9, -27, 48]]), '#567a48')]
  for (let i = 0; i < 150; i++) {
    const a = rnd(i) * PI * 2
    const u = 0.06 + rnd(i + 200) ** 0.8 * 0.8
    const r = 19 + 17 * u
    const [x, z] = [Math.sin(a) * r, Math.cos(a) * r * 0.86 - 1]
    if (Math.abs(x) < 5.2 && z > 0) continue
    out.push(...tree(x, -3 - 24 * u, z, 1.5 + rnd(i + 9) * 1.5, i))
  }
  for (let i = 0; i < 20; i++) out.push(put(rock, '#8a8676', [Math.sin(i * 1.7) * (18.4 + rnd(i) * 1.4), -3.2 - rnd(i + 3) * 2, Math.cos(i * 1.7) * (16 + rnd(i)) - 1], 0.7 + rnd(i + 5)))
  return out.filter((g) => { g.computeBoundingBox(); const b = g.boundingBox!; return !(b.max.y > 0 && b.min.x < HX && b.max.x > -HX && b.min.z < HZ && b.max.z > -HZ) })
}
/** ridges on the other side of the river, a bridge, and the stone tower that ships look for */
const far = (): G[] => {
  const out: G[] = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * PI * 2 + 0.2; const h = 11 + rnd(i) * 9; return put(rock, ['#6d8f7c', '#7a9a8a', '#5f8272'][i % 3], [Math.sin(a) * 63, -27, Math.cos(a) * 63], [17 + rnd(i + 2) * 7, h, 12 + rnd(i + 6) * 5], [0, a + (rnd(i + 8) - 0.5), 0]) })
  const [tx, tz] = [30, 46]
  out.push(put(new THREE.CylinderGeometry(4, 6, 3, 9), '#5f8a56', [tx, -24.6, tz]))
  for (let i = 0; i < 7; i++) out.push(put(prism(1.25 - i * 0.12, 1.36 - i * 0.12, 1.3, 8), '#cfc8b8', [tx, -22.5 + i * 1.5, tz]), put(prism(1.4 - i * 0.12, 1.85 - i * 0.14, 0.28, 8), '#9a9486', [tx, -21.75 + i * 1.5, tz]))
  out.push(put(new THREE.ConeGeometry(0.4, 1.6, 8), '#9a9486', [tx, -11.2, tz]))
  out.push(put(box, '#d8d4cc', [-34, -21.4, 40], [44, 0.6, 1.8], [0, 0.35, 0])); for (const s of [-10, 8]) { const [x, z] = [-34 + s * Math.cos(0.35), 40 - s * Math.sin(0.35)]; out.push(put(box, '#e8e4dc', [x, -19, z], [0.8, 14, 0.8]), ...[-9, -6, -3, 3, 6, 9].map((k) => bone('#e8e4dc', [x, -12.4, z], [x + k * Math.cos(0.35), -21.2, z - k * Math.sin(0.35)], 0.07, 0.07))) }
  return out
}
const banyan = (): G[] => [
  bone('#7a6248', [8.6, 0, 2.2], [8.5, 1.9, 2.2], 0.72, 0.5), ...([[7.2, 3.2, 1.7], [10, 3.3, 1.9], [8.6, 3.5, 3.5], [8.7, 3.6, 0.9]] as V3[]).map((p) => bone('#7a6248', [8.5, 1.7, 2.2], p, 0.3, 0.14)), ...[0, 1, 2, 3, 4, 5].map((i) => bone('#6a5440', [8.6 + Math.cos(i) * 0.4, 0.3, 2.2 + Math.sin(i) * 0.4], [8.6 + Math.cos(i) * 1.1, 0, 2.2 + Math.sin(i) * 1.1], 0.2, 0.05)),
  ...([[7, 3.9, 1.6, 1.5], [10.2, 4, 1.9, 1.55], [8.6, 4.1, 3.7, 1.4], [8.8, 4.3, 0.6, 1.4], [8.6, 4.9, 2.1, 1.7]] as [number, number, number, number][]).map(([x, y, z, r], i) => put(rock, i % 2 ? '#3f7a44' : '#4f8c4a', [x, y, z], [r, r * 0.72, r], [0, i, 0])),
]
const beards = (): G[] => Array.from({ length: 20 }, (_, i) => { const a = i * 2.4; const r = 1 + rnd(i) * 1.3; const [x, z] = [8.6 + Math.cos(a) * r, 2.2 + Math.sin(a) * r]; const y = 3.4; return put(solid([[-0.03, 0, 0], [0.03, 0, 0], [0, 0, 0.04], [0, -0.9 - rnd(i + 4) * 1.2, 0]]), '#8a7458', [x, y, z]) })
const ground = () => painted(1248, 896, (x) => {
  x.fillStyle = '#cdc4b0'; x.fillRect(0, 0, 1248, 896)
  for (let i = 0; i < 39; i++) for (let j = 0; j < 28; j++) { x.fillStyle = ['#d3cab7', '#c8bea9', '#d9d1c0'][(i * 7 + j * 5) % 3]; x.fillRect(i * 32 + 1, j * 32 + 1, 30, 30) }
  // a brick path from the stairs to the door, and a court
  x.fillStyle = '#b4694c'; x.fillRect(624 - 100, 160, 200, 736); x.strokeStyle = 'rgba(255,235,215,.35)'; x.lineWidth = 2; for (let y = 160; y < 896; y += 16) { x.beginPath(); x.moveTo(524, y); x.lineTo(724, y); x.stroke() }
  const at = (a: number, b: number): [number, number] => [624 + a * 40, 448 + b * 40]
  x.fillStyle = '#5a8a72'; x.fillRect(...at(-14.6, -4.2), 7.6 * 40, 7.4 * 40); x.strokeStyle = '#f4f0e4'; x.lineWidth = 5; const [cx, cy] = at(-12.6, -0.6); x.beginPath(); x.arc(cx, cy, 190, -1.2, 0.5); x.stroke(); x.strokeRect(cx, cy - 60, 150, 120); x.setLineDash([12, 14]); x.beginPath(); x.arc(cx, cy, 190, 0.5, 1.2); x.stroke()
})
const river = () => painted(512, 512, (x) => {
  x.fillStyle = '#7d9c74'; x.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 90; i++) { x.fillStyle = ['#8aa87c', '#6f9068', '#a8a884'][i % 3]; x.beginPath(); x.ellipse(rnd(i) * 512, rnd(i + 40) * 512, 24, 13, i, 0, 7); x.fill() }
  x.strokeStyle = '#7fb4cc'; x.lineWidth = 104; x.beginPath(); x.moveTo(-40, 350); x.bezierCurveTo(140, 520, 330, 330, 560, 470); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-40, 320 + i * 15); x.bezierCurveTo(140, 490 + i * 15, 330, 300 + i * 15, 560, 440 + i * 15); x.stroke() }
})
const sign = (t: string, w: number, h: number, bg: string, fg: string, px: number) => painted(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${px}px "Kaiti SC", STKaiti, system-ui, sans-serif`; x.fillText(t, w / 2, h / 2) })
const pace: Move = (g, t, p) => { const u = t * 1.1; g.position.set(Math.sin(u) * 0.35, Math.abs(Math.sin(t * 8)) * 0.07 + Math.abs(Math.sin(p * 8)) * 0.4 * shake(p), 0); g.rotation.z = Math.sin(t * 8) * 0.05; g.rotation.x = 0.14 }
const purr: Move = (g, t, p) => { g.scale.set(1 + Math.sin(t * 1.6) * 0.02, 1 - Math.sin(t * 1.6) * 0.02, 1); g.rotation.z = p < 2 ? Math.sin((p / 2) * PI) * 1.3 : 0 }
const nod: Move = (g, t, p) => { g.rotation.y = Math.sin(t * 0.5) * 0.25; g.position.y = Math.abs(Math.sin(p * 9)) * 0.12 * shake(p) }
const ACTS: [string, () => G[], Move][] = [['guard', guard, nod], ['late', late, pace], ['ace', ace, hop], ['ladle', ladle, nod], ['cat', cat, purr]]

export default function Peak({ game }: { game: Game }) {
  const { locale } = useLocale()
  const m = useMemo(() => ({ floor: ground(), river: river(), carp: carp(), motto: sign(locale === 'zh' ? '来都来了' : 'WELL, YOU ARE HERE', 512, 200, '#8f8a7e', '#c8322c', locale === 'zh' ? 104 : 44), food: sign(locale === 'zh' ? '第一食堂' : 'CANTEEN', 512, 128, '#e8622a', '#fff4e0', 84), books: sign(locale === 'zh' ? '图书馆' : 'LIBRARY', 384, 104, '#7a2430', '#f0d08a', locale === 'zh' ? 72 : 60), club: sign(locale === 'zh' ? '社团招新 · 来者不拒' : 'JOIN A CLUB, ANY CLUB', 640, 128, '#3a6ac8', '#fff4e0', locale === 'zh' ? 60 : 46), east: painted(512, 116, (x) => { x.fillStyle = '#b8322c'; x.fillRect(0, 0, 512, 116); x.fillStyle = '#ffe9b8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 66px system-ui, sans-serif'; x.fillText(locale === 'zh' ? '东区宿舍' : 'EAST DORM', 256, 60) }) }), [locale])
  const slope = Math.atan2(0.24, 0.36)
  return (
    <>
      <Sky r={92} />
      <Falling />
      <mesh rotation={flat} position={[0, 0.004, 0]} receiveShadow><planeGeometry args={[HX * 2, HZ * 2]} /><meshStandardMaterial map={m.floor} roughness={0.9} /></mesh>
      <Open build={square} /><Open build={hall} /><Open build={wings} /><Open build={dorm} />
      <mesh position={[10.86, 9.72, 1.4]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[5, 1.13]} /><meshStandardMaterial map={m.east} roughness={0.7} /></mesh>
     <Open rough={0.7} build={yard} /><Open rough={0.9} build={stairs} /><Open rough={0.95} build={mountain} /><Open rough={1} build={far} /><Open rough={0.9} build={banyan} />
      <Open rough={0.9} build={beards} sway={(_, y) => Math.max(0, 3.4 - y) * 0.05} />
      <mesh rotation={flat} position={[0, -25.6, 20]}><circleGeometry args={[74, 40]} /><meshStandardMaterial map={m.river} roughness={0.7} /></mesh>
      <mesh position={[0, -0.24 - STEP * 0.12 + 0.3, 12.1 + STEP * 0.18]} rotation={[-PI / 2 + slope, 0, 0]}><planeGeometry args={[6.2, STEP * 0.4327]} /><meshStandardMaterial map={m.carp} transparent roughness={0.9} polygonOffset polygonOffsetFactor={-2} /></mesh>
      <mesh position={[0, 0.76, -2.19]}><planeGeometry args={[1.4, 0.55]} /><meshStandardMaterial map={m.motto} roughness={0.9} /></mesh>
      <mesh position={[13, 3.28, -3.53]}><planeGeometry args={[2.6, 0.62]} /><meshStandardMaterial map={m.food} roughness={0.7} /></mesh>
      <mesh position={[-12.6 + Math.sin(DOOR) * 3.77, 2.78, -7.4 + Math.cos(DOOR) * 3.77]} rotation={[0, DOOR, 0]}><planeGeometry args={[1.9, 0.51]} /><meshStandardMaterial map={m.books} roughness={0.7} /></mesh>
      <mesh position={[-6.6, 0.45, -4.17]}><planeGeometry args={[2.3, 0.46]} /><meshStandardMaterial map={m.club} roughness={0.8} /></mesh>
      {ACTS.map(([id, build, move]) => <One key={id} who={CAMPUS.find((f) => f.id === id)!} game={game} move={move}><Solid rough={0.8} build={build} />
        {id === 'ladle' && <Spin f={(g, t) => { const u = t % 3.2; g.position.set(-0.3, 1.08 + (u > 1.2 && u < 2.4 ? Math.abs(Math.sin(u * 24)) * 0.06 : 0), 0.38) }}><Solid rough={0.4} build={scoop} /></Spin>}
        {id === 'cat' && <Spin f={(g, t) => { g.position.set(0.3, 0.12, -0.12); g.rotation.set(0, 0.4 + Math.sin(t * 1.4) * 0.4, Math.max(0, Math.sin(t * 1.4)) * 0.5) }}><Solid rough={0.8} build={tail} /></Spin>}</One>)}
      <Chatter game={game} cast={CAMPUS} />
      <Lamp build={() => [...pair((s) => [put(box, '#fff', [s * 3.5, 3.78, 11], [0.4, 0.34, 0.4])]), ...[-1.55, 0, 1.55].map((x) => put(box, '#fff', [x, 3.7, -6.9], [0.2, 0.26, 0.2]))]} day={[0.9, 0.85, 0.7]} night={[2.6, 1.9, 0.9]} />
      {/* clouds, below */}
      {Array.from({ length: 11 }, (_, i) => <Spin key={i} f={(g, t) => { const a = i * 0.571 + t * 0.006; const r = 27 + rnd(i) * 17; g.position.set(Math.sin(a) * r, -7 - rnd(i + 5) * 7, Math.cos(a) * r); g.rotation.y = a; g.visible = Math.abs(g.position.x) > 9 || g.position.z < 0 }}><mesh geometry={PUFF} scale={[1.6 + rnd(i + 8), 0.8, 1.2]}><meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.86} /></mesh></Spin>)}
      {/* a flag with nothing on it: they could not agree */}
      <Spin f={(g, t) => { g.position.set(0.06, 5.7, -2.6); g.rotation.y = Math.sin(t * 1.3) * 0.16 }}><mesh position={[0.6, 0, 0]}><planeGeometry args={[1.2, 0.74]} /><meshStandardMaterial color="#e8f0f4" side={THREE.DoubleSide} /></mesh></Spin>
      <Gate at={[-12.4, 0, 8.4]} color="#ffb86a" size={0.8} />
    </>
  )
}
const PUFF = hull([[3, 0.4, 0], [2.2, 1.2, 0.6], [2.4, 0, 1.2], [2.2, 0, -1.2], [1, 1.8, 0], [1, 0.9, 1.5], [1, 0.8, -1.4], [0, -0.3, 0]])
