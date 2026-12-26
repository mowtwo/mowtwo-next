import { useFrame } from '@react-three/fiber'
import { type ReactNode, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import { air } from '../air'
import type { Game } from '../game'
import { FLOWERS, FOLK, GOLD, HILL, POND, SINGERS, TREES } from '../gold'
import { block, bone, hull, pair, prism, rock } from '../shape'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { type G, Gate, painted, put, Spin, torus, type V3 } from './shared'
import { Falling, Open, Sky } from './sky'

/**
 * Yellow Town: the yellow ones off the Chinese internet, all in one place. Unlike the rest of the
 * base they are soft and round, because that is what makes them who they are.
 */
const PI = Math.PI
const orb = new THREE.SphereGeometry(1, 20, 14)
const o = (c: string, p: V3, s: V3 | number, r?: V3) => put(orb, c, p, s, r)
/** a soft limb */
const limb = (c: string, a: V3, b: V3, r: number): G => {
  const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)]
  const d = q.clone().sub(p)
  const g = new THREE.CapsuleGeometry(r, d.length(), 5, 12).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))
  return put(g, c, p.add(q).multiplyScalar(0.5).toArray() as V3)
}
/** like the base's own Solid, but plush: no metal in it, and the light goes a little way in */
function Solid({ build, rough = 0.7 }: { build: () => G[]; rough?: number }) {
  // oxlint-disable-next-line react/exhaustive-deps
  const g = useMemo(() => mergeGeometries(build()), [])
  return <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={Math.max(0.42, rough)} metalness={0} envMapIntensity={1.5} side={THREE.DoubleSide} /></mesh>
}
const INK = '#1d1614'
const Y = '#ffc227'
/** a wide open laugh: dark inside, teeth above, tongue below */
const laugh = (p: V3, w: number, h: number, d: number, tilt = 0): G[] => {
  const g = [o('#4a1518', [0, 0, 0], [w, h, d]), o('#fffaf0', [0, h * 0.62, d * 0.3], [w * 0.72, h * 0.2, d * 0.6]), o('#ee6a78', [0, -h * 0.5, d * 0.35], [w * 0.6, h * 0.36, d * 0.62])]
  return g.map((q) => q.rotateX(tilt).translate(...p))
}
const dot = (x: number, y: number, z: number, r: number, gleam = true): G[] => pair((s) => [o(INK, [s * x, y, z], [r, r * 1.15, r * 0.5]), ...(gleam ? [o('#ffffff', [s * x + r * 0.3, y + r * 0.4, z + r * 0.4], r * 0.3)] : [])])

