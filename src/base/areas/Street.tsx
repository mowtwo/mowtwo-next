import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import type { Clash, Piece } from '../clash'
import type { Game } from '../game'
import { Pet } from '../Pet'
import { rock, solid, star } from '../shape'
import { ROPE } from '../beat'
import { DISH, PLAYERS } from '../street'
import { Chatter, hop, type Move, One, shake } from './cast'
import { b, block, bone, hull, INK, mop, pair, person, plate, prism, put, spikes, torus } from './person'
import { box, flat, type G, Lit, painted, Solid, Spin, type V3 } from './shared'

/** Half past four, low sun, a dish in the middle of the road. */
const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 24634.63; return v - Math.floor(v) }
const dark = (c: string, k: number) => `#${new THREE.Color(c).multiplyScalar(k).getHexString()}`

/* ---------- what they throw ---------- */
const blade = (n: number, r0: number, r1: number, twist: number): [number, number][] => Array.from({ length: n * 3 }, (_, i) => { const a = (Math.floor(i / 3) / n) * PI * 2 + [0, twist, twist * 1.5][i % 3]; const r = [r0, r1, r0 * 0.98][i % 3]; return [Math.cos(a) * r, Math.sin(a) * r] })
/** its point on the ground, about a metre across */
const topOf = (p: Piece): G[] => {
  const [c, t] = [p.color, p.trim]
  if (p.id === 'wooden') return [put(prism(0.42, 0.36, 0.24, 12), c, [0, 0.58, 0]), put(prism(0.36, 0.05, 0.42, 12), dark(c, 0.85), [0, 0.26, 0]), put(prism(0.03, 0.05, 0.06, 6), '#c8ccd4', [0, 0.04, 0]), ...[0.52, 0.62].map((y) => put(torus(0.41, 0.022), t, [0, y, 0], 1, flat)), put(prism(0.05, 0.06, 0.08, 8), dark(c, 0.7), [0, 0.74, 0])]
  const n = { azure: 3, tiger: 4, phoenix: 5, turtle: 6 }[p.id] ?? 4
  const lay = (pts: [number, number][], d: number, col: string, y: number) => put(plate(pts, d, 0.02), col, [0, y, 0], 1, flat)
  return [
    put(prism(0.05, 0.02, 0.12, 6), '#c8ccd4', [0, 0.06, 0]), put(prism(0.24, 0.07, 0.2, 9), '#3a4250', [0, 0.2, 0]), lay(blade(n, 0.38, 0.52, 0.45), 0.1, '#b8c0cc', 0.34), lay(blade(n, 0.34, p.id === 'turtle' ? 0.47 : 0.55, p.id === 'turtle' ? 0.5 : 0.75), 0.13, c, 0.46), lay(blade(n, 0.2, 0.36, 0.6), 0.09, t, 0.56), put(prism(0.12, 0.16, 0.12, 6), dark(c, 0.7), [0, 0.64, 0]), put(plate(star(0.09, 0.04, n), 0.03), t, [0, 0.71, 0], 1, flat),
  ]
}
const yoyoOf = (p: Piece): G[] => pair((s) => [
  put(prism(0.44, 0.34, 0.2, 14), p.color, [0, 0, s * 0.15], 1, [s * PI / 2, 0, 0]), put(torus(0.4, 0.035), p.trim, [0, 0, s * 0.22]),
  ...(p.id === 'gaze' ? [put(prism(0.2, 0.2, 0.05, 14), '#3a7ab8', [0, 0, s * 0.27], 1, [PI / 2, 0, 0]), put(prism(0.09, 0.09, 0.07, 10), INK, [0, 0, s * 0.28], 1, [PI / 2, 0, 0])]
    : p.id === 'last' ? ['#ff5a6a', '#ffb03a', '#ffe85a', '#6aff8a', '#5ac8ff', '#b46aff'].map((c, i) => put(rock, c, [Math.cos(i * 1.047) * 0.24, Math.sin(i * 1.047) * 0.24, s * 0.27], 0.085))
      : [put(plate(star(0.24, 0.1, p.id === 'frost' ? 6 : 5), 0.04), p.trim, [0, 0, s * 0.27])]),
])
/** shut: a ball with seams */
const shutOf = (p: Piece): G[] => p.id === 'glass'
  ? [b('#a8f0d8', [0, 0, 0], 0.36), ...[0, 1, 2].map((i) => put(torus(0.2 + i * 0.05, 0.03, 2.4), [p.trim, '#ffd84a', '#4a8af0'][i], [0, 0, 0], 1, [i, i * 1.3, 0]))]
  : [b(p.color, [0, 0, 0], 0.38), put(torus(0.375, 0.022), dark(p.color, 0.45), [0, 0, 0], 1, flat), put(torus(0.37, 0.022), dark(p.color, 0.45)), put(prism(0.13, 0.13, 0.05, 8), p.trim, [0, 0.36, 0]), ...pair((s) => [put(prism(0.1, 0.12, 0.04, 6), p.trim, [s * 0.36, 0, 0], 1, [0, 0, PI / 2])])]
