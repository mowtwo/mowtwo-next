import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { painted } from './areas/shared'
import type { Game } from './game'
import { BLADES } from './blades.ts'
import { type ItemId, ITEMS } from './items'
import { block, bone, type G, half, hull, pair, plate, prism, put, star, torus, type V3 } from './shape'

/** The things you carry, in the hand or over the head, and what they leave standing about. */
const PI = Math.PI
const doorframe = (): G[] => [
  ...pair((s) => [put(block(0.12, 2.1, 0.16), '#2f8f86', [s * 0.56, 1.05, 0])]), put(prism(0.66, 0.66, 0.17, 12), '#c89a4a', [0, 2.06, -0.02], [1, 1, 0.42], [PI / 2, 0, 0]), put(block(1.24, 0.06, 0.2), '#c89a4a', [0, 0.03, 0]),
]
const leaf = (): G[] => [put(block(1, 2, 0.08), '#3fb0a4', [0.5, 1.06, 0]), ...[0.6, 1.5].map((y) => put(block(0.68, 0.66, 0.1, 0.03), '#2f8f86', [0.5, y, 0])), put(prism(0.05, 0.05, 0.2, 8), '#ffd23d', [0.88, 1.05, 0], 1, [PI / 2, 0, 0])]
/** a brick of baked clay in four coloured layers, with a hole through the middle for carrying */
const earth = (): G[] => [...['#7a4a86', '#d8573f', '#e8b04a', '#3f7f78'].map((c, i) => put(block(0.9 - (i % 2) * 0.05, 0.225, 0.9 - (i % 2) * 0.05, 0.03), c, [0, 0.1125 + i * 0.225, 0])), ...[0, PI / 2].map((a) => put(prism(0.16, 0.16, 0.93, 8), '#2f2433', [0, 0.46, 0], 1, [PI / 2, 0, a]))]
const star3 = new THREE.OctahedronGeometry(1).toNonIndexed()
/** each is held at 0,0,0; +Z is forward, +Y is up the arm */
const card = (back: string, edge: string, sign: G[]): G[] => [put(block(0.25, 0.36, 0.022, 0.008), edge, [0, 0.16, 0.1]), put(block(0.215, 0.325, 0.03, 0.006), back, [0, 0.16, 0.1]), ...sign.map((g) => g.translate(0, 0.16, 0.1))]
const ZIG: [number, number][] = [[0.02, 0.11], [-0.06, -0.02], [-0.01, -0.02], [-0.03, -0.12], [0.06, 0.03], [0.01, 0.03], [0.06, 0.11]]
const MODELS: Record<ItemId, () => { solid: G[]; glow?: G[]; color?: V3 }> = {
  ...BLADES,
  copter: () => ({ solid: [put(prism(0.09, 0.15, 0.08, 8), '#c8743a', [0, 0.02, 0]), put(prism(0.018, 0.018, 0.16, 6), '#8a5a32', [0, 0.14, 0]), put(block(0.62, 0.018, 0.07, 0.006), '#3fb0a4', [0, 0.23, 0]), put(prism(0.035, 0.035, 0.04, 8), '#8a5a32', [0, 0.235, 0])] }),
  gun: () => ({
    solid: [put(prism(0.07, 0.07, 0.3, 8), '#c89a4a', [0, 0.05, 0.12], 1, [PI / 2, 0, 0]), put(torus(0.12, 0.025), '#8a5a32', [0, 0.05, 0.3]), bone('#5a3520', [0, 0.02, 0.04], [0, -0.16, 0], 0.035, 0.04), put(prism(0.09, 0.09, 0.04, 8), '#8a5a32', [0, 0.05, -0.04], 1, [PI / 2, 0, 0])],
    glow: [put(prism(0.085, 0.085, 0.02, 10), '#fff', [0, 0.05, 0.3], 1, [PI / 2, 0, 0])], color: [2.2, 0.8, 2.6],
  }),
  pick: () => ({ solid: [bone('#7a4a86', [0, 0, -0.1], [0, 0.12, 0.42], 0.028, 0.024), put(prism(0.05, 0.05, 0.12, 6), '#e8b04a', [0, 0.12, 0.42], 1, [0, 0, PI / 2]), put(plate([[-0.03, -0.02], [0.03, -0.02], [0.11, 0.24], [0, 0.3], [-0.11, 0.24]], 0.03), '#d8dee8', [0, 0.13, 0.44], 1, [0.9, 0, 0]), put(block(0.12, 0.1, 0.1, 0.01), '#d8573f', [0, 0.06, 0.46])] }),
  ball: () => ({ solid: [put(half, '#ff9a2a', [0, 0.01, 0.06], 0.1), put(half, '#f4f8fc', [0, 0.01, 0.06], 0.1, [PI, 0, 0]), put(prism(0.103, 0.103, 0.02, 9), '#0b0f18', [0, 0.01, 0.06])], glow: [put(prism(0.03, 0.03, 0.02, 8), '#fff', [0, 0.01, 0.16], 1, [PI / 2, 0, 0])], color: [1.8, 1.6, 0.8] }),
  disc: () => ({ solid: [put(prism(0.12, 0.12, 0.05, 8), '#d8dee8', [0.07, 0.16, 0], 1, [0, 0, PI / 2]), put(plate([[0, 0.09], [0.5, 0.13], [0.6, 0], [0.5, -0.13], [0, -0.09]], 0.035), '#d8dee8', [0.08, 0.16, 0.05], 1, [0, -PI / 2, 0.15]), ...[0, 1, 2, 3].map((i) => put(block(0.012, 0.12, 0.075), i % 2 ? '#a5673c' : '#24357a', [0.105, 0.175 + i * 0.012, 0.17 + i * 0.1], 1, [-0.15, 0, 0]))], glow: [put(prism(0.06, 0.06, 0.07, 6), '#fff', [0.08, 0.16, 0], 1, [0, 0, PI / 2])], color: [0.5, 1.7, 2.6] }),
  fan: () => ({ solid: [bone('#a5673c', [0, -0.08, 0.02], [0, 0.14, 0.12], 0.018, 0.018), ...[-3, -2, -1, 0, 1, 2, 3].map((k) => put(plate([[-0.032, 0], [0.032, 0], [0.05, 0.22], [0, 0.34 - Math.abs(k) * 0.015], [-0.05, 0.22]], 0.012, 0.004), k % 2 ? '#d8e2ea' : '#ffffff', [0, 0.14, 0.12 + k * 0.002], 1, [0.35, 0, k * 0.27])), put(plate(star(0.045, 0.03, 4), 0.03, 0.004), '#2f7a80', [0, 0.18, 0.145], 1, [0.35, 0, 0])] }),
  cane: () => ({ solid: [bone('#1b1d2b', [0, 0.06, 0.02], [0, -0.38, 0.08], 0.018, 0.014), put(prism(0.035, 0.035, 0.05, 6), '#ffd23d', [0, 0.08, 0.02])] }),
  lantern: () => ({
    solid: [put(prism(0.1, 0.13, 0.05, 6), '#3f7f78', [0, -0.03, 0.1]), put(prism(0.13, 0.1, 0.05, 6), '#3f7f78', [0, -0.29, 0.1]), put(torus(0.07, 0.012), '#e8b04a', [0, 0.04, 0.1]), ...[0, 1, 2, 3, 4, 5].map((i) => bone('#e8b04a', [Math.sin(i * 1.047) * 0.12, -0.05, 0.1 + Math.cos(i * 1.047) * 0.12], [Math.sin(i * 1.047) * 0.12, -0.27, 0.1 + Math.cos(i * 1.047) * 0.12], 0.009, 0.009))],
    glow: [[0.03, -0.12, 0.12], [-0.05, -0.17, 0.07], [0.04, -0.22, 0.06], [-0.02, -0.1, 0.05], [0, -0.23, 0.14]].map((p) => put(star3, '#fff', p as V3, 0.026)), color: [1.8, 2.8, 0.7],
  }),
  horn: () => ({ solid: [bone('#e8906a', [0, 0.02, -0.02], [0, 0.06, 0.26], 0.025, 0.05), put(prism(0.15, 0.05, 0.14, 9), '#5a7fd0', [0, 0.07, 0.33], 1, [PI / 2, 0, 0]), put(torus(0.145, 0.018), '#f4ead8', [0, 0.07, 0.4]), put(prism(0.035, 0.035, 0.03, 6), '#f4ead8', [0, 0.02, -0.04], 1, [PI / 2, 0, 0])] }),
  mallet: () => ({ solid: [put(prism(0.24, 0.24, 0.7, 9), '#e8734a', [0, 0.26, 0], 1, [0, 0, PI / 2]), ...[-1, 1].flatMap((s) => [put(prism(0.27, 0.27, 0.07, 9), '#3f7f78', [s * 0.3, 0.26, 0], 1, [0, 0, PI / 2]), put(prism(0.13, 0.13, 0.04, 9), '#e8b04a', [s * 0.36, 0.26, 0], 1, [0, 0, PI / 2])]), bone('#7a4a86', [0, 0.26, 0], [0, 0.18, -0.85], 0.045, 0.055)] }),
  bolt: () => ({ solid: card('#1c2c5a', '#e8c04a', []), glow: [put(plate(ZIG, 0.045, 0.002), '#fff', [0, 0.16, 0.1])], color: [1.2, 2, 3] }),
  peach: () => ({ solid: card('#f4ead8', '#c8322e', [put(star3, '#ff8aa0', [0, -0.01, 0], [0.07, 0.075, 0.035]), put(plate([[0, 0], [0.06, 0.05], [0.02, 0.06]], 0.045, 0.002), '#3f9a4a', [0, 0.06, 0])]) }),
  void: () => ({ solid: card('#2a1640', '#3fa07a', [put(prism(0.05, 0.05, 0.045, 10), '#07040c', [0, 0, 0], 1, [PI / 2, 0, 0])]), glow: [put(torus(0.07, 0.01), '#fff', [0, 0.16, 0.118]), put(torus(0.07, 0.01), '#fff', [0, 0.16, 0.082])], color: [1.6, 0.6, 2.8] }),
  stone: () => ({ solid: [put(prism(0.13, 0.13, 0.07, 8), '#8f98a8', [0, 0.06, 0.1], 1, [PI / 2, 0, 0]), put(prism(0.1, 0.1, 0.085, 8), '#4a5468', [0, 0.06, 0.1], 1, [PI / 2, 0, 0])], glow: [-1, 1].flatMap((s) => [put(torus(0.06, 0.012, PI * 1.4), '#fff', [0, 0.06, 0.1 + s * 0.045]), put(torus(0.028, 0.01, PI * 1.3), '#fff', [0.01, 0.06, 0.1 + s * 0.045], 1, [0, 0, PI])]), color: [0.5, 1.6, 3] }),
  blue: () => ({ solid: card('#2454d8', '#c8d2e4', [put(block(0.215, 0.035, 0.034, 0.002), '#12204a', [0, -0.11, 0])]), glow: [put(plate([[0, 0.08], [0.07, 0], [0.025, 0], [0.025, -0.06], [-0.025, -0.06], [-0.025, 0], [-0.07, 0]], 0.04, 0.002), '#fff', [0, 0.18, 0.1])], color: [0.8, 2, 3] }),
  compact: () => ({
    solid: [put(prism(0.13, 0.13, 0.05, 12), '#ff8ac8', [0, 0.14, 0.04], 1, [PI / 2, 0, 0]), put(prism(0.1, 0.1, 0.06, 12), '#fff2f8', [0, 0.14, 0.045], 1, [PI / 2, 0, 0]), put(torus(0.13, 0.016), '#ffd23d', [0, 0.14, 0.065]), bone('#ffd23d', [0, 0.02, 0.04], [0, -0.12, 0.03], 0.025, 0.035),
      ...[-1, 1].map((k) => put(plate([[0, 0], [k * 0.15, 0.09], [k * 0.17, 0], [k * 0.12, -0.05]], 0.02, 0.004), '#fff2f8', [k * 0.11, 0.15, 0.03]))],
    glow: [put(plate([[0, -0.06], [-0.055, 0.005], [-0.05, 0.045], [-0.02, 0.05], [0, 0.028], [0.02, 0.05], [0.05, 0.045], [0.055, 0.005]], 0.02, 0.004), '#fff', [0, 0.14, 0.078])], color: [3, 0.8, 1.7],
  }),
  door: () => ({ solid: [...doorframe(), ...leaf().map((g) => g.translate(-0.5, 0, 0))].map((g) => g.scale(0.6, 0.6, 0.6).rotateX(-PI / 2).translate(0, 0.1, 0.62)) }),
  block: () => ({ solid: earth().map((g) => g.scale(0.72, 0.72, 0.72)) }),
}
const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.15 })
const made = new Map<ItemId, { solid: G; glow?: G; color: V3 }>()
function model(id: ItemId) {
  let m = made.get(id)
  if (!m) {
    const { solid, glow, color = [1, 1, 1] } = MODELS[id]()
    made.set(id, (m = { solid: mergeGeometries(solid), glow: glow && mergeGeometries(glow), color }))
  }
  return m
}
/** for what you hold right in front of your own eyes: never thinned out (see seethrough.ts) */
const close = [paint, new THREE.MeshBasicMaterial({ toneMapped: false })].map((m) => { const c = m.clone(); c.onBeforeCompile = () => { /* as it comes */ }; return c })
export function Thing({ id, near }: { id: ItemId; near?: boolean }) {
  const m = model(id)
  if (near) return (
    <>
      <mesh geometry={m.solid} material={close[0]} />
      {m.glow && <mesh geometry={m.glow} material={close[1]} />}
    </>
  )
  return (
    <>
      <mesh geometry={m.solid} material={paint} castShadow />
      {m.glow && <mesh geometry={m.glow}><meshBasicMaterial color={m.color} toneMapped={false} /></mesh>}
    </>
  )
}
/** the same, for having its picture taken */
export const partsOf = (id: ItemId) => model(id)
export const isBig = (id: ItemId) => !!ITEMS[id].big