const milk = (): G[] => [
  put(new THREE.LatheGeometry([[0, 0], [0.4, 0.03], [0.62, 0.2], [0.735, 0.48], [0.74, 0.76], [0.67, 1.08], [0.615, 1.34], [0.6, 1.58], [0.53, 1.82], [0.38, 2], [0.19, 2.09], [0, 2.11]].map(([a, b]) => new THREE.Vector2(a, b)), 28), Y, [0, 0, 0], [1, 1, 0.92]), o('#fff0b8', [0, 0.68, 0.26], [0.52, 0.54, 0.47]),
  ...pair((s) => [o(Y, [s * 0.36, 0.14, 0.14], [0.27, 0.16, 0.34]), o(INK, [s * 0.25, 1.62, 0.5], [0.105, 0.042, 0.05], [0, s * 0.45, s * 0.32]), o('#ffab3a', [s * 0.4, 1.42, 0.41], [0.1, 0.06, 0.04], [0, s * 0.7, 0])]),
  o('#4a1518', [-0.02, 1.36, 0.555], [0.12, 0.06, 0.05]), limb(Y, [0.52, 1, 0.2], [0.44, 0.92, 0.6], 0.15), limb(Y, [0.44, 0.92, 0.6], [0.12, 1.24, 0.64], 0.12), o(Y, [0.08, 1.29, 0.66], [0.13, 0.11, 0.1]),
  limb(Y, [-0.56, 1, 0.1], [-0.72, 0.62, 0.28], 0.15), ...[0, 1, 2, 3].map((i) => o(Y, [0, 0.42 - i * 0.05 + i * i * 0.035, -0.6 - i * 0.2], 0.27 - i * 0.055)),
  ...[0, 1, 2].map((i) => o('#ff9d2a', [0, 1.95 - i * 0.36, -0.32 - i * 0.14], [0.06, 0.13, 0.13])),
]
const N = '#ddd05e'
const PAW = '#4d4b46'
const frog = (): G[] => [
  o(N, [0, 0.8, -0.12], [0.68, 0.62, 0.6]), o(N, [0, 1.15, 0.05], [0.6, 0.56, 0.54]), o(N, [0, 1.55, 0.34], [0.47, 0.5, 0.46]), o('#ece39a', [0, 0.86, 0.24], [0.5, 0.46, 0.34]),
  ...pair((s) => [limb(N, [s * 0.32, 0.6, -0.1], [s * 0.38, 0.14, -0.02], 0.22), o(PAW, [s * 0.4, 0.09, 0.12], [0.2, 0.09, 0.28]), limb(N, [s * 0.52, 1.24, 0.12], [s * 0.66, 0.92, 0.42], 0.14), limb(N, [s * 0.66, 0.92, 0.42], [s * 0.3, 0.84, 0.64], 0.12), o(PAW, [s * 0.18, 0.84, 0.66], [0.2, 0.12, 0.1]), o(INK, [s * 0.2, 1.79, 0.68], [0.12, 0.028, 0.04], [0.3, s * 0.4, s * -0.35])]),
  ...laugh([0, 1.46, 0.72], 0.3, 0.24, 0.12, -0.12),
]
/** the thin one: all head and jaw */
const thin = (): G[] => [
  o('#f5a52c', [0, 1.52, -0.02], [0.42, 0.38, 0.4]), o('#f5a52c', [0, 1.33, 0.42], [0.36, 0.25, 0.44]), o('#e2922a', [0, 1.13, 0.32], [0.31, 0.13, 0.42]), o('#5a2418', [0, 1.175, 0.5], [0.315, 0.02, 0.33]),
  ...pair((s) => [o('#ffffff', [s * 0.33, 1.62, 0.2], [0.07, 0.15, 0.13]), o('#2fa866', [s * 0.36, 1.61, 0.25], [0.055, 0.115, 0.1]), o(INK, [s * 0.38, 1.61, 0.3], [0.045, 0.06, 0.055]), ...[0.42, 0.6, 0.76].map((z, i) => bone('#fffaf0', [s * (0.31 - i * 0.055), 1.2, z], [s * (0.3 - i * 0.055), 1.08, z + 0.01], 0.04, 0.004)), o('#6a3c14', [s * 0.09, 1.45, 0.79], 0.022),
    limb('#f5a52c', [s * 0.3, 0.86, 0.05], [s * 0.46, 0.6, 0.3], 0.085), ...[-1, 0, 1].map((k) => bone('#fffaf0', [s * 0.46 + k * 0.06, 0.58, 0.32], [s * 0.47 + k * 0.09, 0.5, 0.47], 0.035, 0.004)), limb('#f5a52c', [s * 0.2, 0.4, 0], [s * 0.26, 0.12, 0.02], 0.14), o('#f5a52c', [s * 0.27, 0.08, 0.13], [0.16, 0.09, 0.26]), ...[-1, 0, 1].map((k) => bone('#fffaf0', [s * 0.27 + k * 0.09, 0.06, 0.32], [s * 0.27 + k * 0.1, 0.03, 0.44], 0.035, 0.004))]),
  o('#f5a52c', [0, 0.62, 0], [0.32, 0.4, 0.28]), o('#f8cf7e', [0, 0.6, 0.1], [0.24, 0.32, 0.21]), bone('#f5a52c', [0, 0.42, -0.15], [0, 0.2, -0.75], 0.16, 0.03),
]
/** a delivery kangaroo, or as much of it as gets over the top */
const roo = (): G[] => [
  o('#ffcf2e', [0, 0.2, 0], [0.2, 0.22, 0.18]), o('#ffcf2e', [0, 0.52, 0.02], [0.25, 0.23, 0.23]), o('#ffe89a', [0, 0.45, 0.2], [0.12, 0.09, 0.1]), o(INK, [0, 0.5, 0.29], [0.045, 0.03, 0.03]), ...dot(0.11, 0.58, 0.21, 0.035),
  ...pair((s) => [limb('#ffcf2e', [s * 0.12, 0.7, 0], [s * 0.22, 1.05, -0.02], 0.065), limb('#5a3f1c', [s * 0.14, 0.78, 0.05], [s * 0.21, 1.0, 0.04], 0.03), o('#ffcf2e', [s * 0.17, 0.08, 0.16], [0.07, 0.06, 0.08])]),
]
const cow = (): G[] => [
  o('#c07a22', [0, 0.72, -0.05], [0.72, 0.74, 0.58]), o('#c07a22', [0, 1.2, 0], [0.55, 0.5, 0.46]), o('#cf8a2c', [0, 1.72, 0.05], [0.42, 0.42, 0.4]), o('#e8b48a', [0, 1.5, 0.36], [0.36, 0.22, 0.24]),
  // the lips do most of the talking
  o('#d9808a', [0, 1.42, 0.54], [0.27, 0.075, 0.1]), o('#d9808a', [0, 1.33, 0.52], [0.23, 0.07, 0.1]), o('#5a2c30', [0, 1.375, 0.58], [0.22, 0.012, 0.06]), ...pair((s) => [o('#6a3c2c', [s * 0.12, 1.58, 0.57], [0.045, 0.03, 0.03]), bone('#3a332e', [s * 0.26, 2.02, 0], [s * 0.58, 2.14, 0], 0.11, 0.085), bone('#3a332e', [s * 0.58, 2.12, 0], [s * 0.62, 2.5, 0.06], 0.085, 0.01), o('#c07a22', [s * 0.52, 1.8, -0.02], [0.2, 0.09, 0.08], [0, 0, s * -0.3]),
    bone('#4a2c12', [s * 0.08, 1.96, 0.42], [s * 0.34, 2.0, 0.32], 0.05, 0.035), o('#ffffff', [s * 0.19, 1.83, 0.38], [0.11, 0.075, 0.06]), o('#b06a1c', [s * 0.19, 1.88, 0.4], [0.125, 0.05, 0.07]), limb('#c07a22', [s * 0.56, 1.15, 0.12], [s * 0.6, 0.78, 0.42], 0.15), limb('#c07a22', [s * 0.6, 0.78, 0.42], [s * -0.1, 0.86, 0.62], 0.13), o('#3a332e', [s * 0.4, 0.06, 0.12], [0.24, 0.1, 0.3])]),
]
const glance = (): G[] => pair((s) => [o(INK, [s * 0.19, 1.815, 0.435], [0.045, 0.05, 0.02])])
const calf = (): G[] => [
  o('#f08a34', [0, 0.52, -0.05], [0.36, 0.4, 0.34]), o('#f59a44', [0, 1.02, 0.03], [0.38, 0.36, 0.34]), o('#ffd9b0', [0, 0.9, 0.28], [0.24, 0.15, 0.14]), ...laugh([0, 0.86, 0.38], 0.12, 0.09, 0.06), ...dot(0.17, 1.1, 0.31, 0.055),
  ...pair((s) => [bone('#f4ead8', [s * 0.18, 1.3, 0.02], [s * 0.24, 1.46, 0.02], 0.06, 0.02), o('#f08a34', [s * 0.42, 1.08, 0], [0.15, 0.07, 0.06], [0, 0, s * -0.3]), limb('#f08a34', [s * 0.28, 0.66, 0.05], [s * 0.5, 0.92, 0.18], 0.08), o('#5a3a24', [s * 0.18, 0.08, 0.04], [0.13, 0.09, 0.17])]),
]
const worm = (): G[] => [
  // the grate it came up through
  put(torus(0.62, 0.07), '#6c727c', [0, 0.05, 0], 1, [PI / 2, 0, 0]), ...[-1, 0, 1].map((i) => put(block(1.1, 0.05, 0.08), '#6c727c', [0, 0.04, i * 0.28])),
  ...Array.from({ length: 6 }, (_, i) => o(i % 2 ? '#e8a21c' : '#f8bc2a', [Math.sin(i * 0.5) * 0.12, 0.2 - i * 0.004, -0.2 - i * 0.2], [0.29 - i * 0.032, 0.27 - i * 0.03, 0.17])),
  o('#f8bc2a', [0, 0.45, 0], [0.34, 0.45, 0.32]), o('#f8bc2a', [0, 0.95, 0.02], [0.36, 0.46, 0.34]), ...laugh([0, 0.72, 0.28], 0.27, 0.29, 0.12, -0.1), o('#ff8a2a', [0, 1.05, 0.38], 0.05),
  ...pair((s) => [o('#ffffff', [s * 0.12, 1.24, 0.24], [0.11, 0.14, 0.09]), o(INK, [s * 0.09, 1.23, 0.32], 0.035)]), limb('#e8a21c', [0, 1.38, 0], [0.14, 1.62, 0.02], 0.025), o('#ff8a2a', [0.16, 1.66, 0.02], 0.065),
]
const CREAM = '#fbf0c0'
const yaha = (): G[] => [
  o(CREAM, [0, 0.42, 0], [0.42, 0.42, 0.36]), o(CREAM, [0, 1.0, 0.02], [0.55, 0.47, 0.46]), ...dot(0.17, 1.06, 0.45, 0.055), o('#e88a94', [0, 0.95, 0.475], [0.03, 0.02, 0.02]),
  ...pair((s) => [limb(CREAM, [s * 0.17, 1.4, 0], [s * 0.2, 1.98, -0.02], 0.12), limb('#f4a8b4', [s * 0.17, 1.46, 0.08], [s * 0.2, 1.92, 0.06], 0.065), o('#f6a0a8', [s * 0.34, 0.93, 0.38], [0.09, 0.05, 0.03], [0, s * 0.6, 0]), o(INK, [s * 0.17, 1.2, 0.42], [0.06, 0.016, 0.02], [0, 0, s * 0.35]), o(CREAM, [s * 0.18, 0.05, 0.1], [0.13, 0.08, 0.17]), limb(CREAM, [s * 0.38, 0.6, 0.1], [s * -0.05, 0.52 + s * 0.04, 0.42], 0.085)]),
  ...laugh([0, 0.84, 0.44], 0.09, 0.075, 0.05), o(CREAM, [0, 0.4, -0.36], 0.11),
]
const SKIN = '#f6c84e'
const bro = (): G[] => [
  // from the neck down he has clearly been busy
  put(hull([[0.62, 1.62, 0.02], [0.6, 1.45, 0.26], [0.36, 0.95, 0.2], [0.36, 0.95, -0.16], [0.55, 1.6, -0.22], [0.2, 1.74, 0]]), SKIN), ...pair((s) => [o(SKIN, [s * 0.24, 1.45, 0.24], [0.25, 0.17, 0.12]), ...[0, 1, 2].map((i) => o('#eab83c', [s * 0.11, 1.22 - i * 0.12, 0.235], [0.1, 0.05, 0.05])), o(SKIN, [s * 0.62, 1.55, 0], [0.22, 0.2, 0.2]), limb(SKIN, [s * 0.2, 0.75, 0], [s * 0.24, 0.12, 0], 0.17), o('#e8872e', [s * 0.25, 0.06, 0.08], [0.15, 0.07, 0.24])]),
  put(prism(0.38, 0.4, 0.34, 8), '#d8452e', [0, 0.82, 0.02], [1, 1, 0.75]), limb(SKIN, [-0.62, 1.52, 0], [-0.84, 1.1, 0.1], 0.14), limb(SKIN, [-0.84, 1.1, 0.1], [-0.42, 0.98, 0.26], 0.11), limb(SKIN, [0.66, 1.56, 0], [1.24, 1.66, 0.12], 0.135),
  ...parrot([0, 1.98, 0.02], 1),
]
/** a round head with round red cheeks and nothing behind the eyes */
function parrot([x, y, z]: V3, k: number): G[] {
  return [
    o('#ffd840', [0, 0, 0], [0.31, 0.32, 0.29]), ...[-1, 0, 1].map((i) => limb('#ffd840', [i * 0.05, 0.27, 0], [i * 0.13, 0.42, -0.03], 0.035)), o('#f08a3a', [0, -0.05, 0.3], [0.09, 0.075, 0.08]), o('#c86420', [0, -0.1, 0.29], [0.055, 0.04, 0.06]),
    ...pair((s) => [o('#f04a3a', [s * 0.21, -0.06, 0.2], [0.085, 0.085, 0.05], [0, s * 0.8, 0]), o('#ffffff', [s * 0.12, 0.08, 0.255], [0.065, 0.075, 0.04]), o(INK, [s * 0.115, 0.075, 0.285], 0.03)]),
  ].map((g) => g.scale(k, k, k).translate(x, y, z))
}
const little = (): G[] => [...parrot([0, -0.3, 0], 0.72), o('#ffe066', [0, -0.62, 0], [0.17, 0.22, 0.15]), ...pair((s) => [o('#ffd02e', [s * 0.17, -0.6, 0], [0.05, 0.14, 0.09], [0, 0, s * 0.3]), limb('#f08a3a', [s * 0.07, -0.8, 0], [s * 0.08, -0.92, 0.03], 0.02)])]
const SHIBA = '#dba248'
const shibaHead = (y: number, z: number, k: number, sad: boolean): G[] => [
  o(SHIBA, [0, 0, 0], [0.33, 0.3, 0.3]), o('#fdf0d4', [0, -0.09, 0.17], [0.22, 0.17, 0.2]), o(SHIBA, [0, -0.02, 0.24], [0.1, 0.08, 0.16]), o(INK, [0, 0.0, 0.39], [0.05, 0.035, 0.03]), o('#7a4a34', [0, -0.12, 0.355], [0.09, 0.012, 0.03]),
  ...pair((s) => [bone(SHIBA, [s * 0.2, 0.2, -0.02], sad ? [s * 0.4, 0.24, -0.16] : [s * 0.25, 0.48, 0], 0.11, 0.02), o('#fdf0d4', [s * 0.13, 0.17, 0.24], [0.06, 0.03, 0.03]), o('#ffffff', [s * 0.13, 0.075, 0.265], [0.055, 0.04, 0.025]), o(INK, [s * 0.13 + (sad ? 0 : 0.022), 0.07, 0.285], 0.03)]),
].map((g) => g.scale(k, k, k).translate(0, y, z))
const dogThen = (): G[] => [
  put(hull([[0.56, 1.5, 0], [0.5, 1.3, 0.28], [0.32, 0.8, 0.2], [0.32, 0.8, -0.18], [0.5, 1.48, -0.24]]), SHIBA), ...pair((s) => [o('#fdf0d4', [s * 0.22, 1.32, 0.23], [0.23, 0.16, 0.12]), ...[0, 1, 2].map((i) => o('#f3e2bc', [s * 0.1, 1.1 - i * 0.11, 0.21], [0.09, 0.05, 0.05])), o(SHIBA, [s * 0.6, 1.42, 0], 0.21), limb(SHIBA, [s * 0.62, 1.36, 0], [s * 0.82, 0.98, 0.12], 0.14), limb(SHIBA, [s * 0.82, 0.98, 0.12], [s * 0.42, 0.8, 0.28], 0.11), limb(SHIBA, [s * 0.2, 0.7, 0], [s * 0.26, 0.14, 0], 0.17), o('#fdf0d4', [s * 0.26, 0.07, 0.08], [0.15, 0.08, 0.22])]),
  ...shibaHead(1.86, 0.06, 1, false),
]
const dogNow = (): G[] => [
  o(SHIBA, [0, 0.36, -0.06], [0.28, 0.34, 0.3]), o('#fdf0d4', [0, 0.36, 0.1], [0.19, 0.27, 0.18]), ...pair((s) => [limb(SHIBA, [s * 0.13, 0.36, 0.16], [s * 0.12, 0.08, 0.24], 0.06), o(SHIBA, [s * 0.24, 0.12, 0.04], [0.12, 0.12, 0.2])]), ...shibaHead(0.84, 0.08, 0.82, true),
  // the bench in between
  put(block(0.9, 0.08, 0.5), '#8a6a4a', [0, 0, -0.02]),
]
const bear = (): G[] => [
  // a wing chair, a good one
  put(block(1.5, 0.45, 1.1), '#7a2c34', [0, 0.36, -0.1]), put(block(1.5, 1.7, 0.3), '#8a343c', [0, 1, -0.6], 1, [-0.1, 0, 0]), ...pair((s) => [put(block(0.28, 0.75, 1.05), '#8a343c', [s * 0.72, 0.62, -0.08]), put(prism(0.05, 0.04, 0.2, 6), '#4a2c1a', [s * 0.6, 0.1, 0.35])]),
  o('#22242c', [0, 0.95, -0.05], [0.46, 0.5, 0.4]), put(hull([[0.16, 1.24, 0.24], [0.02, 0.8, 0.36], [0, 1.3, 0.2], [0, 0.8, 0.3]]), '#fbf7ee'), put(hull([[0.13, 1.28, 0.34], [0.13, 1.18, 0.34], [0, 1.23, 0.38], [0, 1.23, 0.3]]), '#c8342c'),
  o('#f2ae38', [0, 1.6, 0.02], [0.37, 0.34, 0.33]), o('#f8c25a', [0, 1.52, 0.27], [0.19, 0.14, 0.13]), o(INK, [0, 1.6, 0.39], [0.065, 0.045, 0.035]), o('#6a3c14', [0.03, 1.47, 0.385], [0.08, 0.012, 0.02], [0, 0, 0.15]),
  ...pair((s) => [o('#f2ae38', [s * 0.28, 1.88, 0], [0.12, 0.12, 0.07]), o(INK, [s * 0.14, 1.68, 0.3], [0.03, 0.035, 0.02]), bone('#6a3c14', [s * 0.07, 1.8, 0.31], [s * 0.2, 1.8 + s * 0.05, 0.28], 0.016, 0.012), limb('#22242c', [s * 0.4, 1.1, 0.05], [s * 0.6, 0.98, 0.4], 0.12), o('#f2ae38', [s * 0.6, 1.0, 0.52], 0.11), limb('#22242c', [s * 0.2, 0.62, 0.3], [s * 0.24, 0.6, 0.62], 0.15), limb('#22242c', [s * 0.24, 0.55, 0.62], [s * 0.24, 0.2, 0.66], 0.12), o(INK, [s * 0.24, 0.1, 0.74], [0.12, 0.09, 0.2])]),
  put(prism(0.09, 0.02, 0.14, 8), '#dff0f4', [0.6, 1.24, 0.54]), put(prism(0.012, 0.012, 0.12, 6), '#dff0f4', [0.6, 1.12, 0.54]),
]
const hedge = (): G[] => Array.from({ length: 22 }, (_, i) => { const [a, r] = [i * 2.4, Math.sqrt(i / 22) * 0.95]; return put(rock, ['#2f7a4a', '#3a8c56', '#4a9c62'][i % 3], [Math.cos(a) * r * 1.15, 0.45 + (i % 4) * 0.27, Math.sin(a) * r * 0.55 - 0.1], 0.42 + (i % 3) * 0.05, [i, i, 0]) })
const dad = (): G[] => [
  put(prism(0.36, 0.44, 0.85, 12), '#f8f8f4', [0, 0.95, 0]), o('#f8f8f4', [0, 0.8, 0.06], [0.48, 0.38, 0.42]), put(prism(0.4, 0.36, 0.5, 12), '#4a74b8', [0, 0.4, 0]), o('#ffd52e', [0, 1.72, 0], [0.29, 0.38, 0.29]), o('#c8a45a', [0, 1.6, 0.17], [0.24, 0.18, 0.17]), o('#6a4a24', [0, 1.57, 0.335], [0.12, 0.014, 0.02]), o('#ffd52e', [0, 1.76, 0.33], [0.055, 0.055, 0.08]),
  ...pair((s) => [o('#ffffff', [s * 0.115, 1.86, 0.24], 0.105), o(INK, [s * 0.115, 1.86, 0.34], 0.025), o('#ffd52e', [s * 0.3, 1.7, 0], [0.05, 0.08, 0.06]), limb('#ffd52e', [s * 0.42, 1.12, 0], [s * 0.5, 0.62, 0.08], 0.09), limb(INK, [s * 0.08, 2.08, -0.06], [s * 0.2, 2.1, 0.0], 0.012)]),
]
const DK = '#f6cc3e'
const ache = (): G[] => [
  o(DK, [0, 0.52, 0], [0.42, 0.46, 0.38]), o(DK, [0, 1.12, 0.02], [0.38, 0.36, 0.34]), o('#f6e6ba', [0, 1.02, 0.36], [0.24, 0.07, 0.17]), o('#f6e6ba', [0, 0.96, 0.32], [0.18, 0.05, 0.13]), ...[-1, 0, 1].map((i) => limb(INK, [i * 0.04, 1.44, 0], [i * 0.12, 1.66, -0.02], 0.014)),
  // hands to the head; it helps a little
  ...pair((s) => [o('#ffffff', [s * 0.15, 1.2, 0.28], [0.1, 0.1, 0.06]), o(INK, [s * 0.15, 1.2, 0.335], 0.02), limb(DK, [s * 0.36, 0.66, 0.05], [s * 0.56, 0.9, 0.14], 0.085), limb(DK, [s * 0.56, 0.9, 0.14], [s * 0.38, 1.24, 0.12], 0.075), o('#f6e6ba', [s * 0.2, 0.06, 0.14], [0.17, 0.06, 0.24])]), bone(DK, [0, 0.35, -0.3], [0, 0.5, -0.6], 0.12, 0.02),
]
const duck = (): G[] => [
  o('#ffd21f', [0, 0.75, 0], [1.35, 0.95, 1.6]), o('#ffd21f', [0, 1.1, -1.35], [0.5, 0.42, 0.55], [0.7, 0, 0]), o('#ffd21f', [0, 2.15, 0.62], [0.88, 0.85, 0.84]), limb('#ffd21f', [0, 2.95, 0.55], [0.12, 3.3, 0.42], 0.06), limb('#ffd21f', [0.04, 2.95, 0.55], [-0.16, 3.2, 0.42], 0.05), o('#ff8420', [0, 2.06, 1.46], [0.5, 0.1, 0.34]), o('#ec6c10', [0, 1.93, 1.4], [0.36, 0.08, 0.26]), ...dot(0.36, 2.42, 1.34, 0.13), ...pair((s) => [o('#ffc400', [s * 1.18, 0.95, -0.1], [0.2, 0.45, 0.85], [0.2, 0, s * 0.15])]),
]
const quacker = (): G[] => [o('#ffe04a', [0, 0.17, 0], [0.22, 0.19, 0.27]), o('#ffe04a', [0, 0.46, 0.1], [0.19, 0.18, 0.17]), o('#ff9430', [0, 0.41, 0.29], [0.09, 0.035, 0.09]), ...pair((s) => [o('#ffffff', [s * 0.08, 0.52, 0.23], [0.055, 0.065, 0.03]), o('#3a6ab8', [s * 0.075, 0.5, 0.26], 0.028), bone(INK, [s * 0.04, 0.62, 0.23], [s * 0.13, 0.57, 0.22], 0.01, 0.008), o('#9adcff', [s * 0.1, 0.42, 0.26], [0.02, 0.035, 0.015])])]
/** half of it in the water: a tail, and the same laughing face as everybody else */
const fish = (): G[] => [o(N, [0, 0, 0], [0.3, 0.32, 0.5]), ...laugh([0, -0.06, 0.45], 0.16, 0.12, 0.07), ...pair((s) => [o(INK, [s * 0.13, 0.15, 0.42], [0.07, 0.018, 0.03], [0, s * 0.3, s * -0.3]), o('#c4b648', [s * 0.3, -0.05, 0.05], [0.16, 0.04, 0.14], [0, 0, s * -0.5]), o('#c4b648', [0, s * 0.17, -0.62], [0.04, 0.2, 0.13], [s * 0.6, 0, 0])])]

