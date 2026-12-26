import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { fightFrame } from '../acts'
import type { Game, HeroId, FormId } from '../game'
import { Hero } from '../Hero'
import type { Hue, KitId } from '../kits'
import { rock } from '../shape'
import { bone, put } from './person'
import { FightProps } from './FightProps'
import { type G, Lit, Solid } from './shared'

/** What is to be seen of a fight besides the bodies: sparks and flames, arcs, balls, beams, arms that are too long. */
export const HUES: Record<Hue, [number, number, number]> = { gold: [3, 2.1, 0.5], blue: [0.6, 1.8, 3.2], fire: [3.2, 1.1, 0.25], violet: [1.7, 0.5, 3.4], green: [0.6, 2.8, 1], white: [2.6, 2.7, 3], red: [3, 0.7, 0.5] }
const PI = Math.PI
/** a slice of moon, thin at both ends */
const crescent = () => {
  const s = new THREE.Shape()
  s.absarc(0, 0, 1, -1.25, 1.25, false)
  s.absarc(-0.34, 0, 0.98, 1.1, -1.1, true)
  return new THREE.ShapeGeometry(s, 14)
}
/** one wisp, pointing the way it flies */
const wisp = new THREE.OctahedronGeometry(1, 0)
const [EMBERS, ARCS, SHOTS] = [90, 4, 6]
const orb = (): G[] => [put(new THREE.IcosahedronGeometry(1, 2), '#fff', [0, 0, 0])]
const swirl = (): G[] => Array.from({ length: 5 }, (_, i) => put(new THREE.TorusGeometry(1.18, 0.055, 4, 18, 4.2), '#fff', [0, 0, 0], 1, [i * 1.26, i * 0.9, i]))
const arm = (): G[] => [bone('#f4b27c', [0, 0, 0], [1, 0, 0], 0.075, 0.075)]
const fist = (): G[] => [put(rock, '#f4b27c', [0.1, 0, 0], [0.95, 0.85, 0.85]), ...[-0.48, -0.16, 0.16, 0.48].map((z) => bone('#e89c64', [0.55, 0.42, z], [0.95, -0.2, z], 0.22, 0.2))]

