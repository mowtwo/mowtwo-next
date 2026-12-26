import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { air } from '../air'
import { DUSTED, EDGE, LAVA, PILLARS, SHROOMS, TREES, VILLAINS } from '../dark'
import type { Game } from '../game'
import { rock, solid } from '../shape'
import { Chatter, type Move, One, shake } from './cast'
import { b, block, bone, hull, INK, mop, pair, person, plate, prism, put, spikes } from './person'
import { box, flat, type G, Lit, painted, Solid, Spin, type V3 } from './shared'

/** The other side. End stone in front, the hot place on the left, ink on the right, a red moon behind. */
const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 24634.63; return v - Math.floor(v) }
const gown = (c: string, w = 1, h = 1): G => put(new THREE.CylinderGeometry(0.19 * w, 0.42 * w, h, 9, 2), c, [0, h / 2 + 0.02, 0], [1, 1, 0.82])
const scaled = (g: G[], k: number) => g.map((q) => q.scale(k, k, k))

/* ---------- who lost ---------- */
const eclipse = (): G[] => scaled(person({ skin: '#8a8e9a', top: '#17161c', legs: '#17161c', boots: '#7a1420', gloves: '#7a1420', wide: 1.16, arms: [[[0.44, 1.14, 0.12], [0.1, 1.24, 0.42]], [[0.42, 1.14, 0.16], [0.04, 1.42, 0.4]]], eyes: 'none', mouth: 'none', nose: false, brow: null, extra: [
  put(hull([[0.02, 1.98, 0.14], [0.02, 2.16, -0.02], [0.02, 1.96, -0.2], [0.03, 1.74, 0.2], [0.02, 1.8, -0.2]]), '#6a6e7a'), ...pair((s) => [put(hull([[0.02, 1.4, 0.16], [0.16, 1.36, 0.13], [0.03, 1.02, 0.15], [0.02, 1.3, 0.17]].map(([x, y, z]): V3 => [x, y, z])), '#7a1420', [s * 0.03, 0, 0.01]), bone('#8a8e9a', [s * 0.24, 1.42, 0.08], [s * 0.05, 1.18, 0.17], 0.03, 0.02), bone('#7a1420', [s * 0.13, 0.78, 0.09], [s * 0.15, 0.48, 0.09], 0.03, 0.015)]), put(prism(0.07, 0.07, 0.04, 10), '#2a2a32', [0, 1.2, 0.165], 1, [PI / 2, 0, 0]),
] }), 1.8)
const eclipseGlow = (): G[] => scaled([...pair((s) => [put(hull([[0.075, 0.0, 0.01], [0.03, 0.055, 0], [0.04, -0.04, 0]]), '#fff', [s * 0.085, 1.68, 0.195], 1, [0, s * 0.35, s * 0.4])]), put(prism(0.05, 0.05, 0.03, 10), '#fff', [0, 1.2, 0.185], 1, [PI / 2, 0, 0])], 1.8)
const negative = (): G[] => person({ top: '#22282a', legs: '#22282a', boots: '#e8f2ee', gloves: '#e8f2ee', belt: '#e8f2ee', wide: 1.08, arms: ['hips', 'point'], eyes: 'none', mouth: 'none', nose: false, brow: null, skin: '#22282a', cape: undefined, extra: [
  b('#1c8a6a', [0, 1.67, 0.01], [0.22, 0.26, 0.23]), ...[-0.12, -0.06, 0, 0.06, 0.12].map((x) => put(box, '#e8f2ee', [x, 1.76 + (0.12 - Math.abs(x)) * 0.8, 0.14], [0.02, 0.34 - Math.abs(x), 0.16])), put(plate([[-0.13, -0.3], [0.08, 0.3], [0.13, 0.3], [-0.05, -0.3]], 0.03), '#1c8a6a', [0.05, 1.18, 0.16]), put(plate([[0.13, -0.3], [-0.08, 0.3], [-0.13, 0.3], [0.05, -0.3]], 0.02), '#e8f2ee', [0.05, 1.18, 0.155]), put(prism(0.13, 0.13, 0.06, 12), '#1c8a6a', [0, 0.9, 0.17], 1, [PI / 2, 0, 0]), ...pair((s) => [put(block(0.17, 0.09, 0.22), '#1c8a6a', [s * 0.31, 1.42, 0])]),
  // a card, the wrong way round
  put(block(0.13, 0.19, 0.012, 0.004), '#e8f2ee', [-0.28, 1.42, 0.68]), put(block(0.1, 0.15, 0.016, 0.004), '#c02a8a', [-0.28, 1.42, 0.68]),
] })
const joker = (): G[] => person({ skin: '#f4f2ee', top: '#5a2a86', legs: '#4a2470', boots: '#1c1a22', gloves: '#e8e4f0', wide: 0.98, arms: [[[0.48, 1.3, 0.08], [0.6, 1.62, 0.2]], 'hips'], mouth: 'none', brow: '#2a5a2a', extra: [
  ...mop('#3fae4a', 1.69, undefined, 1.13), ...spikes('#3fae4a', 1.76, 0.16, [[0.3, 0.9, 0.1], [-0.4, 0.8, 0.12], [1.2, 0.6, 0.08], [-1.2, 0.6, 0.1], [2.6, 0.4, 0.12], [-2.6, 0.4, 0.12]], 0.07), b('#c8202a', [0, 1.53, 0.18], [0.1, 0.035, 0.03]), ...pair((s) => [bone('#c8202a', [s * 0.08, 1.54, 0.18], [s * 0.15, 1.63, 0.12], 0.016, 0.008), b('#5a4a6a', [s * 0.085, 1.67, 0.17], [0.06, 0.05, 0.02]), put(hull([[0.0, 1.42, 0.17], [0.05, 1.42, 0.15], [0.03, 1.1, 0.17]]), '#3fae4a', [s * 0.05, 0, 0])]), put(box, '#e88a2a', [0, 1.2, 0.155], [0.07, 0.34, 0.03]),
  put(block(0.16, 0.23, 0.012, 0.005), '#fbfaf4', [0.62, 1.8, 0.22], 1, [0, 0.2, 0.2]), put(plate([[0, 0.07], [0.045, 0], [0, -0.07], [-0.045, 0]], 0.02), '#c8202a', [0.62, 1.8, 0.225], 1, [0, 0.2, 0.2]),
] })
const breath = (): G[] => person({ skin: '#15161b', top: '#1b1c22', legs: '#1b1c22', boots: '#0f1014', gloves: '#0f1014', belt: '#6a6e78', wide: 1.18, arms: ['hold', 'hips'], eyes: 'none', mouth: 'none', nose: false, brow: null, cape: '#0f1014', extra: [
  put(new THREE.CylinderGeometry(0.21, 0.34, 0.3, 12), '#15161b', [0, 1.62, -0.02]), b('#1d1e25', [0, 1.76, -0.01], [0.235, 0.2, 0.24]), put(hull([[0.13, 1.68, 0.2], [0.09, 1.5, 0.27], [0, 1.72, 0.27], [0.17, 1.52, 0.1]]), '#23252d'), ...pair((s) => [b('#3a3e4a', [s * 0.085, 1.71, 0.215], [0.06, 0.05, 0.03])]), put(plate([[-0.06, 0], [0.06, 0], [0, 0.1]], 0.02), '#6a6e78', [0, 1.51, 0.265]), put(block(0.24, 0.16, 0.05), '#3a3e4a', [0, 1.2, 0.17]), ...[0, 1, 2].map((i) => put(box, ['#e8402a', '#3ac84a', '#4a8af0'][i], [-0.06 + i * 0.06, 1.22, 0.2], 0.035)), bone('#6a6e78', [0.33, 1.02, 0.36], [0.33, 1.3, 0.36], 0.035, 0.035),
] })
const snap = (): G[] => scaled(person({ skin: '#9a6ab8', top: '#2f4a78', legs: '#2a3a5a', boots: '#c89a3a', gloves: '#9a6ab8', belt: '#c89a3a', wide: 1.6, arms: [[[0.72, 1.24, 0.12], [0.56, 1.62, 0.36]], 'down'], mouth: 'grim', brow: '#6a4488', head: [0.2, 0.25, 0.2], extra: [
  put(hull([[0.215, 1.74, 0.06], [0.2, 1.9, -0.05], [0.22, 1.6, -0.1], [0.05, 1.92, 0.12], [0.1, 1.8, 0.19]]), '#c89a3a'), ...[-0.09, -0.045, 0, 0.045, 0.09].map((x) => bone('#7a4e98', [x, 1.53, 0.17], [x, 1.41, 0.15], 0.016, 0.014)), ...pair((s) => [put(block(0.3, 0.14, 0.34), '#c89a3a', [s * 0.45, 1.42, 0])]), put(hull([[0.3, 1.36, 0.14], [0.2, 1.02, 0.2], [0, 1.4, 0.2]]), '#c89a3a'),
  // the glove, and what is on it
  bone('#e8b83a', [0.66, 1.36, 0.2], [0.57, 1.58, 0.33], 0.12, 0.13), b('#e8b83a', [0.56, 1.66, 0.38], [0.14, 0.13, 0.13]), ...[0, 1, 2, 3].map((i) => bone('#e8b83a', [0.48 + i * 0.055, 1.74, 0.4], [0.49 + i * 0.05, i === 1 ? 1.8 : 1.88, i === 1 ? 0.5 : 0.41], 0.032, 0.028)),
] }), 1.42)
const STONES = ['#4a8aff', '#ff4a4a', '#ffd23a', '#b04aff', '#ff8a2a', '#4aff7a']
const noseless = (): G[] => [gown('#1a1c22', 1.05, 1.1), ...person({ skin: '#dfe4dc', top: '#1a1c22', legs: '#1a1c22', feet: false, nose: false, ears: true, brow: '#b8beb4', arms: [[[0.42, 1.26, 0.18], [0.38, 1.44, 0.5]], [[0.44, 1.16, 0.06], [0.52, 0.94, 0.22]]], mouth: 'line', cape: '#121318', extra: [
  ...pair((s) => [b('#c02a2a', [s * 0.084, 1.67, 0.205], [0.016, 0.022, 0.01]), bone('#5a6058', [s * 0.014, 1.62, 0.215], [s * 0.022, 1.59, 0.212], 0.007, 0.005), put(hull([[0.02, 0, 0.12], [0.14, -0.72, 0.16], [0.16, -0.74, -0.1], [0.02, 0.02, -0.1]].map(([x, y, z]): V3 => [x, y, z])), '#1a1c22', [s * 0.44, 1.3, 0.04])]), bone('#e8e0cc', [0.38, 1.46, 0.5], [0.4, 1.66, 0.8], 0.014, 0.007),
  // the snake that is also him
  ...Array.from({ length: 16 }, (_, i) => bone('#4a6a42', [0.62 + Math.sin(i * 0.75) * 0.2, 0.09 + (i > 12 ? (i - 12) * 0.13 : 0), 0.3 + i * 0.045 - 0.3], [0.62 + Math.sin((i + 1) * 0.75) * 0.2, 0.09 + (i > 11 ? (i - 11) * 0.13 : 0), 0.3 + (i + 1) * 0.045 - 0.3], 0.07 - (i < 5 ? (5 - i) * 0.01 : 0), 0.07 - (i < 4 ? (4 - i) * 0.01 : 0))), put(hull([[0.07, 0, 0], [0.05, 0.04, 0.1], [0.03, -0.02, 0.17], [0, 0.06, 0]]), '#56794c', [0.79, 0.66, 0.5]),
] })]
const fifty3 = (): G[] => [
  ...scaled(person({ skin: '#f2eef4', top: '#f2eef4', legs: '#f2eef4', gloves: '#f2eef4', arms: [[[0.4, 1.16, 0.12], [0.34, 1.42, 0.42]], 'hips'], mouth: 'smile', nose: false, brow: '#2a2230', ears: false, extra: [
    b('#8a4ac0', [0, 1.82, -0.03], [0.17, 0.12, 0.17]), ...pair((s) => [b('#8a4ac0', [s * 0.29, 1.4, 0], [0.12, 0.1, 0.12]), bone('#2a2230', [s * 0.17, 1.78, 0.02], [s * 0.34, 1.96, 0], 0.045, 0.012), bone('#b03a6a', [s * 0.13, 0.4, 0.06], [s * 0.14, 0.2, 0.06], 0.075, 0.07), b('#c83a4a', [s * 0.085, 1.665, 0.205], [0.018, 0.024, 0.01])]), b('#8a4ac0', [0, 1.24, 0.11], [0.12, 0.13, 0.06]), ...Array.from({ length: 6 }, (_, i) => bone('#f2eef4', [0, 0.82 - i * 0.12 + i * i * 0.018, -0.12 - i * 0.14], [0, 0.82 - (i + 1) * 0.12 + (i + 1) ** 2 * 0.018, -0.26 - i * 0.14], 0.085 - i * 0.011, 0.074 - i * 0.011)),
  ] }), 0.78),
]
/** two rogues with a letter on their chest, and the one who does the talking */
const trio = (): G[] => [
  ...person({ top: '#f4f2f4', legs: '#f4f2f4', boots: '#1c1a22', gloves: '#1c1a22', belt: '#1c1a22', arms: ['hips', 'point'], mouth: 'smile', brow: '#a82a5a', extra: [...mop('#d8386a', 1.68), ...Array.from({ length: 7 }, (_, i) => bone('#d8386a', [Math.sin(i * 0.3) * 0.05 + 0.02, 1.82 - i * 0.02, -0.14 - i * 0.12], [Math.sin((i + 1) * 0.3) * 0.05 + 0.02, 1.8 - (i + 1) ** 2 * 0.02, -0.14 - (i + 1) * 0.12], 0.17 - i * 0.017, 0.153 - i * 0.017)), put(plate([[0, 0.15], [0.05, 0.05], [0.05, -0.04], [0.1, -0.12], [0.03, -0.09], [0, -0.14], [-0.03, -0.09], [-0.1, -0.12], [-0.05, -0.04], [-0.05, 0.05]], 0.02), '#d8282a', [0, 1.2, 0.16])] }).map((g) => g.translate(0.48, 0, -0.1)),
  ...person({ top: '#f4f2f4', legs: '#f4f2f4', boots: '#1c1a22', gloves: '#1c1a22', belt: '#1c1a22', arms: ['cross', 'cross'], mouth: 'smile', brow: '#4a5aa8', extra: [...mop('#7a8ae0', 1.68, undefined, 1.13), ...pair((s) => [bone('#7a8ae0', [s * 0.2, 1.7, 0], [s * 0.21, 1.46, 0.05], 0.08, 0.03)]), bone('#d8282a', [0, 1.4, 0.14], [0, 1.4, 0.15], 0.05, 0.05)] }).map((g) => g.translate(-0.48, 0, -0.1)),
  ...[b('#f2e8cc', [0, 0.34, 0], [0.17, 0.24, 0.14]), b('#f2e8cc', [0, 0.76, 0.02], [0.24, 0.21, 0.19]), put(prism(0.09, 0.09, 0.02, 12), '#ffd23a', [0, 0.97, 0.13], [0.7, 1, 1], [PI / 2.2, 0, 0]), ...pair((s) => [put(hull([[0.05, 0, 0], [0, 0.17, 0], [0, 0, 0.03]]), '#1c1a22', [s * 0.17, 0.88, 0]), b('#ffffff', [s * 0.09, 0.8, 0.17], [0.05, 0.065, 0.02]), b(INK, [s * 0.085, 0.79, 0.19], [0.014, 0.05, 0.01]), bone('#f2e8cc', [s * 0.14, 0.48, 0], [s * 0.34, 0.66, 0.08], 0.045, 0.05), bone('#f2e8cc', [s * 0.09, 0.16, 0], [s * 0.1, 0.03, 0.05], 0.06, 0.07), ...[0, 1].map((i) => bone(INK, [s * 0.2, 0.74 - i * 0.04, 0.12], [s * 0.36, 0.77 - i * 0.07, 0.12], 0.007, 0.004))]), b('#8a2a2a', [0, 0.68, 0.19], [0.06, 0.035, 0.02])].map((g) => g.translate(0, 0, 0.42)),
]
const tall = (): G[] => [
  put(box, '#15141a', [0, 2.94, 0], [0.42, 0.42, 0.42]), put(box, '#15141a', [0, 2.2, 0], [0.42, 0.98, 0.22]), ...pair((s) => [put(box, '#15141a', [s * 0.12, 0.86, 0], [0.11, 1.72, 0.11]), put(box, '#15141a', [s * 0.27, 2.2, 0.22], [0.1, 0.1, 0.6], [0.25, 0, 0]), put(box, '#15141a', [s * 0.27, 1.95, 0.02], [0.1, 0.8, 0.1])]),
  put(box, '#8a6238', [0, 2.02, 0.62], [0.5, 0.36, 0.5]), put(box, '#6ab04a', [0, 2.24, 0.62], [0.5, 0.1, 0.5]),
]
const trader = (): G[] => [
  put(box, '#e8a090', [0, 1.7, 0], [0.52, 0.46, 0.46]), put(box, '#d88878', [0, 1.62, 0.26], [0.26, 0.18, 0.08]), put(box, '#6a4a34', [0, 1.1, 0], [0.5, 0.72, 0.28]), put(box, '#e8b83a', [0, 1.36, 0.02], [0.54, 0.1, 0.3]), ...pair((s) => [put(box, '#e8a090', [s * 0.32, 1.66, 0], [0.08, 0.28, 0.2], [0, 0, s * 0.35]), put(box, '#ffffff', [s * 0.15, 1.77, 0.235], [0.1, 0.06, 0.01]), put(box, INK, [s * 0.12, 1.77, 0.24], [0.05, 0.06, 0.01]), put(box, '#fff4dc', [s * 0.13, 1.55, 0.3], [0.05, 0.1, 0.04]), put(box, '#4a3426', [s * 0.13, 0.4, 0], [0.22, 0.72, 0.24]), put(box, '#e8a090', [s * 0.36, 1.2, 0.2], [0.18, 0.18, 0.56])]), put(box, '#ffd23a', [0.36, 1.33, 0.46], [0.24, 0.1, 0.13]), put(box, '#e8b83a', [-0.36, 1.5, 0.48], [0.06, 0.6, 0.06]),
]
const ghast = (): G[] => [put(box, '#eceaf0', [0, 0, 0], 2), ...pair((s) => [put(box, '#5a5866', [s * 0.42, 0.22, 1.005], [0.38, 0.1, 0.02]), put(box, '#a8a6b4', [s * 0.42, -0.14, 1.005], [0.12, 0.5, 0.015])]), put(box, '#5a5866', [0, -0.42, 1.005], [0.4, 0.16, 0.02]), ...[-0.7, 0, 0.7].flatMap((x, i) => [-0.6, 0.1, 0.7].map((z, k) => put(box, '#dcdae4', [x, -1.3 - ((i * 2 + k) % 3) * 0.2, z], [0.24, 0.7 + ((i * 2 + k) % 3) * 0.4, 0.24])))]
const PAPER = '#d8cfb4'
/** drawn with a nib: everything has a black line round it */
const genius = (): G[] => person({ skin: PAPER, top: '#a8483a', legs: '#4a463e', boots: '#23201c', gloves: '#23201c', wide: 0.86, arms: ['hold', 'hips'], mouth: 'grim', brow: '#15130f', head: [0.24, 0.3, 0.2], headY: 1.7, extra: [
  ...pair((s) => [b('#23201c', [s * 0.1, 1.73, 0.165], [0.072, 0.05, 0.03]), b('#ffffff', [s * 0.1, 1.73, 0.19], [0.05, 0.034, 0.02]), b(INK, [s * 0.1, 1.73, 0.21], 0.014)]), ...[-0.2, -0.1, 0, 0.1, 0.2].map((x) => bone('#15130f', [x, 1.9, -0.02], [x * 2.1, 2.5 - Math.abs(x) * 0.9, -0.06], 0.11, 0.012)), ...mop('#15130f', 1.76, [0.24, 0.3, 0.2], 1.05), put(box, '#23201c', [0, 1.22, 0.14], [0.03, 0.4, 0.03]), bone('#6a4a2a', [0.26, 0.96, 0.36], [0.26, 1.42, 0.36], 0.03, 0.03),
] })
const nest = (): G[] => [put(rock, '#e4e0d4', [0, 0.55, 0], [0.85, 0.95, 0.85]), ...Array.from({ length: 11 }, (_, i) => bone('#f4f2ea', [Math.sin(i * 0.57) * 0.6, 1.0 - (i % 3) * 0.2, Math.cos(i * 0.57) * 0.6], [Math.sin(i * 0.57) * (1.3 + (i % 3) * 0.3), 0.02, Math.cos(i * 0.57) * (1.3 + (i % 3) * 0.3)], 0.035, 0.05)), ...[[0.35, 0.8, 0.62], [-0.4, 0.5, 0.68], [0.05, 0.25, 0.8]].map(([x, y, z]) => put(rock, '#23201c', [x, y, z], [0.17, 0.2, 0.1]))]
const iris = (): G[] => [
  b('#f0e6e0', [0, 0, 0], 1.25), put(new THREE.SphereGeometry(1.265, 22, 10, 0, PI * 2, 0, 0.62), '#3a7ab8', [0, 0, 0], 1, [PI / 2, 0, 0]), put(new THREE.SphereGeometry(1.28, 18, 8, 0, PI * 2, 0, 0.3), '#0f0d14', [0, 0, 0], 1, [PI / 2, 0, 0]), ...Array.from({ length: 13 }, (_, i) => { const a = i * 0.483; return bone('#c8282a', [Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0.92], [Math.cos(a + 0.2) * 1.2, Math.sin(a + 0.2) * 1.2, 0.3], 0.022, 0.04) }),
  ...Array.from({ length: 8 }, (_, i) => { const a = i * 0.785; return bone('#a8202a', [Math.cos(a) * 0.7, Math.sin(a) * 0.7, -0.95], [Math.cos(a + 0.4) * 0.8, Math.sin(a + 0.4) * 0.8 - 0.2, -2.1 - (i % 3) * 0.4], 0.12, 0.02) }),
]
const guide = (): G[] => [
  ...person({ top: '#8a5a34', legs: '#4a5a78', boots: '#5a3a24', arms: ['point', 'hips'], mouth: 'open', brow: '#5a3a24', extra: [...mop('#7a4e2c', 1.68)] }),
]
const zombie = (): G[] => person({ skin: '#7aa05a', top: '#4a6a8a', legs: '#5a4a3a', boots: '#4a3a2c', arms: [[[0.33, 1.3, 0.3], [0.3, 1.34, 0.66]], [[0.33, 1.24, 0.3], [0.28, 1.22, 0.66]]], mouth: 'open', brow: null, extra: [...mop('#3a4a2a', 1.66, undefined, 1.06), b('#a8322a', [0.1, 1.2, 0.15], [0.08, 0.1, 0.03]), bone('#e8e0cc', [-0.1, 1.02, 0.15], [0.02, 1.04, 0.16], 0.014, 0.014)] })