/** open: whoever lives in it, the shell worn as armour. Looks along +Z */
const openOf = (p: Piece): G[] => {
  const [c, t, d] = [p.color, p.trim, dark(p.color, 0.6)]
  const shell = pair((s) => [put(solid(([[0, 0, 0.18], [0, 0.34, 0.05], [0.3, 0.26, 0], [0.34, 0, 0.1], [0.3, 0.1, -0.2], [0.05, 0.3, -0.22]] as V3[]).map(([x, y, z]): V3 => [x * s, y, z])), c, [s * 0.14, 0.42, -0.06])])
  const eyes = (y: number, z: number, w = 0.07) => pair((s) => [bone(t, [s * w, y, z], [s * (w + 0.06), y + 0.025, z - 0.04], 0.02, 0.01)])
  if (p.id === 'glass') return shutOf(p).map((g) => g.translate(0, 0.4, 0))
  if (p.id === 'tide') return [...Array.from({ length: 9 }, (_, i) => { const q = (k: number): V3 => [Math.sin(k * 0.95) * 0.24, 0.12 + (k > 4 ? (k - 4) * 0.14 : 0), 0.05 - Math.cos(k * 0.95) * 0.24 + (k > 5 ? (k - 5) * 0.05 : 0)]; return bone(i % 2 ? c : d, q(i), q(i + 1), 0.12 - Math.max(0, 3 - i) * 0.02, 0.12) }), put(hull([[0.12, 0, 0], [0.09, 0.09, 0.06], [0.05, -0.02, 0.28], [0.1, -0.08, 0.02]]), c, [0.02, 0.9, 0.3]), ...pair((s) => [put(hull([[0.02, 0, 0], [0.02, 0.2, -0.16], [0, 0.02, -0.14]]), t, [s * 0.12 + 0.02, 0.92, 0.28], 1, [0, s * 0.5, 0])]), ...eyes(0.95, 0.44, 0.04)]
  if (p.id === 'gleam') return [put(hull([[0.14, 0.4, 0.05], [0.1, 0.7, 0.05], [0.12, 0.3, -0.1], [0.04, 0.5, 0.2]]), c), b(c, [0, 0.84, 0.1], [0.13, 0.13, 0.14]), put(hull([[0.05, 0, 0], [0, 0.04, 0], [0, -0.05, 0.17]]), t, [0, 0.82, 0.22]), ...pair((s) => [0, 1, 2, 3].map((i) => bone(i % 2 ? t : c, [s * 0.12, 0.62, -0.02], [s * (0.72 - i * 0.12), 1.0 - i * 0.2, -0.16], 0.07, 0.02))), ...pair((s) => [bone(t, [s * 0.07, 0.3, 0.02], [s * 0.08, 0.02, 0.06], 0.03, 0.025)]), ...eyes(0.88, 0.21, 0.04)]
  const beast = p.id === 'gloom'
  return [
    ...shell, put(hull([[0.2, 0.5, 0.05], [0.15, 0.2, 0.08], [0.16, 0.22, -0.16], [0.1, 0.62, 0]]), d), put(hull([[0.12, 0.02, 0], [0.1, 0.13, 0.06], [0.055, 0.02, 0.27], [0.1, -0.07, 0.03]]), c, [0, 0.74, 0.12]), put(hull([[0.08, 0, 0], [0.045, -0.02, 0.2], [0.06, -0.06, 0]]), d, [0, 0.67, 0.13]), ...eyes(0.82, 0.28, 0.05),
    ...pair((s) => [bone(d, [s * 0.14, 0.26, 0], [s * 0.19, 0.03, 0.05], 0.085, 0.07), bone(c, [s * 0.32, 0.52, 0.02], [s * 0.36, 0.34, 0.24], 0.07, 0.05), ...[-1, 0, 1].map((k) => bone(t, [s * 0.36 + k * 0.03, 0.33, 0.26], [s * 0.36 + k * 0.045, 0.28, 0.36], 0.016, 0.004)), beast ? put(hull([[0.05, 0, 0], [0, 0.18, -0.02], [0, 0, 0.05]]), c, [s * 0.09, 0.84, 0.1]) : bone(t, [s * 0.08, 0.86, 0.08], [s * 0.15, 1.05, -0.12], 0.035, 0.008), ...(beast ? [] : [put(solid(([[0, 0, 0], [0.55, 0.4, -0.1], [0.62, 0, -0.16], [0.3, -0.12, -0.08], [0.1, 0.05, -0.05]] as V3[]).map(([x, y, z]): V3 => [x * s, y, z])), t, [s * 0.12, 0.6, -0.16])])]),
    ...[0, 1, 2, 3].map((i) => bone(i % 2 ? c : d, [0, 0.24 - i * 0.04, -0.14 - i * 0.12], [0, 0.2 - i * 0.03, -0.26 - i * 0.12], 0.08 - i * 0.018, 0.062 - i * 0.018)),
  ]
}

