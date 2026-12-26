import type { Range } from '../war/toys'
import Hall from './Hall'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { softDot } from '../../eggs/parts'
import { cartAt, GRADES, HERD, REACH, TRACK } from '../arena'
import type { Game } from '../game'
import { block, bone, hull, pair, plate, prism, rock, solid, star } from '../shape'
import { arenaAt as at } from './rules'
import { ball, box, flat, type G, Gate, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

const PI = Math.PI
const RAD = PI / 180
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
/** facing the middle */
const inward = (deg: number) => deg * RAD + PI
/** put a finished thing down somewhere, turned */
const stand = (list: G[], [x, z]: [number, number], turn: number, s = 1): G[] => list.map((g) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(s, s, s))))

/** the ground: three worlds round a storm, and a road across the front */
const ground = () =>
  painted(1024, 1024, (x) => {
    const c = 512
    const px = c / 12.8
    const slice = (a: number, b: number, paint: string) => {
      x.beginPath()
      x.moveTo(c, c)
      // canvas angles: 0 is +x and y runs down, which is +z here
      x.arc(c, c, c, (90 - b) * RAD, (90 - a) * RAD)
      x.closePath()
      x.fillStyle = paint
      x.fill()
    }
    slice(-150, -72, '#8a5a3a')
    slice(150, 210, '#3a3238')
    slice(72, 150, '#5a3a78')
    slice(-72, 72, '#8794a8')
    x.lineWidth = 2
    for (let i = 0; i < 900; i++) {
      const [deg, r] = [rnd(i) * 360, 4 + rnd(i + 0.5) * 8.6]
      const a = deg > 210 ? deg - 360 : deg
      const [px1, py1] = [c + Math.sin(a * RAD) * r * px, c + Math.cos(a * RAD) * r * px]
      if (a > 72 && a < 150) { x.fillStyle = i % 2 ? 'rgba(150,90,190,.35)' : 'rgba(40,20,70,.4)'; x.beginPath(); x.ellipse(px1, py1, 6 + rnd(i) * 16, 4 + rnd(i) * 9, i, 0, 7); x.fill() }
      else if (a >= 150) { x.fillStyle = i % 3 ? 'rgba(20,14,20,.4)' : 'rgba(120,96,96,.25)'; x.fillRect(px1, py1, 14 + rnd(i) * 18, 9 + rnd(i) * 10) }
      else if (a < -72) { x.fillStyle = i % 2 ? 'rgba(60,34,20,.3)' : 'rgba(190,130,80,.25)'; x.beginPath(); x.ellipse(px1, py1, 5 + rnd(i) * 14, 3, i, 0, 7); x.fill() }
    }
    // paving on the road side
    x.save()
    x.beginPath(); x.moveTo(c, c); x.arc(c, c, c, 18 * RAD, 162 * RAD); x.closePath(); x.clip()
    x.strokeStyle = 'rgba(60,74,100,.4)'
    for (let r = 4.6; r < 13; r += 1.15) { x.beginPath(); x.arc(c, c, r * px, 0, 7); x.stroke() }
    for (let a = 0; a < 180; a += 9) { x.beginPath(); x.moveTo(c + Math.cos(a * RAD) * 4 * px, c + Math.sin(a * RAD) * 4 * px); x.lineTo(c + Math.cos(a * RAD) * 13 * px, c + Math.sin(a * RAD) * 13 * px); x.stroke() }
    // the cart's road
    const arc = (r: number, w: number, s: string, dash: number[] = []) => { x.setLineDash(dash); x.lineWidth = w; x.strokeStyle = s; x.beginPath(); x.arc(c, c, r * px, (90 - TRACK.to) * RAD, (90 - TRACK.from) * RAD); x.stroke(); x.setLineDash([]) }
    arc(TRACK.r, 78, '#4b5770')
    arc(TRACK.r, 56, '#5d6b88')
    arc(TRACK.r, 5, '#ffb648', [26, 20])
    x.restore()
    // walls between the worlds
    for (const a of [-150, -72, 72, 150]) { x.lineWidth = 20; x.strokeStyle = '#242a40'; x.beginPath(); x.moveTo(c, c); x.lineTo(c + Math.sin(a * RAD) * c, c + Math.cos(a * RAD) * c); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#7f8ecb'; x.stroke() }
    x.fillStyle = '#39436a'
    x.beginPath(); x.arc(c, c, 3.7 * px, 0, 7); x.fill()
    x.strokeStyle = '#a9b8ff'
    x.lineWidth = 6
    x.stroke()
    for (const n of [0, 1, 2]) { x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 6; i++) x.lineTo(c + Math.sin((i / 6) * PI * 2) * (3.3 - n * 0.5) * px, c + Math.cos((i / 6) * PI * 2) * (3.3 - n * 0.5) * px); x.stroke() }
  })
