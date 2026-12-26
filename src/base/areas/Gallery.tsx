import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { giantAt, maskAt, WALL } from '../gallery'
import { ARMOUR, ASURA } from '../armour3d'
import type { Game } from '../game'
import type { Look } from '../Hero'
import { block, bone, hull, pair, plate, prism, solid, star } from '../shape'
import { TOYS } from './rules'
import { box, type G, put, Solid, torus, type V3 } from './shared'

const PI = Math.PI
/** many lights of different colours, one draw call */
function Glow({ build, gain = 2.3 }: { build: () => G[]; gain?: number }) {
  // oxlint-disable-next-line react/exhaustive-deps
  const g = useMemo(() => mergeGeometries(build()), [])
  return <mesh geometry={g}><meshBasicMaterial vertexColors color={[gain, gain, gain]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
}
const move = (gs: G[], p: V3, s: number, turn = 0) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(s, s, s)); return gs.map((g) => g.applyMatrix4(m)) }
const mir = (s: number, p: V3[]) => p.map(([x, y, z]): V3 => [x * s, y, z])
type Made = { body: G[]; glow: G[] }

/* ---- masks: a head about one unit tall, face to +z ---- */
const dome = (c: string) => put(hull([[0.3, 0.6, 0], [0.47, 0.32, -0.08], [0.47, 0, 0.08], [0.3, -0.46, 0.1], [0.2, 0.62, -0.26], [0.42, 0, -0.36], [0.2, -0.46, -0.22], [0.26, 0.5, 0.24], [0.18, -0.4, 0.28], [0.34, 0.14, 0.32]]), c)
const jaw = (c: string) => put(hull([[0.25, -0.12, 0.39], [0.2, -0.47, 0.31], [0.1, -0.26, 0.46], [0.35, -0.13, 0.18], [0.14, -0.53, 0.14]]), c)
const side = (s: number, c: string) => put(solid(mir(s, [[0.02, 0.63, 0], [0.31, 0.61, 0], [0.485, 0.32, -0.08], [0.485, 0, 0.08], [0.02, 0.63, -0.26], [0.43, 0, -0.37], [0.02, 0.5, 0.265], [0.27, 0.51, 0.25], [0.02, 0.1, 0.35], [0.35, 0.14, 0.33]])), c)
const EYES = {
  big: (s: number): V3[] => [[0.05, 0.1, 0.46], [0.16, 0.42, 0.35], [0.42, 0.4, 0.16], [0.49, 0.08, 0.14], [0.3, -0.08, 0.36], [0.27, 0.2, 0.46]].map(([x, y, z]) => [x * s, y, z]),
  sharp: (s: number): V3[] => mir(s, [[0.05, 0.06, 0.46], [0.3, 0.42, 0.28], [0.5, 0.4, 0.05], [0.42, 0.08, 0.2], [0.2, 0, 0.42], [0.28, 0.2, 0.42]]),
  round: (s: number): V3[] => Array.from({ length: 10 }, (_, i): V3 => [s * (0.25 + Math.cos(i * 0.628) * 0.22), 0.14 + Math.sin(i * 0.628) * 0.24, 0.4 - Math.max(0, Math.cos(i * 0.628)) * 0.2]).concat([[s * 0.24, 0.14, 0.47]]),
  visor: (s: number): V3[] => mir(s, [[0.02, 0.3, 0.42], [0.02, 0.06, 0.47], [0.44, 0.34, 0.12], [0.47, 0.08, 0.13], [0.26, 0.2, 0.44]]),
}
const eyes = (kind: keyof typeof EYES, a: string, b = a) => [put(solid(EYES[kind](1)), a), put(solid(EYES[kind](-1)), b)]
const horn = (c: string, pts: V3[], w = 0.05) => pts.slice(1).map((p, i) => bone(c, pts[i], p, w * (1 - i / pts.length), w * (1 - (i + 1) / pts.length) + 0.006))
const fin = (c: string, pts: [number, number][], p: V3, d = 0.05, r: V3 = [0, 0, 0]) => put(plate(pts, d), c, p, 1, r)
const [GOLD, SILVER, BLACK] = ['#e8b83a', '#c4ceda', '#171b24']
const both = (f: (s: 1 | -1) => G[]) => pair(f)
const HEADS: (() => Made)[] = [
  () => ({ body: [dome('#b8261f'), jaw(SILVER), put(block(0.12, 0.22, 0.1), GOLD, [0, 0.46, 0.32]), ...both((s) => horn(GOLD, [[s * 0.04, 0.5, 0.34], [s * 0.2, 0.62, 0.36], [s * 0.34, 1, 0.22]], 0.06))], glow: eyes('big', '#ff3a24') }),
  () => ({ body: [dome(BLACK), jaw(SILVER), side(1, '#26221c'), ...both((s) => [...horn(GOLD, [[s * 0.03, 0.4, 0.4], [s * 0.3, 0.72, 0.3], [s * 0.46, 1.02, 0.14]], 0.06), ...horn('#c0342c', [[s * 0.05, 0.42, 0.38], [s * 0.2, 0.78, 0.26], [s * 0.26, 1.02, 0.14]], 0.04), ...horn(GOLD, [[s * 0.06, 0.36, 0.4], [s * 0.42, 0.56, 0.24], [s * 0.62, 0.72, 0.06]], 0.045)]), put(prism(0.06, 0.06, 0.05), '#3a8adf', [0, 0.38, 0.41], 1, [PI / 2, 0, 0])], glow: eyes('big', '#ff4a30') }),
  () => ({ body: [dome('#a82420'), jaw('#a82420'), put(hull([[0.42, 0.36, 0.2], [0.44, 0, 0.18], [0.1, 0.34, 0.47], [0.1, -0.02, 0.5]]), SILVER), ...Array.from({ length: 7 }, (_, i) => put(block(0.035, 0.34, 0.04), BLACK, [(i - 3) * 0.115, 0.17, 0.485 - Math.abs(i - 3) * 0.055], 1, [0, (i - 3) * 0.2, 0])), fin(GOLD, [[-0.16, 0], [0.16, 0], [0.05, 0.16], [0, 0.32], [-0.05, 0.16]], [0, 0.42, 0.34])], glow: both((s) => [put(block(0.17, 0.05, 0.02), '#ff3020', [s * 0.17, 0.17, 0.5], 1, [0, s * 0.3, 0])]) }),
  () => ({ body: [dome(BLACK), jaw(SILVER), put(block(0.05, 0.66, 0.06), SILVER, [0, 0.24, 0.45], 1, [-0.12, 0, 0]), ...both((s) => horn(SILVER, [[s * 0.05, 0.4, 0.42], [s * 0.28, 0.58, 0.32], [s * 0.36, 0.72, 0.18]], 0.03)), put(torus(0.47, 0.02), '#d8281e', [0, 0.02, -0.02], [0.96, 1, 1], [0, 0, 0])], glow: eyes('round', '#ffd01e') }),
  () => ({ body: [dome('#22458f'), jaw(SILVER), fin(SILVER, [[-0.2, 0], [0.2, 0], [0.13, 0.24], [0, 0.72], [-0.13, 0.24]], [0, 0.32, 0.38], 0.05, [-0.3, 0, 0]), ...both((s) => horn(SILVER, [[s * 0.3, 0.44, 0.2], [s * 0.44, 0.6, 0.06]], 0.05))], glow: eyes('big', '#ff2e26') }),
  () => ({ body: [dome('#4a2f78'), jaw('#2d2044'), ...both((s) => [...horn('#d8b04a', [[s * 0.1, 0.52, 0.28], [s * 0.2, 0.74, 0.26], [s * 0.22, 0.98, 0.14]], 0.055), ...[0, 1, 2].map((k) => put(solid(mir(s, [[0.05, 0.36 - k * 0.2, 0.42 + k * 0.02], [0.38, 0.42 - k * 0.22, 0.26], [0.36, 0.35 - k * 0.22, 0.27], [0.06, 0.29 - k * 0.2, 0.45]])), ['#c0342c', SILVER, '#c0342c'][k]))]), fin('#d8b04a', star(0.13, 0.07, 3), [0, 0.42, 0.39])], glow: [put(prism(0.03, 0.03, 0.02), '#b070ff', [0, 0.42, 0.44], 1, [PI / 2, 0, 0])] }),
  () => ({ body: [dome('#c0201c'), jaw(SILVER), ...horn('#c0201c', [[0, 0.2, 0.44], [0, 0.66, 0.5], [0, 0.98, 0.34]], 0.1), ...both((s) => horn(SILVER, [[0, 0.92, 0.38], [s * 0.16, 1.1, 0.3]], 0.05))], glow: eyes('visor', '#2f9aff') }),
  () => ({ body: [dome('#c8cdd6'), jaw(SILVER), ...both((s) => [put(solid(mir(s, [[0, 0.62, 0.36], [0.2, 0.7, 0.24], [0.34, 0.5, 0.26], [0.04, 0.36, 0.45]])), '#c0342c')]), put(block(0.05, 0.42, 0.3), BLACK, [0, 0.58, 0.06])], glow: [put(solid(EYES.visor(1).map(([x, y, z]) => [x * 1.02, y * 1.25 - 0.02, z + 0.02])), '#ff4030'), put(solid(EYES.visor(-1).map(([x, y, z]) => [x * 1.02, y * 1.25 - 0.02, z + 0.02])), '#ff4030')] }),
  () => ({ body: [dome('#8c1f24'), jaw(SILVER), ...both((s) => [fin('#d0a030', [[0, 0], [s * 0.2, 0.44], [s * 0.42, 0.62], [s * 0.36, 0.32], [s * 0.5, 0.16], [s * 0.3, 0]], [s * 0.2, 0.3, 0.12], 0.04)]), fin('#d0a030', [[-0.06, 0], [0.06, 0], [0, 0.34]], [0, 0.4, 0.38])], glow: eyes('sharp', '#ffc21e') }),
  () => ({ body: [dome('#d02a72'), jaw(BLACK), ...[-3, -2, -1, 0, 1, 2, 3].map((k) => put(block(0.035, 0.74 - Math.abs(k) * 0.05, 0.05), k % 2 ? BLACK : '#e8edf5', [k * 0.1, 0.32, 0.45 - Math.abs(k) * 0.06], 1, [-0.12, k * 0.16, 0])), put(prism(0.05, 0.05, 0.05), GOLD, [0, 0.4, 0.5], 1, [PI / 2, 0, 0])], glow: eyes('big', '#46f07a') }),
  () => ({ body: [side(1, '#1c2028'), side(-1, '#2a9a4c'), put(hull([[0.3, 0, -0.1], [0.2, -0.46, 0.1], [0.36, 0, 0.1], [0.2, -0.4, -0.2]]), BLACK), jaw(BLACK), put(block(0.03, 1, 0.1), SILVER, [0, 0.12, 0.4]), ...both((s) => horn(SILVER, [[0, 0.32, 0.46], [s * 0.18, 0.52, 0.38], [s * 0.34, 0.96, 0.2]], 0.055))], glow: eyes('big', '#ff2c22') }),
  () => ({ body: [dome('#1d2a22'), jaw('#1d2a22'), fin('#d8342a', [[-0.44, 0.02], [0, -0.1], [0.44, 0.02], [0.52, 0.34], [0.2, 0.2], [0, 0.42], [-0.2, 0.2], [-0.52, 0.34]], [0, 0.4, 0.34], 0.1), put(block(0.3, 0.05, 0.04), '#e8c23a', [0, -0.3, 0.44])], glow: eyes('sharp', '#38e060') }),
  () => ({ body: [dome('#e8edf3'), jaw('#e8edf3'), put(hull([[0.24, 0.56, 0], [0.06, 1.12, -0.06], [0.2, 0.56, -0.2], [0.18, 0.5, 0.24]]), '#e8edf3'), put(block(0.7, 0.05, 0.04), BLACK, [0, -0.12, 0.4]), fin('#e8842a', [[-0.05, 0], [0.05, 0], [0, 0.2]], [0, 0.4, 0.36])], glow: eyes('big', '#ff8a1e') }),
  () => ({ body: [dome(BLACK), jaw(SILVER), put(torus(0.47, 0.05), SILVER, [0, 0.14, 0.24], [1, 1, 0.8]), ...both((s) => horn(SILVER, [[s * 0.1, 0.56, 0.3], [s * 0.26, 0.86, 0.22]], 0.05))], glow: [put(solid([...Array.from({ length: 8 }, (_, i): V3 => [Math.cos(i * 0.785 + 0.39) * 0.42, 0.14 + Math.sin(i * 0.785 + 0.39) * 0.42, 0.3]), ...Array.from({ length: 8 }, (_, i): V3 => [Math.cos(i * 0.785 + 0.39) * 0.24, 0.14 + Math.sin(i * 0.785 + 0.39) * 0.24, 0.46])]), '#e02a26')] }),
  () => ({ body: [dome('#20407e'), jaw(SILVER), ...both((s) => horn(GOLD, [[0, 0.42, 0.4], [s * 0.34, 0.62, 0.3], [s * 0.5, 0.98, 0.14]], 0.07)), put(hull([[0.52, 0.4, -0.1], [0.5, 0.2, -0.2], [0.4, 0.66, -0.2], [0.44, 0.44, 0.16]]), '#f08a1e')], glow: eyes('visor', '#ff9a24') }),
  () => ({ body: [dome('#c01e22'), jaw(BLACK), put(hull([[0.3, 0.64, 0.2], [0.34, 0.56, -0.26], [0.1, 0.76, -0.1], [0.24, 0.48, 0.38]]), '#c01e22'), put(block(0.52, 0.05, 0.14), BLACK, [0, 0.82, -0.24]), put(block(0.4, 0.05, 0.05), SILVER, [0, 0.02, 0.47])], glow: eyes('sharp', '#eaf4ff') }),
  () => ({ body: [dome(BLACK), jaw(BLACK), fin('#f07a1e', [[-0.3, -0.16], [0.3, -0.16], [0.4, 0.2], [0.18, 0.46], [-0.18, 0.46], [-0.4, 0.2]], [0, 0.14, 0.42], 0.05), fin(SILVER, [[-0.04, 0], [0.04, 0], [0.02, 0.66], [-0.02, 0.66]], [0, 0.46, 0.38], 0.04, [-0.25, 0, 0])], glow: both((s) => [put(solid(mir(s, [[0.08, 0.06, 0.48], [0.3, 0.26, 0.46], [0.24, 0.02, 0.47], [0.1, 0.16, 0.49]])), '#ffe9a0')]) }),
  () => ({ body: [dome('#e85a9a'), jaw(SILVER), ...[-2, -1, 0, 1, 2].map((k) => put(solid([[k * 0.17 - 0.1, 0.4, 0.2], [k * 0.17 + 0.1, 0.4, 0.2], [k * 0.17, 0.44, -0.25], [k * 0.3 + 0.05, 0.98 - Math.abs(k) * 0.1, -0.02]]), '#f07ab4')), put(hull([[0.47, 0.44, 0.14], [0.48, -0.02, 0.16], [0.06, 0.46, 0.4], [0.06, -0.04, 0.45]]), '#2a2f3a')], glow: eyes('big', '#ff9a30') }),
  () => ({ body: [side(1, '#2458b8'), side(-1, '#c82a2a'), put(hull([[0.3, 0, -0.1], [0.2, -0.46, 0.1], [0.36, 0, 0.1], [0.2, -0.4, -0.2]]), BLACK), jaw(SILVER), ...horn('#c82a2a', [[-0.2, 0.34, 0.42], [-0.26, 0.66, 0.36], [-0.22, 1.1, 0.2]], 0.08), ...horn('#2458b8', [[0.2, 0.34, 0.42], [0.36, 0.6, 0.4], [0.52, 0.84, 0.36]], 0.07)], glow: eyes('big', '#4aa4ff', '#ff4a3a') }),
  () => ({ body: [dome(BLACK), jaw(SILVER), put(torus(0.44, 0.04), SILVER, [0, 0.14, 0.32], [1, 1, 1]), ...both((s) => horn(SILVER, [[0, 0.2, 0.47], [s * 0.42, 0.62, 0.36]], 0.045))], glow: eyes('visor', '#ff3a9a') }),
  () => ({ body: [dome('#d8e02a'), jaw(BLACK), ...both((s) => horn('#d8e02a', [[s * 0.12, 0.5, 0.3], [s * 0.2, 0.76, 0.16], [s * 0.24, 1, -0.14]], 0.045))], glow: eyes('big', '#ff3424') }),
  () => ({ body: [dome('#eef2f6'), jaw(BLACK), ...both((s) => [put(solid(mir(s, [[0.08, 0.52, 0.16], [0.38, 0.44, 0.1], [0.2, 0.5, -0.12], [0.34, 1.02, 0.02]])), '#eef2f6'), put(solid(mir(s, [[0.16, 0.56, 0.18], [0.32, 0.5, 0.14], [0.31, 0.86, 0.06]])), '#c8281e')])], glow: eyes('sharp', '#ff3a2a') }),
  () => ({ body: [dome('#2a7fc8'), jaw(SILVER), put(torus(0.3, 0.05), '#f08a2a', [0, 0.52, 0.2], [1, 0.7, 1], [0.5, 0, 0]), ...both((s) => horn('#2a7fc8', [[s * 0.28, 0.46, 0.1], [s * 0.44, 0.76, -0.04]], 0.07))], glow: eyes('round', '#ffa030') }),
  () => ({ body: [dome('#5a3a9a'), jaw('#d8a0e0'), ...both((s) => [put(hull([[0.13, 0.13, 0.1], [0.13, -0.1, 0.1], [0.1, 0.1, -0.1], [0.1, -0.1, -0.08]]), '#b04ad0', [s * 0.24, 0.62, 0.1])])], glow: eyes('big', '#ffd23a') }),
]

