import { useMemo } from 'react'
import * as THREE from 'three'
import type { Game } from '../game'
import { type RoomId, SIZE, TENANTS } from '../rooms'
import { block, bone, pair, plate, prism, rock, solid, star } from '../shape'
import { Chatter, hop, INK, laugh, limb, type Move, o, One, shake, Soft, wobble } from './cast'
import { boards, Exit, Shell, tex } from './Rooms'
import { box, type G, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

/** Three rooms out of three cartoons, everybody round and soft: a garage with a portal, two living rooms with a sofa. */
const PI = Math.PI
/** two big eyes that touch; look: where the pupils go; lid: a drooping one */
const eyes = (y: number, z: number, r = 0.12, look = 0, gap = 0.94, lid?: string): G[] => pair((s) => [o('#ffffff', [s * r * gap, y, z], [r, r * 1.03, r * 0.8]), o(INK, [s * r * gap + look, y - r * 0.05, z + r * 0.76], [r * 0.2, r * 0.22, r * 0.12]), ...(lid ? [put(new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI * 0.42), lid, [s * r * gap, y, z], [r * 1.05, r * 1.08, r * 0.86], [0.5, 0, 0])] : [])])
type Limbs = [V3, V3]
/** a trunk, two arms and two legs. The head is up to whoever it is */
const trunk = (q: { skin: string; top: string; legs: string; shoes: string; y?: number; w?: number; belly?: number; arms: [Limbs, Limbs]; sleeve?: number; sit?: boolean; thin?: number }): G[] => {
  const { y = 1.3, w = 0.2, belly = 0, thin = 0.06, sleeve = 0.5 } = q
  const hip = y * 0.52
  const mid = (a: V3, c: V3, k: number): V3 => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, a[2] + (c[2] - a[2]) * k]
  return [
    o(q.top, [0, (y + hip) / 2 + 0.04, belly * 0.2], [w + belly * 0.5, (y - hip) / 2 + 0.1, w * 0.8 + belly * 0.7]), o(q.legs, [0, hip, belly * 0.12], [w * 0.95 + belly * 0.42, 0.15 + belly * 0.1, w * 0.8 + belly * 0.5]),
    ...pair((s) => {
      const [e, h] = q.arms[s > 0 ? 0 : 1].map(([a, b, c]): V3 => [a * s, b, c]) as Limbs
      const top: V3 = [s * (w + belly * 0.12), y - 0.05, 0]
      const legs: G[] = q.sit
        ? [limb(q.legs, [s * w * 0.6, hip, 0.05], [s * w * 0.8, hip + 0.02, 0.52], thin * 1.6), limb(q.legs, [s * w * 0.8, hip, 0.54], [s * w * 0.8, hip - 0.42, 0.58], thin * 1.45), o(q.shoes, [s * w * 0.85, hip - 0.52, 0.66], [0.1, 0.07, 0.17])]
        : [limb(q.legs, [s * w * 0.55, hip, 0], [s * w * 0.62, 0.14, 0], thin * 1.45), o(q.shoes, [s * w * 0.68, 0.06, 0.06], [0.095, 0.065, 0.16])]
      return [...legs, limb(q.top, top, mid(top, e, sleeve * 2 > 1 ? 1 : sleeve * 2), thin * 1.35), limb(sleeve > 0.6 ? q.top : q.skin, mid(top, e, 0.6), e, thin), limb(sleeve > 0.9 ? q.top : q.skin, e, mid(e, h, 0.92), thin), o(q.skin, h, thin * 1.35)]
    }),
  ]
}
const brow = (c: string, y: number, z: number, x = 0.12, tilt = 0, r = 0.014) => pair((s) => [limb(c, [s * 0.05, y - tilt, z], [s * (0.05 + x), y + tilt, z - 0.03], r)])

