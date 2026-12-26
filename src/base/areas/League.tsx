import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLocale } from '../../i18n/context'
import { air } from '../air'
import type { Game } from '../game'
import { LEAGUE, SQUARE } from '../league'
import { star } from '../shape'
import { Chatter, type Move, One, shake } from './cast'
import { b, block, bone, hull, INK, mop, pair, person, plate, prism, put, torus } from './person'
import { type G, Lit, painted, Solid, Spin, type V3 } from './shared'

const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v) }

const homeland = (): G[] => person({ top: '#2350a8', legs: '#2350a8', boots: '#c8322c', gloves: '#c8322c', belt: '#e8b83a', wide: 1.12, arms: ['hips', 'hips'], mouth: 'smile', cape: '#c8322c', brow: '#c8a050', extra: [
  ...mop('#e8c870', 1.66), b('#e8c870', [0.04, 1.86, 0.13], [0.17, 0.07, 0.1], [0.2, 0, 0.15]), put(plate(star(0.12, 0.055), 0.03), '#ffffff', [0, 1.24, 0.165]), ...pair((s) => [put(hull([[0.02, 0, 0], [0.2, 0.05, -0.02], [0.17, -0.03, 0.05], [0.19, 0, 0.06]].map(([x, y, z]): V3 => [x, y, z])), '#e8b83a', [s * 0.24, 1.42, 0], [0.6, 1, 1]), bone('#ffffff', [s * 0.12, 1.02, 0.12], [s * 0.1, 0.92, 0.12], 0.02, 0.02)]),
  // the shield, on the back
  put(prism(0.34, 0.34, 0.05, 16), '#c8322c', [0, 1.12, -0.36], 1, [PI / 2 - 0.15, 0, 0]), put(prism(0.25, 0.25, 0.06, 16), '#ffffff', [0, 1.12, -0.365], 1, [PI / 2 - 0.15, 0, 0]), put(prism(0.16, 0.16, 0.07, 16), '#2350a8', [0, 1.12, -0.37], 1, [PI / 2 - 0.15, 0, 0]),
] })
const ironbat = (): G[] => person({ skin: '#e0b08a', top: '#31353f', legs: '#3c414d', boots: '#8a2a24', gloves: '#8a2a24', belt: '#e0a83a', wide: 1.18, arms: ['cross', 'cross'], eyes: 'none', mouth: 'grim', nose: false, cape: '#17181f', extra: [
  // the mask leaves the chin out, for brooding
  put(hull([[0.215, 1.7, 0.05], [0.2, 1.58, -0.12], [0.2, 1.86, -0.02], [0.17, 1.62, 0.2], [0.12, 1.86, 0.14], [0, 1.6, 0.245], [0, 1.9, 0]]), '#22242c'), ...pair((s) => [bone('#22242c', [s * 0.15, 1.84, -0.01], [s * 0.19, 2.12, -0.03], 0.06, 0.008), put(block(0.2, 0.09, 0.26), '#8a2a24', [s * 0.33, 1.42, 0]), put(hull([[0, 0.1, 0], [0.03, 0, 0.03], [0.02, 0, -0.03]]), '#8a2a24', [s * 0.5, 1.12, 0.1], 1, [0, 0, s * -1])]),
  put(prism(0.1, 0.1, 0.04, 10), '#c8ccd6', [0, 1.27, 0.165], 1, [PI / 2, 0, 0]),
] })
const thunder = (): G[] => person({ skin: '#dca888', top: '#a82a34', legs: '#29447e', boots: '#a82a34', gloves: '#c8ccd6', belt: '#e8b83a', wide: 1.02, arms: ['hold', 'up'], brow: '#3a2418', extra: [
  ...mop('#3a2418', 1.66, undefined, 1.16), b('#3a2418', [0, 1.42, -0.17], [0.22, 0.3, 0.1]), put(torus(0.21, 0.025), '#e8b83a', [0, 1.77, 0.01], [1, 1.05, 1], [PI / 2 - 0.15, 0, 0]), put(plate(star(0.045, 0.02), 0.02), '#c8322c', [0, 1.8, 0.225]), ...pair((s) => [bone('#f4f4ec', [s * 0.2, 1.82, -0.02], [s * 0.36, 2.04, -0.16], 0.05, 0.012)]), put(hull([[0.2, 1.38, 0.13], [0.03, 1.22, 0.19], [0.14, 1.2, 0.17], [0.05, 1.3, 0.19]]), '#e8b83a'),
  // a hammer that will not be lifted by just anybody, and a rope that makes you say why
  bone('#7a5030', [-0.42, 1.72, 0.08], [-0.42, 2.12, 0.08], 0.035, 0.035), put(block(0.46, 0.24, 0.24), '#9aa2b0', [-0.42, 2.2, 0.08]), ...[0, 1, 2].map((i) => put(torus(0.12 - i * 0.012, 0.012), '#ffd84a', [0.32, 1.0 - i * 0.03, 0.4], 1, [0.3 + i * 0.1, 0.4, 0])),
] })
const GREEN = '#5aa84a'
const greenbig = (): G[] => [...person({ skin: GREEN, top: GREEN, legs: '#5a4a8a', boots: GREEN, wide: 1.75, arms: [[[0.86, 1.02, 0.05], [0.8, 0.66, 0.28]], [[0.92, 1.36, 0.12], [0.74, 1.62, 0.42]]], mouth: 'open', brow: '#1c2a18', head: [0.19, 0.22, 0.2], extra: [
  ...mop('#1c2a18', 1.68, [0.19, 0.22, 0.2]), ...pair((s) => [b(GREEN, [s * 0.22, 1.24, 0.17], [0.23, 0.15, 0.11]), ...[0, 1].map((i) => b('#4c963e', [s * 0.1, 1.06 - i * 0.12, 0.17], [0.1, 0.055, 0.05])), b(GREEN, [s * 0.52, 1.36, 0], 0.21), ...[0, 1, 2].map((i) => bone('#5a4a8a', [s * (0.18 + i * 0.05), 0.5, 0.05 - i * 0.05], [s * (0.2 + i * 0.05), 0.36 + (i % 2) * 0.05, 0.06 - i * 0.05], 0.05, 0.005))]),
  // black trunks with the lamp's sign on the chest
  put(torus(0.1, 0.022), '#d8ffd0', [0, 1.28, 0.27]), ...[-1, 1].map((s) => put(block(0.24, 0.03, 0.03), '#d8ffd0', [0, 1.28 + s * 0.12, 0.26])),
] })].map((g) => g.scale(1.34, 1.34, 1.34))
const runner = (): G[] => person({ skin: '#c89070', top: '#d8322a', legs: '#d8322a', boots: '#f0c030', gloves: '#f0c030', belt: '#f0c030', arms: [[[0.44, 1.12, -0.2], [0.36, 0.96, 0.08]], [[0.42, 1.12, 0.2], [0.24, 1.3, 0.34]]], mouth: 'smile', extra: [
  put(hull([[0.21, 1.66, 0.04], [0.2, 1.5, -0.1], [0.19, 1.84, -0.03], [0.17, 1.74, 0.17], [0, 1.9, 0], [0, 1.77, 0.23]]), '#d8322a'), put(torus(0.19, 0.03), '#2a2e3a', [0, 1.67, 0.02], [1, 1, 1], [PI / 2, 0, 0]), ...pair((s) => [bone('#f0c030', [s * 0.2, 1.7, 0], [s * 0.34, 1.86, -0.12], 0.035, 0.006), put(plate([[-0.03, 0], [0.12, 0.05], [0.03, 0.055], [0.1, 0.12], [-0.06, 0.05], [0.02, 0.04]], 0.02), '#f0c030', [s * 0.17, 0.2, 0.08], 1, [0, s * 0.9, 0])]), put(plate([[0.02, 0.13], [-0.08, -0.01], [-0.01, -0.01], [-0.04, -0.13], [0.08, 0.02], [0.01, 0.02]], 0.03), '#f0c030', [0, 1.24, 0.17]),
] })
const deep = (): G[] => [
  ...person({ top: '#2a7a78', legs: '#23605f', boots: '#d8a83a', gloves: '#d8a83a', belt: '#d8a83a', wide: 1.1, arms: ['hips', 'hold'], mouth: 'smile', brow: '#6a4a2a', extra: [
    ...mop('#7a5630', 1.66), ...Array.from({ length: 12 }, (_, i) => b('#3a9a94', [(i % 4 - 1.5) * 0.09, 1.34 - Math.floor(i / 4) * 0.13, 0.155], [0.05, 0.05, 0.02])), ...pair((s) => [0, 1, 2].map((i) => bone('#8a4a44', [s * 0.11, 1.44 + i * 0.03, 0.06], [s * 0.05, 1.43 + i * 0.03, 0.09], 0.009, 0.006))),
    bone('#d8a83a', [-0.34, 0.1, 0.4], [-0.34, 1.95, 0.4], 0.03, 0.03), ...[-1, 0, 1].map((i) => bone('#d8a83a', [-0.34 + i * 0.12, 1.92, 0.4], [-0.34 + i * 0.12, 2.24 - Math.abs(i) * 0.05, 0.4], 0.028, 0.006)), bone('#d8a83a', [-0.47, 1.92, 0.4], [-0.21, 1.92, 0.4], 0.026, 0.026),
  ] }),
  // the friend
  put(new THREE.SphereGeometry(0.24, 12, 9), '#e87a5a', [0.62, 0.42, 0.2], [1, 1.25, 1]), ...Array.from({ length: 7 }, (_, i) => bone('#e87a5a', [0.62 + Math.cos(i * 0.9) * 0.14, 0.22, 0.2 + Math.sin(i * 0.9) * 0.14], [0.62 + Math.cos(i * 0.9) * 0.46, 0.04, 0.2 + Math.sin(i * 0.9) * 0.4], 0.07, 0.02)), ...pair((s) => [b('#ffffff', [0.62 + s * 0.09, 0.5, 0.41], 0.05), b(INK, [0.62 + s * 0.09, 0.5, 0.455], 0.022)]),
]
const tiny = (): G[] => [
  put(block(0.7, 0.24, 0.44), '#e8b04a', [0, 0.12, 0]), put(block(0.72, 0.16, 0.45), '#c8322c', [0, 0.12, 0.004]), ...[0, 1, 2].map((i) => bone('#e8d8b0', [0.42 + i * 0.09, 0.02, 0.1 - i * 0.12], [0.5 + i * 0.09, 0.02, 0.4 - i * 0.12], 0.014, 0.014)), ...[0, 1, 2].map((i) => b('#a8322c', [0.5 + i * 0.09, 0.02, 0.4 - i * 0.12], 0.026)),
  ...person({ top: '#a82a2a', legs: '#2a2c34', boots: '#a82a2a', gloves: '#2a2c34', belt: '#c8ccd6', arms: ['up', 'hips'], eyes: 'none', mouth: 'none', nose: false, extra: [b('#c0c6d0', [0, 1.66, 0.01], [0.23, 0.27, 0.24]), ...pair((s) => [b('#c8322c', [s * 0.09, 1.69, 0.2], [0.07, 0.05, 0.04]), bone('#c0c6d0', [s * 0.12, 1.86, 0], [s * 0.2, 2.06, 0.05], 0.02, 0.012)])] }).map((g) => g.scale(0.36, 0.36, 0.36).translate(-0.05, 0.24, 0)),
]
const COAT = '#1e1f26'
const coat = (): G[] => [
  ...person({ top: '#e0574a', legs: '#33405a', boots: '#241c18', wide: 1.12, arms: ['hips', 'hold'], mouth: 'smile', brow: '#241c18', extra: [
    ...mop('#241c18', 1.66), b('#241c18', [0, 1.5, 0.09], [0.175, 0.13, 0.13]), b('#ffffff', [0, 1.525, 0.215], [0.06, 0.016, 0.02]), ...[0, 1, 2, 3, 4, 5].map((i) => b(['#f0c83a', '#4ab0c8'][i % 2], [(i % 3 - 1) * 0.1, 1.28 - Math.floor(i / 3) * 0.18, 0.17], [0.04, 0.03, 0.01])),
    ...pair((s) => [put(hull([[0.1, 1.42, 0.13], [0.3, 1.38, 0], [0.13, 0.4, 0.2], [0.32, 0.4, 0.02], [0.28, 0.42, -0.2], [0.26, 1.36, -0.14]].map(([x, y, z]): V3 => [x, y, z]).slice(0, 0).concat([[0.02, 0, 0], [0.02, -1, 0.05], [0.0, -1, -0.32], [0, 0, -0.2]])), COAT, [s * 0.27, 1.42, 0.12]), put(plate([[0, 0], [0.13, -0.02], [0.04, -0.34]], 0.03), COAT, [s * 0.13, 1.44, 0.17], [s, 1, 1])]), put(hull([[0.27, 1.4, -0.14], [0.32, 0.42, -0.2], [0.3, 0.42, -0.24], [0.24, 1.38, -0.18]]), COAT),
    // his only gadget
    bone('#3a5f8a', [-0.33, 0.6, 0.5], [-0.33, 1.5, 0.3], 0.028, 0.028), bone('#3a5f8a', [-0.33, 1.5, 0.3], [-0.33, 1.56, 0.42], 0.028, 0.012),
  ] }),
  // and a good dog
  ...[put(hull([[0.13, 0.32, 0.2], [0.14, 0.34, -0.22], [0.11, 0.16, 0.18], [0.11, 0.17, -0.2], [0.09, 0.42, 0]]), '#f0e8dc'), b('#f0e8dc', [0, 0.45, 0.32], [0.14, 0.13, 0.15]), b('#e8c8b8', [0, 0.41, 0.46], [0.09, 0.07, 0.07]), b(INK, [0, 0.45, 0.52], [0.035, 0.025, 0.02]), b('#7a5a44', [0.07, 0.5, 0.41], [0.06, 0.05, 0.05]), ...pair((s) => [bone('#7a5a44', [s * 0.09, 0.55, 0.28], [s * 0.15, 0.62, 0.26], 0.045, 0.02), b(INK, [s * 0.06, 0.49, 0.45], 0.018), ...[0.17, -0.18].map((z) => bone('#f0e8dc', [s * 0.09, 0.22, z], [s * 0.09, 0, z], 0.05, 0.045))]), bone('#f0e8dc', [0, 0.38, -0.24], [0.05, 0.5, -0.42], 0.04, 0.015)].map((g) => g.translate(0.72, 0, 0.25)),
]
/** six stones, five fingers, one snap */
const gauntlet = (): G[] => [
  put(prism(0.55, 0.72, 0.3, 8), '#4a5278', [0, 0.15, 0]), put(prism(0.34, 0.5, 0.5, 8), '#5f689a', [0, 0.52, 0]),
  put(prism(0.2, 0.15, 0.42, 8), '#d8a83a', [0, 0.98, 0]), put(hull([[0.18, 1.2, 0.09], [0.18, 1.2, -0.09], [0.21, 1.42, 0.08], [0.21, 1.42, -0.08]]), '#e8b83a'), ...[-1.5, -0.5, 0.5].map((i) => bone('#e8b83a', [i * 0.1, 1.42, 0], [i * 0.115, 1.68 - Math.abs(i + 0.5) * 0.05, 0.02], 0.05, 0.04)), bone('#e8b83a', [0.16, 1.42, 0.02], [0.13, 1.56, 0.12], 0.05, 0.045), bone('#e8b83a', [0.2, 1.26, 0.05], [0.16, 1.5, 0.17], 0.055, 0.045),
]
const GEMS: [string, V3][] = [['#b060ff', [-0.15, 1.43, 0.09]], ['#4a90ff', [-0.05, 1.45, 0.09]], ['#ff4a3a', [0.05, 1.45, 0.09]], ['#ffa03a', [0.15, 1.43, 0.1]], ['#4adf6a', [0.21, 1.3, 0.1]], ['#ffe04a', [0, 1.3, 0.1]]]

