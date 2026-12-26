import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { MARKS } from '../city'
import { FORMS } from '../forms'
import type { FormId, Game } from '../game'
import { Hero } from '../Hero'
import { block, bone, hull, pair, plate, prism, rock, solid, star } from '../shape'
import League from './League'
import { ball, box, flat, type G, Gate, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
const W = 14
const D = 10

/** wet streets: a road across, a lane on the left, a model town, a quarry on the right */
const ground = () =>
  painted(1400, 1000, (x) => {
    const P = 50
    const at = (a: number, b: number): [number, number] => [(a + W) * P, (b + D) * P]
    const area = (x0: number, z0: number, x1: number, z1: number, s: string) => { x.fillStyle = s; x.fillRect(...at(x0, z0), (x1 - x0) * P, (z1 - z0) * P) }
    area(-W, -D, W, D, '#3c4260')
    area(-W, -D, -4.6, 1.2, '#4a4a68')
    area(-4.2, -D, 4.2, 0.9, '#58719a')
    area(4.6, -D, W, 1.2, '#b08a62')
    area(-W, 4.8, W, D, '#4c5274')
    area(-W, 1.6, W, 4.4, '#262b40')
    x.strokeStyle = 'rgba(20,24,44,.45)'
    x.lineWidth = 2
    for (let i = -14; i < -4; i += 0.9) { x.beginPath(); x.moveTo(...at(i, -D)); x.lineTo(...at(i, 1.2)); x.stroke() }
    for (let k = -10; k < 1; k += 0.9) { x.beginPath(); x.moveTo(...at(-W, k)); x.lineTo(...at(-4.6, k)); x.stroke() }
    for (let i = -14; i < 14; i += 1.2) { x.beginPath(); x.moveTo(...at(i, 4.8)); x.lineTo(...at(i, D)); x.stroke() }
    // the model town's own little streets
    for (let i = -3; i <= 3; i += 1.5) area(i - 0.13, -D, i + 0.13, 0.4, '#3a4c70')
    for (let k = -8.5; k < 0; k += 1.7) area(-4.2, k - 0.13, 4.2, k + 0.13, '#3a4c70')
    for (let i = 0; i < 260; i++) { const [a, b] = [4.8 + rnd(i) * 9, -10 + rnd(i + 0.4) * 11]; x.fillStyle = i % 2 ? 'rgba(80,54,36,.3)' : 'rgba(228,190,140,.3)'; x.beginPath(); x.ellipse(...at(a, b), 3 + rnd(i) * 13, 2 + rnd(i) * 6, i, 0, 7); x.fill() }
    // road paint
    x.fillStyle = '#d9deee'
    for (let i = -13.6; i < 14; i += 1.6) if (Math.abs(i + 0.4) > 2.2) x.fillRect(...at(i, 2.96), 0.8 * P, 5)
    for (let i = -1.65; i < 1.6; i += 0.6) x.fillRect(...at(i, 1.8), 0.34 * P, 2.4 * P)
    // puddles hold the neon
    for (const [a, b, r, s] of [[-8, 0.2, 1.1, '#e05a9a'], [-5.6, 3.6, 0.9, '#ff9a5a'], [3.4, 6.4, 1, '#5ad0ff'], [-9.4, 6.2, 1.3, '#8a6aff'], [10.4, 3.4, 0.9, '#5affc0']] as [number, number, number, string][]) { const [u, v] = at(a, b); const g = x.createRadialGradient(u, v, 2, u, v, r * P); g.addColorStop(0, s); g.addColorStop(0.7, s + '66'); g.addColorStop(1, s + '00'); x.fillStyle = g; x.beginPath(); x.ellipse(u, v, r * P, r * P * 0.42, 0.2, 0, 7); x.fill() }
    for (const [a, b] of MARKS.map((m) => [m.x, m.z])) { x.strokeStyle = 'rgba(255,250,235,.85)'; x.lineWidth = 5; x.beginPath(); x.arc(...at(a, b), 0.52 * P, 0, 7); x.stroke() }
  })
/** the skyline behind: dark blocks and their windows */
const TOWERS = Array.from({ length: 30 }, (_, i) => {
  const row = i % 2
  const x = -25 + i * 1.75
  return { x, z: -13.4 - row * 4.6 - rnd(i) * 1.5, w: 1.9 + rnd(i + 3) * 1.3, h: 3 + rnd(i + 7) * 5 + row * 3.4, d: 2 }
})
const skyline = (): G[] => [
  ...TOWERS.flatMap((b, i) => [put(box, ['#252b4c', '#2c3158', '#20264a'][i % 3], [b.x, b.h / 2 - 1, b.z], [b.w, b.h, b.d]), ...(i % 4 === 0 ? [put(prism(0.03, 0.06, 1.6, 6), '#39406a', [b.x, b.h - 0.3, b.z])] : [])]),
  // the slab all this stands on
  put(block(W * 2 + 0.4, 1, D * 2 + 0.4), '#2a2f4a', [0, -0.52, 0]),
  // kerbs, and what keeps the three plots apart
  put(block(9.2, 0.12, 0.2), '#8a92b4', [-9.3, 0.06, 1.35]), put(block(8.4, 0.12, 0.2), '#8a92b4', [0, 0.06, 1.05]), put(block(9.2, 0.12, 0.2), '#8a92b4', [9.3, 0.06, 1.35]), put(block(12.4, 0.12, 0.2), '#8a92b4', [-7.7, 0.06, 4.65]), put(block(12.4, 0.12, 0.2), '#8a92b4', [7.7, 0.06, 4.65]),
  ...[-4.4, 4.4].flatMap((x) => [put(block(0.22, 0.9, 7.8), '#4a5278', [x, 0.45, -5.6]), ...[-9, -6.4, -3.8, -1.7].map((z) => put(block(0.36, 1.2, 0.36), '#5f689a', [x, 0.6, z]))]),
]
const windows = (which: number): G[] => TOWERS.flatMap((b, i) => Array.from({ length: Math.floor(b.h * 1.6) * 3 }, (_, k) => [k % 3, Math.floor(k / 3), rnd(i * 31 + k)] as const).filter(([, , r]) => r > 0.62 && (r > 0.86 ? 1 : 0) === which).map(([c, y]) => put(box, '#fff', [b.x + (c - 1) * b.w * 0.27, 0.1 + y * 0.6, b.z + 1.01], [b.w * 0.15, 0.2, 0.02])))

/** left: a coffee shop that is never open, a motorbike, a belt on a stand */
const lane = (): G[] => [
  put(block(6.4, 3, 2.4), '#5c4a5e', [-9.6, 1.5, -8]), put(block(6.7, 0.24, 2.8), '#3a3048', [-9.6, 3.1, -7.95]), put(block(1, 1.9, 0.12), '#7a4a34', [-7.4, 0.95, -6.76]), put(block(2.7, 1.3, 0.1), '#1d2036', [-10.4, 1.35, -6.78]), ...[-11.75, -10.4, -9.05].map((x) => put(block(0.09, 1.4, 0.14), '#7a4a34', [x, 1.35, -6.74])), ...Array.from({ length: 7 }, (_, i) => put(plate([[-0.42, 0], [0.42, 0], [0.42, -0.14], [0, -0.26], [-0.42, -0.14]], 0.03), i % 2 ? '#f1e6d4' : '#b8433a', [-12 + i * 0.84, 2.35, -6.25], 1, [-0.6, 0, 0])),
  // crates, cans, a lamp that flickers
  put(block(0.7, 0.6, 0.7), '#8a6a44', [-12.9, 0.3, -5.6]), put(block(0.55, 0.5, 0.55), '#77593a', [-12.8, 0.85, -5.6], 1, [0, 0.4, 0]), put(prism(0.3, 0.28, 0.75, 8), '#5b668f', [-5.4, 0.38, -7.2]), put(prism(0.05, 0.09, 3.3, 6), '#39406a', [-5.4, 1.65, 0.3]), put(block(0.9, 0.09, 0.16), '#39406a', [-5.75, 3.28, 0.3]),
  // the stand
  put(prism(0.5, 0.62, 0.3, 8), '#39406a', [-7.4, 0.15, -2.8]), put(prism(0.16, 0.3, 0.7, 8), '#5f689a', [-7.4, 0.62, -2.8]), put(prism(0.42, 0.3, 0.12, 8), '#8a92b4', [-7.4, 1, -2.8]),
]
const bike = (): G[] => [
  ...[0.72, -0.72].flatMap((z) => [put(torus(0.33, 0.085), '#1b1d2b', [0, 0.38, z], 1, [0, PI / 2, 0]), put(prism(0.17, 0.17, 0.1, 8), '#c8d0e0', [0, 0.38, z], 1, [0, 0, PI / 2])]),
  put(hull([[0.13, 0.95, 0.3], [0.17, 0.75, 0.42], [0.15, 0.62, -0.1], [0.12, 0.92, -0.2], [0.1, 0.55, 0.3]]), '#2f7a52'), put(hull([[0.13, 0.88, -0.2], [0.14, 0.75, -0.2], [0.11, 0.98, -0.85], [0.1, 0.84, -0.8]]), '#1b1d2b'), put(hull([[0.16, 1.1, 0.52], [0.2, 0.78, 0.62], [0.08, 0.8, 0.88], [0.1, 1.2, 0.4]]), '#3a9666'), put(block(0.24, 0.34, 0.5), '#5b668f', [0, 0.48, 0]), ...pair((s) => [bone('#c8d0e0', [s * 0.09, 0.4, 0.72], [s * 0.11, 1, 0.42], 0.03, 0.03), bone('#1b1d2b', [s * 0.08, 1.05, 0.4], [s * 0.34, 1.12, 0.26], 0.03, 0.03), put(prism(0.05, 0.065, 0.7, 6), '#c8d0e0', [s * 0.16, 0.32, -0.55], 1, [PI / 2 - 0.12, 0, 0]), put(solid([[s * 0.06, 1.15, 0.6], [s * 0.12, 1.12, 0.55], [s * 0.08, 1.1, 0.66], [s * 0.2, 1.42, 0.5]]), '#f2b632')]), bone('#5b668f', [0.05, 0.35, -0.05], [0.22, 0, -0.15], 0.025, 0.025),
]
const belt = (): G[] => [put(torus(0.36, 0.05), '#2a2f52', [0, 0, 0], 1, flat), put(prism(0.19, 0.19, 0.12, 8), '#c8d0e0', [0, 0, 0.36], 1, [PI / 2, 0, 0]), ...pair((s) => [put(block(0.1, 0.15, 0.1), '#c0342c', [s * 0.25, 0, 0.3], 1, [0, s * 0.7, 0])])]

/** middle: a town for somebody forty metres tall, at one to twenty-five */
const HOUSES = Array.from({ length: 24 }, (_, i) => { const [c, r] = [i % 4, Math.floor(i / 4)]; const [x, z] = [(c - 1.5) * 1.5 * (4 / 3) + (rnd(i) - 0.5) * 0.3, -9.2 + r * 1.42]; return { x, z, w: 0.75 + rnd(i + 2) * 0.35, h: 0.4 + rnd(i + 5) * (r < 2 ? 1.5 : r < 4 ? 0.9 : 0.45), i } }).filter((h) => Math.hypot(h.x - 1.9, h.z + 5.4) > 1.25 && Math.hypot(h.x + 1.9, h.z + 5) > 1)
const town = (): G[] => [
  ...HOUSES.flatMap(({ x, z, w, h, i }) => [put(block(w, h, 0.8, 0.02), ['#c4cbe4', '#e0c8b0', '#9fb0d4', '#d4a8a0'][i % 4], [x, h / 2, z]), put(block(w * 0.5, 0.12, 0.3), '#6a749c', [x, h + 0.06, z]), ...Array.from({ length: Math.floor(h / 0.24) }, (_, k) => put(box, '#46507c', [x, 0.16 + k * 0.24, z + 0.405], [w * 0.78, 0.09, 0.01]))]),
  // a radio tower, a bit of elevated track
  ...pair((s) => [bone('#e0522c', [-3.3 + s * 0.32, 0, -7.3], [-3.3, 2.7, -7.3], 0.035, 0.02), bone('#e0522c', [-3.3, 0, -7.3 + s * 0.32], [-3.3, 2.7, -7.3], 0.035, 0.02)]), put(block(0.5, 0.06, 0.5), '#f1e6d4', [-3.3, 1.1, -7.3]), put(block(7.6, 0.09, 0.3), '#8a92b4', [0, 0.52, -2.35]), ...[-3.4, -1.7, 0, 1.7, 3.4].map((x) => put(block(0.12, 0.5, 0.2), '#8a92b4', [x, 0.25, -2.35])),
  // where the light is kept
  put(prism(0.36, 0.46, 0.62, 8), '#39406a', [0, 0.31, -0.55]), put(prism(0.4, 0.36, 0.1, 8), '#8a92b4', [0, 0.67, -0.55]),
]
const train = (): G[] => [-0.62, 0, 0.62].flatMap((x) => [put(block(0.58, 0.2, 0.22), '#e8edf5', [x, 0.67, 0]), put(box, '#3a9666', [x, 0.63, 0.112], [0.56, 0.04, 0.01])])
/** what comes out of the sea every week. This one has a kettle's temper */
const beast = (): G[] => [
  put(hull([[0.62, 0.7, 0.25], [0.6, 0.7, -0.45], [0.42, 1.75, 0.3], [0.4, 1.8, -0.3], [0.5, 0.35, 0], [0.2, 1.1, 0.62]]), '#4f6a4a'), put(hull([[0.34, 1.6, 0.3], [0.42, 0.75, 0.4], [0.18, 1.15, 0.7], [0.3, 0.5, 0.35]]), '#c9b27a'),
  put(hull([[0.3, 2.4, 0.05], [0.34, 2.05, 0.2], [0.26, 1.75, -0.15], [0.2, 2.1, 0.78], [0.22, 1.95, 0.75], [0.16, 2.4, 0.4]]), '#5a7a54'), put(hull([[0.2, 1.88, 0.7], [0.27, 1.85, 0.2], [0.17, 1.72, 0.62], [0.2, 1.7, 0.2]]), '#c9b27a'),
  ...pair((s) => [put(solid([[s * 0.1, 2.3, 0.2], [s * 0.26, 2.3, 0.1], [s * 0.18, 2.32, -0.06], [s * 0.42, 2.95, -0.12]]), '#e8dcc0'), put(hull([[0.2, 0.3, 0.25], [0.2, 0.3, -0.2], [0.25, 0, 0.42], [0.24, 0, -0.25], [0.18, 0.85, 0]]), '#4f6a4a', [s * 0.42, 0, 0]), bone('#4f6a4a', [s * 0.45, 1.55, 0.15], [s * 0.78, 1.15, 0.55], 0.17, 0.12), ...[-1, 0, 1].map((k) => put(solid([[-0.03, 0, 0], [0.03, 0, 0], [0, 0.04, 0], [0, -0.05, 0.2]]), '#e8dcc0', [s * 0.8 + k * 0.07, 1.12, 0.62])), put(solid([[-0.03, 0, 0], [0.03, 0, 0], [0, 0, -0.05], [0, -0.13, 0]]), '#fff6dc', [s * 0.12, 1.93, 0.72])]),
  ...[0, 1, 2, 3, 4].map((i) => put(plate([[-0.2, 0], [0.24, 0.02], [0.12, 0.42 - Math.abs(i - 1.5) * 0.06], [-0.05, 0.3]], 0.07), '#c0523a', [0, 2.15 - i * 0.36, -0.28 - i * 0.12], 1, [0, PI / 2, 0.9 + i * 0.1])), bone('#4f6a4a', [0, 0.6, -0.4], [0.15, 0.28, -1.15], 0.34, 0.2), bone('#4f6a4a', [0.15, 0.28, -1.15], [0.6, 0.16, -1.7], 0.2, 0.05),
]
function Fight({ game }: { game: Game }) {
  const [tall, foe, ray, burst, pillar, lamp] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  const d = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const c = game.city
    const t = clock.elapsedTime
    if (!tall.current || !foe.current || !ray.current || !burst.current || !pillar.current || !lamp.current) return
    // the monster: rocks about, takes the hit, sinks; later it climbs out again
    const hit = c.show === 'beam' ? THREE.MathUtils.clamp((c.t - 0.7) / 1.7, 0, 1) : 0
    const down = c.rest > 0 ? 1 - THREE.MathUtils.clamp((2 - c.rest) / 2, 0, 1) : 0
    foe.current.visible = down < 1
    foe.current.position.set(1.9 + (hit ? Math.sin(t * 50) * 0.05 : 0), -down * 3.2, -5.4)
    foe.current.rotation.set(Math.sin(t * 0.9) * 0.03 - hit * 0.15, -0.75 + Math.sin(t * 0.6) * 0.2, Math.sin(t * 1.4) * 0.04)
    const here = c.show !== 'none'
    tall.current.visible = here
    const u = c.show === 'here' ? Math.min(1, c.t / 0.9) : c.show === 'leaving' ? 1 - Math.min(1, c.t / 1.4) : 1
    tall.current.position.set(-1.9, (1 - u) * (c.show === 'leaving' ? 14 : 9) * (1 - u), -5)
    pillar.current.visible = here && u < 1
    ;(pillar.current.material as THREE.MeshBasicMaterial).opacity = Math.sin(u * PI) * 0.5
    ray.current.visible = c.show === 'beam' && c.t > 0.5
    ray.current.scale.set(1 + Math.sin(t * 50) * 0.2, 1 + Math.sin(t * 43) * 0.2, 1)
    // twenty seconds in, the lamp on the chest starts to hurry
    const late = c.show === 'here' && c.t > 17
    ;(lamp.current.material as THREE.MeshBasicMaterial).color.setRGB(...((late ? (Math.sin(t * (c.t > 23 ? 22 : 11)) > 0 ? [3, 0.3, 0.2] : [0.3, 0.05, 0.05]) : [0.4, 1.7, 3]) as V3))
    const b = c.rest > 0 ? 14 - c.rest : -1
    burst.current.visible = b >= 0 && b < 1.6
    if (burst.current.visible) {
      for (let i = 0; i < 40; i++) { const a = i * 2.4; const y = rnd(i) * 1.6 - 0.3; const r = b * (1.2 + rnd(i + 2) * 1.8); d.position.set(1.9 + Math.cos(a) * r, 1.4 + y * b * 1.6, -5.4 + Math.sin(a) * r); d.rotation.set(b * 5 + i, i, 0); d.scale.setScalar(0.3 * (1 - b / 1.6) + 1e-4); d.updateMatrix(); burst.current.setMatrixAt(i, d.matrix) }
      burst.current.instanceMatrix.needsUpdate = true
    }
  })
  return (
    <>
      <group ref={foe}>
        <Solid rough={0.85} build={beast} />
        <Lit color={[2.9, 1.4, 0.3]} build={() => pair((s) => [put(solid([[0, 0, 0], [s * 0.1, 0.05, -0.05], [s * 0.1, -0.01, -0.05], [0, 0.02, 0.03]]), '#fff', [s * 0.2, 2.2, 0.42])])} />
      </group>
      <group ref={tall} visible={false}>
        <group scale={1.75}><Hero id="giant" pose={(g) => { g.rotation.y = 1.55; return { pace: 0 } }} /></group>
        <mesh ref={lamp} position={[0.5, 1.53, 0]}><octahedronGeometry args={[0.1]} /><meshBasicMaterial toneMapped={false} /></mesh>
        <mesh ref={ray} position={[2.05, 1.5, -0.2]} rotation={[0, 0.1, PI / 2]} visible={false}><cylinderGeometry args={[0.13, 0.13, 2.9, 7]} /><meshBasicMaterial color={[1.2, 2.3, 3]} toneMapped={false} /></mesh>
        <mesh ref={pillar} position={[0, 5, 0]}><cylinderGeometry args={[0.95, 0.95, 24, 12, 1, true]} /><meshBasicMaterial color={[0.7, 1.6, 2.8]} toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
      </group>
      <instancedMesh ref={burst} args={[rock, undefined, 40]} visible={false} frustumCulled={false}><meshBasicMaterial color={[2.9, 1.3, 0.3]} toneMapped={false} /></instancedMesh>
    </>
  )
}