/* ---------- the garage ---------- */
const elder = (): G[] => {
  const [skin, hair, coat] = ['#e6dcd0', '#a8d4e4', '#f6f8fa']
  return [
    ...trunk({ skin, top: '#8ec8d8', legs: '#8a7a5a', shoes: '#3a342e', y: 1.5, w: 0.17, arms: [[[0.36, 1.14, 0.12], [0.3, 1.3, 0.42]], [[0.36, 1.08, 0.0], [0.38, 0.78, 0.1]]], sleeve: 0.2 }),
    // the coat, open
    ...pair((s) => [put(solid(([[0.08, 1.5, 0.15], [0.23, 1.46, 0], [0.12, 1.46, -0.16], [0.12, 0.5, 0.24], [0.36, 0.5, 0.06], [0.2, 0.5, -0.26], [0, 0.5, -0.26], [0, 1.48, -0.17], [0.09, 0.95, 0.2]] as V3[]).map(([a, c, d]): V3 => [a * s, c, d])), coat), limb(coat, [s * 0.2, 1.44, 0], [s * 0.36, s > 0 ? 1.14 : 1.08, s > 0 ? 0.12 : 0], 0.082)]), limb(coat, [0.36, 1.14, 0.12], [0.31, 1.27, 0.36], 0.078), limb(coat, [-0.36, 1.08, 0], [-0.38, 0.86, 0.08], 0.078),
    limb(skin, [0, 1.5, 0], [0, 1.64, 0], 0.06), o(skin, [0, 1.92, 0.02], [0.2, 0.31, 0.2]),
    ...[-2.3, -1.75, -1.2, -0.6, 0, 0.6, 1.2, 1.75, 2.3].map((a) => put(new THREE.ConeGeometry(0.1, 0.33, 7), hair, [Math.sin(a) * 0.27, 1.98 + Math.cos(a) * 0.3, -0.05], 1, [0, 0, -a])), o(hair, [0, 1.98, -0.08], [0.22, 0.29, 0.17]),
    ...eyes(1.95, 0.17, 0.082, 0.012), limb(hair, [-0.15, 2.055, 0.21], [0.15, 2.055, 0.21], 0.02), o(skin, [0, 1.86, 0.24], [0.03, 0.055, 0.05]), limb('#7a4a44', [-0.09, 1.745, 0.195], [0.1, 1.77, 0.19], 0.011), limb('#a8e08a', [0.06, 1.74, 0.205], [0.065, 1.67, 0.2], 0.013),
    // the flask
    o('#c4ccd4', [0.3, 1.38, 0.46], [0.075, 0.1, 0.04]), limb('#8a929a', [0.3, 1.47, 0.46], [0.3, 1.5, 0.46], 0.024),
  ]
}
const gulp = (): G[] => {
  const skin = '#f2c8a0'
  return [
    ...trunk({ skin, top: '#f6d83a', legs: '#4a6aa8', shoes: '#f4f4f0', y: 1.16, w: 0.17, arms: [[[0.33, 0.98, 0.12], [0.14, 1.16, 0.28]], [[0.33, 0.98, 0.12], [0.14, 1.1, 0.29]]], sleeve: 0.4 }),
    o(skin, [0, 1.5, 0], [0.27, 0.28, 0.25]), o('#7a4a2a', [0, 1.62, -0.05], [0.285, 0.23, 0.255]), ...[-0.16, 0, 0.16].map((x) => o('#7a4a2a', [x, 1.72, 0.12], [0.1, 0.05, 0.07])), ...pair((s) => [o(skin, [s * 0.27, 1.48, 0], [0.05, 0.07, 0.04])]),
    ...eyes(1.5, 0.19, 0.09, 0, 1.02), ...brow('#7a4a2a', 1.63, 0.235, 0.09, -0.018), o(skin, [0, 1.42, 0.27], 0.03), put(torus(0.05, 0.012, PI), '#7a4a44', [0, 1.3, 0.225]),
  ]
}
const butter = (): G[] => [
  put(block(0.3, 0.2, 0.34, 0.04), '#aeb6bc', [0, 0.2, 0]), ...pair((s) => [put(prism(0.12, 0.12, 0.09, 12), '#3a4046', [s * 0.19, 0.12, 0.02], 1, [0, 0, PI / 2]), limb('#7c868e', [s * 0.15, 0.28, 0.05], [s * 0.2, 0.42, 0.3], 0.022)]), limb('#7c868e', [0, 0.3, -0.03], [0, 0.56, 0], 0.03),
  put(block(0.26, 0.17, 0.2, 0.05), '#c8ced2', [0, 0.65, 0.02]), o('#1c2a34', [0, 0.66, 0.125], [0.075, 0.075, 0.03]), o('#ff6a4a', [0, 0.66, 0.15], 0.028), limb('#7c868e', [0.08, 0.72, 0], [0.12, 0.92, -0.02], 0.009), o('#ff6a4a', [0.12, 0.93, -0.02], 0.022),
  put(block(0.42, 0.025, 0.22, 0.01), '#f4f4f0', [0, 0.45, 0.36]), put(block(0.22, 0.09, 0.11, 0.02), '#ffe066', [0, 0.5, 0.36]),
]
const gherkin = (): G[] => [
  o('#6a9a3a', [0, 0.5, 0], [0.19, 0.45, 0.18]), o('#5a8a30', [0, 0.14, -0.02], [0.13, 0.13, 0.12]), ...Array.from({ length: 16 }, (_, i) => o('#8aba54', [Math.sin(i * 2.4) * 0.175, 0.18 + i * 0.042, Math.cos(i * 2.4) * 0.165], 0.022)),
  ...eyes(0.7, 0.12, 0.065, 0.01), limb('#a8d4e4', [-0.11, 0.785, 0.16], [0.11, 0.785, 0.16], 0.014), ...laugh([0, 0.52, 0.165], 0.085, 0.06, 0.04),
  // he has borrowed some legs from the rats
  ...pair((s) => [limb('#b08a7a', [s * 0.1, 0.16, 0], [s * 0.16, 0.05, 0.03], 0.03), o('#b08a7a', [s * 0.17, 0.03, 0.08], [0.045, 0.03, 0.08]), limb('#b08a7a', [s * 0.17, 0.55, 0], [s * 0.33, 0.64, 0.06], 0.026), limb('#b08a7a', [s * 0.33, 0.64, 0.06], [s * 0.34, 0.86, 0.1], 0.022), o('#b08a7a', [s * 0.34, 0.89, 0.1], 0.036)]),
]
const yesman = (): G[] => {
  const c = '#7ad0f0'
  return [
    limb(c, [0, 0.85, 0], [0, 1.4, 0], 0.13), o(c, [0, 1.92, 0], [0.24, 0.36, 0.22]), limb(c, [0, 1.45, 0], [0, 1.65, 0], 0.07), ...pair((s) => [limb(c, [s * 0.08, 0.8, 0], [s * 0.12, 0.1, 0], 0.05), o(c, [s * 0.13, 0.05, 0.07], [0.08, 0.05, 0.14]), limb(c, [s * 0.12, 1.36, 0], [s * 0.42, 1.55, 0.05], 0.045), limb(c, [s * 0.42, 1.55, 0.05], [s * 0.44, 2.0, 0.12], 0.04), o(c, [s * 0.44, 2.06, 0.13], 0.075), limb('#e88a3a', [s * 0.03, 2.24, -0.02], [s * 0.1, 2.42, 0], 0.024), ...[-0.02, 0.05].map((x) => o('#dff6ff', [s * 0.17, 2.08 + x, 0.14], 0.02))]),
    ...pair((s) => [o(INK, [s * 0.09, 1.98, 0.195], [0.03, 0.036, 0.02])]), ...laugh([0, 1.77, 0.185], 0.13, 0.1, 0.05),
  ]
}
const labThings = (): G[] => [
  put(block(7.4, 0.1, 1, 0.03), '#9a7a54', [-0.6, 0.95, -4.7]), ...[-4.1, -1.8, 0.6, 2.9].map((x) => put(box, '#6a7078', [x, 0.47, -4.7], [0.1, 0.92, 0.85])), put(box, '#7a8088', [-0.6, 0.35, -4.7], [7.2, 0.05, 0.85]),
  put(block(7.2, 1.2, 0.08, 0.02), '#8a9a8a', [-0.6, 2.1, -5.5]), ...Array.from({ length: 13 }, (_, i) => { const x = -3.9 + i * 0.52; return i % 3 === 0 ? put(prism(0.12, 0.12, 0.04, 6), '#c8ced2', [x, 2.3, -5.43], 1, [PI / 2, 0, 0]) : bone(['#d8483a', '#e8b83a', '#5a8ac8'][i % 3], [x, 1.85, -5.42], [x + (i % 2) * 0.08, 2.4, -5.42], 0.035, 0.025) }),
  // the two that look the same, a helmet, beakers, a head in a jar
  ...[-2.3, -1.1].flatMap((x) => [put(block(0.4, 0.26, 0.3, 0.05), '#c8ced2', [x, 1.14, -4.6]), put(prism(0.07, 0.07, 0.05, 10), '#e83a2a', [x, 1.29, -4.6])]), put(torus(0.23, 0.05), '#e8b83a', [0.4, 1.13, -4.65], 1, [PI / 2.3, 0, 0]), ...pair((s) => [bone('#c8ced2', [0.4 + s * 0.2, 1.15, -4.65], [0.4 + s * 0.3, 1.45, -4.7], 0.02, 0.01)]),
  ...[1.2, 1.55, 1.9].flatMap((x, i) => [put(new THREE.CylinderGeometry(0.03, 0.11, 0.26, 10), ['#6ae04a', '#e06ad8', '#4ac8e8'][i], [x, 1.13, -4.7]), put(prism(0.035, 0.035, 0.1, 8), '#e4f0f4', [x, 1.3, -4.7])]), put(prism(0.18, 0.18, 0.42, 12), '#a8e0d0', [-3.6, 1.21, -4.7]), put(prism(0.2, 0.2, 0.06, 12), '#5a6068', [-3.6, 1.45, -4.7]),
  // shelves of boxes, a washing machine, a tyre pile
  ...[0.3, 1.2, 2.1].flatMap((y, j) => [put(box, '#6a7078', [-5.65, y, -0.6], [0.8, 0.06, 3]), ...[-1.55, -0.6, 0.35].map((z, i) => put(block(0.6, 0.46 + ((i + j) % 3) * 0.08, 0.62, 0.02), ['#c89a64', '#b8884e', '#d8aa72', '#7a94a8'][(i + j * 2) % 4], [-5.65, y + 0.28, z]))]), ...[-2.05, 0.85].map((z) => put(box, '#59606a', [-5.3, 1.25, z], [0.06, 2.5, 0.06])),
  ...[0, 1, 2].map((i) => put(torus(0.4, 0.15), '#2c3036', [-5.2 + i * 0.04, 0.16 + i * 0.29, 3.4], 1, [PI / 2, 0, 0])), put(block(1.1, 1.1, 1.2, 0.05), '#e8ecee', [5.3, 0.56, 3.4]), put(torus(0.33, 0.06), '#8a94a0', [4.73, 0.6, 3.4], 1, [0, PI / 2, 0]), put(prism(0.3, 0.3, 0.03, 14), '#33506a', [4.74, 0.6, 3.4], 1, [0, 0, PI / 2]),
  // the frame round the portal, a stand for the bass, oil on the floor
  put(prism(0.5, 0.55, 0.08, 10), '#3a4048', [4.6, 0.04, -4.6]), bone('#59606a', [4.6, 0.05, -4.75], [4.6, 1.5, -4.8], 0.035, 0.03),
  ...[[1.6, 1.8, 0.6], [-1.8, 2.4, 0.4], [-0.6, 0.6, 0.3]].map(([x, z, r]) => put(prism(r, r, 0.008, 14), '#59645e', [x, 0.006, z], [1.3, 1, 0.8])),
]
/** as long as a person, with a nebula in it */
const bass = (): G[] => [
  put(plate([[0, -0.5], [0.3, -0.42], [0.36, -0.1], [0.22, 0.1], [0.4, 0.42], [0.18, 0.3], [0.06, 0.32], [-0.06, 0.32], [-0.2, 0.44], [-0.3, 0.12], [-0.24, -0.12], [-0.34, -0.36]], 0.1, 0.03), '#4a2a9a'), put(box, '#2a1c3a', [0, 0.85, 0.07], [0.1, 1.2, 0.05]), put(plate([[-0.07, 0], [0.07, 0], [0.14, 0.32], [-0.02, 0.38], [-0.1, 0.2]], 0.05), '#e8c23a', [0, 1.44, 0.07]),
  ...[0.6, 0.8, 1, 1.2, 1.35].map((y) => put(box, '#e8e4d8', [0, y, 0.1], [0.1, 0.012, 0.01])), ...[-1.5, -0.5, 0.5, 1.5].map((i) => put(box, '#f4f4fa', [i * 0.022, 0.64, 0.115], [0.006, 1.7, 0.006])), put(box, '#e8c23a', [0, -0.22, 0.09], [0.2, 0.07, 0.05]), put(plate(star(0.09, 0.04), 0.03), '#ff7ad0', [0.2, -0.28, 0.08]), put(plate(star(0.06, 0.025), 0.03), '#7af0ff', [-0.18, -0.3, 0.08]),
]
/* ---------- the sofa for five ---------- */
const Y = '#ffd42a'
const dough = (): G[] => [
  ...trunk({ skin: Y, top: '#f8f8f4', legs: '#4a78b8', shoes: '#3a3a42', y: 1.32, w: 0.24, belly: 0.34, thin: 0.075, sit: true, arms: [[[0.5, 0.98, 0.18], [0.3, 1.1, 0.5]], [[0.5, 0.92, 0.14], [0.42, 0.72, 0.4]]], sleeve: 0.35 }).map((q) => q.translate(0, -0.04, 0)),
  o(Y, [0, 1.66, 0.02], [0.24, 0.32, 0.235]), limb(Y, [0, 1.28, 0], [0, 1.5, 0], 0.16), o('#d8b474', [0, 1.52, 0.13], [0.2, 0.135, 0.18]), limb('#5a3a22', [-0.12, 1.5, 0.29], [0.12, 1.5, 0.29], 0.012), ...eyes(1.72, 0.19, 0.105, 0.01), limb(Y, [0, 1.63, 0.27], [0, 1.63, 0.35], 0.05),
  ...pair((s) => [o(Y, [s * 0.24, 1.6, 0], [0.04, 0.07, 0.05]), ...[0, 1, 2].map((i) => limb('#2a2020', [s * 0.232, 1.68 + (i % 2) * 0.08, -0.05 - i * 0.045], [s * 0.225, 1.68 + ((i + 1) % 2) * 0.08, -0.095 - i * 0.045], 0.012))]), ...[-0.05, 0.05].map((z) => put(torus(0.13, 0.011, PI), '#2a2020', [0, 1.95, z - 0.02])),
  // pink icing
  put(torus(0.1, 0.05), '#d8a05a', [0.3, 1.13, 0.58], 1, [0.4, 0, 0]), put(torus(0.1, 0.046), '#ff8ac0', [0.3, 1.14, 0.6], 1, [0.4, 0, 0]), ...[0, 1, 2, 3, 4, 5].map((i) => o(['#fff', '#7ad0f0', '#ffe066'][i % 3], [0.3 + Math.cos(i * 1.05) * 0.1, 1.14 + Math.sin(i * 1.05) * 0.095, 0.645 + 0.0 * i], 0.013)),
]
const tower = (): G[] => [
  put(new THREE.CylinderGeometry(0.15, 0.3, 1.15, 16), '#9ad05a', [0, 0.72, 0]), ...trunk({ skin: Y, top: '#9ad05a', legs: Y, shoes: '#e0403a', y: 1.36, w: 0.15, arms: [[[0.34, 1.02, 0.02], [0.16, 0.92, 0.22]], [[0.34, 1.02, 0.02], [0.16, 0.88, 0.22]]], sleeve: 0.01 }),
  limb(Y, [0, 1.34, 0], [0, 1.54, 0], 0.06), o(Y, [0, 1.72, 0.01], [0.19, 0.23, 0.19]), o('#2f5fc8', [0, 1.86, -0.05], [0.225, 0.2, 0.2]), put(new THREE.CapsuleGeometry(0.215, 1.0, 6, 14), '#2f5fc8', [0, 2.42, -0.05]), ...Array.from({ length: 26 }, (_, i) => o('#3a6ed8', [Math.sin(i * 2.4) * 0.2, 1.9 + i * 0.043, -0.05 + Math.cos(i * 2.4) * 0.2], 0.07)),
  ...eyes(1.75, 0.15, 0.095, 0), ...pair((s) => [0, 1, 2].map((i) => limb(INK, [s * (0.05 + i * 0.045), 1.835, 0.2], [s * (0.05 + i * 0.06), 1.875, 0.215], 0.006))), limb(Y, [0, 1.68, 0.2], [0, 1.68, 0.27], 0.032), limb('#c8403a', [-0.06, 1.58, 0.18], [0.06, 1.58, 0.18], 0.014), ...Array.from({ length: 11 }, (_, i) => o('#e8483a', [Math.sin((i / 11) * PI * 2) * 0.09, 1.41, Math.cos((i / 11) * PI * 2) * 0.09], 0.036)),
]
/** a crown of points instead of hair */
const crown = (n: number, y: number, r: number, h: number) => Array.from({ length: n }, (_, i) => put(new THREE.ConeGeometry(0.075, h, 5), Y, [Math.sin((i / n) * PI * 2) * r, y, Math.cos((i / n) * PI * 2) * r]))
const board = (): G[] => [
  ...trunk({ skin: Y, top: '#f0602a', legs: '#3a68c0', shoes: '#4a90e0', y: 0.98, w: 0.16, arms: [[[0.36, 0.86, 0.02], [0.46, 1.08, 0.12]], [[0.34, 0.74, 0], [0.18, 0.62, 0.14]]], sleeve: 0.4 }).map((q) => q.translate(0, 0.17, 0)),
  put(new THREE.CylinderGeometry(0.205, 0.19, 0.42, 16), Y, [0, 1.4, 0]), ...crown(9, 1.68, 0.15, 0.17), o(Y, [0, 1.2, 0.02], [0.18, 0.1, 0.18]), ...eyes(1.42, 0.17, 0.095, -0.01), limb(Y, [0, 1.35, 0.23], [0, 1.35, 0.3], 0.032), limb('#5a3a22', [-0.08, 1.22, 0.185], [0.11, 1.25, 0.175], 0.012), ...pair((s) => [o(Y, [s * 0.2, 1.36, 0], [0.03, 0.05, 0.04])]),
  put(block(0.26, 0.035, 0.95, 0.015), '#4ab060', [0, 0.15, 0.04]), ...pair((s) => [-0.27, 0.35].map((z) => put(prism(0.055, 0.055, 0.05, 10), '#f4f4f0', [s * 0.1, 0.06, z], 1, [0, 0, PI / 2]))),
]
const starHair = (y: number, r: number): G[] => [...Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * PI * 2; return put(new THREE.ConeGeometry(0.12, 0.27, 6), Y, [Math.sin(a) * r, y + Math.cos(a) * r, -0.03], 1, [0, 0, -a]) }), o(Y, [0, y, 0], [r * 1.02, r * 1.05, r * 0.92])]
const reed = (): G[] => [
  put(new THREE.ConeGeometry(0.31, 0.72, 14), '#e8402e', [0, 0.7, 0]), ...Array.from({ length: 9 }, (_, i) => put(new THREE.ConeGeometry(0.075, 0.13, 5), '#e8402e', [Math.sin(i * 0.698) * 0.27, 0.33, Math.cos(i * 0.698) * 0.27], 1, [PI, 0, 0])), ...pair((s) => [limb(Y, [s * 0.1, 0.4, 0], [s * 0.1, 0.1, 0], 0.05), o('#e8402e', [s * 0.1, 0.05, 0.05], [0.07, 0.055, 0.12]), limb(Y, [s * 0.14, 0.95, 0], [s * 0.28, 0.82, 0.16], 0.045), limb(Y, [s * 0.28, 0.82, 0.16], [s * 0.05, 0.72 + s * 0.12, 0.33], 0.042)]),
  ...starHair(1.3, 0.2), ...eyes(1.33, 0.15, 0.092, 0), limb(Y, [0, 1.27, 0.21], [0, 1.27, 0.27], 0.028), ...Array.from({ length: 9 }, (_, i) => o('#fffef4', [Math.sin(i * 0.698) * 0.105, 1.06, Math.cos(i * 0.698) * 0.105], 0.034)),
  // brass
  limb('#e8b83a', [0, 1.16, 0.22], [0, 1.1, 0.34], 0.018), limb('#e8b83a', [0, 1.1, 0.34], [0, 0.6, 0.38], 0.034), limb('#e8b83a', [0, 0.6, 0.38], [0.04, 0.54, 0.5], 0.045), put(new THREE.CylinderGeometry(0.12, 0.045, 0.26, 12, 1, true), '#f0c84a', [0.05, 0.68, 0.56], 1, [0.35, 0, 0]),
]
const dummy = (): G[] => [
  put(new THREE.CylinderGeometry(0.13, 0.25, 0.5, 14), '#7ab8f0', [0, 0.28, 0]), o('#7ab8f0', [0, 0.06, 0.08], [0.24, 0.08, 0.2]), ...pair((s) => [limb('#7ab8f0', [s * 0.12, 0.46, 0], [s * 0.26, 0.4, 0.14], 0.045), o(Y, [s * 0.27, 0.39, 0.17], 0.045)]), ...starHair(0.74, 0.15), ...eyes(0.77, 0.115, 0.072, 0), o('#e8403a', [0, 0.655, 0.185], [0.06, 0.05, 0.02]), put(torus(0.03, 0.01), '#e8403a', [0, 0.65, 0.22]),
  ...pair((s) => [put(new THREE.ConeGeometry(0.05, 0.1, 6), '#7ab8f0', [s * 0.055, 0.97, 0.02], 1, [0, 0, s * 1.4])]),
]
/** the same sofa, in whatever colour the family has */
const settee = (c: string, d: string): G[] => [put(block(3.6, 0.36, 1.1, 0.12), d, [0, 0.24, -1.2]), ...[-0.95, 0, 0.95].map((x) => put(block(0.93, 0.2, 0.95, 0.08), c, [x, 0.48, -1.12])), put(block(3.5, 0.82, 0.32, 0.14), c, [0, 0.86, -1.66], 1, [-0.1, 0, 0]), ...pair((s) => [put(block(0.34, 0.72, 1.12, 0.14), d, [s * 1.72, 0.45, -1.18])])]
const lampAt = (x: number, z: number, shade: string): G[] => [put(prism(0.2, 0.25, 0.05, 12), '#7a5a3a', [x, 0.03, z]), bone('#c8a04a', [x, 0.05, z], [x, 1.6, z], 0.03, 0.025), put(new THREE.CylinderGeometry(0.18, 0.34, 0.36, 14), shade, [x, 1.72, z])]
const couchThings = (): G[] => [
  ...settee('#c86a3a', '#b0562c'), ...lampAt(5.6, -3.4, '#ffe8b0'), ...lampAt(-2.6, -1.4, '#ffe8b0'), put(prism(2.3, 2.3, 0.014, 26), '#4a9a7a', [0, 0.01, 0.8], [1.3, 1, 0.75]), put(prism(2, 2, 0.018, 26), '#68b894', [0, 0.012, 0.8], [1.3, 1, 0.75]),
  // television on its legs, turned to the sofa
  ...[put(block(1.15, 0.85, 0.7, 0.07), '#8a5a9a', [0, 0.85, 0]), put(box, '#caa8d8', [0.42, 0.85, 0.36], [0.2, 0.6, 0.02]), ...[1.02, 0.86].map((y) => put(prism(0.05, 0.05, 0.05, 10), '#3a2a42', [0.42, y, 0.38], 1, [PI / 2, 0, 0])), ...pair((s) => [bone('#59464a', [s * 0.4, 0.45, 0], [s * 0.5, 0, 0.1], 0.04, 0.03), bone('#c8ced2', [s * 0.03, 1.27, 0], [s * 0.38, 1.85, -0.05], 0.013, 0.01)])].map((q) => q.rotateY(-2.2).translate(5.1, 0, 2.9)),
  // drawers with a telephone, a door frame to the kitchen
  put(block(0.75, 0.95, 1.9, 0.04), '#a8683a', [-5.75, 0.48, -2.4]), ...[0.25, 0.62].flatMap((y) => [-0.45, 0.45].flatMap((z) => [put(box, '#c0804a', [-5.36, y, -2.4 + z], [0.02, 0.28, 0.8]), o('#e8c25a', [-5.33, y, -2.4 + z], 0.035)])), put(block(0.26, 0.1, 0.3, 0.03), '#e8403a', [-5.7, 1.0, -2.1]), limb('#e8403a', [-5.7, 1.1, -2.27], [-5.7, 1.1, -1.93], 0.035), put(rock, '#ff9ab8', [-5.7, 1.3, -2.8], 0.17), put(prism(0.09, 0.06, 0.24, 10), '#7ab8f0', [-5.7, 1.07, -2.8]),
]
/* ---------- the one that cuts away ---------- */
const PINK = '#f8d0b0'
const specs = (y: number, z: number, r = 0.098) => pair((s) => [put(torus(r, 0.011), '#2a2a30', [s * r * 1.05, y, z])])
const chin = (): G[] => [
  ...trunk({ skin: PINK, top: '#fafaf6', legs: '#5a9a4a', shoes: '#6a4a32', y: 1.3, w: 0.27, belly: 0.42, thin: 0.08, sit: true, arms: [[[0.56, 0.96, 0.18], [0.36, 0.86, 0.56]], [[0.56, 0.96, 0.14], [0.5, 0.72, 0.42]]], sleeve: 0.7 }).map((q) => q.translate(0, -0.04, 0)),
  o(PINK, [0, 1.62, 0], [0.25, 0.29, 0.23]), ...pair((s) => [o(PINK, [s * 0.085, 1.4, 0.13], [0.115, 0.12, 0.13]), o(PINK, [s * 0.25, 1.62, 0], [0.04, 0.06, 0.05])]), o('#5a3a22', [0, 1.77, -0.05], [0.262, 0.19, 0.23]), o('#5a3a22', [0.06, 1.87, 0.12], [0.17, 0.05, 0.08]), ...eyes(1.68, 0.17, 0.088, 0.008), ...specs(1.68, 0.262), ...brow('#5a3a22', 1.81, 0.235, 0.09, 0.005), limb(PINK, [0, 1.6, 0.23], [0, 1.58, 0.29], 0.045), limb('#7a4438', [-0.11, 1.5, 0.235], [0.12, 1.515, 0.23], 0.012), put(prism(0.29, 0.29, 0.06, 16), '#2a2a30', [0, 0.68, 0.06], [1.42, 1, 1.35]), put(box, '#e8c25a', [0, 0.68, 0.46], [0.1, 0.08, 0.02]),
  limb('#b8dce8', [0.36, 0.78, 0.6], [0.36, 0.98, 0.6], 0.045), limb('#e8c25a', [0.36, 1.03, 0.6], [0.36, 1.06, 0.6], 0.024),
]
const martini = (): G[] => [
  put(new THREE.CapsuleGeometry(0.2, 0.55, 6, 14), '#ffffff', [0, 0.72, 0]), ...pair((s) => [limb('#ffffff', [s * 0.11, 0.4, 0], [s * 0.13, 0.1, 0], 0.075), o('#ffffff', [s * 0.13, 0.055, 0.08], [0.09, 0.06, 0.17]), o('#1c1a1e', [s * 0.21, 1.42, -0.06], [0.05, 0.16, 0.08], [0, 0, s * 0.35])]), limb('#ffffff', [0.18, 1.05, 0], [0.38, 0.9, 0.12], 0.055), limb('#ffffff', [0.38, 0.9, 0.12], [0.3, 1.08, 0.34], 0.05), limb('#ffffff', [-0.18, 1.05, 0], [-0.32, 0.82, 0.02], 0.055), limb('#ffffff', [-0.32, 0.82, 0.02], [-0.22, 0.66, 0.14], 0.05),
  o('#ffffff', [0, 1.48, 0], [0.2, 0.22, 0.19]), o('#ffffff', [0, 1.4, 0.19], [0.125, 0.105, 0.21]), o('#1c1a1e', [0, 1.46, 0.39], [0.06, 0.05, 0.045]), ...eyes(1.56, 0.135, 0.07, 0.005, 1, '#e8e8ee'), limb('#4a4a50', [-0.07, 1.35, 0.35], [0.08, 1.36, 0.35], 0.009), put(torus(0.15, 0.03), '#e0302a', [0, 1.24, 0], 1, [PI / 2, 0, 0]), o('#ffd84a', [0, 1.18, 0.17], 0.04), limb('#ffffff', [0, 0.5, -0.18], [0, 0.72, -0.4], 0.035),
  bone('#d8ecf0', [0.3, 1.12, 0.38], [0.3, 1.26, 0.38], 0.01, 0.01), put(new THREE.ConeGeometry(0.11, 0.12, 14), '#cfeef4', [0.3, 1.31, 0.38], 1, [PI, 0, 0]), o('#7a9a3a', [0.33, 1.35, 0.38], 0.028), put(prism(0.06, 0.06, 0.01, 12), '#d8ecf0', [0.3, 1.11, 0.38]),
]
const ball = (): G[] => [
  ...trunk({ skin: PINK, top: '#f6e04a', legs: '#e8402e', shoes: '#4a78c8', y: 0.72, w: 0.15, arms: [[[0.28, 0.62, 0.14], [0.2, 0.66, 0.34]], [[0.26, 0.52, 0], [0.2, 0.42, 0.14]]], sleeve: 0.95 }), ...pair((s) => [limb('#e8402e', [s * 0.09, 0.7, 0.1], [s * 0.09, 0.44, 0.145], 0.03), o('#ffe066', [s * 0.09, 0.62, 0.155], 0.025)]),
  // wider than it is anything else
  o(PINK, [0, 1.02, 0], [0.42, 0.22, 0.22]), ...pair((s) => [o(PINK, [s * 0.33, 1.02, 0], [0.13, 0.13, 0.14])]), ...[-0.06, 0, 0.06].map((x) => limb('#3a2a20', [x * 0.5, 1.23, 0.02], [x * 1.4, 1.31, 0.05], 0.011)), ...eyes(1.06, 0.165, 0.08, 0.008), ...brow('#3a2a20', 1.17, 0.21, 0.08, 0.022), o(PINK, [0, 0.99, 0.23], 0.028), limb('#7a4438', [-0.06, 0.91, 0.205], [0.08, 0.93, 0.205], 0.011),
  // a ray gun from the toy box. Probably from the toy box
  put(block(0.07, 0.09, 0.26, 0.02), '#8a94a8', [0.2, 0.74, 0.46]), ...[0.52, 0.59].map((z) => put(torus(0.06, 0.014), '#ff5a8a', [0.2, 0.75, z])), o('#8aff6a', [0.2, 0.75, 0.66], 0.035),
]
const nasal = (): G[] => [
  ...trunk({ skin: PINK, top: '#7ac8b8', legs: '#d8c49a', shoes: '#8a5a7a', y: 1.36, w: 0.165, arms: [[[0.4, 1.12, -0.04], [0.18, 0.86, 0.08]], [[0.38, 1.06, 0.12], [0.3, 1.36, 0.28]]], sleeve: 0.9 }), limb(PINK, [0, 1.36, 0], [0, 1.52, 0], 0.055), o(PINK, [0, 1.7, 0.01], [0.185, 0.225, 0.19]),
  o('#e0602a', [0, 1.8, -0.06], [0.25, 0.23, 0.22]), ...pair((s) => [o('#e0602a', [s * 0.2, 1.58, -0.05], [0.1, 0.2, 0.13]), o('#e0602a', [s * 0.21, 1.42, -0.01], [0.085, 0.07, 0.1]), o('#e0602a', [s * 0.1, 1.88, 0.1], [0.13, 0.07, 0.09])]), ...eyes(1.72, 0.145, 0.078, 0), ...brow('#a8441c', 1.83, 0.2, 0.08, 0.01, 0.009), limb(PINK, [0, 1.66, 0.19], [0, 1.62, 0.3], 0.026), limb('#d8302a', [-0.055, 1.555, 0.18], [0.055, 1.555, 0.18], 0.018),
]
const fowl = (): G[] => [
  o('#f0c02a', [0, 1.15, 0], [0.42, 0.5, 0.38]), o('#f4cc3a', [0, 1.5, 0.06], [0.3, 0.32, 0.28]), ...Array.from({ length: 18 }, (_, i) => o(i % 2 ? '#e8b020' : '#ffd84a', [Math.sin(i * 0.7) * 0.34, 0.9 + (i % 4) * 0.17, Math.cos(i * 0.7) * 0.31], [0.11, 0.15, 0.08])), limb('#f4cc3a', [0, 1.6, 0.05], [0, 2.1, 0.08], 0.16), o('#f4cc3a', [0, 2.22, 0.08], [0.2, 0.21, 0.2]),
  ...[-0.1, 0, 0.1].map((z, i) => o('#e0302a', [0, 2.45 + (i === 1 ? 0.05 : 0), 0.06 - z], [0.045, 0.12, 0.075])), ...pair((s) => [o('#e0302a', [s * 0.045, 2.0, 0.27], [0.045, 0.09, 0.035]), limb('#e88a2a', [s * 0.17, 0.72, 0], [s * 0.2, 0.08, 0.02], 0.05), ...[-0.5, 0, 0.5].map((a) => limb('#e88a2a', [s * 0.2, 0.05, 0.02], [s * 0.2 + Math.sin(a) * 0.2, 0.03, 0.03 + Math.cos(a) * 0.22], 0.032)),
    // both fists up
    limb('#e8b020', [s * 0.36, 1.45, 0], [s * 0.6, 1.2, 0.2], 0.11), limb('#e8b020', [s * 0.6, 1.2, 0.2], [s * 0.36, 1.52, 0.46], 0.09), o('#ffd84a', [s * 0.35, 1.56, 0.5], [0.12, 0.13, 0.12]), limb('#7a1a14', [s * 0.03, 2.33, 0.26], [s * 0.15, 2.4, 0.2], 0.016)]),
  put(new THREE.ConeGeometry(0.085, 0.24, 10), '#f0902a', [0, 2.17, 0.36], 1, [PI / 2, 0, 0]), ...eyes(2.27, 0.22, 0.06, 0), ...[-0.35, 0, 0.35].map((a) => limb('#c8781a', [0, 1.1, -0.32], [Math.sin(a) * 0.4, 1.75 - Math.abs(a) * 0.4, -0.62], 0.06)),
]
const denThings = (): G[] => [
  ...settee('#d87a4a', '#c0683c'), ...lampAt(6.2, -1.2, '#f4f0dc'), put(prism(2.4, 2.4, 0.014, 26), '#7a94b8', [0, 0.01, 0.8], [1.25, 1, 0.72]), put(prism(2.1, 2.1, 0.018, 26), '#a8bcd4', [0, 0.012, 0.8], [1.25, 1, 0.72]),
  // the piano everybody sings at, a chest of drawers with a box television
  put(block(1.6, 1.25, 0.65, 0.04), '#6a3e26', [5.6, 0.63, -4.1]), put(block(1.5, 0.12, 0.4, 0.03), '#6a3e26', [5.6, 0.72, -3.65]), put(box, '#fafaf4', [5.6, 0.79, -3.62], [1.4, 0.02, 0.26]), ...Array.from({ length: 11 }, (_, i) => put(box, '#1c1a1e', [4.98 + i * 0.12, 0.81, -3.68], [0.045, 0.03, 0.15])), put(block(0.6, 0.4, 0.3, 0.05), '#7a4a2e', [5.4, 0.22, -3.0]),
  put(block(0.9, 0.6, 1.3, 0.04), '#a87a4a', [-5.75, 0.3, 2.6]), put(block(0.7, 0.75, 0.95, 0.05), '#4a4a54', [-5.75, 0.99, 2.6]),
  // stairs up, along the back wall
  ...Array.from({ length: 8 }, (_, i) => put(box, i % 2 ? '#c8a070' : '#b88e5e', [-5.9 + i * 0.36, 0.14 + i * 0.27, -5.15], [0.38, 0.28 + i * 0.54, 0.8])), ...Array.from({ length: 8 }, (_, i) => bone('#f4f0e4', [-5.9 + i * 0.36, 0.28 + i * 0.4, -4.76], [-5.9 + i * 0.36, 1.2 + i * 0.4, -4.76], 0.022, 0.022)), bone('#8a5a34', [-6.05, 1.1, -4.76], [-3.3, 4.05, -4.76], 0.04, 0.04),
]
const jump: Move = (g, t, p) => { const k = shake(p, 1.2); g.position.y = Math.abs(Math.sin(p * 9)) * 0.2 * k; g.rotation.z = Math.sin(p * 30) * 0.05 * k; g.scale.y = 1 + Math.sin(t * 1.7) * 0.006 }
const ACTS: Record<string, [() => G[], Move]> = {
  elder: [elder, (g, t, p) => { g.rotation.z = Math.sin(t * 1.1) * 0.035 + Math.sin(p * 9) * 0.1 * shake(p); g.rotation.x = shake(p, 0.5) * 0.18 }], gulp: [gulp, (g, t, p) => { g.position.x = Math.sin(t * 31) * 0.004 + Math.sin(p * 40) * 0.035 * shake(p); g.position.y = Math.abs(Math.sin(p * 7)) * 0.1 * shake(p) }],
  butter: [butter, (g, t, p) => { g.rotation.y = Math.sin(t * 0.6) * 0.3; g.rotation.x = p < 3 ? Math.min(0.3, p * 0.4) : 0 }], gherkin: [gherkin, (g, t, p) => { g.position.y = Math.abs(Math.sin(p * 9)) * 0.5 * shake(p); g.rotation.y = p < 1 ? p * PI * 4 : 0; g.rotation.z = Math.sin(t * 2.2) * 0.05 }], yesman: [yesman, (g, t, p) => { hop(g, t, p, 0, null as never); g.scale.setScalar(p < 0.35 ? 0.2 + p * 2.3 : 1) }],
  dough: [dough, jump], tower: [tower, (g, t, p) => { g.rotation.z = Math.sin(t * 0.9) * 0.02 + Math.sin(p * 6) * 0.07 * shake(p, 2) }], board: [board, (g, t, p) => { g.position.x = Math.sin(t * 1.3) * 0.16; g.rotation.z = Math.cos(t * 1.3) * -0.05; g.position.y = Math.abs(Math.sin(p * 5)) * 0.55 * shake(p); g.rotation.y = p < 1 ? p * PI * 2 : 0 }], reed: [reed, (g, t, p) => { g.rotation.x = Math.sin(t * 2) * 0.05 - shake(p, 2) * 0.16; g.rotation.z = Math.sin(t) * 0.05 }], suck: [dummy, wobble],
  chin: [chin, jump], martini: [martini, (g, t, p) => { g.rotation.z = Math.sin(t * 0.8) * 0.03; g.position.y = Math.abs(Math.sin(p * 10)) * 0.16 * shake(p) }], ball: [ball, hop], nasal: [nasal, wobble], fowl: [fowl, (g, t, p) => { const k = shake(p, 1.6); g.position.x = Math.sin(t * 5) * 0.05; g.position.y = Math.abs(Math.sin(t * 5)) * 0.05; g.position.z = Math.max(0, Math.sin(p * 11)) * 0.4 * k; g.rotation.y = Math.sin(p * 11) * 0.3 * k }],
}
const paint = (f: (x: CanvasRenderingContext2D) => void, w = 256, h = 192) => painted(w, h, f)
const papered = (c: string, d: string) => tex(256, 256, (x) => { x.fillStyle = c; x.fillRect(0, 0, 256, 256); x.fillStyle = d; for (let i = 0; i < 4; i++) x.fillRect(i * 64, 0, 3, 214); x.fillRect(0, 214, 256, 5); x.fillStyle = '#fbf4e4'; x.fillRect(0, 226, 256, 30) }, 3, 1)