const square = (): G[] => [
  put(block(28.4, 1, 15), '#232842', [0, -0.52, 17]),
  // a low wall between the old streets and the square, with a way through
  ...[-10.3, 10.3].flatMap((x) => [put(block(7, 0.7, 0.4), '#4a5278', [x, 0.35, 9.8]), put(block(7.1, 0.1, 0.5), '#7a84b0', [x, 0.75, 9.8])]), ...[-6.6, 6.6].flatMap((x) => [put(prism(0.3, 0.42, 3.4, 8), '#5f689a', [x, 1.7, 9.8]), put(prism(0.5, 0.34, 0.24, 8), '#8a92b4', [x, 3.5, 9.8]), b('#ffd88a', [x, 3.86, 9.8], 0.24)]),
  // billboard, van
  ...[-1.1, 1.1].map((s) => put(prism(0.06, 0.08, 1.4, 6), '#39406a', [-4.9 + s, 0.7, 21.5])), put(block(2.8, 1.9, 0.14), '#39406a', [-4.9, 2.1, 21.5]),
  put(hull([[0.85, 0.35, 1.3], [0.85, 0.35, -1.3], [0.85, 1.6, -1.3], [0.8, 1.7, 0.4], [0.82, 1.05, 1.25]]), '#2a2c36', [12.6, 0, 21.2]), ...pair((s) => [0.8, -0.8].map((z) => put(prism(0.3, 0.3, 0.2, 10), '#111218', [12.6 + s * 0.8, 0.3, 21.2 + z], 1, [0, 0, PI / 2]))), put(hull([[0.7, 1.55, 0.55], [0.72, 1.1, 1.2], [0.7, 1.12, 1.23], [0.68, 1.6, 0.6]]), '#6a7a9a', [12.6, 0, 21.2]),
  ...[[-13.4, 13], [13.4, 13], [-13.4, 22.6], [0, 22.9]].flatMap(([x, z]) => [put(prism(0.05, 0.09, 3, 6), '#39406a', [x, 1.5, z]), put(block(0.3, 0.26, 0.3), '#39406a', [x, 3.1, z])]),
]
/** their tower, off to the left; a ring on top, no letters */
const tower = (): G[] => [
  put(hull([[2.4, 0, 2], [2.4, 0, -2], [1.7, 15, 1.4], [1.7, 15, -1.4]]), '#2f3866'), put(prism(3, 2.2, 0.7, 12), '#4a5690', [0, 12, 0]), put(prism(3.3, 3.1, 0.22, 12), '#8a92c4', [0, 12.45, 0]), put(prism(0.09, 0.14, 4.4, 6), '#8a92c4', [0, 17, 0]), put(torus(1.5, 0.16), '#e8b83a', [2.35, 8.4, 0], [1, 1, 1], [0, PI / 2, 0]), put(plate(star(1.15, 0.5), 0.14), '#e8edf5', [2.35, 8.4, 0], 1, [0, PI / 2, 0]),
]
/** the rest of the city, all round. From above the near side would be in the way, so it goes. */
const FAR = Array.from({ length: 34 }, (_, i) => { const side = i % 3; const k = Math.floor(i / 3); const h = 4 + rnd(i) * 7; return side === 2 ? { x: -21 + k * 4, z: 28.6 + rnd(i + 3) * 3, w: 2.6 + rnd(i + 5), h, d: 2.4, near: true } : { x: (side ? 1 : -1) * (18.6 + rnd(i + 3) * 4), z: -9 + k * 3.4, w: 2.4, h, d: 2.4 + rnd(i + 5), near: false } })
const far = (near: boolean) => (): G[] => FAR.filter((q) => q.near === near).map((q, i) => put(new THREE.BoxGeometry(q.w, q.h, q.d), ['#252b4c', '#2c3158', '#20264a'][i % 3], [q.x, q.h / 2 - 1, q.z]))
const lights = (near: boolean) => (): G[] => FAR.filter((q) => q.near === near).flatMap((q, i) => Array.from({ length: Math.floor(q.h * 3) }, (_, k): G | null => { if (rnd(i * 17 + k) < 0.45) return null; const [a, y] = [(k % 3 - 1) * 0.7, 0.4 + Math.floor(k / 3) * 0.95]; return near ? put(new THREE.PlaneGeometry(0.34, 0.42), '#fff', [q.x + a, y, q.z - q.d / 2 - 0.02], 1, [0, PI, 0]) : put(new THREE.PlaneGeometry(0.34, 0.42), '#fff', [q.x - Math.sign(q.x) * (q.w / 2 + 0.02), y, q.z + a], 1, [0, -Math.sign(q.x) * PI / 2, 0]) }).filter((g): g is G => !!g))
const plaza = () => painted(1400, 750, (x) => {
  const at = (a: number, c: number): [number, number] => [(a + 14) * 50, (c - 9.5) * 50]
  x.fillStyle = '#39426c'; x.fillRect(0, 0, 1400, 750)
  for (let i = 0; i < 30; i++) for (let j = 0; j < 17; j++) { const r = rnd(i * 31 + j); x.fillStyle = `rgba(${r > 0.5 ? '150,165,230' : '16,20,46'},${0.05 + r * 0.07})`; x.beginPath(); const [a, c] = [i * 48 + (j % 2) * 24, j * 46]; for (let k = 0; k < 6; k++) x.lineTo(a + Math.cos(k * 1.047 + 0.52) * 26, c + Math.sin(k * 1.047 + 0.52) * 26); x.fill() }
  const [cx, cy] = at(SQUARE.x, SQUARE.z)
  for (const [r, c, w] of [[205, '#e8b83a', 9], [185, '#c8d0f0', 4], [96, '#c8d0f0', 4]] as const) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke() }
  x.fillStyle = 'rgba(200,210,245,.85)'; x.beginPath(); star(182, 78).forEach(([a, c]) => x.lineTo(cx + a, cy - c)); x.fill(); x.fillStyle = '#39426c'; x.beginPath(); x.arc(cx, cy, 58, 0, 7); x.fill()
  // where the fast one has been
  x.strokeStyle = 'rgba(240,190,60,.35)'; x.lineWidth = 14; x.beginPath(); x.ellipse(...at(0, 16.4), 560, 262, 0, 0, 7); x.stroke()
})
const poster = (zh: boolean) => painted(512, 348, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 348); g.addColorStop(0, '#ff9a4a'); g.addColorStop(0.55, '#a83a6a'); g.addColorStop(1, '#1c1838'); x.fillStyle = g; x.fillRect(0, 0, 512, 348)
  x.fillStyle = '#141228'; for (let i = 0; i < 7; i++) { const a = 66 + i * 63; const h = [120, 150, 165, 190, 160, 146, 116][i]; x.beginPath(); x.ellipse(a, 290 - h, 17, 21, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(a - 34, 300); x.lineTo(a - 27, 316 - h); x.lineTo(a + 27, 316 - h); x.lineTo(a + 34, 300); x.fill() }
  x.textAlign = 'center'; x.fillStyle = '#ffe6a8'; x.font = `700 ${zh ? 44 : 38}px system-ui, sans-serif`; x.fillText(zh ? '集合：怎么又是你们' : 'ASSEMBLE: YOU AGAIN', 256, 308); x.font = '400 18px system-ui, sans-serif'; x.fillText(zh ? '第 37 部 · 片尾有彩蛋' : 'Part 37 · stay for the credits', 256, 334)
})