/** right: the quarry where every episode ends, and a machine in five colours waiting behind it */
const quarry = (): G[] => [
  ...Array.from({ length: 13 }, (_, i) => { const x = 5 + i * 0.72; const s = 0.55 + rnd(i) * 0.75; return put(rock, ['#8a6a4a', '#9c7a56', '#765a40'][i % 3], [x, s * 0.45, -9.3 + rnd(i + 2) * 0.7], [s, s * (0.9 + rnd(i + 5) * 0.6), s * 0.8]) }), ...[[13.2, -5.6, 0.7], [13.4, -0.2, 0.5], [5.2, -6.6, 0.5], [5.4, 0.1, 0.35]].map(([x, z, s]) => put(rock, '#9c7a56', [x, s * 0.4, z], [s, s * 0.8, s])),
]
const machine = (): G[] => [
  put(hull([[0.85, 2.9, 0.35], [0.85, 2.9, -0.35], [0.6, 1.95, 0.35], [0.6, 1.95, -0.35], [0.5, 2.5, 0.6]]), '#d8342a'), put(plate(star(0.36, 0.2, 5), 0.1), '#f2c43a', [0, 2.55, 0.55]), put(block(1, 0.35, 0.6), '#e8edf5', [0, 1.8, 0]), put(hull([[0.24, 3.05, 0.2], [0.24, 3.05, -0.2], [0.2, 3.45, 0.12], [0.2, 3.45, -0.15], [0.1, 3.1, 0.32]]), '#e8edf5'), put(plate([[-0.42, 0.34], [-0.12, 0.05], [0.12, 0.05], [0.42, 0.34], [0.1, 0.18], [0, 0.5], [-0.1, 0.18]], 0.08), '#f2c43a', [0, 3.32, 0.18]),
  ...pair((s) => [put(block(0.5, 0.55, 0.62), s > 0 ? '#2f7fe0' : '#2fa05a', [s * 1.18, 2.7, 0]), put(block(0.36, 0.95, 0.42), s > 0 ? '#2f7fe0' : '#2fa05a', [s * 1.22, 1.95, 0.05]), put(block(0.44, 0.36, 0.5), '#e8edf5', [s * 1.22, 1.35, 0.08]), put(block(0.46, 0.75, 0.52), s > 0 ? '#f0c020' : '#f07ab0', [s * 0.42, 1.25, 0]), put(hull([[0.27, 0.9, 0.3], [0.27, 0.9, -0.3], [0.36, 0, 0.62], [0.36, 0, -0.4]]), s > 0 ? '#f0c020' : '#f07ab0', [s * 0.46, 0, 0]), put(block(0.3, 0.2, 0.05), '#e8edf5', [s * 0.42, 1.2, 0.28])]),
]
function Finale({ game }: { game: Game }) {
  const [smoke, eyes] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.Mesh>(null)]
  const pads = useRef<(THREE.Mesh | null)[]>([])
  const { d, c } = useMemo(() => ({ d: new THREE.Object3D(), c: new THREE.Color() }), [])
  useFrame(({ clock }) => {
    const s = game.city
    const t = clock.elapsedTime
    pads.current.forEach((m, i) => { if (m) { m.visible = s.lit[i] || s.boom >= 0; m.scale.set(1, 1 + Math.sin(t * 5 + i) * 0.1, 1) } })
    if (eyes.current) (eyes.current.material as THREE.MeshBasicMaterial).color.setRGB(...((s.boom >= 0 ? [0.8, 2.6, 2.9] : [0.08, 0.12, 0.2]) as V3))
    if (!smoke.current) return
    const b = s.boom
    smoke.current.visible = b >= 0 && b < 3.4
    if (!smoke.current.visible) return
    for (let i = 0; i < 90; i++) {
      const m = MARKS[i % 5]
      const born = rnd(i) * 0.35
      const u = Math.max(0, Math.min(1, (b - born) / 2.8))
      const e = 1 - (1 - u) ** 3
      d.position.set(m.x + (rnd(i + 1) - 0.5) * 2.2 * e, 0.2 + e * (0.8 + rnd(i + 2) * 3.4), -5.9 + (rnd(i + 3) - 0.5) * 1.6 * e)
      d.rotation.set(i, u * 2 + i, 0)
      d.scale.setScalar(Math.sin(u * PI) ** 0.6 * (0.35 + rnd(i + 4) * 0.55) + 1e-4)
      d.updateMatrix()
      smoke.current.setMatrixAt(i, d.matrix)
      const hot = 1 - Math.min(1, u * 2.4)
      smoke.current.setColorAt(i, c.set(m.color).multiplyScalar(1.1 + hot * 3))
    }
    smoke.current.instanceMatrix.needsUpdate = true
    if (smoke.current.instanceColor) smoke.current.instanceColor.needsUpdate = true
  })
  return (
    <>
      {MARKS.map((m, i) => (
        <mesh key={m.color} ref={(o) => void (pads.current[i] = o)} position={[m.x, 0.6, m.z]} visible={false}><cylinderGeometry args={[0.5, 0.5, 1.2, 12, 1, true]} /><meshBasicMaterial color={m.glow} toneMapped={false} transparent opacity={0.28} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
      ))}
      <instancedMesh ref={smoke} args={[rock, undefined, 90]} visible={false} frustumCulled={false}><meshLambertMaterial flatShading emissive="#2a2230" /></instancedMesh>
      <group position={[9, 0, -7.6]}>
        <Solid rough={0.4} metal={0.15} build={machine} />
        <mesh ref={eyes} position={[0, 3.24, 0.27]}><boxGeometry args={[0.32, 0.06, 0.1]} /><meshBasicMaterial toneMapped={false} /></mesh>
      </group>
    </>
  )
}
/** near side: a kiosk, a drinks machine, a bench, a box for letters */
const street = (): G[] => [
  put(block(1, 1.9, 0.8), '#c0342c', [-6.4, 0.95, 7.4]), put(block(0.8, 0.9, 0.06), '#e8edf5', [-6.4, 1.3, 7.02]), ...Array.from({ length: 10 }, (_, i) => put(prism(0.05, 0.05, 0.2, 6), ['#2fa05a', '#f0c020', '#2f7fe0', '#e0522c', '#f07ab0'][i % 5], [-6.7 + (i % 5) * 0.15, 1.12 + Math.floor(i / 5) * 0.38, 6.96])), put(block(0.5, 0.16, 0.08), '#1b1d2b', [-6.4, 0.4, 7.02]),
  ...pair((s) => [put(block(0.12, 2.3, 0.12), '#5f689a', [7.2 + s * 1.35, 1.15, 7.4])]), put(block(2.9, 1.7, 0.12), '#39406a', [7.2, 1.55, 7.4]), ...([[-0.9, '#e0522c'], [0, '#2f7fe0'], [0.9, '#f0c020']] as [number, string][]).map(([x, c], i) => put(block(0.78, 1.25, 0.04), c, [7.2 + x, 1.55 + (i % 2) * 0.05, 7.32], 1, [0, 0, (i - 1) * 0.04])), put(plate(star(0.26, 0.12, 5), 0.03), '#fff6dc', [6.3, 1.6, 7.27]), put(solid([[-0.2, -0.3, 0], [0.2, -0.3, 0], [0, 0.35, 0], [0, 0, -0.04]]), '#e8edf5', [7.2, 1.6, 7.29]), put(prism(0.24, 0.24, 0.04, 8), '#c0342c', [8.1, 1.55, 7.27], 1, [PI / 2, 0, 0]),
  put(block(1.9, 0.1, 0.5), '#8a6a44', [-10.8, 0.45, 7.2]), put(block(1.9, 0.4, 0.08), '#8a6a44', [-10.8, 0.8, 7.45]), ...pair((s) => [put(block(0.1, 0.45, 0.45), '#39406a', [-10.8 + s * 0.8, 0.22, 7.2])]),
  ...[[-3.2, 5.6], [3.2, 5.6], [11.8, 5.4]].flatMap(([x, z]) => [put(prism(0.05, 0.09, 3, 6), '#39406a', [x, 1.5, z]), put(block(0.3, 0.26, 0.3), '#39406a', [x, 3.1, z])]),
]
export default function CityStreets({ game, form }: { game: Game; form: FormId | null }) {
  const map = useMemo(ground, [])
  useFrame((_, dt) => {
    const n = game.busy ? null : game.city.step(Math.min(dt, 0.05), game.x, game.z)
    if (n) game.onCity(n)
  })
  return (
    <>
      <mesh rotation={flat} position={[0, 0.006, 0]} receiveShadow><planeGeometry args={[W * 2, D * 2]} /><meshStandardMaterial map={map} roughness={0.42} metalness={0.15} /></mesh>
      <Solid rough={0.9} build={skyline} />
      <Lit color={[1.5, 1.15, 0.6]} build={() => windows(0)} />
      <Lit color={[0.6, 1.1, 1.9]} build={() => windows(1)} />
      <mesh position={[-15, 13, -34]}><circleGeometry args={[3.4, 28]} /><meshBasicMaterial color={[1.35, 1.3, 1.1]} toneMapped={false} /></mesh>
      <Solid rough={0.7} build={lane} />
      <Solid rough={0.6} build={town} />
      <Solid rough={0.95} build={quarry} />
      <Solid rough={0.5} build={street} />
      <group position={[-11, 0, -2.6]} rotation={[0, 0.7, 0.06]}><Solid rough={0.35} metal={0.25} build={bike} /></group>
      <group visible={form !== 'beetle'}>
        <Spin f={(g, t) => { g.position.set(-7.4, 1.5 + Math.sin(t * 1.6) * 0.05, -2.8); g.rotation.y = Math.sin(t * 0.7) * 0.5 }}>
          <Solid rough={0.35} metal={0.25} build={belt} />
          <group position={[0, 0, 0.44]}><Spin f={(g, t) => { g.rotation.z = -t * 9 }}><Lit color={FORMS.beetle.color} build={() => [0, 1, 2].map((i) => put(plate([[-0.02, 0.03], [0.05, 0.13], [-0.06, 0.14]], 0.01, 0.002), '#fff', [0, 0, 0], 1, [0, 0, i * 2.094]))} /></Spin></group>
        </Spin>
      </group>
      <League game={game} />
      <Fight game={game} />
      <Finale game={game} />
      <Spin f={(g, t) => { const u = (t * 0.12) % 1; g.position.set(-3.1 + u * 6.2, 0, -2.35); g.visible = u > 0.01 && u < 0.99 }}><Solid rough={0.4} build={train} /></Spin>
      {/* the light you hold up */}
      <Spin f={(g, t) => { g.position.set(0, 1.02 + Math.sin(t * 2) * 0.05, -0.55); g.rotation.set(0.25, t, 0) }}><Lit color={[0.8, 1.9, 2.9]} build={() => [put(prism(0.06, 0.09, 0.36, 6), '#fff'), put(ball, '#fff', [0, 0.26, 0], 0.1)]} /></Spin>
      {/* signs. None of them says anything */}
      <Lit color={[2.8, 0.7, 1.7]} build={() => [put(torus(0.4, 0.035), '#fff', [-11.4, 3.75, -6.8]), put(block(0.5, 0.05, 0.05), '#fff', [-11.4, 3.62, -6.78]), put(block(0.05, 0.3, 0.05), '#fff', [-11.1, 3.88, -6.78]), put(block(1.7, 0.05, 0.05), '#fff', [-9.4, 3.95, -6.78]), put(block(1.2, 0.05, 0.05), '#fff', [-9.65, 3.62, -6.78])]} />
      <Lit color={[2.9, 1.9, 0.8]} build={() => [put(block(0.5, 0.06, 0.12), '#fff', [-6, 3.2, 0.3]), put(block(2.5, 1.1, 0.02), '#fff', [-10.4, 1.35, -6.85]), ...[[-3.2, 5.6], [3.2, 5.6], [11.8, 5.4]].map(([x, z]) => put(block(0.22, 0.18, 0.22), '#fff', [x, 2.98, z]))]} />
      <Lit color={[0.6, 2.2, 2.6]} build={() => [put(block(0.8, 0.12, 0.04), '#fff', [-6.4, 1.82, 6.98]), put(block(2.6, 0.05, 0.05), '#fff', [7.2, 2.48, 7.3])]} />
      <Gate at={[0, 0, 7.8]} color="#ff7a9a" size={0.8} />
    </>
  )
}
