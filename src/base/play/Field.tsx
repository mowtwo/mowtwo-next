import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Frame } from '../acts'
import { dragon } from '../areas/Plants'
import { painted, Solid } from '../areas/shared'
import type { FighterId } from '../friends3d'
import type { FormId, Game, HeroId } from '../game'
import type { GuestId } from '../guests'
import { Hero } from '../Hero'
import { block, bone, type G, pair, plate, prism, put, torus } from '../shape'
import { BadCourt } from './courts'
import type { Run } from './run'
import { type Badminton, type Kick, type Man, type Pong, PITCH, PONG, type Sport } from './sports'

/** Everything that moves while a match is on: two people, a ball, rings on the floor, and the camera. */
const PI = Math.PI
const { min, max, sin, abs } = Math
export const RIVAL: Record<Sport, HeroId | FormId> = { badminton: 'tails', pong: 'sage', hoops: 'biker', kick: 'scout' }
/** the racket hand: how far up it is, by seconds since the swing */
const arc = (t: number, hard = 0.24) => (t < hard ? -3.3 + (t / hard) * 2.9 : t < hard + 0.25 ? -0.4 - ((t - hard) / 0.25) * 0.85 : -1.25)
export function frameFor(sport: Sport, m: Man, t: number, has: boolean): Frame | null {
  const run = min(1, Math.hypot(m.vx, m.vz) / 4)
  const step = sin(t * 13) * run
  const legs: Frame['legs'] = [[step * 0.85, 0.06 + (1 - run) * 0.1], [-step * 0.85, 0.06 + (1 - run) * 0.1]]
  if (sport === 'badminton') return { y: abs(sin(t * 13)) * 0.05 * run, lean: 0.1 * run, arms: [[-0.5, 0.45], [arc(m.swing), 0.2]], legs }
  if (sport === 'pong') return { y: abs(sin(t * 4)) * 0.02, lean: 0.2, turn: m.swing < 0.3 ? 0.35 * (1 - m.swing / 0.3) : 0, arms: [[-0.6, 0.35], [m.swing < 0.3 ? -0.7 - (m.swing / 0.3) * 1 : -1.25, 0.15]], legs: [[-0.2, 0.2], [0.2, 0.2]] }
  if (sport === 'hoops') {
    if (m.load) return { y: 0.02 - m.load * 0.08, lean: -0.08, arms: [[-1.9 - m.load * 0.9, -0.12], [-1.9 - m.load * 0.9, -0.12]], legs: [[-0.3 * m.load, 0.12], [0.3 * m.load, 0.12]] }
    if (m.swing < 0.5) return { y: sin((m.swing / 0.5) * PI) * 0.4, arms: [[-2.9, 0], [-2.7, 0]], legs: [[0.25, 0.08], [0.1, 0.08]] }
    return { y: abs(sin(t * 13)) * 0.05 * run, lean: 0.16, arms: has ? [[-0.4 - step * 0.4, 0.35], [-0.75 + sin(t * 15) * 0.3, 0.1]] : [[-1, 0.85], [-1, 0.85]], legs }
  }
  // feet first, one leg out, one hand on the grass; then up again
  if (m.slide > 0 || m.down > 0) { const k = m.slide > 0 ? min(1, (0.5 - m.slide) / 0.08) : m.down / 0.5; return { y: -0.34 * k, lean: -1.05 * k, arms: [[0.9 * k, 0.7], [-0.5 * k, 1.1]], legs: [[-1.45 * k, 0.1], [-0.55 * k, 0.32]] } }
  if (m.swing < 0.3) { const k = sin((m.swing / 0.3) * PI); return { lean: -0.25 * k, z: 0.12 * k, arms: [[0.7 * k, 0.5], [-0.8 * k, 0.5]], legs: [[0.6 * k, 0.08], [-1.5 * k, 0.08]] } }
  return m.load ? { lean: 0.1, arms: [[-0.6, 0.5], [0.6, 0.5]], legs: [[-0.3, 0.1], [0.9 * m.load, 0.1]] } : null
}
const racket = (c: string): G[] => [bone('#22262e', [0, -0.3, 0], [0, -0.52, 0], 0.028, 0.024), bone('#e8ecf2', [0, -0.52, 0], [0, -0.78, 0], 0.013, 0.013), put(torus(0.155, 0.014), c, [0, -0.95, 0], [0.86, 1.12, 1])]
const bat = (c: string): G[] => [bone('#c89a5a', [0, -0.3, 0], [0, -0.44, 0], 0.028, 0.032), put(prism(0.125, 0.125, 0.026, 14), c, [0, -0.55, 0], 1, [PI / 2, 0, 0])]
const SHOULDER: [number, number, number] = [-0.4, 0.76, 0.04]

