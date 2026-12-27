import { useFrame } from '@react-three/fiber'
import { type ReactNode, useRef } from 'react'
import type * as THREE from 'three'
import type { Game } from './game'

/** You and whatever is yours, drawn at the size a person has here: pulled in towards your own feet, so nothing inside needs to know. */
export function Small({ game, children }: { game: Game; children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    if (!g.current) return
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const s = game.size
    g.current.scale.setScalar(s)
    g.current.position.set((ox + game.x) * (1 - s), (oy + game.height - game.ride) * (1 - s), (oz + game.z) * (1 - s))
  })
  return <group ref={g}>{children}</group>
}
/** where something has to be put in there to come out at x, z: a car you left behind, the far end of a rope */
export const outOf = (game: Game, x: number, z: number): [number, number] => [game.x + (x - game.x) / game.size, game.z + (z - game.z) / game.size]