const base = (): G[] => [
  put(prism(12.75, 12.2, 0.9, 24, 0.12), '#2c3350', [0, -0.46, 0]), put(solid([...Array.from({ length: 12 }, (_, i): V3 => [Math.sin(i * 30 * RAD) * 11.6, -0.8, Math.cos(i * 30 * RAD) * 11.6]), [2, -7, 1], [-3, -5.5, -1.5]]), '#232842'),
  // low walls on the borders, with a pillar at each end
  ...[-150, -72, 72, 150].flatMap((a) => [
    ...[6.2, 8.2, 10.2].map((r) => { const [x, z] = at(a, r); return put(block(0.34, 0.42 + rnd(r + a) * 0.2, 1.7), '#4a547c', [x, 0.2, z], 1, [0, a * RAD, 0]) }),
    ...[4.9, 11.6].flatMap((r) => { const [x, z] = at(a, r); return [put(prism(0.26, 0.36, 1.3, 6), '#5b668f', [x, 0.65, z]), put(prism(0.36, 0.3, 0.14, 6), '#3a4470', [x, 1.36, z])] }),
  ]),
  // the storm's own seat
  put(prism(1.5, 1.8, 0.35, 6), '#4a5688', [0, 0.17, 0]), put(prism(1.05, 1.25, 0.35, 6), '#6a78b4', [0, 0.5, 0]),
  ...[0, 1, 2, 3, 4, 5].map((i) => { const [x, z] = at(i * 60 + 30, 1.32); return put(solid([[-0.14, 0, 0.12], [0.14, 0, 0.12], [-0.12, 0, -0.14], [0.12, 0, -0.14], [0, 1.5, 0.35]]), '#39436a', [x, 0.3, z], 1, [0, (i * 60 + 30) * RAD + PI, 0]) }),
]

/** red earth: a gate to somewhere worse, a hut with tusks, a gold mine, a worker */
const red = (): G[] => [
  ...stand([
    ...pair((s) => [put(prism(0.5, 0.62, 3.2, 6), '#59616e', [s * 1.75, 1.6, 0]), put(block(1.3, 0.3, 1.2), '#474e5c', [s * 1.75, 0.15, 0]),
      // a hooded figure in front of each post
      put(hull([[0.34, 0, 0.28], [0.34, 0, -0.26], [0.26, 1.7, 0.12], [0.26, 1.7, -0.14], [0.13, 2.3, 0.1], [0.12, 2.3, -0.12]]), '#3d4452', [s * 1.85, 0.3, 0.62]), put(block(0.2, 0.24, 0.05), '#12151c', [s * 1.85, 2.25, 0.8]), put(prism(0.035, 0.05, 2.1, 6), '#8a93a4', [s * 1.42, 1.2, 0.95])]),
    put(plate([[-2.5, 0], [2.5, 0], [2.1, 0.75], [0.7, 0.62], [0, 1.1], [-0.7, 0.62], [-2.1, 0.75]], 0.9), '#59616e', [0, 3.15, 0]), put(block(4.6, 0.22, 1.3), '#474e5c', [0, 0.05, 0]), ...pair((s) => [put(solid([[-0.14, 0, 0], [0.14, 0, 0], [0, 0, 0.16], [s * 0.32, 0.9, 0.1]]), '#8a93a4', [s * 2.15, 3.7, 0.2])]),
  ], at(-128, 9.9), inward(-128)),
  ...stand([
    put(prism(1.15, 1.3, 1.1, 8), '#a9764a', [0, 0.55, 0]), put(prism(0.25, 1.75, 1.15, 8), '#a8322a', [0, 1.65, 0]), put(prism(0.3, 0.32, 0.2, 6), '#6b3f26', [0, 2.3, 0]), put(block(0.62, 0.85, 0.2), '#2c1a14', [0, 0.45, 1.2]),
    ...pair((s) => [put(solid([[-0.12, 0, -0.1], [0.12, 0, -0.1], [0, 0, 0.14], [s * 0.16, 0.65, 0.05], [-s * 0.28, 1.15, 0.12]]), '#f0e6d2', [s * 0.62, 0.05, 1.45])]), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => put(solid([[-0.07, 0, 0], [0.07, 0, 0], [0, 0.1, 0], [0, 0.05, 0.42]]), '#f0e6d2', [Math.sin(i * PI / 4) * 1.55, 1.2, Math.cos(i * PI / 4) * 1.55], 1, [-0.5, i * PI / 4, 0])),
  ], at(-84, 10), inward(-84)),
  ...stand([
    ...[[0, 0.5, -0.4, 1.05], [-0.85, 0.35, 0, 0.75], [0.85, 0.35, 0, 0.75], [0, 1.15, -0.3, 0.7]].map(([x, y, z, r]) => put(rock, '#6d5a4c', [x, y, z], [r, r * 0.85, r])), put(block(0.85, 0.95, 0.4), '#20150f', [0, 0.42, 0.55]), ...pair((s) => [put(block(0.14, 1.1, 0.16), '#8a5a34', [s * 0.48, 0.55, 0.72])]), put(block(1.25, 0.16, 0.2), '#8a5a34', [0, 1.13, 0.72]),
    ...Array.from({ length: 9 }, (_, i) => put(rock, i % 2 ? '#ffce3a' : '#f0a81e', [-0.9 + rnd(i) * 1.8, 0.1 + (i % 3) * 0.05, 1 + rnd(i + 3) * 0.45], 0.1 + rnd(i + 5) * 0.09)),
  ], at(-105, 11), inward(-105)),
]
const worker = (): G[] => [
  put(hull([[0.3, 0.75, 0.12], [0.3, 0.75, -0.16], [0.34, 0.45, 0.2], [0.24, 0.24, 0.12], [0.24, 0.24, -0.14]]), '#6f9a4a'), put(hull([[0.27, 0.4, 0.17], [0.27, 0.4, -0.16], [0.24, 0.2, 0.15], [0.24, 0.2, -0.15]]), '#8a4a2c'),
  put(hull([[0.2, 1.15, 0.05], [0.24, 0.95, 0.1], [0.2, 0.78, 0.18], [0.16, 0.9, 0.27], [0.16, 1.1, -0.15], [0.2, 0.8, -0.1]]), '#7faa55'), put(block(0.3, 0.07, 0.06), '#5a7f3a', [0, 1.03, 0.22]), ...pair((s) => [put(block(0.07, 0.04, 0.03), '#ffe9a0', [s * 0.09, 0.98, 0.25]), put(solid([[-0.03, 0, 0], [0.03, 0, 0], [0, 0, 0.04], [0, 0.13, 0.02]]), '#fff6dc', [s * 0.1, 0.83, 0.25]), put(solid([[0, 0, 0], [0, 0.1, 0], [0, 0.05, 0.05], [s * 0.26, 0.1, -0.05]]), '#7faa55', [s * 0.2, 0.93, 0]), put(block(0.17, 0.22, 0.2), '#3a2a20', [s * 0.15, 0.11, 0.03])]),
  put(block(0.14, 0.4, 0.15), '#6f9a4a', [-0.4, 0.55, 0.05], 1, [0, 0, -0.25]), put(block(0.34, 0.28, 0.24), '#b98a50', [0, 0.62, -0.28]),
]
const pick = (): G[] => [put(block(0.14, 0.34, 0.15), '#6f9a4a', [0.02, -0.12, 0.02]), put(prism(0.03, 0.03, 0.95, 6), '#8a5a34', [0, -0.28, 0.25], 1, [PI / 2 - 0.3, 0, 0]), put(solid([[-0.05, 0.05, 0], [0.05, 0.05, 0], [0, 0, 0.06], [0, -0.42, 0.02], [0, 0.4, 0.02], [0, 0.05, -0.05]]), '#aab4c2', [0, -0.14, 0.68])]