/* ---- small statues of very tall people, one unit high, face to +z ---- */
type Pose = [V3, V3]
type Tall = { skin: string; coat: string; trim: string; eye: string; lamp: string | null; crest: (c: string) => G[]; chest: G[]; right: Pose; left: Pose; slant?: number }
const tall = (d: Tall): Made => {
  const arm = (s: number, [e, h]: Pose) => { const sh: V3 = [s * 0.15, 0.76, 0]; return [bone(d.skin, sh, e, 0.044, 0.036), bone(d.trim, e, h, 0.04, 0.032), put(block(0.06, 0.06, 0.06), d.skin, h)] }
  return {
    body: [
      put(hull([[0.15, 0.8, 0.03], [0.15, 0.8, -0.05], [0.14, 0.7, 0.07], [0.09, 0.52, 0.05], [0.09, 0.52, -0.05], [0.1, 0.44, 0.05], [0.1, 0.44, -0.05]]), d.skin), ...d.chest,
      ...pair((s) => [bone(d.coat, [s * 0.06, 0.47, 0], [s * 0.09, 0.26, 0.02], 0.056, 0.044), bone(d.trim, [s * 0.09, 0.26, 0.02], [s * 0.11, 0.05, 0], 0.046, 0.04), put(block(0.07, 0.05, 0.13), d.trim, [s * 0.11, 0.025, 0.02])]),
      ...arm(1, d.left), ...arm(-1, d.right),
      put(hull([[0.05, 0.99, 0], [0.066, 0.92, -0.03], [0.06, 0.87, 0.03], [0.03, 0.82, 0.05], [0.04, 0.83, -0.04], [0.03, 0.97, 0.05], [0.02, 0.9, 0.075]]), d.skin), ...d.crest(d.skin),
    ],
    glow: [...pair((s) => [put(solid(mir(s, [[0.012, 0.9, 0.078], [0.052, 0.93 + (d.slant ?? 0), 0.045], [0.058, 0.9, 0.035], [0.024, 0.88, 0.072]])), d.eye)]), ...(d.lamp ? [put(prism(0.024, 0.024, 0.02), d.lamp, [0, 0.69, 0.085], 1, [PI / 2, 0, 0])] : [])],
  }
}
const ridge = (c: string, h = 0.05) => [put(solid([[-0.008, 0.95, 0.06], [0.008, 0.95, 0.06], [0, 1 + h, 0.01], [0, 0.98, -0.05], [0, 0.9, -0.05]]), c)]
const panel = (c: string, pts: V3[]) => pair((s) => [put(solid(mir(s, pts)), c)])
const [RED, BLUE] = ['#c42a26', '#2c48a8']
const yoke: V3[] = [[0.03, 0.8, 0.045], [0.155, 0.81, 0.02], [0.145, 0.7, 0.078], [0.05, 0.66, 0.08], [0.09, 0.74, 0.03]]
const flank: V3[] = [[0.02, 0.62, 0.07], [0.09, 0.56, 0.056], [0.105, 0.44, 0.055], [0.02, 0.46, 0.06], [0.06, 0.52, 0.02]]
/** arms crossed for the beam: one upright, one level */
const beam: { right: Pose; left: Pose } = { right: [[-0.19, 0.62, 0.1], [-0.02, 0.82, 0.2]], left: [[0.2, 0.62, 0.08], [0, 0.66, 0.17]] }
const TALL: (() => Made)[] = [
  () => tall({ skin: '#c9d2de', coat: RED, trim: '#c9d2de', eye: '#fff0a0', lamp: '#4aa8ff', crest: (c) => ridge(c), chest: [...panel(RED, yoke), ...panel(RED, flank)], ...beam }),
  () => tall({ skin: RED, coat: RED, trim: RED, eye: '#ffe070', lamp: null, crest: () => [...ridge('#dfe6ee', 0.11), put(block(0.03, 0.03, 0.02), '#3adf8a', [0, 0.95, 0.07])], chest: [...panel('#dfe6ee', [[0.02, 0.8, 0.05], [0.165, 0.82, 0.02], [0.15, 0.74, 0.075], [0.03, 0.71, 0.085], [0.09, 0.8, -0.04]])], right: [[-0.21, 0.66, 0.06], [-0.06, 0.94, 0.09]], left: [[0.2, 0.62, 0.08], [0.02, 0.7, 0.17]] }),
  () => tall({ skin: '#c9d2de', coat: '#6a45b0', trim: RED, eye: '#fff6d0', lamp: '#4ac0ff', crest: (c) => [...ridge(c, 0.03), ...pair((s) => [put(solid(mir(s, [[0.02, 0.98, 0.03], [0.05, 0.99, 0], [0.03, 0.92, -0.05], [0.055, 1.02, -0.04]])), c)])], chest: [...panel(RED, flank), ...panel('#6a45b0', [[0.09, 0.81, 0.03], [0.156, 0.81, 0.01], [0.148, 0.68, 0.07], [0.09, 0.64, 0.075]]), ...panel(GOLD, [[0.02, 0.73, 0.088], [0.13, 0.79, 0.06], [0.13, 0.765, 0.065], [0.02, 0.705, 0.092]])], right: [[-0.24, 0.64, 0.04], [-0.27, 0.84, 0.1]], left: [[0.24, 0.64, 0.04], [0.27, 0.84, 0.1]] }),
  () => tall({ skin: '#b8c2d4', coat: BLUE, trim: '#1c2030', eye: '#fff0a0', lamp: '#5ad0ff', crest: (c) => [...ridge(c, 0.07), ...pair((s) => [put(solid(mir(s, [[0.03, 0.97, 0.03], [0.055, 0.94, 0], [0.04, 0.93, -0.04], [0.085, 1.05, -0.03]])), RED)])], chest: [...panel(BLUE, flank), ...panel(RED, yoke), fin(SILVER, star(0.055, 0.03, 3), [0, 0.69, 0.078], 0.012)], right: [[-0.22, 0.62, 0.1], [-0.12, 0.72, 0.28]], left: [[0.23, 0.7, -0.02], [0.3, 0.9, 0.02]] }),
  () => tall({ skin: '#c9d2de', coat: RED, trim: '#1c2030', eye: '#fff6d0', lamp: null, crest: (c) => [...ridge(c, 0.04), put(block(0.024, 0.036, 0.02), '#5ad0ff', [0, 0.955, 0.066])], chest: [...panel(RED, yoke), ...panel('#6a45b0', flank), put(torus(0.042, 0.011), '#1c2030', [0, 0.69, 0.088])], right: [[-0.2, 0.62, 0.05], [-0.22, 0.98, 0.1]], left: [[0.22, 0.6, 0.02], [0.32, 0.5, 0.12]] }),
  () => tall({ skin: '#c9d2de', coat: '#191c28', trim: RED, eye: '#5ab8ff', lamp: '#5ab8ff', slant: 0.045, crest: (c) => [...ridge(c, 0.02), ...pair((s) => [put(solid(mir(s, [[0.05, 0.93, 0.03], [0.066, 0.88, 0], [0.05, 0.9, -0.04], [0.1, 1.03, -0.05]])), c)])], chest: [...panel('#191c28', flank), ...panel(RED, [[0.06, 0.81, 0.04], [0.156, 0.81, 0.01], [0.148, 0.68, 0.07], [0.1, 0.62, 0.07]])], right: [[-0.23, 0.66, 0.1], [-0.15, 0.56, 0.26]], left: [[0.23, 0.66, 0.1], [0.15, 0.56, 0.26]] }),
]