/* ---------- the fight ---------- */
const FLOOR = 0.36
/** how high the dish is at that distance from its middle */
const bowl = (r: number) => FLOOR + 0.05 + Math.min(1, r / DISH.r) ** 2 * 0.42
function Fighter({ c, side, s }: { c: Clash; side: 'me' | 'foe'; s: 1 | -1 }) {
  const g = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const [shut, open, cord] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  const piece = c[side].piece
  const spin = useRef(0)
  const v = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) }), [])
  // you on the left, them on the right; out of the ring means off the edge
  const pose = (o: THREE.Group, t: number, dt: number) => {
    const lost = c.phase === 'over' && c.won === (side === 'foe')
    const mid = c.at * (DISH.r - 0.75)
    let x = mid + s * (0.42 + c.gap * 1.02)
    let [y, tilt] = [bowl(Math.abs(x)), 0]
    if (c.phase === 'rush') tilt = -s * Math.max(0, 1 - c.gap) * 0.2
    if (c.phase === 'back') { const u = c.t / 0.62; y += Math.sin(Math.min(1, u) * PI) * 0.26; tilt = Math.sin(u * 14) * 0.2 * (1 - Math.min(1, u)) }
    if (lost) {
      const u = Math.min(1.4, c.t)
      if (c.out) { x += s * u * 2.4; y += Math.sin(Math.min(1, u) * PI) * 1.5 - Math.max(0, u - 0.7) * 0.5; tilt = s * u * 5 } else tilt = s * Math.min(1.25, u * 1.6)
    } else if (c.phase === 'over') y += Math.abs(Math.sin(c.t * 6)) * 0.22 * Math.max(0, 1 - c.t * 0.4)
    y = Math.max(0.02, y)
    spin.current += dt * (lost ? Math.max(0, 1 - c.t) * 14 : 13 + c[side].spin * 9)
    o.position.set(DISH.x + x, y, DISH.z)
    o.rotation.set(0, 0, tilt + (piece.kind === 'top' ? Math.sin(t * 9 + s) * 0.05 * (1.6 - c[side].spin) : 0))
    if (inner.current) {
      if (piece.kind === 'top') inner.current.rotation.set(0, spin.current * s, 0)
      else if (piece.kind === 'yoyo') { inner.current.position.y = 0.5; inner.current.rotation.set(0, 0, spin.current * s) }
    }
    if (shut.current && open.current) {
      // shut while it rolls out; then it opens, and does not go back until it has lost
      const u = c.phase === 'ready' ? Math.min(1, Math.max(0, (c.t - 1.1) / 0.4)) : lost ? Math.max(0, 1 - c.t * 2.2) : 1
      shut.current.visible = u < 0.5
      open.current.visible = u >= 0.5
      shut.current.position.y = 0.38 + Math.sin(u * PI) * 0.2
      shut.current.rotation.z = c.phase === 'ready' ? -s * (1.7 - c.t) * 7 : 0
      shut.current.scale.setScalar(1 + u * 0.4)
      open.current.scale.setScalar((0.35 + Math.min(1, u) * 0.65) * 1.12)
      open.current.rotation.y = -s * PI / 2
      if (c.phase === 'ready' && c.t < 1.1) o.position.x += s * (1.1 - c.t) * 1.6
    }
    if (cord.current) {
      v.a.set(o.position.x, o.position.y + 0.5, o.position.z)
      v.b.set(DISH.x + s * 3.5, 1.5, DISH.z + 0.35)
      cord.current.position.copy(v.a).add(v.b).multiplyScalar(0.5)
      cord.current.scale.set(1, v.a.distanceTo(v.b), 1)
      cord.current.quaternion.setFromUnitVectors(v.up, v.b.sub(v.a).normalize())
      cord.current.visible = !(lost && c.out)
    }
  }
  useFrame(({ clock }, dt) => { if (g.current) pose(g.current, clock.elapsedTime, Math.min(0.05, dt)) })
  return (
    <>
      <group ref={g}>
        {piece.kind === 'ball' ? <><group ref={shut}><Solid rough={0.3} build={() => shutOf(piece)} /></group><group ref={open} visible={false}>{piece.mon ? <Pet line={piece.mon.line} stage={piece.mon.stage} pose={(o) => o.scale.setScalar([0.95, 0.75, 0.62][piece.mon!.stage])} /> : <Solid rough={0.4} build={() => openOf(piece)} />}</group></> : <group ref={inner}><Solid rough={0.32} metal={piece.id === 'wooden' ? 0 : 0.25} build={() => (piece.kind === 'top' ? topOf(piece) : yoyoOf(piece))} /></group>}
        {/* one of yours rides on its own top, and looks where it is going */}
        {piece.mon && piece.kind === 'top' && <Pet line={piece.mon.line} stage={piece.mon.stage} pose={(o, t) => { o.position.set(0, 0.52 + Math.abs(Math.sin(t * 5)) * 0.03, 0); o.rotation.y = -s * PI / 2; o.scale.setScalar([0.6, 0.48, 0.4][piece.mon!.stage]) }} />}
      </group>
      {piece.kind === 'yoyo' && <mesh ref={cord}><cylinderGeometry args={[0.012, 0.012, 1, 5]} /><meshBasicMaterial color="#fff8e0" /></mesh>}
    </>
  )
}
const SPARKS = 34
/** the ring of light, the sparks, and a floor that remembers */
function Bang({ game }: { game: Game }) {
  const [ring, bits, lamp] = [useRef<THREE.Mesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.PointLight>(null)]
  const s = useMemo(() => ({ o: new THREE.Object3D(), t: 9, n: 0, x: 0, big: 1, seen: null as Clash | null, hit: false }), [])
  useFrame((_, dt) => {
    const c = game.duel
    s.t += Math.min(0.05, dt)
    if (c && c.phase === 'hit' && !s.hit) { s.t = 0; s.n++; s.x = c.x * (DISH.r - 0.75); s.hit = true; s.big = 1 }
    if (c && c.phase !== 'hit') { if (s.hit && (c.grade === 'perfect' || c.phase === 'over')) { s.t = Math.min(s.t, 0.06); s.big = 1.7 } s.hit = false }
    const u = s.t / 0.55
    if (ring.current) {
      ring.current.visible = u < 1
      ring.current.position.set(DISH.x + s.x, bowl(Math.abs(s.x)) + 0.32, DISH.z)
      ring.current.scale.setScalar((0.2 + u * 1.7) * s.big)
      ;(ring.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - u) * 0.8
    }
    if (lamp.current) { lamp.current.position.set(DISH.x + s.x, 1.3, DISH.z + 0.6); lamp.current.intensity = Math.max(0, 1 - u * 1.6) * 7 * s.big }
    if (!bits.current) return
    let n = 0
    if (u < 1.4) for (let i = 0; i < SPARKS; i++) {
      const [a, e, k] = [rnd(i + s.n) * PI * 2, rnd(i * 2.3 + s.n) * 1.3, (1.6 + rnd(i * 5.1) * 2.8) * s.big]
      const T = s.t
      s.o.position.set(DISH.x + s.x + Math.cos(a) * Math.cos(e) * k * T, 0.8 + Math.sin(e) * k * T - 5 * T * T, DISH.z + Math.sin(a) * Math.cos(e) * k * T)
      s.o.rotation.set(T * 9, i, T * 7)
      s.o.scale.setScalar(0.055 * Math.max(0, 1 - u / 1.4) + 0.004)
      s.o.updateMatrix()
      bits.current.setMatrixAt(n++, s.o.matrix)
    }
    bits.current.count = n
    bits.current.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <mesh ref={ring} rotation={flat} visible={false}><ringGeometry args={[0.86, 1, 36]} /><meshBasicMaterial color={[2.6, 2, 0.8]} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>
      <instancedMesh ref={bits} args={[box, undefined, SPARKS]} frustumCulled={false}><meshBasicMaterial color={[3, 1.9, 0.5]} toneMapped={false} /></instancedMesh>
      <pointLight ref={lamp} color="#ffd88a" distance={6} intensity={0} />
    </>
  )
}

/* ---------- who is there ---------- */
const capkid = (): G[] => person({ top: '#e8a02a', legs: '#33507a', boots: '#e0402a', gloves: '#7a4a2c', arms: ['point', 'hold'], mouth: 'open', eyes: 'dots', brow: '#2a1c3a', extra: [
  ...mop('#2f3f8a', 1.66), ...spikes('#2f3f8a', 1.66, 0.18, [[0.8, 0.2, 0.1], [-0.8, 0.2, 0.1], [1.7, 0.1, 0.14], [-1.7, 0.1, 0.14], [2.6, 0, 0.14], [-2.6, 0, 0.14]], 0.07), b('#2a4a9a', [0, 1.8, -0.02], [0.225, 0.15, 0.225]), put(block(0.24, 0.035, 0.2, 0.02), '#2a4a9a', [0, 1.75, -0.29], 1, [0.2, 0, 0]), put(torus(0.215, 0.03), '#e0402a', [0, 1.74, 0.01], [1, 1.02, 1], flat), put(hull([[0.2, 1.4, 0.16], [0.16, 1.1, 0.17], [0, 1.42, 0.17]]), '#e0402a'),
  // the launcher, with one loaded
  put(block(0.13, 0.13, 0.34, 0.03), '#3a4250', [-0.27, 1.36, 0.72]), put(prism(0.16, 0.05, 0.15, 9), '#2f7ad8', [-0.27, 1.23, 0.8]), bone('#c8ccd4', [-0.27, 1.38, 0.55], [-0.27, 1.38, 0.2], 0.014, 0.014),
] })
const whirl = (): G[] => person({ top: '#5a2a7a', legs: '#2a2438', boots: '#c89a3a', gloves: '#c89a3a', belt: '#c89a3a', wide: 1.18, arms: [[[0.5, 1.4, 0.05], [0.58, 1.76, 0.12]], 'hips'], mouth: 'grim', brow: '#7a1420', cape: '#7a1420', extra: [
  ...spikes('#c8322a', 1.72, 0.18, [[0, 1.2, 0.3], [0.7, 0.8, 0.26], [-0.7, 0.8, 0.26], [1.6, 0.6, 0.24], [-1.6, 0.6, 0.24], [2.6, 0.5, 0.26], [-2.6, 0.5, 0.26], [3.1, 1, 0.3]], 0.1), ...mop('#c8322a', 1.68), ...pair((s) => [put(solid(([[0, 0, 0.12], [0, 0.14, 0], [0.3, 0.2, 0], [0.14, 0, -0.14], [0.1, -0.06, 0.1]] as V3[]).map(([x, y, z]): V3 => [x * s, y, z])), '#c89a3a', [s * 0.27, 1.38, 0])]), put(prism(0.09, 0.09, 0.05, 6), '#6affd8', [0, 1.26, 0.165], 1, [PI / 2, 0, 0]),
] })
const grandpa = (): G[] => person({ skin: '#dca884', top: '#f4f2ea', legs: '#3a3f4a', boots: '#22242a', belly: 0.35, arms: [[[0.44, 1.3, 0.08], [0.56, 1.6, 0.24]], 'hips'], mouth: 'smile', brow: '#e8e8ea', extra: [
  ...pair((s) => [b('#e4e4e8', [s * 0.19, 1.66, -0.04], [0.045, 0.1, 0.12])]), b('#e4e4e8', [0, 1.6, -0.16], [0.17, 0.12, 0.06]), ...[0, 1, 2].map((i) => put(box, '#d8d4c8', [0, 1.28 - i * 0.12, 0.2 + i * 0.03], [0.05, 0.02, 0.01])),
  bone('#8a5a34', [0.56, 1.45, 0.24], [0.62, 1.95, 0.3], 0.022, 0.016),
] })
const marble = (): G[] => person({ top: '#d8322a', legs: '#f0ece0', boots: '#d8322a', gloves: '#2a2a34', arms: [[[0.44, 1.18, 0.1], [0.4, 1.46, 0.34]], 'down'], mouth: 'smile', brow: '#4a2a1a', extra: [
  ...mop('#5a3420', 1.68, undefined, 1.13), ...spikes('#5a3420', 1.72, 0.18, [[0.4, 0.7, 0.12], [-0.5, 0.6, 0.14], [1.4, 0.4, 0.16], [-1.4, 0.4, 0.16], [2.4, 0.3, 0.16], [-2.4, 0.3, 0.16], [3.1, 0.6, 0.14]], 0.08), ...pair((s) => [put(prism(0.075, 0.085, 0.07, 9), '#c8ccd4', [s * 0.09, 1.83, 0.17], 1, [PI / 2 - 0.4, 0, 0]), put(prism(0.055, 0.055, 0.08, 9), '#ff8a2a', [s * 0.09, 1.835, 0.175], 1, [PI / 2 - 0.4, 0, 0])]), put(torus(0.21, 0.02), '#2a2a34', [0, 1.79, 0], [1, 1.02, 1], [PI / 2 - 0.1, 0, 0]), put(box, '#ffc83a', [0, 1.18, 0.15], [0.06, 0.5, 0.02]), b('#e0402a', [0.4, 1.58, 0.36], 0.085), put(torus(0.083, 0.012), '#ffc83a', [0.4, 1.58, 0.36]),
] })
const mask = (): G[] => person({ top: '#f0eef4', legs: '#2a2438', boots: '#4a2a6a', gloves: '#4a2a6a', belt: '#c04aff', arms: ['cross', 'cross'], eyes: 'none', mouth: 'smile', cape: '#4a2a6a', extra: [
  ...mop('#e8dcb0', 1.68, undefined, 1.12), ...pair((s) => [bone('#e8dcb0', [s * 0.19, 1.7, 0], [s * 0.24, 1.32, 0.04], 0.075, 0.02)]), put(hull([[0.2, 1.72, 0.09], [0.16, 1.62, 0.17], [0.19, 1.8, 0.08], [0, 1.68, 0.235], [0, 1.78, 0.21], [0.03, 1.62, 0.23]]), '#f8f6fa'), ...pair((s) => [bone('#c04aff', [s * 0.05, 1.7, 0.225], [s * 0.14, 1.735, 0.17], 0.022, 0.01), put(plate([[0, 0], [0.14, 0.1], [0.05, 0.02]], 0.02), '#f8f6fa', [s * 0.17, 1.76, 0.1], [s, 1, 1])]),
] })
const stringboy = (): G[] => person({ top: '#22242e', legs: '#22242e', boots: '#f0602a', gloves: '#f0602a', arms: [[[0.44, 1.3, 0.12], [0.46, 1.56, 0.38]], 'hips'], mouth: 'smile', brow: '#1c1714', extra: [
  ...mop('#1c1714', 1.68, undefined, 1.12), ...spikes('#1c1714', 1.74, 0.17, [[0.4, 0.6, 0.14], [0.9, 0.5, 0.12], [-0.3, 0.8, 0.1], [-1.4, 0.4, 0.12], [2.2, 0.4, 0.12]], 0.07), put(torus(0.215, 0.028), '#f0602a', [0, 1.77, 0.01], [1, 1.02, 1], [PI / 2 - 0.12, 0, 0]), ...pair((s) => [bone('#f0602a', [s * 0.2, 1.36, 0.1], [s * 0.14, 0.94, 0.13], 0.03, 0.03)]), put(plate([[0, 0.12], [0.07, 0.02], [0.04, -0.09], [-0.04, -0.09], [-0.07, 0.02]], 0.02), '#ffe05a', [0, 1.24, 0.165]),
] })
const square = (): G[] => [
  put(box, '#f0c090', [0, 1.62, 0], [0.42, 0.42, 0.36]), put(box, '#7a4a28', [0, 1.8, -0.03], [0.48, 0.18, 0.42]), put(box, '#7a4a28', [0, 1.6, -0.19], [0.46, 0.4, 0.06]), ...[-0.16, 0, 0.16].map((x, i) => put(box, '#7a4a28', [x, 1.93 - (i % 2) * 0.04, 0.02], [0.13, 0.12, 0.3])), ...pair((s) => [put(box, '#ffffff', [s * 0.1, 1.62, 0.185], [0.1, 0.1, 0.01]), put(box, '#3a6ac8', [s * 0.08, 1.61, 0.19], [0.05, 0.08, 0.01])]),
  put(box, '#3a8ac8', [0, 1.12, 0], [0.46, 0.58, 0.26]), put(box, '#e8c23a', [0, 0.84, 0], [0.48, 0.07, 0.28]), ...pair((s) => [put(box, '#5a4a7a', [s * 0.12, 0.42, 0], [0.19, 0.78, 0.22]), put(box, '#7a4a28', [s * 0.12, 0.06, 0.04], [0.2, 0.12, 0.3]), put(box, '#3a8ac8', [s * 0.31, 1.26, 0.04], [0.15, 0.26, 0.18])]), put(box, '#f0c090', [0.31, 1.18, 0.24], [0.13, 0.13, 0.36]), put(box, '#f0c090', [-0.31, 0.98, 0.02], [0.13, 0.34, 0.14]),
  put(box, '#8a5a34', [-0.31, 0.78, 0.2], [0.05, 0.05, 0.6], [0.5, 0, 0]), put(plate([[-0.26, 0], [0, 0.12], [0.26, 0], [0, 0.05]], 0.04), '#c8d4e0', [-0.31, 0.64, 0.5], 1, [0, PI / 2, 0]),
]
const stare = (): G[] => person({ top: '#f0d84a', legs: '#e8b890', boots: '#e8e8ec', arms: ['point', 'hold'], mouth: 'open', brow: '#3a2418', extra: [
  put(block(0.4, 0.26, 0.27, 0.04), '#3a6ac8', [0, 0.76, 0]), ...pair((s) => [bone('#3a6ac8', [s * 0.1, 0.72, 0], [s * 0.125, 0.56, 0.02], 0.115, 0.115)]), ...mop('#5a3a22', 1.67), b('#e0402a', [0, 1.79, 0], [0.225, 0.14, 0.225]), put(block(0.26, 0.03, 0.2, 0.012), '#e0402a', [0, 1.76, 0.27], 1, [0.15, 0, 0]), b('#ffffff', [0, 1.8, 0.19], [0.09, 0.08, 0.05]), bone('#e8e8ec', [0.05, 0.98, -0.2], [0.05, 1.32, -0.2], 0.17, 0.15),
] })
const aunt = (): G[] => person({ skin: '#e8b48e', top: '#c84a7a', legs: '#4a3a5a', wide: 1.12, belly: 0.3, arms: ['hold', 'hips'], mouth: 'smile', brow: '#2a1a1a', extra: [...mop('#2a1a1a', 1.7, undefined, 1.16), ...Array.from({ length: 9 }, (_, i) => b('#2a1a1a', [Math.sin(i * 0.7) * 0.2, 1.84 + (i % 2) * 0.07, -0.05 + Math.cos(i * 0.7) * 0.15], 0.085)), put(hull([[0.17, 1.3, 0.2], [0.24, 0.8, 0.3], [0, 0.8, 0.36], [0, 1.3, 0.22]]), '#f4e8c8')] })
/** one arm out along the rope; the arm goes round with it */
const turner = (girl: boolean): G[] => person({ top: girl ? '#ff9ab0' : '#4aa86a', legs: girl ? '#3a5a9a' : '#5a5e6a', boots: '#f4f4f0', wide: girl ? 0.92 : 1.12, belly: girl ? 0 : 0.4, arms: [girl ? 'hips' : 'down', [[0.34, 1.12, 0.2], [0.12, 1.2, 0.42]]], mouth: 'open', brow: '#2a1a1a', extra: [
  ...mop(girl ? '#2a1a14' : '#1e1a1c', 1.7, undefined, 1.14), put(block(0.26, 0.2, 0.05, 0.02), '#e0402a', [0, 1.36, 0.17]),
  ...(girl ? [b('#e0402a', [0, 1.86, -0.18], 0.06), bone('#2a1a14', [0, 1.88, -0.2], [0, 1.4, -0.36], 0.09, 0.03)] : []),
] })
/** a stiff arc that goes round its own ends: near enough what a rope does */
function LongRope({ game }: { game: Game }) {
  const g = useRef<THREE.Group>(null)
  const line = useMemo(() => {
    const at = Array.from({ length: 25 }, (_, i) => { const u = i / 24; return new THREE.Vector3((u - 0.5) * 2 * (ROPE.reach - 0.42), -ROPE.r * Math.sin(u * PI) ** 0.62, 0) })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(at), 48, 0.026, 6)
  }, [])
  useFrame(() => {
    if (!g.current) return
    const r = game.rope
    // tripped over: it lies on the ground and shivers
    g.current.rotation.x = r.still ? Math.sin(r.phase * 60) * 0.05 + 0.12 : r.phase * PI * 2
  })
  return <group position={[ROPE.x, ROPE.y, ROPE.z]}><group ref={g}><mesh geometry={line} castShadow><meshStandardMaterial color="#ffd23a" roughness={0.6} /></mesh></group></group>
}
const swing: Move = (g, _t, _p, _near, game) => { const a = game.rope.phase * PI * 2; g.position.y = game.rope.still ? 0 : -Math.cos(a) * 0.025 + 0.025; g.rotation.x = game.rope.still ? 0.14 : Math.sin(a) * 0.04 }
const bob: Move = (g, t, p) => { g.rotation.x = Math.sin(t * 0.9) * 0.02 + Math.abs(Math.sin(p * 6)) * 0.12 * shake(p); g.position.y = Math.abs(Math.sin(p * 8)) * 0.08 * shake(p) }
const ACTS: Record<string, [() => G[], Move]> = {
  capkid: [capkid, hop], whirl: [whirl, (g, t, p) => { g.position.y = shake(p, 2) * 0.35; g.rotation.y = p < 1.2 ? (p / 1.2) * PI * 4 : 0; g.rotation.z = Math.sin(t) * 0.01 }], grandpa: [grandpa, (g, t) => { g.rotation.y = Math.max(0, Math.sin(t * 2.2)) * 0.35; g.rotation.x = Math.max(0, Math.sin(t * 2.2)) * 0.1 }],
  marble: [marble, hop], mask: [mask, bob], string: [stringboy, (g, t, p) => { g.rotation.z = Math.sin(t * 1.6) * 0.04; g.position.y = Math.abs(Math.sin(p * 8)) * 0.3 * shake(p) }], square: [square, (g, t, p) => { g.position.y = Math.max(0, Math.sin(p * 7)) * 0.5 * shake(p); g.rotation.y = Math.round(Math.sin(t * 0.7)) * 0.3 }],
  // three steps this way, three steps that
  stare: [stare, (g, t, p) => { g.position.y = p < 0.5 ? Math.sin(p * 2 * PI) * 0.35 : 0; g.rotation.y = p < 6 ? 0 : [0, 0.6, 0, -0.6][Math.floor(t / 1.6) % 4] }], aunt: [aunt, bob], turn: [() => turner(false), swing], turner: [() => turner(true), swing],
}

