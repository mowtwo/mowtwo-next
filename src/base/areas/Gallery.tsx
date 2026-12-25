import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { giantAt, maskAt, WALL } from '../gallery'
import type { Game } from '../game'
import { block, bone, hull, pair, plate, prism, rock, solid, star } from '../shape'
import { box, type G, put, Solid, torus, type V3 } from './shared'

const PI = Math.PI
/** many lights of different colours, one draw call */
function Glow({ build, gain = 2.3 }: { build: () => G[]; gain?: number }) {
  // oxlint-disable-next-line react/exhaustive-deps
  const g = useMemo(() => mergeGeometries(build()), [])
  return <mesh geometry={g}><meshBasicMaterial vertexColors color={[gain, gain, gain]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
}
const move = (gs: G[], p: V3, s: number, turn = 0) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(s, s, s)); return gs.map((g) => g.applyMatrix4(m)) }
type Made = { body: G[]; glow: G[] }

const [GOLD, SILVER, BLACK, CREAM] = ['#e8b83a', '#c4ceda', '#171b24', '#f4ead8']
const fin = (c: string, pts: [number, number][], p: V3, d = 0.05, r: V3 = [0, 0, 0]) => put(plate(pts, d), c, p, 1, r)
const both = (f: (s: 1 | -1) => G[]) => pair(f)
const disc = (c: string, r: number, d: number, p: V3, n = 12) => put(prism(r, r, d, n), c, p, 1, [PI / 2, 0, 0])
const dots = (c: string, x: number, y: number, z: number, r = 0.07) => both((s) => [disc(c, r, 0.03, [s * x, y, z], 8)])