/** a violet whirl with a bright rim */
const whirl = () =>
  painted(256, 256, (x) => {
    x.clearRect(0, 0, 256, 256)
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 126)
    for (const [k, c] of [[0, '#fff4e0'], [0.25, '#ffb87a'], [0.6, '#c84ad0'], [0.88, '#5a2ab0'], [0.93, '#ffd8a0'], [1, 'rgba(160,80,240,0)']] as const) g.addColorStop(k, c)
    x.fillStyle = g
    x.fillRect(0, 0, 256, 256)
    x.lineCap = 'round'
    for (let i = 0; i < 7; i++) {
      x.strokeStyle = i % 2 ? 'rgba(60,20,120,0.7)' : 'rgba(255,230,200,0.75)'
      x.lineWidth = 7 - (i % 3) * 2
      x.beginPath()
      for (let k = 0; k < 40; k++) { const [a, r] = [i * 0.9 + k * 0.16, 10 + k * 2.5]; x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r) }
      x.stroke()
    }
  })
const cells = () =>
  painted(256, 256, (x) => {
    x.clearRect(0, 0, 256, 256)
    x.strokeStyle = '#ffffff'
    x.lineWidth = 3
    for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) {
      const [a, b] = [q * 38 + (r % 2 ? 19 : 0), r * 33]
      const far = Math.hypot(a - 128, b - 128) / 128
      if (far > 1) continue
      x.globalAlpha = (1 - far) ** 1.2
      x.beginPath()
      for (let k = 0; k < 7; k++) x.lineTo(a + Math.sin((k * PI) / 3) * 20, b + Math.cos((k * PI) / 3) * 20)
      x.stroke()
    }
    x.globalAlpha = 1
  })
