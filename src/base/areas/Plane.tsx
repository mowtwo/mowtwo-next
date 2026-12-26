import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { aloft, type Dock } from '../flight'
import type { Game } from '../game'
import { block, bone, hull, pair, prism } from '../shape'
import { dot, limb, o } from './cast'
import { box, type G, put, Solid, torus } from './shared'

const PI = Math.PI
const Y = '#ffcb36'
const CREAM = '#fff6e0'
const SEA = '#2fa8a0'
/** a bird that cannot fly, in charge of a thing that can */
export const dodo = (sits = false): G[] => [
  o('#7d93ad', [0, 0.72, 0], [0.36, 0.42, 0.34]), o('#dfe7ee', [0, 0.66, 0.14], [0.27, 0.34, 0.24]), o('#7d93ad', [0, 1.24, 0.02], [0.25, 0.27, 0.25]), o('#eef2f4', [0, 1.2, 0.13], [0.2, 0.2, 0.16]),
  // the beak: long, and hooked at the end
  o('#f0b54a', [0, 1.17, 0.36], [0.1, 0.09, 0.2]), o('#d8873a', [0, 1.13, 0.53], [0.075, 0.1, 0.07]), ...dot(0.12, 1.27, 0.22, 0.035),
  // cap, goggles pushed up, scarf
  o('#8a4a2c', [0, 1.36, -0.01], [0.265, 0.2, 0.265]), ...pair((s) => [o('#8a4a2c', [s * 0.24, 1.2, 0], [0.06, 0.14, 0.1]), put(torus(0.075, 0.024), '#e8c25a', [s * 0.095, 1.45, 0.22], 1, [-0.5, 0, 0]), o('#9fe4f4', [s * 0.095, 1.45, 0.22], [0.065, 0.065, 0.03], [-0.5, 0, 0])]),
  put(torus(0.23, 0.07), '#e8503e', [0, 1.02, 0.01], [1, 1, 0.9], [PI / 2, 0, 0]), limb('#e8503e', [-0.14, 1, -0.2], [-0.24, 0.84, -0.5], 0.055),
  ...pair((s) => [o('#6a8099', [s * 0.36, 0.72, 0.02], [0.08, 0.24, 0.17], [0, 0, s * 0.35]), ...(sits ? [] : [limb('#e8a040', [s * 0.13, 0.36, 0.02], [s * 0.14, 0.06, 0.04], 0.04), o('#e8a040', [s * 0.14, 0.04, 0.1], [0.09, 0.035, 0.14])])]),
  ...(sits ? [] : [o('#dfe7ee', [0, 0.8, -0.36], [0.14, 0.16, 0.12])]),
]
const body = (): G[] => [
  // fuselage: fat in front, thin behind
  put(hull([[0.36, 0.56, 1.35], [0.36, 1.1, 1.35], [0.46, 0.5, 0.3], [0.46, 1.16, 0.3], [0.42, 0.56, -0.9], [0.42, 1.12, -0.9], [0.1, 0.84, -2.2], [0.1, 1.06, -2.2]]), Y), put(hull([[0.35, 0.5, 1.3], [0.45, 0.43, 0.3], [0.41, 0.48, -0.9], [0.09, 0.8, -2.1], [0.3, 0.6, 0.9]]), CREAM),
  put(prism(0.4, 0.44, 0.3, 10), SEA, [0, 0.84, 1.42], 1, [PI / 2, 0, 0]), put(prism(0.3, 0.38, 0.12, 10), '#3a4654', [0, 0.84, 1.6], 1, [PI / 2, 0, 0]),
  ...pair((s) => [put(block(0.02, 0.12, 2.1, 0.005), SEA, [s * 0.455, 0.86, -0.2], 1, [0, s * 0.02, 0])]),
  // two seats, each with a rim and a little windscreen
  ...[0.22, -0.72].flatMap((z) => [put(prism(0.33, 0.33, 0.05, 12), '#4a3428', [0, 1.14, z]), put(torus(0.34, 0.05), '#8a4a2c', [0, 1.16, z], 1, [PI / 2, 0, 0]), put(block(0.5, 0.24, 0.03, 0.01), '#bdeef6', [0, 1.29, z + 0.4], 1, [-0.45, 0, 0])]),
  // wings, with round ends and a stripe
  put(block(5, 0.12, 0.95, 0.05), Y, [0, 0.66, 0.42]), ...pair((s) => [put(prism(0.47, 0.47, 0.12, 12), Y, [s * 2.5, 0.66, 0.42]), put(block(0.42, 0.13, 0.96, 0.02), CREAM, [s * 2.05, 0.663, 0.42]), put(block(0.14, 0.135, 0.965, 0.02), SEA, [s * 1.72, 0.664, 0.42]),
    // floats and what holds them
    put(hull([[0.2, 0.2, 1.1], [0.2, 0.2, -1.3], [0.15, -0.16, 0.75], [0.13, -0.12, -1.2], [0.05, 0.22, 1.5]]), CREAM, [s * 0.98, 0, 0]), put(block(0.42, 0.05, 2.2, 0.02), SEA, [s * 0.98, 0.21, -0.1]), ...[0.62, -0.5].map((z) => bone('#8a94a0', [s * 0.98, 0.15, z], [s * 0.4, 0.62, z * 0.8], 0.04, 0.04))]),
  // the tail, with a leaf on it
  put(hull([[0.03, 1, -1.5], [0.03, 1.0, -2.25], [0.03, 1.72, -2.3], [0.03, 1.66, -2.02]]), Y), put(block(1.7, 0.07, 0.5, 0.03), Y, [0, 1, -2.05]), ...pair((s) => [o('#58b058', [s * 0.035, 1.4, -2.13], [0.02, 0.13, 0.09], [0.6, 0, 0])]),
]