/* ---- masks: things from around the house, about one unit tall, face to +z ---- */
const HEADS: (() => Made)[] = [
  // teapot
  () => ({ body: [put(prism(0.3, 0.46, 0.3, 10), '#4f8f9a', [0, 0.2, 0]), put(prism(0.46, 0.26, 0.42, 10), '#4f8f9a', [0, -0.16, 0]), put(prism(0.1, 0.32, 0.12, 10), '#e0a050', [0, 0.41, 0]), put(prism(0.07, 0.07, 0.1, 6), CREAM, [0, 0.52, 0]), bone('#4f8f9a', [0.36, -0.1, 0.1], [0.62, 0.22, 0.16], 0.1, 0.05), put(torus(0.2, 0.045), '#e0a050', [-0.5, 0.02, 0])], glow: dots('#ffe2a0', 0.16, 0, 0.44) }),
  // umbrella
  () => ({ body: [...Array.from({ length: 8 }, (_, i) => put(new THREE.ConeGeometry(0.66, 0.42, 2, 1, false, (i * PI) / 4, PI / 4), i % 2 ? CREAM : '#c0506a', [0, 0.36, 0])), put(prism(0.03, 0.03, 0.26, 6), '#7a4e2c', [0, 0.64, 0]), put(prism(0.26, 0.2, 0.5, 8), '#5a4a78', [0, -0.08, 0]), bone('#7a4e2c', [0, -0.3, 0], [0, -0.56, 0], 0.04, 0.04), bone('#7a4e2c', [0, -0.56, 0], [0.14, -0.6, 0], 0.04, 0.04)], glow: dots('#9fe6ff', 0.11, 0.02, 0.24, 0.055) }),
  // street lamp
  () => ({ body: [put(prism(0.2, 0.44, 0.2, 6), '#33505a', [0, 0.46, 0]), put(prism(0.05, 0.05, 0.16, 6), '#33505a', [0, 0.62, 0]), put(prism(0.32, 0.2, 0.12, 6), '#33505a', [0, -0.42, 0]), ...Array.from({ length: 6 }, (_, i) => bone('#33505a', [Math.sin(i * 1.047) * 0.38, 0.37, Math.cos(i * 1.047) * 0.38], [Math.sin(i * 1.047) * 0.28, -0.38, Math.cos(i * 1.047) * 0.28], 0.028, 0.028)), ...both((s) => [put(block(0.13, 0.03, 0.03), BLACK, [s * 0.13, 0.04, 0.33], 1, [0, 0, s * -0.15])])], glow: [put(prism(0.33, 0.24, 0.66, 6), '#ffcf7a', [0, 0, 0])] }),
  // steamer
  () => ({ body: [...[0, 1, 2].flatMap((i) => [put(prism(0.44, 0.44, 0.24, 12), ['#d8a45c', '#e6bc78', '#d8a45c'][i], [0, -0.36 + i * 0.28, 0]), put(prism(0.46, 0.46, 0.05, 12), '#8a5a35', [0, -0.23 + i * 0.28, 0])]), put(prism(0.2, 0.46, 0.14, 12), '#e6bc78', [0, 0.45, 0]), put(torus(0.07, 0.022), '#8a5a35', [0, 0.55, 0]), ...both((s) => [put(rock, CREAM, [s * 0.16, 0.7 + s * 0.05, 0], 0.1)])], glow: both((s) => [put(block(0.17, 0.055, 0.04), '#ffb45c', [s * 0.16, -0.08, 0.43], 1, [0, s * 0.3, 0])]) }),
  // pillar box
  () => ({ body: [put(prism(0.36, 0.36, 0.86, 12), '#3f7f58', [0, -0.1, 0]), put(prism(0.24, 0.43, 0.14, 12), '#2f6345', [0, 0.4, 0]), put(prism(0.42, 0.42, 0.1, 12), '#2f6345', [0, -0.52, 0]), put(block(0.42, 0.05, 0.05), BLACK, [0, -0.12, 0.36]), fin(CREAM, [[-0.16, -0.1], [0.16, -0.1], [0.16, 0.1], [-0.16, 0.1]], [0.05, -0.14, 0.4], 0.02, [0.3, 0, 0.12])], glow: both((s) => [put(block(0.1, 0.1, 0.03), '#ffe2a0', [s * 0.15, 0.14, 0.34], 1, [0, s * 0.4, 0])]) }),
  // cactus
  () => ({ body: [put(prism(0.24, 0.34, 0.5, 8), '#5a9a5a', [0, 0.22, 0]), put(prism(0.34, 0.28, 0.4, 8), '#5a9a5a', [0, -0.22, 0]), ...both((s) => [bone('#4a8a4e', [s * 0.28, -0.05, 0], [s * 0.55, 0, 0], 0.1, 0.1), bone('#4a8a4e', [s * 0.55, 0, 0], [s * 0.57, 0.3 + s * 0.08, 0], 0.1, 0.07)]), fin('#f08ab0', star(0.2, 0.09, 6), [0.08, 0.52, 0.06], 0.06, [-0.7, 0, 0]), put(prism(0.44, 0.34, 0.2, 8), '#c8743a', [0, -0.48, 0]), ...Array.from({ length: 9 }, (_, i) => bone(CREAM, [((i % 3) - 1) * 0.2, 0.36 - Math.floor(i / 3) * 0.26, 0.26], [((i % 3) - 1) * 0.25, 0.4 - Math.floor(i / 3) * 0.26, 0.4], 0.012, 0.002))], glow: dots('#fff0a0', 0.13, 0.08, 0.32, 0.05) }),
  // whale
  () => ({ body: [put(hull([[0.36, 0.3, 0.1], [0.5, 0, 0.16], [0.42, -0.1, -0.36], [0.2, 0.36, -0.3], [0.22, 0.26, 0.42], [0.34, -0.06, 0.44]]), '#3f6fa8'), put(hull([[0.46, -0.06, 0.16], [0.36, -0.08, 0.42], [0.2, -0.36, 0.2], [0.36, -0.1, -0.3], [0.18, -0.34, -0.2]]), CREAM), ...[-2, -1, 0, 1, 2].map((k) => bone('#b8c4d0', [k * 0.09, -0.1, 0.46 - Math.abs(k) * 0.02], [k * 0.06, -0.33, 0.22], 0.014, 0.01)), ...both((s) => [bone('#9fdcff', [0, 0.36, -0.05], [s * 0.1, 0.62, -0.05], 0.04, 0.05), bone('#9fdcff', [s * 0.1, 0.62, -0.05], [s * 0.26, 0.54, -0.05], 0.05, 0.02)])], glow: both((s) => [disc('#fff4d0', 0.05, 0.03, [s * 0.34, 0.06, 0.38], 8)]) }),
  // radio
  () => ({ body: [put(block(0.96, 0.62, 0.42, 0.05), '#a8653a', [0, -0.06, 0]), put(block(0.82, 0.48, 0.03, 0.02), '#e6cfa0', [0, -0.06, 0.21]), ...[0, 1, 2, 3].map((i) => put(block(0.34, 0.025, 0.03), '#7a4e2c', [0, -0.2 - i * 0.05, 0.23])), bone(SILVER, [0.36, 0.24, -0.1], [0.6, 0.86, -0.1], 0.02, 0.012), put(torus(0.2, 0.03), '#7a4e2c', [0, 0.26, 0]), ...both((s) => [put(block(0.12, 0.08, 0.2), '#7a4e2c', [s * 0.3, -0.4, 0])])], glow: [disc('#ffb45c', 0.13, 0.04, [-0.24, 0.04, 0.23]), disc('#8fe6c0', 0.09, 0.04, [0.26, 0.04, 0.23])] }),
  // book
  () => ({ body: [...both((s) => [put(block(0.5, 0.76, 0.07), '#7a3f5a', [s * 0.25, 0, -0.02], 1, [0, s * -0.35, 0]), ...[0, 1, 2].map((k) => put(block(0.46, 0.68, 0.025), k % 2 ? '#e6dcc4' : CREAM, [s * 0.235, 0, 0.05 + k * 0.03], 1, [0, s * (-0.3 + k * 0.07), 0])), ...[0, 1, 2].map((k) => put(block(0.28 - k * 0.05, 0.022, 0.02), '#a89a80', [s * 0.25, -0.1 - k * 0.09, 0.2], 1, [0, s * -0.16, 0]))]), fin('#e8a03a', [[-0.05, 0.3], [0.05, 0.3], [0.05, -0.5], [0, -0.42], [-0.05, -0.5]], [0, 0, 0.14], 0.02)], glow: both((s) => [put(block(0.17, 0.035, 0.03), '#9fb8ff', [s * 0.24, 0.13, 0.22], 1, [0, s * -0.16, s * 0.12])]) }),
  // radish
  () => ({ body: [put(prism(0.32, 0.44, 0.24, 9), '#f0e6f0', [0, 0.2, 0]), put(prism(0.44, 0.1, 0.56, 9), '#d85a8a', [0, -0.2, 0]), bone('#d85a8a', [0, -0.46, 0], [0.06, -0.72, 0], 0.08, 0.01), ...[-2, -1, 0, 1, 2].map((k) => put(plate([[-0.03, 0], [0.03, 0], [0.12, 0.3], [0, 0.52 - Math.abs(k) * 0.05], [-0.12, 0.3]], 0.04), k % 2 ? '#4f9f4a' : '#69b84c', [k * 0.05, 0.28, 0], 1, [k * 0.15, 0, -k * 0.38]))], glow: dots('#ffffff', 0.16, 0.02, 0.4, 0.06) }),
  // fan
  () => ({ body: [put(torus(0.46, 0.035), SILVER, [0, 0.08, 0.1]), put(torus(0.28, 0.018), SILVER, [0, 0.08, 0.2]), ...Array.from({ length: 12 }, (_, i) => bone(SILVER, [Math.cos(i * 0.5236) * 0.1, 0.08 + Math.sin(i * 0.5236) * 0.1, 0.22], [Math.cos(i * 0.5236) * 0.46, 0.08 + Math.sin(i * 0.5236) * 0.46, 0.1], 0.01, 0.01)), ...[0, 1, 2, 3].map((i) => put(plate([[0.04, -0.05], [0.36, -0.14], [0.4, 0.1], [0.06, 0.07]], 0.02), '#6ab8b0', [0, 0.08, 0.04], 1, [0.25, 0, (i * PI) / 2])), bone('#e8ddc4', [0, -0.36, -0.02], [0, -0.56, -0.02], 0.07, 0.07), put(prism(0.24, 0.3, 0.08, 10), '#e8ddc4', [0, -0.6, 0])], glow: [disc('#ffd23a', 0.09, 0.05, [0, 0.08, 0.23])] }),
  // rain cloud
  () => ({ body: [...[[0, 0.1, 0, 0.36], [-0.32, 0, 0, 0.26], [0.34, 0.02, 0, 0.28], [-0.14, 0.3, -0.05, 0.24], [0.18, 0.3, -0.05, 0.26]].map(([x, y, z, r]) => put(rock, '#aebccc', [x, y, z], r)), ...[-0.3, -0.1, 0.1, 0.3].map((x, i) => put(hull([[0.03, -0.05, 0], [0.012, 0.06, 0], [0.012, -0.08, 0.02], [0.02, -0.04, -0.03]]), '#5aa8e0', [x, -0.38 - (i % 2) * 0.12, 0.05], 1.4)), ...both((s) => [put(block(0.15, 0.035, 0.04), '#5a6a80', [s * 0.15, 0.23, 0.32], 1, [0, 0, s * -0.35])])], glow: dots('#cfeaff', 0.14, 0.08, 0.34, 0.05) }),
]