/** the dark place: a cathedral door onto a red pit, a fire, a road stone, a chest */
const dark = (): G[] => [
  ...stand([
    ...pair((s) => [put(prism(0.42, 0.55, 3, 8), '#4a4048', [s * 1.7, 1.5, 0]), put(solid([[-0.4, 0, 0.4], [0.4, 0, 0.4], [-0.4, 0, -0.4], [0.4, 0, -0.4], [0, 2.1, 0]]), '#332a34', [s * 1.7, 3, 0]), put(solid([[-0.2, 0, 0], [0.2, 0, 0], [0, 0, 0.3], [0, 1, 0.1]]), '#5b4e58', [s * 2.35, 0, 0.3]), put(block(0.5, 2.3, 0.4), '#5b4e58', [s * 1.12, 1.15, 0])]),
    put(plate([[-1.5, 0], [-1.35, 0.6], [0, 2], [1.35, 0.6], [1.5, 0], [1.05, 0], [0.85, 0.45], [0, 1.25], [-0.85, 0.45], [-1.05, 0]], 0.5), '#5b4e58', [0, 2.2, 0]), put(block(4.6, 0.2, 1.4), '#332a34', [0, 0.08, 0]), put(block(3.4, 0.14, 0.7), '#4a4048', [0, 0.12, 0.95]),
    put(solid([[-0.12, 0, 0], [0.12, 0, 0], [0, 0, 0.12], [0, 0.9, 0]]), '#332a34', [0, 4.15, 0]),
  ], at(180, 10.9), inward(180)),
  // the camp: logs in a star, stones, a seat, a tent
  ...stand([...[0, 1, 2, 3, 4].map((i) => put(prism(0.07, 0.09, 0.75, 6), '#4a2f22', [Math.sin(i * 1.257) * 0.2, 0.14, Math.cos(i * 1.257) * 0.2], 1, [PI / 2 - 0.45, i * 1.257, 0, ] as V3)), ...Array.from({ length: 9 }, (_, i) => put(rock, '#6a6068', [Math.sin(i * 0.698) * 0.55, 0.07, Math.cos(i * 0.698) * 0.55], 0.13)), put(prism(0.16, 0.16, 1.25, 6), '#5a3c2a', [-1.15, 0.16, 0.35], 1, [PI / 2, 0.35, 0])], at(172, 6.9), 0),
  ...stand([put(prism(0.95, 1.05, 0.14, 8), '#4d4650', [0, 0.07, 0]), ...[0, 1, 2, 3].map((i) => put(solid([[-0.1, 0, 0.08], [0.1, 0, 0.08], [0, 0, -0.1], [0, 0.7, -0.1]]), '#6a6068', [Math.sin(i * PI / 2 + 0.78) * 0.85, 0.1, Math.cos(i * PI / 2 + 0.78) * 0.85], 1, [0, i * PI / 2 + 0.78, 0]))], at(160, 9.3), 0),
  // bones and candles, as is the custom
  ...Array.from({ length: 7 }, (_, i) => { const [x, z] = at(158 + i * 8, 11.6 - (i % 2) * 0.35); return i % 2 ? put(prism(0.05, 0.07, 0.24, 6), '#efe2c0', [x, 0.12, z]) : bone('#d9cfc0', [x - 0.16, 0.06, z], [x + 0.18, 0.06, z + 0.1], 0.035, 0.035) }),
]
const chest = (): G[] => [put(block(0.95, 0.45, 0.6), '#6b3f26', [0, 0.23, 0]), ...pair((s) => [put(block(0.09, 0.5, 0.64), '#d8a53a', [s * 0.38, 0.24, 0])]), put(block(0.18, 0.2, 0.06), '#d8a53a', [0, 0.38, 0.31])]
const lid = (): G[] => [put(hull([[0.47, 0, 0], [0.47, 0, 0.6], [0.47, 0.2, 0.12], [0.47, 0.2, 0.48]]), '#7d4b2e'), ...pair((s) => [put(hull([[0.045, 0, -0.02], [0.045, 0, 0.62], [0.045, 0.23, 0.1], [0.045, 0.23, 0.5]]), '#d8a53a', [s * 0.38, 0, 0])])]
const cow = (armed = false): G[] => [
  put(hull([[0.27, 0.85, 0.42], [0.27, 0.85, -0.45], [0.3, 0.55, 0.42], [0.3, 0.55, -0.45], [0.16, 0.42, 0]]), '#f3efe8'), ...[[0.24, 0.75, 0.15, 0.16], [-0.25, 0.7, -0.2, 0.19], [0.1, 0.84, -0.3, 0.17], [-0.1, 0.84, 0.25, 0.13]].map(([x, y, z, r]) => put(rock, '#2a2428', [x, y, z], r)),
  put(hull([[0.16, 1.08, 0.5], [0.17, 0.9, 0.42], [0.13, 0.74, 0.82], [0.14, 0.88, 0.85], [0.15, 1.05, 0.65]]), '#f3efe8'), put(hull([[0.15, 0.86, 0.8], [0.15, 0.72, 0.78], [0.12, 0.72, 0.95], [0.12, 0.86, 0.93]]), '#f0a8a0'), ...pair((s) => [put(block(0.05, 0.07, 0.03), '#1a1418', [s * 0.1, 0.99, 0.74]), put(solid([[0, 0, 0], [0, 0.08, 0], [0, 0.04, 0.05], [s * 0.2, 0.02, -0.02]]), '#2a2428', [s * 0.15, 0.98, 0.5]), put(solid([[-0.03, 0, 0], [0.03, 0, 0], [0, 0, 0.04], [s * 0.1, 0.18, 0]]), '#e8d8b0', [s * 0.1, 1.06, 0.55]), ...[0.32, -0.34].map((z) => put(block(0.13, 0.5, 0.14), z > 0 ? '#f3efe8' : '#2a2428', [s * 0.18, 0.25, z]))]), put(prism(0.12, 0.1, 0.1, 6), '#f0a8a0', [0, 0.4, -0.2]), bone('#f3efe8', [0, 0.8, -0.45], [0, 0.35, -0.6], 0.025, 0.04),
  ...(armed ? [put(prism(0.03, 0.03, 1.9, 6), '#8a5a34', [0.42, 0.95, 0.3]), put(plate([[0, 0.25], [0.3, 0.3], [0.36, 0], [0.26, -0.2], [0, -0.1]], 0.03), '#c3ccd6', [0.42, 1.55, 0.3]), put(solid([[-0.04, 0, 0], [0.04, 0, 0], [0, 0, 0.03], [0, 0.32, 0]]), '#c3ccd6', [0.42, 1.88, 0.3])] : []),
]

