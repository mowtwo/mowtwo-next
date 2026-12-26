import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { coder, cop, lifter, me } from './areas/mates'
import { Solid } from './areas/shared'
import type { Game } from './game'
import type { GuestId } from './guests'
import { isBig, Thing } from './Held'
import type { ItemId } from './items'

const LOOK: Record<GuestId, () => THREE.BufferGeometry[]> = { g1: lifter, g2: coder, g3: me, g4: cop }
/** one piece, so they do not walk so much as bounce along, and they are fine with that */
export function GuestHero({ id, game, held, hidden }: { id: GuestId; game: Game; held: ItemId[]; hidden: boolean }) {
  const [root, body] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const step = useRef(0)
  useFrame(({ clock }, dt) => {
    if (!root.current || !body.current) return
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const t = clock.elapsedTime
    const sits = !!game.ride || !!game.area.drive
    const pace = sits ? 0 : game.pace
    root.current.visible = !hidden && game.view !== 'first' && !game.hidden && !game.shroom
    root.current.position.set(ox + game.x, THREE.MathUtils.lerp(root.current.position.y, oy + game.height, 0.35), oz + game.z)
    root.current.rotation.y = game.yaw
    step.current += Math.min(dt, 0.1) * 10 * pace
    const w = step.current
    const rolls = id === 'g4'
    const up = game.up || game.swim
    body.current.position.y = (rolls ? Math.abs(Math.sin(w * 2)) * 0.015 : Math.abs(Math.sin(w)) * 0.13) * pace + (sits ? -0.3 : 0)
    body.current.rotation.set(up ? 0.5 * Math.min(1, pace + 0.3) : pace * 0.07, 0, rolls ? 0 : Math.sin(w) * 0.09 * pace)
    const breath = Math.sin(t * 2.1) * 0.008
    const land = rolls ? 0 : (0.5 - Math.abs(Math.sin(w))) * 0.05 * pace
    body.current.scale.set(1 + land - breath, 1 - land + breath, 1 + land - breath)
  })
  const [a, b] = held
  return (
    <group ref={root}>
      <group ref={body}>
        <Solid key={id} rough={0.65} build={LOOK[id]} />
        {a && <group position={isBig(a) ? [0, 2.35, 0] : [-0.52, 0.98, 0.34]}><Thing id={a} /></group>}
        {b && !isBig(a) && <group position={[0.52, 0.98, 0.34]}><Thing id={b} /></group>}
      </group>
    </group>
  )
}