const SLOTS = 14
const SUDS = 22
/** portals, doors and blocks; and the wall in the air, which shows only where you touch it */
/** how long it takes to swallow a field */
export const VOID = 1.1
export function Props({ game }: { game: Game }) {
  const { map, hex, geo } = useMemo(() => ({ map: whirl(), hex: cells(), geo: { frame: mergeGeometries(doorframe()), leaf: mergeGeometries(leaf()), earth: mergeGeometries(earth()), bolt: mergeGeometries([0, 1, 2, 3, 4].map((i) => { const x = (k: number) => Math.sin(k * 2.7) * 0.42 * Math.min(1, k); return bone('#fff', [x(i), i * 1.7, Math.cos(i * 4) * 0.2 * Math.min(1, i)], [x(i + 1), (i + 1) * 1.7, Math.cos((i + 1) * 4) * 0.2], 0.05 + i * 0.012, 0.062 + i * 0.012) })) } }), [])
  const holes = useRef<THREE.Mesh>(null)
  const door = useRef<THREE.Group>(null)
  const wing = useRef<THREE.Mesh>(null)
  const dirt = useRef<THREE.InstancedMesh>(null)
  const wall = useRef<THREE.Mesh>(null)
  const ripple = useRef<THREE.Mesh>(null)
  const ring = useRef<THREE.Mesh>(null)
  const suds = useRef<THREE.InstancedMesh>(null)
  const lamp = useRef<THREE.PointLight>(null)
  const flash = useRef<THREE.Mesh>(null)
  const dark = useRef<THREE.Group>(null)
  const spiral = useRef<THREE.Group>(null)
  const d = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const grow = (t: number, end: number) => Math.max(0.001, Math.min(1, t * 3.2, (end - t) * 3.2))
    const hole = game.props.find((p) => p.kind === 'portal')
    if (holes.current) {
      holes.current.visible = !!hole
      if (hole) {
        const k = grow(hole.t, 3)
        holes.current.position.set(ox + hole.x, oy + 1.15 + game.alt, oz + hole.z)
        holes.current.rotation.set(0, hole.yaw, 0)
        holes.current.rotateZ(-clock.elapsedTime * 2.2)
        holes.current.scale.setScalar(k * (1 + Math.sin(clock.elapsedTime * 9) * 0.02))
      }
    }
    const gate = game.props.find((p) => p.kind === 'door')
    if (door.current && wing.current) {
      door.current.visible = !!gate
      if (gate) {
        door.current.position.set(ox + gate.x, oy + game.alt, oz + gate.z)
        door.current.rotation.y = gate.yaw
        door.current.scale.setScalar(grow(gate.t, 9))
        wing.current.rotation.y = -Math.min(1.9, Math.max(0, gate.t - 0.45) * 3.4)
      }
    }
    const gulp = game.props.find((p) => p.kind === 'void')
    const drawn = gulp ? Math.min(1, gulp.t / VOID) ** 2 : 0
    if (dirt.current) {
      let n = 0
      for (const p of game.props) {
        if (p.kind !== 'block' || n >= SLOTS) continue
        const [gx, gz] = gulp ? [gulp.x, gulp.z] : [p.x, p.z]
        d.position.set(ox + p.x + (gx - p.x) * drawn, oy + Math.max(0, 0.7 - p.t * 4) + drawn * 1.3, oz + p.z + (gz - p.z) * drawn)
        d.rotation.y = drawn * 9
        d.scale.setScalar(1 - drawn * 0.95)
        d.updateMatrix()
        dirt.current.setMatrixAt(n++, d.matrix)
      }
      d.rotation.set(0, 0, 0)
      d.scale.setScalar(1)
      dirt.current.count = n
      dirt.current.instanceMatrix.needsUpdate = true
    }
    if (dark.current) {
      dark.current.visible = !!gulp
      if (gulp) {
        dark.current.position.set(ox + gulp.x, oy + 1.4, oz + gulp.z)
        dark.current.scale.setScalar(Math.max(0.001, Math.min(1, gulp.t * 3, (3 - gulp.t) * 1.6)))
        dark.current.children[1].rotation.z = -clock.elapsedTime * 5
      }
    }
    const strike = game.props.find((p) => p.kind === 'bolt')
    if (flash.current) {
      // one stroke, a gap, and a second one from the other side
      flash.current.visible = !!strike && strike.t < 0.5 && !(strike.t > 0.16 && strike.t < 0.24)
      if (strike) {
        flash.current.position.set(ox + strike.x, oy, oz + strike.z)
        flash.current.rotation.y = strike.yaw + (strike.t > 0.2 ? 2.4 : 0)
        const k = 1 - Math.min(1, strike.t / 0.5) * 0.7
        flash.current.scale.set(k, 1, k)
      }
    }
    const way = game.props.find((p) => p.kind === 'home')
    if (spiral.current) {
      spiral.current.visible = !!way
      if (way) {
        spiral.current.position.set(ox + way.x, oy + 0.06, oz + way.z)
        spiral.current.children.forEach((m, i) => {
          const u = (way.t * 0.7 + i / 3) % 1
          m.position.y = u * 1.9
          m.scale.setScalar(1.05 - u * 0.55)
          m.rotation.z = way.t * 5 + i
        })
      }
    }
    if (wall.current) {
      const w = game.wall
      wall.current.visible = w.t < 0.9
      wall.current.position.set(ox + w.x, oy + game.alt + 0.8, oz + w.z)
      wall.current.rotation.y = w.yaw
      ;(wall.current.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - w.t / 0.9)
    }
    const thump = game.props.find((p) => p.kind === 'ring')
    if (ring.current) {
      ring.current.visible = !!thump && thump.t < 1.1
      if (thump) {
        ring.current.position.set(ox + thump.x, oy + 0.16, oz + thump.z)
        ring.current.scale.setScalar(0.4 + thump.t * 4.6)
        ;(ring.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - thump.t / 1.1)
      }
    }
    const foam = game.props.find((p) => p.kind === 'bubbles')
    if (suds.current) {
      suds.current.visible = !!foam
      if (foam) {
        for (let i = 0; i < SUDS; i++) {
          const t = foam.t - i * 0.07
          const a = foam.yaw + PI + Math.sin(i * 2.4) * 0.5
          const far = 0.4 + (1 - Math.exp(-Math.max(0, t) * 1.4)) * (1.2 + (i % 5) * 0.35)
          d.position.set(ox + foam.x + Math.sin(a) * far + Math.sin(t * 2 + i) * 0.08, oy + 0.95 + Math.max(0, t) * (0.28 + (i % 4) * 0.09), oz + foam.z + Math.cos(a) * far)
          const end = 2.2 + (i % 6) * 0.35
          d.scale.setScalar(t > 0 && t < end ? Math.min(1, t * 4) * (0.07 + (i % 4) * 0.035) : 0.0001)
          d.updateMatrix()
          suds.current.setMatrixAt(i, d.matrix)
        }
        d.scale.setScalar(1)
        suds.current.instanceMatrix.needsUpdate = true
      }
    }
    if (lamp.current) {
      const lit = game.life.hands.includes('lantern') && !game.hidden
      lamp.current.position.set(ox + game.x + Math.sin(game.yaw) * 0.5, oy + game.height + 1, oz + game.z + Math.cos(game.yaw) * 0.5)
      lamp.current.intensity += ((lit ? 9 + Math.sin(clock.elapsedTime * 7) * 0.7 : 0) - lamp.current.intensity) * 0.12
    }
    if (ripple.current) {
      const t = clock.elapsedTime
      ripple.current.visible = game.swim
      ripple.current.position.set(ox + game.x, oy - 0.25, oz + game.z)
      ripple.current.scale.setScalar(0.62 + ((t * 0.8) % 1) * 0.5)
      ;(ripple.current.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - ((t * 0.8) % 1))
    }
  })
  return (
    <>
      <mesh ref={holes} visible={false}><circleGeometry args={[1.15, 40]} /><meshBasicMaterial map={map} transparent side={THREE.DoubleSide} depthWrite={false} color={[1.4, 1.2, 1.4]} toneMapped={false} /></mesh>
      <group ref={door} visible={false}>
        <mesh geometry={geo.frame} material={paint} castShadow />
        <mesh ref={wing} geometry={geo.leaf} material={paint} position={[-0.5, 0, 0]} castShadow />
        <mesh position={[0, 1.06, -0.03]}><planeGeometry args={[1, 2]} /><meshBasicMaterial color={[1.6, 1.45, 1.1]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
      </group>
      <instancedMesh ref={dirt} args={[geo.earth, paint, SLOTS]} frustumCulled={false} castShadow />
      <mesh ref={wall} visible={false}><planeGeometry args={[4.2, 4.2]} /><meshBasicMaterial map={hex} transparent depthWrite={false} side={THREE.DoubleSide} color={[0.6, 1.8, 2.4]} toneMapped={false} /></mesh>
      <mesh ref={ring} visible={false} rotation={[-PI / 2, 0, 0]}><ringGeometry args={[0.84, 1, 36]} /><meshBasicMaterial transparent depthWrite={false} color={[2.4, 1.3, 0.7]} toneMapped={false} /></mesh>
      <instancedMesh ref={suds} args={[undefined, undefined, SUDS]} visible={false} frustumCulled={false}><icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color="#cfeeff" emissive="#6ab0ff" emissiveIntensity={0.25} transparent opacity={0.45} roughness={0.05} depthWrite={false} /></instancedMesh>
      <mesh ref={flash} geometry={geo.bolt} visible={false}><meshBasicMaterial color={[1.6, 2.4, 3.6]} toneMapped={false} /></mesh>
      <group ref={dark} visible={false}>
        <mesh><icosahedronGeometry args={[0.55, 2]} /><meshBasicMaterial color="#05030a" /></mesh>
        <mesh rotation={[-1.1, 0, 0]}><circleGeometry args={[1.35, 40]} /><meshBasicMaterial map={map} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>
      </group>
      <group ref={spiral} visible={false}>
        {[0, 1, 2].map((i) => <mesh key={i} rotation={[-PI / 2, 0, 0]}><ringGeometry args={[0.72, 0.8, 20, 1, 0, PI * 1.6]} /><meshBasicMaterial transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} color={[0.6, 1.7, 3]} toneMapped={false} /></mesh>)}
      </group>
      <pointLight ref={lamp} color="#d8ff8a" distance={7} intensity={0} />
      <mesh ref={ripple} visible={false} rotation={[-PI / 2, 0, 0]}><ringGeometry args={[0.72, 0.8, 24]} /><meshBasicMaterial transparent depthWrite={false} color="#ffffff" /></mesh>
    </>
  )
}
/** the pocket pedlar: a moss-green raccoon, goggles pushed up, an apron that is nothing but pockets */
export const pedlar = (): G[] => [
  put(prism(0.27, 0.4, 0.66, 8), '#6f8a5a', [0, 0.52, 0]), put(hull([[0.27, 0.8, 0.24], [-0.27, 0.8, 0.24], [0.4, 0.24, 0.34], [-0.4, 0.24, 0.34], [0.3, 0.8, 0.29], [-0.3, 0.8, 0.29], [0.4, 0.22, 0.42], [-0.4, 0.22, 0.42]]), '#c8743a'),
  ...[[-0.2, 0.36, 0.42], [0.2, 0.36, 0.42], [-0.13, 0.62, 0.35], [0.13, 0.62, 0.35]].flatMap(([x, y, z], k) => [put(block(0.19, 0.16, 0.05, 0.01), k % 3 ? '#e0a050' : '#a85a2c', [x, y, z]), put(block(0.2, 0.04, 0.07, 0.008), '#7a3f22', [x, y + 0.08, z])]),
  put(block(0.04, 0.24, 0.04), '#d8dee8', [0.22, 0.5, 0.43], 1, [0, 0, 0.25]), put(block(0.13, 0.05, 0.04), '#d8dee8', [0.19, 0.62, 0.43], 1, [0, 0, 0.25]),
  put(hull([[0.44, 1.12, 0], [-0.44, 1.12, 0], [0.3, 1.42, 0.06], [-0.3, 1.42, 0.06], [0.3, 0.9, 0.1], [-0.3, 0.9, 0.1], [0.1, 1.02, 0.46], [-0.1, 1.02, 0.46], [0.2, 1.36, 0.26], [-0.2, 1.36, 0.26], [0.28, 1.3, -0.26], [-0.28, 1.3, -0.26], [0, 0.94, -0.26]]), '#7f9c68'),
  put(prism(0.055, 0.04, 0.06, 6), '#23252c', [0, 1.07, 0.47], 1, [PI / 2, 0, 0]),
  ...pair((s) => [
    put(plate([[0.03, 0.05], [0.26, 0.11], [0.33, -0.03], [0.2, -0.11], [0.05, -0.05]].map(([a, b]) => [a * s, b] as [number, number]), 0.03), '#33422e', [0, 1.19, 0.34], 1, [-0.45, s * 0.42, 0]), put(block(0.09, 0.03, 0.03, 0.004), '#ffd98a', [s * 0.15, 1.2, 0.375], 1, [0, s * 0.42, s * 0.15]),
    put(hull([[0.13, 0, 0.04], [-0.13, 0, 0.04], [0.11, 0, -0.06], [-0.11, 0, -0.06], [0.03, 0.26, 0]]).translate(s * 0.29, 1.36, 0), '#5a7248'), put(prism(0.1, 0.11, 0.06, 8), '#c8743a', [s * 0.12, 1.42, 0.2], 1, [1.1, 0, 0]), put(prism(0.075, 0.075, 0.07, 8), '#f0c060', [s * 0.12, 1.43, 0.215], 1, [1.1, 0, 0]),
    bone('#6f8a5a', [s * 0.3, 0.76, 0.02], [s * 0.5, 0.46, 0.18], 0.09, 0.075), put(prism(0.08, 0.07, 0.1, 6), '#33422e', [s * 0.51, 0.42, 0.2]), put(block(0.22, 0.14, 0.32), '#33422e', [s * 0.19, 0.08, 0.06]),
  ]),
  ...[0, 1, 2, 3, 4].map((i) => put(prism(0.16 - Math.abs(i - 2) * 0.025, 0.17 - Math.abs(i - 2) * 0.025, 0.17, 8), i % 2 ? '#33422e' : '#a8bf8a', [0.1, 0.34 + i * 0.12, -0.46 - Math.sin(i * 0.7) * 0.18], 1, [-0.75 + i * 0.25, 0, 0])),
]