/** the choir: one laugh, eleven sorts of head */
const singer = (i: number): G[] => {
  const c = ['#ddd05e', '#e6d96e', '#d4c652'][i % 3]
  const face = (y: number, z: number, k = 1): G[] => [...laugh([0, y, z], 0.2 * k, 0.17 * k, 0.09), ...pair((s) => [i === 10 ? o('#3fae5a', [s * 0.15 * k, y + 0.24 * k, z - 0.01], 0.07) : o(INK, [s * 0.15 * k, y + 0.24 * k, z - 0.01], [0.09 * k, 0.022, 0.03], [0, s * 0.3, s * -0.35])])]
  const hands = pair((s) => [limb(c, [s * 0.36, 0.5, 0.05], [s * 0.3, 0.32, 0.36], 0.075), o(PAW, [s * 0.16, 0.3, 0.42], [0.13, 0.08, 0.07])])
  if (i === 7) return [put(prism(0.38, 0.28, 0.85, 14), '#f0dcae', [0, 0.44, 0]), put(prism(0.41, 0.41, 0.07, 14), '#ffffff', [0, 0.9, 0]), limb('#e8734a', [0.1, 0.9, 0], [0.18, 1.3, 0], 0.035), ...[0, 1, 2, 3, 4].map((k) => o('#4a2c1a', [Math.sin(k * 1.26) * 0.24, 0.11, Math.cos(k * 1.26) * 0.24], 0.065)), ...face(0.42, 0.32)]
  if (i === 10) return [...[0, 1, 2, 3].map((k) => o('#d8a83c', [0, 0.18 + k * 0.23, 0], [0.42 - k * 0.095, 0.17, 0.4 - k * 0.09])), bone('#d8a83c', [0, 0.95, 0], [0.08, 1.15, 0], 0.09, 0.01), ...face(0.34, 0.36, 0.85)]
  const body = [o(c, [0, i === 3 ? 0.36 : 0.52, 0], i === 3 ? [0.38, 0.36, 0.36] : [0.41, 0.52, 0.38]), ...face(i === 3 ? 0.32 : 0.6, i === 3 ? 0.33 : 0.35), ...pair((s) => [o(PAW, [s * 0.17, 0.03, 0.1], [0.11, 0.05, 0.15])])]
  const ear: Record<number, () => G[]> = {
    1: () => pair((s) => [limb(c, [s * 0.34, 0.5, 0.05], [s * 0.66, 0.78, 0.2], 0.08), o(PAW, [s * 0.7, 0.82, 0.22], 0.09)]),
    2: () => [...hands, ...pair((s) => [o(c, [s * 0.36, 1.04, -0.02], [0.24, 0.24, 0.07]), o('#e8b0a0', [s * 0.36, 1.04, 0.04], [0.15, 0.15, 0.03])])],
    4: () => [...hands, ...pair((s) => [o('#a89a3a', [s * 0.4, 0.78, 0.02], [0.1, 0.26, 0.13], [0, 0, s * 0.35])])],
    5: () => [...hands, ...[0, 1, 2].map((k) => o('#e0442c', [0, 1.08 - Math.abs(k - 1) * 0.03, 0.14 - k * 0.14], [0.05, 0.11, 0.09])), ...[-1, 0, 1].map((k) => limb('#b8aa3c', [0, 0.5, -0.32], [k * 0.14, 0.86, -0.56], 0.055))],
    6: () => [...hands, ...pair((s) => [bone(c, [s * 0.22, 0.92, 0], [s * 0.3, 1.24, 0], 0.12, 0.015)])],
    8: () => [...hands, ...pair((s) => [limb(c, [s * 0.15, 1, 0], [s * 0.2, 1.5, -0.03], 0.085)])],
    9: () => [...hands, ...pair((s) => [o('#c4b648', [s * 0.27, 1.06, 0], 0.16)])],
  }
  return [...body, ...(ear[i]?.() ?? (i === 3 || i === 0 ? [] : hands))]
}
const steps = (): G[] => [0, 1, 2].map((r) => put(block(4.9 - r * 0.2, 0.12 + r * 0.42, 1), ['#b9a7d8', '#a994cc', '#9a84c0'][r], [0, 0.06 + r * 0.21, 0.9 - r * 0.95]))