type Doing = { body: () => G[]; move: Move; glow?: () => G[]; color?: V3 }
const nod: Move = (g, t, p) => { g.rotation.x = Math.sin(t * 0.9) * 0.02 + Math.abs(Math.sin(p * 6)) * 0.12 * shake(p); g.position.y = Math.abs(Math.sin(p * 8)) * 0.08 * shake(p) }
const DOING: Record<string, Doing> = {
  eclipse: { body: eclipse, glow: eclipseGlow, color: [2.1, 0.1, 0.07], move: (g, t, p) => { g.rotation.z = Math.sin(t * 0.7) * 0.012; g.position.z = Math.sin(Math.min(1, p) * PI) * 0.3 } },
  negative: { body: negative, glow: () => pair((s) => [put(hull([[0.085, 0.05, 0], [0.02, -0.06, 0.01], [0.09, -0.05, -0.02]]), '#fff', [s * 0.07, 1.69, 0.215])]), color: [2.4, 0.4, 1.7], move: (g, t, p) => { g.rotation.y = p < 0.8 ? (p / 0.8) * PI * 2 : 0; g.position.y = Math.sin(t) * 0.006 } },
  joker: { body: joker, move: (g, t, p) => { g.rotation.z = Math.sin(t * 2.3) * 0.05 + Math.sin(p * 22) * 0.08 * shake(p, 2); g.rotation.x = -0.18 * shake(p, 2) } },
  breath: { body: breath, glow: () => [bone('#fff', [0.33, 1.3, 0.36], [0.33, 2.35, 0.36], 0.032, 0.026)], color: [2.3, 0.08, 0.07], move: (g, t, p) => { g.scale.set(1 + Math.sin(t * 1.5) * 0.014, 1 + Math.sin(t * 1.5) * 0.008, 1 + Math.sin(t * 1.5) * 0.02); g.rotation.y = Math.sin(p * 5) * 0.3 * shake(p) } },
  snap: { body: snap, glow: () => scaled(STONES.map((_, i) => put(rock, '#fff', i === 5 ? [0.56, 1.67, 0.51] : [0.465 + i * 0.05, 1.745, 0.445], i === 5 ? 0.04 : 0.024)), 1.42), color: [1.9, 1.5, 2.6], move: (g, _, p) => { g.position.y = 0; g.rotation.x = p < 0.6 ? Math.sin((p / 0.6) * PI) * 0.1 : 0 } },
  noseless: { body: noseless, glow: () => [put(rock, '#fff', [0.4, 1.68, 0.82], 0.035)], color: [0.6, 3, 0.8], move: (g, t, p) => { g.position.y = 0.05 + Math.sin(t * 1.2) * 0.04 + shake(p) * 0.25 } },
  fifty3: { body: fifty3, glow: () => scaled([put(rock, '#fff', [0.34, 1.6, 0.46], 0.09)], 0.78), color: [2.6, 0.7, 2], move: (g, t, p) => { const k = shake(p, 1.8); g.position.y = 0.16 + Math.sin(t * 1.6) * 0.06; g.scale.setScalar(1 + k * 0.45) } },
  // up they go; a twinkle; and they come down again
  trio: { body: trio, move: (g, t, p) => { const u = p < 3 ? p / 3 : 0; g.position.y = u ? Math.sin(u * PI) * 13 : Math.abs(Math.sin(t * 2)) * 0.02; g.rotation.z = u * PI * 6; g.scale.setScalar(u ? Math.max(0.05, 1 - Math.sin(u * PI) * 0.95) : 1) } },
  tall: { body: tall, glow: () => pair((s) => [put(box, '#fff', [s * 0.11, 2.94, 0.215], [0.13, 0.045, 0.01])]), color: [2.6, 0.9, 3], move: (g, t, p) => { const away = p > 0.35 && p < 3.4; g.position.set(away ? -1.1 : Math.sin(p * 60) * 0.03 * shake(p, 0.4), 0, away ? 2.4 : 0); g.scale.setScalar(Math.abs(p - 0.35) < 0.08 || Math.abs(p - 3.4) < 0.08 ? 0.02 : 1); g.rotation.y = Math.sin(t * 0.4) * 0.3 } },
  trader: { body: trader, move: (g, t, p) => { g.rotation.x = p < 1.6 ? Math.sin((p / 1.6) * PI) * 0.3 : 0; g.rotation.y = Math.sin(t * 0.8) * 0.12 } },
  ghast: { body: ghast, move: (g, t, p) => { g.position.set(0, 3.6 + Math.sin(t * 0.8) * 0.35, Math.sin(p * 9) * 0.3 * shake(p)); g.scale.setScalar(1 + shake(p, 0.7) * 0.1) } },
  genius: { body: genius, move: (g, t, p) => { g.rotation.z = Math.round(Math.sin(t * 2.4) * 2) * 0.014; g.position.y = Math.round(Math.abs(Math.sin(p * 7)) * 4) * 0.05 * shake(p) } },
  nest: { body: nest, move: (g, t, p) => { const k = 0.02 + shake(p, 2) * 0.09; g.scale.set(1 + Math.sin(t * 7) * k, 1 - Math.sin(t * 7) * k, 1 + Math.sin(t * 7) * k) } },
  iris: { body: iris, move: (g, t, p, _, game) => { g.position.set(0, 3 + Math.sin(t * 0.9) * 0.25, Math.sin(Math.min(1, p / 1.2) * PI) * 1.6); g.rotation.set(Math.atan2(2, Math.max(3, game.z + 14.2)), Math.max(-0.9, Math.min(0.9, Math.atan2(game.x + 0.4, game.z + 14.2))), 0); g.scale.y = p < 0.25 || t % 6 < 0.12 ? 0.35 : 1 } },
  guide: { body: guide, move: nod },
  zombie: { body: zombie, move: (g, t, p) => { g.rotation.x = 0.06 + Math.max(0, Math.sin(t * 2.6)) * 0.06; g.rotation.z = Math.sin(t * 1.3) * 0.06; g.position.y = Math.abs(Math.sin(p * 8)) * 0.15 * shake(p) } },
}
/** half of them, and only until the count of three */
const GONE = DUSTED
const dusted = (id: string, game: Game) => { const p = game.poked.id === 'snap' ? air.t - game.poked.t : 99; return GONE.includes(id) && p > 0.6 && p < 4.6 ? Math.min(1, Math.max(0, (p - 0.6) * 1.4 - GONE.indexOf(id) * 0.1)) * Math.min(1, (4.6 - p) * 3) : 0 }
/** what is left of them, blowing away */
const ASH = 24
function Ashes({ game }: { game: Game }) {
  const m = useRef<THREE.InstancedMesh>(null)
  const o = useMemo(() => new THREE.Object3D(), [])
  useFrame(() => {
    const p = game.poked.id === 'snap' ? air.t - game.poked.t : 99
    if (!m.current) return
    m.current.visible = p > 0.6 && p < 4.6
    if (!m.current.visible) return
    GONE.forEach((id, i) => {
      const f = VILLAINS.find((q) => q.id === id)!
      for (let k = 0; k < ASH; k++) {
        const u = Math.max(0, p - 0.7 - i * 0.07 - (k / ASH) * 0.5)
        const a = k * 2.4 + i
        // out on the wind, and towards the end back again
        const w = Math.min(u, Math.max(0, (4.6 - p) * 2.2)) * (0.5 + (k % 5) * 0.16)
        o.position.set(f.x + Math.sin(a) * 0.3 + w * 0.9, 0.2 + (k / ASH) * f.h * 0.85 + w * 0.5 + Math.sin(p * 3 + k) * 0.06, f.z + Math.cos(a) * 0.3)
        o.rotation.set(p * 2 + k, p + k, 0)
        o.scale.setScalar(u > 0 ? 0.05 + (k % 3) * 0.03 : 0.0001)
        o.updateMatrix()
        m.current!.setMatrixAt(i * ASH + k, o.matrix)
      }
    })
    m.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={m} args={[box, undefined, GONE.length * ASH]} visible={false} frustumCulled={false}><meshStandardMaterial color="#8a7a70" emissive="#5a3a4a" roughness={1} /></instancedMesh>
}

/* ---------- where they live ---------- */
const OBS = ['#1c1630', '#241c3c', '#181228']
const place = (): G[] => [
  // the island hangs in the air
  put(prism(EDGE + 0.5, EDGE - 2.5, 1.8, 34), '#b8b478', [0, -0.92, 0]), put(prism(EDGE - 2.5, 10, 5, 24), '#8a8660', [0, -4.3, 0]), put(prism(10, 1.5, 7, 16), '#5f5a4e', [0, -10.3, 0]),
  ...PILLARS.flatMap(([x, z, h], i) => [put(prism(0.72, 0.8, h, 8), OBS[i % 3], [x, h / 2, z]), put(block(0.8, 0.14, 0.8, 0.02), '#4a4a54', [x, h + 0.07, z]), ...[0, 1, 2].map((k) => put(rock, OBS[(i + k) % 3], [x + Math.cos(k * 2.1 + i) * 0.8, 0.1, z + Math.sin(k * 2.1 + i) * 0.8], 0.24))]),
  // the fountain that is not water, and the way home in it
  ...Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * PI * 2; return put(block(0.52, 0.5 + (i % 3) * 0.06, 0.42, 0.04), i % 2 ? '#4a4a54' : '#5a5a66', [Math.cos(a) * 1.4, 0.24, Math.sin(a) * 1.4], 1, [0, -a, 0]) }), put(block(0.52, 3.4, 0.52, 0.05), '#4a4a54', [0, 1.7, 0]), ...[0, 1, 2, 3].map((i) => put(block(0.12, 0.34, 0.12, 0.02), '#c89a5a', [Math.cos(i * PI / 2) * 0.32, 2.3, Math.sin(i * PI / 2) * 0.32])),
  // hot: bricks, a bridge with holes in it, the lip round the lava
  ...Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * PI * 2; return put(rock, i % 3 ? '#6a2428' : '#45181c', [LAVA.x + Math.cos(a) * 2.6, 0.06, LAVA.z + Math.sin(a) * 2.6], [0.42, 0.24 + rnd(i) * 0.2, 0.36]) }),
  ...[-0.8, 0.2, 1.2, 2.2, 2.9].flatMap((z, i) => [put(block(1.3, 0.7 + ((i * 3) % 4) * 0.55, 0.74, 0.03), i % 2 ? '#3a1218' : '#4a1820', [-17, 0.35 + ((i * 3) % 4) * 0.27, z])]),
  put(block(3.4, 2.7, 0.6, 0.03), '#3a1218', [-11.4, 1.35, -8.9]), ...[-1.4, -0.45, 0.45, 1.4].map((x) => put(block(0.5, 0.5, 0.64, 0.02), '#4a1820', [-11.4 + x, 2.95, -8.9])), put(block(0.9, 0.62, 0.62, 0.04), '#a8703a', [-11.4, 0.33, -8.2]), put(box, '#3a2a1c', [-11.4, 0.42, -8.2], [0.94, 0.05, 0.66]), put(block(0.12, 0.18, 0.05), '#c8ccd4', [-11.4, 0.42, -7.87]),
  ...[[-9.4, -3.2], [-12.2, 2.6], [-16, -7.2]].flatMap(([x, z], i) => [bone(i % 2 ? '#e8e0c4' : '#c83a3a', [x, 0, z], [x + 0.05, 0.42, z], 0.06, 0.05), put(prism(0.05, 0.22, 0.16, 8), i % 2 ? '#7a4a34' : '#c83a3a', [x + 0.05, 0.46, z])]),
  // red: a hut whose door is open, dead trees, graves
  put(block(1.1, 0.1, 0.4, 0.02), '#6a4226', [4.9, 2.3, -11]), ...pair((s) => [put(block(0.14, 2.3, 0.3, 0.02), '#7a4e2c', [4.9 + s * 0.52, 1.15, -11])]), put(block(0.86, 2.1, 0.07, 0.02), '#9a6a3a', [5.62, 1.05, -10.55], 1, [0, -1.2, 0]), ...[[-6.8, -8.8], [-8, -11.2], [8.2, -8.4]].flatMap(([x, z], i) => [put(block(0.5, 0.75, 0.14, 0.05), '#6a6470', [x, 0.36, z], 1, [0.05, i, 0.08]), put(rock, '#4a2a2c', [x, 0.02, z + 0.4], [0.4, 0.1, 0.6])]),
  ...TREES.flatMap(([x, z, s], i) => [bone('#2c1c20', [x, 0, z], [x + 0.1, 1.9 * s, z], 0.16 * s, 0.1 * s), ...[0, 1, 2, 3].map((k) => bone('#2c1c20', [x + 0.06, (1.1 + k * 0.24) * s, z], [x + Math.cos(k * 1.9 + i) * 0.85 * s, (1.8 + k * 0.3) * s, z + Math.sin(k * 1.9 + i) * 0.7 * s], 0.07 * s, 0.012))]),
  // ink: mushrooms with a lamp in them, twigs, a fire
  ...SHROOMS.flatMap(([x, z, s]) => [bone('#d8d0b8', [x, 0, z], [x + 0.08 * s, 1.5 * s, z], 0.2 * s, 0.13 * s), put(prism(0.16 * s, 0.86 * s, 0.5 * s, 9), '#33486a', [x + 0.08 * s, 1.7 * s, z]), ...[0, 1, 2, 3].map((k) => put(rock, '#23201c', [x + 0.08 * s + Math.cos(k * 1.7) * 0.56 * s, 1.72 * s, z + Math.sin(k * 1.7) * 0.56 * s], 0.09 * s))]),
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => put(rock, '#4a463e', [12.6 + Math.cos(i * 0.9) * 0.42, 0.05, 0.4 + Math.sin(i * 0.9) * 0.42], 0.13)), ...[0, 1, 2].map((i) => bone('#4a3424', [12.6 + Math.cos(i * 2.1) * 0.3, 0.05, 0.4 + Math.sin(i * 2.1) * 0.3], [12.6, 0.42, 0.4], 0.05, 0.04)), ...[[8.4, 3.9], [16.4, 4.6], [11.4, 5.4], [17, -5.6]].flatMap(([x, z]) => [-0.5, -0.1, 0.35].map((k) => bone('#23201c', [x, 0, z], [x + k, 0.75 - Math.abs(k) * 0.4, z + k * 0.3], 0.02, 0.006))),
]
const dragonBody = (): G[] => [
  put(hull([[0.5, 0.1, 0.9], [0.55, 0, -0.5], [0.2, 0.5, 0.2], [0.25, -0.45, 0.2], [0.2, 0.1, 1.5], [0.2, 0, -1.6]]), '#1a1820'), ...[0, 1, 2, 3].map((i) => put(block(0.34 - i * 0.02, 0.34 - i * 0.02, 0.36, 0.04), i % 2 ? '#23202c' : '#1a1820', [0, 0.18 + i * 0.09, 1.6 + i * 0.36])), put(hull([[0.26, 0.1, 0], [0.22, 0.16, 0.45], [0.16, -0.1, 0.8], [0.14, 0.02, 0.8], [0.24, -0.16, 0], [0, 0.26, 0.05]]), '#23202c', [0, 0.52, 3]), ...pair((s) => [put(plate([[0, 0], [0.12, 0], [0.02, 0.26]], 0.05), '#6a6674', [s * 0.17, 0.72, 3.05], 1, [0, PI / 2, 0]), bone('#1a1820', [s * 0.35, -0.2, -0.4], [s * 0.45, -0.75, -0.75], 0.13, 0.08)]),
  ...Array.from({ length: 9 }, (_, i) => put(block(0.3 - i * 0.022, 0.28 - i * 0.02, 0.36, 0.04), i % 2 ? '#23202c' : '#1a1820', [0, 0.05 - i * 0.03, -1.7 - i * 0.36])), ...Array.from({ length: 12 }, (_, i) => put(plate([[-0.09, 0], [0.09, 0], [0, 0.2]], 0.03), '#6a6674', [0, i < 6 ? 0.42 - i * 0.04 : 0.24 - i * 0.02, 1 - i * 0.44], 1, [0, PI / 2, 0])),
]
const wing = (s: number) => (): G[] => [bone('#2c2836', [0, 0, 0], [s * 1.9, 0.12, 0.3], 0.12, 0.07), bone('#2c2836', [s * 1.9, 0.12, 0.3], [s * 3.9, 0, -0.4], 0.07, 0.02), put(solid([[0, 0, 0], [s * 1.9, 0.1, 0.28], [s * 3.9, 0, -0.42], [s * 2.6, -0.02, -1.5], [s * 1.2, -0.02, -1.7], [0, 0, -1.1], [s * 1.5, -0.05, -0.6]]), '#3a3048')]

