import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { GULP } from './acts'
import type { SeedId } from './farm'
import { SEED } from './farm'
import type { Game } from './game'
import { dragon, fruitOf } from './areas/Plants'
import { Solid } from './areas/shared'

/** What is on its way into your mouth, and the fruit that only turns up for one person. */
const BITES = [0.55, 1.15, 1.75]
const BITS = 22
const whole = (g: THREE.BufferGeometry[]) => mergeGeometries(g.map((q) => (q.index ? q.toNonIndexed() : q)))
export function Mouthful({ game }: { game: Game }) {
  const root = useRef<THREE.Group>(null)
  const [all, rest] = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  const bits = useRef<THREE.InstancedMesh>(null)
  const [id, setId] = useState<SeedId>('radish')
  const { d, c, half } = useMemo(() => ({ d: new THREE.Object3D(), c: new THREE.Color(), half: whole(dragon('#f0288a', true)) }), [])
  const geo = useMemo(() => whole(fruitOf(id)), [id])
  useFrame(() => {
    const g = root.current
    const b = game.bite
    if (!g || !all.current || !rest.current || !bits.current) return
    g.visible = !!b && game.view !== 'first' && !game.hidden
    if (!b) return
    if (b.id !== id) return setId(b.id)
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    g.position.set(ox + game.x, oy + game.height, oz + game.z)
    g.rotation.y = game.yaw
    g.scale.setScalar(game.bulk.now)
    const big = game.gulps
    const cuts = big ? GULP : BITES
    const eaten = cuts.filter((k) => b.t > k).length
    const near = Math.max(...cuts.map((k) => Math.max(0, 1 - Math.abs(b.t - k) / 0.3)))
    const [y, z, s] = big ? [1.3 - near * 0.28, 0.36 - near * 0.06, 1.25] : [0.93 + near * 0.06, 0.58 - near * 0.12, 1]
    all.current.visible = big ? eaten === 0 : eaten < 3
    rest.current.visible = big && eaten === 1
    for (const m of [all.current, rest.current]) { m.position.set(0, y, z); m.scale.setScalar(s * (big ? 1 : 1 - eaten * 0.27)) }
    rest.current.rotation.x = 0.5
    // crumbs: a few for most people, a fountain for one
    const last = cuts[eaten - 1]
    const t = last === undefined ? 9 : b.t - last
    c.set(SEED[b.id].fruit)
    for (let i = 0; i < BITS; i++) {
      const a = i * 2.4
      const v = 0.35 + (i % 5) * 0.14 * (big ? 1.6 : 1)
      d.position.set(Math.cos(a) * v * t * 0.8, 1 + (1.4 + (i % 4) * 0.35) * t - 5.2 * t * t, 0.34 + Math.sin(a) * v * t * 0.5 + t * 0.3)
      d.rotation.set(t * 8 + i, a, 0)
      d.scale.setScalar(t < 0.8 && i < (big ? BITS : 8) ? 0.032 : 0)
      d.updateMatrix()
      bits.current.setMatrixAt(i, d.matrix)
      bits.current.setColorAt(i, big && i % 3 === 0 ? c.set('#fff4fa') : big && i % 3 === 1 ? c.set('#22162a') : c.set(SEED[b.id].fruit))
    }
    bits.current.instanceMatrix.needsUpdate = true
    if (bits.current.instanceColor) bits.current.instanceColor.needsUpdate = true
  })
  return (
    <group ref={root} visible={false}>
      <mesh ref={all} geometry={geo} castShadow><meshStandardMaterial vertexColors roughness={0.45} side={THREE.DoubleSide} /></mesh>
      <mesh ref={rest} geometry={half} castShadow><meshStandardMaterial vertexColors roughness={0.45} side={THREE.DoubleSide} /></mesh>
      <instancedMesh ref={bits} args={[undefined, undefined, BITS]} frustumCulled={false}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial roughness={0.5} /></instancedMesh>
    </group>
  )
}
export function Stray({ game, onFound }: { game: Game; onFound: () => void }) {
  const root = useRef<THREE.Group>(null)
  const fruit = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    const g = root.current
    const s = game.stray
    if (!g || !fruit.current || !ring.current) return
    g.visible = !!s
    if (!s) return
    const t = clock.elapsedTime
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    g.position.set(ox + s.x, oy, oz + s.z)
    const up = Math.min(1, s.t * 1.6)
    fruit.current.position.y = 0.5 + Math.sin(t * 2.2) * 0.07
    fruit.current.rotation.set(0.12, t * 1.1, 0.1)
    fruit.current.scale.setScalar(1.7 * up * (1 + (1 - up) * 0.6))
    const u = (t * 0.6) % 1
    ring.current.scale.setScalar(0.5 + u * 0.7)
    ;(ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.8
    if (s.t > 0.8 && !game.busy && !game.bite && !game.up && Math.hypot(game.x - s.x, game.z - s.z) < 0.75 && game.height < 1.6) onFound()
  })
  return (
    <group ref={root} visible={false}>
      <group ref={fruit}><Solid rough={0.45} build={() => dragon()} /></group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}><ringGeometry args={[0.5, 0.56, 32]} /><meshBasicMaterial color={[2.6, 0.5, 1.5]} toneMapped={false} transparent depthWrite={false} /></mesh>
      <mesh position={[0, 1.7, 0]}><cylinderGeometry args={[0.02, 0.02, 1.6, 6]} /><meshBasicMaterial color={[2, 0.4, 1.1]} toneMapped={false} transparent opacity={0.45} depthWrite={false} /></mesh>
    </group>
  )
}
