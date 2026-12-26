import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { air } from '../air'
import { DONE, type FindId, FINDS, LAND, OPEN, WAKE } from '../fall'
import type { Game } from '../game'
import { face } from '../same'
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
const HOT: Record<3 | 4 | 5, V3> = { 3: [0.5, 1.4, 3.2], 4: [2, 0.7, 3.2], 5: [3.4, 2, 0.5] }
const WHITE = new THREE.Color('#fff2dc')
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

/** the things themselves, about a metre tall */
const THINGS: Record<FindId, () => G[]> = {
  sock: () => [bone('#e8e2d4', [0, 0.9, 0], [0, 0.34, 0], 0.17, 0.16), bone('#e8e2d4', [0, 0.3, 0], [0.38, 0.16, 0], 0.17, 0.14), put(ball, '#d8584a', [0.42, 0.16, 0], [0.13, 0.12, 0.13]), ...[0.62, 0.76].map((y) => put(prism(0.178, 0.178, 0.06, 10), '#4a7ac0', [0, y, 0])), put(prism(0.2, 0.19, 0.12, 10), '#d8584a', [0, 0.92, 0])],
  pebble: () => [put(rock, '#a3a6b6', [0, 0.45, 0], [0.42, 0.34, 0.38])],
  remote: () => [put(block(0.36, 1, 0.16, 0.05), '#2a2d38', [0, 0.5, 0]), put(prism(0.07, 0.07, 0.05, 10), '#d8362a', [0, 0.86, 0.09], 1, [PI / 2, 0, 0]), ...Array.from({ length: 9 }, (_, i) => put(block(0.07, 0.07, 0.05), '#b8bcc8', [(i % 3 - 1) * 0.1, 0.66 - Math.floor(i / 3) * 0.12, 0.09])), put(block(0.24, 0.05, 0.05), '#6a7080', [0, 0.22, 0.09])],
  duck: () => [put(ball, '#ffd23d', [0, 0.32, -0.04], [0.32, 0.27, 0.4]), put(ball, '#ffd23d', [0, 0.72, 0.16], 0.23), put(hull([[0.12, 0.7, 0.34], [0.09, 0.67, 0.5], [0, 0.75, 0.36], [0, 0.64, 0.36]]), '#ff8a2a'), ...pair((s) => [put(ball, '#1b1a20', [s * 0.1, 0.79, 0.34], 0.035), bone('#ffc21f', [s * 0.3, 0.36, 0.06], [s * 0.34, 0.44, -0.3], 0.1, 0.03)]), put(torus(0.25, 0.035), '#e8edf5', [0, 0.57, 0.12], 1, [PI / 2, 0, 0]), bone('#c8ccd6', [0, 0.92, 0.14], [0, 1.16, 0.12], 0.015, 0.015), put(ball, '#ff4a3a', [0, 1.18, 0.12], 0.045)],
  letter: () => [put(block(1.1, 0.72, 0.05, 0.02), '#f4ecd8', [0, 0.5, 0]), put(plate([[-0.54, 0.35], [0.54, 0.35], [0, -0.06]], 0.03), '#e0d2b0', [0, 0.5, 0.035]), put(prism(0.1, 0.1, 0.04, 10), '#c8322c', [0, 0.46, 0.07], 1, [PI / 2, 0, 0]), ...Array.from({ length: 8 }, (_, i) => put(block(0.08, 0.05, 0.06), i % 2 ? '#c8322c' : '#3a6ac8', [-0.48 + i * 0.137, 0.16, 0.01]))],
  clock: () => [put(prism(0.42, 0.42, 0.24, 16), '#d8483a', [0, 0.5, 0], 1, [PI / 2, 0, 0]), put(prism(0.35, 0.35, 0.03, 16), '#fbf6e8', [0, 0.5, 0.13], 1, [PI / 2, 0, 0]), bone('#1b1a20', [0, 0.5, 0.16], [0, 0.76, 0.16], 0.018, 0.014), bone('#1b1a20', [0, 0.5, 0.16], [0.16, 0.44, 0.16], 0.022, 0.018), ...pair((s) => [put(ball, '#e8b83a', [s * 0.24, 0.94, 0], [0.16, 0.12, 0.14]), bone('#8a4a2a', [s * 0.24, 0.18, 0], [s * 0.34, 0, 0], 0.04, 0.03)])],
  nugget: () => [put(rock, '#ffc83a', [0, 0.5, 0], [0.5, 0.42, 0.44]), put(rock, '#ffe07a', [0.26, 0.68, 0.2], 0.16), put(rock, '#e8a020', [-0.3, 0.34, 0.2], 0.18)],
  reply: () => [put(block(0.56, 1.06, 0.08, 0.05), '#1c1f2a', [0, 0.55, 0]), put(block(0.48, 0.92, 0.02), '#dfe8f4', [0, 0.55, 0.045]), put(block(0.3, 0.12, 0.02), '#6ad07a', [0.06, 0.8, 0.06]), put(block(0.34, 0.12, 0.02), '#6ad07a', [0.04, 0.62, 0.06]), put(block(0.2, 0.12, 0.02), '#6ad07a', [0.11, 0.44, 0.06]), ...pair((s) => [bone('#5a7088', [0.0 + s * 0.02 - 0.12, 0.28, 0.065], [-0.08 + s * 0.02, 0.34, 0.065], 0.01, 0.01), bone('#5a7088', [-0.12 + s * 0.02, 0.28, 0.065], [-0.15 + s * 0.02, 0.31, 0.065], 0.01, 0.01)])],
  again: () => [put(block(0.84, 1.18, 0.04), '#8a5a24', [0, 0.6, 0])],
}

