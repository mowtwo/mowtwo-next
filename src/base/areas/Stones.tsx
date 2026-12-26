import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { air } from '../air'
import { DONE, WAKE } from '../fall'
import type { Game } from '../game'
import { block, bone, hull, pair, plate, prism, rock, solid, star } from '../shape'
import { ball, flat, type G, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'
import { MOOR, RING } from '../stones'

/**
 * South of the table, over a bridge of cards: a ring of standing stones. Some say it was a calendar.
 * It is a telephone, and it is still connected. Whatever it reaches answers with a stone.
 */
const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 78.3 + 11.1) * 43758.5453; return v - Math.floor(v) }
const S = ['#8f93a6', '#7d8196', '#a3a6b6']
const ease = (x: number, a: number, b: number) => THREE.MathUtils.smoothstep(x, a, b)

/** a slab nobody cut twice the same */
const slab = (w: number, h: number, d: number, i: number): G => {
  const j = (k: number) => 0.86 + rnd(i * 13 + k) * 0.24
  return solid([-1, 1].flatMap((x) => [-1, 1].flatMap((z): V3[] => [[x * w * 0.5 * j(x + z + 3), 0, z * d * 0.5], [x * w * 0.52 * j(x * 2 + z + 7), h * 0.55, z * d * 0.5 * j(z + 9)], [x * w * 0.42 * j(x + z * 2 + 12), h * (0.96 + rnd(i + x) * 0.05), z * d * 0.42]])))
}
const stones = (): G[] => [
  ...RING.map((s, i) => s.down ? put(slab(1.05, 2.7, 0.62, i), S[i % 3], [s.x, 0.32, s.z], 1, [PI / 2, s.a + 0.7, 0]) : put(slab(1.05, 2.9, 0.62, i), S[i % 3], [s.x, 0, s.z], 1, [0, s.a, 0])),
  ...RING.flatMap((s, i) => { const n = RING[(i + 1) % RING.length]; if (s.down || n.down || i % 4 === 3) return []; const [x, z] = [(s.x + n.x) / 2, (s.z + n.z) / 2]; return [put(block(Math.hypot(n.x - s.x, n.z - s.z) + 0.8, 0.46, 0.66, 0.09), S[(i + 1) % 3], [x, 3.08, z], 1, [0, Math.atan2(x - MOOR.x, z - MOOR.z), 0])] }),
  // the slab in the middle, and what earlier callers left
  put(prism(1.5, 1.75, 0.22, 10), S[1], [MOOR.x, 0.11, MOOR.z]), put(prism(1.15, 1.25, 0.12, 10), S[2], [MOOR.x, 0.27, MOOR.z]),
]
const moor = (): G[] => [
  put(hull([[10.6, 0, 8.4], [10.6, 0, -8.4], [8.4, 0, 9.6], [8.4, 0, -9.6], [6, -3.4, 6], [6, -3.4, -6], [2, -5.6, 1]]), '#3d4a4a', [MOOR.x, -0.03, MOOR.z]),
  // big rocks at the corners, small ones about
  ...[-1, 1].flatMap((a) => [-1, 1].map((b, k) => put(rock, S[k], [a * 9.9, 0.3, MOOR.z + b * 8.4], [1.7, 1.3 + k * 0.5, 1.5], [0, a + b, 0]))),
  ...Array.from({ length: 22 }, (_, i) => { const a = i * 2.4; const r = 7.4 + rnd(i) * 1.4; return put(rock, S[i % 3], [Math.cos(a) * r * 1.1, 0.04, MOOR.z + Math.sin(a) * r * 0.95], 0.1 + rnd(i + 4) * 0.16) }),
  // tufts of heather
  ...Array.from({ length: 60 }, (_, i) => { const a = i * 1.93; const r = 6.9 + rnd(i + 30) * 2.4; const [x, z] = [Math.cos(a) * r * 1.1, MOOR.z + Math.sin(a) * r * 0.98]; return put(solid([[-0.1, 0, 0], [0.1, 0, 0], [0, 0, 0.1], [0, 0, -0.1], [(rnd(i) - 0.5) * 0.2, 0.3 + rnd(i + 2) * 0.25, 0]]), ['#6f5a8a', '#4f6b5a', '#8a6a94'][i % 3], [x, 0, z]) }),
  // the bridge: cards somebody laid end to end
  ...Array.from({ length: 5 }, (_, i) => put(block(3.3, 0.07, 1.06, 0.03), i % 2 ? '#7a1f1c' : '#efe6d2', [Math.sin(i * 2) * 0.06, -0.035, 7.75 + i * 1.04], 1, [0, Math.sin(i * 3) * 0.02, 0])), ...pair((s) => [bone('#c98f45', [s * 1.75, 0.34, 7.2], [s * 1.75, 0.34, 12], 0.035, 0.035), ...[7.3, 9.6, 11.9].map((z) => put(prism(0.07, 0.09, 0.5, 6), '#c98f45', [s * 1.75, 0.2, z]))]),
]
const ground = () => painted(1060, 960, (x) => {
  const g = x.createRadialGradient(530, 480, 60, 530, 480, 620); g.addColorStop(0, '#56665e'); g.addColorStop(0.55, '#46564f'); g.addColorStop(1, '#37433f'); x.fillStyle = g; x.fillRect(0, 0, 1060, 960)
  for (let i = 0; i < 420; i++) { x.fillStyle = i % 2 ? 'rgba(150,175,140,.09)' : 'rgba(18,24,34,.12)'; x.beginPath(); x.ellipse(rnd(i) * 1060, rnd(i + 500) * 960, 14 + rnd(i + 9) * 36, 8 + rnd(i + 7) * 16, rnd(i) * 3, 0, 7); x.fill() }
  x.strokeStyle = 'rgba(190,200,215,.35)'; for (const [r, w] of [[318, 4], [240, 2]]) { x.lineWidth = w; x.beginPath(); x.arc(530, 480, r, 0, 7); x.stroke() }
  // three rings and a dial, if you look at it that way
  x.fillStyle = 'rgba(190,200,215,.4)'; for (let i = 0; i < 30; i++) { const a = (i * PI) / 15; x.beginPath(); x.arc(530 + Math.cos(a) * 280, 480 + Math.sin(a) * 280, i % 3 ? 4 : 9, 0, 7); x.fill() }
})