const sponge = (): G[] => [
  put(block(0.95, 1, 0.42), '#ffe23a', [0, 1.05, 0]), ...[[-0.36, 1.42, 0.09], [0.38, 1.3, 0.07], [-0.4, 0.86, 0.06], [0.36, 0.72, 0.08], [0.05, 1.47, 0.05], [-0.18, 0.68, 0.05]].map(([x, y, r]) => o('#c8a820', [x, y, 0.205], [r, r * 1.1, 0.02])), put(block(0.96, 0.14, 0.43), '#ffffff', [0, 0.5, 0]), put(block(0.97, 0.18, 0.44), '#a0622a', [0, 0.36, 0]), put(hull([[0.07, 0.56, 0.23], [0, 0.4, 0.24], [0, 0.56, 0.2]]), '#e0342c'),
  // both eyes half shut, which is the whole point
  ...pair((s) => [o('#ffffff', [s * 0.17, 1.2, 0.21], [0.16, 0.16, 0.07]), o('#58b0e8', [s * 0.15, 1.17, 0.265], [0.065, 0.065, 0.03]), o(INK, [s * 0.15, 1.16, 0.285], 0.032), o('#f0cc28', [s * 0.17, 1.28, 0.225], [0.17, 0.09, 0.08]), limb('#ffe23a', [s * 0.48, 0.95, 0], [s * 0.7, 1.12, 0.1], 0.045), limb('#ffe23a', [s * 0.7, 1.12, 0.1], [s * 0.72, 1.4, 0.12], 0.045), limb('#ffe23a', [s * 0.22, 0.28, 0], [s * 0.22, 0.1, 0], 0.045), o(INK, [s * 0.22, 0.05, 0.06], [0.1, 0.06, 0.16]), o('#f0a860', [s * 0.34, 0.96, 0.21], [0.07, 0.05, 0.02])]),
  o('#ffe23a', [0, 1.05, 0.26], [0.04, 0.04, 0.1]), o('#4a1518', [0.04, 0.88, 0.215], [0.22, 0.05, 0.02], [0, 0, 0.14]), ...[-1, 1].map((s) => put(block(0.07, 0.07, 0.03), '#ffffff', [0.04 + s * 0.045, 0.85, 0.235])),
]
const helper = (): G[] => [
  put(new THREE.CapsuleGeometry(0.36, 0.62, 8, 18), '#ffd92e', [0, 0.82, 0]), put(new THREE.CylinderGeometry(0.375, 0.375, 0.3, 18), '#3f68a8', [0, 0.52, 0]), o('#3f68a8', [0, 0.42, 0], [0.375, 0.3, 0.375]), put(block(0.36, 0.3, 0.06), '#3f68a8', [0, 0.74, 0.35]), put(new THREE.CylinderGeometry(0.372, 0.372, 0.09, 18), '#2a2a30', [0, 1.13, 0]),
  ...pair((s) => [put(torus(0.13, 0.035), '#b8bec8', [s * 0.145, 1.13, 0.34]), o('#ffffff', [s * 0.145, 1.13, 0.31], [0.12, 0.12, 0.07]), o('#7a4a24', [s * 0.13, 1.12, 0.375], 0.045), limb('#3f68a8', [s * 0.17, 0.86, 0.34], [s * 0.3, 1.0, 0.2], 0.03), limb('#ffd92e', [s * 0.35, 0.78, 0], [s * 0.56, 0.98 + s * 0.15, 0.15], 0.05), o('#2a2a30', [s * 0.58, 1.0 + s * 0.16, 0.17], 0.075), o('#2a2a30', [s * 0.14, 0.06, 0.05], [0.11, 0.08, 0.16])]), ...laugh([0, 0.93, 0.345], 0.12, 0.05, 0.03), ...[-2, -1, 0, 1, 2].map((i) => limb(INK, [i * 0.04, 1.46, 0], [i * 0.08, 1.66, 0], 0.01)),
  ...[0, 1, 2, 3].map((i) => limb('#ffe95a', [0.52 + i * 0.05 - i * i * 0.004, 1.2 + i * 0.1, 0.24 + i * i * 0.012], [0.57 + i * 0.05 - (i + 1) ** 2 * 0.004, 1.3 + i * 0.1, 0.24 + (i + 1) ** 2 * 0.012], 0.055 - Math.abs(i - 1.5) * 0.008)), o('#6a4a24', [0.7, 1.64, 0.42], 0.03),
]
const shock = (): G[] => [
  o('#ffd835', [0, 0.38, 0], [0.34, 0.38, 0.3]), o('#ffd835', [0, 0.92, 0.02], [0.4, 0.34, 0.34]), ...laugh([0, 0.77, 0.32], 0.1, 0.13, 0.05), o('#4a2c14', [0, 0.95, 0.355], [0.025, 0.018, 0.02]), ...dot(0.17, 1.02, 0.31, 0.06),
  ...pair((s) => [o('#e8432e', [s * 0.27, 0.85, 0.26], [0.085, 0.085, 0.04], [0, s * 0.7, 0]), limb('#ffd835', [s * 0.24, 1.16, 0], [s * 0.42, 1.5, -0.03], 0.075), limb('#2a2420', [s * 0.43, 1.52, -0.03], [s * 0.49, 1.63, -0.04], 0.055), limb('#ffd835', [s * 0.28, 0.52, 0.1], [s * 0.3, 0.42, 0.28], 0.06), o('#ffd835', [s * 0.17, 0.05, 0.1], [0.11, 0.06, 0.18])]),
  ...[[0, 0.2, -0.32, 0.16, 0.36, -0.5], [0.16, 0.36, -0.5, -0.02, 0.62, -0.56], [-0.02, 0.62, -0.56, 0.34, 1.08, -0.64]].map(([a, b, c, d, e, f], i) => bone(i ? '#ffd835' : '#a8662a', [a, b, c], [d, e, f], 0.05 + i * 0.04, 0.08 + i * 0.05)),
]
const pan = (): G[] => [
  put(new THREE.CylinderGeometry(1.12, 1, 0.24, 26), '#3a3f48', [0, 0.12, 0]), put(new THREE.CylinderGeometry(1, 1, 0.02, 26), '#23262c', [0, 0.245, 0]), limb('#2a2d34', [1.05, 0.2, -0.5], [1.95, 0.3, -1.1], 0.09), ...[0, 1, 2, 3, 4, 5].map((i) => o('#fffdf4', [Math.cos(i * 1.05) * 0.44, 0.28, Math.sin(i * 1.05) * 0.4], [0.42 + (i % 2) * 0.09, 0.07, 0.38])),
]
const yolk = (): G[] => [o('#ffb91e', [0, 0.52, 0], [0.5, 0.34, 0.44]), o('#fff', [-0.2, 0.72, 0.2], [0.09, 0.03, 0.05], [0.6, 0, 0.4]), ...pair((s) => [o('#6a3c14', [s * 0.13, 0.6, 0.39], [0.055, 0.012, 0.02]), limb('#ffb91e', [s * 0.42, 0.42, 0.1], [s * 0.72, 0.33, 0.24], 0.07), limb('#ffb91e', [s * 0.18, 0.36, 0.34], [s * 0.26, 0.33, 0.7], 0.08)]), o('#6a3c14', [0, 0.51, 0.435], [0.05, 0.018, 0.02])]
const flan = (): G[] => [
  put(new THREE.CylinderGeometry(0.36, 0.52, 0.62, 20), '#ffe48a', [0, 0.34, 0]), o('#ffe48a', [0, 0.95, 0.02], [0.44, 0.36, 0.38]), o('#8a4a1c', [0.05, 1.26, -0.02], [0.33, 0.1, 0.3], [0, 0, -0.15]), limb('#8a4a1c', [0.05, 1.32, 0], [0.07, 1.42, 0], 0.03), ...dot(0.15, 0.98, 0.37, 0.036, false), o('#8a4a1c', [0, 0.92, 0.4], [0.035, 0.025, 0.02]),
  ...pair((s) => [o('#ffd970', [s * 0.44, 0.92, 0], [0.12, 0.27, 0.12], [0, 0, s * 0.3]), o('#ffe48a', [s * 0.24, 0.07, 0.36], [0.14, 0.09, 0.18])]), put(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 24), '#e8eef4', [0, 0.02, 0]),
]
/** one dog, as long as it takes: feet on both sides of the road and the rest overhead */
const long = (): G[] => {
  const path = Array.from({ length: 15 }, (_, i): V3 => { const a = PI - (i / 14) * PI; return [Math.cos(a) * 3.1, 0.35 + Math.sin(a) * 2.75, 0] })
  return [
    ...path.slice(1).map((p, i) => limb('#f4b83a', path[i], p, 0.33)), o('#f4b83a', [3.1, 0.75, 0.02], [0.5, 0.55, 0.44]), ...pair((s) => [o('#ffffff', [3.1 + s * 0.17, 0.95, 0.37], 0.13), o(INK, [3.1 + s * 0.17, 0.95, 0.475], 0.07), o('#f4b83a', [3.1 + s * 0.42, 1.12, 0], [0.1, 0.16, 0.08]), limb('#f4b83a', [3.1 + s * 0.1, 0.8, 0.44], [3.1 + s * 0.17, 0.6, 0.46], 0.07), o('#f4b83a', [3.1 + s * 0.24, 0.08, 0.12], [0.18, 0.1, 0.24]), o('#f4b83a', [-3.1 + s * 0.24, 0.08, 0.12], [0.18, 0.1, 0.24])]), o(INK, [3.1, 0.83, 0.5], [0.07, 0.05, 0.04]), limb('#f4b83a', [-3.4, 0.7, -0.1], [-3.9, 1.15, -0.2], 0.07),
  ]
}
const birds = (): G[] => [
  put(prism(0.07, 0.1, 3, 6), '#7a5a48', [-1.7, 1.5, 0]), put(prism(0.07, 0.1, 3, 6), '#7a5a48', [1.8, 1.5, 0]), limb('#3a3a44', [-1.7, 2.5, 0], [1.8, 2.5, 0], 0.018),
]
const BIRDS: (() => G[])[] = [
  () => [o('#ffe04a', [0, 0.14, 0], [0.13, 0.15, 0.12]), o('#ffe04a', [0, 0.46, 0], [0.27, 0.24, 0.23]), ...pair((s) => [o('#ffffff', [s * 0.11, 0.5, 0.19], [0.085, 0.1, 0.05]), o('#4a90d8', [s * 0.1, 0.48, 0.235], 0.045), o('#ff9430', [s * 0.07, -0.01, 0.08], [0.06, 0.03, 0.1])]), o('#ff9430', [0, 0.39, 0.24], [0.05, 0.025, 0.05]), ...[-1, 0, 1].map((i) => limb('#ffe04a', [0, 0.68, 0], [i * 0.07, 0.78, 0], 0.012))],
  () => [o('#ffd93a', [0, 0.26, 0], [0.24, 0.27, 0.22]), o('#ff8430', [0, 0.28, 0.22], [0.13, 0.06, 0.08]), ...dot(0.1, 0.38, 0.19, 0.024, false), ...pair((s) => [bone(INK, [s * 0.04, 0.42, 0.21], [s * 0.15, 0.48, 0.18], 0.012, 0.01), o('#ffd93a', [s * 0.24, 0.22, 0], [0.05, 0.12, 0.09])])],
  () => [o('#ffe766', [0, 0.12, 0], [0.12, 0.13, 0.11]), o('#ffe766', [0, 0.32, 0.03], [0.15, 0.13, 0.15]), o('#ffe766', [0, 0.32, 0.18], [0.06, 0.05, 0.08]), ...pair((s) => [o(INK, [s * 0.07, 0.36, 0.16], [0.012, 0.028, 0.012])]), ...[-1, 0, 1].map((i) => limb('#ffe766', [0, 0.42, 0], [i * 0.09, 0.55, -0.06], 0.014))],
]
/** the stout one that can fly after all */
const flyer = (): G[] => [
  o('#f5a63c', [0, 0, 0], [0.62, 0.72, 0.56]), o('#f8dc9a', [0, -0.05, 0.16], [0.48, 0.58, 0.44]), o('#f5a63c', [0, 0.85, 0.12], [0.36, 0.33, 0.36]), o('#f5a63c', [0, 0.77, 0.38], [0.24, 0.17, 0.18]), o('#6a3c14', [0, 0.72, 0.555], [0.13, 0.012, 0.02]), ...dot(0.17, 0.95, 0.4, 0.05),
  ...pair((s) => [limb('#f5a63c', [s * 0.1, 1.08, 0], [s * 0.2, 1.45, -0.16], 0.022), limb('#f5a63c', [s * 0.5, 0.25, 0.1], [s * 0.78, 0.4, 0.45], 0.11), limb('#f5a63c', [s * 0.3, -0.55, 0], [s * 0.36, -0.86, -0.1], 0.17)]), bone('#f5a63c', [0, -0.35, -0.35], [0, -0.7, -1.25], 0.26, 0.03),
]
const wing = (): G[] => [put(hull([[0, 0, 0.12], [0, 0, -0.14], [0, 0.04, 0]].map(([x, y, z]): V3 => [x, y, z])), '#3aa88a', [0, 0, 0], 1), ...[0, 1, 2].map((i) => bone('#3aa88a', [0.02, 0, 0.05 - i * 0.1], [0.72 - i * 0.12, 0.28 - i * 0.14, -0.05 - i * 0.18], 0.07, 0.03))]
const bean = (hat: boolean) => (): G[] => [o('#ffd42a', [0, 0.42, 0], [0.28, 0.28, 0.27]), ...dot(0.1, 0.47, 0.245, 0.032, false), ...(hat ? [limb('#ffd42a', [0, 0.68, 0], [0.05, 0.84, -0.02], 0.045), o('#ffd42a', [0.07, 0.88, -0.02], 0.07), o('#ff9a7a', [0.17, 0.38, 0.21], [0.05, 0.03, 0.02]), o('#ff9a7a', [-0.17, 0.38, 0.21], [0.05, 0.03, 0.02])] : [o('#4a1518', [0, 0.35, 0.255], [0.09, 0.03, 0.02])]), ...pair((s) => [limb('#ffd42a', [s * 0.26, 0.42, 0], [s * 0.42, 0.56, 0.06], 0.035), limb('#ffd42a', [s * 0.1, 0.18, 0], [s * 0.12, 0.05, 0.03], 0.04)])]