export function FightFx({ game, who, kit }: { game: Game; who: { id: HeroId | FormId; mode: number }; kit: KitId }) {
  const m = useMemo(() => ({ o: new THREE.Object3D(), c: new THREE.Color(), arc: crescent() }), [])
  const [embers, arcs, shots, ball, ring, sleeve, knuckles, beam, moon] = [useRef<THREE.InstancedMesh>(null), useRef<(THREE.Mesh | null)[]>([]), useRef<(THREE.Group | null)[]>([]), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  useFrame(({ clock }) => {
    const s = game.side
    const t = clock.elapsedTime
    const { o, c } = m
    if (embers.current) {
      s.embers.slice(-EMBERS).forEach((e, i) => {
        const u = Math.min(1, e.t / e.life)
        o.position.set(e.x, e.y, 0.5)
        o.rotation.set(0, 0, Math.atan2(e.vy, e.vx))
        o.scale.set(e.size * (1 - u) * (1 + Math.hypot(e.vx, e.vy) * 0.14), e.size * (1 - u) * 0.55, e.size * 0.3)
        o.updateMatrix()
        embers.current!.setMatrixAt(i, o.matrix)
        const [r, g, b] = HUES[e.hue]
        // white hot, then its own colour, then dark
        embers.current!.setColorAt(i, c.setRGB(r + (1 - u) * 0.6, g + (1 - u) * 0.6, b + (1 - u) * 0.6).multiplyScalar(1 - u * 0.6))
      })
      embers.current.count = Math.min(EMBERS, s.embers.length)
      embers.current.instanceMatrix.needsUpdate = true
      if (embers.current.instanceColor) embers.current.instanceColor.needsUpdate = true
    }
    arcs.current.forEach((a, i) => {
      if (!a) return
      const q = s.arcs[i]
      const u = q ? q.t / 0.2 : 2
      a.visible = u < 1
      if (u >= 1) return
      a.position.set(q.x + q.dir * u * 0.3, q.y, 0.6)
      a.rotation.set(0, q.dir > 0 ? 0 : PI, q.roll + (u - 0.5) * 1.1)
      a.scale.set(q.size * (0.9 + u * 0.5), q.size * (1 + u * 0.25), 1)
      const mat = a.material as THREE.MeshBasicMaterial
      mat.color.setRGB(...HUES[q.hue])
      mat.opacity = (1 - u) * 0.9
    })
    shots.current.forEach((g, i) => {
      if (!g) return
      const q = s.shots[i]
      g.visible = !!q && !q.move.prop && q.kind !== 'crawl' && q.t < 5
      if (!g.visible) return
      g.position.set(q.x, q.y, 0)
      g.rotation.set(t * 11, 0, t * 7)
      g.scale.setScalar(q.size * 0.36 * (1 + Math.sin(t * 40) * 0.12))
      const mat = (g.children[0].children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial
      mat.color.setRGB(...HUES[q.hue])
      ;((g.children[1].children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.setRGB(...HUES[q.hue]).multiplyScalar(0.6)
    })
    const q = s.move
    const on = (fx: string) => q?.m.fx === fx
    const [hx, hy] = [game.x + s.dir * 0.72, s.y + 1.02]
    // a ball in the palm of the hand
    if (ball.current && ring.current) {
      const grown = q && on('orb') ? Math.min(1, q.t / q.m.at) * (q.m.size ?? 0.4) : 0
      ball.current.visible = ring.current.visible = grown > 0.02
      for (const g of [ball.current, ring.current]) { g.position.set(hx + s.dir * grown * 0.8, hy, 0.1); g.scale.setScalar(Math.max(0.01, grown * (1 + Math.sin(t * 50) * 0.05))) }
      ring.current.rotation.set(t * 17, t * 13, 0)
    }
    // an arm that goes on and on
    if (sleeve.current && knuckles.current) {
      const far = q && on('arm') ? (() => { const u = q.t; const { at, more, reach } = q.m; const last = more?.length ? more[more.length - 1] : 0; if (more) { const beat = Math.min(1, Math.abs(Math.sin(u * 40))); return u < at + last + 0.1 ? 0.3 + beat * (reach - 0.8) : 0 } return u < at * 0.7 ? 0 : u < at ? ((u - at * 0.7) / (at * 0.3)) * (reach - 0.6) : Math.max(0, 1 - (u - at - 0.06) / 0.2) * (reach - 0.6) })() : 0
      const show = far > 0.05
      // it ends where he is
      const gap = s.fighting ? (s.rival.x - game.x) * s.dir - (q?.m.size ?? 0.2) * 0.6 : 99
      sleeve.current.visible = knuckles.current.visible = show
      if (show && q) {
        const roll = q.m.pose === 'lift' ? 1.25 : q.m.more ? Math.sin(q.t * 61) * 0.14 : 0
        const [ax, ay] = [game.x + s.dir * 0.4, s.y + 1.0]
        const len = q.m.pose === 'lift' ? Math.min(1.5, far) : !q.m.more && s.rival.mode !== 'down' && gap > 0.6 && far > gap - 0.6 ? Math.max(0.3, gap - 0.75) : far
        sleeve.current.position.set(ax, ay, 0.12); sleeve.current.rotation.set(0, s.dir > 0 ? 0 : PI, roll); sleeve.current.scale.set(len, 1, 1)
        const size = q.m.size ?? 0.2
        const puffed = size > 0.5 ? Math.max(0.2, Math.min(1, q.t / (q.m.at * 0.9))) : 1
        knuckles.current.position.set(ax + s.dir * Math.cos(roll) * (len + size * puffed * 0.5), ay + Math.sin(roll) * len, 0.12); knuckles.current.rotation.set(0, s.dir > 0 ? 0 : PI, roll); knuckles.current.scale.setScalar(size * puffed)
      }
    }
    // a beam from here to the edge of the picture
    if (beam.current) {
      const fire = !!q && on('beam') && q.t > q.m.at
      beam.current.visible = fire
      if (fire && q) {
        const u = q.t - q.m.at
        const long = Math.min(q.m.reach, u * 60)
        const fade = Math.min(1, Math.max(0, (q.m.at + 0.72 - q.t) / 0.12))
        beam.current.position.set(hx, hy - 0.08, 0)
        beam.current.rotation.y = s.dir > 0 ? 0 : PI
        beam.current.scale.set(long, (q.m.size ?? 1) * fade * (1 + Math.sin(t * 70) * 0.1) + 0.001, (q.m.size ?? 1) * fade + 0.001)
        const [a, b] = beam.current.children as THREE.Mesh[]
        ;(b.material as THREE.MeshBasicMaterial).color.setRGB(...HUES[q.m.hue ?? 'blue']).multiplyScalar(0.6)
        a.rotation.x = t * 20
        if (Math.random() < 0.6) s.puff(1, game.x + s.dir * (1 + Math.random() * long * 0.8), hy + (Math.random() - 0.5) * 0.7, q.m.hue ?? 'blue', 2, 0.14)
      }
    }
    // behind the big ones: a moon
    if (moon.current) {
      const cut = s.cut
      moon.current.visible = !!cut
      if (cut) { const u = cut.t / 0.75; moon.current.position.set(game.x, s.y + 1.25, -0.9); moon.current.scale.setScalar(1.2 + Math.sin(Math.min(1, u * 1.6) * PI * 0.5) * 1.3); moon.current.rotation.z = u * 0.8; const mat = moon.current.material as THREE.MeshBasicMaterial; mat.color.setRGB(...HUES[cut.hue]); mat.opacity = Math.min(1, (1 - u) * 3) * 0.75 }
    }
  })
  // two more of you, half a beat behind
  const twin = (k: 1 | -1) => (g: THREE.Group, t: number) => {
    const s = game.side
    const q = s.move
    const show = !!q && q.m.fx === 'twins'
    if (show && q) { g.position.set(s.fighting ? s.rival.x + (k > 0 ? 1.05 : -1.05) : game.x + s.dir * (1.2 + k * 0.7), s.y + (s.fighting ? s.rival.y * 0.8 : 0), -0.1); g.rotation.y = -k * 1.57 }
    return { pace: 0, show, frame: show ? fightFrame(s, t + k) : null }
  }
  return (
    <>
      <instancedMesh ref={embers} args={[wisp, undefined, EMBERS]} frustumCulled={false}><meshBasicMaterial toneMapped={false} /></instancedMesh>
      {Array.from({ length: ARCS }, (_, i) => <mesh key={i} ref={(q) => void (arcs.current[i] = q)} geometry={m.arc} visible={false}><meshBasicMaterial transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>)}
      {Array.from({ length: SHOTS }, (_, i) => <group key={i} ref={(q) => void (shots.current[i] = q)} visible={false}><group><Lit color={[1, 1, 1]} build={orb} /></group><group><Lit color={[1, 1, 1]} build={swirl} /></group></group>)}
      <group ref={ball} visible={false}><Lit color={[0.35, 0.95, 1.7]} build={orb} /></group><group ref={ring} visible={false}><Lit color={[1.5, 1.9, 2.2]} build={swirl} /></group>
      <group ref={sleeve} visible={false}><Solid rough={0.6} build={arm} /></group><group ref={knuckles} visible={false}><Solid rough={0.6} build={fist} /></group>
      <group ref={beam} visible={false}>
        <mesh position={[0.5, 0, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.13, 0.1, 1, 10]} /><meshBasicMaterial color={[1.5, 1.6, 1.7]} toneMapped={false} /></mesh>
        <mesh position={[0.5, 0, -0.05]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.34, 0.24, 1, 10]} /><meshBasicMaterial transparent opacity={0.42} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh>
      </group>
      <mesh ref={moon} geometry={m.arc} visible={false}><meshBasicMaterial transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
      <FightProps key={kit} game={game} kit={kit} />
      {who.id === 'tails' && ([1, -1] as const).map((k) => <Hero key={k} id="tails" mode={who.mode} pose={twin(k)} />)}
    </>
  )
}
