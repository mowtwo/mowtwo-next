import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { Game } from '../game'
import { isVehicle } from '../gear'
import { Thing } from '../Held'
import type { ItemId } from '../items'
import { type Kit, type KitId, KITS, type Move, type Prop, type Stuff } from '../kits'
import { Vehicle3D } from '../Ride'
import { ball, block, bone, cone, type G, hull, pair, plate, prism, put, rock, solid, star, torus, type V3 } from '../shape'
import { CREST, FROSTED, KURO, level, ZAN } from '../souls3d'
import { Lit, Solid } from './shared'

/** Whatever comes flying out of somebody, drops on somebody or is swung at somebody. Made to look along +X, about a metre across. */
const PI = Math.PI
const flatten = (pts: [number, number][]): G => plate(pts, 0.06)
type Model = { solid?: () => G[]; lit?: () => G[]; color?: V3 }
const tin = (c: string, top: string): G[] => [put(prism(0.2, 0.2, 0.62, 12), c), put(prism(0.17, 0.2, 0.06, 12), '#d8dce4', [0, 0.33, 0]), put(prism(0.2, 0.17, 0.06, 12), '#d8dce4', [0, -0.33, 0]), put(prism(0.206, 0.206, 0.18, 12), top)]
const crate = (c: string, dark: string): G[] => [put(block(0.8, 0.8, 0.8, 0.05), c), put(block(0.16, 0.82, 0.82, 0.01), dark), put(block(0.3, 0.2, 0.02, 0.005), '#f4efe0', [0.2, 0.1, 0.41])]
const MODELS: Record<Stuff, Model> = {
  zan: { solid: () => level(ZAN()) }, kuro: { solid: () => level(KURO()) }, frosted: { solid: () => level(FROSTED()) },
  crest: { lit: () => [put(flatten(CREST()), '#fff', [0, 0, -0.03])], color: [0.7, 1.9, 3.2] },
  crestR: { solid: () => [put(plate(CREST(0.6, 0.2), 0.12), '#0c0c12', [-0.03, 0, -0.06])], lit: () => [put(plate(CREST(0.68, 0.12), 0.06), '#fff', [0.02, 0, -0.03])], color: [3, 0.25, 0.25] },
  icicle: { solid: () => [[0, 0, 0.62, 0.16], [0.26, 0.14, 0.4, 0.11], [-0.26, -0.1, 0.46, 0.12], [0.44, -0.1, 0.26, 0.08], [-0.44, 0.12, 0.28, 0.08]].map(([x, z, h, w], i) => put(cone, i % 2 ? '#d4f2ff' : '#9fdcf6', [x, h - 0.45, z], [w, h, w], [0, 0, -x * 0.7])) },
  icedrake: {
    solid: () => [
      ...Array.from({ length: 9 }, (_, i) => bone(i % 2 ? '#bfeaff' : '#8fd2f2', [0.35 - i * 0.14, Math.sin(i * 0.9) * 0.13, Math.cos(i * 0.9) * 0.07], [0.21 - i * 0.14, Math.sin((i + 1) * 0.9) * 0.13, Math.cos((i + 1) * 0.9) * 0.07], 0.13 - i * 0.012, 0.118 - i * 0.012)),
      ...Array.from({ length: 7 }, (_, i) => put(cone, '#eefaff', [0.24 - i * 0.14, Math.sin((i + 0.5) * 0.9) * 0.13 + 0.14, 0], [0.03, 0.1, 0.03], [0, 0, 0.5])),
      put(solid([[0.32, 0.14, 0.1], [0.32, 0.14, -0.1], [0.36, 0, 0.12], [0.36, 0, -0.12], [0.74, 0.1, 0.05], [0.74, 0.1, -0.05], [0.72, 0.03, 0], [0.5, 0.19, 0]]), '#bfeaff'), put(solid([[0.36, -0.02, 0.08], [0.36, -0.02, -0.08], [0.64, -0.12, 0.04], [0.64, -0.12, -0.04], [0.42, -0.12, 0]]), '#8fd2f2'),
      ...pair((s) => [bone('#eefaff', [0.4, 0.16, s * 0.07], [0.12, 0.36, s * 0.16], 0.03, 0.005), put(solid([[0.1, 0.06, s * 0.08], [-0.12, 0.04, s * 0.08], [-0.2, 0.4, s * 0.5], [-0.42, 0.24, s * 0.56], [-0.32, 0.06, s * 0.3]]), '#d4f2ff')]),
    ],
    lit: () => pair((s) => [put(rock, '#fff', [0.5, 0.11, s * 0.085], 0.025)]), color: [2.8, 0.5, 0.4],
  },
  card: { solid: () => [put(block(0.6, 0.86, 0.04, 0.02), '#fdf3da'), put(block(0.5, 0.74, 0.05, 0.02), '#7a3ab8'), put(flatten(star(0.2, 0.09)), '#ffd84a', [0, 0, 0.02]), put(flatten(star(0.2, 0.09)), '#ffd84a', [0, 0, -0.04])] },
  carton: { solid: () => crate('#c89a5a', '#e8d0a0') },
  brolly: { solid: () => [put(new THREE.ConeGeometry(0.62, 0.36, 8, 1, true).toNonIndexed(), '#ffd23a', [0.3, 0, 0], 1, [0, 0, -PI / 2]), put(cone, '#e8b81a', [0.42, 0, 0], [0.16, 0.2, 0.16], [0, 0, -PI / 2]), bone('#6a4a2c', [-0.62, 0, 0], [0.45, 0, 0], 0.03, 0.03), put(torus(0.09, 0.03, PI), '#6a4a2c', [-0.62, -0.09, 0], 1, [0, 0, PI / 2])] },
  bomb: { solid: () => [put(rock, '#2a2c38', [0, 0, 0], 0.36), put(prism(0.1, 0.1, 0.12, 8), '#6a7080', [0.1, 0.36, 0]), bone('#c8a868', [0.1, 0.42, 0], [0.26, 0.58, 0], 0.025, 0.02)], lit: () => [put(rock, '#fff', [0.28, 0.6, 0], 0.08)], color: [3, 1.6, 0.4] },
  star: { lit: () => [put(flatten(star(0.5, 0.22)), '#fff', [0, 0, -0.03])], color: [2.8, 2.2, 0.7] },
  note: { lit: () => [put(rock, '#fff', [-0.12, -0.3, 0], [0.17, 0.13, 0.1]), put(block(0.05, 0.7, 0.05, 0.01), '#fff', [0.02, 0.02, 0]), put(flatten([[0, 0.12], [0.3, -0.06], [0.26, -0.16], [0, 0]]), '#fff', [0.03, 0.25, -0.03])], color: [0.7, 1.9, 3] },
  wrench: { solid: () => [bone('#c8ccd4', [-0.45, 0, 0], [0.3, 0, 0], 0.07, 0.07), put(torus(0.17, 0.07, PI * 1.4), '#d8dce4', [0.42, 0, 0], 1, [0, 0, 0.9]), put(torus(0.1, 0.05), '#d8dce4', [-0.5, 0, 0])] },
  shovel: { solid: () => [bone('#8a5a34', [-0.6, 0, 0], [0.2, 0, 0], 0.045, 0.045), put(solid([[0.2, 0.2, 0], [0.2, -0.2, 0], [0.55, 0.17, 0.05], [0.55, -0.17, 0.05], [0.72, 0, 0.02], [0.3, 0, -0.05]]), '#b8bcc8'), bone('#8a5a34', [-0.6, 0.13, 0], [-0.6, -0.13, 0], 0.045, 0.045)] },
  shuriken: { solid: () => [put(flatten(star(0.55, 0.15, 4)), '#c8d0dc', [0, 0, -0.03]), put(torus(0.11, 0.04), '#3a4050')] },
  boomerang: { solid: () => [put(flatten([[-0.45, -0.3], [-0.32, -0.42], [0.1, -0.12], [0.1, 0.12], [-0.32, 0.42], [-0.45, 0.3], [-0.12, 0]]), '#e8b83a', [0.1, 0, -0.03])], lit: () => pair((s) => [put(block(0.4, 0.05, 0.09, 0.01), '#fff', [-0.12, s * 0.24, 0], 1, [0, 0, s * -0.7])]), color: [2.6, 2.3, 1.2] },
  cog: { solid: () => [put(prism(0.32, 0.32, 0.16, 12), '#a8b0c0', [0, 0, 0], 1, [PI / 2, 0, 0]), ...Array.from({ length: 8 }, (_, i) => put(block(0.16, 0.16, 0.15, 0.02), '#8a94a8', [Math.cos(i * PI / 4) * 0.37, Math.sin(i * PI / 4) * 0.37, 0], 1, [0, 0, i * PI / 4])), put(prism(0.11, 0.11, 0.18, 8), '#3a4050', [0, 0, 0], 1, [PI / 2, 0, 0])] },
  leaf: { solid: () => [put(solid([[-0.45, 0, 0], [0.5, 0, 0.02], [0, 0.23, 0.05], [0, -0.23, 0.05], [-0.2, 0.18, 0], [0.1, 0, -0.06]]), '#5ac04a'), bone('#2f8a3a', [-0.6, 0, 0.03], [0.35, 0, 0.07], 0.02, 0.012)] },
  scroll: { solid: () => [put(block(0.6, 0.44, 0.04, 0.01), '#f4efe0'), ...pair((s) => [bone('#8a5a34', [s * 0.32, 0.3, 0], [s * 0.32, -0.3, 0], 0.05, 0.05)]), ...[0.1, 0, -0.1].map((y) => put(block(0.4, 0.03, 0.05, 0.005), '#3a6ab8', [0, y, 0]))] },
  anvil: { solid: () => [put(block(0.7, 0.2, 0.32, 0.04), '#4a5060', [0, 0.18, 0]), put(solid([[0.35, 0.28, 0.14], [0.35, 0.28, -0.14], [0.35, 0.1, 0.1], [0.35, 0.1, -0.1], [0.66, 0.25, 0]]), '#4a5060'), put(block(0.3, 0.26, 0.24, 0.03), '#3a4050', [0, -0.03, 0]), put(block(0.56, 0.14, 0.36, 0.03), '#4a5060', [0, -0.2, 0])] },
  pipe: { solid: () => [put(prism(0.36, 0.36, 1.5, 14), '#3aa848', [0, 0.3, 0]), put(prism(0.46, 0.46, 0.34, 14), '#4ac058', [0, -0.42, 0]), put(prism(0.35, 0.35, 0.02, 14), '#143a1c', [0, -0.6, 0])] },
  shell: { solid: () => [put(ball, '#3aa848', [0, 0.02, 0], [0.42, 0.32, 0.4]), put(torus(0.38, 0.07), '#f4e8c8', [0, -0.08, 0], 1, [PI / 2, 0, 0]), ...[[0, 0.3], [0.28, 0.16], [-0.28, 0.16]].map(([x, y]) => put(prism(0.09, 0.13, 0.05, 6), '#2a8a38', [x, y, 0.08], 1, [0.2, 0, -x * 2]))] },
  fly: { solid: () => [put(rock, '#2a2c38', [0, 0, 0], [0.24, 0.17, 0.17]), ...pair((s) => [put(rock, '#c8303a', [0.2, 0.05, s * 0.1], 0.08), put(solid([[0, 0.12, s * 0.05], [-0.3, 0.42, s * 0.34], [-0.42, 0.24, s * 0.26], [-0.2, 0.1, s * 0.1]]), '#d8ecff')])] },
  tooth: { lit: () => [put(solid([[-0.4, 0.3, 0.02], [-0.4, -0.3, 0.02], [0.1, 0.32, 0], [0.75, 0, 0], [0.1, -0.1, 0], [-0.1, 0, 0.08]]), '#fff')], color: [2.4, 2.6, 3] },
  claw: { lit: () => [-0.24, 0, 0.24].map((y) => put(solid([[-0.4, y - 0.05, 0], [-0.4, y + 0.05, 0], [0.1, y + 0.16, 0.03], [0.6, y - 0.05, 0], [0.1, y + 0.03, -0.03]]), '#fff')), color: [3, 1.7, 0.5] },
  wing: { lit: () => pair((s) => [put(solid([[0, 0, s * 0.1], [-0.3, 0.2, s * 0.9], [-0.7, 0.1, s * 0.8], [-0.5, -0.1, s * 0.3], [0, 0.08, s * 0.3]]), '#fff')]), color: [1, 1.7, 3] },
  wolf: { lit: () => [put(solid([[-0.3, 0.28, 0.24], [-0.3, 0.28, -0.24], [-0.35, -0.2, 0.2], [-0.35, -0.2, -0.2], [0.25, 0.12, 0.16], [0.25, 0.12, -0.16], [0.6, 0, 0.07], [0.6, 0, -0.07], [0.5, -0.14, 0]]), '#fff'), ...pair((s) => [put(solid([[-0.28, 0.24, s * 0.08], [-0.28, 0.24, s * 0.26], [-0.1, 0.24, s * 0.17], [-0.3, 0.6, s * 0.22]]), '#fff')]), put(solid([[-0.1, -0.2, 0.1], [-0.1, -0.2, -0.1], [0.42, -0.36, 0.05], [0.42, -0.36, -0.05], [-0.1, -0.32, 0]]), '#fff')], color: [1.5, 1.9, 2.8], solid: () => pair((s) => [put(rock, '#1c2030', [0.2, 0.14, s * 0.15], 0.06)]) },
  dragon: { solid: () => [
    put(hull([[0.2, 0.2, 0.1], [0.18, -0.05, 0.1], [0.12, 0.12, 0.7], [0.1, 0, 0.7], [0.22, 0.05, -0.2]]), '#3a7ad8', [0, 0, 0], 1, [0, PI / 2, 0]), put(hull([[0.14, -0.1, 0.05], [0.09, -0.16, 0.6], [0.14, -0.2, 0]]), '#2a5ab0', [0, 0, 0], 1, [0, PI / 2, 0]),
    ...pair((s) => [put(solid([[-0.05, 0.18, s * 0.1], [0.05, 0.18, s * 0.14], [0, 0.2, s * 0.2], [-0.5, 0.52, s * 0.26]]), '#f4e0a0'), bone('#f4e0a0', [0.65, 0.05, s * 0.1], [0.2, -0.2, s * 0.45], 0.02, 0.01), put(solid([[-0.3, 0.1, s * 0.1], [-0.9, 0.9, s * 0.8], [-1.1, 0.3, s * 0.7], [-0.7, 0, s * 0.2], [-0.8, 0.4, s * 0.5]]), '#2a5ab0')]),
    ...[0, 1, 2, 3, 4].map((i) => put(rock, i % 2 ? '#3a7ad8' : '#2f6ac8', [-0.35 - i * 0.24, Math.sin(i * 1.1) * 0.16 + 0.02, 0], 0.22 - i * 0.032)),
  ], lit: () => pair((s) => [put(rock, '#fff', [0.18, 0.15, s * 0.16], 0.055)]), color: [3, 0.8, 0.3] },
  horn: { solid: () => pair((s) => [put(solid([[-0.4, 0, s * 0.1], [-0.4, 0.14, s * 0.2], [-0.4, 0, s * 0.3], [0.15, 0.1, s * 0.4], [0.15, -0.02, s * 0.36], [0.65, 0.22, s * 0.14]]), '#5a4a8a')]) },
  horseshoe: { solid: () => [put(torus(0.3, 0.08, PI * 1.4), '#c8ccd4', [0, 0, 0], 1, [0, 0, -0.6])] },
  ufo: { solid: () => [put(prism(0.35, 0.8, 0.16, 16), '#b8c0cc', [0, 0.02, 0]), put(prism(0.8, 0.4, 0.14, 16), '#8a94a8', [0, -0.12, 0])], lit: () => [put(ball, '#fff', [0, 0.14, 0], [0.3, 0.26, 0.3]), ...Array.from({ length: 8 }, (_, i) => put(rock, '#fff', [Math.cos(i * PI / 4) * 0.7, -0.05, Math.sin(i * PI / 4) * 0.7], 0.06))], color: [0.8, 2.6, 1.2] },
  rocket: { solid: () => [put(prism(0.2, 0.2, 0.7, 10), '#eef1f6', [0, 0, 0], 1, [0, 0, -PI / 2]), put(cone, '#e0402a', [0.5, 0, 0], [0.2, 0.34, 0.2], [0, 0, -PI / 2]), ...[0, 1, 2].map((i) => put(solid([[-0.1, 0.15, 0.02], [-0.1, 0.15, -0.02], [-0.4, 0.15, 0.02], [-0.5, 0.42, 0], [-0.4, 0.15, -0.02]]), '#e0402a', [0, 0, 0], 1, [i * 2.09, 0, 0]))], lit: () => [put(cone, '#fff', [-0.6, 0, 0], [0.13, 0.5, 0.13], [0, 0, PI / 2])], color: [3, 1.5, 0.4] },
  moon: { lit: () => [put(torus(0.4, 0.13, PI * 1.25), '#fff', [0, 0, 0], 1, [0, 0, PI * 0.9])], color: [2.7, 2.3, 1.1] },
  heart: { lit: () => [put(flatten([[0, -0.42], [0.42, 0.05], [0.4, 0.28], [0.22, 0.38], [0, 0.22], [-0.22, 0.38], [-0.4, 0.28], [-0.42, 0.05]]), '#fff', [0, 0, -0.03])], color: [3, 0.7, 1.7] },
  wand: { solid: () => [bone('#ff8ac8', [-0.55, 0, 0], [0.3, 0, 0], 0.04, 0.035)], lit: () => [put(flatten(star(0.3, 0.14)), '#fff', [0.45, 0, -0.03])], color: [3, 2, 0.7] },
  clock: { solid: () => [put(prism(0.5, 0.5, 0.16, 20), '#d83a5a', [0, 0, 0], 1, [PI / 2, 0, 0]), put(prism(0.42, 0.42, 0.2, 20), '#fffdf4', [0, 0, 0], 1, [PI / 2, 0, 0]), ...pair((s) => [put(ball, '#e8b83a', [s * 0.32, 0.48, 0], [0.16, 0.13, 0.13]), bone('#8a2a3a', [s * 0.25, -0.42, 0], [s * 0.36, -0.6, 0], 0.05, 0.04), put(block(0.05, 0.26, 0.03, 0.01), '#22242e', [0, -0.12, s * 0.11]), put(block(0.05, 0.36, 0.03, 0.01), '#22242e', [0, 0.16, s * 0.11])])] },
  bed: { solid: () => [put(block(1.7, 0.2, 0.9, 0.04), '#7a5232', [0, -0.15, 0]), put(block(1.6, 0.2, 0.84, 0.07), '#f4f0fa', [0, 0.04, 0]), put(block(1.05, 0.12, 0.88, 0.05), '#6a8ad8', [0.25, 0.14, 0]), put(block(0.36, 0.14, 0.6, 0.06), '#ffffff', [-0.58, 0.2, 0]), put(block(0.1, 0.7, 0.92, 0.03), '#6a4428', [-0.86, 0.05, 0])] },
  pillow: { solid: () => [put(hull([[0.4, 0.27, 0.02], [0.4, -0.27, 0.02], [0.28, 0.16, 0.16], [0.28, -0.16, 0.16], [0.28, 0.16, -0.16], [0.28, -0.16, -0.16]]), '#f4f0fa'), put(block(0.5, 0.06, 0.32, 0.02), '#a8c8ff')] },
  fruit: { solid: () => [put(rock, '#d8246a', [0, 0, 0], [0.34, 0.42, 0.34]), ...Array.from({ length: 9 }, (_, i) => { const [a, y] = [i * 2.4, -0.24 + i * 0.06]; const w = 0.3 * Math.sqrt(1 - (y / 0.45) ** 2); return put(cone, '#8ad04a', [Math.cos(a) * (w + 0.05), y, Math.sin(a) * (w + 0.05)], [0.06, 0.2, 0.06], [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]) }), ...[-0.3, 0, 0.3].map((r) => put(cone, '#6ab83a', [r * 0.3, 0.48, 0], [0.06, 0.26, 0.06], [0, 0, -r]))] },
  shuttle: { solid: () => [put(ball, '#f4e8d0', [0.3, 0, 0], 0.15), put(new THREE.ConeGeometry(0.32, 0.5, 10, 1, true).toNonIndexed(), '#ffffff', [0, 0, 0], 1, [0, 0, -PI / 2]), put(torus(0.2, 0.025), '#c8303a', [0.08, 0, 0], 1, [0, PI / 2, 0])] },
  racket: { solid: () => [put(torus(0.27, 0.035), '#e04a3a', [0.4, 0, 0], [1.2, 1, 1]), bone('#c8ccd4', [0.08, 0, 0], [-0.3, 0, 0], 0.022, 0.022), bone('#2a2c38', [-0.3, 0, 0], [-0.62, 0, 0], 0.045, 0.045), ...[-0.15, 0, 0.15].flatMap((q) => [put(block(0.58, 0.01, 0.01, 0.002), '#f4f6fa', [0.4, q, 0]), put(block(0.01, 0.48, 0.01, 0.002), '#f4f6fa', [0.4 + q, 0, 0])])] },
  bill: { solid: () => [put(block(0.8, 0.36, 0.03, 0.006), '#9ccf90'), put(block(0.7, 0.27, 0.04, 0.006), '#c8e6b8'), put(prism(0.1, 0.1, 0.05, 10), '#2c6a3a', [0, 0, 0], 1, [PI / 2, 0, 0])] },
  stoneB: { solid: () => [put(prism(0.2, 0.3, 0.1, 12), '#1a1c26', [0, 0.05, 0]), put(prism(0.3, 0.2, 0.1, 12), '#2a2e3c', [0, -0.05, 0])] },
  stoneW: { solid: () => [put(prism(0.2, 0.3, 0.1, 12), '#ffffff', [0, 0.05, 0]), put(prism(0.3, 0.2, 0.1, 12), '#dce0ea', [0, -0.05, 0])] },
  canGold: { solid: () => tin('#e8b83a', '#c8242c') },
  keycap: { solid: () => [put(hull([[0.34, -0.2, 0.34], [0.34, -0.2, -0.34], [0.24, 0.2, 0.24], [0.24, 0.2, -0.28]]), '#f3f1ea'), put(block(0.34, 0.02, 0.34, 0.03), '#a58aff', [0, 0.205, -0.02])] },
  board: { solid: () => [put(block(1.1, 0.1, 0.42, 0.03), '#2a3044'), ...[0, 1, 2, 3].flatMap((r) => Array.from({ length: 10 }, (_, i) => put(block(0.085, 0.06, 0.08, 0.012), (i + r) % 9 ? '#f3f1ea' : '#a58aff', [-0.46 + i * 0.102, 0.075, -0.14 + r * 0.094])))] },
  pad: { solid: () => [put(hull([[0.42, 0.2, 0.1], [0.46, 0.02, 0.1], [0.5, -0.3, 0.06], [0.34, -0.3, 0.06], [0.2, -0.08, 0.1], [0.42, 0.2, -0.08], [0.5, -0.3, -0.04], [0.34, -0.3, -0.04]]), '#2c2840'), put(block(0.13, 0.04, 0.05, 0.01), '#d8dce8', [-0.27, 0.06, 0.11]), put(block(0.04, 0.13, 0.05, 0.01), '#d8dce8', [-0.27, 0.06, 0.11]), ...[[0.06, 0, '#ff5a6a'], [-0.06, 0, '#5a9aff'], [0, 0.06, '#5ae08a'], [0, -0.06, '#ffd24a']].map(([x, y, c]) => put(prism(0.028, 0.028, 0.05, 8), c as string, [0.27 + (x as number), 0.06 + (y as number), 0.11], 1, [PI / 2, 0, 0]))] },
  cart: { solid: () => [put(block(0.5, 0.56, 0.14, 0.03), '#8f8aa0'), put(block(0.38, 0.32, 0.03, 0.01), '#ffd24a', [0, 0.06, 0.07]), put(block(0.2, 0.12, 0.03, 0.006), '#8a4ad8', [0, 0.08, 0.085]), put(block(0.36, 0.06, 0.1, 0.01), '#3a3648', [0, -0.29, 0])] },
  canBlue: { solid: () => tin('#2f6ad8', '#c8ccd8') },
  egg: { solid: () => [put(ball, '#fdf3e0', [0, 0, 0], [0.25, 0.32, 0.25])] },
  bullet: { lit: () => [put(prism(0.05, 0.1, 0.7, 8), '#fff', [0, 0, 0], 1, [0, 0, -PI / 2])], color: [3, 2.2, 0.8] },
  ticket: { solid: () => [put(block(0.62, 0.8, 0.03, 0.01), '#fdf8e8'), put(block(0.62, 0.16, 0.04, 0.01), '#3a6ab8', [0, 0.3, 0]), ...[0.1, -0.03, -0.16].map((y) => put(block(0.44, 0.04, 0.04, 0.005), '#8a8e9a', [0, y, 0])), put(block(0.22, 0.12, 0.045, 0.01), '#d8302a', [0.14, -0.3, 0], 1, [0, 0, 0.3])] },
  cap: { solid: () => [put(ball, '#e8322c', [0, 0, 0], [0.34, 0.26, 0.34]), put(block(0.42, 0.05, 0.42, 0.02), '#ffffff', [0.32, -0.08, 0]), put(prism(0.1, 0.1, 0.05, 10), '#ffffff', [0, 0.25, 0])] },
  meat: { solid: () => [put(rock, '#a8582c', [0, 0, 0], [0.36, 0.28, 0.28]), ...pair((s) => [bone('#f8f0dc', [s * 0.3, 0, 0], [s * 0.56, 0, 0], 0.06, 0.06), put(rock, '#f8f0dc', [s * 0.6, 0.06, 0], 0.09), put(rock, '#f8f0dc', [s * 0.6, -0.06, 0], 0.09)])] },
  puddle: { lit: () => [put(rock, '#fff', [0.06, 0, 0], [0.26, 0.24, 0.24]), put(cone, '#fff', [-0.26, 0, 0], [0.2, 0.44, 0.2], [0, 0, PI / 2])], color: [0.35, 1.2, 2.4] },
  arrow: { solid: () => [bone('#8a5a34', [-0.6, 0, 0], [0.5, 0, 0], 0.025, 0.025), put(cone, '#c8d0dc', [0.6, 0, 0], [0.07, 0.24, 0.07], [0, 0, -PI / 2]), ...pair((s) => [put(solid([[-0.6, 0, 0.01], [-0.35, 0, -0.01], [-0.48, s * 0.13, 0], [-0.68, s * 0.13, 0.01]]), '#6af09a')])] },
  cube: { solid: () => [put(block(0.74, 0.74, 0.74, 0.03), '#a8743c'), put(block(0.76, 0.2, 0.76, 0.02), '#5ac04a', [0, 0.28, 0])] },
  sack: { solid: () => [put(hull([[0.3, 0.2, 0.14], [0.34, -0.35, 0.18], [0.3, 0.2, -0.14], [0.34, -0.35, -0.18], [0.2, 0.36, 0]]), '#6a5ab0'), put(block(0.4, 0.26, 0.1, 0.03), '#8a7ad0', [0, -0.16, 0.2]), put(torus(0.12, 0.03, PI), '#4a3c88', [0, 0.36, 0])] },
  hookclaw: { solid: () => [put(rock, '#ff9a5a', [-0.1, 0, 0], [0.28, 0.24, 0.24]), ...[-0.17, 0, 0.17].map((y) => put(solid([[0.05, y - 0.06, 0.05], [0.05, y + 0.06, 0.05], [0.05, y, -0.07], [0.5, y - 0.07, 0]]), '#f4f6fa'))] },
  shield5: { solid: () => [put(prism(0.5, 0.5, 0.1, 5), '#3a3042', [0, 0, 0], 1, [PI / 2, 0, 0])], lit: () => Array.from({ length: 5 }, (_, i) => put(rock, '#fff', [Math.sin(i * PI * 0.4) * 0.3, Math.cos(i * PI * 0.4) * 0.3, 0], [0.12, 0.12, 0.1])), color: [3, 1.8, 0.5] },
  ghost: { solid: () => [put(ball, '#eef2fc', [0, 0.14, 0], [0.34, 0.34, 0.32]), put(prism(0.33, 0.46, 0.5, 9), '#eef2fc', [0, -0.16, 0]), ...pair((s) => [put(rock, '#1c2030', [0.3, 0.18, s * 0.12], [0.06, 0.09, 0.06])])] },
  ear: { solid: () => pair((s) => [put(solid([[-0.2, 0, s * 0.1], [-0.2, 0.16, s * 0.18], [-0.2, -0.1, s * 0.2], [0.1, 0.1, s * 0.22], [0.6, 0.18, s * 0.34]]), '#f4c8a0')]) },
}
export function PropModel({ id }: { id: Prop }) {
  if (id.startsWith('item:')) return <group rotation={[0, PI / 2, 0]}><Thing id={id.slice(5) as ItemId} /></group>
  const car = id.slice(4)
  if (id.startsWith('car:') && isVehicle(car)) return <group rotation={[0, PI / 2, 0]} scale={0.8}><Vehicle3D id={car} /></group>
  const m = MODELS[id as Stuff]
  return <>{m.solid && <Solid rough={0.5} build={m.solid} />}{m.lit && <Lit color={m.color ?? [2, 2, 2]} build={m.lit} />}</>
}