/* ---- six very tall neighbours, one unit high, face to +z ---- */
const look = (c: string, x: number, y: number, z: number, r = 0.018) => dots(c, x, y, z, r)
const TALL: (() => Made)[] = [
  // the lighthouse: a striped tower with a gallery, holding a coil of rope
  () => ({ body: [...[0, 1, 2, 3].map((i) => put(prism(0.105 + (3 - i) * 0.018, 0.125 + (3 - i) * 0.018, 0.17, 10), i % 2 ? CREAM : '#3f7f9a', [0, 0.12 + i * 0.17, 0])), put(prism(0.16, 0.13, 0.03, 10), '#39465e', [0, 0.73, 0]), put(prism(0.02, 0.13, 0.11, 10), '#e0a050', [0, 0.93, 0]), ...both((s) => [bone('#3f7f9a', [s * 0.11, 0.6, 0], [s * 0.21, 0.44, 0.05], 0.03, 0.026), bone(CREAM, [s * 0.21, 0.44, 0.05], [s * 0.1, 0.35, 0.17], 0.026, 0.026)]), put(torus(0.06, 0.018), '#d8b070', [0, 0.34, 0.18]), put(prism(0.21, 0.24, 0.06, 8), '#8a8f98', [0, 0.03, 0])], glow: [put(prism(0.09, 0.09, 0.13, 10), '#ffe08a', [0, 0.81, 0])] }),
  // the hill: grass on his back and three small houses
  () => ({ body: [put(hull([[0.24, 0.1, 0.1], [0.24, 0.1, -0.12], [0.22, 0.5, 0.06], [0.12, 0.72, 0], [0.16, 0.6, -0.14], [0.2, 0.04, 0.14]]), '#8a7a68'), put(hull([[0.23, 0.55, -0.02], [0.13, 0.76, -0.02], [0.2, 0.5, -0.17], [0.1, 0.7, -0.14]]), '#69a84c'), put(hull([[0.1, 0.72, 0.1], [0.12, 0.86, 0], [0.09, 0.9, -0.05], [0.09, 0.7, 0.02], [0.05, 0.92, 0.05]]), '#8a7a68'), put(hull([[0.13, 0.88, 0], [0.05, 0.98, -0.02], [0.1, 0.9, -0.08], [0.08, 0.9, 0.07]]), '#69a84c'), ...[[-0.13, 0.76], [0.14, 0.74], [0.03, 0.99]].flatMap(([x, y], i) => [put(block(0.05, 0.05, 0.05, 0.004), CREAM, [x, y, -0.04]), put(new THREE.ConeGeometry(0.05, 0.04, 4), ['#d8573f', '#5a7fd0', '#e0a050'][i], [x, y + 0.045, -0.04], 1, [0, PI / 4, 0])]), ...both((s) => [bone('#7a6a5a', [s * 0.22, 0.52, 0], [s * 0.28, 0.22, 0.08], 0.07, 0.08)])], glow: look('#ffe2a0', 0.045, 0.82, 0.095) }),
  // the crane: a lattice neck, a cab for a face, a hook
  () => ({ body: [...both((s) => [put(block(0.11, 0.1, 0.32), '#33373f', [s * 0.14, 0.05, 0]), bone('#4a5a8a', [s * 0.13, 0.1, 0], [s * 0.06, 0.34, 0], 0.035, 0.04)]), put(block(0.3, 0.16, 0.24), '#4a5a8a', [0, 0.4, 0]), put(block(0.17, 0.15, 0.16), '#c8843a', [-0.02, 0.56, 0.05]), ...[0, 1, 2, 3].flatMap((i) => [bone('#c8843a', [0.03, 0.6 + i * 0.1, -0.05 + i * 0.05], [0.12, 0.7 + i * 0.1, 0 + i * 0.05], 0.012, 0.012), bone('#c8843a', [0.12, 0.6 + i * 0.1, -0.05 + i * 0.05], [0.03, 0.7 + i * 0.1, 0 + i * 0.05], 0.012, 0.012)]), bone(BLACK, [0.075, 1, 0.16], [0.075, 0.7, 0.24], 0.006, 0.006), put(torus(0.03, 0.01), SILVER, [0.075, 0.67, 0.24]), put(block(0.16, 0.12, 0.1), '#33373f', [0, 0.42, -0.17])], glow: look('#bff0ff', 0.04, 0.575, 0.135, 0.022).map((g) => g.translate(-0.02, 0, 0)) }),
  // the banyan: a wide crown, roots for a beard
  () => ({ body: [put(prism(0.1, 0.17, 0.5, 8), '#7a5a40', [0, 0.3, 0]), ...[0, 1, 2, 3, 4].map((i) => bone('#6a4c36', [Math.sin(i * 1.257) * 0.1, 0.14, Math.cos(i * 1.257) * 0.1], [Math.sin(i * 1.257) * 0.26, 0, Math.cos(i * 1.257) * 0.22], 0.05, 0.02)), ...[[0, 0.84, 0, 0.21], [-0.2, 0.74, 0, 0.17], [0.21, 0.75, 0.02, 0.17], [0.02, 0.72, 0.13, 0.13], [0, 0.76, -0.15, 0.17]].map(([x, y, z, r], i) => put(rock, i % 2 ? '#3f7a48' : '#4f8f52', [x, y, z], [r, r * 0.8, r])), ...[-0.27, -0.17, 0.16, 0.26].map((x) => bone('#8a6a4c', [x, 0.68, 0.06], [x * 0.95, 0.34 + Math.abs(x), 0.08], 0.01, 0.007)), ...[-1, 0, 1].map((k) => bone('#a88a68', [k * 0.035, 0.44, 0.13], [k * 0.05, 0.28, 0.17], 0.018, 0.006))], glow: look('#ffe2a0', 0.045, 0.51, 0.125) }),
  // the floe: a tilted block of ice with a scarf
  () => ({ body: [put(hull([[0.2, 0.06, 0.12], [0.2, 0.06, -0.12], [0.24, 0.4, 0.08], [0.17, 0.62, -0.08], [0.15, 0.3, 0.17]]), '#a8d8e8'), put(solid([[-0.15, 0.6, 0.1], [0.17, 0.62, 0.08], [0.15, 0.6, -0.12], [-0.14, 0.6, -0.1], [-0.05, 0.98, 0], [0.11, 0.86, 0.02], [-0.13, 0.82, 0.03]]), '#d8f2fa'), put(torus(0.15, 0.035), '#d8573f', [0, 0.6, 0], [1.1, 0.9, 1], [PI / 2, 0, 0]), put(block(0.07, 0.24, 0.03), '#d8573f', [0.1, 0.48, 0.16], 1, [0.1, 0, 0.1]), ...both((s) => [bone('#a8d8e8', [s * 0.22, 0.46, 0], [s * 0.3, 0.26, 0.07], 0.05, 0.035), put(hull([[0.07, 0.07, -0.05], [0.08, 0, -0.07], [0.08, 0, 0.1], [0.06, 0.05, 0.09]]), '#d8f2fa', [s * 0.11, 0, 0.02])])], glow: look('#4a90ff', 0.05, 0.72, 0.09) }),
  // the kite: a diamond of cloth on sticks, tails for legs
  () => ({ body: [fin('#e0a050', [[0, 0.34], [0.26, 0.04], [0, 0.04]], [0, 0.62, 0], 0.015), fin('#5a7fd0', [[0, 0.34], [-0.26, 0.04], [0, 0.04]], [0, 0.62, 0], 0.015), fin('#c0506a', [[0, 0.04], [0.26, 0.04], [0, -0.32]], [0, 0.62, 0], 0.015), fin('#4fa08a', [[0, 0.04], [-0.26, 0.04], [0, -0.32]], [0, 0.62, 0], 0.015), bone('#7a4e2c', [0, 0.97, -0.015], [0, 0.28, -0.015], 0.01, 0.01), bone('#7a4e2c', [-0.27, 0.66, -0.015], [0.27, 0.66, -0.015], 0.01, 0.01), ...both((s) => [bone(CREAM, [0, 0.3, 0], [s * 0.09, 0.16, 0.03], 0.008, 0.008), bone(CREAM, [s * 0.09, 0.16, 0.03], [s * 0.05, 0.03, 0], 0.008, 0.008), ...[0.24, 0.16, 0.08].map((y, i) => fin(['#c0506a', '#e0a050', '#5a7fd0'][i], [[-0.05, 0.025], [0, 0], [0.05, 0.025], [0.05, -0.025], [0, 0], [-0.05, -0.025]], [s * (0.05 + (i === 1 ? 0.04 : 0)), y, 0.02], 0.012)), bone('#7a4e2c', [s * 0.26, 0.66, 0], [s * 0.32, 0.5, 0.06], 0.012, 0.012)])], glow: look('#fff4d0', 0.06, 0.74, 0.02, 0.022) }),
]