const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
const FLOOR = GOLD + 1.4
/** mint grass and lilac paving: the two colours yellow looks best on */
const ground = () =>
  painted(2048, 2048, (x) => {
    const k = 1024 / FLOOR
    const p = (a: number, b: number): [number, number] => [1024 + a * k, 1024 + b * k]
    x.fillStyle = '#7fc9a8'; x.fillRect(0, 0, 2048, 2048)
    for (let i = 0; i < 420; i++) { const [a, r] = [i * 2.4, Math.sqrt(i / 420) * FLOOR]; const [u, v] = p(Math.cos(a) * r, Math.sin(a) * r); x.fillStyle = ['rgba(98,178,146,.5)', 'rgba(150,216,184,.5)', 'rgba(112,190,170,.5)'][i % 3]; x.beginPath(); x.ellipse(u, v, 24 + rnd(i) * 52, 16 + rnd(i + 3) * 30, i, 0, 7); x.fill() }
    const road = (w: number, c: string) => {
      x.strokeStyle = c; x.lineWidth = w * k; x.lineCap = 'round'; x.lineJoin = 'round'
      const line = (...q: [number, number][]) => { x.beginPath(); x.moveTo(...p(...q[0])); for (const r of q.slice(1)) x.lineTo(...p(...r)); x.stroke() }
      x.beginPath(); x.arc(...p(HILL.x, HILL.z), 4.9 * k, 0, 7); x.stroke()
      line([0, 17.4], [0, 4]); line([-4.4, 1.6], [-8.6, 1.6]); line([-3.4, -4], [-6.8, -6]); line([0.4, -5.4], [0.8, -11.4], [5.6, -10.2]); line([0.8, -11.4], [-3.4, -11.4]); line([4, -3.6], [8, -5.6]); line([4.8, 1], [11, 3.4], [11, 5.4]); line([0, 9.6], [-6.4, 8.6], [-12.8, 8.6]); line([0, 9.6], [6.6, 8.4], [9.4, 9.8])
    }
    road(2.5, '#a993c6'); road(2.2, '#cbbbe2')
    for (let i = 0; i < 900; i++) { const [a, b] = [(rnd(i) - 0.5) * 36, (rnd(i + 0.3) - 0.5) * 36]; const [u, v] = p(a, b); const d = x.getImageData(u, v, 1, 1).data; if (d[2] > 215) { x.fillStyle = i % 2 ? 'rgba(180,160,212,.7)' : 'rgba(224,212,242,.8)'; x.beginPath(); x.ellipse(u, v, 14 + rnd(i + 5) * 12, 10 + rnd(i + 6) * 7, i, 0, 7); x.fill() } else { x.fillStyle = i % 5 ? 'rgba(255,255,255,.75)' : '#ffe27a'; for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(u + Math.cos(j * 1.57) * 5, v + Math.sin(j * 1.57) * 5, 3.6, 0, 7); x.fill() } } }
    // the pond, with a pale rim
    x.fillStyle = '#e8f4ee'; x.beginPath(); x.arc(...p(POND.x, POND.z), (POND.r + 0.35) * k, 0, 7); x.fill()
    // a rubber floor for the gym
    x.save(); x.translate(...p(13.6, 3.9)); x.rotate(0.22); x.fillStyle = '#5a5f86'; x.beginPath(); x.roundRect(-2 * k, -3.4 * k, 4 * k, 6.8 * k, 26); x.fill(); x.strokeStyle = '#ffd84a'; x.lineWidth = 6; x.strokeRect(-1.8 * k, -3.2 * k, 3.6 * k, 6.4 * k); x.restore()
    x.fillStyle = '#8a6a5a'; x.save(); x.translate(...p(12.2, -7.6)); x.beginPath(); x.roundRect(-3.5 * k, -3 * k, 7 * k, 6 * k, 60); x.fill(); x.restore()
  })
