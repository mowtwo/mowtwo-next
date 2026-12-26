import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { block, plate, prism, rock, solid } from '../shape'
import { type Figure, FIGURES } from './Figures'
import { Decks, floors } from './Decks'
import type { Game } from '../game'
import Stones from './Stones'
import { CARDS } from './rules'
import { ball, box, cone, cyl, flat, type G, Gate, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

const PI = Math.PI
const KAI = '"Kaiti SC", STKaiti, KaiTi, "Noto Serif SC", serif'

/**
 * The card table, grown to the size of a world: a camp of the three kingdoms on the left half, a
 * desert temple on the right, and four cards between them, waiting to be turned over.
 */

/** the playing surface: lacquer on one side, sandstone on the other */
const felt = () =>
  painted(2480, 1150, (x) => {
    x.translate(440, 0)
    // 80 px = 1 m, the middle of the table at 800, 575
    const at = (a: number, b: number): [number, number] => [800 + a * 80, 575 + b * 80]
    x.fillStyle = '#5a1f2a'
    x.fillRect(0, 0, 800, 1150)
    x.fillStyle = '#b39360'
    x.fillRect(800, 0, 800, 1150)
    // left: lattice of clouds and a key pattern along the edge
    x.lineWidth = 3
    for (let i = 0; i < 11; i++) for (let j = 0; j < 14; j++) { const [a, b] = [36 + i * 76 + (j % 2) * 38, 40 + j * 84]; x.strokeStyle = 'rgba(232,170,96,0.17)'; x.beginPath(); x.arc(a, b, 22, PI, 0); x.arc(a + 13, b, 9, 0, PI); x.stroke() }
    x.strokeStyle = '#c98f45'
    x.lineWidth = 5
    const key = (a: number, b: number, dx: number, dy: number) => { x.beginPath(); for (const [i, [p, q]] of ([[0, 0], [0, 30], [30, 30], [30, 8], [14, 8], [14, 18]] as const).entries()) { const [u, v] = [a + (dx ? p : q), b + (dx ? q : p) + dy * 0]; if (i) x.lineTo(u, v); else x.moveTo(u, v) } x.stroke() }
    for (let a = 30; a < 770; a += 42) { key(a, 22, 1, 0); key(a, 1096, 1, 0) }
    for (let b = 70; b < 1080; b += 42) key(22, b, 0, 1)
    // right: worn slabs, invented signs in columns
    for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) { x.fillStyle = (i * 7 + j * 5) % 3 ? 'rgba(255,232,180,0.09)' : 'rgba(70,40,20,0.13)'; x.fillRect(800 + i * 92 + (j % 2) * 40, j * 98, 88, 94) }
    x.strokeStyle = 'rgba(84,52,28,0.6)'
    x.lineWidth = 4
    for (let j = 0; j < 22; j++) { const [a, b] = [1562, 30 + j * 51]; x.beginPath(); if (j % 4 === 0) { x.arc(a, b, 12, 0, 7); x.moveTo(a, b + 12); x.lineTo(a, b + 24) } else if (j % 4 === 1) { x.moveTo(a - 16, b); x.lineTo(a - 5, b - 9); x.lineTo(a + 5, b + 9); x.lineTo(a + 16, b) } else if (j % 4 === 2) { x.moveTo(a - 14, b + 12); x.lineTo(a, b - 12); x.lineTo(a + 14, b + 12); x.closePath() } else { x.rect(a - 12, b - 9, 24, 18); x.moveTo(a - 12, b); x.lineTo(a + 12, b) } x.stroke() }
    // the middle: half a cloud ring, half a sun
    const [cx, cy] = at(0, 1.3)
    for (const [s, c] of [[-1, '#e0a24e'], [1, '#5a3520']] as const) {
      x.save(); x.beginPath(); x.rect(s < 0 ? 0 : 800, 0, 800, 1150); x.clip(); x.strokeStyle = c; x.fillStyle = c
      for (const [r, w] of [[176, 8], [160, 3], [84, 5]]) { x.lineWidth = w; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke() }
      for (let i = 0; i < 16; i++) { const a = (i * PI) / 8 + PI / 16; x.save(); x.translate(cx + Math.cos(a) * 122, cy + Math.sin(a) * 122); x.rotate(a + PI / 2); x.lineWidth = 5; x.beginPath(); if (s < 0) { x.arc(0, 0, 15, PI, 0); x.arc(7, 0, 7, 0, PI) } else { x.moveTo(-11, 20); x.lineTo(0, -24); x.lineTo(11, 20) } x.stroke(); x.restore() }
      x.restore()
    }
    x.fillStyle = '#f0c060'
    x.fillRect(796, 0, 8, 1150)
    // places for the cards
    floors(x)
    for (const a of [-4, 1596]) { x.fillStyle = '#f0c060'; x.fillRect(a, 0, 8, 1150) }
    x.lineWidth = 6
    for (const c of CARDS) { const [a, b] = at(c.x, c.z); x.strokeStyle = c.x < 0 ? '#f0b45e' : '#5f3a20'; x.strokeRect(a - 80, b - 108, 160, 216); x.lineWidth = 2; x.strokeRect(a - 92, b - 120, 184, 240); x.lineWidth = 6 }
  })