/* ---- five carts from the breakfast market, and the big cook they make ---- */
const wheel = (x: number, y: number, z: number, r = 0.075) => [put(prism(r, r, 0.05, 10), '#6a4630', [x, y, z], 1, [0, 0, PI / 2]), put(prism(r * 0.4, r * 0.4, 0.07, 6), GOLD, [x, y, z], 1, [0, 0, PI / 2])]
type Part = { stand: V3; park: V3; roll: V3; body: () => G[]; glow: () => G[] }
/** a churn of soy milk to stand on */
const churn = (s: 1 | -1, c: string): Part => ({
  stand: [s * 0.22, 0.42, 0], park: [s * 0.62, 0.21, 0.42], roll: [-PI / 2, 0, 0],
  body: () => [put(prism(0.12, 0.17, 0.5, 10), c, [0, 0.06, 0]), ...[-0.1, 0.18].map((y) => put(torus(0.155, 0.018), SILVER, [0, y, 0], 1, [PI / 2, 0, 0])), put(prism(0.09, 0.12, 0.1, 10), SILVER, [0, 0.34, 0]), put(prism(0.2, 0.23, 0.14, 10), '#6a4630', [0, -0.34, 0.04]), ...[-0.16, 0.16].flatMap((y) => [...wheel(-0.17, y, -0.1), ...wheel(0.17, y, -0.1)])],
  glow: () => [put(prism(0.05, 0.05, 0.02, 8), '#fff0c8', [0, 0.06, 0.15], 1, [PI / 2, 0, 0])],
})
const PARTS: Part[] = [
  churn(1, '#e8ddc4'), churn(-1, '#b8cfc0'),
  {
    // the steamer cart: three drawers of buns, and a pot with a lid for a head
    stand: [0, 1.06, 0], park: [0, 0.3, -0.1], roll: [-PI / 2, 0, 0],
    body: () => [put(block(0.62, 0.52, 0.42, 0.04), '#c8844a', [0, 0.04, 0]), ...[0, 1, 2].flatMap((i) => [put(block(0.5, 0.13, 0.05), '#e6bc78', [0, 0.2 - i * 0.16, 0.21]), put(prism(0.022, 0.022, 0.05, 6), '#6a4630', [0, 0.2 - i * 0.16, 0.25], 1, [PI / 2, 0, 0])]), ...Array.from({ length: 5 }, (_, i) => put(block(0.15, 0.05, 0.62, 0.01), i % 2 ? CREAM : '#4f8f7a', [-0.3 + i * 0.15, 0.36, 0])), put(prism(0.2, 0.16, 0.22, 10), '#4a5560', [0, 0.52, 0]), put(prism(0.08, 0.23, 0.08, 10), '#6a7684', [0, 0.67, 0]), put(prism(0.035, 0.035, 0.06, 6), GOLD, [0, 0.74, 0]), ...both((s) => [bone('#4a5560', [s * 0.19, 0.55, 0], [s * 0.28, 0.58, 0], 0.025, 0.025)])],
    glow: () => both((s) => [put(prism(0.035, 0.035, 0.02, 8), '#ffb45c', [s * 0.075, 0.54, 0.19], 1, [PI / 2, 0, 0])]),
  },
  // one arm has the wok, the other the long ladle
  ...([[1, '#4f8f7a'], [-1, '#8a5a78']] as [1 | -1, string][]).map(([s, c]): Part => ({
    stand: [s * 0.52, 1.06, 0], park: [s * 0.62, 0.17, -0.5], roll: [-PI / 2, 0, 0],
    body: () => [put(prism(0.15, 0.15, 0.24, 8), c, [0, 0.2, 0], 1, [0, 0, PI / 2]), bone(c, [0, 0.16, 0], [s * 0.04, -0.2, 0.02], 0.09, 0.075), put(prism(0.09, 0.09, 0.14, 8), '#e6bc78', [s * 0.04, -0.28, 0.02]), ...(s > 0 ? [put(prism(0.3, 0.14, 0.12, 12), '#33373f', [0.16, -0.26, 0.04], 1, [0, 0, -PI / 2]), bone('#6a4630', [0.12, -0.28, 0.3], [0.12, -0.28, 0.5], 0.025, 0.025)] : [bone('#6a4630', [-0.04, -0.3, 0.02], [-0.04, -0.3, 0.52], 0.022, 0.022), put(prism(0.1, 0.05, 0.08, 8), SILVER, [-0.04, -0.3, 0.58], 1, [0.5, 0, 0])]), ...[-0.14, 0.14].flatMap((y) => wheel(0, y, -0.13, 0.055))],
    glow: () => [put(prism(0.04, 0.04, 0.02, 8), '#fff0c8', [s * 0.13, 0.2, 0], 1, [0, 0, PI / 2])],
  })),
]
export const DAIS: V3 = [7.4, 0, 5.4]
function Five({ game }: { game: Game }) {
  const parts = useRef<(THREE.Group | null)[]>([])
  const [ring, all] = [useRef<THREE.Mesh>(null), useRef<THREE.Group>(null)]
  const v = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), q: new THREE.Quaternion(), r: new THREE.Quaternion() }), [])
  const flash = useRef(0)
  useFrame(({ clock }, dt) => {
    const c = game.combine
    const n = c.step(Math.min(dt, 0.05))
    if (n) {
      flash.current = n === 'done' ? 1.6 : 0.8
      game.onLock(n)
    }
    flash.current = Math.max(0, flash.current - dt * 1.8)
    PARTS.forEach((p, i) => {
      const g = parts.current[i]
      if (!g) return
      const u = c.part(i)
      g.position.lerpVectors(v.a.set(...p.park), v.b.set(...p.stand), u)
      g.position.y += Math.sin(u * PI) * 0.5
      g.position.z += Math.sin(u * PI) * 0.25
      g.quaternion.slerpQuaternions(v.q.setFromEuler(new THREE.Euler(...p.roll)), v.r.identity(), u)
    })
    if (all.current) all.current.rotation.y = -0.75 + (c.k >= 1 ? Math.sin(clock.elapsedTime * 0.7) * 0.25 : 0)
    if (ring.current) {
      ring.current.scale.setScalar(1 + (1.6 - Math.min(1.6, flash.current)) * 0.12)
      ;(ring.current.material as THREE.MeshBasicMaterial).color.setRGB(0.4 + flash.current * 2, 1 + flash.current * 1.4, 1.3 + flash.current)
    }
  })
  return (
    <group position={DAIS}>
      <Solid rough={0.35} metal={0.35} build={() => [put(prism(1, 1.08, 0.1, 16), '#d9d2bf', [0, 0.05, 0]), put(prism(0.9, 0.9, 0.03, 16), '#2b5f70', [0, 0.11, 0])]} />
      <mesh ref={ring} rotation={[-PI / 2, 0, 0]} position={[0, 0.135, 0]}><ringGeometry args={[0.8, 0.84, 16]} /><meshBasicMaterial toneMapped={false} side={THREE.DoubleSide} /></mesh>
      <group ref={all} position={[0, 0.12, 0]}>
        {PARTS.map((p, i) => (
          <group key={i} ref={(o) => void (parts.current[i] = o)}>
            <Solid rough={0.35} metal={0.2} build={p.body} />
            <Glow gain={1.9} build={p.glow} />
          </group>
        ))}
      </group>
    </group>
  )
}

