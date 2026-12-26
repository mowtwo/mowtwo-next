// oxlint-disable react/only-export-components
import { useMemo } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import type { Game } from '../game'
import { type RoomId, SIZE, TENANTS } from '../rooms'
import { ball, block, bone, hull, pair, plate, prism, rock, star } from '../shape'
import { Chatter, hop, laugh, type Move, One, shake, wobble } from './cast'
import { b, INK, mop, person, spikes } from './person'
import { sofa } from './seats'
import { box, flat, type G, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

const PI = Math.PI
type Pen = CanvasRenderingContext2D
export const tex = (w: number, h: number, f: (x: Pen) => void, rx = 1, ry = 1) => { const t = painted(w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t }
export const boards = (a: string[], rx: number, ry: number) => tex(512, 512, (x) => { x.fillStyle = '#4a2f1e'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = -1; j < 3; j++) { x.fillStyle = a[(i * 3 + j * 2 + 5) % a.length]; x.fillRect(i * 64 + 1, j * 171 + ((i * 77) % 171) + 1, 62, 169); } for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(40,20,8,.09)'; x.fillRect((i * 67) % 512, (i * 131) % 512, 2, 60) } }, rx, ry)
const stones = (a: string[], rx: number, ry: number) => tex(512, 512, (x) => { x.fillStyle = '#4a4640'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { x.fillStyle = a[(i * 5 + j * 3 + 9) % a.length]; x.fillRect(i * 128 + (j % 2) * 64 + 3, j * 64 + 3, 122, 58) } }, rx, ry)

/** four walls, each seen only from inside */
export function Shell({ id, floor, wall, ceil, north = true }: { id: RoomId; floor: THREE.Texture; wall: THREE.Texture; ceil: string; north?: boolean }) {
  const { x, z, h } = SIZE[id]
  return (
    <>
      <mesh rotation={flat} receiveShadow><planeGeometry args={[x * 2, z * 2]} /><meshStandardMaterial map={floor} roughness={0.75} /></mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, h, 0]}><planeGeometry args={[x * 2, z * 2]} /><meshStandardMaterial color={ceil} roughness={0.95} /></mesh>
      {([[-x, 0, PI / 2, z * 2], [x, 0, -PI / 2, z * 2], [0, z, PI, x * 2], ...(north ? [[0, -z, 0, x * 2]] : [])] as [number, number, number, number][]).map(([a, c, r, w], i) => <mesh key={i} position={[a, h / 2, c]} rotation={[0, r, 0]} receiveShadow><planeGeometry args={[w, h]} /><meshStandardMaterial map={wall} roughness={0.9} /></mesh>)}
    </>
  )
}
/** the way out, from inside; one-sided, so the view from above looks past it */
export function Exit({ id, color, wood, light }: { id: RoomId; color: string; wood: string; light: string }) {
  const { z } = SIZE[id]
  const m = useMemo(() => painted(256, 384, (x) => { x.fillStyle = wood; x.fillRect(0, 0, 256, 384); x.fillStyle = color; x.beginPath(); x.moveTo(22, 384); x.lineTo(22, 120); x.quadraticCurveTo(128, -30, 234, 120); x.lineTo(234, 384); x.fill(); x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 5; for (const a of [75, 128, 181]) { x.beginPath(); x.moveTo(a, 50); x.lineTo(a, 384); x.stroke() } x.fillStyle = light; x.beginPath(); x.arc(200, 236, 11, 0, 7); x.fill() }), [color, wood, light])
  return <mesh position={[0, 1.35, z - 0.03]} rotation={[0, PI, 0]}><planeGeometry args={[1.8, 2.7]} /><meshStandardMaterial map={m} roughness={0.7} /></mesh>
}
/** a long coat to the floor instead of legs */
const gown = (c: string, w = 1): G => put(new THREE.CylinderGeometry(0.19 * w, 0.4 * w, 1.0, 9, 2), c, [0, 0.52, 0], [1, 1, 0.82])
const flame = (p: V3, s = 1) => put(hull([[0.03, 0, 0.03], [0.03, 0, -0.03], [0, 0.13, 0]]), '#fff', p, s)
const nod: Move = (g, t, p) => { g.rotation.x = Math.sin(t * 0.9) * 0.02 + Math.abs(Math.sin(p * 6)) * 0.12 * shake(p); g.position.y = Math.abs(Math.sin(p * 8)) * 0.1 * shake(p) }
const roar: Move = (g, t, p) => { const k = shake(p, 1.6); g.scale.setScalar(1 + k * 0.14 + Math.sin(t * 2) * 0.006); g.rotation.z = Math.sin(p * 34) * 0.04 * k }
const cry: Move = (g, t, p) => { g.position.y = -Math.abs(Math.sin(t * 5)) * 0.015; g.rotation.x = 0.06 + Math.abs(Math.sin(p * 5)) * 0.16 * shake(p, 2.4) }
const drift: Move = (g, t, p) => { g.position.y = Math.sin(t * 1.2) * 0.04; g.rotation.z = Math.sin(t * 0.8) * 0.04; g.position.z = Math.sin(Math.min(1, p) * PI) * 0.35 }

/* ================= the great hall ================= */
const headmaster = (): G[] => [gown('#5a4a9a', 1.1), ...person({ skin: '#ecc8a8', top: '#5a4a9a', legs: '#5a4a9a', feet: false, arms: ['down', [[0.42, 1.22, 0.1], [0.46, 1.32, 0.34]]], mouth: 'smile', brow: '#e8e8ee', cape: '#473a80', extra: [
  put(hull([[0.17, 1.58, 0.17], [0.16, 1.5, 0.05], [0.11, 1.1, 0.24], [0, 0.72, 0.24], [0.1, 1.2, 0.12]]), '#eceef4'), ...mop('#e0e2ea', 1.66, [0.2, 0.25, 0.21], 1.14), ...pair((s) => [bone('#e0e2ea', [s * 0.2, 1.62, -0.04], [s * 0.23, 1.05, -0.06], 0.08, 0.04), put(torus(0.055, 0.009, PI), '#e8b83a', [s * 0.08, 1.67, 0.215], 1, [0, 0, PI])]), put(prism(0.03, 0.26, 0.46, 8), '#5a4a9a', [0, 2.06, -0.05], 1, [-0.12, 0, 0]), put(prism(0.33, 0.34, 0.03, 10), '#473a80', [0, 1.85, 0]),
  ...[[0.1, 0.5], [-0.14, 0.7], [0.05, 0.85], [0.18, 0.3]].map(([x, y]) => put(plate(star(0.05, 0.022), 0.012), '#ffd75a', [x, y, 0.34 - y * 0.13])), bone('#8a6a48', [-0.46, 1.3, 0.34], [-0.52, 1.72, 0.52], 0.016, 0.01),
] })]
const potions = (): G[] => [gown('#1c1b22'), ...person({ skin: '#dcd0c0', top: '#1c1b22', legs: '#1c1b22', feet: false, arms: ['cross', 'cross'], mouth: 'grim', cape: '#121118', extra: [...mop('#101014', 1.68, [0.2, 0.25, 0.21], 1.1), ...pair((s) => [put(hull([[0.02, 1.82, 0.16], [0.02, 1.44, 0.12], [0.02, 1.4, -0.06], [0.02, 1.85, -0.06]]), '#101014', [s * 0.19, 0, 0]), put(box, '#1c1b22', [s * 0.09, 1.42, 0.1], [0.05, 0.12, 0.05])]), bone('#dcd0c0', [0, 1.66, 0.2], [0, 1.58, 0.27], 0.03, 0.035), ...[0, 1, 2, 3, 4].map((i) => b('#4a4a56', [0, 1.28 - i * 0.1, 0.165 + i * 0.004], 0.014))] })]
/** it has a face where the folds are */
const oldHat = (): G[] => [
  ...pair((s) => pair((q) => [bone('#7a5030', [s * 0.26, 0.6, q * 0.26], [s * 0.32, 0, q * 0.32], 0.035, 0.03)])), put(prism(0.42, 0.42, 0.07, 10), '#8f6038', [0, 0.63, 0]),
  put(prism(0.58, 0.62, 0.05, 12), '#7a5a3a', [0, 0.7, 0], [1, 1, 0.92], [0.05, 0, 0.04]), put(prism(0.24, 0.36, 0.42, 10), '#86643f', [0, 0.92, 0]), put(prism(0.12, 0.25, 0.32, 9), '#7a5a3a', [0.05, 1.26, -0.03], 1, [-0.1, 0, -0.25]), put(prism(0.02, 0.13, 0.32, 8), '#86643f', [0.2, 1.48, -0.06], 1, [0, 0, -0.9]),
  ...pair((s) => [bone('#5a4026', [s * 0.05, 1.08, 0.29], [s * 0.2, 1.14, 0.22], 0.035, 0.025), b(INK, [s * 0.11, 1.03, 0.29], [0.045, 0.022, 0.02])]), ...laugh([0, 0.86, 0.33], 0.17, 0.06, 0.05), bone('#5a4026', [-0.2, 0.96, 0.27], [0.2, 0.97, 0.27], 0.018, 0.018),
]
const scarBoy = (): G[] => person({ top: '#22222c', legs: '#4a4c58', boots: '#1c1c22', arms: ['down', 'hold'], mouth: 'smile', brow: '#1c1714', cape: '#17171f', extra: [
  ...mop('#1c1714', 1.66, [0.2, 0.25, 0.21], 1.1), ...spikes('#1c1714', 1.72, 0.2, [[0.5, 0.7, 0.08], [-0.4, 0.8, 0.09], [0, 0.6, 0.06], [2.2, 0.4, 0.09], [-2.4, 0.5, 0.1], [3.1, 0.5, 0.09]], 0.07), ...pair((s) => [put(torus(0.062, 0.011), '#22242a', [s * 0.085, 1.67, 0.21])]), put(box, '#22242a', [0, 1.675, 0.225], [0.05, 0.012, 0.012]),
  bone('#c8483a', [0.035, 1.82, 0.19], [0.06, 1.785, 0.2], 0.008, 0.008), bone('#c8483a', [0.06, 1.785, 0.2], [0.035, 1.775, 0.202], 0.008, 0.008), bone('#c8483a', [0.035, 1.775, 0.202], [0.055, 1.735, 0.21], 0.008, 0.005),
  put(torus(0.12, 0.05), '#b8322c', [0, 1.42, 0.01], 1, [PI / 2, 0, 0]), ...[0, 1, 2, 3, 4].map((i) => put(box, i % 2 ? '#e8b83a' : '#b8322c', [0.11, 1.33 - i * 0.09, 0.17], [0.09, 0.09, 0.025])), bone('#9a6a3c', [-0.3, 0.2, 0.36], [-0.3, 1.7, 0.36], 0.022, 0.018), ...[-0.06, 0, 0.06].map((x) => bone('#d8a85a', [-0.3, 0.32, 0.36], [-0.3 + x, 0, 0.36 + x * 0.5], 0.035, 0.05)),
] })
const hallThings = (): G[] => [
  put(box, '#7d7466', [0, 0.02, -5.9], [13.8, 0.04, 3]),
  ...pair((s) => [
    put(block(0.95, 0.09, 6, 0.03), '#8a5a34', [s * 3, 0.82, 0.4]), ...[-2.4, 0, 2.4].map((z) => put(box, '#6a4226', [s * 3, 0.4, 0.4 + z], [0.7, 0.78, 0.12])), ...pair((q) => [put(box, '#7a4e2c', [s * 3 + q * 0.85, 0.45, 0.4], [0.32, 0.07, 5.8]), ...[-2.5, 2.5].map((z) => put(box, '#6a4226', [s * 3 + q * 0.85, 0.22, 0.4 + z], [0.28, 0.44, 0.1]))]),
    // supper: plates, a pie, a pumpkin, goblets
    ...[-2.4, -1.4, -0.4, 0.6, 1.6, 2.6].flatMap((z, i) => [put(prism(0.16, 0.12, 0.03, 12), '#e8c25a', [s * 3 + 0.26, 0.88, 0.4 + z - 0.1]), put(prism(0.05, 0.035, 0.12, 8), '#e8c25a', [s * 3 - 0.28, 0.93, 0.4 + z + 0.2]), i % 3 === 0 ? put(prism(0.2, 0.17, 0.1, 12), '#d89a4a', [s * 3 - 0.08, 0.92, 0.4 + z + 0.05]) : i % 3 === 1 ? put(ball, '#e8782a', [s * 3, 0.98, 0.4 + z], [0.18, 0.14, 0.18]) : put(rock, '#a8582e', [s * 3, 0.95, 0.4 + z], [0.2, 0.12, 0.14])]),
    // pillars, banners in four colours
    ...[-6.4, -2.6, 1.2, 5].map((z) => put(prism(0.24, 0.3, 5.9, 8), '#8d8474', [s * 6.75, 2.95, z])), ...[-4.5, 3.1].map((z, i) => put(hull([[0.02, 1.3, 0.55], [0.02, 1.3, -0.55], [0.02, -0.8, 0.55], [0.02, -0.8, -0.55], [0.02, -1.25, 0]]), s > 0 ? ['#b8322c', '#2f6a4a'][i] : ['#2a4a8a', '#d8a82e'][i], [s * 6.84, 3.4, z])),
  ]),
  // high table, the owl's perch
  put(box, '#b8322c', [0, 0.03, 0.2], [1.5, 0.02, 9.2]), put(box, '#e8b83a', [0.72, 0.035, 0.2], [0.05, 0.02, 9.2]), put(box, '#e8b83a', [-0.72, 0.035, 0.2], [0.05, 0.02, 9.2]),
  put(block(1.1, 2.4, 0.2, 0.06), '#c89a3a', [0, 1.3, -6.9]), put(block(0.9, 1.3, 0.24, 0.06), '#7a2a4a', [0, 1.5, -6.88]), put(plate(star(0.2, 0.09), 0.05), '#e8b83a', [0, 2.62, -6.85]),
]
/* ================= the hat shop ================= */
const witch = (): G[] => [put(new THREE.CylinderGeometry(0.17, 0.36, 0.62, 9), '#2a2440', [0, 0.72, 0]), ...person({ top: '#2a2440', legs: '#ecc09a', boots: '#b8483a', arms: ['hips', 'hold'], mouth: 'smile', brow: '#2a1a14', extra: [
  ...mop('#2a1a14', 1.68, [0.2, 0.25, 0.21], 1.14), ...pair((s) => [put(hull([[0, 0, 0.05], [0, 0, -0.04], [0.2, 0.18, 0.03], [0.2, 0.02, 0.02], [0.18, 0.16, -0.03]].map(([x, y, z]): V3 => [x, y, z])), '#d8302a', [s * 0.02, 1.88, 0.02], [s, 1, 1]), b('#2a1a14', [s * 0.19, 1.56, 0], [0.05, 0.12, 0.12])]), b('#d8302a', [0, 1.92, 0.03], 0.05),
  bone('#9a6a3c', [-0.32, 0.05, 0.37], [-0.32, 1.75, 0.37], 0.022, 0.018), ...[-0.07, 0, 0.07].map((x) => bone('#d8a85a', [-0.32, 0.36, 0.37], [-0.32 + x, 0, 0.37], 0.03, 0.05)), put(block(0.3, 0.24, 0.2, 0.03), '#c8925a', [0.36, 0.82, 0.16]),
  // the cat, on her shoulder, unimpressed
  b('#16161c', [0.33, 1.5, 0], [0.08, 0.13, 0.08]), b('#16161c', [0.34, 1.67, 0.03], [0.085, 0.075, 0.075]), ...pair((s) => [put(hull([[0, 0.08, 0], [0.03, 0, 0.015], [0.03, 0, -0.015]]), '#16161c', [0.34 + s * 0.05, 1.71, 0.03]), b('#ffffff', [0.34 + s * 0.035, 1.68, 0.09], [0.028, 0.03, 0.02]), b(INK, [0.34 + s * 0.03, 1.68, 0.108], 0.011)]), bone('#16161c', [0.38, 1.42, -0.04], [0.52, 1.2, -0.1], 0.025, 0.018),
] })]
const quiet = (): G[] => [
  put(new THREE.CylinderGeometry(0.26, 0.4, 1.7, 11, 3), '#17161f', [0, 0.88, 0], [1, 1, 0.85]), b('#17161f', [0, 1.78, 0], [0.29, 0.36, 0.26]), put(hull([[0.15, 0.17, 0], [0.16, 0, 0.03], [0.1, -0.21, 0], [0.09, 0.22, 0], [0.12, 0, 0.06]]), '#f6f2ea', [0, 1.8, 0.22]),
  ...pair((s) => [b(INK, [s * 0.065, 1.85, 0.285], [0.04, 0.022, 0.012]), put(hull([[0.018, 0.07, 0], [0.02, 0, 0], [0, 0.1, 0]]), '#9a6ab0', [s * 0.065, 1.89, 0.28]), put(hull([[0.018, 0, 0], [0, -0.09, 0]].concat([[0.01, 0, 0.004]]) as V3[]), '#9a6ab0', [s * 0.065, 1.81, 0.285]), bone('#17161f', [s * 0.24, 1.2, 0.05], [s * 0.12, 1.12, 0.42], 0.06, 0.045)]), b(INK, [0, 1.68, 0.28], [0.045, 0.014, 0.012]), ...Array.from({ length: 9 }, (_, i) => put(rock, i % 2 ? '#ffd24a' : '#e8a82a', [Math.sin(i * 2.4) * 0.1, 1.17 + (i % 3) * 0.035, 0.45 + Math.cos(i * 2.4) * 0.07], 0.05)),
]
const scarecrow = (): G[] => [
  bone('#8a6038', [0, 0, 0], [0, 2.1, 0], 0.04, 0.035), bone('#8a6038', [-0.7, 1.45, 0], [0.7, 1.45, 0], 0.032, 0.032), put(hull([[0.42, 1.5, 0.06], [0.42, 1.36, 0.06], [0.2, 0.82, 0.12], [0.42, 1.5, -0.06], [0.2, 0.82, -0.12], [0.1, 1.56, 0]]), '#2c2c36'), put(box, '#f4f0e6', [0, 1.36, 0.1], [0.16, 0.24, 0.02]), put(hull([[0.09, 0.04, 0], [0.09, -0.04, 0], [0.01, 0.01, 0.02]]), '#c8322c', [0, 1.46, 0.13]),
  b('#f2ead8', [0, 1.88, 0], [0.2, 0.2, 0.19]), bone('#e0d2b0', [0, 1.72, 0], [0, 1.6, 0], 0.08, 0.02), ...pair((s) => [b(INK, [s * 0.075, 1.91, 0.17], [0.028, 0.034, 0.015]), put(box, '#f4f0e6', [s * 0.66, 1.45, 0], [0.12, 0.12, 0.1])]), bone('#7a5a4a', [-0.06, 1.8, 0.175], [0.06, 1.8, 0.175], 0.008, 0.008), bone('#b8803a', [0, 1.87, 0.18], [0.1, 1.87, 0.34], 0.016, 0.01), put(prism(0.3, 0.3, 0.03, 12), '#22222a', [0, 2.05, 0]), put(prism(0.19, 0.19, 0.24, 12), '#22222a', [0, 2.17, 0]),
]
const HATS = ['#c8483a', '#3a7ac0', '#e8b83a', '#5a9a5a', '#8a5ab0', '#e88aa8', '#2a2d38', '#e8e0cc']
const cap = (i: number, p: V3): G[] => {
  const c = HATS[i % 8]
  return (i % 3 === 0 ? [put(prism(0.27, 0.28, 0.025, 12), c), put(prism(0.12, 0.15, 0.15, 10), c, [0, 0.08, 0]), put(prism(0.156, 0.156, 0.04, 10), HATS[(i + 3) % 8], [0, 0.04, 0])] : i % 3 === 1 ? [put(prism(0.24, 0.25, 0.025, 12), c), put(prism(0.015, 0.15, 0.36, 8), c, [0, 0.18, 0]), put(plate(star(0.05, 0.022), 0.012), '#ffd75a', [0, 0.14, 0.12])] : [put(prism(0.2, 0.2, 0.025, 12), c), put(prism(0.16, 0.15, 0.24, 12), c, [0, 0.13, 0]), bone('#f4f0e6', [0.12, 0.05, 0.08], [0.17, 0.36, 0.02], 0.03, 0.01)]).map((g) => g.translate(...p))
}
const shopThings = (): G[] => [
  put(block(3.2, 0.95, 0.8, 0.04), '#8a5a38', [0.7, 0.48, -3.9]), put(box, '#b8854e', [0.7, 0.98, -3.9], [3.4, 0.07, 0.95]), ...[0, 1, 2, 3].flatMap((i) => cap(i, [-0.5 + i * 0.75, 1.03, -3.9])),
  ...[1.6, 2.3, 3].flatMap((y, j) => [put(box, '#7a4e2e', [1.1, y, -5.35], [6.4, 0.06, 0.45]), ...Array.from({ length: 8 }, (_, i) => cap(i + j * 3, [-1.75 + i * 0.8, y + 0.045, -5.33])).flat()]), ...[-2.05, 4.25].map((x) => put(box, '#7a4e2e', [x, 1.9, -5.35], [0.08, 2.5, 0.45])),
  // the grate, the chimney, a pan with bacon
  put(block(1.1, 0.55, 2.4, 0.06), '#8a8276', [-5.2, 0.28, -1.2]), ...[-2.25, -0.15].map((z) => put(block(1, 1.3, 0.34, 0.05), '#9a9184', [-5.25, 1.15, z])), put(block(1.15, 0.36, 2.6, 0.06), '#a89e8e', [-5.2, 1.95, -1.2]), put(prism(0.42, 0.75, 2.2, 6), '#8a8276', [-5.4, 3.1, -1.2]), ...[-0.2, 0.05, 0.25].map((z, i) => bone('#6a4a30', [-4.95, 0.62, -1.2 + z - 0.2], [-4.6, 0.64, -1.2 + z + 0.15], 0.07, 0.06 + i * 0.005)),
  put(prism(0.24, 0.2, 0.06, 12), '#2a2a30', [-4.75, 0.6, -2.02]), bone('#2a2a30', [-4.5, 0.62, -2.02], [-4.1, 0.68, -2.1], 0.02, 0.02), ...[-0.07, 0.05].map((z) => put(box, '#d8685a', [-4.75, 0.64, -2.02 + z], [0.3, 0.015, 0.06])), put(prism(0.05, 0.05, 0.02, 10), '#ffd23d', [-4.86, 0.65, -2.0]),
  // a hat stand, a rug, a table with a mess on it
  bone('#7a4e2e', [-4.6, 0, 2.6], [-4.6, 1.9, 2.6], 0.05, 0.035), put(prism(0.32, 0.4, 0.06, 8), '#7a4e2e', [-4.6, 0.03, 2.6]), ...[0, 1, 2, 3].flatMap((i) => { const a = i * 1.57 + 0.4; return [bone('#7a4e2e', [-4.6, 1.5 + (i % 2) * 0.25, 2.6], [-4.6 + Math.sin(a) * 0.36, 1.66 + (i % 2) * 0.25, 2.6 + Math.cos(a) * 0.36], 0.02, 0.02), ...cap(i + 4, [-4.6 + Math.sin(a) * 0.36, 1.66 + (i % 2) * 0.25, 2.6 + Math.cos(a) * 0.36])] }),
  put(prism(1.9, 1.9, 0.02, 16), '#7a3a4a', [0.4, 0.012, 0.8]), put(prism(1.5, 1.5, 0.022, 16), '#c89a5a', [0.4, 0.014, 0.8]), put(prism(1.38, 1.38, 0.024, 16), '#8a4a5a', [0.4, 0.016, 0.8]),
]
/* ================= the tent ================= */
const liubei = (): G[] => [gown('#3f7a4a', 1.05), ...person({ top: '#3f7a4a', legs: '#3f7a4a', feet: false, belt: '#c89a3a', arms: ['hold', [[0.36, 1.18, 0.16], [0.14, 1.62, 0.3]]], mouth: 'grim', brow: '#1c1714', extra: [...mop('#1c1714', 1.68), put(prism(0.09, 0.12, 0.16, 6), '#c89a3a', [0, 1.97, -0.02]), bone('#1c1714', [0, 1.5, 0.2], [0, 1.26, 0.22], 0.05, 0.01), ...pair((s) => [bone('#1c1714', [s * 0.03, 1.575, 0.22], [s * 0.1, 1.5, 0.2], 0.012, 0.005), b('#ecc09a', [s * 0.21, 1.6, 0], [0.035, 0.11, 0.05]), put(hull([[0, 0.05, 0], [0.02, 0, 0.01], [0.012, -0.02, 0]]), '#8fd8ff', [s * 0.09, 1.58, 0.21]), put(box, '#e8d8a8', [s * 0.07, 1.3, 0.155], [0.05, 0.3, 0.02], [0, 0, s * 0.35])]), put(hull([[0.08, 0.05, 0.14], [0.08, 0, 0.16], [0.07, 0, -0.14], [0.07, 0.03, -0.12]]), '#d8b87a', [0.3, 1.1, 0.42])] })]
const zhangfei = (): G[] => person({ skin: '#a8694a', top: '#2f3440', legs: '#5a2f2a', boots: '#22222a', belt: '#c89a3a', wide: 1.4, belly: 0.5, arms: ['up', 'hips'], mouth: 'open', eyes: 'dots', brow: '#120e0e', extra: [
  put(hull([[0.21, 1.66, 0.05], [0.19, 1.52, 0.16], [0.24, 1.42, 0.08], [0.12, 1.3, 0.22], [0.22, 1.5, -0.04]]), '#120e0e'), ...[-0.2, -0.1, 0, 0.1, 0.2].map((x) => bone('#120e0e', [x * 0.8, 1.42, 0.16], [x * 1.5, 1.24, 0.24], 0.045, 0.006)), put(prism(0.12, 0.21, 0.2, 8), '#2f3440', [0, 1.92, -0.01]), put(prism(0.215, 0.215, 0.05, 10), '#c89a3a', [0, 1.84, 0]), ...pair((s) => [bone('#120e0e', [s * 0.04, 1.73, 0.2], [s * 0.17, 1.8, 0.16], 0.026, 0.012), put(hull([[0.13, 0.1, 0.1], [0.15, -0.05, 0.12], [0.13, 0.1, -0.1], [0.15, -0.05, -0.12]]), '#6a707c', [s * 0.42, 1.36, 0])]),
  // the serpent spear
  bone('#5a3a28', [0.58, 0.1, 0.1], [0.58, 2.5, 0.1], 0.03, 0.03), ...[0, 1, 2, 3].map((i) => bone('#d8dee6', [0.58 + (i % 2 ? 0.06 : -0.06), 2.5 + i * 0.13, 0.1], [0.58 + (i % 2 ? -0.06 : 0.06), 2.63 + i * 0.13, 0.1], 0.035, 0.03)), ...pair((s) => [bone('#d8dee6', [0.58, 3, 0.1], [0.58 + s * 0.08, 3.16, 0.1], 0.025, 0.005)]),
] })
const caocao = (): G[] => [gown('#2f3f7a', 1.1), ...person({ skin: '#f0e4d8', top: '#2f3f7a', legs: '#2f3f7a', feet: false, belt: '#c89a3a', cape: '#7a2a2a', wide: 1.1, arms: [[[0.4, 1.2, 0.08], [0.2, 1.72, 0.14]], 'point'], mouth: 'smile', brow: '#1c1714', extra: [...mop('#1c1714', 1.67), put(prism(0.17, 0.2, 0.16, 8), '#22222c', [0, 1.92, 0]), put(box, '#22222c', [0, 2.02, 0.02], [0.3, 0.025, 0.46]), ...[-0.1, -0.05, 0, 0.05, 0.1].map((x) => bone('#e8b83a', [x, 2.0, 0.25], [x, 1.86, 0.25], 0.008, 0.008)), ...pair((s) => [bone('#1c1714', [s * 0.03, 1.57, 0.22], [s * 0.15, 1.46, 0.19], 0.014, 0.004)]), bone('#1c1714', [0, 1.5, 0.2], [0, 1.16, 0.24], 0.06, 0.008), ...[0.45, 0.62].map((y) => put(torus(0.05, 0.012), '#e8b83a', [0, y, 0.37]))] })]
const zhouyu = (): G[] => person({ top: '#d8dce6', legs: '#b8322c', boots: '#2a2a34', belt: '#c89a3a', cape: '#c8322c', arms: ['hold', 'hold'], mouth: 'smile', brow: '#1c1714', extra: [...mop('#1c1714', 1.67), ...pair((s) => [bone('#1c1714', [s * 0.19, 1.62, -0.06], [s * 0.22, 1.2, -0.08], 0.05, 0.02), put(hull([[0.11, 0.08, 0.1], [0.13, -0.06, 0.11], [0.11, 0.08, -0.1], [0.13, -0.06, -0.11]]), '#e8b83a', [s * 0.34, 1.36, 0]), bone('#e85a4a', [s * 0.03, 1.98, -0.02], [s * 0.42, 2.45, -0.3], 0.022, 0.006)]), put(prism(0.07, 0.17, 0.16, 6), '#e8b83a', [0, 1.92, 0]),
  // the zither, with one string he does not trust
  put(block(1.05, 0.07, 0.26, 0.03), '#6a3a24', [0, 1.02, 0.44]), ...[0, 1, 2, 3, 4].map((i) => put(box, '#f4ecd2', [0, 1.06, 0.36 + i * 0.04], [0.96, 0.006, 0.006])),
] })
const tentThings = (): G[] => [
  // sand table: river, chained ships, flags
  put(block(3, 0.12, 2, 0.04), '#7a4e2e', [0, 0.82, -0.7]), ...pair((s) => pair((q) => [put(box, '#6a4226', [s * 1.35, 0.4, -0.7 + q * 0.85], [0.14, 0.8, 0.14])])), put(box, '#d8b87a', [0, 0.89, -0.7], [2.8, 0.03, 1.8]), put(hull([[1.4, 0, 0.18], [1.4, 0, -0.3], [0.2, 0, 0.35], [0.2, 0, -0.16]]), '#4a8ab8', [0, 0.912, -0.65], [1, 1, 1.1]), put(box, '#4a8ab8', [0, 0.912, -0.65], [2.8, 0.012, 0.44]),
  ...[[-1, -1.3, 0.2], [-0.4, -1.42, 0.16], [0.9, -1.35, 0.22], [0.5, 0, 0.17], [-0.9, -0.05, 0.2]].map(([x, z, r]) => put(rock, '#b8925a', [x, 0.92, z], [r * 1.3, r, r])), ...[0, 1, 2, 3, 4].flatMap((i) => [put(hull([[0.05, 0.05, 0.12], [0.05, 0.05, -0.1], [0.03, 0, 0.08], [0.03, 0, -0.08]]), '#6a3a24', [-0.75 + i * 0.36, 0.925, -0.66]), put(box, '#3a6ac0', [-0.75 + i * 0.36, 1.03, -0.66], [0.1, 0.13, 0.01]), ...(i < 4 ? [bone('#8a8f98', [-0.7 + i * 0.36, 0.96, -0.66], [-0.44 + i * 0.36, 0.96, -0.66], 0.008, 0.008)] : [])]),
  ...[-0.8, 0.1, 0.7].flatMap((x) => [bone('#e8dcc0', [x, 0.9, -0.08], [x, 1.22, -0.08], 0.008, 0.008), put(box, '#d8322a', [x + 0.07, 1.17, -0.08], [0.13, 0.09, 0.01])]), bone('#f0dcae', [1.15, 0.9, 0.02], [1.2, 1.2, 0], 0.01, 0.004),
  // the seat, the screen behind it, drum, racks, poles
  put(block(2.4, 0.5, 0.95, 0.05), '#6a3a24', [0, 0.25, -4.6]), put(block(2.1, 0.12, 0.8, 0.05), '#b8322c', [0, 0.55, -4.6]), put(block(2.3, 0.9, 0.12, 0.04), '#6a3a24', [0, 0.95, -5.05]), put(hull([[0.7, 0.03, 0.4], [0.75, 0.03, -0.4], [0.5, 0.06, 0.3]]), '#e8983a', [0, 0.6, -4.5]), ...[-0.4, -0.1, 0.2].flatMap((x) => [put(box, '#2a1c14', [x, 0.66, -4.5], [0.05, 0.02, 0.6], [0, 0.2, 0])]),
  put(prism(0.62, 0.62, 0.8, 14), '#b8322c', [-4.9, 1.05, 3.4], 1, [1.2, 0.8, 0]), put(prism(0.56, 0.56, 0.84, 14), '#f0e2c4', [-4.9, 1.05, 3.4], 1, [1.2, 0.8, 0]), ...pair((s) => [bone('#5a3424', [-4.9 + s * 0.55, 0, 3.4 - s * 0.5], [-4.9 - s * 0.35, 1.15, 3.4 + s * 0.32], 0.05, 0.05)]),
  ...[4.6, 5, 5.4].flatMap((x, i) => [bone('#5a3a28', [x, 0, 3.2], [x + 0.05, 2.4, 3.5], 0.025, 0.025), i === 1 ? put(hull([[0.03, 0, 0], [0.16, 0.12, 0], [0.03, 0.55, 0], [0.1, 0.3, 0.015]]), '#d0d6de', [x + 0.05, 2.38, 3.5]) : put(hull([[0.05, 0, 0.012], [0.05, 0, -0.012], [0, 0.36, 0]]), '#d0d6de', [x + 0.05, 2.38, 3.5])]), put(box, '#5a3424', [5, 0.9, 3.25], [1.3, 0.08, 0.12]),
  ...pair((s) => [put(prism(0.09, 0.11, 4.6, 8), '#7a4a2c', [s * 3.2, 2.3, -4.9]), put(prism(0.09, 0.11, 4.6, 8), '#7a4a2c', [s * 6, 2.3, 5.3]), bone('#5a3a28', [s * 1.9, 0, -5.1], [s * 1.9, 3.6, -5.1], 0.035, 0.03), put(hull([[0.02, 0.6, 0.02], [0.62, 0.55, 0], [0.55, 0.1, 0], [0.66, -0.55, 0], [0.02, -0.6, 0.02]].map(([x, y, z]): V3 => [x * s, y, z])), s < 0 ? '#3f7a4a' : '#2f4f9a', [s * 1.9, 2.9, -5.1])]),
  put(prism(1.7, 1.7, 0.02, 4), '#8a3a2a', [0, 0.012, 2.6], [1.3, 1, 0.8], [0, PI / 4, 0]), put(prism(1.5, 1.5, 0.024, 4), '#b8583a', [0, 0.014, 2.6], [1.3, 1, 0.8], [0, PI / 4, 0]),
]
/* ================= the coffee shop ================= */
const dino = (): G[] => person({ top: '#6a5a48', legs: '#3a3f4a', boots: '#3a2a20', arms: ['up', 'up'], mouth: 'open', brow: '#17120f', extra: [...mop('#17120f', 1.7, [0.2, 0.25, 0.21], 1.13), ...[-0.12, -0.05, 0.03, 0.1].map((x) => bone('#17120f', [x, 1.88, 0.1], [x + 0.02, 1.97, 0.18], 0.055, 0.03)), ...pair((s) => [put(hull([[0.02, 1.4, 0.15], [0.14, 1.36, 0.13], [0.03, 0.95, 0.15]]), '#54473a', [s * 0.02, 0, 0.02])]), put(box, '#e8e4da', [0, 1.26, 0.155], [0.09, 0.24, 0.02]),
  // a small dinosaur, for emphasis
  ...((): G[] => [b('#6aa84a', [0, 0, 0], [0.1, 0.09, 0.15]), bone('#6aa84a', [0, 0.04, 0.1], [0, 0.17, 0.2], 0.05, 0.05), b('#6aa84a', [0, 0.19, 0.25], [0.05, 0.05, 0.09]), bone('#6aa84a', [0, 0, -0.12], [0, 0.05, -0.32], 0.05, 0.01), ...pair((s) => [bone('#6aa84a', [s * 0.05, -0.05, -0.02], [s * 0.06, -0.15, 0.02], 0.035, 0.03), b(INK, [s * 0.04, 0.215, 0.28], 0.013)])])().map((g) => g.translate(0.42, 2.06, 0.08)),
] })
const joe = (): G[] => person({ top: '#3a5a8a', legs: '#2f3a50', boots: '#5a3a28', wide: 1.12, arms: ['hold', [[0.4, 1.16, 0.12], [0.16, 1.44, 0.36]]], mouth: 'open', brow: '#17120f', extra: [...mop('#17120f', 1.71, [0.2, 0.25, 0.21], 1.1), ...spikes('#17120f', 1.74, 0.17, [[0.2, 1, 0.07], [-0.3, 1, 0.07], [0.7, 0.8, 0.06], [-0.8, 0.8, 0.06]], 0.06), ...pair((s) => [put(box, '#f0ece0', [s * 0.03, 1.38, 0.15], [0.06, 0.05, 0.02], [0, 0, s * 0.5])]),
  // the sandwich, held like a baby
  put(block(0.62, 0.09, 0.17, 0.04), '#d8a05a', [0.05, 1.18, 0.4], 1, [0, 0, 0.12]), put(box, '#6ab04a', [0.05, 1.24, 0.4], [0.6, 0.02, 0.2], [0, 0, 0.12]), put(box, '#e85a4a', [0.05, 1.262, 0.4], [0.56, 0.025, 0.18], [0, 0, 0.12]), put(box, '#ffd24a', [0.05, 1.285, 0.4], [0.58, 0.015, 0.2], [0, 0, 0.12]), put(block(0.62, 0.1, 0.17, 0.04), '#e0ac66', [0.045, 1.34, 0.4], 1, [0, 0, 0.12]),
] })
const singer = (): G[] => [put(new THREE.CylinderGeometry(0.17, 0.4, 0.85, 10), '#8a5ab0', [0, 0.56, 0]), ...person({ top: '#e8a8b8', legs: '#8a5ab0', boots: '#a8683a', arms: [[[0.36, 1.12, 0.12], [0.44, 1.2, 0.3]], [[0.34, 1.05, 0.1], [0.08, 1.02, 0.32]]], mouth: 'open', brow: '#b8862a', extra: [...mop('#f0cc6a', 1.67, [0.2, 0.25, 0.21], 1.13), ...pair((s) => [bone('#f0cc6a', [s * 0.19, 1.66, 0], [s * 0.24, 1.12, 0.05], 0.085, 0.05), b('#ffe08a', [s * 0.15, 1.82, 0.13], 0.045)]), put(hull([[0.2, 0.11, 0], [0.24, -0.1, 0], [0.1, -0.24, 0], [0.12, 0.02, 0.06], [0.2, -0.12, 0.06]]), '#c8803a', [-0.08, 1.04, 0.24], 1, [0, 0, -1.2]), b('#2a1a12', [-0.06, 1.05, 0.31], [0.055, 0.055, 0.01]), bone('#5a3424', [0.08, 1.1, 0.29], [0.66, 1.3, 0.3], 0.028, 0.022), put(box, '#5a3424', [0.72, 1.32, 0.3], [0.14, 0.09, 0.03], [0, 0, 0.33])] })]
const barista = (): G[] => person({ skin: '#ecd0b4', top: '#5a8a6a', legs: '#2a2a34', arms: ['hold', 'hold'], mouth: 'line', brow: '#e8dca0', extra: [...mop('#fbf4c8', 1.72, [0.2, 0.25, 0.21], 1.1), ...spikes('#fbf4c8', 1.78, 0.16, [[0, 0.8, 0.12], [0.5, 0.9, 0.1], [-0.5, 0.9, 0.1], [1.1, 0.9, 0.08], [-1.1, 0.9, 0.08]], 0.07), put(box, '#e8a03a', [0, 1.2, 0.16], [0.09, 0.3, 0.02]), put(prism(0.06, 0.045, 0.1, 10), '#f4f0e6', [0.27, 1.13, 0.4]), put(prism(0.05, 0.05, 0.012, 10), '#5a3420', [0.27, 1.18, 0.4])] })
const cafeThings = (): G[] => [
  // the sofa, and what stands round it
  put(block(3, 0.42, 1.15, 0.12), '#d8702a', [0, 0.32, -1.1]), put(block(2.9, 0.75, 0.34, 0.14), '#d8702a', [0, 0.82, -1.52], 1, [-0.1, 0, 0]), ...pair((s) => [put(block(0.38, 0.72, 1.1, 0.14), '#c8621f', [s * 1.4, 0.5, -1.08]), put(block(1.05, 0.18, 0.8, 0.07), '#e8853a', [s * 0.56, 0.58, -1]), put(prism(0.05, 0.04, 0.12, 6), '#5a3424', [s * 1.3, 0.06, -0.65])]), put(block(0.42, 0.36, 0.14, 0.06), '#6a8a5a', [-0.9, 0.82, -1.18], 1, [-0.3, 0.2, 0.2]), ...[-1, 0, 1].map((x) => put(box, '#e8c25a', [x, 0.13, -0.53], [0.9, 0.05, 0.01])),
  put(block(1.6, 0.08, 0.8, 0.03), '#8a5a34', [0, 0.46, 0.7]), ...pair((s) => pair((q) => [put(prism(0.05, 0.04, 0.44, 6), '#6a4226', [s * 0.7, 0.22, 0.7 + q * 0.3])])), ...[[-0.45, 0.6, '#c8483a'], [0.1, 0.85, '#3a8a8a'], [0.5, 0.55, '#e8b83a']].flatMap(([x, z, c]) => [put(prism(0.13, 0.1, 0.02, 12), c as string, [x as number, 0.51, z as number]), put(prism(0.09, 0.065, 0.12, 12), c as string, [x as number, 0.58, z as number]), put(prism(0.075, 0.075, 0.012, 12), '#5a3420', [x as number, 0.64, z as number])]), put(box, '#f4f0e6', [-0.1, 0.51, 0.52], [0.3, 0.02, 0.2], [0, 0.4, 0]),
  ...sofa(-4.3, 3, 1), ...[[4.6, 3.6], [-4.9, 0.4]].flatMap(([x, z]) => [put(prism(0.5, 0.5, 0.05, 12), '#7a4e2e', [x, 0.76, z]), bone('#2a2a30', [x, 0.75, z], [x, 0.05, z], 0.04, 0.05), put(prism(0.28, 0.32, 0.04, 10), '#2a2a30', [x, 0.02, z]), put(prism(0.07, 0.05, 0.1, 10), '#f4f0e6', [x + 0.1, 0.83, z])]),
  // bar, machine, jars, cakes, stage
  put(block(3.4, 1.05, 0.75, 0.04), '#6a3f28', [4.4, 0.53, -3.6]), put(box, '#b8804a', [4.4, 1.08, -3.6], [3.6, 0.07, 0.95]), put(block(0.95, 0.62, 0.5, 0.05), '#c8ccd4', [5.3, 1.43, -3.68]), put(prism(0.2, 0.26, 0.2, 10), '#c8483a', [5.3, 1.84, -3.68]), ...pair((s) => [bone('#2a2a30', [5.3 + s * 0.2, 1.4, -3.42], [5.3 + s * 0.2, 1.36, -3.2], 0.028, 0.024)]), put(prism(0.3, 0.3, 0.02, 14), '#e8ecf0', [3.5, 1.3, -3.6]), bone('#e8ecf0', [3.5, 1.1, -3.6], [3.5, 1.3, -3.6], 0.05, 0.03), ...[0, 1, 2, 3, 4].map((i) => put(block(0.13, 0.12, 0.13, 0.02), ['#e8a8b8', '#6a3f28', '#f4e8c8', '#c8483a', '#e8c25a'][i], [3.5 + Math.sin(i * 1.26) * 0.17, 1.37, -3.6 + Math.cos(i * 1.26) * 0.17])),
  ...[1.9, 2.5].flatMap((y) => [put(box, '#6a3f28', [4.4, y, -5.4], [3.2, 0.06, 0.35]), ...Array.from({ length: 9 }, (_, i) => put(prism(0.09, 0.09, 0.2 + (i % 3) * 0.06, 8), ['#c8483a', '#e8c25a', '#5a8a6a', '#f4f0e6', '#3a6a9a'][(i * 2 + (y > 2 ? 1 : 0)) % 5], [3 + i * 0.35, y + 0.15, -5.4]))]),
  put(prism(1.5, 1.6, 0.14, 12), '#8a5a34', [-4.7, 0.02, -3.7]), bone('#2a2a30', [-3.6, 0, -2.6], [-3.6, 1.5, -2.6], 0.02, 0.015), b('#2a2a30', [-3.62, 1.55, -2.64], [0.06, 0.08, 0.06]), put(block(0.9, 0.3, 0.32, 0.03), '#3a2a24', [-2.9, 0.15, -3.9], 1, [0, 0.3, 0]),
  put(prism(2.6, 2.6, 0.02, 16), '#7a3a34', [0, 0.012, 0.1], [1.2, 1, 0.9]), put(prism(2.3, 2.3, 0.024, 16), '#c89a6a', [0, 0.014, 0.1], [1.2, 1, 0.9]), put(prism(2.15, 2.15, 0.028, 16), '#8a4a40', [0, 0.016, 0.1], [1.2, 1, 0.9]),
]

/** who does what, in each room */
const ACTS: Record<string, [() => G[], Move]> = {
  head: [headmaster, nod], potion: [potions, nod], sorter: [oldHat, wobble], scar: [scarBoy, hop], mask: [quiet, drift], post: [witch, hop], turnip: [scarecrow, (g, t, p) => { g.position.y = Math.max(0, Math.sin(t * 4.2)) * 0.14 + Math.abs(Math.sin(p * 7)) * 0.5 * shake(p); g.rotation.z = Math.sin(t * 2.1) * 0.05; g.rotation.y = p < 1 ? p * PI * 2 : 0 }],
  liubei: [liubei, cry], zhangfei: [zhangfei, roar], caocao: [caocao, nod], zhouyu: [zhouyu, nod], dino: [dino, roar], joe: [joe, hop], song: [singer, (g, t, p) => { g.rotation.z = Math.sin(t * 1.8) * 0.06; g.position.y = 0.09 + Math.abs(Math.sin(t * 1.8)) * 0.02 + Math.abs(Math.sin(p * 8)) * 0.12 * shake(p) }], gun: [barista, nod],
}
const Cast = ({ id, game }: { id: RoomId; game: Game }) => <>{TENANTS[id].filter((f) => ACTS[f.id]).map((f) => <One key={f.id} who={f} game={game} move={ACTS[f.id][1]}><Solid rough={0.7} build={ACTS[f.id][0]} /></One>)}<Chatter game={game} cast={TENANTS[id]} /></>

function Castle() {
  const m = useMemo(() => ({ floor: stones(['#8f8676', '#857c6c', '#9a9080'], 3, 3), wall: stones(['#a89c86', '#9e927c', '#b2a690'], 3, 1.5), sky: painted(512, 512, (x) => { const g = x.createRadialGradient(256, 256, 20, 256, 256, 340); g.addColorStop(0, '#2c3c7a'); g.addColorStop(1, '#0c1230'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,248,220,${0.3 + (i % 5) * 0.15})`; x.beginPath(); x.arc((i * 137.5) % 512, (i * 211.3) % 512, 0.7 + (i % 4) * 0.45, 0, 7); x.fill() } }), port: painted(256, 340, (x) => { x.fillStyle = '#3a2a3a'; x.fillRect(0, 0, 256, 340); x.fillStyle = '#e8a8a8'; x.beginPath(); x.ellipse(128, 250, 104, 110, 0, 0, 7); x.fill(); x.fillStyle = '#ecc8a8'; x.beginPath(); x.ellipse(128, 118, 56, 62, 0, 0, 7); x.fill(); x.fillStyle = '#6a3a2a'; x.beginPath(); x.ellipse(128, 76, 66, 40, 0, 0, 7); x.fill(); x.fillStyle = '#2a1a1a'; for (const s of [-1, 1]) { x.beginPath(); x.arc(128 + s * 20, 118, 5, 0, 7); x.fill() } x.strokeStyle = '#a8322c'; x.lineWidth = 6; x.beginPath(); x.arc(128, 132, 20, 0.4, 2.7); x.stroke() }) }), [])
  const lights = useMemo(() => Array.from({ length: 26 }, (_, i): V3 => [Math.sin(i * 2.4) * (1.4 + (i % 5) * 0.95), 3 + ((i * 7) % 9) * 0.16, 0.6 + Math.cos(i * 2.4) * (1 + (i % 6) * 0.9)]), [])
  const { x, z, h } = SIZE.castle
  return (
    <>
      <Shell id="castle" floor={m.floor} wall={m.wall} ceil="#10183a" />
      <mesh rotation={[PI / 2, 0, 0]} position={[0, h - 0.02, 0]}><planeGeometry args={[x * 2, z * 2]} /><meshBasicMaterial map={m.sky} /></mesh>
      <Solid rough={0.8} build={hallThings} />
      {/* candles that hang on nothing */}
      <Spin f={(g, t) => { g.position.y = Math.sin(t * 0.7) * 0.07 }}><Solid build={() => lights.map((p) => put(prism(0.035, 0.035, 0.26, 8), '#f6ecd0', p))} /><Lit color={[2.8, 1.7, 0.6]} build={() => lights.map(([a, y, c]) => flame([a, y + 0.14, c]))} /></Spin>
      {/* tall windows with the night in them */}
      <Lit color={[0.25, 0.4, 0.95]} build={() => [-4.6, -2.7, 2.7, 4.6].map((a) => put(hull([[0.42, -1.2, 0], [0.42, 0.9, 0], [0, 1.5, 0], [0.42, -1.2, 0.02]]), '#fff', [a, 3.4, -z + 0.04]))} />
      <Solid build={() => [put(block(0.08, 1.75, 1.35, 0.03), '#c89a3a', [x - 0.05, 2.1, -1.2]), ...[-4.6, -2.7, 2.7, 4.6].flatMap((a) => [put(box, '#6a6254', [a, 3.4, -z + 0.08], [0.05, 2.7, 0.06]), put(box, '#6a6254', [a, 3.2, -z + 0.08], [0.84, 0.05, 0.06])])]} />
      <Spin f={(g, t) => { g.position.set(x - 0.1, 2.1, -1.2); g.rotation.set(0, -PI / 2, Math.sin(t * 1.3) * 0.02); g.scale.y = 1 + Math.sin(t * 1.3) * 0.012 }}><mesh><planeGeometry args={[1.15, 1.55]} /><meshStandardMaterial map={m.port} roughness={0.7} /></mesh></Spin>
      <Exit id="castle" color="#7a4e2c" wood="#5f5648" light="#e8b83a" />
    </>
  )
}
function Hats({ game }: { game: Game }) {
  const m = useMemo(() => ({ floor: boards(['#9a6a42', '#8f613b', '#a5754c'], 2, 2), wall: tex(256, 256, (x) => { x.fillStyle = '#d8c49a'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#c8b284'; for (let i = 0; i < 4; i++) x.fillRect(i * 64, 0, 26, 256); x.fillStyle = '#a8687a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i * 64 + 45, j * 64 + 20 + (i % 2) * 32, 5, 0, 7); x.fill() } }, 4, 1.4), dial: painted(256, 256, (x) => { x.clearRect(0, 0, 256, 256); ['#4aa85a', '#3a7ac8', '#d8483a', '#17171f'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.moveTo(128, 128); x.arc(128, 128, 112, (i * PI) / 2, ((i + 1) * PI) / 2); x.fill() }); x.fillStyle = '#e8c25a'; x.beginPath(); x.arc(128, 128, 30, 0, 7); x.fill() }) }), [])
  const { x, z } = SIZE.hat
  return (
    <>
      <Shell id="hat" floor={m.floor} wall={m.wall} ceil="#8a6a4a" />
      <Solid rough={0.8} build={shopThings} />
      <Solid build={() => [...[-1.3, 2.2].flatMap((c) => [put(box, '#7a4e2e', [x - 0.04, 2.1, c], [0.1, 1.7, 0.1]), ...[1.3, 2.1, 2.9].map((y) => put(box, '#7a4e2e', [x - 0.04, y, c], [0.1, 0.09, 1.5])), ...[-0.75, 0.75].map((d) => put(box, '#7a4e2e', [x - 0.04, 2.1, c + d], [0.12, 1.7, 0.1]))])]} />
      <Lit color={[1.5, 1.25, 0.8]} build={() => [-1.3, 2.2].map((c) => put(box, '#fff', [x - 0.02, 2.1, c], [0.02, 1.6, 1.5]))} />
      <mesh position={[1.6, 1.9, z - 0.04]} rotation={[0, PI, -PI / 4]}><planeGeometry args={[0.6, 0.6]} /><meshStandardMaterial map={m.dial} transparent /></mesh>
      {/* the one who runs the place */}
      <One who={TENANTS.hat[0]} game={game} move={(g, t, p) => { const k = 1 + shake(p) * 0.6; g.position.y = 0.66; g.scale.set((0.95 + Math.sin(t * 9) * 0.05) * k, (1 + Math.sin(t * 7) * 0.09) * k, 0.95 * k) }}>
        <Lit color={[2.6, 0.8, 0.15]} build={() => [put(hull([[0.24, 0.12, 0], [0.18, 0, 0.12], [0.18, 0, -0.12], [0.16, 0.42, 0], [0.1, 0.2, 0.16], [0, 0.72, 0]]), '#fff'), ...pair((s) => [put(hull([[0.05, 0, 0.03], [0.05, 0, -0.03], [0, 0.34, 0]]), '#fff', [s * 0.21, 0.12, 0], 1, [0, 0, s * -0.3])])]} />
        <Lit color={[3, 2.1, 0.6]} build={() => [put(hull([[0.13, 0.08, 0.13], [0.12, 0.3, 0.1], [0.04, 0.46, 0.06], [0.12, 0.08, 0]]), '#fff', [0, 0, 0.03])]} />
        <Solid build={() => [...pair((s) => [b('#ffffff', [s * 0.075, 0.27, 0.19], [0.05, 0.055, 0.03]), b(INK, [s * 0.07, 0.27, 0.215], 0.022)]), ...laugh([0, 0.14, 0.19], 0.075, 0.045, 0.03)]} />
      </One>
      <Exit id="hat" color="#4a8a6a" wood="#7a5a3a" light="#e8c25a" />
    </>
  )
}
function Tent() {
  const m = useMemo(() => ({ floor: tex(512, 512, (x) => { x.fillStyle = '#a8875a'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { x.fillStyle = i % 2 ? 'rgba(90,60,30,.12)' : 'rgba(255,230,180,.1)'; x.beginPath(); x.ellipse((i * 97) % 512, (i * 173) % 512, 12 + (i % 5) * 4, 5, i, 0, 7); x.fill() } }, 2, 2), wall: tex(512, 256, (x) => { x.fillStyle = '#d8bc8a'; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 8; i++) { const g = x.createLinearGradient(i * 64, 0, i * 64 + 64, 0); g.addColorStop(0, 'rgba(90,50,20,.32)'); g.addColorStop(0.4, 'rgba(255,240,200,.12)'); g.addColorStop(1, 'rgba(90,50,20,.18)'); x.fillStyle = g; x.fillRect(i * 64, 0, 64, 256) } x.fillStyle = '#a8322c'; x.fillRect(0, 0, 512, 22); x.fillStyle = '#e8b83a'; x.fillRect(0, 22, 512, 5) }, 2, 1), map: painted(512, 320, (x) => { x.fillStyle = '#ecd9ac'; x.fillRect(0, 0, 512, 320); x.strokeStyle = '#4a7a9a'; x.lineWidth = 12; x.beginPath(); x.moveTo(0, 210); x.bezierCurveTo(140, 120, 260, 260, 512, 150); x.stroke(); x.fillStyle = '#7a8a5a'; for (let i = 0; i < 14; i++) { const [a, c] = [(i * 83) % 480, 30 + ((i * 57) % 250)]; x.beginPath(); x.moveTo(a, c + 20); x.lineTo(a + 14, c); x.lineTo(a + 28, c + 20); x.fill() } x.font = '700 58px "Kaiti SC", STKaiti, serif'; x.textAlign = 'center'; for (const [w, a, c, k] of [['魏', 250, 82, '#2f4f9a'], ['蜀', 112, 270, '#3f7a4a'], ['吴', 408, 260, '#b8322c']] as const) { x.fillStyle = k; x.fillText(w, a, c) } }) }), [])
  const { z } = SIZE.tent
  return (
    <>
      <Shell id="tent" floor={m.floor} wall={m.wall} ceil="#c8a870" />
      <Solid rough={0.85} build={tentThings} />
      <mesh position={[0, 2.7, -z + 0.06]}><planeGeometry args={[2.9, 1.8]} /><meshStandardMaterial map={m.map} roughness={0.9} /></mesh>
      {([[-4.7, -3.6], [4.7, -3.6]] as const).map(([a, c]) => <group key={a} position={[a, 0, c]}><Solid build={() => [...[0, 1, 2].map((i) => bone('#3a3a42', [Math.sin(i * 2.1) * 0.35, 0, Math.cos(i * 2.1) * 0.35], [Math.sin(i * 2.1) * 0.12, 1.05, Math.cos(i * 2.1) * 0.12], 0.03, 0.025)), put(prism(0.36, 0.2, 0.24, 8), '#3a3a42', [0, 1.1, 0])]} /><Spin f={(g, t) => { g.position.y = 1.2; g.scale.set(1, 1 + Math.sin(t * 8 + a) * 0.16, 1); g.rotation.y = t }}><Lit color={[2.7, 1.1, 0.25]} build={() => [put(hull([[0.2, 0, 0.14], [0.2, 0, -0.14], [0.13, 0.26, 0], [0.02, 0.56, 0.02]]), '#fff')]} /></Spin></group>)}
      <Exit id="tent" color="#a8322c" wood="#c8a870" light="#e8b83a" />
    </>
  )
}
function Cafe() {
  const { locale } = useLocale()
  const m = useMemo(() => ({ floor: boards(['#7a4e32', '#70462c', '#85573a'], 2, 2), wall: tex(512, 256, (x) => { x.fillStyle = '#5a7a6a'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#7a4630'; x.fillRect(0, 160, 512, 96); x.fillStyle = '#5f3422'; x.fillRect(0, 154, 512, 8); for (let i = 0; i < 8; i++) x.fillRect(i * 64, 160, 3, 96) }, 2, 1), glass: painted(1024, 320, (x) => { const g = x.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#2a2f5a'); g.addColorStop(1, '#c87a5a'); x.fillStyle = g; x.fillRect(0, 0, 1024, 320); for (let i = 0; i < 15; i++) { const h = 90 + ((i * 53) % 130); x.fillStyle = i % 2 ? '#1f2444' : '#282c50'; x.fillRect(i * 70, 320 - h, 66, h); x.fillStyle = '#ffd88a'; for (let k = 0; k < h / 26 - 1; k++) for (let q = 0; q < 3; q++) if ((i + k * 2 + q * 3) % 4) x.fillRect(i * 70 + 10 + q * 18, 332 - h + k * 26, 9, 12) } x.fillStyle = 'rgba(255,240,200,.92)'; x.font = '700 74px Georgia, "Songti SC", serif'; x.textAlign = 'center'; x.save(); x.translate(512, 90); x.scale(-1, 1); x.fillText(locale === 'zh' ? '街 角 咖 啡' : 'CORNER COFFEE', 0, 0); x.restore() }), photo: painted(384, 256, (x) => { x.fillStyle = '#5a4636'; x.fillRect(0, 0, 384, 256); x.fillStyle = '#8a6a4a'; x.fillRect(0, 170, 384, 86); ['#c8322c', '#3a5aa8', '#3f8a4a', '#d8a82e', '#5a5a68', '#a83a5a'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.ellipse(44 + i * 59, 172, 26 + (i === 2 ? 12 : 0), 46 + (i === 2 ? 18 : 0), 0, 0, 7); x.fill(); x.fillStyle = i === 2 ? '#4a9a54' : '#e0b890'; x.beginPath(); x.arc(44 + i * 59, 112 - (i === 2 ? 16 : 0), 19, 0, 7); x.fill(); x.fillStyle = '#f0d8a0'; x.fillRect(34 + i * 59, 184, 26, 11) }) }) }), [locale])
  const { x, z } = SIZE.cafe
  return (
    <>
      <Shell id="cafe" floor={m.floor} wall={m.wall} ceil="#4a3a34" />
      <Solid rough={0.75} build={cafeThings} />
      <mesh position={[-1.7, 2.2, -z + 0.04]}><planeGeometry args={[6.6, 2.1]} /><meshBasicMaterial map={m.glass} /></mesh>
      <Solid build={() => [...[-5, -2.8, -0.6, 1.6].map((a) => put(box, '#5f3422', [a, 2.2, -z + 0.08], [0.1, 2.2, 0.1])), ...[1.12, 3.27].map((y) => put(box, '#5f3422', [-1.7, y, -z + 0.08], [6.8, 0.12, 0.12])), put(block(0.06, 1.1, 1.6, 0.02), '#c89a3a', [x - 0.04, 1.9, 2.2])]} />
      <mesh position={[x - 0.08, 1.9, 2.2]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[1.42, 0.95]} /><meshStandardMaterial map={m.photo} roughness={0.7} /></mesh>
      {([[0, 0.2], [4.4, -3.2], [-4.4, -2.9], [-4.3, 3]] as const).map(([a, c], i) => <Spin key={i} f={(g, t) => { g.position.set(a, 3.1, c); g.rotation.z = Math.sin(t * 0.8 + i) * 0.03 }}><Solid build={() => [bone('#2a2a30', [0, 0, 0], [0, 0.9, 0], 0.012, 0.012), put(prism(0.09, 0.32, 0.24, 10), ['#c8483a', '#5a8a6a', '#8a5ab0', '#e8a03a'][i])]} /><mesh geometry={ball} position={[0, -0.12, 0]} scale={0.1}><meshBasicMaterial color={[2.4, 1.8, 1]} toneMapped={false} /></mesh></Spin>)}
      <Exit id="cafe" color="#3f7a5f" wood="#5f3422" light="#e8c25a" />
    </>
  )
}
export default function Rooms({ id, game }: { id: RoomId; game: Game }) {
  return (
    <>
      <color attach="background" args={['#0e0b0c']} />
      {id === 'castle' ? <Castle /> : id === 'hat' ? <Hats game={game} /> : id === 'tent' ? <Tent /> : <Cafe />}
      <Cast id={id} game={game} />
    </>
  )
}
