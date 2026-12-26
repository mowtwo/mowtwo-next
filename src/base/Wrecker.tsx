import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { Lit, Solid } from './areas/shared'
import type { Game } from './game'
import { block, bone, half, hull, pair, prism, put, solid, torus, type G } from './shape'

/**
 * A steel ball with a hamster in it. On the move it is shut and it rolls; stand still and the lid
 * comes up, four legs fold out, two pairs of guns with them, and somebody looks round.
 */
const PI = Math.PI
const R = 0.82
const [STEEL, DARK, PAINT] = ['#8d97a6', '#2c313c', '#f0a02a']
const lid = (): G[] => [
  put(half, STEEL, [0, 0, 0], R), put(torus(R * 0.99, 0.035), DARK, [0, 0.01, 0], 1, [PI / 2, 0, 0]),
  // a painted band over the top, so you can see it turn, and rivets
  ...[-0.3, 0.3].map((x) => put(torus(Math.sqrt(R * R - x * x) + 0.004, 0.03, PI), DARK, [x, 0, 0], 1, [0, PI / 2, 0])), ...[0.25, 0.75, 1.25, 1.75, 2.25, 2.75].map((a) => put(block(0.44, 0.035, 0.27, 0.012), PAINT, [0, Math.sin(a) * R * 0.985, Math.cos(a) * R * 0.985], 1, [PI / 2 - a, 0, 0])),
  ...pair((s) => [put(prism(0.27, 0.33, 0.07, 10), PAINT, [s * 0.755, 0.2, 0], 1, [0, 0, -s * (PI / 2 - 0.25)]), put(prism(0.15, 0.15, 0.09, 8), DARK, [s * 0.775, 0.205, 0], 1, [0, 0, -s * (PI / 2 - 0.25)])]),
]
const bowl = (): G[] => [
  put(half, '#79828f', [0, 0, 0], R, [PI, 0, 0]), ...[-0.3, 0.3].map((x) => put(torus(Math.sqrt(R * R - x * x) + 0.004, 0.03, PI), DARK, [x, 0, 0], 1, [PI, PI / 2, 0])), ...[0.4, 1.1, 2.04, 2.74].map((a) => put(block(0.44, 0.035, 0.27, 0.012), PAINT, [0, -Math.sin(a) * R * 0.985, Math.cos(a) * R * 0.985], 1, [PI / 2 + a, 0, 0])),
  ...pair((s) => [put(prism(0.12, 0.16, 0.06, 8), DARK, [s * 0.75, -0.24, 0], 1, [0, 0, -s * (PI / 2 + 0.3)])]),
]
const pilot = (): G[] => [
  put(prism(0.62, 0.55, 0.12, 12), DARK, [0, 0.02, 0]),
  // a round body that is mostly cheeks
  put(hull([[0.3, 0.1, 0.24], [0.32, 0.1, -0.24], [0.36, 0.34, 0.2], [0.34, 0.36, -0.22], [0.26, 0.62, 0.18], [0.24, 0.62, -0.2], [0.1, 0.72, 0.08], [0.1, 0.72, -0.1], [0.14, 0.36, 0.36], [0.14, 0.12, 0.3]]), '#e0913c'), put(hull([[0.2, 0.12, 0.32], [0.24, 0.32, 0.33], [0.13, 0.44, 0.37], [0.1, 0.1, 0.3], [0.15, 0.3, 0.41]]), '#fff1dc'),
  put(prism(0.04, 0.03, 0.05, 6), '#d8606a', [0, 0.43, 0.4], 1, [PI / 2, 0, 0]), put(block(0.07, 0.07, 0.03, 0.008), '#ffffff', [0, 0.32, 0.41]),
  ...pair((s) => [put(prism(0.1, 0.06, 0.06, 8), '#e0913c', [s * 0.24, 0.72, 0], 1, [PI / 2, 0, -s * 0.4]), put(prism(0.06, 0.04, 0.03, 8), '#e8a0a0', [s * 0.24, 0.72, 0.035], 1, [PI / 2, 0, -s * 0.4]), put(torus(0.105, 0.028), '#3a4252', [s * 0.115, 0.535, 0.24], 1, [-0.25, s * 0.25, 0]), bone('#e0913c', [s * 0.26, 0.28, 0.16], [s * 0.14, 0.2, 0.42], 0.055, 0.045), bone('#3a4252', [s * 0.2, 0.54, 0.2], [s * 0.27, 0.55, -0.2], 0.022, 0.022)]), bone('#3a4252', [-0.27, 0.55, -0.2], [0.27, 0.55, -0.2], 0.022, 0.022),
]
/** one leg, straight out along +Z from the hip: it is turned to where it belongs */
const legOf = (): G[] => [put(prism(0.12, 0.12, 0.2, 8), DARK, [0, 0, 0.02], 1, [0, 0, PI / 2]), bone(STEEL, [0, 0, 0.04], [0, 0.2, 0.46], 0.085, 0.075), put(prism(0.09, 0.09, 0.17, 8), PAINT, [0, 0.2, 0.46], 1, [0, 0, PI / 2]), put(solid([[0.07, 0.24, 0.42], [-0.07, 0.24, 0.42], [0.07, 0.16, 0.55], [-0.07, 0.16, 0.55], [0.05, -0.62, 0.72], [-0.05, -0.62, 0.72], [0, -0.62, 0.6]]), DARK), put(block(0.17, 0.06, 0.2, 0.02), STEEL, [0, -0.62, 0.69])]
const guns = (): G[] => pair((s) => [put(block(0.16, 0.22, 0.34, 0.03), DARK, [s * 0.86, 0.12, 0.08]), ...[-0.06, 0.06].map((y) => put(prism(0.035, 0.035, 0.42, 8), '#596273', [s * 0.86, 0.12 + y, 0.42], 1, [PI / 2, 0, 0])), put(block(0.17, 0.05, 0.2, 0.01), PAINT, [s * 0.86, 0.24, 0.02])])
const HIPS = [0.72, -0.72, PI - 0.72, PI + 0.72]