const ground = () => painted(2048, 2048, (x) => {
  // four quarters that have nothing to do with each other: x to the right, z down
  const at = (u: number, v: number): [number, number] => [1024 + (u / (EDGE + 0.4)) * 1024, 1024 + (v / (EDGE + 0.4)) * 1024]
  const slice = (c: string, a: number, e: number) => { x.fillStyle = c; x.beginPath(); x.moveTo(1024, 1024); x.arc(1024, 1024, 1024, a, e); x.fill() }
  x.fillStyle = '#d8d49a'; x.fillRect(0, 0, 2048, 2048)
  const [R, D, L] = [0.42, PI - 0.42, -PI + 0.86]
  slice('#6a2226', D, D + PI * 2 - (D - L)); slice('#8a8068', -0.86, R); slice('#4a2228', L, -0.86)
  const spots = (n: number, from: number, to: number, cs: string[], size: number, sq: boolean) => { for (let i = 0; i < n; i++) { const a = from + rnd(i + size) * (to - from); const r = 260 + rnd(i * 1.7 + size) * 740; const [u, v, k] = [1024 + Math.cos(a) * r, 1024 + Math.sin(a) * r, size * (0.4 + rnd(i * 3.1))]; x.fillStyle = cs[i % cs.length]; if (sq) x.fillRect(Math.round(u / 24) * 24, Math.round(v / 24) * 24, Math.ceil(k / 24) * 24, 24); else { x.beginPath(); x.ellipse(u, v, k, k * 0.6, a, 0, 7); x.fill() } } }
  spots(330, R, D, ['#c8c488', '#e4e0ac', '#bcb87c'], 60, true); spots(330, D, PI * 2 + L, ['#7a2c2e', '#541a1e', '#8a3634'], 60, true); spots(150, L, -0.86, ['#5a2a30', '#3a181e', '#6a3034'], 54, false)
  // hatching
  x.strokeStyle = 'rgba(30,26,20,.42)'; x.lineWidth = 3
  for (let i = 0; i < 260; i++) { const a = -0.82 + rnd(i) * (R + 0.78); const r = 240 + rnd(i + 0.4) * 740; const [u, v] = [1024 + Math.cos(a) * r, 1024 + Math.sin(a) * r]; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(u + k * 9, v); x.lineTo(u + k * 9 - 16, v + 26); x.stroke() } }
  // the middle is the end of everything, all the way round
  const g = x.createRadialGradient(1024, 1024, 300, 1024, 1024, 420); g.addColorStop(0, '#d8d49a'); g.addColorStop(1, 'rgba(216,212,154,0)'); x.fillStyle = g; x.beginPath(); x.arc(1024, 1024, 420, 0, 7); x.fill()
  // cracks between them, with the other place shining through
  for (const a of [R, D, L, -0.86]) for (const [c, w] of [['#0c0616', 30], ['#b05aff', 9]] as const) { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); for (let r = 330; r < 1040; r += 42) { const b2 = a + (rnd(r + a * 7) - 0.5) * 0.07; const p: [number, number] = [1024 + Math.cos(b2) * r, 1024 + Math.sin(b2) * r]; if (r === 330) x.moveTo(...p); else x.lineTo(...p) } x.stroke() }
  for (const [c, w] of [['#0c0616', 26], ['#b05aff', 7]] as const) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); [[-1.3, 11.1], [-0.5, 11.7], [0.1, 11.2], [0.7, 11.8], [1.5, 11.3]].forEach(([u, v], i) => (i ? x.lineTo(...at(u, v)) : x.moveTo(...at(u, v)))); x.stroke() }
})
const heaven = () => painted(1024, 512, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0c0818'); g.addColorStop(0.5, '#241638'); g.addColorStop(0.62, '#150c24'); g.addColorStop(1, '#05030a'); x.fillStyle = g; x.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${150 + rnd(i) * 80},${110 + rnd(i + 0.3) * 60},${190 + rnd(i + 0.6) * 60},${0.06 + rnd(i + 0.8) * 0.2})`; x.fillRect(Math.floor(rnd(i + 0.1) * 256) * 4, Math.floor(rnd(i + 0.5) * 128) * 4, 4 * (1 + (i % 3)), 4) }
})
const galaxy = () => painted(512, 512, (x) => { x.fillStyle = '#05030c'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 520; i++) { x.fillStyle = ['#5af0d8', '#a87aff', '#ffffff', '#3a8ac8', '#ff8ad8'][i % 5]; x.globalAlpha = 0.35 + rnd(i) * 0.65; const s = 2 + rnd(i + 0.7) * 6; x.fillRect(rnd(i + 0.2) * 512, rnd(i + 0.5) * 512, s, s) } })
const magma = () => painted(256, 256, (x) => { x.fillStyle = '#ff7a1a'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 110; i++) { x.fillStyle = ['#ffb03a', '#e8500f', '#ffd86a', '#c83a0a'][i % 4]; x.fillRect(Math.floor(rnd(i) * 16) * 16, Math.floor(rnd(i + 0.5) * 16) * 16, 16 * (1 + (i % 3)), 16) } })