type Who = HeroId | FormId | GuestId | FighterId
type Props = { run: Run; game: Game; me: Who; mode?: number }
export default function Field({ run, game, me, mode = 0 }: Props) {
  const { sport, at } = run
  const both = [useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const hands = [useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const ball = useRef<THREE.Group>(null)
  const spot = useRef<THREE.Mesh>(null)
  /** one player's strokes do not always send a shuttlecock */
  const fruit = useRef<THREE.Group>(null)
  const cork = useRef<THREE.Group>(null)
  const sent = useRef<unknown>(null)
  const aim = useRef<THREE.Group>(null)
  const fall = useRef<THREE.Mesh>(null)
  const mine = useRef<THREE.Group>(null)
  const keep = [useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const trail = useRef<THREE.InstancedMesh>(null)
  const v = useMemo(() => ({ ray: new THREE.Raycaster(), n: new THREE.Vector2(), plane: new THREE.Plane(), hit: new THREE.Vector3(), d: new THREE.Object3D(), past: Array.from({ length: 14 }, () => new THREE.Vector3(0, -9, 0)), last: new THREE.Vector3(), cam: { x: 0, z: 0 } }), [])
  useEffect(() => () => { game.close = null }, [game])
  useFrame(({ camera, size }, dt) => {
    const m = run.match
    const pad = run.pad
    const slim = size.width / size.height < 0.8
    const wide = size.width / size.height
    const [me_, foe] = m.men
    // --- what the pointer is over, on the floor or on the plane the bat moves in
    if (run.mouse && !run.touch) {
      v.ray.setFromCamera(v.n.set(run.mouse.x, run.mouse.y), camera)
      if (sport === 'pong') v.plane.set(v.hit.set(0, 0, 1), -(at[2] + PONG.at)); else v.plane.set(v.hit.set(0, 1, 0), -at[1])
      const p = v.ray.ray.intersectPlane(v.plane, v.hit)
      if (p && sport === 'pong') { pad.px = p.x - at[0]; pad.py = p.y - at[1] } else if (p && sport === 'badminton') { pad.px = p.x - at[0]; pad.py = p.z - at[2] }
    } else if (!run.mouse && sport === 'badminton') { pad.px = foe.x > 0 ? -1.6 : 1.6; pad.py = foe.z < -2.6 ? -1.8 : -4 }
    run.step(dt)
    const b = m.ball
    // --- the two of them
    m.men.forEach((q, i) => {
      const face = sport === 'badminton' || sport === 'pong' ? (i ? 0 : PI) : q.yaw
      const z = sport === 'pong' ? (i ? -2.05 : 2.05) : q.z
      const g = both[i].current
      if (g) { g.position.set(at[0] + q.x, at[1], at[2] + z); g.rotation.y = face }
      const h = hands[i].current
      const f = frameFor(sport, q, m.t, false)
      if (h && f) h.rotation.set(f.arms[1][0], 0, -f.arms[1][1])
    })
    // --- the ball, what it leaves in the air, and its shadow: the only way to see how high it is
    if (ball.current) {
      ball.current.position.set(b.x, b.y, b.z)
      if (sport === 'badminton') { const [dx, dy, dz] = [b.x - v.last.x, b.y - v.last.y, b.z - v.last.z]; if (abs(dx) + abs(dy) + abs(dz) > 0.002) { v.d.position.set(0, 0, 0); v.d.lookAt(dx, dy, dz); ball.current.quaternion.slerp(v.d.quaternion, 0.4) } }
      else { ball.current.rotation.x += (b.z - v.last.z) * 5; ball.current.rotation.z -= (b.x - v.last.x) * 5 }
      const far = v.last.distanceTo(v.hit.set(b.x, b.y, b.z))
      if (far > 0.03) { v.past.unshift(v.past.pop()!.copy(v.last)) }
      v.last.set(b.x, b.y, b.z)
    }
    if (fruit.current && cork.current) {
      const f = (m as Badminton).fly
      if (f !== sent.current) { sent.current = f; const on = !!f && f.by === 0 && Math.random() < 0.45; if (on !== fruit.current.visible) { fruit.current.visible = on; cork.current.visible = !on } }
      fruit.current.rotation.x += dt * 9
    }
    if (trail.current) {
      const quick = Math.min(1, m.men.reduce((a, q) => Math.min(a, q.swing), 9) < 1.2 ? 1 : 0.4)
      v.past.forEach((p, i) => { v.d.position.copy(p); v.d.quaternion.identity(); v.d.scale.setScalar(max(0.0001, (1 - i / 14) * quick)); v.d.updateMatrix(); trail.current!.setMatrixAt(i, v.d.matrix) })
      trail.current.instanceMatrix.needsUpdate = true
    }
    if (spot.current) { const on = sport === 'pong' && abs(b.x) < PONG.w && abs(b.z) < PONG.l && b.y >= PONG.h - 0.02; spot.current.position.set(b.x, on ? PONG.h + 0.004 : 0.03, b.z); spot.current.scale.setScalar((sport === 'pong' ? 0.036 : sport === 'badminton' ? 0.085 : 0.17) * (1 + min(1.4, b.y * 0.35))) }
    if (sport === 'badminton') {
      const g = m as Badminton
      if (aim.current) { aim.current.position.set(g.aim.x, 0.03, g.aim.z); aim.current.rotation.y = m.t * 1.4; aim.current.scale.setScalar(1 + sin(m.t * 6) * 0.06) }
      const f = g.fly
      if (fall.current) { const on = m.phase === 'rally' && !!f && f.by === 1; fall.current.visible = on; if (on) { fall.current.position.set(f!.x, 0.032, f!.z); fall.current.scale.setScalar(0.35 + 1.5 * (1 - min(1, f!.t / f!.T))) } }
    }
    if (sport === 'pong' && mine.current) { const p = (m as Pong).bats[0]; mine.current.position.set(p.x, p.y, PONG.at + 0.06); mine.current.rotation.set(-0.12 - max(0, 0.22 - m.men[0].swing) * 2.4, 0, -p.x * 0.55) }
    if (sport === 'kick') (m as Kick).keepers.forEach((x, i) => { const g = keep[i].current; if (g) { g.position.x = x; g.rotation.z = sin(m.t * 5 + i) * 0.05 } })
    // --- where it is seen from
    const k = 1 - Math.exp(-dt * 4)
    v.cam.x += (b.x - v.cam.x) * k; v.cam.z += (b.z - v.cam.z) * k
    const put_ = (look: [number, number, number], eye: [number, number, number], fov: number) => { game.close = { look: [look[0] + at[0], look[1] + at[1], look[2] + at[2]], eye: [eye[0] + at[0], eye[1] + at[1], eye[2] + at[2]], fov, quick: true, hide: true } }
    if (sport === 'badminton') put_([me_.x * 0.35, 0.5, -1.5], [me_.x * 0.75, slim ? 4.5 : 3.9, me_.z * 0.7 + (slim ? 5.6 : 4.4)], slim ? 62 : 52)
    else if (sport === 'pong') { const p = (m as Pong).bats[0]; put_([p.x * 0.1, 0.72, -0.9], [p.x * 0.3, 1.52, slim ? 3.25 : 2.6], slim ? 62 : 52) }
    else if (sport === 'hoops') { const far = max(5.3 / Math.tan(0.4), 5 / (Math.tan(0.4) * wide)); put_([0, 0, -0.75], [0, far * 1.04, 1.5], 45.8) }
    else { const far = slim ? 12.5 : 8.6; put_([v.cam.x * (slim ? 0.25 : 0.4), 0, max(-3.6, min(3.4, v.cam.z * 0.75)) - 0.8], [v.cam.x * (slim ? 0.25 : 0.4), far, max(-3.6, min(3.4, v.cam.z * 0.75)) + far * 0.82], slim ? 50 : 46) }
  })
  const arms = sport === 'badminton' ? racket : sport === 'pong' ? bat : null
  const dot = useMemo(() => new THREE.CircleGeometry(1, 20).rotateX(-PI / 2), [])
  const size = sport === 'pong' ? 0.032 : sport === 'badminton' ? 0.06 : 0.15
  return (
    <>
      {([0, 1] as const).map((i) => sport === 'pong' && !i ? null : (
        <group key={i}>
          <Hero id={i ? RIVAL[sport] : me} mode={i ? 0 : mode} pose={(root) => { const q = run.match.men[i]; const g = both[i].current; if (g) { root.position.copy(g.position); root.rotation.y = g.rotation.y } const has = (run.match as { has?: 0 | 1 | null }).has === i; return { frame: frameFor(sport, q, run.match.t, has), pace: min(1, Math.hypot(q.vx, q.vz) / 4) } }} />
          <group ref={both[i]}>{arms && <group ref={hands[i]} position={SHOULDER}><Solid rough={0.4} build={() => arms(i ? '#ff5a3a' : '#3ad0ff')} />{sport === 'badminton' && <mesh position={[0, -0.95, 0]} scale={[0.86, 1.12, 1]}><circleGeometry args={[0.15, 14]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.28} side={THREE.DoubleSide} depthWrite={false} /></mesh>}</group>}</group>
        </group>
      ))}
      {run.pocket && <group position={at}><Pocket /></group>}
      <group position={at}>
        <group ref={ball}>{sport === 'badminton' ? <><group ref={cork}><Solid rough={0.5} build={() => [put(prism(0.035, 0.04, 0.05, 8), '#ff7a3a', [0, 0, 0.05], 1.3, [PI / 2, 0, 0]), put(new THREE.ConeGeometry(0.075, 0.15, 9, 1, true), '#ffffff', [0, 0, -0.06], 1.35, [PI / 2, 0, 0])]} /></group>{me === 'g10' && <group ref={fruit} visible={false} scale={0.75}><Solid rough={0.45} build={() => dragon()} /></group>}</> : <Ball sport={sport} />}</group>
        <instancedMesh ref={trail} args={[undefined, undefined, 14]} frustumCulled={false}><sphereGeometry args={[size * 0.55, 6, 5]} /><meshBasicMaterial color={sport === 'pong' ? '#ffb070' : '#d8f4ff'} transparent opacity={sport === 'badminton' ? 0.4 : 0.2} depthWrite={false} /></instancedMesh>
        <mesh ref={spot} geometry={dot}><meshBasicMaterial color="#081018" transparent opacity={0.42} depthWrite={false} toneMapped={false} /></mesh>
        {sport === 'badminton' && <>
          <group ref={aim}><mesh rotation={[-PI / 2, 0, 0]}><ringGeometry args={[0.24, 0.31, 24]} /><meshBasicMaterial color={[0.7, 2.3, 2.7]} toneMapped={false} transparent opacity={0.95} /></mesh>{[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[-PI / 2, 0, (i * PI) / 2]}><planeGeometry args={[0.05, 0.9]} /><meshBasicMaterial color={[0.7, 2.3, 2.7]} toneMapped={false} transparent opacity={0.28} /></mesh>)}</group>
          <mesh ref={fall} rotation={[-PI / 2, 0, 0]} visible={false}><ringGeometry args={[0.36, 0.44, 24]} /><meshBasicMaterial color={[2.6, 1.3, 0.3]} toneMapped={false} transparent opacity={0.9} /></mesh>
        </>}
        {sport === 'pong' && <group ref={mine}><Solid rough={0.55} build={() => [put(prism(0.128, 0.128, 0.012, 20), '#1d1f26', [0, 0, -0.012], 1, [PI / 2, 0, 0]), put(prism(0.13, 0.13, 0.012, 20), '#d8b27a', [0, 0, 0], 1, [PI / 2, 0, 0]), put(prism(0.126, 0.126, 0.012, 20), '#d8323a', [0, 0.004, 0.012], 1, [PI / 2, 0, 0]), put(block(0.044, 0.14, 0.035, 0.012), '#b8854a', [0, -0.18, 0.004])]} /></group>}
        {sport === 'kick' && ([0, 1] as const).map((i) => <group key={i} ref={keep[i]} position={[0, 0, (i ? -1 : 1) * (PITCH.l - 0.3)]} rotation={[0, i ? 0 : PI, 0]}><Keeper n={i} /></group>)}
      </group>
    </>
  )
}
/** out of a racket case: a court, a piece of evening to play it in, and some lanterns */
function Pocket() {
  const sky = useMemo(() => painted(64, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#123a5c'); g.addColorStop(0.36, '#1f8a90'); g.addColorStop(0.5, '#ffd8a0'); g.addColorStop(0.505, '#2a6a70'); g.addColorStop(1, '#0c2430'); x.fillStyle = g; x.fillRect(0, 0, 64, 512) }), [])
  const spin = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (spin.current) spin.current.rotation.y = clock.elapsedTime * 0.05 })
  return <>
    <mesh><sphereGeometry args={[30, 24, 16]} /><meshBasicMaterial map={sky} side={THREE.BackSide} fog={false} /></mesh>
    <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[8.4, 7.2, 0.36, 40]} /><meshLambertMaterial color="#2a6a78" /></mesh>
    <BadCourt />
    <group ref={spin}>{Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * PI * 2; return <mesh key={i} position={[Math.sin(a) * 13, 1.6 + (i % 3) * 1.5, Math.cos(a) * 13]}><octahedronGeometry args={[0.3 + (i % 2) * 0.12]} /><meshBasicMaterial color={i % 2 ? [2.4, 1.5, 0.6] : [0.7, 2.2, 1.9]} toneMapped={false} /></mesh> })}</group>
  </>
}
function Ball({ sport }: { sport: Sport }) {
  const map = useMemo(() => sport === 'hoops' ? painted(256, 128, (x) => { x.fillStyle = '#e8742a'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#2a1a14'; x.lineWidth = 5; for (const a of [0, 64, 128, 192]) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, 128); x.stroke() } x.beginPath(); x.moveTo(0, 64); x.lineTo(256, 64); x.stroke() })
    : sport === 'kick' ? painted(256, 128, (x) => { x.fillStyle = '#fbfdff'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#1c222c'; for (let i = 0; i < 4; i++) for (const [a, b] of [[32, 26], [0, 64], [32, 102]]) { x.beginPath(); for (let k = 0; k < 5; k++) x.lineTo(i * 64 + a + Math.cos(k * 1.257) * 13, b + Math.sin(k * 1.257) * 11); x.fill() } }) : null, [sport])
  return <mesh castShadow><sphereGeometry args={[sport === 'pong' ? 0.032 : 0.15, 18, 12]} />{map ? <meshStandardMaterial map={map} roughness={0.65} /> : <meshStandardMaterial color="#ffa24a" emissive="#ff8a2a" emissiveIntensity={0.5} roughness={0.5} />}</mesh>
}
/** cut out of a box, with a face drawn on: it slides, and that is all it does */
function Keeper({ n }: { n: number }) {
  const map = useMemo(() => painted(256, 340, (x) => {
    x.fillStyle = '#cfa06a'; x.fillRect(0, 0, 256, 340); x.fillStyle = n ? '#d8402e' : '#2e6ad0'; x.fillRect(38, 150, 180, 190); x.fillStyle = '#fff'; x.font = '700 92px sans-serif'; x.textAlign = 'center'; x.fillText('1', 128, 290)
    x.strokeStyle = '#2a1c12'; x.lineWidth = 8; x.lineCap = 'round'; for (const s of [-1, 1]) { x.beginPath(); x.arc(128 + s * 34, 62, 9, 0, 7); x.stroke(); x.beginPath(); x.moveTo(128 + s * 52, 36); x.lineTo(128 + s * 20, 44); x.stroke() } x.beginPath(); x.moveTo(98, 108); x.lineTo(158, 108); x.stroke()
  }), [n])
  return <>
    <Solid rough={0.9} build={() => [put(plate([[-0.3, -0.5], [0.3, -0.5], [0.33, 0.1], [0.2, 0.22], [0.2, 0.52], [-0.2, 0.52], [-0.2, 0.22], [-0.33, 0.1]], 0.05), '#b98a56', [0, 0.52, 0]), ...pair((s) => [bone('#b98a56', [s * 0.3, 0.56, 0], [s * 0.5, 0.86, 0], 0.06, 0.05), put(prism(0.09, 0.09, 0.05, 8), '#f4f6f8', [s * 0.52, 0.9, 0], 1, [PI / 2, 0, 0])]), put(block(0.7, 0.05, 0.24, 0.02), '#5a6470', [0, 0.03, 0])]} />
    <mesh position={[0, 0.54, 0.045]}><planeGeometry args={[0.4, 0.92]} /><meshStandardMaterial map={map} roughness={0.9} /></mesh>
  </>
}