function Lab() {
  const m = useMemo(() => ({ floor: tex(256, 256, (x) => { x.fillStyle = '#9aa29c'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#7f8882'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256) }, 4, 4), wall: papered('#b8c4b4', '#a4b2a2'), swirl: paint((x) => {
    x.clearRect(0, 0, 512, 512); const g = x.createRadialGradient(256, 256, 10, 256, 256, 250); g.addColorStop(0, '#f4ffd0'); g.addColorStop(0.35, '#a8ff4a'); g.addColorStop(0.8, '#3ac828'); g.addColorStop(1, 'rgba(40,160,30,0)'); x.fillStyle = g; x.beginPath(); x.arc(256, 256, 252, 0, 7); x.fill(); x.lineCap = 'round'
    for (let k = 0; k < 5; k++) { x.strokeStyle = k % 2 ? 'rgba(240,255,190,.75)' : 'rgba(30,130,30,.5)'; x.lineWidth = 13; x.beginPath(); for (let a = 0; a < 5; a += 0.1) { const r = 14 + a * 42; const [u, v] = [256 + Math.cos(a + k * 1.257) * r, 256 + Math.sin(a + k * 1.257) * r]; if (a) x.lineTo(u, v); else x.moveTo(u, v) } x.stroke() }
  }, 512, 512) }), [])
  const { x } = SIZE.lab
  return (
    <>
      <Shell id="lab" floor={m.floor} wall={m.wall} ceil="#8a948c" />
      <Solid rough={0.6} build={labThings} />
      <group position={[x - 0.05, 1.45, 0.2]} rotation={[0, -PI / 2, 0]} scale={[0.82, 1.2, 1]}><Spin f={(g, t) => { g.rotation.z = -t * 0.9; g.scale.setScalar(1 + Math.sin(t * 2.3) * 0.035) }}><mesh><planeGeometry args={[2.2, 2.2]} /><meshBasicMaterial map={m.swirl} transparent toneMapped={false} /></mesh></Spin></group>
      <Spin f={(g, t) => { g.position.set(4.6, 1.12 + Math.sin(t * 1.4) * 0.03, -4.6); g.rotation.y = Math.sin(t * 0.6) * 0.25; g.rotation.z = 0.12 }}><Solid rough={0.3} metal={0.3} build={bass} /></Spin>
      <Lit color={[1.9, 2.1, 2.3]} build={() => [-2.4, 1.2].map((a) => put(box, '#fff', [a, SIZE.lab.h - 0.06, -2.4], [1.8, 0.05, 0.16]))} />
      <Exit id="lab" color="#7a868e" wood="#59636a" light="#8af05a" />
    </>
  )
}
/** a window on a side wall, with the day in it */
const Pane = ({ x, z, w = 1.7, h = 1.4, turn }: { x: number; z: number; w?: number; h?: number; turn: number }) => (
  <group position={[x, 2.05, z]} rotation={[0, turn, 0]}><Lit color={[0.75, 1.15, 1.5]} build={() => [put(box, '#fff', [0, 0, 0.01], [w, h, 0.01])]} /><Solid build={() => [...pair((s) => [put(box, '#fbf4e4', [(s * w) / 2, 0, 0.04], [0.09, h + 0.1, 0.07]), put(box, '#fbf4e4', [0, (s * h) / 2, 0.04], [w + 0.1, 0.09, 0.07]), ...[0, 1, 2].map((i) => put(prism(0.075, 0.09, h + 0.35, 7), i % 2 ? '#e88a6a' : '#f09a7a', [s * (w / 2 - 0.02 + i * 0.12), 0, 0.09]))]), put(box, '#fbf4e4', [0, 0, 0.03], [0.05, h, 0.04]), put(box, '#fbf4e4', [0, 0, 0.03], [w, 0.05, 0.04])]} /></group>
)
const Picture = ({ map, p, turn = 0, w, h, tilt = 0 }: { map: THREE.Texture; p: V3; turn?: number; w: number; h: number; tilt?: number }) => (
  <group position={p} rotation={[0, turn, tilt]}><Solid build={() => [put(block(w + 0.14, h + 0.14, 0.06, 0.02), '#a8743a')]} /><mesh position={[0, 0, 0.035]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={map} roughness={0.7} /></mesh></group>
)
function Couch() {
  const m = useMemo(() => ({ floor: boards(['#b89070', '#ae8666', '#c29a7a'], 2, 2), wall: papered('#f0b090', '#e6a282'), boat: paint((x) => { x.fillStyle = '#8ad0f0'; x.fillRect(0, 0, 256, 192); x.fillStyle = '#3a88c0'; x.fillRect(0, 128, 256, 64); x.fillStyle = '#8a5030'; x.beginPath(); x.moveTo(70, 126); x.lineTo(186, 126); x.lineTo(164, 152); x.lineTo(92, 152); x.fill(); x.fillStyle = '#fffaf0'; x.beginPath(); x.moveTo(126, 24); x.lineTo(126, 118); x.lineTo(70, 118); x.fill(); x.beginPath(); x.moveTo(134, 40); x.lineTo(134, 118); x.lineTo(182, 118); x.fill() }), tv: paint((x) => { x.fillStyle = '#c8f0ff'; x.fillRect(0, 0, 256, 192); x.fillStyle = '#4a5ac0'; x.beginPath(); x.arc(92, 104, 44, 0, 7); x.fill(); x.beginPath(); x.moveTo(56, 86); x.lineTo(58, 36); x.lineTo(88, 66); x.moveTo(96, 64); x.lineTo(126, 36); x.lineTo(128, 88); x.fill(); x.fillStyle = '#f0a050'; x.beginPath(); x.arc(190, 128, 28, 0, 7); x.arc(168, 98, 18, 0, 7); x.arc(212, 98, 18, 0, 7); x.fill(); x.fillStyle = '#fff'; for (const a of [76, 108, 181, 200]) { x.beginPath(); x.arc(a, a > 150 ? 122 : 98, a > 150 ? 7 : 12, 0, 7); x.fill() } x.fillStyle = '#111'; for (const a of [80, 104, 182, 199]) { x.beginPath(); x.arc(a, a > 150 ? 122 : 98, 4, 0, 7); x.fill() } }) }), [])
  const { x, z } = SIZE.couch
  return (
    <>
      <Shell id="couch" floor={m.floor} wall={m.wall} ceil="#f8e4c8" />
      <Soft build={couchThings} />
      <Picture map={m.boat} p={[0, 2.45, -z + 0.06]} w={1.5} h={1.05} tilt={0.09} />
      <group position={[5.1, 0, 2.9]} rotation={[0, -2.2, 0]}><Spin f={(g, t) => { g.position.set(-0.12, 0.87, 0.36); g.scale.y = Math.sin(t * 13) > 0.97 ? 0.9 : 1 }}><mesh><planeGeometry args={[0.8, 0.64]} /><meshBasicMaterial map={m.tv} /></mesh></Spin></group>
      <Pane x={-x + 0.03} z={1.4} turn={PI / 2} /><Pane x={x - 0.03} z={-0.8} turn={-PI / 2} /><Pane x={-3.9} z={-z + 0.03} turn={0} />
      <Exit id="couch" color="#b0562c" wood="#fbf4e4" light="#e8c25a" />
    </>
  )
}
function Den() {
  const m = useMemo(() => ({ floor: boards(['#a87a50', '#9e7048', '#b48658'], 2, 2), wall: papered('#d8dcc0', '#c8ceb0'), slate: paint((x) => { x.fillStyle = '#1c1e24'; x.fillRect(0, 0, 256, 192); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#f4f4f0' : '#1c1e24'; x.beginPath(); x.moveTo(i * 36 - 10, 0); x.lineTo(i * 36 + 26, 0); x.lineTo(i * 36 + 8, 38); x.lineTo(i * 36 - 28, 38); x.fill() } x.strokeStyle = '#f4f4f0'; x.lineWidth = 3; x.strokeRect(8, 48, 240, 136); x.beginPath(); x.moveTo(8, 112); x.lineTo(248, 112); x.moveTo(128, 112); x.lineTo(128, 184); x.stroke(); x.fillStyle = '#f4f4f0'; x.font = '700 40px system-ui'; x.textAlign = 'center'; x.fillText('CUT!', 128, 95); x.font = '600 30px system-ui'; x.fillText('S 24', 68, 158); x.fillText('T 9', 188, 158) }), clan: paint((x) => { x.fillStyle = '#9ac8e8'; x.fillRect(0, 0, 256, 192); [['#fff', 90, 40], ['#7ac8b8', 160, 26], ['#f6e04a', 210, 18], ['#fff', 38, 20]].forEach(([c, a, r]) => { x.fillStyle = c as string; x.beginPath(); x.ellipse(a as number, 168, r as number, 50, 0, 0, 7); x.fill(); x.fillStyle = a === 38 ? '#fff' : '#f8d0b0'; x.beginPath(); x.ellipse(a as number, 96 + (a === 210 ? 20 : 0), a === 210 ? 32 : 24, a === 210 ? 16 : 26, 0, 0, 7); x.fill() }) }) }), [])
  const { x, z } = SIZE.den
  return (
    <>
      <Shell id="den" floor={m.floor} wall={m.wall} ceil="#f4f0dc" />
      <Soft build={denThings} />
      <Picture map={m.slate} p={[3.4, 2.1, -z + 0.06]} w={1.15} h={0.86} tilt={-0.05} /><Picture map={m.clan} p={[0, 2.5, -z + 0.06]} w={1.4} h={1.0} />
      <mesh position={[-5.38, 1.0, 2.6]} rotation={[0, PI / 2, 0]}><planeGeometry args={[0.76, 0.56]} /><meshBasicMaterial map={m.clan} /></mesh>
      <Pane x={-x + 0.03} z={-0.8} turn={PI / 2} /><Pane x={x - 0.03} z={2.2} turn={-PI / 2} />
      <Exit id="den" color="#4a78a8" wood="#f4f0e4" light="#e8c25a" />
    </>
  )
}
export default function Toons({ id, game }: { id: RoomId; game: Game }) {
  return (
    <>
      <color attach="background" args={['#0e0b0c']} />
      {id === 'lab' ? <Lab /> : id === 'couch' ? <Couch /> : <Den />}
      {TENANTS[id].map((f) => <One key={f.id} who={f} game={game} move={ACTS[f.id][1]}><Soft rough={0.6} build={ACTS[f.id][0]} /></One>)}
      <Chatter game={game} cast={TENANTS[id]} />
    </>
  )
}