const float: Move = (g, t, p) => { g.position.y = 0.35 + Math.sin(t * 1.3) * 0.08 + Math.sin(Math.min(p, 1) * PI) * 0.8; g.rotation.y = Math.sin(t * 0.5) * 0.12 }
const smash: Move = (g, t, p) => { g.position.y = Math.abs(Math.sin(p * 6)) * 0.7 * shake(p, 1.6); g.rotation.z = Math.sin(t * 2.2) * 0.04; g.scale.y = 1 + Math.sin(t * 1.5) * 0.015 }
const bolt: Move = (g, t, p) => { const u = p < 1.6 ? p / 1.6 : 0; const e = u * u * (3 - 2 * u) * PI * 2; g.position.set((Math.cos(e) - 1) * 4.6, Math.abs(Math.sin(t * 16)) * 0.05, Math.sin(e) * 3); g.rotation.set(u ? 0.5 : 0.14, u ? -e : 0, Math.sin(t * 16) * 0.05) }
const proud: Move = (g, t, p) => { g.scale.y = 1 + Math.sin(t * 1.5) * 0.01; g.rotation.y = Math.sin(t * 0.6) * 0.1 + Math.sin(p * 9) * 0.12 * shake(p); g.position.y = Math.abs(Math.sin(p * 7)) * 0.18 * shake(p) }
const grow: Move = (g, t, p) => { const k = p < 3 ? Math.sin((p / 3) * PI) : 0; g.scale.setScalar(1 + k * 1.7); g.position.y = Math.abs(Math.sin(t * 5)) * 0.03 }