const FACES: Record<string, [string, string, string]> = { crescent: ['#e9dcb8', '#2f7a4a', '青'], plumes: ['#ecd6bd', '#a02434', '飛'], wyrm: ['#cfe0f6', '#4a78c0', '★'], mage: ['#dccdf2', '#5a38b0', '✦'] }
const face = (id: string) =>
  painted(256, 360, (x) => {
    const [paper, ink, mark] = FACES[id]
    x.fillStyle = '#2a1c18'; x.fillRect(0, 0, 256, 360); x.fillStyle = paper; x.fillRect(12, 12, 232, 336)
    x.strokeStyle = ink; x.lineWidth = 6; x.strokeRect(24, 24, 208, 312); x.lineWidth = 2; x.strokeRect(34, 58, 188, 214)
    x.fillStyle = ink; x.font = `700 130px ${KAI}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(mark, 128, 168)
    for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(60 + i * 46, 304, 11, 0, 7); x.fill() }
  })
const back = (left: boolean) =>
  painted(256, 360, (x) => {
    x.fillStyle = left ? '#7a1f1c' : '#6a4320'; x.fillRect(0, 0, 256, 360)
    x.strokeStyle = left ? '#e8b85a' : '#24140a'; x.lineWidth = 12; x.strokeRect(14, 14, 228, 332); x.lineWidth = 3; x.strokeRect(30, 30, 196, 300)
    if (left) { x.fillStyle = '#e8b85a'; x.font = `700 150px ${KAI}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('國', 128, 184) }
    else for (let i = 0; i < 9; i++) { x.strokeStyle = i % 2 ? '#d29a48' : '#33200f'; x.lineWidth = 11; x.beginPath(); x.ellipse(128, 180, 9 + i * 9, 14 + i * 14, 0.5, 0, 7); x.stroke() }
  })

/** one big card: turns over, and whoever is on it stands up */
function Card({ at, up, art, make, turn, size = 1 }: { size?: number; at: V3; up: boolean; art: [THREE.Texture, THREE.Texture]; make: () => Figure; turn: number }) {
  const [card, body, ring] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  const k = useRef(up ? 1 : 0)
  const f = useMemo(make, [make])
  useFrame(({ clock }, dt) => {
    k.current = THREE.MathUtils.clamp(k.current + (up ? 1 : -1.6) * Math.min(dt, 0.05) * 0.85, 0, 1)
    const t = clock.elapsedTime
    // first the card, then the figure
    const a = THREE.MathUtils.smoothstep(k.current, 0, 0.5)
    const b = THREE.MathUtils.smoothstep(k.current, 0.42, 1)
    if (card.current) {
      card.current.rotation.z = PI * (1 - a)
      card.current.position.y = 0.03 + Math.sin(a * PI) * 1.15
    }
    if (body.current) {
      body.current.visible = b > 0.01
      body.current.scale.set((0.6 + b * 0.4) * size, Math.max(0.01, b) * size, (0.6 + b * 0.4) * size)
      body.current.position.y = 0.05 + Math.sin(t * 1.5 + at[0]) * 0.03 * b + b * 0.03
      body.current.rotation.y = THREE.MathUtils.lerp(body.current.rotation.y, turn, Math.min(1, dt * 4)) + Math.sin(t * 0.7 + at[0]) * 0.002
    }
    if (ring.current) {
      ring.current.scale.setScalar(0.3 + b * 0.9)
      ring.current.rotation.z = t * 0.4
      ;(ring.current.material as THREE.MeshBasicMaterial).opacity = b * 0.85
    }
  })
  return (
    <group position={at}>
      <group ref={card}>
        <mesh rotation={flat} position={[0, 0.012, 0]} receiveShadow>
          <planeGeometry args={[1.8, 2.52]} />
          <meshStandardMaterial map={art[0]} roughness={0.5} />
        </mesh>
        <mesh rotation={[PI / 2, 0, PI]} position={[0, -0.012, 0]}>
          <planeGeometry args={[1.8, 2.52]} />
          <meshStandardMaterial map={art[1]} roughness={0.5} />
        </mesh>
      </group>
      <mesh ref={ring} rotation={flat} position={[0, 0.07, 0]}>
        <ringGeometry args={[0.8, 0.84, 8]} />
        <meshBasicMaterial color={f.light} toneMapped={false} transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <group ref={body} visible={false}>
        <Solid rough={0.45} metal={0.15} build={() => f.body} />
        <Lit color={f.light} build={() => f.glow} />
      </group>
    </group>
  )
}