const place = (): G[] => [
  // round hills all the way round, so there is always something behind somebody
  ...Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * PI * 2 + rnd(i) * 0.1; const r = GOLD + 3.4 + rnd(i + 4) * 3; const s = 2.4 + rnd(i + 9) * 1.9; return put(orb, ['#6dbb9b', '#8ad2b2', '#5fae96'][i % 3], [Math.cos(a) * r, -0.8, Math.sin(a) * r], [s, s * (0.75 + rnd(i) * 0.5), s]) }),
  ...Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * PI * 2 + 0.2; const r = GOLD + 13; const s = 6 + rnd(i) * 4; return put(orb, i % 2 ? '#8fb8d8' : '#a5a8dc', [Math.cos(a) * r, -2, Math.sin(a) * r], [s, s * 0.95, s]) }),
  put(new THREE.CylinderGeometry(FLOOR + 6, FLOOR + 4, 1, 40), '#6dbb9b', [0, -0.62, 0]),
  // dumbbells, a kettlebell
  ...[0, 1, 2].flatMap((i) => [limb('#4a4f5c', [14.9, 0.16, 3 + i * 0.5], [15.5, 0.16, 3.05 + i * 0.5], 0.04), ...[14.85, 15.55].map((x) => put(prism(0.16 - i * 0.02, 0.16 - i * 0.02, 0.16, 8), '#2e3240', [x, 0.16, 3 + i * 0.5], 1, [0, 0, PI / 2]))]),
  // the town sign
  ...pair((s) => [put(prism(0.08, 0.1, 2.3, 6), '#8a6a4a', [s * 1.35 - 6, 1.15, 14.6])]), put(block(3.1, 0.95, 0.14), '#6a4c8c', [-6, 1.9, 14.62]),
  ...FLOWERS.map((f) => limb('#3f9a5a', [f.x, 0, f.z], [f.x, f.h, f.z], 0.035)), ...FLOWERS.flatMap((f) => pair((s) => [o('#4fae68', [f.x + s * 0.16, f.h * 0.42 + s * 0.05, f.z], [0.17, 0.035, 0.08], [0, 0, s * 0.5])])),
]
const trees = (): G[] => TREES.flatMap(([x, z, s], i) => [limb('#9a6a5a', [x, 0, z], [x, 1.5 * s, z], 0.13 * s), o(['#4fae9a', '#64c0a4', '#3f9c94'][i % 3], [x, 2.25 * s, z], [0.95 * s, 1.1 * s, 0.95 * s]), o(['#64c0a4', '#7ad0b4', '#4fae9a'][i % 3], [x + 0.45 * s, 1.85 * s, z + 0.35 * s], 0.6 * s)])

/** five faces everybody has sent and nobody has meant */
const FACES = () =>
  painted(1280, 256, (x) => {
    for (let i = 0; i < 5; i++) {
      x.save(); x.translate(i * 256 + 128, 128)
      const g = x.createRadialGradient(-30, -40, 10, 0, 0, 120); g.addColorStop(0, '#ffec7a'); g.addColorStop(1, i === 3 ? '#e8a838' : '#ffc21e')
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, 118, 0, 7); x.fill()
      x.strokeStyle = x.fillStyle = '#4a2a10'; x.lineWidth = 9; x.lineCap = 'round'
      const arc = (a: number, b: number, r: number, s: number, e: number) => { x.beginPath(); x.arc(a, b, r, s, e); x.stroke() }
      const spot = (a: number, b: number, r: number, c = '#4a2a10') => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() }
      if (i === 0) { for (const s of [-1, 1]) { arc(s * 44, -34, 34, PI * 1.12, PI * 1.88); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(s * 44, -18, 32, 15, 0, 0, 7); x.fill(); spot(s * 44 + 17, -18, 12); x.fillStyle = 'rgba(240,110,90,.6)'; x.beginPath(); x.ellipse(s * 72, 22, 22, 12, 0, 0, 7); x.fill() } arc(0, 4, 66, 0.25, PI - 0.25) }
      if (i === 1) { for (const s of [-1, 1]) arc(s * 42, -16, 20, PI * 1.1, PI * 1.9); arc(0, 14, 46, 0.2, PI - 0.2); x.fillStyle = '#58b8f8'; x.beginPath(); x.moveTo(84, -84); x.quadraticCurveTo(120, -30, 88, -24); x.quadraticCurveTo(56, -28, 84, -84); x.fill() }
      if (i === 2) { spot(-40, -18, 13); spot(40, -18, 13); arc(0, -8, 62, 0.45, PI - 0.45) }
      if (i === 3) { x.fillStyle = '#d8942c'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 104, -112); x.lineTo(s * 34, -96); x.lineTo(s * 108, -30); x.fill() } x.fillStyle = '#fff3d4'; x.beginPath(); x.ellipse(0, 44, 66, 50, 0, 0, 7); x.fill(); for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(s * 44, -18, 24, 15, 0, 0, 7); x.fill(); spot(s * 44 + 13, -18, 11) } x.fillStyle = '#2a1a10'; x.beginPath(); x.ellipse(0, 20, 18, 12, 0, 0, 7); x.fill(); arc(-20, 40, 20, 0.1, PI - 0.4); arc(20, 40, 20, 0.4, PI - 0.1) }
      if (i === 4) { spot(-40, -34, 13); spot(40, -34, 13); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-62, 4, 124, 48, 22); x.fill(); x.stroke(); x.lineWidth = 5; for (const q of [-31, 0, 31]) { x.beginPath(); x.moveTo(q, 6); x.lineTo(q, 50); x.stroke() } }
      x.restore()
    }
  })