export default function Dark({ game }: { game: Game }) {
  const m = useMemo(() => { const [ground_, sky, stars, hot] = [ground(), heaven(), galaxy(), magma()]; hot.wrapS = hot.wrapT = THREE.RepeatWrapping; return { ground: ground_, sky, stars, hot } }, [])
  return (
    <>
      <color attach="background" args={['#0a0614']} />
      <mesh><sphereGeometry args={[70, 32, 20]} /><meshBasicMaterial map={m.sky} side={THREE.BackSide} depthWrite={false} toneMapped={false} /></mesh>
      <mesh rotation={flat} receiveShadow><circleGeometry args={[EDGE + 0.4, 72]} /><meshStandardMaterial map={m.ground} roughness={0.95} /></mesh>
      <Solid rough={0.75} build={place} />
      {/* stars you can jump into, an egg that would rather not */}
      <Spin f={(g, t) => { g.rotation.z = t * 0.12 }}><mesh rotation={flat} position={[0, 0.4, 0]}><circleGeometry args={[1.28, 28]} /><meshBasicMaterial map={m.stars} toneMapped={false} /></mesh></Spin>
      <Spin f={(g, t) => { g.position.set(0, 3.42, 0); const u = t % 7; g.scale.setScalar(u < 0.16 ? 0.02 : 1); g.rotation.y = Math.floor(t / 7) }}><Solid rough={0.35} build={() => [put(prism(0.1, 0.27, 0.5, 9), '#1c1428', [0, 0.27, 0]), ...Array.from({ length: 9 }, (_, i) => put(rock, '#7a3ab0', [Math.sin(i * 2.4) * 0.2, 0.1 + i * 0.045, Math.cos(i * 2.4) * 0.2], 0.03))]} /></Spin>
      {/* crystals on the pillars, each with a beam for the dragon */}
      {PILLARS.map(([x, z, h], i) => <Spin key={i} f={(g, t) => { g.position.set(x, h + 0.62 + Math.sin(t * 2 + i) * 0.1, z); g.rotation.set(0.6, t * 1.4 + i, 0.6) }}><Lit color={[2.2, 0.9, 2.4]} build={() => [put(box, '#fff', [0, 0, 0], 0.3)]} /><Solid rough={0.2} build={() => pair((s) => pair((q) => [put(box, '#e8c8f0', [s * 0.27, q * 0.27, 0], [0.04, 0.04, 0.58]), put(box, '#e8c8f0', [s * 0.27, 0, q * 0.27], [0.04, 0.58, 0.04]), put(box, '#e8c8f0', [0, s * 0.27, q * 0.27], [0.58, 0.04, 0.04])]))} /></Spin>)}
      <Spin f={(g, t) => { const a = t * 0.26; g.position.set(Math.cos(a) * 12.5, 8.6 + Math.sin(t * 0.7) * 0.9, Math.sin(a) * 12.5); g.rotation.set(0, -a, Math.sin(t * 0.7) * 0.1 - 0.2, 'YXZ') }}>
        <group rotation={[0, 0, 0]} scale={1.05}>
          <Solid rough={0.6} build={dragonBody} /><Lit color={[2.6, 0.8, 3]} build={() => pair((s) => [put(box, '#fff', [s * 0.2, 0.64, 3.36], [0.05, 0.06, 0.12])])} />
          {[1, -1].map((s) => <Spin key={s} f={(g, t) => { g.position.set(s * 0.4, 0.3, 0.5); g.rotation.z = s * (Math.sin(t * 2.6) * 0.5 + 0.1) }}><Solid rough={0.7} build={wing(s)} /></Spin>)}
        </group>
      </Spin>
      {/* lava, a fire, lamps under the caps */}
      <Spin f={(_, t) => { m.hot.offset.set(t * 0.012, Math.sin(t * 0.2) * 0.05) }}><mesh rotation={flat} position={[LAVA.x, 0.1, LAVA.z]}><circleGeometry args={[LAVA.r + 0.1, 28]} /><meshBasicMaterial map={m.hot} color={[1.5, 1.2, 1.1]} toneMapped={false} /></mesh></Spin>
      <Spin f={(g, t) => { g.position.set(12.6, 0.12, 0.4); g.scale.set(1, 1 + Math.sin(t * 9) * 0.18, 1); g.rotation.y = Math.floor(t * 6) }}><Lit color={[2.6, 1.3, 0.3]} build={() => [put(hull([[0.2, 0, 0.14], [0.2, 0, -0.14], [0.12, 0.24, 0], [0.02, 0.55, 0.02]]), '#fff')]} /></Spin>
      <Lit color={[0.5, 1.5, 2.6]} build={() => SHROOMS.map(([x, z, s]) => put(prism(0.72 * s, 0.6 * s, 0.05, 9), '#fff', [x + 0.08 * s, 1.42 * s, z]))} />
      <Lit color={[2.4, 1, 0.3]} build={() => [[-12.8, -8.55], [-10, -8.55]].map(([x, z]) => put(rock, '#fff', [x, 1.7, z], 0.13))} />
      {/* a hand made of shadow, coming for the fire and thinking better of it */}
      <Spin f={(g, t) => { g.position.set(14.9 - (Math.sin(t * 0.35) * 0.5 + 0.5) * 1.1, 0.03, 1.9 - (Math.sin(t * 0.35) * 0.5 + 0.5) * 0.6) }}><mesh rotation={[-PI / 2, 0, 0.5]}><shapeGeometry args={[useMemo(() => new THREE.Shape([[3, -0.16], [0.35, -0.12], [0.1, -0.34], [-0.2, -0.36], [0.02, -0.2], [-0.4, -0.2], [-0.04, -0.07], [-0.5, -0.02], [-0.04, 0.05], [-0.4, 0.16], [0.04, 0.16], [0.1, 0.34], [0.24, 0.3], [0.35, 0.1], [3, 0.14]].map(([a, c]) => new THREE.Vector2(a, c))), [])]} /><meshBasicMaterial color="#0a0810" transparent opacity={0.88} side={THREE.DoubleSide} /></mesh></Spin>
      {/* the moon that says it all */}
      <mesh position={[4, 17, -52]}><circleGeometry args={[8.5, 48]} /><meshBasicMaterial color={[0.95, 0.045, 0.06]} toneMapped={false} /></mesh>
      <mesh position={[4, 17, -52.5]}><circleGeometry args={[13.5, 40]} /><meshBasicMaterial color={[0.7, 0.03, 0.08]} transparent opacity={0.22} toneMapped={false} /></mesh>
      <Lit color={[0.6, 0.02, 0.04]} build={() => [[1, 20, 1.5], [7, 14, 2], [5.6, 21, 1], [0, 13.6, 1.1]].map(([x, y, r]) => put(prism(r, r, 0.02, 14), '#fff', [x, y, -51.8], 1, [PI / 2, 0, 0]))} />
      {VILLAINS.map((f) => {
        const d = DOING[f.id]
        return (
          <One key={f.id} who={f} game={game} move={(g, t, p, n, q) => { g.scale.setScalar(1); d.move(g, t, p, n, q); const k = dusted(f.id, q); if (k) { g.scale.multiplyScalar(Math.max(0.001, 1 - k)); g.position.y += k * 0.7; g.position.x += k * 0.4 } }}>
            <Solid rough={0.55} metal={f.id === 'breath' || f.id === 'eclipse' ? 0.25 : 0} build={d.body} />{d.glow && <Lit color={d.color!} build={d.glow} />}
          </One>
        )
      })}
      <Ashes game={game} />
      <Chatter game={game} cast={VILLAINS} />
    </>
  )
}