/** the far front: something growing, something golden, something in blue armour */
const stars = (): G[] => [
  ...stand([
    put(hull([[1.5, 0, 0.9], [1.5, 0, -0.9], [0.8, 0, 1.5], [0.8, 0, -1.5], [1.05, 0.8, 0.6], [1.05, 0.8, -0.6], [0.45, 1.25, 0]]), '#7a3a5c'), put(prism(0.32, 0.6, 0.5, 7), '#a04a6e', [0, 1.3, 0]), put(prism(0.24, 0.24, 0.1, 7), '#2a0f24', [0, 1.56, 0]),
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => put(solid([[-0.17, 0, 0], [0.17, 0, 0], [0, 0, 0.24], [0, 0.65, 0.42], [0, 1.35, 0.05]]), i % 2 ? '#d9b8a0' : '#b88a86', [Math.sin(i * 0.9) * 1.3, 0.1, Math.cos(i * 0.9) * 1.3], 1, [0, i * 0.9, 0])),
    ...[0, 1, 2, 3].map((i) => put(rock, '#c77a4a', [Math.sin(i * 1.7 + 0.5) * 1.95, 0.17, Math.cos(i * 1.7 + 0.5) * 1.95], [0.17, 0.27, 0.17])),
  ], at(88, 9.9), inward(88)),
  // the crystal's cradle
  ...stand([put(prism(0.5, 0.75, 0.22, 4), '#c9952c', [0, 0.11, 0]), ...[0, 1, 2, 3].map((i) => put(solid([[-0.1, 0, 0], [0.1, 0, 0], [0, 0, 0.16], [0.03, 1.05, 0.28], [-0.03, 1.05, 0.28], [0, 1.5, 0.02]]), '#e6b83c', [Math.sin(i * PI / 2) * 0.5, 0.1, Math.cos(i * PI / 2) * 0.5], 1, [0, i * PI / 2, 0]))], at(124, 9.7), 0),
  ...stand([put(prism(0.35, 0.4, 0.12, 8), '#59616e', [0, 0.06, 0])], at(106, 7.3), 0),
]
const marine = (): G[] => [
  put(hull([[0.36, 1.12, 0.1], [0.36, 1.12, -0.24], [0.4, 0.8, 0.24], [0.26, 0.55, 0.14], [0.26, 0.55, -0.18], [0.18, 1.15, 0.24]]), '#2f62c8'), put(hull([[0.2, 1.4, 0.05], [0.22, 1.12, 0.15], [0.2, 1.36, -0.15], [0.22, 1.1, -0.18], [0.14, 1.12, 0.25]]), '#3f78e0'), put(hull([[0.15, 1.33, 0.14], [0.16, 1.17, 0.2], [0.1, 1.15, 0.27], [0.1, 1.34, 0.2]]), '#ffb648'),
  ...pair((s) => [put(hull([[0.24, 0.2, 0.22], [0.24, 0.2, -0.22], [0.24, -0.18, 0.2], [0.24, -0.18, -0.2], [0.1, 0.27, 0]]), '#3f78e0', [s * 0.52, 1.08, -0.02]), put(plate(star(0.09, 0.045, 5), 0.02), '#f4f7ff', [s * 0.52, 1.1, 0.22]), put(block(0.2, 0.42, 0.24), '#2f62c8', [s * 0.56, 0.72, 0.1], 1, [-0.4, 0, 0]), put(block(0.24, 0.36, 0.28), '#2f62c8', [s * 0.19, 0.4, 0]), put(block(0.3, 0.22, 0.44), '#3f78e0', [s * 0.2, 0.12, 0.05]), put(prism(0.09, 0.12, 0.35, 6), '#59616e', [s * 0.17, 1.2, -0.34])]),
  put(block(0.16, 0.2, 0.95), '#59616e', [0.16, 0.72, 0.45], 1, [0, -0.15, 0]), put(prism(0.06, 0.06, 0.35, 6), '#2a2f3a', [0.08, 0.74, 1], 1, [PI / 2, -0.15, 0]), put(block(0.6, 0.18, 0.14), '#2f62c8', [0, 0.7, 0.42]),
]