const streak = new THREE.ConeGeometry(1, 1, 7, 1, true).translate(0, 0.5, 0)
/** a shower of small ones in the distance and the one that is yours */
function Shower({ game }: { game: Game }) {
  const [many, main, trail, wave, dust, halves, thing, beam, glow] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.PointLight>(null)]
  const { d, c } = useMemo(() => ({ d: new THREE.Object3D(), c: new THREE.Color() }), [])
  const card = useMemo(() => { const t = new THREE.CanvasTexture(face()); t.colorSpace = THREE.SRGBColorSpace; return t }, [])
  useFrame(() => {
    if (!many.current || !main.current || !trail.current || !wave.current || !dust.current || !halves.current || !thing.current || !beam.current || !glow.current) return
    const p = game.fall ? air.t - game.fall.t : 1e3
    const tier = game.fall ? FINDS.find((f) => f.id === game.fall!.id)!.tier : 3
    const falling = p > WAKE && p < LAND + 0.6
    many.current.visible = falling
    if (falling) {
      for (let i = 0; i < 18; i++) {
        const u = (p - WAKE - rnd(i) * 0.9) / 0.9
        const [x, z] = [(rnd(i + 40) - 0.5) * 40, MOOR.z - 9 - rnd(i + 60) * 26]
        d.position.set(x + (1 - u) * 13, 1 + (1 - u) * 26, z)
        d.rotation.set(0, 0, -0.46); d.scale.set(0.12, u > 0 && u < 1 ? 3.6 : 0.0001, 0.12); d.updateMatrix(); many.current.setMatrixAt(i, d.matrix)
        const k = i % 9 === 4 && tier > 3 ? HOT[4] : HOT[3]
        many.current.setColorAt(i, c.setRGB(...k))
      }
      many.current.instanceMatrix.needsUpdate = true
      if (many.current.instanceColor) many.current.instanceColor.needsUpdate = true
    }
    // yours starts blue, like everybody's. It may change its mind on the way down
    const u = THREE.MathUtils.clamp((p - WAKE - 0.4) / (LAND - WAKE - 0.4), 0, 1)
    const hot = HOT[u < 0.45 ? 3 : u < 0.75 ? (Math.min(4, tier) as 3 | 4) : tier]
    main.current.visible = p > WAKE + 0.4 && p < OPEN
    const shake = p > LAND ? Math.sin(p * 70) * 0.05 * ease(p, LAND + 0.3, OPEN) : 0
    main.current.position.set(MOOR.x + (1 - u) * 9 + shake, 0.75 + (1 - u) * 24, MOOR.z - (1 - u) * 9)
    main.current.children[0].rotation.set(p < LAND ? p * 6 : 1, p < LAND ? p * 4 : 1, 0)
    trail.current.visible = u < 1
    ;(trail.current.material as THREE.MeshBasicMaterial).color.setRGB(...hot)
    const since = p - LAND
    wave.current.visible = since > 0 && since < 0.9
    wave.current.scale.setScalar(0.5 + since * 9)
    ;(wave.current.material as THREE.MeshBasicMaterial).color.setRGB(...HOT[tier])
    ;(wave.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 - since)
    dust.current.visible = since > 0 && since < 1.5
    if (dust.current.visible) {
      for (let i = 0; i < 26; i++) { const a = i * 2.4; const e = 1 - (1 - Math.min(1, since / 1.5)) ** 3; d.position.set(MOOR.x + Math.cos(a) * (0.8 + e * (1 + rnd(i) * 2.4)), 0.3 + e * rnd(i + 3) * 1.5, MOOR.z + Math.sin(a) * (0.8 + e * (1 + rnd(i) * 2.4))); d.rotation.set(i, since + i, 0); d.scale.setScalar((0.08 + rnd(i + 5) * 0.14) * Math.sin(Math.min(1, since / 1.5) * PI) + 1e-4); d.updateMatrix(); dust.current.setMatrixAt(i, d.matrix) }
      dust.current.instanceMatrix.needsUpdate = true
    }
    const out = ease(p, OPEN, OPEN + 0.6)
    halves.current.visible = p >= OPEN && p < 900
    halves.current.children.forEach((h, i) => { const s = i ? 1 : -1; h.position.set(s * (0.18 + out * 0.62), 0.62 - out * 0.12, 0.1); h.rotation.set(0, 0, -s * out * 0.9) })
    thing.current.visible = p >= OPEN && p < 900
    thing.current.scale.setScalar(0.05 + out * 0.95)
    thing.current.position.y = 0.55 + out * 0.75 + Math.sin(p * 1.6) * 0.06 * out
    thing.current.rotation.y = p < DONE ? Math.sin((p - OPEN) * 1.4) * 0.5 + (1 - out) * 7 : Math.sin(p * 0.6) * 0.6
    thing.current.children.forEach((o) => (o.visible = o.name === game.fall?.id))
    beam.current.visible = p >= OPEN && p < DONE + 2
    ;(beam.current.material as THREE.MeshBasicMaterial).color.setRGB(...HOT[tier])
    ;(beam.current.material as THREE.MeshBasicMaterial).opacity = (0.05 + 0.2 * (1 - ease(p, OPEN + 0.3, OPEN + 1.2))) * ease(p, OPEN, OPEN + 0.2) * (1 - ease(p, DONE, DONE + 2))
    glow.current.color.setRGB(...hot).multiplyScalar(0.3).lerp(WHITE, out * 0.6)
    glow.current.intensity = p < WAKE ? ease(p, 0, WAKE) * 20 : p < 900 ? 20 + Math.max(0, 1 - Math.abs(since) * 1.6) * 90 - out * 13 : 12
  })
  return (
    <>
      <instancedMesh ref={many} args={[streak, undefined, 18]} visible={false} frustumCulled={false}><meshBasicMaterial toneMapped={false} transparent opacity={0.8} depthWrite={false} /></instancedMesh>
      <group ref={main} visible={false}>
        <mesh geometry={rock} scale={[0.62, 0.56, 0.6]} castShadow><meshStandardMaterial color="#5a4a50" roughness={0.9} emissive="#ff6a2a" emissiveIntensity={0.35} flatShading /></mesh>
        <mesh ref={trail} geometry={streak} rotation={[-0.33, 0, -0.33]} scale={[0.7, 8, 0.7]}><meshBasicMaterial toneMapped={false} transparent opacity={0.6} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      </group>
      <mesh ref={wave} rotation={flat} position={[MOOR.x, 0.4, MOOR.z]} visible={false}><ringGeometry args={[0.86, 1, 40]} /><meshBasicMaterial toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <instancedMesh ref={dust} args={[rock, undefined, 26]} visible={false} frustumCulled={false}><meshLambertMaterial color="#8a8890" flatShading /></instancedMesh>
      <group position={[MOOR.x, 0, MOOR.z]}>
        <group ref={halves} visible={false}>{[-1, 1].map((s) => <group key={s}><Solid rough={0.9} build={() => [put(solid([[0, -0.34, 0], [s * 0.42, -0.2, 0.3], [s * 0.5, 0.05, -0.25], [0, 0.4, 0.06], [0, 0, 0.42], [0, 0.05, -0.4], [s * 0.34, 0.32, 0.12]]), '#5a4a50'), put(plate([[-0.3, -0.24], [0.32, -0.1], [0.3, 0.12], [0, 0.3], [-0.3, 0.06]], 0.02), '#c8a0ff', [s * 0.02, 0, 0], 1, [0, PI / 2, 0])]} /></group>)}</group>
        <group ref={thing} visible={false}>
          {(Object.keys(THINGS) as FindId[]).map((id) => (
            <group key={id} name={id} visible={false}>
              <Solid rough={0.45} metal={id === 'nugget' ? 0.5 : 0.05} build={THINGS[id]} />
              {id === 'again' && <mesh position={[0, 0.6, 0.024]}><planeGeometry args={[0.8, 1.14]} /><meshBasicMaterial map={card} /></mesh>}
            </group>
          ))}
        </group>
        <mesh ref={beam} position={[0, 4.4, -0.7]} visible={false}><cylinderGeometry args={[1.3, 0.7, 8, 20, 1, true]} /><meshBasicMaterial toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
        <pointLight ref={glow} position={[0.6, 2.6, 2.2]} distance={12} intensity={12} />
      </group>
    </>
  )
}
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
      <Shower game={game} />
      {/* fireflies that have learned to keep out of the way */}
      {Array.from({ length: 9 }, (_, i) => <Spin key={i} f={(g, t) => { const a = i * 0.7 + t * 0.12; g.position.set(MOOR.x + Math.cos(a) * (6.6 + Math.sin(i) * 1.4), 0.7 + Math.sin(t * 0.8 + i * 2) * 0.35, MOOR.z + Math.sin(a) * (6.6 + Math.cos(i) * 1.4)) }}><mesh geometry={ball} scale={0.035}><meshBasicMaterial color={[1.6, 2, 0.8]} toneMapped={false} /></mesh></Spin>)}
    </>
  )
}
