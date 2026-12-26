import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Game } from '../game'
import { Hero } from '../Hero'
import { ball, block, bone, prism, rock, torus } from '../shape'
import { ARMS_IDS } from '../war/arms'
import { WORN } from '../war/guns'
import { type Mode, MODES } from '../war/modes'
import { Weapon } from '../war/Weapon'
import { GATES } from '../war/yard'
import { flat, type G, Lit, painted, put, Solid, Spin } from './shared'

/** The hall in front of the paint yards. Nobody shoots here: four gates, and in front of each a hint of what it is about. */
const PI = Math.PI
const floor = () => painted(1120, 800, (x) => {
  const at = (v: number, h: number) => (v + h) * 40
  x.fillStyle = '#5a6270'; x.fillRect(0, 0, 1120, 800)
  for (let i = 0; i < 14; i++) for (let k = 0; k < 10; k++) { x.fillStyle = (i + k) % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; x.fillRect(i * 80, k * 80, 80, 80) }
  // a lane from where you come in to each of the gates, in its own colour
  x.lineWidth = 26; x.lineCap = 'round'; x.lineJoin = 'round'
  for (const [id, gx, gz] of GATES) { x.strokeStyle = MODES[id].color; x.globalAlpha = 0.55; x.beginPath(); x.moveTo(at(gx * 0.12, 14), at(4.4, 10)); x.lineTo(at(gx * 0.45, 14), at(2.4, 10)); x.lineTo(at(gx, 14), at(-1.4, 10)); x.lineTo(at(gx, 14), at(gz + 0.4, 10)); x.stroke() }
  x.globalAlpha = 1
  for (let i = 0; i < 46; i++) { const v = Math.sin(i * 37.7) * 9999; const r = v - Math.floor(v); x.globalAlpha = 0.4; x.fillStyle = ['#3a9aff', '#ff5a3a', '#ffd23a', '#7ae08a'][i % 4]; x.beginPath(); x.arc((i * 97) % 1120, r * 800, 4 + ((i * 7) % 12), 0, 7); x.fill() }
  x.globalAlpha = 1
})
const heaven = () => painted(16, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#4f8fd0'); g.addColorStop(0.36, '#a4cbe6'); g.addColorStop(0.5, '#f4dcb4'); g.addColorStop(1, '#d8b88c'); x.fillStyle = g; x.fillRect(0, 0, 16, 256) })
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
const things = (): G[] => [
  // two walls of racks, a counter, the back of the hall
  ...[-1, 1].flatMap((s) => [put(block(0.5, 2.6, 6, 0.05), '#3a4250', [s * 13, 1.3, 2.6]), put(block(1, 0.12, 6, 0.03), '#6a5038', [s * 12.5, 0.75, 2.6]), ...[0.2, 5].map((k) => put(block(0.9, 0.75, 0.12, 0.02), '#4a3828', [s * 12.5, 0.37, k]))]),
  put(block(3, 0.9, 1, 0.05), '#4a5262', [0, 0.45, 0.4]), put(block(3.2, 0.1, 1.2, 0.03), '#a87a48', [0, 0.95, 0.4]),
  ...Array.from({ length: 15 }, (_, i) => put(block(1.96, 3.4, 0.4, 0.04), i % 2 ? '#8a7a62' : '#7c6c56', [-14 + i * 2, 1.7, -10.2])),
  ...[-1, 1].flatMap((s) => Array.from({ length: 10 }, (_, i) => put(block(0.4, 2.2 - (i > 7 ? 1 : 0), 1.96, 0.04), i % 2 ? '#8a7a62' : '#7c6c56', [s * 14.2, 1.1, -9.2 + i * 2]))),
  // sandbags by the second, a stack of notes by the third
  ...[0, 1, 2].flatMap((y) => Array.from({ length: 4 - y }, (_, i) => put(ball, ['#c4a878', '#b4976a', '#cdb488'][(i + y) % 3], [-5.9 + (i + y / 2) * 0.5, 0.15 + y * 0.25, -5.4], [0.3, 0.16, 0.24]))),
  ...Array.from({ length: 11 }, (_, i) => put(block(0.44, 0.1, 0.24, 0.012), i % 3 ? '#6aa870' : '#7cbc82', [5.6 + (i % 3) * 0.48, 0.06 + Math.floor(i / 3) * 0.11, -5.2 + ((i * 7) % 3) * 0.02], 1, [0, ((i * 5) % 7) * 0.04 - 0.1, 0])),
  put(block(0.9, 0.7, 0.9, 0.04), '#c8402e', [12.4, 0.35, -5.6]), put(block(0.94, 0.1, 0.94, 0.02), '#3a6ac8', [12.4, 0.66, -5.6]),
  put(prism(0.55, 0.66, 0.24, 10), '#3a4254', [-12.4, 0.12, -5.6]),
  // a hill or two, for the sky to stand on
  ...Array.from({ length: 18 }, (_, i) => put(rock, ['#c8a884', '#b89478', '#8fa870'][i % 3], [Math.cos((i / 18) * PI * 2) * 34, -1, Math.sin((i / 18) * PI * 2) * 30], [8, 4 + ((i * 7) % 5), 8], [0, i, 0])),
]
export default function Hall({ game }: { game: Game }) {
  const [map, sky] = useMemo(() => [floor(), heaven()], [])
  const guns = ARMS_IDS.filter((a) => a !== 'fist')
  return (
    <>
      <mesh><sphereGeometry args={[60, 24, 16]} /><meshBasicMaterial map={sky} side={THREE.BackSide} toneMapped={false} fog={false} /></mesh>
      <mesh rotation={flat} position={[0, -0.03, 0]}><circleGeometry args={[52, 32]} /><meshLambertMaterial color="#b89a74" /></mesh>
      <mesh rotation={flat} receiveShadow><planeGeometry args={[28, 20]} /><meshStandardMaterial map={map} roughness={0.85} /></mesh>
      <Solid rough={0.75} build={things} />
      {GATES.map(([id, x, z]) => <Gate key={id} mode={MODES[id]} x={x} z={z} />)}
      {guns.map((a, i) => { const s = i % 2 ? 1 : -1; return <group key={a} position={[s * 12.72, 1.35 + (Math.floor(i / 2) % 2) * 0.55, 0.4 + Math.floor(i / 2) * 1.05]} rotation={[0, 0, 0]} scale={1.35}><Weapon kit={a} bare /></group> })}
      <group position={[0, 1.08, 0.4]} rotation={[0, PI / 2, PI / 2]} scale={1.5}><Weapon kit="rifle" bare /></group>
      <group position={[-1, 1.26, 0.4]}><Solid build={() => WORN.helm('#ffb02a')} /></group>
      {/* somebody small in a capsule by the first gate; a pan, turning, by the last */}
      <Spin f={(g, t) => { g.position.set(-12.4, 0.5 + Math.sin(t * 2) * 0.05, -5.6); g.rotation.y = t }}><group scale={0.62}><Hero id="nova" pose={(g) => { g.position.set(0, 0, 0); return { pace: 0 } }} /></group><mesh position={[0, 0.42, 0]} scale={[0.5, 0.64, 0.5]} geometry={ball}><meshBasicMaterial color="#ffe0a0" transparent opacity={0.2} depthWrite={false} /></mesh></Spin>
      <Spin f={(g, t) => { g.position.set(12.4, 1.5 + Math.sin(t * 1.6) * 0.06, -5.6); g.rotation.y = t * 0.9 }}><group scale={2}><Weapon kit="pan" bare /></group></Spin>
      <Lit color={[1.4, 1.2, 0.8]} build={() => [put(torus(0.62, 0.02), '#fff', [-12.4, 0.26, -5.6], 1, flat), put(torus(0.8, 0.03), '#fff', [-6, 0.05, 7.6], 1, flat)]} />
      {game.war ? null : <pointLight position={[0, 4, -5]} color="#ffd8a0" intensity={14} distance={12} />}
    </>
  )
}