/** the clean future: two doors, a road, a man-high shield */
const future = (): G[] => [
  ...[TRACK.from, TRACK.to].flatMap((d, i) => stand([
    ...pair((s) => [put(block(0.4, 2.7, 0.7), '#e8edf5', [s * 1.25, 1.35, 0]), put(block(0.46, 0.5, 0.76), i ? '#e0523a' : '#2f8fe0', [s * 1.25, 0.55, 0])]), put(plate([[-1.65, 0], [1.65, 0], [1.4, 0.55], [-1.4, 0.55]], 0.8), '#e8edf5', [0, 2.6, 0]), put(block(1.9, 0.12, 0.84), i ? '#e0523a' : '#2f8fe0', [0, 2.75, 0]),
  ], at(d + (i ? 7 : -7), TRACK.r), (d + 90) * RAD)),
  // the knight who holds the shield: only the hammer is here
  ...stand([put(prism(0.55, 0.65, 0.24, 8), '#4b5770', [0, 0.12, 0]), put(prism(0.05, 0.06, 1.7, 6), '#59616e', [0, 0.95, 0]), put(block(1.05, 0.5, 0.5), '#b8c2d0', [0, 1.75, 0]), ...pair((s) => [put(prism(0.3, 0.24, 0.2, 8), '#ffb648', [s * 0.55, 1.75, 0], 1, [0, 0, PI / 2])])], at(-33, 9.9), inward(-33)),
  // boxes, a bench
  ...stand([put(block(0.9, 0.9, 0.9), '#ffb648', [0, 0.45, 0]), put(block(0.94, 0.16, 0.94), '#e8edf5', [0, 0.45, 0]), put(block(0.6, 0.6, 0.6), '#2f8fe0', [0.85, 0.3, 0.25], 1, [0, 0.4, 0])], at(32, 10.2), inward(32)),
]
const cartBody = (): G[] => [
  put(hull([[0.62, 0.35, 0.85], [0.62, 0.35, -0.9], [0.5, 0.75, 0.7], [0.55, 0.75, -0.85], [0.35, 0.3, 1.1]]), '#e8edf5'), put(block(1.3, 0.12, 1.5), '#2f8fe0', [0, 0.42, -0.05]), put(block(0.85, 0.2, 1.1), '#4b5770', [0, 0.82, -0.12]),
  // what is on it: a robot's heart in a glass case, the site's own
  put(prism(0.42, 0.46, 0.16, 6), '#59616e', [0, 0.95, -0.1]), put(prism(0.42, 0.42, 0.12, 6), '#59616e', [0, 1.78, -0.1]), ...[0, 1, 2, 3, 4, 5].map((i) => put(prism(0.03, 0.03, 0.75, 6), '#aab4c2', [Math.sin(i * 1.047 + 0.52) * 0.37, 1.37, Math.cos(i * 1.047 + 0.52) * 0.37 - 0.1])),
  ...pair((s) => [0.55, -0.6].map((z) => put(prism(0.25, 0.25, 0.18, 8), '#2a2f3a', [s * 0.6, 0.25, z], 1, [0, 0, PI / 2]))), ...pair((s) => [put(block(0.2, 0.09, 0.05), '#ffe9a0', [s * 0.32, 0.55, 0.98])]),
]
function Wagon({ game }: { game: Game }) {
  const [g, zone] = [useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  const block = useMemo(() => ({ x: 0, z: 0, r: 0.78 }), [])
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05)
    const { cart } = game.arena
    if (!g.current || !zone.current) return
    const [ax, az] = cartAt(cart.u)
    const near = Math.hypot(game.x - ax, game.z - az) < REACH
    const news = game.busy && !cart.party ? null : cart.step(dt, near)
    if (news) game.onCart(news)
    const [x, z, turn] = cartAt(cart.u)
    Object.assign(block, { x, z })
    game.extra = [block]
    // it does not run anybody over: it nudges
    const d = Math.hypot(game.x - x, game.z - z) || 1e-3
    const least = block.r + 0.34
    if (d < least) {
      game.x = x + ((game.x - x) / d) * least
      game.z = z + ((game.z - z) / d) * least
    }
    const t = clock.elapsedTime
    const going = near && !cart.party && !cart.home
    g.current.position.set(x, going ? Math.abs(Math.sin(t * 14)) * 0.012 : 0, z)
    g.current.rotation.y = turn
    zone.current.position.set(x, 0.03, z)
    const m = zone.current.material as THREE.MeshBasicMaterial
    if (going) m.color.setRGB(0.5, 1.6, 2.8)
    else m.color.setRGB(1.5, 1.5, 1.6)
    m.opacity = going ? 0.75 + Math.sin(t * 6) * 0.2 : 0.35
  })
  return (
    <>
      <group ref={g}>
        <Solid rough={0.45} metal={0.15} build={cartBody} />
        <Spin f={(o, t) => { o.position.set(0, 1.37 + Math.sin(t * 2) * 0.04, -0.1); o.rotation.y = t }}>
          <Lit color={[0.6, 1.9, 2.8]} build={() => [put(hull([[0.16, 0.12, 0.06], [0.1, 0.18, 0.05], [0, 0.08, 0.09], [0, -0.2, 0], [0.12, 0, 0.08], [0.16, 0.12, -0.06], [0, 0.08, -0.09]]), '#fff')]} />
        </Spin>
      </group>
      <mesh ref={zone} rotation={flat}>
        <ringGeometry args={[REACH - 0.06, REACH, 40]} />
        <meshBasicMaterial toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </>
  )
}
/** the storm in the middle; it breaks when the cart gets home */
function Core({ game }: { game: Game }) {
  const [gem, wave] = [useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const p = game.arena.cart.party
    if (!gem.current || !wave.current) return
    gem.current.position.y = 1.95 + Math.sin(t * 1.3) * 0.08
    gem.current.rotation.y = t * (p > 0 ? 5 : 0.5)
    gem.current.scale.setScalar(p > 0 ? 1.15 + Math.sin(t * 18) * 0.12 : 1)
    const u = ((7 - p) % 1.4) / 1.4
    wave.current.visible = p > 0
    wave.current.scale.setScalar(0.5 + u * 11)
    ;(wave.current.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.9
  })
  return (
    <>
      <group ref={gem}>
        <Lit color={[0.75, 1.1, 2.9]} build={() => [put(solid([[0, 1.05, 0], [0.45, 0.15, 0.1], [-0.42, 0.2, 0.15], [0.05, 0.1, -0.45], [0.1, 0.05, 0.45], [0, -0.85, 0]]), '#fff')]} />
        {[0.85, 1.1].map((r, i) => <Spin key={r} f={(o, t) => o.rotation.set(1.2 + i * 0.6, t * (i ? -1 : 1.3), 0)}><Lit color={[1.1, 0.7, 2.7]} build={() => [put(torus(r, 0.022, PI * 1.4), '#fff')]} /></Spin>)}
      </group>
      <mesh ref={wave} rotation={flat} position={[0, 0.08, 0]} visible={false}>
        <ringGeometry args={[0.94, 1, 48]} />
        <meshBasicMaterial color={[0.9, 1.3, 3]} toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </>
  )
}
const CHEST = at(196, 7.7)
function Chest({ game }: { game: Game }) {
  const [top, ray, thing] = [useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  useFrame((_, dt) => {
    const l = game.arena.loot
    if (!top.current || !ray.current || !thing.current) return
    if (l) l.t += Math.min(dt, 0.05)
    const on = l && l.t < 3 ? Math.min(1, l.t * 6) * (1 - THREE.MathUtils.smoothstep(l.t, 2.4, 3)) : 0
    top.current.rotation.x = -on * 1.75
    ray.current.visible = thing.current.visible = on > 0
    if (!l || !on) return
    const [r, g, b] = GRADES[l.grade].color
    const m = ray.current.material as THREE.MeshBasicMaterial
    m.color.setRGB(r, g, b)
    m.opacity = on * 0.32
    ;(thing.current.material as THREE.MeshBasicMaterial).color.setRGB(r, g, b)
    thing.current.position.y = 0.4 + Math.min(1, l.t * 2.5) * 0.9
    thing.current.rotation.set(l.t * 2, l.t * 3, 0)
  })
  return (
    <group position={[CHEST[0], 0, CHEST[1]]} rotation={[0, inward(196), 0]}>
      <Solid rough={0.6} build={chest} />
      <group ref={top} position={[0, 0.45, -0.3]}><Solid rough={0.6} build={lid} /></group>
      <mesh ref={ray} position={[0, 2.6, 0]} visible={false}>
        <cylinderGeometry args={[0.32, 0.2, 5, 8, 1, true]} />
        <meshBasicMaterial toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={thing} visible={false}><octahedronGeometry args={[0.16]} /><meshBasicMaterial toneMapped={false} /></mesh>
    </group>
  )
}
/** they walk round the middle in a line, armed, and are gone again */
function Herd({ game }: { game: Game }) {
  const root = useRef<THREE.Group>(null)
  useFrame(({ clock }, dt) => {
    const a = game.arena
    if (!root.current) return
    if (a.herd > 0) a.herd = Math.max(0, a.herd - Math.min(dt, 0.05))
    root.current.visible = a.herd > 0
    if (!a.herd) return
    const t = clock.elapsedTime
    const come = Math.min(1, (HERD - a.herd) * 1.2, a.herd * 1.2)
    root.current.children.forEach((c, i) => {
      const deg = 180 + i * 40 + (HERD - a.herd) * 14
      const [x, z] = at(deg, 4.45)
      c.position.set(x, Math.abs(Math.sin(t * 7 + i)) * 0.1, z)
      c.rotation.set(0, deg * RAD + PI / 2, Math.sin(t * 7 + i) * 0.05)
      c.scale.setScalar(Math.max(0.001, come))
    })
  })
  return <group ref={root} visible={false}>{Array.from({ length: 9 }, (_, i) => <group key={i}><Solid rough={0.8} build={() => cow(true)} /></group>)}</group>
}
/** the green way through: a spiral, turning */
function Swirl({ deg, r, y, size, hues, back = 0 }: { deg: number; r: number; y: number; size: [number, number]; hues: [string, string]; back?: number }) {
  const map = useMemo(() => painted(256, 256, (x) => {
    const g = x.createRadialGradient(128, 128, 4, 128, 128, 126)
    g.addColorStop(0, '#fff'); g.addColorStop(0.25, hues[0]); g.addColorStop(1, hues[1])
    x.fillStyle = g
    x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill()
    for (let k = 0; k < 4; k++) { x.beginPath(); for (let i = 0; i < 60; i++) { const a = k * 1.571 + i * 0.09; x.lineTo(128 + Math.cos(a) * i * 2.1, 128 + Math.sin(a) * i * 2.1) } x.lineWidth = 9; x.strokeStyle = 'rgba(255,255,255,.45)'; x.stroke() }
  // oxlint-disable-next-line react/exhaustive-deps
  }), [])
  const [x, z] = at(deg, r + back)
  return (
    <group position={[x, y, z]} rotation={[0, inward(deg), 0]} scale={[size[0], size[1], 1]}>
      <Spin f={(g, t) => { g.rotation.z = -t * 0.8 }}>
        <mesh><circleGeometry args={[1, 32]} /><meshBasicMaterial map={map} toneMapped={false} color={[1.5, 1.5, 1.5]} transparent side={THREE.DoubleSide} /></mesh>
      </Spin>
    </group>
  )
}
/** three tongues of flame */
const Fire = ({ p, s = 1 }: { p: V3; s?: number }) => (
  <group position={p} scale={s}>
    {[0, 1, 2].map((i) => <Spin key={i} f={(g, t) => { g.scale.set(1, 0.85 + Math.sin(t * (9 + i * 2) + i) * 0.22, 1); g.rotation.y = t * (i - 1) }}><Lit color={([[2.8, 0.8, 0.15], [2.9, 1.5, 0.3], [3, 2.4, 0.9]] as V3[])[i]} build={() => [put(solid([[-0.2, 0, 0.12], [0.2, 0, 0.12], [0, 0, -0.22], [0.05 * (i - 1), 0.8 - i * 0.18, 0]]), '#fff', [0, 0, 0], 1 - i * 0.22)]} /></Spin>)}
  </group>
)
function Heavens() {
  const { dots, dot } = useMemo(() => {
    const p: number[] = []
    for (let i = 0; i < 500; i++) { const [a, y] = [i * 2.39996, rnd(i) * 1.7 - 0.95]; const r = 46 * Math.sqrt(Math.max(0.05, 1 - y * y)); p.push(Math.cos(a) * r, y * 46, Math.sin(a) * r) }
    return { dots: new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), dot: softDot() }
  }, [])
  return (
    <>
      <points geometry={dots}><pointsMaterial color="#cdd8ff" size={0.28} map={dot} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></points>
      {/* the storm it all hangs in */}
      {([[0, -14, -8, 60, '#4a3ac8'], [-22, -6, -26, 46, '#2a7ad8'], [24, -4, -24, 46, '#a03ab8'], [0, -10, 16, 44, '#3a4ad0'], [0, 12, -38, 54, '#38309a']] as [number, number, number, number, string][]).map(([x, y, z, s, c], i) => (
        <Spin key={c} f={(g, t) => g.position.set(x + Math.sin(t * 0.07 + i) * 2, y, z)}>
          <mesh rotation={y < -8 ? flat : [0, 0, 0]}><planeGeometry args={[s, s]} /><meshBasicMaterial map={dot} color={c} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>
        </Spin>
      ))}
    </>
  )
}
export default function ArenaGround({ game, range }: { game: Game; range: Range }) {
  const map = useMemo(ground, [])
  const [px, pz] = at(124, 9.7)
  const [wx, wz] = at(-97, 7.4)
  const [mx, mz] = at(106, 7.3)
  const [cx, cz] = at(204, 10.2)
  const [sx, sz] = at(-33, 9.1)
  const [fx, fz] = at(172, 6.9)
  const [rx, rz] = at(160, 9.3)
  return (
    <>
      <Heavens />
      <mesh rotation={flat} position={[0, 0.006, 0]} receiveShadow><circleGeometry args={[12.7, 48]} /><meshStandardMaterial map={map} roughness={0.8} /></mesh>
      <Solid rough={0.75} build={base} />
      <Solid rough={0.8} build={red} />
      <Solid rough={0.85} build={dark} />
      <Solid rough={0.55} metal={0.1} build={stars} />
      <Solid rough={0.45} metal={0.1} build={future} />
      <Core game={game} />
      <Wagon game={game} />
      <Chest game={game} />
      <Herd game={game} />
      <Swirl deg={-128} r={9.95} y={1.65} size={[1.3, 1.5]} hues={['#8aff6a', '#0c4a1c']} />
      <Swirl deg={180} r={10.95} y={1.9} size={[0.95, 1.5]} hues={['#ff8a3a', '#5a0808']} />
      <Fire p={[fx, 0.12, fz]} s={1.15} />
      {/* the worker never stops, whatever he says */}
      <Spin f={(g) => { g.position.set(wx, 0, wz); g.rotation.y = inward(-97) + 0.8 }}>
        <Solid rough={0.8} build={worker} />
        <group position={[0.38, 0.68, 0.05]}><Spin f={(g, t) => { const u = (t * 0.8) % 1; g.rotation.x = u < 0.6 ? -u * 2.6 : -1.56 + (u - 0.6) * 5.2 }}><Solid rough={0.6} build={pick} /></Spin></group>
      </Spin>
      <Spin f={(g, t) => { g.position.set(mx, 0.1 + Math.sin(t * 1.6) * 0.012, mz); g.rotation.y = inward(106) + Math.sin(t * 0.5) * 0.35 }}><Solid rough={0.4} metal={0.2} build={marine} /></Spin>
      <Spin f={(g, t) => { g.position.set(cx, 0, cz); g.rotation.set(Math.sin(t * 0.9) * 0.02, inward(204) + 0.5, 0) }}><Solid rough={0.8} build={() => cow()} /></Spin>
      {/* a crystal over its cradle, and how far it reaches */}
      <Spin f={(g, t) => { g.position.set(px, 1.35 + Math.sin(t * 1.4) * 0.07, pz); g.rotation.y = t * 0.6 }}><Lit color={[0.5, 1.6, 2.9]} build={() => [put(solid([[0, 0.85, 0], [0.32, 0.1, 0], [-0.32, 0.1, 0], [0, 0.1, 0.32], [0, 0.1, -0.32], [0, -0.6, 0]]), '#fff')]} /></Spin>
      <Lit color={[0.3, 0.8, 1.9]} build={() => [put(torus(1.9, 0.02), '#fff', [px, 0.03, pz], 1, flat)]} />
      <Lit color={[0.5, 1.4, 2.9]} build={() => [
        // a road stone, ore, the light in the worker's mine
        put(torus(0.72, 0.03), '#fff', [rx, 0.16, rz], 1, flat), put(torus(0.42, 0.025), '#fff', [rx, 0.16, rz], 1, flat), ...[0, 1, 2, 3].map((i) => put(box, '#fff', [rx + Math.sin(i * PI / 2) * 0.57, 0.16, rz + Math.cos(i * PI / 2) * 0.57], [0.05, 0.02, 0.26], [0, i * PI / 2, 0])),
        ...Array.from({ length: 7 }, (_, i) => { const [x, z] = at(101 + i * 3.6, 11.4 + (i % 2) * 0.45); const h = 0.45 + rnd(i) * 0.5; return put(solid([[-0.17, 0, 0.12], [0.17, 0, 0.12], [0, 0, -0.18], [0.12, h * 0.8, 0.04], [-0.1, h * 0.7, 0], [0, h, 0]]), '#fff', [x, 0, z], 1, [0, i, (i % 3 - 1) * 0.25]) }),
      ]} />
      <Lit color={[2.7, 1.7, 0.6]} build={() => [...Array.from({ length: 3 }, (_, i) => { const [x, z] = at(166 + i * 16, 11.25); return put(ball, '#fff', [x, 0.3, z], [0.035, 0.07, 0.035]) }), ...[-150, -72, 72, 150].flatMap((a) => [4.9, 11.6].map((r) => { const [x, z] = at(a, r); return put(solid([[0.13, 0, 0], [-0.13, 0, 0], [0, 0, 0.13], [0, 0, -0.13], [0, 0.26, 0], [0, -0.1, 0]]), '#fff', [x, 1.58, z]) }))]} />
      {/* the big shield, held up by nobody */}
      <Spin f={(g, t) => { g.position.set(sx, 1.35, sz); g.rotation.y = inward(-33); g.scale.setScalar(1 + Math.sin(t * 2) * 0.008) }}>
        <mesh><cylinderGeometry args={[2.4, 2.4, 2.3, 10, 1, true, -0.62, 1.24]} /><meshBasicMaterial color={[0.35, 1, 2]} toneMapped={false} transparent opacity={0.26} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
      </Spin>
      <Gate at={[0, 0, 35.2]} color="#8f9cff" size={0.8} />
      {/* these stay where they are; the big light comes along with you */}
      <pointLight position={[0, 2.6, 0]} color="#7a9cff" intensity={34} distance={9} />
      <pointLight position={[-6.6, 2, -5.2]} color="#7dff6a" intensity={24} distance={6.5} />
      <pointLight position={[0.9, 1.6, -6.9]} color="#ff8a3c" intensity={30} distance={7.5} />
      <pointLight position={[0, 2.4, -9.8]} color="#ff3a24" intensity={24} distance={6} />
      <pointLight position={[8.4, 2.2, -2.4]} color="#c86aff" intensity={24} distance={7.5} />
      <Hall game={game} range={range} />
    </>
  )
}