const banner = (x: number, z: number, c: string): G[] => [put(cyl, '#4a2c22', [x, 1.7, z], [0.05, 3.4, 0.05]), put(box, '#4a2c22', [x + 0.42, 3.2, z], [0.95, 0.06, 0.06]), put(cone, '#e3b04a', [x, 3.55, z], [0.09, 0.3, 0.09]), put(plate([[0, 0], [0.8, 0], [0.8, -1.7], [0.4, -1.45], [0, -1.7]], 0.02), c, [x + 0.06, 3.16, z]), put(plate([[0.05, -0.05], [0.75, -0.05], [0.75, -0.12], [0.05, -0.12]], 0.03), '#f0c878', [x + 0.06, 3.16, z])]
const brazier = (x: number, z: number, c: string): G[] => [...[0, 2.1, 4.2].map((a) => put(box, c, [x + Math.cos(a) * 0.2, 0.42, z + Math.sin(a) * 0.2], [0.06, 0.86, 0.06], [Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22])), put(prism(0.36, 0.2, 0.26), c, [x, 0.92, z]), put(rock, '#2a1a18', [x, 1.02, z], [0.26, 0.1, 0.26])]

const camp = (): G[] => {
  const out: G[] = [
    // command tent
    put(prism(1.55, 1.75, 1.5, 8), '#d8c6a0', [-6.9, 0.75, -5]), put(prism(0.16, 2.05, 1.15, 8), '#a8323a', [-6.9, 2.05, -5]), put(prism(2.06, 2.1, 0.16, 8), '#e3b04a', [-6.9, 1.5, -5]), put(prism(0.12, 0.12, 0.7, 6), '#e3b04a', [-6.9, 2.9, -5]), put(plate([[-0.42, 0], [0.42, 0], [0.3, 1.2], [0, 1.36], [-0.3, 1.2]], 0.1), '#2a1a1c', [-6.72, 0.02, -3.34]), ...[-1, 1].map((s) => put(plate([[0, 0], [0.3 * s, 0], [0.14 * s, 1.24], [0, 1.3]], 0.05), '#b8503e', [-6.72 + s * 0.42, 0.02, -3.28])),
    ...Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) * PI) / 4; return put(box, '#8a2430', [-6.9 + Math.sin(a) * 1.68, 0.75, -5 + Math.cos(a) * 1.68], [0.08, 1.5, 0.08], [0, a, 0]) }),
    ...banner(-4.7, -5.6, '#2f5fb8'), ...banner(-3.4, -5.9, '#b8323a'), ...banner(-2.1, -5.6, '#2f8a55'),
    // war drum on its stand
    put(prism(0.62, 0.62, 0.62, 12), '#a8323a', [-8.3, 1.02, -1.5], 1, [0, 0.5, PI / 2]), ...[-1, 1].map((s) => put(prism(0.64, 0.64, 0.05, 12), '#f0dcb0', [-8.3 + s * 0.3 * Math.cos(0.5), 1.02, -1.5 - s * 0.3 * Math.sin(0.5)], 1, [0, 0.5, PI / 2])), put(box, '#4a2c22', [-8.3, 0.28, -1.5], [0.5, 0.56, 1.1], [0, 0.5, 0]),
    // weapon rack
    put(box, '#5a3524', [-8.4, 0.62, 1.2], [0.12, 0.1, 2.1]), put(box, '#5a3524', [-8.4, 1.3, 1.2], [0.12, 0.1, 2.1]), ...[-1, 1].map((s) => put(box, '#5a3524', [-8.4, 0.75, 1.2 + s * 1], [0.3, 1.5, 0.12])),
    ...[-0.7, -0.25, 0.25, 0.7].flatMap((d, i) => [put(cyl, ['#5a2a22', '#3a2030', '#6a4326', '#5a2a22'][i], [-8.28, 1.1, 1.2 + d], [0.03, 2.1, 0.03], [0, 0, 0.06])]),
    put(plate([[-0.04, 0], [0.05, 0], [0.2, 0.24], [0.16, 0.5], [0, 0.66], [0.04, 0.36], [-0.05, 0.3]], 0.02), '#d5dee8', [-8.36, 2.12, 0.5], 1, [0, PI / 2, 0]), put(plate([[-0.06, 0], [0.06, 0], [0, 0.5]], 0.03), '#d5dee8', [-8.36, 2.12, 0.95], 1, [0, PI / 2, 0]), put(solid([[-0.05, 0, 0], [0.05, 0, 0], [0, 0, 0.03], [0.1, 0.3, 0], [-0.1, 0.42, 0], [0.06, 0.62, 0]]), '#d5dee8', [-8.36, 2.12, 1.45], 1, [0, PI / 2, 0]), put(plate([[-0.05, 0], [0.05, 0], [0.09, 0.12], [0, 0.44], [-0.09, 0.12]], 0.03), '#d5dee8', [-8.36, 2.12, 1.9], 1, [0, PI / 2, 0]),
    // jars of wine
    ...([[-7.9, 3.6, 0.34], [-7.3, 4.1, 0.28], [-8.2, 4.3, 0.26]] as V3[]).flatMap(([x, z, r]) => [put(prism(r * 0.72, r * 0.6, r * 1.1), '#7a4a30', [x, r * 0.55, z]), put(prism(r * 0.45, r, r * 0.7), '#8a5636', [x, r * 1.42, z]), put(prism(r * 0.5, r * 0.55, r * 0.35), '#c4323a', [x, r * 1.9, z])]),
    // peach tree
    put(prism(0.13, 0.24, 1.3, 6), '#4a3026', [-5.6, 0.65, 4.6], 1, [0, 0, 0.12]), put(prism(0.07, 0.12, 0.9, 6), '#4a3026', [-5.95, 1.55, 4.6], 1, [0, 0, 0.7]), put(prism(0.07, 0.12, 0.9, 6), '#4a3026', [-5.45, 1.6, 4.55], 1, [0, 0, -0.5]),
    ...([[-6.3, 2.05, 4.6, 0.62], [-5.15, 2.15, 4.5, 0.66], [-5.75, 2.5, 4.65, 0.7], [-5.7, 1.95, 5.05, 0.48]] as [number, number, number, number][]).map(([a, b, c, r], i) => put(rock, i % 2 ? '#f29ab4' : '#ffc0d0', [a, b, c], [r, r * 0.8, r])), ...([[-6.25, 1.62, 5.05], [-5.2, 1.66, 5.02], [-5.7, 1.55, 5.42]] as V3[]).map((p) => put(ball, '#ff8a70', p, 0.13)),
    ...brazier(-6.8, 1.0, '#4b4048'),
  ]
  return out
}
const temple = (): G[] => {
  const S = ['#d9b878', '#c7a263', '#e6c98c']
  return [
    // stepped pyramid with a gold cap
    ...[0, 1, 2, 3, 4].map((i) => put(box, S[i % 3], [6.2, 0.3 + i * 0.6, -6.1], [5 - i * 0.92, 0.6, 2.6 - i * 0.44])), put(new THREE.ConeGeometry(1, 1, 4, 1).toNonIndexed(), '#f3c24a', [6.2, 3.32, -6.1], [0.66, 0.62, 0.58], [0, PI / 4, 0]), ...Array.from({ length: 10 }, (_, i) => put(box, '#f0dba4', [6.2, 0.15 + i * 0.3, -4.72 - i * 0.11], [0.9, 0.3, 0.3])),
    // obelisks
    ...[3, 8.9].flatMap((x) => [put(box, '#a98a58', [x, 0.18, -4.7], [0.9, 0.36, 0.9]), put(solid([[-0.28, 0, -0.28], [0.28, 0, -0.28], [-0.28, 0, 0.28], [0.28, 0, 0.28], [-0.18, 3, -0.18], [0.18, 3, -0.18], [-0.18, 3, 0.18], [0.18, 3, 0.18], [0, 3.4, 0]]), S[2], [x, 0.36, -4.7]), ...[0, 1, 2, 3].map((i) => put(block(0.16 - i * 0.012, 0.2, 0.05), '#7a5a34', [x, 1 + i * 0.6, -4.42 - i * 0.018]))]),
    // tablets with monsters cut into them
    ...([[8.5, -1.7, -0.55], [8.6, 0.5, -0.75]] as V3[]).flatMap(([x, z, r], i) => { const p = (dx: number, dz: number): [number, number] => [x + Math.cos(r) * dx + Math.sin(r) * dz, z - Math.sin(r) * dx + Math.cos(r) * dz]; const [fx, fz] = p(0, 0.17); return [put(plate([[-0.6, 0], [0.6, 0], [0.6, 1.7], [0.4, 2], [-0.4, 2], [-0.6, 1.7]], 0.22, 0.03), S[1], [x, 0.05, z], 1, [0, r, 0]), put(plate(i ? [[-0.36, 0.5], [0.36, 0.5], [0.2, 1], [0.4, 1.55], [0, 1.25], [-0.4, 1.55], [-0.2, 1]] : [[-0.3, 0.45], [0.3, 0.45], [0.14, 1.05], [0.34, 1.1], [0, 1.7], [-0.34, 1.1], [-0.14, 1.05]], 0.05), '#8a683c', [fx, 0.05, fz], 1, [0, r, 0])] }),
    // plinth for the pendant, palms, a brazier, fallen blocks
    put(box, S[1], [7.2, 0.25, 3.6], [1.1, 0.5, 1.1]), put(box, S[2], [7.2, 0.62, 3.6], [0.8, 0.26, 0.8]),
    ...([[8.9, 4.9, 2.2], [5.2, 5.2, 1.7]] as V3[]).flatMap(([x, z, h]) => [...[0, 1, 2, 3].map((i) => put(prism(0.12, 0.17, h / 4, 6), i % 2 ? '#8a6238' : '#75502c', [x + i * 0.04, h / 8 + (i * h) / 4, z])), ...[0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.047; return put(solid([[0, 0, -0.1], [0, 0, 0.1], [0.45, 0.2, -0.17], [0.45, 0.2, 0.17], [0.45, 0.26, 0], [1.05, -0.22, 0]]), i % 2 ? '#4f9a4a' : '#3d8242', [x + 0.14, h, z], 1, [0, a, 0]) })]),
    ...brazier(6.9, 1.6, '#7a5a34'), put(box, S[0], [4.3, 0.2, -5.2], [0.6, 0.4, 0.5], [0, 0.5, 0]), put(rock, S[1], [8.7, 0.18, 2.6], [0.4, 0.26, 0.34]),
  ]
}
/** the table itself, and the things people leave on one */
const table = (): G[] => [
  put(block(32, 0.9, 15.3, 0.2), '#5a3626', [0, -0.52, 0]), ...[-1, 1].flatMap((s) => [...(s < 0 ? [put(block(32.4, 0.34, 0.6, 0.1), '#7a4a30', [0, 0.02, -7.5])] : [-1, 1].map((k) => put(block(14.4, 0.34, 0.6, 0.1), '#7a4a30', [k * 9, 0.02, 7.5]))), put(block(0.6, 0.34, 15.4, 0.1), '#7a4a30', [s * 15.9, 0.02, 0])]), ...[-1, 1].flatMap((s) => [-1, 1].map((k) => put(prism(0.44, 0.44, 0.4), '#e3b04a', [s * 15.9, 0.04, k * 7.5]))),
  // the two piles
  put(prism(0.95, 1.08, 0.5), '#3c2a44', [0, 0.25, -2.3]), put(prism(1, 1, 0.08), '#f0c060', [0, 0.52, -2.3]), ...[-1, 1].flatMap((s) => [0, 1, 2, 3, 4].map((i) => put(box, i % 2 ? '#efe6d2' : s < 0 ? '#7a1f1c' : '#6a4320', [s * 0.42 + (i % 3) * 0.012, 0.6 + i * 0.05, -2.3], [0.56, 0.045, 0.78], [0, (i % 3) * 0.05, 0]))),
  // four jade commas: how much life you have left
  ...[0, 1, 2, 3].flatMap((i) => [put(prism(0.24, 0.24, 0.14), i < 3 ? '#4fc48a' : '#7a7480', [-3.2 + i * 0.62, 0.07, 5.9]), put(solid([[0.05, 0, 0.18], [-0.2, 0, 0.12], [0.05, 0.13, 0.18], [-0.2, 0.13, 0.12], [0.2, 0.05, 0.44]]), i < 3 ? '#4fc48a' : '#7a7480', [-3.2 + i * 0.62, 0, 5.9])]),
  // two dice
  put(block(0.44, 0.44, 0.44, 0.07), '#f4efe4', [2.4, 0.22, 5.9], 1, [0, 0.5, 0]), put(block(0.44, 0.44, 0.44, 0.07), '#c4323a', [3.1, 0.22, 6.1], 1, [0, -0.3, 0]),
]
const FIRES: V3[] = [[-6.8, 1.12, 1.0], [6.9, 1.12, 1.6]]

