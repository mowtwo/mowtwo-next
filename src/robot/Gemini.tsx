import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Time } from '../eggs/parts'
import { useRobot } from './Robot'
import { ANTENNAS, arc, type Extra, type P2, plate, type Skin } from './skins'

/**
 * The Gemini, for birthdays only: one head with two faces, sun in front and moon behind.
 * It turns round to become the other one, and can come apart into two whole robots.
 * Each twin has a single star antenna, so only together do they make a pair (Castor and Pollux).
 */
type V3 = [number, number, number]

const rod = (a: P2, b: P2, r: number) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  return new THREE.CylinderGeometry(r, r, Math.hypot(dx, dy), 10).rotateZ(Math.atan2(dy, dx) - Math.PI / 2).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0)
}
const star = (r: number, inner: number, n = 4): P2[] => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n; const q = i % 2 ? inner : r; return [Math.cos(a) * q, Math.sin(a) * q] })
/** half of the constellation, worn on the twin's own right */
const constellation = (): Extra[] => {
  const at: V3 = [0.66, 0.66, -0.3]
  const out: V3 = [0.55, 0.9, 0]
  const p: P2[] = [[0, 0], [0.2, 0.36], [0.16, 0.8], [0.42, 1.16], [0.52, 0.42]]
  const lines = [[0, 1], [1, 2], [2, 3], [1, 4]].map(([a, b]) => rod(p[a], p[b], 0.026))
  return [
    { name: 'StarRods', geo: mergeGeometries(lines), finish: 'trim', at, out, ear: 1 },
    { name: 'StarNodes', geo: mergeGeometries([1, 2, 4].map((i) => new THREE.SphereGeometry(i === 1 ? 0.075 : 0.06, 16, 12).translate(p[i][0], p[i][1], 0))), finish: 'glow', at, out, ear: 1 },
    { name: 'StarTip', geo: plate(star(0.27, 0.085), 0.09, 0.02), finish: 'glow', at: [at[0] + p[3][0], at[1] + p[3][1], at[2]], rot: [0, 0, -0.2], out, ear: 1 },
  ]
}
/** the sign itself, ♊, on a dark shield */
const sign = (): Extra[] => {
  const bow = (up: 1 | -1) => plate([...arc(0.3, -Math.PI / 2 - 0.62, -Math.PI / 2 + 0.62, 10), ...arc(0.262, -Math.PI / 2 + 0.62, -Math.PI / 2 - 0.62, 10)].map(([x, y]) => [x, up * (y + 0.4)] as P2)[up > 0 ? 'slice' : 'toReversed'](), 0.04, 0.006)
  const post = (x: number) => plate([[x - 0.018, -0.11], [x + 0.018, -0.11], [x + 0.018, 0.11], [x - 0.018, 0.11]], 0.04, 0.006)
  return [
    { name: 'Shield', geo: plate([[-0.29, 0.2], [-0.2, 0.29], [0.2, 0.29], [0.29, 0.2], [0.21, -0.22], [0, -0.36], [-0.21, -0.22]], 0.12, 0.025), finish: 'dark', at: [0, 0.6, 0.02], rot: [-0.1, 0, 0], out: [0, 1, 0.1] },
    { name: 'Sign', geo: mergeGeometries([bow(1), bow(-1), post(-0.075), post(0.075)]), finish: 'glow', at: [0, 0.605, 0.09], rot: [-0.1, 0, 0], out: [0, 1, 0.5] },
  ]
}
const SUN: Skin = {
  id: 'sun', shell: '#ffc93c', trim: '#fff3d6', dark: '#2a1608', accent: '#ff8a2a', eye: '#ff9a2e', marks: 0, hide: ANTENNAS,
  extras: [
    ...constellation(),
    ...sign(),
    // rays, fanned over the brow
    ...[-2, -1, 0, 1, 2].map((i): Extra => ({ name: `Ray${i}`, geo: plate([[-0.1, 0], [0.1, 0], [0, 0.5 - Math.abs(i) * 0.07]], 0.08, 0.018), finish: i % 2 ? 'accent' : 'trim', at: [Math.sin(i * 0.3) * 0.72, 0.18 + Math.cos(i * 0.3) * 0.72, -0.2], rot: [0, 0, -i * 0.3], out: [i * 0.3, 1, 0] })),
    ...[1, -1].map((s): Extra => ({ name: `Blush${s}`, geo: plate(star(0.13, 0.075, 6), 0.05, 0.012), finish: 'accent', at: [s * 0.72, -0.72, 0.1], rot: [0.15, s * 0.6, 0], out: [s * 0.9, -0.3, 0.5] })),
  ],
}
/** a disc of radius R with a smaller one cut out of it, `up` above its middle */
const crescent = (R: number, r: number, up: number): P2[] => {
  const a = Math.acos((R * R + up * up - r * r) / (2 * R * up))
  const b = Math.acos((r * r + up * up - R * R) / (2 * r * up))
  return [...arc(R, Math.PI / 2 + a, Math.PI * 2.5 - a, 28), ...arc(r, -Math.PI / 2 + b, -Math.PI / 2 - b, 28).map(([x, y]) => [x, y + up] as P2).slice(1, -1)]
}
const MOON: Skin = {
  id: 'moon', shell: '#5a49c8', trim: '#d9e0f5', dark: '#0b0a1e', accent: '#a99cff', eye: '#5aa2ff', marks: 0, hide: ANTENNAS,
  extras: [
    ...constellation(),
    ...sign(),
    { name: 'Crescent', geo: plate(crescent(0.5, 0.43, 0.24), 0.08, 0.016), finish: 'trim', at: [0, 1.3, -0.2], out: [0, 1.2, 0] },
    ...[1, -1].map((s): Extra => ({ name: `Tear${s}`, geo: plate(crescent(0.15, 0.12, 0.08), 0.05, 0.008), finish: 'accent', at: [s * 0.72, -0.72, 0.1], rot: [0.15, s * 0.6, s * 0.6], out: [s * 0.9, -0.3, 0.5] })),
  ],
}

