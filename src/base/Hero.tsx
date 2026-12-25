import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { put } from '../zodiac/build'
import type { HeroId } from './game'

/**
 * Four people to be, about 1.5 tall, facing +Z. Silhouettes and colours follow the web games
 * we grew up with, so they read at a glance; names, emblems and faces are our own.
 */
type G = THREE.BufferGeometry
type V3 = [number, number, number]
const ball = new THREE.SphereGeometry(1, 28, 20)
const cyl = new THREE.CylinderGeometry(1, 1, 1, 24)
const cone = new THREE.ConeGeometry(1, 1, 24)
const cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 8, 18)
const torus = (r: number, t: number, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 10, 32, arc)
const pair = (f: (s: 1 | -1) => G[]) => [...f(1), ...f(-1)]
const poly = (pts: [number, number][], depth: number) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))), { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }).translate(0, 0, -depth / 2)
const star = (r: number, q: number, n = 5): [number, number][] => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n; const k = i % 2 ? q : r; return [Math.cos(a) * k, Math.sin(a) * k] })

type Look = { body: G[]; head: G[]; glow: G[]; glowColor: V3; arm: (s: 1 | -1) => G[]; leg: (s: 1 | -1) => G[]; headY: number; armAt: V3; legX: number }
const LOOKS: Record<HeroId, () => Look> = {
  // a tin pot of a robot: the body is the head, a round porthole is the face, a valve sits on top
  tin: () => ({
    headY: 0.42, armAt: [0.45, 0.78, 0], legX: 0.17, glowColor: [0.9, 2.3, 2.5],
    body: [put(cyl, '#d9c9a0', [0, 0.4, 0], [0.4, 0.13, 0.38]), put(cyl, '#a8946a', [0, 0.33, 0], [0.3, 0.08, 0.28])],
    head: [
      put(new THREE.CylinderGeometry(0.36, 0.43, 0.56, 32), '#3f9fb0', [0, 0.32, 0]), put(new THREE.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#3f9fb0', [0, 0.6, 0], [0.36, 0.2, 0.36]),
      put(cyl, '#2c6f80', [0, 0.32, 0.31], [0.35, 0.16, 0.35], [Math.PI / 2, 0, 0]), put(torus(0.325, 0.04), '#e07a3a', [0, 0.32, 0.4]), put(cyl, '#0b1018', [0, 0.32, 0.385], [0.29, 0.04, 0.29], [Math.PI / 2, 0, 0]),
      ...Array.from({ length: 8 }, (_, i) => put(ball, '#ffd9a0', [Math.cos((i * Math.PI) / 4) * 0.325, 0.32 + Math.sin((i * Math.PI) / 4) * 0.325, 0.43], 0.024)),
      put(cyl, '#d9c9a0', [0, 0.8, 0], [0.09, 0.1, 0.09]), put(cyl, '#e07a3a', [0.03, 0.9, 0], [0.17, 0.09, 0.17], [0, 0, -0.28]), put(cyl, '#d9c9a0', [0.045, 0.95, 0], [0.11, 0.04, 0.11], [0, 0, -0.28]),
      ...pair((s) => [put(cyl, '#d9c9a0', [s * 0.42, 0.34, 0], [0.11, 0.1, 0.11], [0, 0, Math.PI / 2])]),
      put(new THREE.BoxGeometry(0.36, 0.34, 0.16), '#2c6f80', [0, 0.34, -0.4]), ...pair((s) => [put(cyl, '#d9c9a0', [s * 0.1, 0.16, -0.42], [0.06, 0.14, 0.06])]),
    ],
    glow: [...pair((s) => [put(cap(0.052, 0.1), '#fff', [s * 0.095, 0.34, 0.4], [1, 1, 0.35], [0, 0, -s * 0.08])])],
    arm: (s) => [put(cap(0.05, 0.2), '#8b98a6', [s * 0.05, -0.13, 0], 1, [0, 0, s * 0.25]), put(ball, '#e07a3a', [s * 0.1, -0.3, 0.02], [0.1, 0.1, 0.11]), put(ball, '#e07a3a', [s * 0.03, -0.29, 0.09], 0.045)],
    leg: () => [put(cyl, '#8b98a6', [0, -0.1, 0], [0.065, 0.24, 0.065]), put(torus(0.07, 0.018), '#d9c9a0', [0, -0.08, 0], 1, [Math.PI / 2, 0, 0]), put(ball, '#3f9fb0', [0, -0.24, 0.05], [0.16, 0.12, 0.21]), put(ball, '#d9c9a0', [0, -0.31, 0.05], [0.17, 0.05, 0.22])],
  }),
  // a pear-shaped digger: big red nose, dungarees, miner's lamp
  mole: () => ({
    headY: 0.72, armAt: [0.36, 0.66, 0.03], legX: 0.16, glowColor: [2.6, 2, 0.9],
    body: [put(ball, '#8a5a3c', [0, 0.54, 0], [0.38, 0.36, 0.34]), put(ball, '#2f62b8', [0, 0.45, 0], [0.395, 0.3, 0.355]), ...pair((s) => [put(new THREE.BoxGeometry(0.08, 0.36, 0.03), '#2f62b8', [s * 0.16, 0.7, 0.27], 1, [-0.38, 0, 0]), put(ball, '#ffd23d', [s * 0.16, 0.6, 0.33], 0.04)]), put(new THREE.BoxGeometry(0.2, 0.13, 0.03), '#244e96', [0, 0.45, 0.355]), put(cyl, '#a5673c', [0.06, 0.7, -0.38], [0.025, 0.85, 0.025], [0, 0, 0.5]), put(ball, '#aab4c0', [-0.17, 1.11, -0.38], [0.13, 0.17, 0.03], [0, 0, 0.5])],
    head: [
      put(ball, '#8a5a3c', [0, 0.27, 0], [0.4, 0.36, 0.36]), put(ball, '#fbe6c8', [0, 0.2, 0.13], [0.33, 0.25, 0.27]), put(ball, '#e5262d', [0, 0.27, 0.42], [0.125, 0.115, 0.11]), put(ball, '#ffb0a8', [-0.035, 0.315, 0.51], [0.028, 0.02, 0.012]),
      ...pair((s) => [put(ball, '#1c1310', [s * 0.13, 0.36, 0.325], [0.036, 0.055, 0.03]), put(ball, '#fff', [s * 0.13 + 0.012, 0.38, 0.35], 0.012), put(ball, '#8a5a3c', [s * 0.36, 0.42, -0.05], [0.09, 0.09, 0.05])]),
      put(torus(0.1, 0.013, Math.PI), '#7a3a2a', [0, 0.12, 0.38], 1, [-0.25, 0, Math.PI]),
      put(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#ffc93c', [0, 0.43, -0.03], [0.37, 0.26, 0.35]), put(torus(0.37, 0.03), '#e0a51f', [0, 0.43, -0.03], [1, 0.95, 1], [Math.PI / 2, 0, 0]), put(cyl, '#5b6470', [0, 0.55, 0.28], [0.09, 0.08, 0.09], [Math.PI / 2 - 0.35, 0, 0]),
    ],
    glow: [put(ball, '#fff', [0, 0.565, 0.32], [0.07, 0.07, 0.03], [-0.35, 0, 0])],
    arm: (s) => [put(cap(0.085, 0.14), '#8a5a3c', [s * 0.03, -0.11, 0]), put(ball, '#fbe6c8', [s * 0.05, -0.27, 0.03], [0.11, 0.1, 0.12]), ...[-1, 0, 1].map((i) => put(cone, '#ffffff', [s * 0.05 + i * 0.05, -0.35, 0.08], [0.02, 0.07, 0.02], [2.7, 0, 0]))],
    leg: () => [put(ball, '#2f62b8', [0, -0.08, 0], [0.14, 0.14, 0.14]), put(ball, '#d8453c', [0, -0.26, 0.06], [0.14, 0.09, 0.2])],
  }),
  // a pointy-eared kid: purple headscarf, orange waistcoat, purple shorts, big trainers
  elf: () => ({
    headY: 0.82, armAt: [0.24, 0.76, 0], legX: 0.11, glowColor: [2.6, 2.1, 0.6],
    body: [
      put(new THREE.CylinderGeometry(0.19, 0.22, 0.34, 26), '#fff8ea', [0, 0.65, 0], [1, 1, 0.85]), put(poly(star(0.075, 0.034), 0.02), '#f0862e', [0, 0.65, 0.19]),
      put(new THREE.CylinderGeometry(0.205, 0.245, 0.34, 32, 1, true, 0.5, Math.PI * 2 - 1), '#f0862e', [0, 0.65, 0], [1.03, 1, 0.9]),
      put(new THREE.CylinderGeometry(0.225, 0.25, 0.16, 26), '#5b3fb0', [0, 0.44, 0], [1, 1, 0.86]), put(torus(0.225, 0.02), '#ffd27a', [0, 0.515, 0], [1, 0.86, 1], [Math.PI / 2, 0, 0]),
    ],
    head: [
      put(ball, '#ffc48a', [0, 0.27, 0], [0.37, 0.33, 0.33]), ...pair((s) => [put(cone, '#ffc48a', [s * 0.48, 0.3, -0.02], [0.095, 0.34, 0.05], [0, 0, -s * 1.2]), put(cone, '#f09a68', [s * 0.46, 0.295, 0.015], [0.05, 0.22, 0.03], [0, 0, -s * 1.2]), put(ball, '#2a1c1a', [s * 0.14, 0.26, 0.295], [0.05, 0.078, 0.03], [0, s * 0.3, 0]), put(ball, '#fff', [s * 0.14 + 0.015, 0.292, 0.322], 0.018), put(cap(0.012, 0.09), '#5a2f1a', [s * 0.15, 0.37, 0.3], 1, [0, 0, Math.PI / 2 + s * 0.25]), put(ball, '#ff9a80', [s * 0.23, 0.17, 0.235], [0.045, 0.025, 0.02])]),
      put(torus(0.055, 0.012, Math.PI), '#a8483c', [0, 0.15, 0.32], 1, [-0.2, 0, Math.PI]),
      // the scarf, knotted at one side, tails flying
      put(new THREE.SphereGeometry(1, 30, 16, 0, Math.PI * 2, 0, Math.PI * 0.47), '#6a45c0', [0, 0.36, -0.02], [0.395, 0.31, 0.36], [-0.12, 0, 0]), put(torus(0.385, 0.035), '#53349c', [0, 0.385, -0.02], [1, 0.92, 1], [Math.PI / 2 - 0.12, 0, 0]),
      put(ball, '#53349c', [-0.3, 0.37, -0.27], 0.07), put(cone, '#6a45c0', [-0.42, 0.28, -0.36], [0.08, 0.28, 0.03], [0, 0.6, -0.9]), put(cone, '#6a45c0', [-0.36, 0.2, -0.4], [0.08, 0.28, 0.03], [0, 0.6, -0.4]),
    ],
    glow: [put(poly(star(0.085, 0.036, 4), 0.02), '#fff', [0, 0.545, 0.3], 1, [-0.55, 0, 0])],
    arm: (s) => [put(cap(0.05, 0.18), '#ffc48a', [s * 0.03, -0.12, 0], 1, [0, 0, s * 0.15]), put(ball, '#fff8ea', [s * 0.01, -0.03, 0], [0.075, 0.08, 0.075]), put(ball, '#ffc48a', [s * 0.05, -0.27, 0], 0.075)],
    leg: () => [put(new THREE.CylinderGeometry(0.095, 0.115, 0.14, 18), '#5b3fb0', [0, 0.01, 0]), put(cap(0.055, 0.1), '#ffc48a', [0, -0.12, 0]), put(ball, '#d8342f', [0, -0.25, 0.05], [0.11, 0.09, 0.18]), put(ball, '#ffffff', [0, -0.31, 0.05], [0.12, 0.045, 0.19]), put(ball, '#ffffff', [0, -0.25, 0.17], [0.08, 0.06, 0.08])],
  }),
  // a black-haired kid in a white and blue space suit
  nova: () => ({
    headY: 0.84, armAt: [0.25, 0.78, 0], legX: 0.115, glowColor: [0.5, 1.7, 2.8],
    body: [
      put(new THREE.CylinderGeometry(0.2, 0.235, 0.4, 26), '#f4f8fc', [0, 0.63, 0], [1, 1, 0.85]), ...pair((s) => [put(new THREE.BoxGeometry(0.055, 0.38, 0.02), '#2f7fe0', [s * 0.12, 0.63, 0.178], 1, [-0.07, s * 0.35, 0])]),
      put(torus(0.23, 0.035), '#2f7fe0', [0, 0.45, 0], [1, 0.86, 1], [Math.PI / 2, 0, 0]), put(torus(0.16, 0.045), '#2f7fe0', [0, 0.83, 0], 1, [Math.PI / 2, 0, 0]),
      put(torus(0.19, 0.05), '#e5383b', [0, 0.86, 0], [1, 0.95, 1], [Math.PI / 2, 0, 0]), put(poly([[-0.07, 0], [0.07, 0], [0.13, -0.5], [0.01, -0.42], [-0.1, -0.52]], 0.02), '#e5383b', [-0.06, 0.86, -0.19], 1, [0.55, 0, -0.12]),
    ],
    head: [
      put(ball, '#ffe0c8', [0, 0.27, 0], [0.34, 0.31, 0.31]), put(ball, '#1c2233', [0, 0.35, -0.06], [0.37, 0.31, 0.33]), ...[[-0.24, 0.44, 0.17, 2.5, 0.5], [-0.11, 0.43, 0.26, 2.75, 0.25], [0.03, 0.42, 0.28, 2.8, -0.1], [0.17, 0.44, 0.23, 2.6, -0.4]].map(([x, y, z, rx, rz]) => put(cone, '#1c2233', [x, y, z], [0.085, 0.24, 0.05], [rx, 0, rz])),
      ...[[-0.24, 0.6, 0.6], [-0.06, 0.68, 0.18], [0.13, 0.66, -0.3], [0.28, 0.56, -0.8]].map(([x, y, rz]) => put(cone, '#1c2233', [x, y, -0.08], [0.1, 0.25, 0.09], [-0.35, 0, rz])),
      ...pair((s) => [put(ball, '#1f4fa8', [s * 0.125, 0.24, 0.28], [0.046, 0.075, 0.028], [0, s * 0.3, 0]), put(ball, '#fff', [s * 0.125 + 0.013, 0.27, 0.304], 0.017), put(cyl, '#f4f8fc', [s * 0.37, 0.27, -0.02], [0.13, 0.08, 0.13], [0, 0, Math.PI / 2])]),
      put(torus(0.385, 0.028, Math.PI), '#f4f8fc', [0, 0.29, -0.02]), put(torus(0.045, 0.011, Math.PI), '#a8483c', [0, 0.13, 0.292], 1, [-0.2, 0, Math.PI]), put(cyl, '#2f7fe0', [0.3, 0.16, 0.16], [0.012, 0.24, 0.012], [Math.PI / 2 - 0.2, 0, 0.5]),
    ],
    glow: [...pair((s) => [put(cyl, '#fff', [s * 0.415, 0.27, -0.02], [0.08, 0.02, 0.08], [0, 0, Math.PI / 2])]), put(poly(star(0.07, 0.03), 0.02), '#fff', [0, 0.67, 0.185])],
    arm: (s) => [put(cap(0.06, 0.18), '#f4f8fc', [s * 0.03, -0.12, 0]), put(cyl, '#2f7fe0', [s * 0.035, -0.23, 0], [0.078, 0.05, 0.078]), put(ball, '#2f7fe0', [s * 0.04, -0.3, 0], 0.08)],
    leg: () => [put(cap(0.08, 0.14), '#f4f8fc', [0, -0.07, 0]), put(new THREE.CylinderGeometry(0.09, 0.105, 0.12, 18), '#2f7fe0', [0, -0.21, 0]), put(ball, '#2f7fe0', [0, -0.29, 0.05], [0.11, 0.07, 0.17])],
  }),
}
const LEG_Y = 0.36
const cache = new Map<HeroId, { body: G; head: G; glow: G; arms: G[]; legs: G[]; look: Look }>()
function parts(id: HeroId) {
  let p = cache.get(id)
  if (!p) {
    const look = LOOKS[id]()
    p = { look, body: mergeGeometries(look.body), head: mergeGeometries(look.head), glow: mergeGeometries(look.glow), arms: ([1, -1] as const).map((s) => mergeGeometries(look.arm(s))), legs: ([1, -1] as const).map((s) => mergeGeometries(look.leg(s))) }
    cache.set(id, p)
  }
  return p
}
const skin = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, clearcoat: 0.35, side: THREE.DoubleSide })

