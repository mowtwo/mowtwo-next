import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { G, V3 } from './shape'
import { FORMS } from './forms'
import type { FormId, HeroId } from './game'
import { MORE } from './people3d'
import { isBig, Thing } from './Held'
import type { ItemId } from './items'

/** Everyone, about 1.5 tall, facing +Z. The build (plates, visor, slits of light) is the site's own robot's. */
export type Look = { body: G[]; head: G[]; glow: G[]; glowColor: V3; arm: (s: 1 | -1) => G[]; leg: (s: 1 | -1) => G[]; headY: number; armAt: V3; legX: number }
const LEG_Y = 0.36
const cache = new Map<HeroId | FormId, { body: G; head: G; glow: G; arms: G[]; legs: G[]; look: Look }>()
function parts(id: HeroId | FormId) {
  let p = cache.get(id)
  if (!p) {
    const look = id in FORMS ? FORMS[id as FormId].look() : MORE[id as HeroId]()
    p = { look, body: mergeGeometries(look.body), head: mergeGeometries(look.head), glow: mergeGeometries(look.glow), arms: ([1, -1] as const).map((s) => mergeGeometries(look.arm(s))), legs: ([1, -1] as const).map((s) => mergeGeometries(look.leg(s))) }
    cache.set(id, p)
  }
  return p
}
export const skin = new THREE.MeshPhysicalMaterial({ emissive: '#ffffff', emissiveIntensity: 0, vertexColors: true, metalness: 0.3, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.22, side: THREE.DoubleSide })

/** somebody standing still, in two pieces: a room full of them costs little */
const still = new Map<HeroId, { solid: G; glow: G; color: V3 }>()
export function statue(id: HeroId) {
  let s = still.get(id)
  if (!s) {
    const { look, body, head, glow, arms, legs } = parts(id)
    const at = (g: G, x: number, y: number, z: number, tilt = 0) => g.clone().rotateZ(tilt).translate(x, y, z)
    s = {
      solid: mergeGeometries([body, at(head, 0, look.headY, 0), ...arms.map((g, i) => at(g, look.armAt[0] * (i ? -1 : 1), look.armAt[1], look.armAt[2], (i ? -1 : 1) * 0.14)), ...legs.map((g, i) => at(g, look.legX * (i ? -1 : 1), LEG_Y, 0))]),
      glow: at(glow, 0, look.headY, 0),
      color: look.glowColor,
    }
    still.set(id, s)
  }
  return s
}
export type Pose = { pace: number; /** hidden in first person */ show?: boolean; /** 0 … 4: legs, body, arms, head snap on one after the other */ built?: number; /** arms out: flying, or swimming */ glide?: number }
const NONE: ItemId[] = []
export function Hero({ id, held = NONE, whirl = false, pose }: { id: HeroId | FormId; held?: ItemId[]; /** the propeller is on */ whirl?: boolean; pose: (root: THREE.Group, t: number) => Pose }) {
  const root = useRef<THREE.Group>(null)
  const torso = useRef<THREE.Group>(null)
  const chest = useRef<THREE.Mesh>(null)
  const head = useRef<THREE.Group>(null)
  const limbs = useRef<(THREE.Group | null)[]>([])
  const walked = useRef(0)
  const blades = useRef<THREE.Group>(null)
  const p = useMemo(() => parts(id), [id])
  useFrame(({ clock }, dt) => {
    if (!root.current || !torso.current || !head.current) return
    const t = clock.elapsedTime
    const { pace, show = true, built = 4, glide = 0 } = pose(root.current, t)
    const lift = held.length > 0 && isBig(held[0])
    const on = (i: number) => { const u = Math.max(0, Math.min(1, built - i)); return u < 1 ? Math.max(0.001, u * (1 + Math.sin(u * Math.PI) * 0.5)) : 1 }
    chest.current?.scale.setScalar(on(1))
    head.current.scale.setScalar(on(3))
    limbs.current.forEach((g, i) => g?.scale.setScalar(on(i < 2 ? 2 : 0)))
    root.current.visible = show
    if (blades.current) blades.current.rotation.y = t * 26
    walked.current += Math.min(dt, 0.1) * 10 * pace
    const w = walked.current
    torso.current.position.y = Math.abs(Math.sin(w)) * 0.05 * pace + Math.sin(t * 2.1) * 0.008
    torso.current.rotation.z = Math.sin(w) * 0.035 * pace
    head.current.rotation.set(Math.sin(t * 1.3) * 0.02, Math.sin(t * 0.7) * 0.09 * (1 - pace), 0)
    limbs.current.forEach((g, i) => {
      if (!g) return
      const s = i % 2 ? -1 : 1
      // the first thing goes in the right hand, the second in the left
      const full = i < 2 && !!held[i ? 0 : 1]
      g.rotation.x = Math.sin(w) * s * (i < 2 ? 0.65 : -0.75) * pace * (1 - glide * 0.6) * (full ? 0.4 : 1) - (full ? 0.55 : 0) + (i > 1 ? glide * 0.5 : 0)
      if (i < 2) g.rotation.z = s * (0.14 + Math.sin(t * 2.1) * 0.02 + glide * 0.9)
      if (i < 2 && lift) g.rotation.set(-2.95 + Math.sin(w) * 0.05 * pace, 0, s * -0.12)
    })
  })
  const { look } = p
  // where the head ends, whoever's it is
  const top = useMemo(() => { p.head.computeBoundingBox(); return p.head.boundingBox!.max.y }, [p])
  return (
    <group ref={root}>
      <group ref={torso}>
        <mesh ref={chest} geometry={p.body} material={skin} castShadow />
        <group ref={head} position={[0, look.headY, 0]}>
          <mesh geometry={p.head} material={skin} castShadow />
          <mesh geometry={p.glow}>
            <meshBasicMaterial color={look.glowColor} toneMapped={false} />
          </mesh>
          {whirl && <group ref={blades} position={[0, top - 0.02, 0]} scale={1.3}><Thing id="copter" /></group>}
        </group>
        {p.arms.map((g, i) => (
          <group key={i} ref={(o) => void (limbs.current[i] = o)} position={[look.armAt[0] * (i ? -1 : 1), look.armAt[1], look.armAt[2]]}>
            <mesh geometry={g} material={skin} castShadow />
            {held[i ? 0 : 1] && !isBig(held[0]) && <group position={[i ? -0.07 : 0.07, -0.33, 0.05]} rotation={[0.45, 0, 0]}><Thing id={held[i ? 0 : 1]} /></group>}
          </group>
        ))}
        {held[0] && isBig(held[0]) && <group position={[0, look.headY + top + 0.04, 0]}><Thing id={held[0]} /></group>}
      </group>
      {p.legs.map((g, i) => (
        <group key={i} ref={(o) => void (limbs.current[i + 2] = o)} position={[look.legX * (i ? -1 : 1), LEG_Y, 0]}>
          <mesh geometry={g} material={skin} castShadow />
        </group>
      ))}
    </group>
  )
}
