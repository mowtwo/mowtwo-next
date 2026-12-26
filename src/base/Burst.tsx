import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { PropModel } from './areas/FightProps'
import { HUES } from './areas/FightFx'
import type { Game } from './game'
import type { Move } from './kits'
import { styleOf, TIMES } from './sign'

/** What the big move looks like from outside: whatever flies, falls or shines, and the bang at the end of it. */
const PI = Math.PI
const [SPARKS, FALL] = [26, 9]
const glow = (opacity: number, side: THREE.Side = THREE.FrontSide) => <meshBasicMaterial transparent opacity={opacity} depthWrite={false} toneMapped={false} side={side} blending={THREE.AdditiveBlending} />
const rock = new THREE.OctahedronGeometry(1)
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }
const shade = (m: THREE.Mesh | THREE.InstancedMesh | null, c: readonly [number, number, number], o: number) => { if (!m) return; const q = m.material as THREE.MeshBasicMaterial; q.color.setRGB(...(c as [number, number, number])); q.opacity = o }

export default function CastFx({ game, move }: { game: Game; move: Move }) {
  const [core, shell, orb, ring, flash, trail] = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  const [all, arcs, sparks, things] = [useRef<THREE.Group>(null), useRef<(THREE.Mesh | null)[]>([]), useRef<THREE.InstancedMesh>(null), useRef<(THREE.Group | null)[]>([])]
  const o = useRef(new THREE.Object3D())
  const style = styleOf(move)
  const hue = HUES[move.hue ?? 'gold']
  const size = move.size ?? 1
  const many = move.prop ? (style === 'rain' ? FALL : 1) : 0
  useFrame(({ clock }) => {
    const g = all.current
    const c = game.cast
    if (!g) return
    g.visible = !!c && c.m === move && !game.hidden
    if (!g.visible || !c) return
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const [{ t, far }, { go, hit, end }, now] = [c, TIMES[style], clock.elapsedTime]
    // everything inside is laid out along +Z, from where it began
    g.position.set(ox + c.fx, oy, oz + c.fz)
    g.rotation.y = c.yaw
    const charge = Math.min(1, t / go)
    const fly = Math.max(0, Math.min(1, (t - go) / (hit - go)))
    const after = Math.max(0, (t - hit) / (end - hit))
    const own = game.x === c.fx && game.z === c.fz ? 0 : Math.hypot(game.x - c.fx, game.z - c.fz)
    for (const m of [core.current, shell.current, orb.current, ring.current, flash.current, trail.current]) if (m) m.visible = false
    arcs.current.forEach((a) => { if (a) a.visible = false })
    things.current.forEach((a) => { if (a) a.visible = false })
    const bright = (m: THREE.Mesh | null, x: number, y: number, z: number, s: number, op: number) => { if (!m) return; m.visible = op > 0.01; m.position.set(x, y, z); m.scale.setScalar(s); shade(m, hue, op) }
    if (style === 'beam') {
      if (t < go) { bright(orb.current, 0, 1.05, 0.55, 0.08 + charge * 0.3 + Math.sin(now * 50) * 0.03, 0.9); bright(trail.current, 0, 0.9, 0.1, 0.5 + charge * 0.7, 0.18 * charge) } else {
        const open = Math.min(1, fly * 2) * (1 - Math.max(0, after - 0.75) * 4)
        const long = Math.max(0.1, far * fly)
        const wide = 0.3 * size * Math.max(0.01, open) * (1 + Math.sin(now * 70) * 0.09)
        for (const [m, w, op] of [[core.current, wide * 0.5, 1], [shell.current, wide * 1.25, 0.35]] as const) if (m) { m.visible = open > 0.01; m.position.set(0, 1.05, 0.5 + long / 2); m.scale.set(w, long, w); shade(m, m === core.current ? [3, 3, 3] : hue, op) }
        if (fly >= 1 && open > 0) bright(orb.current, 0, 1.05, 0.5 + long, wide * (2.1 + Math.sin(now * 43) * 0.4), 0.55)
      }
    }
    if (style === 'ball') {
      const s = 0.32 * size
      if (!many) { bright(orb.current, 0, 1.05, t < go ? 0.6 : 0.6 + (far - 0.6) * fly, t < go ? s * charge : s, after > 0 ? 0 : 0.95); if (t > go && !after) bright(trail.current, 0, 1.05, 0.3 + (far - 0.6) * fly, s * 1.5, 0.3) }
    }
    if (style === 'kick') {
      if (t < go) bright(orb.current, 0, 0.35 + game.lift, 0.15, 0.1 + charge * 0.22, 0.85 * charge)
      else if (!after) {
        // a comet, foot first
        bright(orb.current, 0, 0.35 + game.lift, own + 0.45, 0.45, 0.9)
        const m = shell.current
        if (m) { const drop = Math.atan2(far, 2.9); m.visible = true; m.position.set(0, 0.55 + game.lift, own - 0.55); m.rotation.set(PI / 2 + (PI / 2 - drop), 0, 0); m.scale.set(0.5, 2.4, 0.5); shade(m, hue, 0.42) }
      }
    } else if (shell.current) shell.current.rotation.set(PI / 2, 0, 0)
    if (style === 'rush') arcs.current.forEach((a, i) => {
      if (!a) return
      const u = (t - go - i * 0.1) / 0.24
      a.visible = u > 0 && u < 1
      if (!a.visible) return
      a.position.set((i % 2 ? 0.3 : -0.3), 1 + (rnd(i) - 0.5) * 0.7, Math.min(far, own) + 0.55)
      a.rotation.set(-0.4 + rnd(i + 5) * 0.8, 0, i * 2.1 - u * 2.4)
      a.scale.setScalar((0.8 + u * 0.7) * size)
      shade(a, hue, (1 - u) * 0.95)
    })
    things.current.forEach((a, i) => {
      if (!a) return
      if (style === 'rain') {
        const u = (t - go - i * 0.11) / 0.42
        if (u < 0 || u > 1.5) return
        const [r, b] = [Math.sqrt(rnd(i)) * 1.7, i * 2.4]
        a.visible = true
        a.position.set(Math.cos(b) * r, Math.max(0.25, 6 * (1 - u)), far + Math.sin(b) * r)
        a.rotation.set(0, 0, move.prop === 'arrow' || move.prop === 'rocket' ? -PI / 2 : u * 4 + i)
        a.scale.setScalar(size * 0.8 * (u > 1 ? Math.max(0.01, 3 - u * 2) : 1))
      } else if (style === 'giant') {
        if (t < go * 0.6) return
        const u = Math.min(1, (t - go * 0.6) / (hit - go * 0.6))
        a.visible = after < 0.95
        a.position.set(0, 0.8 * size * 0.5 + 8 * (1 - u * u), far)
        a.rotation.set(0, PI, after ? Math.sin(after * 20) * 0.08 * (1 - after) : 0)
        a.scale.setScalar(size * (after > 0.7 ? Math.max(0.01, 1 - (after - 0.7) / 0.25) : 1))
      } else if (style === 'ride') {
        // from behind, past you, and on
        const u = (t - 0.1) / (end - 0.1)
        if (u < 0) return
        a.visible = u < 0.98
        a.position.set(1.35, 0.02, -7 + (far + 9) * Math.min(1, u * 1.25))
        a.rotation.set(0, -PI / 2, 0)
        a.scale.setScalar(size * Math.min(1, u * 6) * (u > 0.85 ? Math.max(0.01, (1 - u) / 0.15) : 1))
      } else if (style === 'ball') {
        a.visible = !after
        a.position.set(0, 1.05, t < go ? 0.6 : 0.6 + (far - 0.6) * fly); a.rotation.set(0, -PI / 2, 0); a.scale.setScalar(size * Math.max(0.01, charge))
      } else {
        a.visible = t > go * 0.4 && after < 0.8
        a.position.set(0.25, 1.1 + game.lift, own + 0.7); a.rotation.set(0, -PI / 2, Math.sin(now * 34) * 0.9); a.scale.setScalar(size * 0.9)
      }
    })
    // where it ends up
    const [bang, high] = [after > 0 ? Math.min(1, after * 1.6) : 0, style === 'beam' || style === 'ball' ? 1.05 : 0.35]
    const at = style === 'beam' ? 0.5 + far : far
    if (bang > 0 && bang < 1) {
      const m = ring.current
      if (m) { m.visible = true; m.position.set(0, 0.08, at); m.scale.setScalar(0.4 + (1 - (1 - bang) ** 3) * 2.6); shade(m, hue, 0.9 * (1 - bang)) }
      if (style !== 'beam') bright(flash.current, 0, high, at, 0.4 + bang * 1.3 * Math.max(1, size * 0.7), 0.7 * (1 - bang) ** 2)
    }
    const q = sparks.current
    if (q) {
      const d = o.current
      q.visible = bang > 0 && after < 1
      shade(q, hue, 1 - after)
      for (let i = 0; i < SPARKS && q.visible; i++) {
        const [a, v, s] = [i * 2.4, 1.2 + rnd(i) * 3, (hit - end) * -after]
        d.position.set(Math.cos(a) * v * s, Math.max(0.05, high + (2 + rnd(i + 40) * 3) * s - 5 * s * s), at + Math.sin(a) * v * s)
        d.rotation.set(a, a * 2 + s * 8, 0)
        d.scale.setScalar(0.09 * (1 - after) * (0.5 + rnd(i + 9)))
        d.updateMatrix()
        q.setMatrixAt(i, d.matrix)
      }
      q.instanceMatrix.needsUpdate = true
    }
  })
  return (
    <group ref={all} visible={false}>
      <mesh ref={core} rotation-x={PI / 2}><cylinderGeometry args={[1, 0.7, 1, 10, 1, true]} />{glow(1, THREE.DoubleSide)}</mesh>
      <mesh ref={shell} rotation-x={PI / 2}><cylinderGeometry args={[1, 0.6, 1, 12, 1, true]} />{glow(0.35, THREE.DoubleSide)}</mesh>
      <mesh ref={orb}><icosahedronGeometry args={[1, 1]} />{glow(0.9)}</mesh>
      <mesh ref={trail}><icosahedronGeometry args={[1, 1]} />{glow(0.3)}</mesh>
      <mesh ref={flash}><icosahedronGeometry args={[1, 1]} />{glow(0.7)}</mesh>
      <mesh ref={ring} rotation-x={-PI / 2}><ringGeometry args={[0.82, 1, 36]} />{glow(0.9, THREE.DoubleSide)}</mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} ref={(e) => { arcs.current[i] = e }} visible={false}><ringGeometry args={[0.72, 0.95, 20, 1, 0, 2.4]} />{glow(0.9, THREE.DoubleSide)}</mesh>)}
      <instancedMesh ref={sparks} args={[rock, undefined, SPARKS]} frustumCulled={false}>{glow(1)}</instancedMesh>
      {Array.from({ length: many }, (_, i) => <group key={`${move.id}${i}`} ref={(e) => { things.current[i] = e }} visible={false}><PropModel id={move.prop!} /></group>)}
    </group>
  )
}