/** the seaplane: at its mooring, or on its way with you in it */
export default function Plane({ game, dock }: { game: Game; dock: Dock }) {
  const all = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const foam = useRef<THREE.Mesh>(null)
  useFrame(({ clock }, dt) => {
    const [g, p, f] = [all.current, spin.current, foam.current]
    if (!g || !p || !f) return
    const t = clock.elapsedTime
    const flight = game.flight?.dock === dock ? game.flight : null
    const a = flight ? aloft(flight) : null
    g.visible = !flight?.held
    const calm = a && !a.wet ? 0.25 : 1
    g.position.set(a?.x ?? dock.x, (a?.y ?? dock.water) + 0.06 + Math.sin(t * 1.3) * 0.035 * calm, a?.z ?? dock.z)
    g.rotation.set(-(a?.pitch ?? 0) + Math.sin(t * 0.9) * 0.012 * calm, a?.yaw ?? dock.yaw, Math.sin(t * 1.1 + 1) * 0.02 * calm, 'YXZ')
    p.rotation.z += dt * (a ? 4 + a.quick * 30 : 0)
    f.visible = !!a?.wet
    f.scale.set(1 + Math.sin(t * 23) * 0.12, 1, 1 + (a?.quick ?? 0) * 0.8)
  })
  return (
    <group ref={all}>
      <Solid rough={0.45} build={body} />
      <group position={[0, 0.42, 0.2]}><Solid rough={0.9} build={() => dodo(true)} /></group>
      <group ref={spin} position={[0, 0.84, 1.68]}><Solid rough={0.5} build={() => [put(box, '#8a5a34', [0, 0, 0], [1.6, 0.15, 0.05]), put(box, '#8a5a34', [0, 0, 0], [0.15, 1.6, 0.05]), ...pair((s) => [put(box, '#f0564a', [s * 0.74, 0, 0], [0.14, 0.155, 0.055]), put(box, '#f0564a', [0, s * 0.74, 0], [0.155, 0.14, 0.055])]), put(prism(0.03, 0.16, 0.3, 8), '#f0564a', [0, 0, 0.12], 1, [PI / 2, 0, 0])]} /></group>
      <mesh ref={foam} visible={false} geometry={wake}><meshBasicMaterial color="#ffffff" transparent opacity={0.6} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    </group>
  )
}
/** two white tails on the water behind the floats */
const wake = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, 1].flatMap((s) => [s * 0.98 - 0.12, 0, 0.4, s * 0.98 + 0.12, 0, 0.4, s * 1.5, 0, -4.4]), 3))
