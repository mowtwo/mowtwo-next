import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { buildCritter, HEAD_Y } from './build'
import type { Animal } from './years'

/** what the scene asks for each frame; 0..1 unless noted */
export type Pose = {
  /** 1 = asleep: eyes shut, head on one side, bubble going in and out */
  sleep: number
  /** arms: 0 down, 1 thrown up */
  arms: number
  /** head turn / tilt in radians */
  turn: number
  nod: number
  /** squash: 1 = rest, below 1 = flattened */
  squash: number
}

export function Critter({ kind, pose }: { kind: Animal; pose: (p: Pose) => number }) {
  const g = useMemo(() => buildCritter(kind), [kind])
  const p = useMemo<Pose>(() => ({ sleep: 0, arms: 0, turn: 0, nod: 0, squash: 1 }), [])
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.62, clearcoat: 0.18, clearcoatRoughness: 0.5 }), [])
  const eyeMat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12 }), [])
  const all = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const arms = useRef<(THREE.Mesh | null)[]>([])
  const awake = useRef<THREE.Mesh>(null)
  const asleep = useRef<THREE.Mesh>(null)
  const bubble = useRef<THREE.Mesh>(null)
  useFrame(() => {
    const t = pose(p)
    if (!all.current || !head.current || !awake.current || !asleep.current || !bubble.current) return
    const breath = Math.sin(t * 1.9)
    const calm = p.squash * (1 + breath * 0.012 * (1 + p.sleep))
    all.current.scale.set(2 - calm, calm, 2 - calm)
    head.current.rotation.set(p.nod + p.sleep * (0.16 + breath * 0.035), p.turn, p.sleep * 0.2)
    head.current.position.y = HEAD_Y - p.sleep * 0.045
    arms.current.forEach((a, i) => {
      if (a) a.rotation.set(-p.arms * 0.35 - p.sleep * 0.5, 0, (i ? -1 : 1) * (0.5 + p.arms * 2.1))
    })
    const shut = p.sleep > 0.5
    awake.current.visible = !shut
    asleep.current.visible = shut
    awake.current.scale.y = (t + 1.3) % 2.9 < 0.12 ? 0.12 : 1
    bubble.current.visible = shut
    bubble.current.scale.setScalar(0.06 + 0.11 * (0.5 - 0.5 * breath))
    bubble.current.position.set(0.05 + bubble.current.scale.x * 0.75, -0.11 - bubble.current.scale.x * 0.45, 0.5 + bubble.current.scale.x * 0.7)
  })
  return (
    <group ref={all}>
      <mesh geometry={g.body} material={mat} />
      {[1, -1].map((s, i) => (
        <mesh key={s} ref={(m) => void (arms.current[i] = m)} geometry={g.arm} material={mat} position={[s * 0.27, 0.42, 0.05]} />
      ))}
      <group ref={head} position={[0, HEAD_Y, 0]}>
        <mesh geometry={g.head} material={mat} />
        <mesh geometry={g.crown} material={mat} />
        <mesh ref={awake} geometry={g.awake} material={eyeMat} />
        <mesh ref={asleep} geometry={g.asleep} material={eyeMat} visible={false} />
        <mesh ref={bubble} visible={false}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshPhysicalMaterial color="#cfeaff" transparent opacity={0.5} roughness={0.05} clearcoat={1} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}