/* ---------- the street ---------- */
const place = (): G[] => [
  // the dish and the stand under it
  put(new THREE.LatheGeometry([[0, FLOOR], [0.9, FLOOR + 0.05], [1.8, FLOOR + 0.2], [2.45, FLOOR + 0.4], [2.62, FLOOR + 0.52], [2.72, FLOOR + 0.5], [2.8, FLOOR + 0.3], [2.62, 0.12], [2.7, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 40), '#5a9ae0', [DISH.x, 0, DISH.z]),
  ...[1.15, 1.95].map((r, i) => put(torus(r, 0.022), i ? '#ffffff' : '#ffd84a', [DISH.x, bowl(r) - 0.02, DISH.z], 1, flat)), ...Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * PI * 2; return put(block(0.3, 0.2, 0.12, 0.03), i % 2 ? '#ffd84a' : '#e0402a', [DISH.x + Math.cos(a) * 2.76, 0.4, DISH.z + Math.sin(a) * 2.76], 1, [0, PI / 2 - a, 0]) }),
  // the shop
  put(block(11, 3.4, 3.4, 0.04), '#f0dcb8', [0, 1.7, -10.2]), put(block(11.4, 0.28, 3.8, 0.04), '#a8603a', [0, 3.5, -10.1]), put(block(4.6, 2.1, 0.2, 0.02), '#5a3a2c', [2.4, 1.15, -8.5]), put(block(4.6, 0.95, 0.75, 0.04), '#c88a4a', [2.4, 0.48, -7.9]), put(block(4.8, 0.08, 0.9, 0.02), '#f4ead0', [2.4, 0.99, -7.9]),
  ...Array.from({ length: 11 }, (_, i) => put(solid([[-0.5, 0, 0], [0.5, 0, 0], [-0.5, -0.55, 1.5], [0.5, -0.55, 1.5], [-0.5, -0.06, 0], [0.5, -0.06, 0], [-0.5, -0.68, 1.5], [0.5, -0.68, 1.5]]), i % 2 ? '#f8f4e8' : '#e0503a', [-5 + i, 3.2, -8.5])),
  ...[0, 1, 2].flatMap((j) => [put(box, '#8a5a34', [2.4, 1.35 + j * 0.5, -8.3], [4.3, 0.05, 0.3]), ...Array.from({ length: 13 }, (_, i) => put(block(0.22, 0.24 + ((i + j) % 3) * 0.06, 0.16, 0.02), ['#e0402a', '#ffd23a', '#3a8ac8', '#4ab060', '#e88ab8', '#f8f4e8'][(i * 5 + j * 2) % 6], [0.5 + i * 0.32, 1.52 + j * 0.5, -8.28]))]),
  ...[0, 1, 2, 3, 4].map((i) => put(prism(0.15, 0.13, 0.26, 10), ['#ffb0c8', '#b8e8a0', '#ffe08a', '#a8d8f8', '#e8c0f8'][i], [0.9 + i * 0.4, 1.17, -7.75])), put(block(1.1, 1.0, 0.85, 0.06), '#f4f6f8', [5.2, 0.52, -7.5]), put(block(1.0, 0.06, 0.76, 0.02), '#8ad0f0', [5.2, 1.05, -7.5]),
  // the door of the shop, a shutter half down, posters
  put(block(1.6, 2.4, 0.12, 0.02), '#4a7a9a', [-1.6, 1.25, -8.46]), ...[0, 1, 2, 3, 4].map((i) => put(box, '#b8bec8', [-4, 2.5 - i * 0.2, -8.42], [2, 0.16, 0.08])), put(box, '#2a2430', [-4, 0.9, -8.46], [2, 1.6, 0.06]),
  // capsule machines
  ...[-7.75, -7.1, -6.45].flatMap((x, i) => [put(block(0.56, 0.62, 0.6, 0.05), ['#e0402a', '#3a8ac8', '#ffc83a'][i], [x, 0.95, -7.8]), put(block(0.52, 0.62, 0.56, 0.05), '#dff0f4', [x, 1.56, -7.8]), ...[0, 1, 2, 3, 4].map((k) => b(['#ff7a9a', '#7ad8ff', '#ffe05a', '#9af08a'][(k + i) % 4], [x - 0.14 + (k % 3) * 0.14, 1.4 + Math.floor(k / 3) * 0.15, -7.54], 0.085)), put(prism(0.09, 0.09, 0.05, 10), '#f4f4f0', [x, 1.05, -7.48], 1, [PI / 2, 0, 0]), put(box, '#2a2430', [x, 0.8, -7.49], [0.2, 0.14, 0.02]), put(box, '#59616e', [x, 0.32, -7.8], [0.5, 0.64, 0.5])]),
  // plinths, walls, lamp posts, benches, a wall with a slogan nobody reads
  ...pair((s) => [put(prism(1.7, 1.9, 0.5, 10), '#c8bca8', [s * 11.4, 0.25, -8]), put(block(0.4, 2.2, 22, 0.05), '#d89a78', [s * 15, 1.1, -0.5]), put(block(0.56, 0.16, 22.2, 0.03), '#a86a4c', [s * 15, 2.26, -0.5])]), ...([[13, 6.4], [-13.2, 7.4]] as const).flatMap(([x, z]) => [put(prism(0.07, 0.11, 4.4, 8), '#59616e', [x, 2.2, z]), bone('#59616e', [x, 4.3, z], [x - Math.sign(x) * 0.8, 4.5, z], 0.05, 0.04)]),
  ...([[6.4, 7.6, 2.3], [-9.8, 9, 2.5]] as const).flatMap(([x, z, w]) => [put(block(w, 0.09, 0.62, 0.02), '#b8804a', [x, 0.48, z]), ...pair((s) => [put(box, '#59616e', [x + s * w * 0.4, 0.23, z], [0.09, 0.46, 0.5])])]), put(block(0.46, 0.36, 0.24, 0.06), '#e0402a', [5.8, 0.7, 7.6]), put(block(0.42, 0.34, 0.22, 0.06), '#3a8ac8', [-9.2, 0.68, 9]), put(block(0.42, 0.34, 0.22, 0.06), '#4ab060', [-10.3, 0.68, 9]),
  // trees over the wall, roofs of the school
  ...Array.from({ length: 12 }, (_, i) => { const s = i % 2 ? 1 : -1; const z = -11 + i * 1.9; return put(rock, ['#e0983a', '#c8702a', '#8aa84a'][i % 3], [s * (17.4 + rnd(i) * 1.5), 2.8 + rnd(i + 0.4) * 1.2, z], [1.7, 1.4, 1.6]) }), put(block(26, 7, 3, 0.05), '#e8d4c0', [0, 3.2, -19]), put(block(26.6, 0.4, 3.4, 0.05), '#b87a5a', [0, 6.8, -19]), ...Array.from({ length: 24 }, (_, i) => put(box, i % 5 === 2 ? '#ffdf9a' : '#7a94b0', [-11.5 + (i % 12) * 2.1, 4 + Math.floor(i / 12) * 1.7, -17.46], [1.3, 1, 0.05])), put(block(3, 2.2, 2, 0.05), '#e8d4c0', [0, 8, -19]), put(prism(0.75, 0.75, 0.08, 20), '#f8f8f4', [0, 8.1, -17.95], 1, [PI / 2, 0, 0]), bone(INK, [0, 8.1, -17.88], [0.2, 7.74, -17.88], 0.04, 0.03), bone(INK, [0, 8.1, -17.88], [0.28, 8.02, -17.88], 0.05, 0.04),
]
const road = () => painted(2048, 1640, (x) => {
  const at = (u: number, v: number): [number, number] => [1024 + (u / 15) * 1024, 820 + (v / 12) * 820]
  x.fillStyle = '#c8a488'; x.fillRect(0, 0, 2048, 1640)
  for (let j = 0; j < 26; j++) for (let i = -1; i < 26; i++) { const n = i * 7.3 + j * 13.1; x.fillStyle = ['#d0ac90', '#c49e80', '#cca68a', '#bc9678'][Math.floor(rnd(n) * 4)]; x.fillRect(i * 82 + (j % 2) * 41 + 2, j * 64 + 2, 78, 60) }
  // four corners, four colours of chalk
  const patch = (u: number, v: number, r: number, c: string) => { x.fillStyle = c; x.beginPath(); x.ellipse(...at(u, v), r * 68, r * 68, 0, 0, 7); x.fill() }
  patch(-8.2, -0.4, 4.1, 'rgba(58,120,200,.34)'); patch(8.4, -0.6, 4.1, 'rgba(216,58,50,.3)'); patch(9.6, 4.6, 2.6, 'rgba(255,176,40,.42)'); patch(-5.4, 6.2, 2.2, 'rgba(80,170,90,.42)')
  x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 7; x.setLineDash([22, 14]); x.beginPath(); x.ellipse(...at(0, DISH.z), 3.6 * 68, 3.6 * 68, 0, 0, 7); x.stroke(); x.setLineDash([])
  // where to stand in the long rope
  x.lineWidth = 5; x.strokeStyle = 'rgba(255,255,255,.7)'; { const [u, v] = at(ROPE.x, ROPE.z); x.strokeRect(u - 70, v - 36, 140, 72) }
  // hopscotch, a chalk sun, a line for the queue
  x.lineWidth = 6; for (let i = 0; i < 6; i++) { const [u, v] = at(2.9, 9.7 - i * 0.82); for (const k of i % 3 === 2 ? [-1, 0] : [-0.5]) x.strokeRect(u + k * 58, v, 56, 54) }
  x.strokeStyle = 'rgba(255,232,120,.85)'; x.beginPath(); x.arc(...at(-3.2, 9), 44, 0, 7); x.stroke(); for (let i = 0; i < 9; i++) { const [u, v] = at(-3.2, 9); x.beginPath(); x.moveTo(u + Math.cos(i * 0.7) * 58, v + Math.sin(i * 0.7) * 58); x.lineTo(u + Math.cos(i * 0.7) * 88, v + Math.sin(i * 0.7) * 88); x.stroke() }
})
const dusk = () => painted(64, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#4a78b8'); g.addColorStop(0.3, '#a8b8d0'); g.addColorStop(0.44, '#ffd8a0'); g.addColorStop(0.52, '#ffa870'); g.addColorStop(1, '#c87a5a'); x.fillStyle = g; x.fillRect(0, 0, 64, 512) })
const BIG: Piece = { id: 'azure', kind: 'top', name: { en: '', zh: '' }, color: '#2f7ad8', trim: '#ffe05a', mass: 0, dash: 0, stay: 0 }
const DRAGON: Piece = { ...BIG, id: 'blaze', kind: 'ball', color: '#e0402a', trim: '#ffc83a' }
const FIRE: Piece = { ...BIG, id: 'flame', kind: 'yoyo', color: '#f0602a', trim: '#ffe05a' }
const LAST: Piece = { ...BIG, id: 'last', kind: 'yoyo', color: '#c86aff', trim: '#6affd8' }

export default function Street({ game, duel }: { game: Game; /** the fight in the dish */ duel: Clash | null }) {
  const { locale } = useLocale()
  const m = useMemo(() => ({ road: road(), sky: dusk(), sign: painted(1024, 160, (x) => { x.fillStyle = '#2f6a4a'; x.fillRect(0, 0, 1024, 160); x.strokeStyle = '#ffe9a8'; x.lineWidth = 6; x.strokeRect(12, 12, 1000, 136); x.fillStyle = '#ffe9a8'; x.font = `700 ${locale === 'zh' ? 92 : 74}px "PingFang SC", system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(locale === 'zh' ? '校 门 口 小 卖 部' : 'SCHOOL GATE STORES', 512, 86) }) }), [locale])
  return (
    <>
      <color attach="background" args={['#ffb884']} />
      <mesh><sphereGeometry args={[70, 24, 16]} /><meshBasicMaterial map={m.sky} side={THREE.BackSide} depthWrite={false} toneMapped={false} /></mesh>
      <mesh rotation={flat} position={[0, 0, -0.4]} receiveShadow><planeGeometry args={[30, 24]} /><meshStandardMaterial map={m.road} roughness={0.95} /></mesh>
      <mesh rotation={flat} position={[0, -0.05, 0]}><planeGeometry args={[120, 120]} /><meshStandardMaterial color="#b89070" roughness={1} /></mesh>
      <Solid rough={0.7} build={place} />
      <mesh position={[-0.2, 4.15, -8.3]}><planeGeometry args={[6.6, 1.03]} /><meshStandardMaterial map={m.sign} roughness={0.6} /></mesh><Solid build={() => [put(block(6.8, 1.2, 0.12, 0.03), '#8a5a34', [-0.2, 4.15, -8.38])]} />
      <Lit color={[2.2, 1.5, 0.7]} build={() => [put(rock, '#fff', [12.2, 4.42, 6.4], 0.16), put(rock, '#fff', [-12.4, 4.42, 7.4], 0.16), ...Array.from({ length: 12 }, (_, i) => put(rock, '#fff', [-5.5 + i, 2.5, -6.95], 0.055))]} />
      {/* the big ones, one either side */}
      <Spin f={(g, t) => { g.position.set(-11.4, 0.5, -8); g.rotation.set(Math.sin(t * 0.9) * 0.07, 0, Math.cos(t * 0.9) * 0.07) }}><group scale={3.7}><Spin f={(g, t) => { g.rotation.y = t * 2.4 }}><Solid rough={0.3} metal={0.25} build={() => topOf(BIG)} /></Spin></group></Spin>
      <Spin f={(g, t) => { const u = t % 9; g.position.set(11.4, 1.7, -8); g.visible = !(u > 5.4 && u < 8.6); g.scale.setScalar(3.2 * (u > 5.1 && u < 5.4 ? 1 + (u - 5.1) * 0.7 : 1)); g.rotation.set(0, -0.4, Math.sin(t * (u > 4.4 ? 26 : 1)) * 0.03) }}><Solid rough={0.3} build={() => shutOf(DRAGON)} /></Spin>
      <Spin f={(g, t) => { const u = t % 9; g.position.set(11.4, 0.5, -8); g.visible = u > 5.4 && u < 8.6; g.scale.setScalar(3 * Math.min(1, (u - 5.4) * 5 + 0.3, (8.6 - u) * 5 + 0.3)); g.rotation.set(-Math.sin(Math.max(0, u - 6) * 1.4) * 0.12, -0.5, 0) }}><Solid rough={0.4} build={() => openOf(DRAGON)} /></Spin>
      {/* yo-yos in use, a whipped top, a wall of strings */}
      <Spin f={(g, t) => { const a = t * 3.4; g.position.set(9.05 + Math.cos(a) * 0.75, 1.75 + Math.sin(a) * 0.75, 3.55); g.rotation.set(0, 0.4, t * 16); g.scale.setScalar(0.4) }}><Solid rough={0.3} build={() => yoyoOf(FIRE)} /></Spin>
      <Spin f={(g, t) => { g.position.set(11.4 - 0.9 + Math.cos(t * 5) * 0.42, 1.25 + Math.sin(t * 2.2) * 0.3, -1 + Math.sin(t * 5) * 0.42); g.rotation.set(0, 1, t * 20); g.scale.setScalar(0.5) }}><Solid rough={0.3} build={() => yoyoOf(LAST)} /></Spin>
      <Spin f={(g, t) => { g.position.set(-9.4 + Math.sin(t * 0.5) * 0.1, 0.02, 4 + Math.cos(t * 0.5) * 0.1); g.rotation.set(Math.sin(t * 5) * 0.03, 0, 0) }}><Spin f={(g, t) => { g.rotation.y = t * 15 }}><group scale={0.7}><Solid rough={0.6} build={() => topOf({ ...BIG, id: 'wooden', color: '#b8804a', trim: '#e8402a' })} /></group></Spin></Spin>
      {duel && <group key={duel.id}><Fighter c={duel} side="me" s={-1} /><Fighter c={duel} side="foe" s={1} /></group>}
      <Bang game={game} />
      <LongRope game={game} />
      {PLAYERS.map((f) => <One key={f.id} who={f} game={game} move={ACTS[f.id][1]}><Solid rough={0.65} build={ACTS[f.id][0]} /></One>)}
      <Chatter game={game} cast={PLAYERS} />
    </>
  )
}