export type Pose = { pace: number; /** hidden in first person */ show?: boolean }
export function Hero({ id, pose }: { id: HeroId; pose: (root: THREE.Group, t: number) => Pose }) {
  const root = useRef<THREE.Group>(null)
  const torso = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const limbs = useRef<(THREE.Group | null)[]>([])
  const walked = useRef(0)
  const p = useMemo(() => parts(id), [id])
  useFrame(({ clock }, dt) => {
    if (!root.current || !torso.current || !head.current) return
    const t = clock.elapsedTime
    const { pace, show = true } = pose(root.current, t)
    root.current.visible = show
    walked.current += Math.min(dt, 0.1) * 10 * pace
    const w = walked.current
    torso.current.position.y = Math.abs(Math.sin(w)) * 0.05 * pace + Math.sin(t * 2.1) * 0.008
    torso.current.rotation.z = Math.sin(w) * 0.035 * pace
    head.current.rotation.set(Math.sin(t * 1.3) * 0.02, Math.sin(t * 0.7) * 0.09 * (1 - pace), 0)
    limbs.current.forEach((g, i) => {
      if (!g) return
      const s = i % 2 ? -1 : 1
      g.rotation.x = Math.sin(w) * s * (i < 2 ? 0.65 : -0.75) * pace
      if (i < 2) g.rotation.z = s * (0.14 + Math.sin(t * 2.1) * 0.02)
    })
  })
  const { look } = p
  return (
    <group ref={root}>
      <group ref={torso}>
        <mesh geometry={p.body} material={skin} castShadow />
        <group ref={head} position={[0, look.headY, 0]}>
          <mesh geometry={p.head} material={skin} castShadow />
          <mesh geometry={p.glow}>
            <meshBasicMaterial color={look.glowColor} toneMapped={false} />
          </mesh>
        </group>
        {p.arms.map((g, i) => (
          <group key={i} ref={(o) => void (limbs.current[i] = o)} position={[look.armAt[0] * (i ? -1 : 1), look.armAt[1], look.armAt[2]]}>
            <mesh geometry={g} material={skin} castShadow />
          </group>
        ))}
      </group>
      {p.legs.map((g, i) => (
        <group key={i} ref={(o) => void (limbs.current[i + 2] = o)} position={[look.legX * (i ? -1 : 1), LEG_Y, 0]}>
          <mesh geometry={g} material={skin} castShadow />
        </group>
      ))}
    </group>
  )
}