/** how far each face sits from the middle while they share one head */
const BACK = 0.3
type Props = {
  time: Time
  beat: number
  move: (g: THREE.Group, t: number) => void
  /** 0 one head … 1 two robots */
  apart?: (t: number) => number
  /** when apart: where each stands from the middle (in its own units), and a free hand with its pose */
  pose?: (g: THREE.Group, who: 'sun' | 'moon', t: number, apart: number) => void
}
export function Gemini({ time, beat, move, apart, pose }: Props) {
  const root = useRef<THREE.Group>(null)
  const halves = useRef<(THREE.Group | null)[]>([])
  const sun = useRobot(SUN)
  const moon = useRobot(MOON)
  const robots = useRef([sun, moon]) // animated every frame, so reached through a ref
  useFrame(() => {
    const t = time.current
    if (!root.current) return
    move(root.current, t)
    const k = apart?.(t) ?? 0
    robots.current.forEach(({ model, eyes, eyeMat, top }, i) => {
      const half = halves.current[i]
      if (!half) return
      half.position.set(0, 0, 0)
      half.rotation.set(0, i * Math.PI * (1 - k), 0)
      half.scale.setScalar(1)
      model.position.z = BACK * (1 - k)
      pose?.(half, i ? 'moon' : 'sun', t, k)
      const skull = model.getObjectByName('Skull')
      if (skull) skull.visible = k > 0.02
      const blink = Math.abs(((t + i * 1.4 + 0.7) % 3.6) - 0.08) < 0.08 ? 0.1 : 1
      for (const e of eyes) e.scale.y = blink
      eyeMat.emissiveIntensity = 1.4 + Math.exp(-((t / beat) % 1) * 3) * 0.8
      for (const o of top) o.position.y = (o.userData.y ??= o.position.y) + Math.sin(t * 2.2 + i * 2) * 0.02
    })
  })
  return (
    <group ref={root} visible={false}>
      {[sun, moon].map((r, i) => (
        <group key={i} ref={(g) => void (halves.current[i] = g)}>
          <primitive object={r.model} />
        </group>
      ))}
    </group>
  )
}