const inHand = (m: Move) => !m.shot
/** `kit`: only what this one can throw is ever built */
export function FightProps({ game, kit }: { game: Game; kit: KitId }) {
  const moves = Object.values(KITS[kit] as Kit).filter((m) => m.prop)
  const all = useRef<Record<string, (THREE.Group | null)[]>>({})
  useFrame(({ clock }) => {
    const [s, t] = [game.side, clock.elapsedTime]
    for (const m of moves) {
      const groups = all.current[m.id] ?? []
      const size = m.size ?? 1
      if (inHand(m)) {
        const g = groups[0]
        if (!g) continue
        const q = s.move?.m === m ? s.move : null
        const car = m.prop!.startsWith('car:')
        const item = m.prop!.startsWith('item:')
        g.visible = !!q && q.t > m.at * 0.35
        if (!q || !g.visible) continue
        const d = s.dir
        const beat = m.more ? Math.sin(q.t * 34) : 0
        // up and back, then over and down
        const u = Math.min(1.25, q.t / Math.max(0.05, m.at))
        const swing = m.more ? beat * 0.9 : 1.2 - u * u * 1.25
        g.scale.set(size, size, size)
        if (car) { g.position.set(game.x - d * 0.2, s.y, 0.2); g.rotation.set(0, d > 0 ? 0 : PI, 0) }
        else if (m.fall) { g.position.set(game.x + d * 0.35, s.y + 0.1, 0.25); g.rotation.set(0, d > 0 ? 0 : PI, item ? -2.6 : -1.57) }
        else if (m.rise && m.pose === 'rise') { g.position.set(game.x + Math.cos(t * 22) * 0.4, s.y + 1.9, Math.sin(t * 22) * 0.4); g.rotation.set(0, t * 22, item ? 0 : 1.57) }
        else if (m.pose === 'spin') { g.position.set(game.x + Math.cos(t * 26) * 1.1, s.y + 0.95, Math.sin(t * 26) * 1.1); g.rotation.set(0, -t * 26, item ? -1.57 : 0) }
        else { g.position.set(game.x + d * (0.85 + (m.more ? Math.abs(beat) * 0.6 : Math.min(0.5, u * 0.4))), s.y + 1.05 + (m.pose === 'lift' ? u * 0.7 : beat * 0.3), 0.25); g.rotation.set(0, d > 0 ? 0 : PI, item ? swing - 0.9 : m.pose === 'lift' ? u * 1.4 : swing * 0.6) }
        continue
      }
      let n = 0
      for (const q of s.shots) {
        if (q.move !== m || q.t > 5) continue
        const g = groups[n++]
        if (!g) break
        g.visible = true
        g.position.set(q.x, q.y, 0.15)
        const k = q.kind === 'mine' ? size * (1 + Math.max(0, Math.sin(t * 14)) * 0.08) : size
        g.scale.setScalar(k)
        const face = q.dir > 0 ? 0 : PI
        if (q.kind === 'ride') g.rotation.set(0, face, 0)
        else if (q.kind === 'back') g.rotation.set(0.25, 0, -q.dir * t * 24)
        else if (q.kind === 'drop') g.rotation.set(0, 0, size > 1.5 && m.prop !== 'dragon' && m.prop !== 'rocket' ? Math.sin(q.t * 9) * 0.12 : m.prop === 'cube' || m.prop === 'carton' || m.prop === 'bomb' || m.prop === 'fruit' ? t * 5 + n : -1.57)
        else if (q.kind === 'mine') g.rotation.set(m.prop === 'card' ? -1.45 : 0, face, 0)
        else if (['arrow', 'bullet', 'rocket', 'shuttle', 'wolf', 'dragon', 'fly', 'leaf', 'puddle', 'ghost', 'claw', 'crest', 'crestR', 'icicle', 'icedrake'].includes(m.prop!)) g.rotation.set(0, face, Math.atan2(q.vy ?? 0, 13))
        else g.rotation.set(0, face, -t * 13)
      }
      for (; n < groups.length; n++) if (groups[n]) groups[n]!.visible = false
    }
  })
  return (
    <>
      {moves.map((m) => Array.from({ length: inHand(m) ? 1 : Math.min(9, 1 + (m.more?.length ?? 0)) }, (_, i) => (
        <group key={m.id + i} visible={false} ref={(g) => { (all.current[m.id] ??= [])[i] = g }}><PropModel id={m.prop!} /></group>
      )))}
    </>
  )
}