/** the wall itself: tall people below, faces above */
export default function Gallery({ game }: { game: Game }) {
  const made = useMemo(() => {
    const body: G[] = []
    const glow: G[] = []
    const add = (m: Made, p: V3, s: number, turn = 0) => { body.push(...move(m.body, p, s, turn)); glow.push(...move(m.glow, p, s, turn)) }
    TALL.forEach((f, i) => { const [x, y] = giantAt(i); add(f(), [x, y + 0.05, 0.12], 0.66, 0) })
    HEADS.forEach((f, i) => { const [x, y] = maskAt(i); add(f(), [x, y + 0.2, 0.1], 0.3, 0) })
    return { body, glow }
  }, [])
  return (
    <>
      <group position={[WALL.x, 0, WALL.z]} rotation={[0, -PI / 2, 0]}>
        <Solid
          rough={0.4}
          metal={0.25}
          build={() => [
            put(box, '#d9d2bf', [0, 0.36, 0], [4.4, 0.72, 0.8]), put(box, '#8e8778', [0, 0.36, 0.41], [4.1, 0.46, 0.03]), put(box, '#1d2436', [0, 1.78, -0.31], [4.4, 2.12, 0.2]),
            ...[0.75, 1.83, 2.33, 2.86].map((y, i) => put(box, i === 3 ? '#d9d2bf' : '#39465e', [0, y, i ? -0.06 : 0], [4.4, i === 3 ? 0.1 : 0.05, i ? 0.62 : 0.8])), ...[-2.2, 2.2].map((x) => put(box, '#d9d2bf', [x, 1.44, -0.06], [0.09, 2.88, 0.66])),
            ...[0, 1, 2, 3, 4, 5].map((i) => put(prism(0.2, 0.23, 0.06, 8), '#5f689a', [giantAt(i)[0], 0.8, 0.12])),
          ]}
        />
        <Solid rough={0.32} metal={0.2} build={() => made.body} />
        <Glow gain={1.5} build={() => made.glow} />
        <Glow gain={2} build={() => [1.8, 2.3, 2.8].map((y) => put(box, '#bfe6ff', [0, y, 0.2], [4.2, 0.02, 0.04]))} />
      </group>
      <pointLight position={[7.9, 2.3, 2.7]} color="#ffe6c4" intensity={11} distance={5} />
      <Five game={game} />
    </>
  )
}