export function Wrecker({ game, feed }: { /** none: a model of one, standing */ game?: Game; /** somebody else's: where it is, and whether it is rolling */ feed?: () => { x: number; z: number; roll: boolean } }) {
  const [core, top, crew, arms] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const legs = useRef<(THREE.Group | null)[]>([])
  const s = useRef({ x: 0, z: 0, still: 0, open: game || feed ? 0 : 1, turn: 0 })
  useFrame(({ clock }, delta) => {
    const [c, l, p, a] = [core.current, top.current, crew.current, arms.current]
    if (!c || !l || !p || !a) return
    const [q, t, dt] = [s.current, clock.elapsedTime, Math.min(0.05, delta)]
    if (game) {
      const far = game.area.drive ? game.race.speed * dt : Math.min(0.6, Math.hypot(game.x - q.x, game.z - q.z))
      q.x = game.x; q.z = game.z
      q.still = Math.abs(far) > 0.002 || game.hop.y > 0 ? 0 : q.still + dt
      const open = q.still > 0.3 && !game.area.drive && game.hop.y <= 0
      q.open = Math.min(1, Math.max(0, q.open + (open ? 2.6 : -5) * dt))
      q.turn += far / R
      // the right way up before anybody opens the lid
      if (q.still > 0) { const home = Math.round(q.turn / (PI * 2)) * PI * 2; q.turn += (home - q.turn) * Math.min(1, dt * 9) }
    }
    if (feed) {
      const at = feed()
      q.turn += Math.min(0.6, Math.hypot(at.x - q.x, at.z - q.z)) / R
      q.x = at.x; q.z = at.z
      q.open = Math.min(1, Math.max(0, q.open + (at.roll ? -5 : 2.6) * dt))
      if (!at.roll) { const home = Math.round(q.turn / (PI * 2)) * PI * 2; q.turn += (home - q.turn) * Math.min(1, dt * 9) }
    }
    const k = q.open * q.open * (3 - 2 * q.open)
    c.position.y = R + k * 0.02 + (k > 0.9 ? Math.sin(t * 2.2) * 0.012 : 0)
    c.rotation.x = q.turn
    l.position.y = k * 0.62; l.position.z = -k * 0.3; l.rotation.x = -k * 0.5
    p.visible = k > 0.05
    p.scale.setScalar(0.6 + k * 0.4)
    p.rotation.y = Math.sin(t * 0.9) * 0.4 * k
    a.visible = k > 0.05
    a.scale.set(0.75 + k * 0.25, k, k)
    legs.current.forEach((g) => { if (g) { g.visible = k > 0.05; g.scale.setScalar(Math.max(0.01, k)) } })
  })
  return (
    <group ref={core} position-y={R}>
      <Solid rough={0.4} metal={0.45} build={bowl} />
      <Lit color={[2.6, 1.5, 0.4]} build={() => pair((q) => [put(torus(0.2, 0.014), '#fff', [q * 0.79, -0.08, 0], 1, [0, PI / 2, 0])])} />
      <group ref={top}><Solid rough={0.4} metal={0.45} build={lid} /></group>
      <group ref={crew} visible={false}><Solid rough={0.8} build={pilot} /><Lit color={[0.6, 2.2, 2.8]} build={() => pair((q) => [put(prism(0.08, 0.08, 0.02, 10), '#fff', [q * 0.115, 0.535, 0.25], 1, [PI / 2 - 0.25, 0, -q * 0.25])])} /></group>
      <group ref={arms} visible={false}><Solid rough={0.4} metal={0.45} build={guns} /></group>
      {HIPS.map((r, i) => <group key={i} rotation-y={r}><group ref={(e) => { legs.current[i] = e }} position={[0, -0.17, 0.62]} visible={false}><Solid rough={0.45} metal={0.4} build={legOf} /></group></group>)}
    </group>
  )
}
