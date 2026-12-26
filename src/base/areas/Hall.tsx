import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Game } from '../game'
import { Hero } from '../Hero'
import { ball, block, bone, prism, rock, torus } from '../shape'
import { type Mode, MODES } from '../war/modes'
import { Weapon } from '../war/Weapon'
import { BELL, COVER, HALL, type Range } from '../war/toys'
import { Racks } from '../war/ToyShow'
import { CHILL, COOK, GATES, POT, TUB, VALE } from '../war/yard'
import { STANDINS } from './rules'
import { flat, type G, Lit, painted, put, Solid, Spin } from './shared'

/** The hall south of the storm: four gates to the matches, racks of nonsense to shoot with, a bell to shoot at things by. */
const PI = Math.PI
const [FW, FD] = [HALL.w, HALL.d]
const floor = () => painted(1280, 840, (x) => {
  const at = (v: number, h: number) => (v + h) * 40
  const down = (z: number) => at(z - HALL.z, FD)
  x.fillStyle = '#3e4660'; x.fillRect(0, 0, 1280, 840)
  for (let i = 0; i < 16; i++) for (let k = 0; k < 11; k++) { x.fillStyle = (i + k) % 2 ? 'rgba(170,190,255,.05)' : 'rgba(0,0,0,.08)'; x.fillRect(i * 80, k * 80, 80, 80) }
  // a lane from the middle to each of the gates, in its own colour
  x.lineWidth = 22; x.lineCap = 'round'; x.lineJoin = 'round'
  for (const [id, gx, gz] of GATES) { x.strokeStyle = MODES[id].color; x.globalAlpha = 0.4; x.beginPath(); x.moveTo(at(gx * 0.14, FW), down(22.4)); x.lineTo(at(gx * 0.5, FW), down(19.4)); x.lineTo(at(gx, FW), down(18.6)); x.lineTo(at(gx, FW), down(gz)); x.stroke() }
  // the ring round the bell
  x.globalAlpha = 0.5; x.lineWidth = 6; x.strokeStyle = '#ffd23a'; for (const r of [1.5, 3]) { x.beginPath(); x.arc(at(BELL[0], FW), down(BELL[1]), r * 40, 0, 7); x.stroke() }
  for (let i = 0; i < 60; i++) { const v = Math.sin(i * 37.7) * 9999; const r = v - Math.floor(v); x.globalAlpha = 0.38; x.fillStyle = ['#3a9aff', '#ff5a3a', '#ffd23a', '#7ae08a'][i % 4]; x.beginPath(); x.arc((i * 97) % 1280, r * 840, 4 + ((i * 7) % 13), 0, 7); x.fill() }
  x.globalAlpha = 1
})
const emblem = (m: Mode) => painted(256, 256, (x) => { x.fillStyle = '#171b24'; x.fillRect(0, 0, 256, 256); x.translate(32, 32); x.scale(8, 8); x.strokeStyle = m.color; x.lineWidth = 1.4; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(new Path2D(m.d)) })
function Gate({ mode, x, z }: { mode: Mode; x: number; z: number }) {
  const veil = useRef<THREE.Mesh>(null)
  const map = useMemo(() => emblem(mode), [mode])
  const c = useMemo(() => new THREE.Color(mode.color), [mode])
  useFrame(({ clock }) => { if (veil.current) (veil.current.material as THREE.MeshBasicMaterial).opacity = 0.3 + Math.sin(clock.elapsedTime * 1.8 + x) * 0.07 })
  return (
    <group position={[x, 0, z - 0.7]}>
      <Solid rough={0.45} metal={0.25} build={() => [
        ...[-1, 1].flatMap((s) => [put(block(0.5, 3.2, 0.5, 0.06), '#343c4a', [s * 1.75, 1.6, 0]), put(block(0.62, 0.3, 0.62, 0.05), '#232a36', [s * 1.75, 0.15, 0]), put(block(0.12, 2.5, 0.06, 0.02), mode.color, [s * 1.75, 1.6, 0.27])]),
        put(block(4.3, 0.5, 0.6, 0.08), '#343c4a', [0, 3.3, 0]), put(block(1.7, 1.7, 0.2, 0.06), '#232a36', [0, 4.2, 0.02]), put(block(3, 0.06, 1.6, 0.02), '#232a36', [0, 0.03, 0.4]),
      ]} />
      <mesh position={[0, 4.2, 0.135]}><planeGeometry args={[1.5, 1.5]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>
      <mesh ref={veil} position={[0, 1.55, 0]}><planeGeometry args={[3, 3]} /><meshBasicMaterial color={c} transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>
      <Lit color={[c.r * 2.4, c.g * 2.4, c.b * 2.4]} build={() => [...[-1, 1].map((s) => bone('#fff', [s * 1.48, 0.05, 0.02], [s * 1.48, 3.03, 0.02], 0.025, 0.025)), bone('#fff', [-1.48, 3.03, 0.02], [1.48, 3.03, 0.02], 0.025, 0.025)]} />
    </group>
  )
}
const N = HALL.z - FD
const S = HALL.z + FD
const things = (): G[] => [
  // the slab it all floats on, and the way over from the storm
  put(block(FW * 2 + 0.8, 1.2, FD * 2 + 0.8, 0.2), '#2a3048', [0, -0.64, HALL.z]), put(block(HALL.door * 2 + 0.5, 0.5, 4.6, 0.08), '#39436a', [0, -0.27, 13.7]),
  ...[-1, 1].flatMap((s) => [put(block(0.18, 0.5, 4, 0.04), '#7f8ecb', [s * (HALL.door + 0.12), 0.2, 13.7])]),
  // north wall, with the gap you come through; the other sides low, so that you can see in
  ...Array.from({ length: 16 }, (_, i) => -15 + i * 2).filter((x) => Math.abs(x) > 2).map((x, i) => put(block(1.96, 2.6, 0.4, 0.04), i % 2 ? '#5a6484' : '#515a78', [x, 1.3, N - 0.2])),
  ...[-1, 1].flatMap((s) => Array.from({ length: 11 }, (_, i) => put(block(0.4, i % 2 ? 1 : 0.8, 1.86, 0.04), i % 2 ? '#5a6484' : '#515a78', [s * (FW + 0.15), 0.4, N + 1 + i * 1.95]))),
  ...Array.from({ length: 16 }, (_, i) => put(block(1.9, 0.34, 0.36, 0.04), i % 2 ? '#5a6484' : '#515a78', [-15 + i * 2, 0.17, S + 0.15])),
  // something to duck behind: stacks of boxes nobody has claimed
  ...COVER.flatMap(([x, z], i) => [put(block(1.05, 0.8, 0.8, 0.05), '#a87a48', [x - 0.56, 0.4, z]), put(block(1.05, 0.8, 0.8, 0.05), '#8f6438', [x + 0.56, 0.4, z]), put(block(0.8, 0.4, 0.64, 0.04), ['#d8644a', '#4a8ad8', '#4ab07a', '#d8a83a'][i], [x + (i % 2 ? 0.3 : -0.3), 1, z], 1, [0, 0.2 - i * 0.15, 0])]),
  // the bell on its frame
  ...[-1, 1].map((s) => bone('#8a5a34', [BELL[0] + s * 0.62, 0, BELL[1]], [BELL[0] + s * 0.42, 2.1, BELL[1]], 0.09, 0.07)), put(block(1.3, 0.14, 0.18, 0.03), '#6a4224', [BELL[0], 2.12, BELL[1]]),
  // by the gates: sandbags, a stack of notes, a drop box
  ...[0, 1, 2].flatMap((y) => Array.from({ length: 4 - y }, (_, i) => put(ball, ['#c4a878', '#b4976a', '#cdb488'][(i + y) % 3], [-9 + (i + y / 2) * 0.5, 0.15 + y * 0.25, N + 0.5], [0.3, 0.16, 0.24]))),
  ...Array.from({ length: 11 }, (_, i) => put(block(0.44, 0.1, 0.24, 0.012), i % 3 ? '#6aa870' : '#7cbc82', [7.8 + (i % 3) * 0.48, 0.06 + Math.floor(i / 3) * 0.11, N + 0.4 + ((i * 7) % 3) * 0.02], 1, [0, ((i * 5) % 7) * 0.04 - 0.1, 0])),
  put(block(0.9, 0.7, 0.9, 0.04), '#c8402e', [14.3, 0.35, N + 0.7]), put(block(0.94, 0.1, 0.94, 0.02), '#3a6ac8', [14.3, 0.66, N + 0.7]), put(prism(0.55, 0.66, 0.24, 10), '#3a4254', [-14.3, 0.12, N + 0.7]),
  // a valley on a table: one road, two pots, four towers no taller than a thumb
  put(block(2.4, 0.12, 1.4, 0.03), '#6a4630', [VALE[0], 0.78, VALE[1]]), ...[[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]].map(([a, b]) => put(block(0.12, 0.72, 0.12, 0.02), '#5a3a28', [VALE[0] + a, 0.36, VALE[1] + b])), put(block(2.2, 0.06, 1.2, 0.02), '#5f9a5a', [VALE[0], 0.86, VALE[1]]), put(block(2.16, 0.02, 0.28, 0.005), '#d0b084', [VALE[0], 0.9, VALE[1]]),
  ...[-1, 1].flatMap((s) => [put(prism(0.15, 0.12, 0.13, 12), '#d08840', [VALE[0] + s * 0.9, 0.97, VALE[1]]), put(torus(0.15, 0.015), s < 0 ? '#4aa8ff' : '#ff5a44', [VALE[0] + s * 0.9, 1.04, VALE[1]], 1, flat), ...[0.6, 0.3].flatMap((x) => [put(prism(0.05, 0.07, 0.24, 8), s < 0 ? '#4a6a8a' : '#8a3a2a', [VALE[0] + s * x, 1, VALE[1] - 0.17]), put(ball, '#ff5a2a', [VALE[0] + s * x, 1.15, VALE[1] - 0.17], 0.05)])]),
  ...Array.from({ length: 12 }, (_, i) => put(rock, i % 2 ? '#3f8a48' : '#4f9a52', [VALE[0] - 1 + (i % 6) * 0.4, 0.94, VALE[1] + (i < 6 ? -0.45 : 0.42)], [0.12, 0.11 + (i % 3) * 0.03, 0.1], [0, i, 0])),
  // a steel table laid out like a war
  put(block(2.4, 0.1, 1.4, 0.03), '#c4ccd4', [COOK[0], 0.82, COOK[1]]), put(block(2.2, 0.08, 1.2, 0.02), '#8a949e', [COOK[0], 0.28, COOK[1]]), ...[[-1.08, -0.58], [1.08, -0.58], [-1.08, 0.58], [1.08, 0.58]].map(([a, b]) => put(prism(0.045, 0.045, 0.82, 8), '#8a949e', [COOK[0] + a, 0.41, COOK[1] + b])),
  ...[-1, 1].flatMap((s) => [put(prism(0.24, 0.2, 0.2, 14), '#d08840', [COOK[0] + s * 0.82, 0.98, COOK[1]]), put(prism(0.21, 0.21, 0.02, 14), s < 0 ? '#f4e4c4' : '#e8482a', [COOK[0] + s * 0.82, 1.09, COOK[1]]), put(prism(0.01, 0.01, 0.4, 5), '#3a3028', [COOK[0] + s * 0.82, 1.2, COOK[1] - 0.2]), put(block(0.2, 0.12, 0.012, 0.004), s < 0 ? '#2f78c8' : '#c8402e', [COOK[0] + s * 0.72, 1.33, COOK[1] - 0.2]), ...[0, 1, 2, 3].map((i) => put(i % 2 ? ball : block(1, 1, 1, 0.1), i % 2 ? '#fff2dc' : '#f2dfa8', [COOK[0] + s * (0.42 - (i >> 1) * 0.16), 0.93, COOK[1] - 0.24 + (i % 2) * 0.42], 0.1))]),
  // the freezer, lid up, and a light coming from a good deal further down than it should
  put(block(1.7, 0.86, 1.1, 0.06), '#e6eef4', [CHILL[0], 0.43, CHILL[1]]), put(block(1.72, 0.08, 0.06, 0.02), '#4a9ad8', [CHILL[0], 0.6, CHILL[1] - 0.55]), put(block(1.4, 0.02, 0.82, 0.005), '#06121e', [CHILL[0], 0.87, CHILL[1]]), put(block(1.7, 0.08, 1.1, 0.03), '#d4e2ec', [CHILL[0], 1.36, CHILL[1] + 0.58], 1, [1.2, 0, 0]), ...[-0.2, 0.2].map((x) => put(prism(0.025, 0.025, 0.5, 6), '#ffb03a', [CHILL[0] + x, 1.02, CHILL[1] - 0.2])), ...[0.9, 1.1, 1.24].map((y) => put(block(0.4, 0.035, 0.035, 0.01), '#ffb03a', [CHILL[0], y, CHILL[1] - 0.2])),
  // a tub of water, a chequered raft on it, a few people the size of a thumb, two fish
  put(prism(0.95, 0.8, 0.86, 18), '#7a5236', [TUB[0], 0.43, TUB[1]]), put(torus(0.93, 0.05), '#c8a060', [TUB[0], 0.86, TUB[1]], 1, flat), put(prism(0.88, 0.88, 0.02, 18), '#2f8a8a', [TUB[0], 0.86, TUB[1]]),
  ...Array.from({ length: 16 }, (_, i) => put(block(0.24, 0.05, 0.24, 0.01), (i + (i >> 2)) % 2 ? '#a0c8b0' : '#d6a08c', [TUB[0] - 0.375 + (i % 4) * 0.25, 0.91, TUB[1] - 0.375 + (i >> 2) * 0.25])),
  ...[[-0.37, -0.12, '#3a8ae8'], [0.13, 0.13, '#ffd23a'], [0.38, -0.37, '#e85a4a'], [-0.12, 0.38, '#6ae07a']].flatMap(([x, z, c]) => [put(prism(0.05, 0.08, 0.14, 8), c as string, [TUB[0] + (x as number), 1, TUB[1] + (z as number)]), put(ball, '#fff0dc', [TUB[0] + (x as number), 1.11, TUB[1] + (z as number)], 0.055)]),
  ...[[0.7, 0.2], [-0.66, -0.3]].map(([x, z]) => put(ball, '#ff8a3a', [TUB[0] + x, 0.88, TUB[1] + z], [0.05, 0.03, 0.12])),
  // a round table, a pot on it with a line down the middle, plates, stools
  put(prism(0.95, 0.95, 0.09, 20), '#8a5230', [POT[0], 0.78, POT[1]]), put(prism(0.13, 0.4, 0.74, 10), '#5a3420', [POT[0], 0.38, POT[1]]), put(prism(0.44, 0.33, 0.26, 18), '#d08840', [POT[0], 0.95, POT[1]]), put(torus(0.44, 0.03), '#f0b060', [POT[0], 1.08, POT[1]], 1, flat), put(prism(0.4, 0.4, 0.02, 18), '#e8402a', [POT[0], 1.055, POT[1]]), put(block(0.4, 0.03, 0.72, 0.01), '#fff0c8', [POT[0] + 0.19, 1.06, POT[1]], [0.85, 1, 0.82]), put(block(0.03, 0.09, 0.82, 0.01), '#f0b060', [POT[0], 1.07, POT[1]]),
  ...[0, 1, 2, 3, 4].flatMap((i) => { const a = i * 1.257 + 0.4; const [sx, sz] = [Math.sin(a), Math.cos(a)]; return [put(prism(0.17, 0.12, 0.04, 14), '#f4f6fa', [POT[0] + sx * 0.7, 0.85, POT[1] + sz * 0.7]), put(prism(0.1, 0.1, 0.05, 8), ['#e85a4a', '#6ab04a', '#fbf2e4', '#f2dfa8', '#c08aff'][i], [POT[0] + sx * 0.7, 0.89, POT[1] + sz * 0.7]), put(prism(0.24, 0.2, 0.42, 12), '#c8322c', [POT[0] + sx * 1.35, 0.21, POT[1] + sz * 1.35])] }),
  // the row of people you could be instead
  ...STANDINS.map(({ x, z }) => put(prism(0.55, 0.62, 0.14, 12), '#343c58', [x, 0.07, z])),
]
const bell = (): G[] => [put(prism(0.16, 0.34, 0.44, 10), '#e8b83a', [0, -0.36, 0]), put(torus(0.34, 0.05), '#c8922a', [0, -0.57, 0], 1, flat), put(ball, '#8a5a1a', [0, -0.62, 0], 0.08)]
export default function Hall({ game, range }: { game: Game; range: Range }) {
  const map = useMemo(floor, [])
  return (
    <>
      <mesh rotation={flat} position={[0, 0.002, HALL.z]} receiveShadow><planeGeometry args={[FW * 2, FD * 2]} /><meshStandardMaterial map={map} roughness={0.8} /></mesh>
      <Solid rough={0.75} build={things} />
      {GATES.map(([id, x, z]) => <Gate key={id} mode={MODES[id]} x={x} z={z} />)}
      <Racks />
      <Spin f={(g, t) => { g.position.set(BELL[0], 2.05, BELL[1]); g.rotation.x = range.on ? Math.sin(t * 9) * 0.12 : Math.sin(t * 1.2) * 0.02 }}><Solid metal={0.4} rough={0.4} build={bell} /></Spin>
      {STANDINS.map(({ hero, x, z }) => <Hero key={hero} id={hero} pose={(g, t) => { g.visible = Math.abs(game.z - z) < 24; g.position.set(x, 0.14, z); g.rotation.y = PI + Math.sin(t * 0.5 + x) * 0.12; return { pace: 0 } }} />)}
      {/* somebody small in a capsule by the first gate; a pan, turning, by the last */}
      <Spin f={(g, t) => { g.position.set(-14.3, 0.5 + Math.sin(t * 2) * 0.05, N + 0.7); g.rotation.y = t }}><group scale={0.62}><Hero id="nova" pose={(g) => { g.position.set(0, 0, 0); return { pace: 0 } }} /></group></Spin>
      <Spin f={(g, t) => { g.position.set(14.3, 1.4 + Math.sin(t * 1.6) * 0.06, N + 0.7); g.rotation.y = t * 0.9 }}><group scale={2}><Weapon kit="pan" bare /></group></Spin>
      <Lit color={[0.9, 1.1, 2.4]} build={() => [...[-1, 1].flatMap((s) => [put(block(0.05, 0.05, FD * 2, 0.01), '#fff', [s * (FW - 0.06), 0.06, HALL.z]), put(block(0.06, 0.04, 4, 0.01), '#fff', [s * (HALL.door + 0.12), 0.47, 13.7])])]} />
      <pointLight position={[0, 3.4, 25.5]} color="#ffd8a0" intensity={46} distance={15} />
      <pointLight position={[-12, 3, 25]} color="#7ab0ff" intensity={30} distance={12} />
      <pointLight position={[12, 3, 25]} color="#ff9ac0" intensity={30} distance={12} />
    </>
  )
}