/** marks on the stones: they light one after another, the way a phone rings */
function Marks({ game }: { game: Game }) {
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const signs = useMemo(() => [[[-0.12, 0.2], [0.12, 0.2], [0, -0.2]], star(0.2, 0.09, 4), [[-0.05, 0.24], [0.05, 0.24], [0.05, -0.24], [-0.05, -0.24]], [[0, 0.2], [0.18, 0], [0, -0.2], [-0.18, 0]], star(0.2, 0.12, 6)].map((p) => plate(p as [number, number][], 0.02, 0.003)), [])
  useFrame(() => {
    const p = game.fall ? air.t - game.fall.t : 1e3
    refs.current.forEach((m, i) => { if (!m) return; const on = p < DONE ? ease(p, (i / RING.length) * WAKE, (i / RING.length) * WAKE + 0.12) * (1 - ease(p, DONE - 1, DONE)) : 0; const k = 0.22 + 0.1 * Math.sin(air.t * 1.4 + i) + on * 2.6; (m.material as THREE.MeshBasicMaterial).color.setRGB(k * 0.45, k * 0.95, k * 1.15) })
  })
  return <>{RING.map((s, i) => !s.down && <mesh key={i} ref={(o) => void (refs.current[i] = o)} geometry={signs[i % signs.length]} position={[s.x - Math.sin(s.a) * 0.33, 1.75, s.z - Math.cos(s.a) * 0.33]} rotation={[0, s.a + PI, 0]}><meshBasicMaterial toneMapped={false} /></mesh>)}</>
}
export default function Stones({ game }: { game: Game }) {
  const map = useMemo(ground, [])
  return (
    <>
      <Solid rough={0.95} build={moor} />
      <mesh rotation={flat} position={[MOOR.x, 0.002, MOOR.z]} receiveShadow><planeGeometry args={[19.6, 18]} /><meshStandardMaterial map={map} roughness={0.95} /></mesh>
      <Solid rough={0.92} build={stones} />
      <Lit color={[0.5, 1.1, 1.4]} build={() => [put(torus(0.86, 0.022), '#fff', [MOOR.x, 0.335, MOOR.z], 1, flat)]} />
      <Marks game={game} />
      {/* fireflies that have learned to keep out of the way */}
      {Array.from({ length: 9 }, (_, i) => <Spin key={i} f={(g, t) => { const a = i * 0.7 + t * 0.12; g.position.set(MOOR.x + Math.cos(a) * (6.6 + Math.sin(i) * 1.4), 0.7 + Math.sin(t * 0.8 + i * 2) * 0.35, MOOR.z + Math.sin(a) * (6.6 + Math.cos(i) * 1.4)) }}><mesh geometry={ball} scale={0.035}><meshBasicMaterial color={[1.6, 2, 0.8]} toneMapped={false} /></mesh></Spin>)}
    </>
  )
}