/** big cards turning slowly in the dark round the table */
function Sky({ art }: { art: THREE.Texture[] }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    g.current?.children.forEach((c, i) => {
      const a = i * 0.449 + t * 0.018
      const r = 25 + (i % 3) * 5
      c.position.set(Math.cos(a) * r, 2 + (i % 5) * 3.1 + Math.sin(t * 0.4 + i) * 0.6, Math.sin(a) * r)
      c.rotation.set(Math.sin(t * 0.2 + i) * 0.5, t * 0.16 + i * 1.7, Math.sin(i) * 0.4)
    })
  })
  return (
    <group ref={g}>
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i}>
          <planeGeometry args={[2.6, 3.65]} />
          <meshBasicMaterial map={art[i % 2]} color="#8d7bb8" side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}

export default function Cards({ game, called, pals }: { game: Game; called: string[]; /** a card you have picked up is not on the table */ pals: string[] }) {
  const map = useMemo(felt, [])
  const art = useMemo(() => ({ faces: Object.fromEntries(CARDS.map((c) => [c.id, face(c.id)])), backs: [back(true), back(false)] }), [])
  const sky = useMemo(() => painted(1024, 512, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 512)
    g.addColorStop(0, '#120c33'); g.addColorStop(0.38, '#35205f'); g.addColorStop(0.5, '#8a4a7a'); g.addColorStop(0.56, '#3a2050'); g.addColorStop(1, '#0c0820')
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,240,255,${0.25 + (i % 5) * 0.15})`; const s = i % 17 ? 1 : 2.4; x.fillRect((i * 379) % 1024, (i * 97) % 225, s, s) }
  }), [])
  const up = (id: string) => called.includes(id) && !pals.includes(id)
  const [west, east] = [CARDS.some((c) => c.x < 0 && up(c.id)), CARDS.some((c) => c.x > 0 && up(c.id))]
  return (
    <>
      <mesh>
        <sphereGeometry args={[58, 24, 24]} />
        <meshBasicMaterial map={sky} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      <mesh position={[-15, 17, -44]}>
        <circleGeometry args={[4, 10]} />
        <meshBasicMaterial color={[1.15, 1.02, 0.85]} toneMapped={false} />
      </mesh>
      <Sky art={art.backs} />
      <mesh rotation={flat} position={[0, 0.004, 0]} receiveShadow>
        <planeGeometry args={[31, 14.375]} />
        <meshStandardMaterial map={map} roughness={0.72} metalness={0.05} />
      </mesh>
      <Solid rough={0.6} metal={0.1} build={table} />
      <Solid rough={0.75} build={camp} />
      <Solid rough={0.8} build={temple} />
      {/* the kingdoms' names on the banners */}
      {(['魏', '蜀', '吳'] as const).map((c, i) => <Name key={c} text={c} at={[-4.24 + i * 1.3, 2.42, [-5.57, -5.87, -5.57][i]]} />)}
      {FIRES.map((p, i) => (
        <group key={i} position={p}>
          {[0, 1, 2].map((k) => (
            <Spin key={k} f={(g, t) => { g.scale.set(1 - k * 0.24, (1 + Math.sin(t * (9 + k * 2) + i * 2 + k) * 0.18) * (1 - k * 0.14), 1 - k * 0.24); g.rotation.y = t * (k % 2 ? 1.4 : -1.1) }}>
              <mesh geometry={cone} position={[0, 0.28, 0]} scale={[0.22, 0.62, 0.22]}>
                <meshBasicMaterial color={([[1.9, 0.42, 0.08], [2.3, 0.95, 0.15], [2.6, 1.9, 0.7]] as V3[])[k]} toneMapped={false} transparent opacity={0.75} depthWrite={false} />
              </mesh>
            </Spin>
          ))}
        </group>
      ))}
      {/* a gold pyramid hanging upside down */}
      <Spin f={(g, t) => { g.position.set(7.2, 1.42 + Math.sin(t * 1.3) * 0.06, 3.6); g.rotation.y = t * 0.6 }}>
        <Solid rough={0.25} metal={0.55} build={() => [put(solid([[-0.36, 0.3, -0.36], [0.36, 0.3, -0.36], [-0.36, 0.3, 0.36], [0.36, 0.3, 0.36], [0, -0.42, 0]]), '#f0b93c'), put(block(0.78, 0.09, 0.78, 0.03), '#ffd76a', [0, 0.33, 0]), put(torus(0.12, 0.03), '#ffd76a', [0, 0.5, 0])]} />
        <Lit color={[2.6, 1.7, 0.4]} build={() => [0, 1, 2, 3].map((i) => put(plate([[-0.09, 0], [0, 0.055], [0.09, 0], [0, -0.055]], 0.02, 0.004), '#fff', [Math.sin(i * PI / 2) * 0.27, 0.1, Math.cos(i * PI / 2) * 0.27], 1, [0.48 * Math.cos(i * PI / 2), i * PI / 2, 0]))} />
      </Spin>
      {/* petals off the peach tree */}
      {Array.from({ length: 12 }, (_, i) => (
        <Spin key={i} f={(g, t) => { const u = (t * 0.09 + i * 0.083) % 1; g.position.set(-5.7 + Math.sin(i * 2.3) * 0.9 + u * 2.2 + Math.sin(t + i) * 0.2, 2.5 * (1 - u) + 0.03, 4.7 + Math.cos(i * 1.7) * 0.7); g.rotation.set(t * 1.4 + i, t + i, 0) }}>
          <mesh>
            <planeGeometry args={[0.09, 0.07]} />
            <meshStandardMaterial color="#ffc0d0" side={THREE.DoubleSide} />
          </mesh>
        </Spin>
      ))}
      {CARDS.filter((c) => !pals.includes(c.id)).map((c) => (
        // with somebody on the other side to look at, they look at them
        <Card key={c.id} at={[c.x, 0, c.z]} up={up(c.id)} art={[art.faces[c.id], art.backs[c.x < 0 ? 0 : 1]]} make={FIGURES[c.id]} size={c.id === 'wyrm' ? 1.35 : 1.1} turn={west && east ? (c.x < 0 ? 0.85 : -0.85) : 0} />
      ))}
      {west && east && <Clash />}
      <Decks />
      <Stones game={game} />
      <Gate at={[0, 0, 4.9]} color="#b48aff" size={0.8} />
    </>
  )
}
function Name({ text, at }: { text: string; at: V3 }) {
  const map = useMemo(() => painted(128, 128, (x) => { x.fillStyle = '#ffe6b0'; x.font = `700 104px ${KAI}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 64, 68) }), [text])
  return (
    <mesh position={at}>
      <planeGeometry args={[0.6, 0.6]} />
      <meshStandardMaterial map={map} transparent alphaTest={0.3} />
    </mesh>
  )
}
/** where the two sides' stares meet */
function Clash() {
  return (
    <Spin f={(g, t) => { g.position.set(Math.sin(t * 2.1) * 0.12, 2.35 + Math.sin(t * 3.3) * 0.05, -2.3); g.rotation.set(t * 1.1, t * 1.7, 0); g.scale.setScalar(0.8 + Math.sin(t * 11) * 0.12 + Math.sin(t * 7.3) * 0.12) }}>
      <Lit color={[2.6, 1.8, 3]} build={() => [0, 1, 2].map((i) => put(solid([[0, 0.5, 0], [0, -0.5, 0], [0.05, 0, 0], [-0.05, 0, 0], [0, 0, 0.05], [0, 0, -0.05]]), '#fff', [0, 0, 0], 1, i === 0 ? [0, 0, 0] : i === 1 ? [PI / 2, 0, 0] : [0, 0, PI / 2]))} />
    </Spin>
  )
}