function Field({ game }: { game: Game }) {
  const heads = useRef<THREE.Group>(null)
  const map = useMemo(FACES, [])
  const [discs, petals] = useMemo(() => [
    [0, 1, 2, 3, 4].map((i) => { const g = new THREE.CircleGeometry(0.4, 24); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) + i) / 5); return g }),
    () => [put(new THREE.CylinderGeometry(0.4, 0.34, 0.1, 20), '#8a5a2a', [0, 0, -0.07], 1, [PI / 2, 0, 0]), ...Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * PI * 2; return o(i % 2 ? '#fff6d8' : '#ffdf7a', [Math.cos(a) * 0.52, Math.sin(a) * 0.52, -0.07], [0.2, 0.09, 0.03], [0, 0, a]) })],
  ], [])
  useFrame(() => {
    const hit = game.poked.id === 'faces' ? air.t - game.poked.t : 9
    heads.current?.children.forEach((g, i) => {
      const f = FLOWERS[i]
      const want = Math.atan2(game.x - f.x, game.z - f.z)
      const d = Math.atan2(Math.sin(want - g.rotation.y), Math.cos(want - g.rotation.y))
      g.rotation.y += d * 0.08
      g.rotation.z = Math.sin(air.t * 1.4 + i) * 0.1 + (hit < 1.6 ? Math.sin(hit * 16 + i) * 0.4 * (1 - hit / 1.6) : 0)
    })
  })
  return (
    <group ref={heads}>
      {FLOWERS.map((f, i) => (
        <group key={i} position={[f.x, f.h + 0.3, f.z]}>
          <group rotation={[-0.16, 0, 0]}>
            <Solid build={petals} />
            <mesh geometry={discs[f.face]} position={[0, 0, 0.005]}><meshStandardMaterial map={map} roughness={0.6} /></mesh>
          </group>
        </group>
      ))}
    </group>
  )
}