/* ---- five machines and what they make ---- */
const wheel = (x: number, y: number, z: number, r = 0.075) => [put(prism(r, r, 0.07, 8), '#1b1d2b', [x, y, z], 1, [0, 0, PI / 2]), put(prism(r * 0.5, r * 0.5, 0.085, 6), '#c8d0e0', [x, y, z], 1, [0, 0, PI / 2])]
type Part = { stand: V3; park: V3; roll: V3; body: () => G[]; glow: () => G[] }
const leg = (s: 1 | -1, c: string): Part => ({
  stand: [s * 0.21, 0.42, 0], park: [s * 0.62, 0.21, 0.42], roll: [-PI / 2, 0, 0],
  body: () => [put(block(0.27, 0.62, 0.3), c, [0, 0.04, 0]), put(hull([[0.16, -0.24, 0.16], [0.16, -0.24, -0.16], [0.18, -0.42, 0.28], [0.18, -0.42, -0.18]]), c), put(block(0.2, 0.2, 0.04), SILVER, [0, 0.14, 0.16]), put(block(0.29, 0.05, 0.32), SILVER, [0, -0.14, 0]), ...[-0.24, 0.2].flatMap((y) => [...wheel(-0.15, y, -0.14), ...wheel(0.15, y, -0.14)])],
  glow: () => [put(block(0.15, 0.07, 0.02), '#8fe4ff', [0, 0.16, 0.185])],
})
const PARTS: Part[] = [
  leg(1, '#f0c020'), leg(-1, '#f07ab0'),
  {
    stand: [0, 1.06, 0], park: [0, 0.3, -0.1], roll: [-PI / 2, 0, 0],
    body: () => [put(hull([[0.36, 0.3, 0.16], [0.36, 0.3, -0.18], [0.24, -0.12, 0.18], [0.24, -0.12, -0.18], [0.2, 0.12, 0.28]]), '#d8342a'), put(block(0.46, 0.18, 0.34), SILVER, [0, -0.2, 0]), fin(GOLD, star(0.15, 0.08, 5), [0, 0.12, 0.27], 0.05), put(hull([[0.11, 0.34, 0.1], [0.11, 0.34, -0.1], [0.1, 0.54, 0.07], [0.1, 0.54, -0.08], [0.05, 0.38, 0.15]]), SILVER), fin(GOLD, [[-0.21, 0.19], [-0.05, 0.03], [0.05, 0.03], [0.21, 0.19], [0.05, 0.1], [0, 0.25], [-0.05, 0.1]], [0, 0.47, 0.09], 0.04), ...pair((s) => [fin('#d8342a', [[0, -0.16], [s * 0.34, 0.1], [s * 0.42, 0.42], [s * 0.1, 0.22]], [s * 0.16, 0.16, -0.24], 0.04)])],
    glow: () => pair((s) => [put(block(0.065, 0.026, 0.02), '#7ff0ff', [s * 0.045, 0.44, 0.13], 1, [0, s * 0.25, s * 0.2])]),
  },
  ...([[1, '#2f7fe0'], [-1, '#2fa05a']] as [1 | -1, string][]).map(([s, c]): Part => ({
    stand: [s * 0.5, 1.06, 0], park: [s * 0.62, 0.17, -0.5], roll: [-PI / 2, 0, 0],
    body: () => [put(block(0.25, 0.28, 0.32), c, [0, 0.2, 0]), put(block(0.18, 0.4, 0.22), c, [s * 0.02, -0.12, 0]), put(block(0.2, 0.15, 0.24), SILVER, [s * 0.02, -0.36, 0.02]), ...(s > 0 ? [fin(SILVER, [[0, -0.12], [0.2, -0.3], [0.2, -0.12], [0, 0.16]], [0.12, 0, 0], 0.03)] : [bone(SILVER, [0, -0.38, 0.06], [0, -0.74, 0.06], 0.05, 0.015)]), ...[-0.2, 0.2].flatMap((y) => [...wheel(-0.11, y, -0.13, 0.055), ...wheel(0.11, y, -0.13, 0.055)])],
    glow: () => [put(block(0.14, 0.05, 0.02), '#8fe4ff', [0, 0.22, 0.17])],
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

/** a whole person out of the parts that usually move, arms a little away from the sides */
const toy = (l: Look): Made => {
  const at = (g: G, x: number, y: number, tilt = 0) => g.rotateZ(tilt).translate(x, y, 0)
  const [r, g, b] = l.glowColor.map((c) => Math.min(1, c / 3))
  const lit = `#${new THREE.Color(r, g, b).getHexString()}`
  return {
    body: [...l.body, ...l.head.map((q) => at(q, 0, l.headY)), ...([1, -1] as const).flatMap((s) => [...l.arm(s).map((q) => at(q, l.armAt[0] * s, l.armAt[1], s * 0.2)), ...l.leg(s).map((q) => at(q, l.legX * s, 0.36))])],
    glow: l.glow.map((q) => put(at(q, 0, l.headY), lit)),
  }
}
const turn: (o: THREE.Group | null, t: number) => void = (o, t) => o && (o.rotation.y = t * 0.16)
/** eight round the edge and one in the middle, turning so that everybody gets a look */
function Suits() {
  const table = useRef<THREE.Group>(null)
  const made = useMemo(() => {
    const body: G[] = []
    const glow: G[] = []
    const add = (l: Look, p: V3, s: number, a = 0) => { const m = toy(l); body.push(...move(m.body, p, s, a)); glow.push(...move(m.glow, p, s, a)) }
    const round = [...ARMOUR.slice(0, 5), ...ASURA]
    round.forEach((f, i) => { const a = (i / round.length) * PI * 2; add(f(), [Math.sin(a) * 0.72, 0.8, Math.cos(a) * 0.72], 0.36, a) })
    add(ARMOUR[5](), [0, 1.12, 0], 0.46)
    return { body, glow }
  }, [])
  useFrame(({ clock }) => turn(table.current, clock.elapsedTime))
  return (
    <group position={[TOYS.x, 0, TOYS.z]}>
      <Solid rough={0.4} metal={0.3} build={() => [put(prism(0.62, 0.8, 0.12, 12), '#8e8778', [0, 0.06, 0]), put(prism(0.3, 0.42, 0.56, 10), '#39465e', [0, 0.4, 0])]} />
      <group ref={table}>
        <Solid rough={0.4} metal={0.3} build={() => [put(prism(1, 0.94, 0.1, 16), '#d9d2bf', [0, 0.72, 0]), put(prism(0.94, 0.94, 0.03, 16), '#1d2436', [0, 0.78, 0]), put(prism(0.27, 0.33, 0.34, 10), '#d9d2bf', [0, 0.94, 0])]} />
        <Solid rough={0.32} metal={0.3} build={() => made.body} />
        <Glow gain={1.8} build={() => made.glow} />
      </group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.8, 0]}><ringGeometry args={[0.95, 0.98, 32]} /><meshBasicMaterial color={[1.6, 1.3, 0.7]} toneMapped={false} /></mesh>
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
    HEADS.forEach((f, i) => { const [x, y] = maskAt(i); add(f(), [x, y + 0.17, 0.1], 0.27, 0) })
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
      <Suits />
    </>
  )
}
