import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { Time } from '../eggs/parts'
import type { SkinId } from './ids'
import type { Skin } from './skins'
import { useRobot } from './Robot'

/** one robot in a festival scene: the scene says where it is, this keeps it alive (blink, ear twitch, eye glow) */
export function Actor({ id, coat, time, beat, move, children }: { id: SkinId; /** the same face in other paint */ coat?: SkinId | Skin; time: Time; beat: number; move: (g: THREE.Group, t: number) => void; children?: React.ReactNode }) {
  const root = useRef<THREE.Group>(null)
  const robot = useRobot(coat ?? id)
  const parts = useRef(robot) // animated every frame, so reached through a ref
  useEffect(() => void (parts.current = robot), [robot])
  const seed = id.length * 0.9 + id.charCodeAt(0) * 0.13
  useFrame(() => {
    const t = time.current
    if (!root.current) return
    move(root.current, t)
    const { eyes, eyeMat, top } = parts.current
    const blink = Math.abs(((t + seed) % 3.3) - 0.08) < 0.08 ? 0.1 : 1
    for (const e of eyes) e.scale.y = blink
    eyeMat.emissiveIntensity = 1.4 + Math.exp(-((t / beat) % 1) * 3) * 0.8
    if (id !== 'm2') {
      // a quick flick of the ears now and then
      const u = (t * 0.37 + seed) % 1
      const flick = u < 0.09 ? Math.sin((u / 0.09) * TAU) * 0.05 : 0
      for (const o of top) o.position.y = (o.userData.y ??= o.position.y) + flick
    }
  })
  return (
    <group ref={root} visible={false}>
      <primitive object={robot.model} />
      {children}
    </group>
  )
}
const TAU = Math.PI * 2