/** t: the clock; p: seconds since somebody poked them (99 if long ago); near: how close you are, 1 … 0 */
type Move = (g: THREE.Group, t: number, p: number, near: number, game: Game) => void
const shake = (p: number, long = 1.4) => (p < long ? 1 - p / long : 0)
/** laughing: the whole body goes */
const mirth: Move = (g, t, p) => { const k = 0.35 + shake(p, 2.4); g.scale.set(1 + Math.sin(t * 22) * 0.02 * k, 1 + Math.sin(t * 22 + 1.6) * 0.035 * k, 1); g.rotation.x = Math.sin(t * 11) * 0.03 * k; g.position.y = Math.abs(Math.sin(t * 11)) * 0.05 * k }
const wobble: Move = (g, t, p) => { const k = shake(p, 2.2); g.scale.set(1 + Math.sin(p * 17) * 0.09 * k + Math.sin(t * 1.6) * 0.008, 1 - Math.sin(p * 17) * 0.11 * k, 1 + Math.sin(p * 17) * 0.09 * k) }
const hop: Move = (g, t, p) => { const k = shake(p, 1.5); g.position.y = Math.abs(Math.sin(p * 8)) * 0.6 * k + Math.abs(Math.sin(t * 2)) * 0.02; g.rotation.z = Math.sin(t * 1.7) * 0.03 }
const MOVES: Record<string, Move> = {
  milk: mirth,
  frog: (g, t, p, near, game) => { mirth(g, t, p, near, game); const k = shake(p, 2.4); g.rotation.x += 0.1 * Math.sin(t * 2.2) + k * 0.25 },
  worm: (g, t, p, near, game) => { mirth(g, t, p, near, game); g.rotation.z = Math.sin(t * 3) * 0.06 },
  thin: (g, t, p) => { hop(g, t, p, 0, null!); g.rotation.x = -0.05 + Math.sin(t * 2.4) * 0.03 - shake(p) * 0.3 },
  cow: (g, t, p) => { g.rotation.z = Math.sin(t * 0.9) * 0.02; g.position.z = shake(p, 0.7) * 0.25; g.scale.y = 1 + Math.sin(t * 1.4) * 0.012 },
  yaha: (g, t, p) => { const beat = t % 5.5 < 0.7 ? Math.sin((t % 5.5) * 4.5) : 0; const k = Math.max(beat, 0) * 0.7 + Math.max(0, Math.sin(Math.min(p, 0.8) * 3.9)) * 1.1; g.position.y = k; g.scale.set(1 - k * 0.1, 1 + k * 0.16, 1 - k * 0.1); g.rotation.y = p < 0.8 ? p * 7.85 : 0 },
  bro: (g, t, p) => { g.rotation.z = Math.sin(t * 1.3) * 0.02 + Math.sin(p * 14) * 0.08 * shake(p) },
  bear: (g, t, p) => { g.rotation.z = Math.sin(p * 9) * 0.03 * shake(p); g.scale.y = 1 + Math.sin(t * 1.2) * 0.008 },
  ache: (g, t, p) => { g.rotation.z = Math.sin(t * 2.6) * 0.16; g.rotation.y = Math.sin(t * 1.3) * 0.12 + (p < 1.2 ? Math.sin(p * 5.2) * 0.8 : 0) },
  duck: (g, t, p) => { g.position.y = -0.18 + Math.sin(t * 1.1) * 0.06 + Math.sin(p * 7) * 0.2 * shake(p, 2); g.rotation.z = Math.sin(t * 0.9) * 0.05; g.rotation.x = Math.sin(t * 0.7) * 0.03 },
  sponge: (g, t, p) => { hop(g, t, p, 0, null!); g.rotation.z = Math.sin(t * 5) * 0.05; g.rotation.y = Math.sin(t * 2.5) * 0.14 },
  yolk: (g, t, p) => { wobble(g, t, p, 0, null!); g.position.x = Math.sin(t * 0.4) * 0.05 },
  flan: wobble,
  shock: (g, t, p) => { const k = shake(p, 1); g.scale.set(1 - k * 0.12, 1 + k * 0.25, 1 - k * 0.12); g.position.y = k * 0.3; g.rotation.z = Math.sin(t * 1.5) * 0.02 },
  long: (g, t, p) => { g.scale.y = 1 + Math.sin(t * 1.2) * 0.012 + Math.sin(p * 11) * 0.12 * shake(p, 1.8) },
}
function One({ id, game, children }: { id: string; game: Game; children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  const f = FOLK.find((q) => q.id === id)!
  useFrame(() => {
    if (!g.current) return
    const p = game.poked.id === id ? air.t - game.poked.t : 99
    ;(MOVES[id] ?? hop)(g.current, air.t + f.x, p, Math.max(0, 1 - Math.hypot(game.x - f.x, game.z - f.z) / 6), game)
  })
  return <group position={[f.x, 0, f.z]} rotation={[0, f.yaw, 0]}><group ref={g}>{children}</group></group>
}

const bubble = (text: string) => {
  const c = document.createElement('canvas')
  c.width = 768
  c.height = 150
  const x = c.getContext('2d')!
  let size = 52
  do x.font = `500 ${size--}px system-ui, sans-serif`
  while (x.measureText(text).width > 680)
  const w = Math.min(760, x.measureText(text).width + 72)
  x.fillStyle = 'rgba(48,30,70,0.86)'
  x.beginPath(); x.roundRect(384 - w / 2, 4, w, 112, 34); x.fill()
  x.beginPath(); x.moveTo(362, 114); x.lineTo(406, 114); x.lineTo(384, 144); x.fill()
  x.fillStyle = '#ffe680'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText(text, 384, 62)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
/** one bubble for the whole town: whoever was poked has it, otherwise whoever you are nearest to */
function Chatter({ game }: { game: Game }) {
  const { t: tr } = useLocale()
  const words = useRef<THREE.Sprite>(null)
  const maps = useMemo(() => new Map<string, THREE.CanvasTexture>(), [])
  const s = useRef({ id: '', since: -99, poke: 0, said: {} as Record<string, number> })
  useFrame(({ camera }) => {
    const [q, w] = [s.current, words.current]
    if (!w) return
    const t = air.t
    const start = (id: string) => { q.id = id; q.since = t; q.said[id] = (q.said[id] ?? -1) + 1 }
    if (game.poked.n !== q.poke) { q.poke = game.poked.n; start(game.poked.id) }
    else if (t - q.since > (q.id ? 5.5 : 0)) {
      let [best, far] = ['', 4.2]
      for (const f of FOLK) { const d = Math.hypot(game.x - f.x, game.z - f.z) - f.r; if (d < far) [best, far] = [f.id, d] }
      if (best) start(best)
      else q.id = ''
    }
    const f = FOLK.find((a) => a.id === q.id)
    const age = t - q.since
    const show = f && age < 3.8 ? Math.min(1, age * 7, (3.8 - age) * 4) : 0
    w.visible = show > 0.01 && !game.close
    if (!f || !w.visible) return
    const text = tr(f.lines[q.said[f.id] % f.lines.length])
    let m = maps.get(text)
    if (!m) maps.set(text, (m = bubble(text)))
    if (w.material.map !== m) { w.material.map = m; w.material.needsUpdate = true }
    w.material.opacity = show
    // big ones say it from where you can read it
    const k = f.r > 2 && game.view !== 'classic' ? 0.75 : 0
    w.position.set(f.x + (game.x - f.x) * k, f.h + 0.55 - k * 1.4, f.z + (game.z - f.z) * k)
    const size = THREE.MathUtils.clamp(camera.position.distanceTo(w.position) * 0.32, 2.6, 7.5) * (0.8 + 0.2 * show)
    w.scale.set(size, size * (150 / 768), 1)
  })
  return <sprite ref={words} visible={false} renderOrder={9}><spriteMaterial transparent depthTest={false} toneMapped={false} /></sprite>
}
const sign = (text: string) => painted(620, 190, (x) => { x.fillStyle = '#6a4c8c'; x.fillRect(0, 0, 620, 190); x.fillStyle = '#ffe27a'; x.textAlign = 'center'; x.textBaseline = 'middle'; let n = 92; do x.font = `600 ${n--}px system-ui, sans-serif`; while (x.measureText(text).width > 560); x.fillText(text, 310, 98) })

export default function Gold({ game }: { game: Game }) {
  const { t: tr } = useLocale()
  const [map, title] = useMemo(() => [ground(), sign(tr({ en: 'Yellow Town', zh: '黄澄澄小镇' }))], [tr])
  return (
    <>
      <Sky />
      <Falling />
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
        <circleGeometry args={[FLOOR, 64]} />
        <meshStandardMaterial map={map} roughness={0.95} />
      </mesh>
      <Solid rough={0.95} build={place} />
      <Open rough={0.9} build={trees} sway={(_, y) => Math.max(0, y - 1) * 0.04} />
      <mesh position={[-6, 1.9, 14.7]}><planeGeometry args={[2.9, 0.86]} /><meshStandardMaterial map={title} roughness={0.8} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[POND.x, 0.03, POND.z]}><circleGeometry args={[POND.r, 40]} /><meshStandardMaterial color="#5cc4e8" roughness={0.12} metalness={0.2} /></mesh>

      {/* the belly, and who it belongs to */}
      <Spin f={(g) => { const p = game.poked.id === 'hill' ? air.t - game.poked.t : 99; const k = shake(p, 3); g.position.set(HILL.x, 0, HILL.z); g.scale.set(1 + Math.sin(p * 9) * 0.06 * k, 1 + Math.sin(air.t * 1.1) * 0.012 - Math.sin(p * 9) * 0.1 * k, 1 + Math.sin(p * 9 + 0.6) * 0.06 * k) }}>
        <Solid rough={0.45} build={() => [o('#ffcf2e', [0, 0, 0], [HILL.r, 3.15, HILL.r]), o('#f0b41c', [0, 1.15, HILL.r * 0.925], [0.16, 0.13, 0.07], [-0.3, 0, 0])]} />
        <Spin f={(g) => { const p = game.poked.id === 'hill' ? air.t - game.poked.t : 99; g.position.set(0, 3.02 + Math.sin(air.t * 0.8) * 0.12 + Math.abs(Math.sin(p * 9)) * 0.7 * shake(p, 3), 0); g.rotation.y = Math.atan2(game.x - HILL.x, game.z - HILL.z) }}>
          <group scale={1.05}><Solid rough={0.45} build={roo} /></group>
        </Spin>
      </Spin>

      <One id="milk" game={game}><Solid rough={0.4} build={milk} /></One>
      <One id="frog" game={game}><Solid rough={0.5} build={frog} /></One>
      <One id="thin" game={game}><Solid build={thin} /></One>
      <One id="cow" game={game}>
        <Solid rough={0.9} build={cow} />
        {/* she looks at you, but not with her head */}
        <Spin f={(g) => { const f = FOLK[4]; const a = Math.atan2(game.x - f.x, game.z - f.z) - f.yaw; g.position.x = THREE.MathUtils.clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1, 1) * 0.055 }}><Solid build={glance} /></Spin>
      </One>
      <One id="calf" game={game}><Solid rough={0.8} build={calf} /></One>
      <One id="worm" game={game}><Solid rough={0.35} build={worm} /></One>
      <One id="yaha" game={game}><Solid rough={0.8} build={yaha} /></One>
      <One id="bro" game={game}>
        <Solid rough={0.6} build={bro} />
        <Spin f={(g, t) => { const p = game.poked.id === 'bro' ? air.t - game.poked.t : 99; g.position.set(1.36, 1.72, 0.14); g.rotation.z = Math.sin(t * 2.4) * 0.12 + Math.sin(p * 15) * 0.7 * shake(p, 2) }}><Solid rough={0.7} build={little} /></Spin>
      </One>
      <One id="dogs" game={game}>
        <group position={[-0.62, 0, 0]} rotation={[0, 0.15, 0]}><Solid rough={0.8} build={dogThen} /></group>
        <group position={[0.85, 0.04, 0.1]} rotation={[0, -0.2, 0]}><Solid rough={0.8} build={dogNow} /></group>
      </One>
      <One id="bear" game={game}><Solid rough={0.7} build={bear} /></One>
      {/* come closer and he leaves the way he came */}
      <group position={[-14.6, 0, 7.6]} rotation={[0, 1.1, 0]}>
        <Solid rough={0.9} build={hedge} />
        <Spin f={(g) => { const d = Math.hypot(game.x + 14.6, game.z - 7.6); const p = game.poked.id === 'hedge' ? air.t - game.poked.t : 99; const want = p < 3 ? Math.max(0, p - 1) / 2 : THREE.MathUtils.clamp((6.5 - d) / 3.2, 0, 1); g.position.z += (0.75 - want * 1.45 - g.position.z) * 0.05 }}><Solid rough={0.7} build={dad} /></Spin>
      </group>
      <One id="ache" game={game}><Solid rough={0.6} build={ache} /></One>
      <One id="duck" game={game}><Solid rough={0.25} build={duck} /></One>
      <Spin f={(g, t) => { g.position.set(-10.7 + Math.sin(t * 0.3) * 0.2, 0.02 + Math.sin(t * 1.9) * 0.02, 3.6); g.rotation.y = 0.7 }}><Solid rough={0.5} build={quacker} /></Spin>
      <Spin f={(g) => { const u = (air.t * 0.42) % 3; const k = Math.min(1, u); g.visible = u < 1; g.position.set(-14.4 + k * 2.2, Math.sin(k * PI) * 1.5 - 0.35, 3.3); g.rotation.set(0, PI / 2, 0); g.rotateX((k - 0.5) * 2.2) }}><Solid rough={0.4} build={fish} /></Spin>
      <group position={[-9.6, 0, -8.6]} rotation={[0, 0.8, 0]}>
        <Solid rough={0.9} build={steps} />
        {SINGERS.map((s, i) => (
          <Spin key={i} f={(g) => {
            const p = game.poked.id === 'choir' ? air.t - game.poked.t : 99
            // conducted, they come in one after another; left alone, somebody is always giggling
            const k = Math.max(shake(Math.max(0, p - i * 0.12), 3.2) * +(p > i * 0.12), Math.sin(air.t * 0.7 + i * 1.9) > 0.55 ? 0.35 : 0.05)
            g.position.set(s.x, s.y + Math.abs(Math.sin(air.t * 10 + i)) * 0.16 * k, s.z)
            g.rotation.set(Math.sin(air.t * 10 + i) * 0.12 * k, 0, Math.sin(air.t * 5 + i * 2) * 0.14 * k)
          }}><Solid rough={0.5} build={() => singer(i)} /></Spin>
        ))}
      </group>
      <One id="sponge" game={game}><Solid rough={0.8} build={sponge} /></One>
      <One id="helper" game={game}><Solid rough={0.45} build={helper} /></One>
      <One id="shock" game={game}><Solid rough={0.6} build={shock} /></One>
      <Field game={game} />
      <group position={[4.9, 0, -6.6]} rotation={[0, -0.4, 0]}><Solid rough={0.4} build={pan} /></group>
      <One id="yolk" game={game}><Solid rough={0.25} build={yolk} /></One>
      <One id="flan" game={game}><Solid rough={0.35} build={flan} /></One>
      <One id="long" game={game}><Solid rough={0.6} build={long} /></One>
      <group position={[7.1, 0, 13.4]} rotation={[0, 0.23, 0]}>
        <Solid build={birds} />
        {BIRDS.map((b, i) => <Spin key={i} f={(g, t) => { const p = game.poked.id === 'birds' ? air.t - game.poked.t : 99; g.position.set(-0.9 + i * 0.95, 2.52 + Math.abs(Math.sin(p * 9 + i)) * 0.35 * shake(p, 1.6), 0); g.rotation.set(0, Math.sin(t * 0.9 + i * 2) * 0.5, Math.sin(t * 2 + i) * 0.06) }}><Solid rough={0.6} build={b} /></Spin>)}
      </group>
      {/* overhead, and round the foot of the belly */}
      <Spin f={(g) => { const a = air.t * 0.16; g.position.set(Math.cos(a) * 11, 5.6 + Math.sin(air.t * 0.9) * 0.35, Math.sin(a) * 11); g.rotation.set(0.25, -a, 0) }}>
        <Solid rough={0.6} build={flyer} />
        {([1, -1] as const).map((s) => <group key={s} scale={[s, 1, 1]}><Spin f={(g) => { g.position.set(0.3, 0.35, -0.4); g.rotation.z = Math.sin(air.t * 13) * 0.6 }}><Solid build={wing} /></Spin></group>)}
      </Spin>
      {Array.from({ length: 7 }, (_, i) => (
        <Spin key={i} f={(g) => { const a = -air.t * 0.24 - i * 0.24; g.position.set(HILL.x + Math.cos(a) * 4, Math.abs(Math.sin(air.t * 7 + i)) * 0.14, HILL.z + Math.sin(a) * 4); g.rotation.set(0, -a + PI, Math.sin(air.t * 7 + i) * 0.14) }}><Solid rough={0.4} build={bean(i % 3 === 1)} /></Spin>
      ))}
      <Chatter game={game} />
      <Gate at={[0, 0, 17.6]} color="#ffd84a" size={0.8} />
    </>
  )
}
