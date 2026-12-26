import { useFrame } from '@react-three/fiber'
import { type RefObject, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Game } from '../game'
import { type G as Geo, block, hull, pair, plate, prism, rock, solid } from '../shape'
import { FIELD } from '../dig'
import { Dunes } from './Dunes'
import { HOUSE, ORES, POSTS, REGROW } from '../planet'
import { box, flat, type G, Gate, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
/** true cubes, edges uncut: that corner of the planet is made of nothing else */
const cube = new THREE.BoxGeometry(1, 1, 1).toNonIndexed()
/** the corner of cubes: its middle, and half its side */
const PATCH = { x: -9.6, z: 6.6, half: 4 }
const PLOT = { x: -9.6, z: 4.6, s: 0.52 }

const ground = () =>
  painted(1024, 1024, (x) => {
    const c = 512
    const px = c / 16
    x.fillStyle = '#e8a86a'
    x.fillRect(0, 0, 1024, 1024)
    // big soft patches of another earth, each with a hard edge
    const blob = (cx: number, cz: number, r: number, s: string, seed: number) => {
      x.fillStyle = s
      x.beginPath()
      for (let i = 0; i <= 22; i++) { const a = (i / 22) * PI * 2; const q = r * (0.8 + rnd(seed + (i % 22)) * 0.4); x.lineTo(c + (cx + Math.cos(a) * q) * px, c + (cz + Math.sin(a) * q) * px) }
      x.fill()
    }
    blob(-6, -9, 7, '#d98a72', 1); blob(9, -6, 6.5, '#66b9a9', 5); blob(9, -6, 4.8, '#7accb6', 9); blob(1, -13, 4, '#b678a8', 13); blob(10, 8, 5, '#f0bf7a', 17); blob(-2, 1, 5, '#f3bd80', 23); blob(-13, -4, 3.6, '#66b9a9', 29); blob(0, 6, 4.6, '#f7cf98', 31)
    for (let i = 0; i < 240; i++) blob((rnd(i) - 0.5) * 32, (rnd(i + 0.3) - 0.5) * 32, 0.08 + rnd(i + 0.6) * 0.22, i % 2 ? 'rgba(120,60,60,.16)' : 'rgba(255,236,200,.3)', i)
    // squares
    for (let i = -8; i < 8; i++) for (let k = -8; k < 8; k++) {
      const [wx, wz] = [PATCH.x + (i + 0.5) * 0.5, PATCH.z + (k + 0.5) * 0.5]
      if (Math.hypot(wx, wz) > 15.7) continue
      x.fillStyle = ['#6aa84a', '#62a043', '#74b254', '#5c983e'][Math.floor(rnd(i * 17 + k) * 4)]
      x.fillRect(c + (wx - 0.25) * px, c + (wz - 0.25) * px, px / 2 + 1, px / 2 + 1)
    }
  })
/** the rest of the little planet: it falls away on every side */
function globe() {
  const pts: THREE.Vector2[] = []
  for (let i = 0; i <= 14; i++) { const a = (i / 14) * 1.5; pts.push(new THREE.Vector2(15.9 + Math.sin(a) * 26, -(1 - Math.cos(a)) * 27)) }
  const g = new THREE.LatheGeometry(pts.reverse(), 40).toNonIndexed()
  const pos = g.getAttribute('position')
  const col: number[] = []
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i += 3) {
    const y = pos.getY(i)
    c.set(y > -1.2 ? '#e8a86a' : rnd(i) > 0.6 ? '#66b9a9' : rnd(i + 1) > 0.5 ? '#d98a72' : '#b678a8').offsetHSL(0, 0, (rnd(i + 2) - 0.5) * 0.06)
    for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}
function sky() {
  const g = new THREE.SphereGeometry(66, 24, 16)
  const pos = g.getAttribute('position')
  const [lo, mid, hi] = ['#ffc9a0', '#e88fa0', '#3b3f92'].map((h) => new THREE.Color(h))
  const c = new THREE.Color()
  const col = Array.from({ length: pos.count }, (_, i) => { const u = Math.max(0, pos.getY(i) / 66); if (u < 0.22) c.lerpColors(lo, mid, u / 0.22); else c.lerpColors(mid, hi, Math.min(1, (u - 0.22) / 0.5)); return [c.r, c.g, c.b] }).flat()
  return g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
}

/** hills in layers, the rounded shelter, plants with too many arms */
const mound = (x: number, z: number, r: number, h: number, c: [string, string, string]): G[] => c.map((k, i) => put(prism(r * (0.72 - i * 0.2), r * (1 - i * 0.24), h / 3, 9), k, [x + i * 0.12, h * (1 / 6 + i / 3) - 0.05, z], 1, [0, x + i, 0]))
const land = (): G[] => [
  ...mound(-4.5, -12.6, 2.2, 2.4, ['#c9785f', '#e59a7e', '#f6c3a2']), ...mound(-9.8, -9.9, 1.9, 3.3, ['#8d5a94', '#b678a8', '#e0a8c8']), ...mound(10.6, -10, 1.7, 2.6, ['#3f8f86', '#66b9a9', '#a6e4cf']), ...mound(13.6, -3.4, 1.4, 1.7, ['#c9785f', '#e59a7e', '#f6c3a2']), ...mound(13.2, 5.2, 1, 1.2, ['#c98a4a', '#f0bf7a', '#ffe2ae']), ...mound(-14, 0.4, 1.1, 1.5, ['#3f8f86', '#66b9a9', '#a6e4cf']),
  ...([[6.4, 11.4], [-3.8, -5.6], [7, -1], [-5, 12.6], [3.4, -10.4], [-10, -1.4]] as [number, number][]).flatMap(([x, z], i) => [
    put(prism(0.09, 0.2, 1, 6), '#7a4a86', [x, 0.5, z]), ...[0, 1, 2, 3, 4].map((k) => put(solid([[-0.13, 0, 0], [0.13, 0, 0], [0, 0.1, 0.05], [0.09, 0.35, 0.55], [-0.09, 0.35, 0.55], [0, 0.12, 1.05]]), i % 2 ? '#ff8a6a' : '#5fd8c0', [x, 0.95, z], 1, [0, k * 1.257 + i, 0])), put(rock, '#ffe28a', [x, 1.1, z], 0.15),
  ]),
  ...Array.from({ length: 26 }, (_, i) => { const a = i * 2.4; const r = 6 + rnd(i) * 9; const [x, z] = [Math.cos(a) * r, Math.sin(a) * r]; return Math.abs(x - PATCH.x) < 4.4 && Math.abs(z - PATCH.z) < 4.4 ? put(rock, '#c9785f', [15, -0.2, 3], 0.1) : put(rock, ['#c9785f', '#3f8f86', '#8d5a94'][i % 3], [x, 0.03, z], [0.1 + rnd(i) * 0.14, 0.09, 0.12]) }),
]
const camp = (): G[] => [
  // shelter: a round hut on feet, a door, a stripe, a lamp mast
  put(prism(1.55, 1.75, 0.28, 10), '#59616e', [0, 0.14, 5.4]), put(prism(1.32, 1.5, 1, 10), '#f4f1ea', [0, 0.76, 5.4]), put(prism(0.62, 1.32, 0.6, 10), '#f4f1ea', [0, 1.55, 5.4]), put(prism(1.46, 1.48, 0.16, 10), '#ff8a3c', [0, 0.85, 5.4]), put(prism(0.4, 0.62, 0.18, 10), '#59616e', [0, 1.92, 5.4]),
  put(block(0.95, 1.15, 0.4), '#ff8a3c', [0, 0.75, 6.72]), put(block(0.7, 0.92, 0.2), '#2b3350', [0, 0.72, 6.88]), put(prism(0.03, 0.05, 1.1, 6), '#8a93a4', [-0.35, 2.4, 5.2]), ...pair((s) => [put(block(0.14, 0.5, 0.3), '#8a93a4', [s * 1.55, 0.25, 5.4])]),
  // the printer: a platform with an arm
  put(prism(0.85, 1, 0.22, 6), '#59616e', [3.3, 0.11, 5.6]), put(prism(0.62, 0.62, 0.08, 6), '#ffb648', [3.3, 0.26, 5.6]), put(block(0.24, 1.25, 0.24), '#f4f1ea', [4.02, 0.75, 5.6]), put(block(0.95, 0.18, 0.22), '#f4f1ea', [3.62, 1.36, 5.6]), put(prism(0.12, 0.05, 0.25, 6), '#ff8a3c', [3.3, 1.18, 5.6]),
  // where the line is rolled up
  put(prism(0.42, 0.5, 0.2, 8), '#59616e', [-2.9, 0.1, 6]), put(prism(0.32, 0.32, 0.5, 8), '#f4f1ea', [-2.9, 0.5, 6], 1, [0, 0, PI / 2]), ...pair((s) => [put(prism(0.42, 0.42, 0.07, 8), '#ff8a3c', [-2.9 + s * 0.28, 0.5, 6], 1, [0, 0, PI / 2])]),
  // old stones, older than anybody
  ...pair((s) => [put(solid([[-0.32, 0, 0.32], [0.32, 0, 0.32], [-0.32, 0, -0.32], [0.32, 0, -0.32], [-s * 0.35, 2.7, 0.1], [-s * 0.65, 2.6, -0.1], [-s * 0.4, 1.4, 0.25]]), '#5b4a86', [5.6 + s * 1.15, 0, -12.4])]), put(prism(1.75, 1.95, 0.24, 6), '#4a3c70', [5.6, 0.12, -12.4]), put(solid([[-0.75, 0, 0.15], [0.75, 0, 0.15], [0, 0.5, 0], [-0.6, 0, -0.2], [0.6, 0, -0.2]]), '#7a68b0', [5.6, 2.72, -12.4]),
]
/** what the printer makes, one by one */
const solar = (): G[] => [put(prism(0.4, 0.5, 0.16, 6), '#59616e', [6.4, 0.08, 3.4]), put(prism(0.06, 0.08, 1.1, 6), '#f4f1ea', [6.4, 0.65, 3.4]), ...pair((s) => [put(block(0.95, 0.06, 1.15), '#2f4fae', [6.4 + s * 0.55, 1.25, 3.4], 1, [0.5, 0, 0]), put(block(1, 0.04, 0.07), '#ff8a3c', [6.4 + s * 0.55, 1.29, 3.4], 1, [0.5, 0, 0])])]
const rig = (): G[] => [...[0, 1, 2].map((i) => put(solid([[-0.07, 0, 0], [0.07, 0, 0], [0, 0, 0.1], [0, 1.7, -0.55], [0.05, 1.7, -0.5]]), '#f4f1ea', [-4.6 + Math.sin(i * 2.094) * 0.65, 0, 2.6 + Math.cos(i * 2.094) * 0.65], 1, [0, i * 2.094, 0])), put(prism(0.26, 0.3, 0.4, 6), '#ff8a3c', [-4.6, 1.62, 2.6]), put(rock, '#8d5a94', [-4.6, 0, 2.6], [0.5, 0.16, 0.5])]
const bit = (): G[] => [put(prism(0.1, 0.12, 0.8, 6), '#8a93a4', [0, 0.95, 0]), put(solid([[0.2, 0.55, 0], [-0.2, 0.55, 0], [0, 0.55, 0.2], [0, 0.55, -0.2], [0, 0, 0]]), '#c3ccd6', [0, 0, 0])]
const buggy = (): G[] => [
  put(hull([[0.4, 0.32, 0.75], [0.45, 0.32, -0.7], [0.36, 0.52, 0.55], [0.42, 0.5, -0.65], [0.2, 0.36, 0.95]]), '#f4f1ea'), put(block(0.96, 0.08, 1), '#ff8a3c', [0, 0.42, 0]), put(block(0.5, 0.4, 0.1), '#59616e', [0, 0.72, -0.36], 1, [-0.15, 0, 0]), put(prism(0.03, 0.03, 0.95, 6), '#8a93a4', [0.36, 0.95, -0.55]), put(plate([[0, 0], [-0.3, 0.08], [0, 0.18]], 0.02), '#ff5a4a', [0.36, 1.25, -0.55]),
  ...pair((s) => [0.55, -0.55].flatMap((z) => [put(prism(0.27, 0.27, 0.22, 8), '#2b3350', [s * 0.58, 0.27, z], 1, [0, 0, PI / 2]), put(prism(0.13, 0.13, 0.24, 6), '#ffb648', [s * 0.58, 0.27, z], 1, [0, 0, PI / 2])])), ...pair((s) => [put(block(0.14, 0.09, 0.05), '#fff2b0', [s * 0.22, 0.46, 0.84])]),
]
const ship = (): G[] => [
  put(prism(0.42, 0.5, 1.5, 8), '#f4f1ea', [0, 1.15, 0]), put(prism(0.05, 0.42, 0.85, 8), '#ff8a3c', [0, 2.3, 0]), put(prism(0.52, 0.52, 0.12, 8), '#ff8a3c', [0, 0.75, 0]), put(prism(0.2, 0.36, 0.28, 8), '#59616e', [0, 0.3, 0]), put(prism(0.17, 0.17, 0.08, 8), '#2b3350', [0, 1.5, 0.44], 1, [PI / 2, 0, 0]),
  ...[0, 1, 2].map((i) => put(solid([[-0.04, 0.95, 0.4], [0.04, 0.95, 0.4], [-0.04, 0.35, 0.45], [0.04, 0.35, 0.45], [0, 0.02, 0.92], [0, 0.4, 0.85]]), '#ff8a3c', [0, 0, 0], 1, [0, i * 2.094, 0])),
]
const PAD: [number, number] = [9.2, -2.2]
const pad = (): G[] => [put(prism(1.3, 1.45, 0.16, 8), '#59616e', [PAD[0], 0.08, PAD[1]]), put(block(0.3, 0.7, 0.3), '#f4f1ea', [7.4, 0.35, -0.9]), put(prism(0.11, 0.11, 0.08, 8), '#ff3a2c', [7.4, 0.74, -0.9])]

/** the corner of cubes */
const b = (c: string, x: number, y: number, z: number, s: number | V3 = 0.5): Geo => put(cube, c, [PATCH.x + x, y, PATCH.z + z], s)
const squares = (): G[] => {
  const out: G[] = []
  // a rim of turf blocks round the lawn
  for (let i = -8; i < 8; i++) for (const [x, z] of [[i, -8], [i, 7], [-8, i], [7, i]]) {
    const [wx, wz] = [(x + 0.5) * 0.5, (z + 0.5) * 0.5]
    if (Math.hypot(PATCH.x + wx, PATCH.z + wz) > 15.4 || (x === 7 && i > -2 && i < 3) || (z === -8 && i > 4)) continue
    out.push(b(rnd(i + x) > 0.5 ? '#8a5f3c' : '#7d5535', wx, 0.12, wz, [0.5, 0.25, 0.5]), b(rnd(i * 3 + z) > 0.5 ? '#6aa84a' : '#74b254', wx, 0.29, wz, [0.5, 0.09, 0.5]))
  }
  // a tree, five high
  for (let y = 0; y < 4; y++) out.push(b(y % 2 ? '#6e4d2c' : '#7a5633', 2.6, 0.25 + y * 0.5, 2.1))
  for (let y = 0; y < 3; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const r = y === 2 ? 1 : 2; if (Math.abs(x) > r || Math.abs(z) > r || (r === 2 && Math.abs(x) + Math.abs(z) === 4)) continue; out.push(b(['#3f7d32', '#4a8b3a', '#458436'][Math.floor(rnd(x * 7 + z * 3 + y) * 3)], 2.6 + x * 0.5, 1.75 + y * 0.5, 2.1 + z * 0.5)) }
  // a table to make things on, an oven, a bed of wheat, a door of black stone
  out.push(b('#8a5f3c', -2.75, 0.25, 1.4), b('#c79a5c', -2.75, 0.47, 1.4, [0.52, 0.08, 0.52]), b('#5a3c22', -2.6, 0.53, 1.3, [0.16, 0.05, 0.16]), b('#7d8087', -2.75, 0.25, 2.1), b('#2a2422', -2.49, 0.18, 2.1, [0.03, 0.2, 0.3]))
  for (let y = 0; y < 5; y++) for (let z = 0; z < 4; z++) if (y === 0 || y === 4 || z === 0 || z === 3) out.push(b(rnd(y * 5 + z) > 0.5 ? '#231a3a' : '#2e2350', -3.2, 0.25 + y * 0.5, -1.9 + z * 0.5))
  // where the house goes
  for (let x = 0; x < 5; x++) for (let z = 0; z < 5; z++) out.push(put(cube, (x + z) % 2 ? '#8a6a48' : '#7d5f40', [PLOT.x + (x - 2) * PLOT.s, 0.02, PLOT.z + (z - 2) * PLOT.s], [PLOT.s, 0.04, PLOT.s]))
  return out
}
const wool = (): G[] => [put(cube, '#f2efe8', [0, 0.5, 0], [0.5, 0.42, 0.75]), put(cube, '#e6c6a8', [0, 0.68, 0.46], [0.3, 0.3, 0.26]), put(cube, '#f2efe8', [0, 0.82, 0.4], [0.34, 0.12, 0.3]), ...pair((s) => [put(cube, '#1c1a20', [s * 0.09, 0.71, 0.6], [0.06, 0.06, 0.02]), put(cube, '#e6c6a8', [s * 0.15, 0.15, 0.25], [0.14, 0.3, 0.14]), put(cube, '#e6c6a8', [s * 0.15, 0.15, -0.25], [0.14, 0.3, 0.14])])]
/** he means no harm. He is only very bad at being near people */
const hisser = (): G[] => [
  put(cube, '#58a84c', [0, 0.72, 0], [0.34, 0.75, 0.2]), put(cube, '#62b655', [0, 1.32, 0], [0.46, 0.46, 0.46]), ...pair((s) => [put(cube, '#122012', [s * 0.1, 1.38, 0.235], [0.1, 0.1, 0.02]), put(cube, '#4a9440', [s * 0.1, 0.18, 0.14], [0.17, 0.36, 0.17]), put(cube, '#4a9440', [s * 0.1, 0.18, -0.14], [0.17, 0.36, 0.17]), put(cube, '#122012', [s * 0.07, 1.2, 0.235], [0.05, 0.12, 0.02])]), put(cube, '#122012', [0, 1.27, 0.235], [0.1, 0.12, 0.02]),
]
function House({ n }: { n: number }) {
  const m = useRef<THREE.InstancedMesh>(null)
  const st = useRef(n)
  const d = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => { const c = new THREE.Color(); HOUSE.forEach((h, i) => m.current?.setColorAt(i, c.set(h[3]).offsetHSL(0, 0, (rnd(i) - 0.5) * 0.05))); if (m.current?.instanceColor) m.current.instanceColor.needsUpdate = true }, [])
  useFrame((_, dt) => {
    if (!m.current) return
    st.current = n < st.current ? n : Math.min(n, st.current + dt * 14)
    HOUSE.forEach(([x, y, z], i) => {
      const u = Math.max(0, Math.min(1, st.current - i))
      d.position.set(PLOT.x + (x - 2) * PLOT.s, 0.04 + (y + 0.5) * PLOT.s + (1 - u) * 0.8, PLOT.z + (z - 2) * PLOT.s)
      d.scale.setScalar(u > 0 ? PLOT.s * (0.6 + 0.4 * u) : 1e-4)
      d.updateMatrix()
      m.current!.setMatrixAt(i, d.matrix)
    })
    m.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={m} args={[box, undefined, HOUSE.length]} castShadow receiveShadow frustumCulled={false}><meshStandardMaterial roughness={0.8} /></instancedMesh>
}

/** posts, the line between them, and the bit that runs to your back */
function Lines({ game }: { game: Game }) {
  const [rods, lamps, wire] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const { d, a, c } = useMemo(() => ({ d: new THREE.Object3D(), a: new THREE.Vector3(), c: new THREE.Vector3() }), [])
  useFrame(({ clock }) => {
    if (!rods.current || !lamps.current || !wire.current) return
    const { posts } = game.trek
    const t = clock.elapsedTime
    const link = (i: number, from: [number, number, number], to: [number, number, number]) => {
      a.set(...from); c.set(...to)
      d.position.copy(a).add(c).multiplyScalar(0.5)
      d.scale.set(1, 1, a.distanceTo(c))
      d.lookAt(c)
      d.updateMatrix()
      wire.current!.setMatrixAt(i, d.matrix)
    }
    for (let i = 0; i < POSTS; i++) {
      const p = posts[i]
      d.rotation.set(0, 0, 0)
      d.position.set(p?.[0] ?? 0, 0.4, p?.[1] ?? 0); d.scale.setScalar(p ? 1 : 1e-4); d.updateMatrix(); rods.current.setMatrixAt(i, d.matrix)
      d.position.y = 0.86; d.rotation.y = t; d.scale.setScalar(p ? 1 + Math.sin(t * 3 + i) * 0.12 : 1e-4); d.updateMatrix(); lamps.current.setMatrixAt(i, d.matrix)
      if (p) {
        // from whichever earlier end is nearest
        let [bx, bz, bd] = [0, 6.9, Math.hypot(p[0], p[1] - 6.9)]
        for (const q of posts.slice(0, i)) { const e = Math.hypot(p[0] - q[0], p[1] - q[1]); if (e < bd) [bx, bz, bd] = [q[0], q[1], e] }
        link(i, [bx, 0.8, bz], [p[0], 0.8, p[1]])
      } else { d.scale.setScalar(1e-4); d.updateMatrix(); wire.current.setMatrixAt(i, d.matrix) }
    }
    const [nx, nz] = game.trek.nearest(game.x, game.z)
    if (game.trek.linked(game.x, game.z) && nz !== 13.2 && nz !== FIELD.z) link(POSTS, [nx, 0.8, nz === 5.4 && !nx ? 6.9 : nz], [game.x - Math.sin(game.yaw) * 0.25, 0.62 + game.height, game.z - Math.cos(game.yaw) * 0.25])
    else { d.scale.setScalar(1e-4); d.updateMatrix(); wire.current.setMatrixAt(POSTS, d.matrix) }
    for (const m of [rods, lamps, wire]) m.current!.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <instancedMesh ref={rods} args={[useMemo(() => new THREE.CylinderGeometry(0.03, 0.07, 0.8, 6), []), undefined, POSTS]} castShadow frustumCulled={false}><meshStandardMaterial color="#f4f1ea" /></instancedMesh>
      <instancedMesh ref={lamps} args={[useMemo(() => new THREE.OctahedronGeometry(0.1), []), undefined, POSTS]} frustumCulled={false}><meshBasicMaterial color={[0.6, 2, 2.9]} toneMapped={false} /></instancedMesh>
      <instancedMesh ref={wire} args={[useMemo(() => new THREE.BoxGeometry(0.035, 0.035, 1), []), undefined, POSTS + 1]} frustumCulled={false}><meshBasicMaterial color={[0.45, 1.4, 2.1]} toneMapped={false} /></instancedMesh>
    </>
  )
}
const HUES: V3[] = [[2.6, 1.5, 0.3], [0.5, 2.3, 1.6], [2.3, 0.7, 2.2]]
function Ore({ game, i }: { game: Game; i: number }) {
  const g = useRef<THREE.Group>(null)
  const [x, z] = ORES[i]
  useFrame(({ clock }) => {
    if (!g.current) return
    const t = clock.elapsedTime
    const { cut, taken } = game.trek
    const since = game.trek.clock - taken[i]
    const u = cut?.i === i ? 1 - (cut.t / 1.1) * 0.75 : Math.max(0, Math.min(1, (since - REGROW + 1.2) / 1.2))
    g.current.scale.setScalar(Math.max(0.001, u))
    g.current.position.x = x + (cut?.i === i ? Math.sin(t * 60) * 0.03 : 0)
  })
  return (
    <>
      <group ref={g} position={[x, 0, z]}>
        <Lit color={HUES[i % 3]} build={() => [0, 1, 2, 3, 4].map((k) => { const h = 0.45 + rnd(i * 5 + k) * 0.55; return put(solid([[-0.15, 0, 0.1], [0.15, 0, 0.1], [0, 0, -0.16], [0.12, h * 0.75, 0.04], [-0.1, h * 0.7, 0], [0, h, 0]]), '#fff', [Math.sin(k * 1.257) * 0.24, 0, Math.cos(k * 1.257) * 0.24], 1, [Math.cos(k * 1.257) * 0.35, k, -Math.sin(k * 1.257) * 0.35]) })} />
      </group>
      <group position={[x, 0, z]}><Solid rough={0.8} build={() => [0, 1, 2, 3, 4, 5].map((k) => put(rock, ['#c9785f', '#3f8f86', '#8d5a94'][i % 3], [Math.sin(k) * 0.42, 0.05, Math.cos(k) * 0.42], [0.2, 0.13, 0.17]))} /></group>
    </>
  )
}
/** keeps time for the place: air, posts, drilling, the rover under you, the rocket */
function Clockwork({ game, kit, gauge }: { game: Game; kit: number; gauge: RefObject<HTMLElement | null> }) {
  const [car, rocket, flame, beam] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  const parked = useMemo(() => ({ x: 0, z: 0, r: 0.75 }), [])
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05)
    const k = game.trek
    k.clock += dt
    const news = game.busy ? null : k.step(dt, game.x, game.z, kit)
    if (news) game.onTrek(news)
    // the hose looks where you look
    const { dig } = k
    if (dig.on && (game.busy || k.riding || game.up)) dig.on = false
    if (dig.on && game.view !== 'classic' && game.pace < 0.3) game.yaw = game.look.yaw
    for (const p of dig.step(dt, game.x, game.z, game.yaw)) game.onDig(p)
    if (gauge.current) {
      gauge.current.style.setProperty('--air', String(k.air))
      gauge.current.classList.toggle('on', k.air < 0.995)
      gauge.current.classList.toggle('low', k.air < 0.35)
    }
    if (k.cut && (k.cut.t += dt) > 1.1) {
      k.taken[k.cut.i] = k.clock
      k.cut = null
      game.onTrek('ore')
    }
    if (beam.current) {
      beam.current.visible = !!k.cut
      if (k.cut) {
        const [x, z] = ORES[k.cut.i]
        const [fx, fy, fz] = [game.x, 0.75 + game.height, game.z]
        beam.current.position.set((x + fx) / 2, (0.3 + fy) / 2, (z + fz) / 2)
        beam.current.lookAt(x, 0.3, z)
        beam.current.scale.set(1, 1, Math.hypot(x - fx, z - fz, fy - 0.3))
      }
    }
    // the rover: under you, or where you left it
    const r = k.rover
    if (k.riding) Object.assign(r, { x: game.x, z: game.z, yaw: game.yaw })
    const spot = game.area.spots.find((s) => s.id === 'rover')
    if (spot) Object.assign(spot, k.riding ? { x: r.x, z: r.z, r: 0.05 } : { x: r.x, z: r.z, r: 1.1 }, { at: { x: r.x, z: r.z, w: 0.7, d: 0.9, h: 0.9 } })
    if (car.current) { car.current.position.set(r.x, k.riding ? Math.abs(Math.sin(k.clock * 16)) * 0.025 * game.pace : 0, r.z); car.current.rotation.y = r.yaw }
    if (kit > 2 && !k.riding) {
      Object.assign(parked, { x: r.x, z: r.z })
      if (!game.extra.includes(parked)) game.extra = [...game.extra, parked]
      const d = Math.hypot(game.x - r.x, game.z - r.z) || 1e-3
      if (d < 1.09) { const n: [number, number] = [r.x + ((game.x - r.x) / d) * 1.09, r.z + ((game.z - r.z) / d) * 1.09]; [game.x, game.z] = n }
    } else if (game.extra.includes(parked)) game.extra = game.extra.filter((e) => e !== parked)
    // up, round, and down again on its own tail
    if (k.flight >= 0) { k.flight += dt; if (k.flight > 9) { k.flight = -1; game.onTrek('down') } }
    if (rocket.current && flame.current) {
      const f = k.flight
      const y = f < 0 ? 0 : f < 1.2 ? 0 : f < 4.6 ? (f - 1.2) ** 2 * 2.6 : f < 5 ? 40 : (9 - f) ** 2 * 1.9
      rocket.current.position.set(PAD[0] + (f > 0 && f < 1.2 ? Math.sin(f * 70) * 0.03 : 0), 0.16 + y, PAD[1])
      flame.current.visible = f >= 0.3
      flame.current.scale.set(1, 1 + Math.sin(k.clock * 40) * 0.25, 1)
    }
  })
  return (
    <>
      <group ref={car} visible={kit > 2}><Solid rough={0.45} build={buggy} /></group>
      <group ref={rocket} visible={kit > 3}>
        <Solid rough={0.4} build={ship} />
        <mesh ref={flame} position={[0, -0.35, 0]} rotation={[PI, 0, 0]} visible={false}><coneGeometry args={[0.26, 1.3, 7]} /><meshBasicMaterial color={[3, 1.5, 0.4]} toneMapped={false} /></mesh>
      </group>
      <mesh ref={beam} visible={false}><boxGeometry args={[0.06, 0.06, 1]} /><meshBasicMaterial color={[0.6, 2.2, 3]} toneMapped={false} /></mesh>
    </>
  )
}
export default function Planet({ game, kit, cubes, gauge }: { game: Game; kit: number; cubes: number; gauge: RefObject<HTMLElement | null> }) {
  const map = useMemo(ground, [])
  const ball = useMemo(globe, [])
  const dome = useMemo(sky, [])
  useEffect(() => {
    for (const [id, need] of [['rover', 3], ['launch', 4]] as const) if (kit < need) game.gone.add(id); else game.gone.delete(id)
  }, [game, kit])
  useEffect(() => () => {
    // leaving: the line is rolled up, and you are on foot again
    game.trek.riding = false
    game.trek.posts = []
    game.trek.cut = null
    game.trek.dig.on = game.trek.dig.geared = false
  }, [game])
  return (
    <>
      <mesh geometry={dome}><meshBasicMaterial vertexColors side={THREE.BackSide} toneMapped={false} depthWrite={false} /></mesh>
      {/* a neighbour with a ring, and two small moons */}
      <group position={[-25, 19, -46]} scale={0.74} rotation={[0.35, 0, 0.3]}>
        <mesh><icosahedronGeometry args={[9, 2]} /><meshStandardMaterial color="#7fc7c9" flatShading roughness={1} emissive="#2f5f78" emissiveIntensity={0.6} /></mesh>
        <mesh rotation={flat}><ringGeometry args={[11.5, 16.5, 40]} /><meshBasicMaterial color="#ffd9b0" transparent opacity={0.6} side={THREE.DoubleSide} /></mesh>
      </group>
      <mesh position={[27, 24, -43]} scale={0.7}><icosahedronGeometry args={[3, 1]} /><meshStandardMaterial color="#f6c3a2" flatShading emissive="#8d5a70" emissiveIntensity={0.5} /></mesh>
      <mesh geometry={ball} position={[0, -0.02, 0]}><meshStandardMaterial vertexColors flatShading roughness={0.95} /></mesh>
      <mesh rotation={flat} position={[0, 0.006, 0]} receiveShadow><circleGeometry args={[16, 48]} /><meshStandardMaterial map={map} roughness={0.95} /></mesh>
      <Solid rough={0.95} build={land} />
      <Solid rough={0.5} build={camp} />
      <Solid rough={1} build={squares} />
      <House n={cubes} />
      {cubes >= HOUSE.length && <Lit color={[2.8, 1.8, 0.7]} build={() => [put(cube, '#fff', [PLOT.x + 0.52, 1.05, PLOT.z + 1.42], [0.1, 0.2, 0.1])]} />}
      {kit > 0 && <Solid rough={0.35} metal={0.15} build={solar} />}
      {kit > 1 && <><Solid rough={0.5} build={rig} /><Spin f={(g, t) => { g.position.set(-4.6, 0.12 + Math.abs(Math.sin(t * 2)) * 0.22, 2.6); g.rotation.y = t * 7 }}><Solid rough={0.4} metal={0.3} build={bit} /></Spin></>}
      {kit > 3 && <Solid rough={0.5} build={pad} />}
      {ORES.map((_, i) => <Ore key={i} game={game} i={i} />)}
      <Lines game={game} />
      <Dunes game={game} />
      <Clockwork game={game} kit={kit} gauge={gauge} />
      <Lit color={[2.8, 1.7, 0.6]} build={() => [put(rock, '#fff', [-0.35, 3, 5.2], 0.09), put(block(0.34, 0.2, 0.03), '#fff', [0, 0.95, 6.99])]} />
      <Lit color={[1.5, 0.8, 2.9]} build={() => [put(torus(0.72, 0.045), '#fff', [5.6, 1.55, -12.4]), put(torus(1.35, 0.03), '#fff', [5.6, 0.26, -12.4], 1, flat)]} />
      <Spin f={(g, t) => { g.position.set(5.6, 1.55, -12.4); g.rotation.set(t * 0.5, t * 0.8, 0) }}><Lit color={[1.7, 1, 3]} build={() => [put(solid([[0.2, 0, 0], [-0.2, 0, 0], [0, 0.2, 0], [0, -0.2, 0], [0, 0, 0.2], [0, 0, -0.2]]), '#fff')]} /></Spin>
      <Lit color={[1.2, 0.35, 1.9]} build={() => [put(cube, '#fff', [PATCH.x - 3.2, 1.25, PATCH.z - 1.15], [0.06, 1.5, 1])]} />
      <Spin f={(g, t) => { g.position.set(PATCH.x + 0.9, 0, PATCH.z + 1.9 + Math.sin(t * 0.35) * 0.8); g.rotation.y = Math.cos(t * 0.35) > 0 ? 0 : PI }}><Solid rough={1} build={wool} /></Spin>
      {/* he comes a little closer whenever you do, and swells */}
      <Spin f={(g, t) => { const d = Math.hypot(game.x - (PATCH.x - 1.2), game.z - (PATCH.z + 2.6)); const k = Math.max(0, 1 - d / 2.4); g.position.set(PATCH.x - 1.2, 0, PATCH.z + 2.6); g.rotation.y = d < 5 ? Math.atan2(game.x - g.position.x, game.z - g.position.z) : 0.6; g.scale.setScalar(1 + k * 0.12 * (1 + Math.sin(t * 22))) }}><Solid rough={1} build={hisser} /></Spin>
      <Gate at={[0, 0, 13.2]} color="#7fe0ff" size={0.8} />
    </>
  )
}
