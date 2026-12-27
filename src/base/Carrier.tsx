import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { half, Lit, Solid } from './areas/shared'
import type { Game } from './game'
import { colorOf, type Mon, stageOf } from './mon'
import { Pet } from './Pet'
import { type Carrier, carrierOf } from './pals'
import { block, type G, plate, prism, put, star } from './shape'

/** Somebody comes out of what they rest in, or goes back. */
export type Toss = { n: number; mon: Mon; out: boolean; x: number; y: number; z: number }
const PI = Math.PI
/** when it opens, and when it is all over */
export const OPEN = 0.45
const BUILD: Record<Carrier, (c: string) => { solid: G[]; glow: G[] }> = {
  ball: (c) => ({ solid: [put(half, c, [0, 0, 0], 0.13), put(half, '#f4f8fc', [0, 0, 0], 0.13, [PI, 0, 0]), put(prism(0.134, 0.134, 0.024, 9), '#17202c')], glow: [put(prism(0.036, 0.036, 0.03, 8), '#fff', [0, 0, 0.13], 1, [PI / 2, 0, 0])] }),
  capsule: (c) => ({ solid: [put(half, c, [0, 0.07, 0], 0.1), put(prism(0.1, 0.1, 0.08, 9), c, [0, 0.04, 0]), put(prism(0.1, 0.1, 0.08, 9), '#e9eef4', [0, -0.04, 0]), put(half, '#e9eef4', [0, -0.07, 0], 0.1, [PI, 0, 0]), put(prism(0.106, 0.106, 0.02, 9), '#17202c')], glow: [put(block(0.03, 0.05, 0.02), '#fff', [0, 0.05, 0.1])] }),
  card: (c) => ({ solid: [put(block(0.24, 0.34, 0.014), '#6a4320'), put(block(0.2, 0.3, 0.018), c)], glow: [put(plate(star(0.075, 0.03), 0.026), '#fff', [0, 0.02, 0])] }),
}
export function Tossed({ toss, game }: { toss: Toss; game: Game }) {
  const [thing, flash] = [useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  const t = useRef(0)
  const look = useMemo(() => BUILD[carrierOf(toss.mon.line)](colorOf(toss.mon.line)), [toss.mon.line])
  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05)
    const [g, f] = [thing.current, flash.current]
    if (!g || !f) return
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const u = Math.min(1, t.current / OPEN)
    const v = Math.max(0, Math.min(1, (t.current - OPEN) / OPEN))
    // out: from the hand to the ground. Back: it waits above, then returns to the hand
    const k = toss.out ? u : 1 - v
    const hand = game.height + 0.7 * game.size
    g.visible = !game.hidden && (toss.out ? v < 0.35 : v < 1)
    g.position.set(ox + game.x + (toss.x - game.x) * k, oy + hand + (toss.y + 0.35 - hand) * k + Math.sin(k * PI) * 0.75, oz + game.z + (toss.z - game.z) * k)
    g.rotation.set(toss.out ? u * 9 : v * 9, t.current * 3, 0)
    const burst = toss.out ? v : u
    f.visible = !game.hidden && burst > 0 && burst < 1
    f.position.set(ox + toss.x, oy + toss.y + 0.4, oz + toss.z)
    f.scale.setScalar(toss.out ? 0.2 + burst * 1.1 : 1.1 - burst * 0.9)
    f.rotation.y = t.current * 5
    ;(f.material as THREE.MeshBasicMaterial).opacity = (1 - Math.abs(burst * 2 - 1)) * 0.65
  })
  return (
    <>
      <group ref={thing}>
        <Solid rough={0.3} metal={0.2} build={() => look.solid} />
        <Lit color={[1.8, 2.4, 2.8]} build={() => look.glow} />
      </group>
      <mesh ref={flash} visible={false}>
        <icosahedronGeometry args={[0.7, 0]} />
        <meshBasicMaterial color={colorOf(toss.mon.line)} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {!toss.out && <Pet line={toss.mon.line} stage={stageOf(toss.mon.lv)} pose={(g) => {
        const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
        const s = Math.max(0, 1 - t.current / OPEN)
        g.visible = !game.hidden && s > 0.01
        g.scale.setScalar(Math.max(0.01, s))
        g.position.set(ox + toss.x, oy + toss.y + (1 - s) * 0.35, oz + toss.z)
      }} />}
    </>
  )
}
/** a burst round you when you take another shape */
export function Shift({ game }: { game: Game }) {
  const [burst, ring] = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  useFrame(() => {
    const u = game.shifted / 0.55
    const [b, r] = [burst.current, ring.current]
    if (!b || !r) return
    b.visible = r.visible = u < 1 && !game.hidden && !!game.form
    if (!b.visible) return
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    b.position.set(ox + game.x, oy + game.height + 0.8 * game.size, oz + game.z)
    b.scale.setScalar(0.7 + u * 0.9)
    b.rotation.y = u * 4
    r.position.set(ox + game.x, oy + game.height + 0.05, oz + game.z)
    r.scale.setScalar(0.5 + u * 2.4)
    for (const m of [b, r]) {
      const k = m.material as THREE.MeshBasicMaterial
      k.color.set(game.shape?.hex ?? '#ffe9b0')
      k.opacity = (1 - u) * (m === b ? 0.5 : 0.9)
    }
  })
  return (
    <>
      <mesh ref={burst} visible={false}><icosahedronGeometry args={[1, 0]} /><meshBasicMaterial transparent depthWrite={false} toneMapped={false} /></mesh>
      <mesh ref={ring} rotation={[-PI / 2, 0, 0]} visible={false}><ringGeometry args={[0.86, 1, 24]} /><meshBasicMaterial transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} /></mesh>
    </>
  )
}