/** pigeons: half of them are about to have a bad day */
const BIRDS = Array.from({ length: 14 }, (_, i) => ({ a: rnd(i) * PI * 2, r: 1.7 + rnd(i + 4) * 2.2, turn: rnd(i + 8) * 6 }))
function Pigeons({ game }: { game: Game }) {
  const [birds, dust] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const { g, d } = useMemo(() => ({ d: new THREE.Object3D(), g: mergeGeometries([put(hull([[0.07, 0.12, 0.05], [0.05, 0.16, -0.12], [0, 0.2, 0.06], [0.03, 0.06, 0], [0, 0.14, -0.24]]), '#8a92a8'), b('#6a7490', [0, 0.25, 0.1], 0.05), b('#6ab08a', [0, 0.2, 0.08], [0.045, 0.05, 0.045]), bone('#f0a04a', [0, 0.25, 0.14], [0, 0.24, 0.19], 0.014, 0.003), ...pair((s) => [bone('#f0a04a', [s * 0.025, 0.08, 0], [s * 0.03, 0, 0.01], 0.01, 0.01)])]) }), [])
  useFrame(() => {
    const [m, q] = [birds.current, dust.current]
    if (!m || !q) return
    const p = game.poked.id === 'snap' ? air.t - game.poked.t : 99
    BIRDS.forEach((c, i) => {
      const peck = Math.max(0, Math.sin(air.t * 2.2 + i * 2)) ** 6
      const x = SQUARE.x + Math.cos(c.a) * c.r + Math.sin(air.t * 0.2 + i) * 0.3
      const z = SQUARE.z + Math.sin(c.a) * c.r
      // they give way when you walk through
      const [dx, dz] = [x - game.x, z - game.z]
      const near = Math.max(0, 1 - Math.hypot(dx, dz) / 1.3)
      const lost = i % 2 === 0 && p > 0.4 && p < 5
      d.position.set(x + dx * near, near * 0.9, z + dz * near)
      d.rotation.set(peck * 0.7, c.turn + air.t * 0.1, 0)
      d.scale.setScalar(lost ? 0.0001 : 1.25 * Math.min(1, Math.max(0.05, i % 2 === 0 && p >= 5 ? (p - 5) * 2 : 1)))
      d.updateMatrix(); m.setMatrixAt(i, d.matrix)
    })
    m.instanceMatrix.needsUpdate = true
    q.visible = p > 0.4 && p < 2.6
    if (!q.visible) return
    for (let i = 0; i < 98; i++) { const c = BIRDS[(i % 7) * 2]; const u = (p - 0.4) / 2.2; d.position.set(SQUARE.x + Math.cos(c.a) * c.r + (rnd(i) - 0.5) * 0.3 + u * (0.6 + rnd(i + 2) * 1.6), 0.15 + rnd(i + 5) * 0.2 + u * rnd(i + 7) * 1.4, SQUARE.z + Math.sin(c.a) * c.r + (rnd(i + 9) - 0.5) * 0.4); d.rotation.set(i, p * 3, 0); d.scale.setScalar(0.035 * (1 - u)); d.updateMatrix(); q.setMatrixAt(i, d.matrix) }
    q.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <instancedMesh ref={birds} args={[g, undefined, BIRDS.length]} frustumCulled={false} castShadow><meshStandardMaterial vertexColors roughness={0.8} side={THREE.DoubleSide} /></instancedMesh>
      <instancedMesh ref={dust} args={[undefined, undefined, 98]} visible={false} frustumCulled={false}><boxGeometry /><meshBasicMaterial color="#8a7a90" /></instancedMesh>
    </>
  )
}
const who = (id: string) => LEAGUE.find((f) => f.id === id)!
export default function League({ game }: { game: Game }) {
  const { locale } = useLocale()
  const [floor, film] = useMemo(() => [plaza(), poster(locale === 'zh')], [locale])
  return (
    <>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.005, 17]} receiveShadow><planeGeometry args={[28, 15]} /><meshStandardMaterial map={floor} roughness={0.4} metalness={0.15} /></mesh>
      <Solid rough={0.7} build={square} />
      <group position={[-18.6, -0.5, 15]}><Solid rough={0.5} metal={0.2} build={tower} /><Lit color={[0.7, 1.5, 2.6]} build={() => [put(torus(3.2, 0.05), '#fff', [0, 12.62, 0], 1, [PI / 2, 0, 0]), ...[3, 4.6, 6, 10.6].map((y) => put(block(0.06, 0.4, 2), '#fff', [2.32 - y * 0.047, y, 0]))]} /></group>
      <mesh position={[-4.9, 2.1, 21.42]} rotation={[0, PI, 0]}><planeGeometry args={[2.6, 1.75]} /><meshStandardMaterial map={film} emissive="#ffffff" emissiveMap={film} emissiveIntensity={0.55} roughness={0.7} /></mesh>
      <mesh position={[-4.9, 2.1, 21.58]}><planeGeometry args={[2.6, 1.75]} /><meshStandardMaterial map={film} emissive="#ffffff" emissiveMap={film} emissiveIntensity={0.55} roughness={0.7} /></mesh>
      <Solid rough={0.9} build={far(false)} />
      <Lit color={[1.4, 1.1, 0.6]} build={lights(false)} />
      <Spin f={(g) => { g.visible = game.view !== 'classic' }}><Solid rough={0.9} build={far(true)} /><Lit color={[0.7, 1.1, 1.8]} build={lights(true)} /></Spin>
      <Lit color={[2.6, 2, 1]} build={() => [[-13.4, 13], [13.4, 13], [-13.4, 22.6], [0, 22.9]].map(([x, z]) => put(block(0.2, 0.18, 0.31), '#fff', [x, 3.05, z]))} />
      <pointLight position={[0, 3.4, 14.4]} color="#ffd8a0" intensity={34} distance={11} />
      <pointLight position={[-9.4, 3, 17.4]} color="#7affb0" intensity={22} distance={8} />
      <pointLight position={[9.6, 3, 18]} color="#ff9a6a" intensity={24} distance={8} />

      <One who={who('homeland')} game={game} move={float}>
        <Solid rough={0.5} build={homeland} />
        <Spin f={(g) => { const p = game.poked.id === 'homeland' ? air.t - game.poked.t : 9; g.visible = p > 0.15 && p < 1.3; g.rotation.x = -0.35 + Math.sin(p * 5) * 0.1 }}><Lit color={[3.4, 0.35, 0.2]} build={() => pair((s) => [bone('#fff', [s * 0.085, 1.67, 0.2], [s * 0.085, 1.67, 7], 0.02, 0.035)])} /></Spin>
      </One>
      <One who={who('ironbat')} game={game} move={proud}><Solid rough={0.35} metal={0.35} build={ironbat} /><Lit color={[0.8, 2.2, 3]} build={() => [put(prism(0.065, 0.065, 0.05, 10), '#fff', [0, 1.27, 0.17], 1, [PI / 2, 0, 0]), ...pair((s) => [put(plate([[-0.04, -0.012], [0.04, 0.006], [0.036, 0.022], [-0.04, 0.012]].map(([a, c]): [number, number] => [a * s, c]), 0.02), '#fff', [s * 0.085, 1.685, 0.215], 1, [0, s * 0.35, 0])])]} /></One>
      <One who={who('thunder')} game={game} move={proud}><Solid rough={0.5} metal={0.1} build={thunder} /><Spin f={(g, t) => { const p = game.poked.id === 'thunder' ? air.t - game.poked.t : 9; g.visible = (p < 1 && Math.sin(p * 60) > -0.2) || Math.sin(t * 1.3) > 0.985 }}><Lit color={[1.6, 2.2, 3.4]} build={() => [0, 1, 2, 3, 4].map((i) => bone('#fff', [-0.42 + (i % 2 ? 0.3 : -0.1) * (i ? 1 : 0), 2.3 + i * 1.2, 0.08], [-0.42 + (i % 2 ? -0.1 : 0.3), 2.3 + (i + 1) * 1.2, 0.08], 0.03, 0.04))} /></Spin></One>
      <One who={who('greenbig')} game={game} move={smash}><Solid rough={0.7} build={greenbig} /><Lit color={[0.4, 3, 0.7]} build={() => [put(torus(0.075, 0.03), '#fff', [-0.98, 2.2, 0.56], 1, [0.4, 0, 0])]} /></One>
      <One who={who('runner')} game={game} move={bolt}><Solid rough={0.4} build={runner} /></One>
      <One who={who('deep')} game={game} move={proud}><Solid rough={0.45} metal={0.1} build={deep} /></One>
      <One who={who('tiny')} game={game} move={grow}><Solid rough={0.5} build={tiny} /></One>
      <One who={who('coat')} game={game} move={proud}><Solid rough={0.8} build={coat} /></One>
      <One who={who('snap')} game={game} move={(g) => { g.position.y = 0 }}><Solid rough={0.3} metal={0.45} build={gauntlet} /></One>
      <Spin f={(g, t) => { const p = game.poked.id === 'snap' ? air.t - game.poked.t : 9; g.position.set(SQUARE.x, 0, SQUARE.z); g.children.forEach((c, i) => c.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.15 + shake(p, 1) * 1.5)) }}>
        {GEMS.map(([c, at]) => { const q = new THREE.Color(c); return <mesh key={c} position={at}><octahedronGeometry args={[0.035]} /><meshBasicMaterial color={[q.r * 3, q.g * 3, q.b * 3]} toneMapped={false} /></mesh> })}
      </Spin>
      <Spin f={(g) => { const p = game.poked.id === 'snap' ? air.t - game.poked.t : 9; g.visible = p < 0.9; g.position.set(SQUARE.x, 1.4, SQUARE.z); g.scale.setScalar(0.1 + p * 9) }}><mesh rotation={[PI / 2, 0, 0]}><torusGeometry args={[1, 0.03, 6, 40]} /><meshBasicMaterial color={[2.6, 2, 1]} toneMapped={false} transparent opacity={0.6} /></mesh></Spin>
      <Pigeons game={game} />
      <Chatter game={game} cast={LEAGUE} />
    </>
  )
}
