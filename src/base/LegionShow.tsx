import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Frame } from './acts'
import type { Game } from './game'
import { Hero } from './Hero'
import { AIR, COME, LAST, type Legion, type Shell, WIDE } from './legion'
import { ball, block, bone, prism, put, torus } from './shape'
import { Solid } from './areas/shared'

/** a tube on two legs and a plate, a sight, a wheel to turn, and the box it came in with what is left */
const mortar = () => [
  put(prism(0.115, 0.13, 0.86, 12), '#55623f', [0, 0.52, 0.1], 1, [0.42, 0, 0]), put(prism(0.15, 0.15, 0.07, 12), '#d8a83a', [0, 0.86, 0.253], 1, [0.42, 0, 0]), put(prism(0.142, 0.142, 0.05, 12), '#2c3024', [0, 0.7, 0.182], 1, [0.42, 0, 0]), put(prism(0.145, 0.145, 0.05, 12), '#2c3024', [0, 0.36, 0.03], 1, [0.42, 0, 0]), put(prism(0.09, 0.09, 0.02, 12), '#14160f', [0, 0.955, 0.294], 1, [0.42, 0, 0]),
  put(ball, '#2c3024', [0, 0.13, -0.075], 0.1), put(prism(0.25, 0.31, 0.06, 8), '#3a4230', [0, 0.05, -0.11]), ...[0, 1, 2, 3].map((i) => put(block(0.05, 0.05, 0.24, 0.01), '#2c3024', [sin(i * PI / 2 + PI / 4) * 0.18, 0.085, -0.11 + cos(i * PI / 2 + PI / 4) * 0.18], 1, [0, i * PI / 2 + PI / 4, 0])),
  ...[-1, 1].flatMap((s) => [bone('#3a4230', [s * 0.05, 0.68, 0.21], [s * 0.27, 0.03, 0.52], 0.03, 0.022), put(prism(0.05, 0.065, 0.03, 8), '#2c3024', [s * 0.27, 0.02, 0.52])]), bone('#8a8f98', [-0.17, 0.32, 0.385], [0.17, 0.32, 0.385], 0.014, 0.014), bone('#8a8f98', [0.12, 0.66, 0.17], [0.24, 0.66, 0.17], 0.012, 0.012), put(torus(0.055, 0.014), '#c83a28', [0.245, 0.66, 0.17], 1, [0, PI / 2, 0]),
  put(block(0.06, 0.12, 0.06, 0.012), '#1a1c22', [-0.17, 0.72, 0.17]), put(prism(0.022, 0.022, 0.05, 8), '#7ad0ff', [-0.17, 0.75, 0.21], 1, [PI / 2, 0, 0]),
  put(block(0.36, 0.2, 0.26, 0.018), '#7a6a3e', [0.6, 0.1, -0.12]), ...[-0.13, 0.13].map((x) => put(block(0.03, 0.21, 0.27, 0.006), '#4a4024', [0.6 + x, 0.102, -0.12])), put(block(0.36, 0.03, 0.26, 0.01), '#8a794a', [0.6, 0.27, -0.27], 1, [-1.15, 0, 0]),
  ...[-0.09, 0, 0.09].flatMap((x) => [put(prism(0.012, 0.036, 0.1, 8), '#d8a83a', [0.6 + x, 0.26, -0.12]), put(prism(0.036, 0.036, 0.06, 8), '#55623f', [0.6 + x, 0.19, -0.12])]),
]
/** The big brother, four mortars and the people who feed them, and what comes down. */
const { sin, cos, min, max, PI } = Math
const TOP = 6.5
export function LegionShow({ game, legion, side, onNews }: { game: Game; legion: Legion; /** there the shells are part of the fight already */ side: boolean; onNews: (n: 'fire' | 'down' | 'over', s?: Shell) => void }) {
  const kit = useMemo(() => {
    const shell = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.13).scale(0.8, 1.9, 0.8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 1.7, 0.5), toneMapped: false }), 12)
    const ring = new THREE.InstancedMesh(new THREE.RingGeometry(0.72, 1, 26).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 16)
    const bits = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ toneMapped: false }), 128)
    for (const m of [shell, ring, bits]) { m.frustumCulled = false; m.count = 0; m.setColorAt(0, new THREE.Color()) }
    return { shell, ring, bits, d: new THREE.Object3D(), c: new THREE.Color() }
  }, [])
  const mark = useRef<THREE.Group>(null)
  const guns = useRef<(THREE.Group | null)[]>([])
  const told = useRef(false)
  useFrame((_, dt) => {
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    if (!game.busy || side) {
      const { fired, down } = legion.step(min(0.05, dt))
      if (fired) onNews('fire')
      down.forEach((s) => onNews('down', s))
    }
    if (legion.over && !told.current) { told.current = true; onNews('over') }
    const { d, c } = kit
    let [i, j, k] = [0, 0, 0]
    if (!side) for (const s of legion.shells) {
      const u = s.t / AIR
      if (u < 1) {
        // up out of the tube, over the top, and straight down on it
        const [px, pz] = legion.posts[min(s.from, legion.posts.length - 1)]
        d.position.set(ox + px + (s.x - px) * u, oy + 0.7 * (1 - u) + sin(u * PI) * TOP, oz + pz + (s.z - pz) * u)
        d.rotation.set(0, 0, 0); d.rotation.x = u * PI; d.scale.setScalar(1); d.updateMatrix()
        if (i < 12) kit.shell.setMatrixAt(i++, d.matrix)
      } else {
        const v = (s.t - AIR) / 0.7
        d.rotation.set(0, 0, 0); d.position.set(ox + s.x, oy + 0.08, oz + s.z); d.scale.setScalar(0.4 + v * 1.6); d.updateMatrix()
        if (j < 16) { kit.ring.setMatrixAt(j, d.matrix); kit.ring.setColorAt(j++, c.setRGB(3, 1.3, 0.3).multiplyScalar((1 - v) ** 2)) }
        for (let a = 0; a < 8 && k < 128; a++) {
          const w = a * 0.785 + s.x * 3
          const f = a % 2 ? 1 : 0.6
          d.position.set(ox + s.x + sin(w) * v * 1.5 * f, oy + 0.15 + sin(min(1, v * 1.15) * PI) * 1.5 * f, oz + s.z + cos(w) * v * 1.5 * f)
          d.rotation.set(v * 6, w, 0); d.scale.setScalar((a % 2 ? 0.09 : 0.2) * (1 - v)); d.updateMatrix()
          kit.bits.setMatrixAt(k, d.matrix); kit.bits.setColorAt(k++, a % 2 ? c.setRGB(3.2, 1.6, 0.4) : c.setRGB(0.34, 0.3, 0.3))
        }
      }
    }
    for (const [m, n] of [[kit.shell, i], [kit.ring, j], [kit.bits, k]] as const) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true }
    if (mark.current) {
      const on = !side && legion.t < COME + LAST + 0.5
      mark.current.visible = on
      mark.current.position.set(ox + legion.x, oy + 0.06, oz + legion.z)
      mark.current.rotation.y = legion.t * 0.6
      mark.current.scale.setScalar(max(0.01, min(1, legion.t * 3)) * (1 + sin(legion.t * 9) * 0.012))
    }
    guns.current.forEach((g, n) => {
      if (!g) return
      const [x, z] = legion.posts[n + 1]
      const u = here(legion, n + 1)
      const last = legion.shells.filter((s) => s.from === n + 1).at(-1)
      g.visible = u > 0.02
      g.position.set(ox + x + sin(legion.yaw) * 0.45, oy + ground(game) - (last && last.t < 0.12 ? 0.06 : 0), oz + z + cos(legion.yaw) * 0.45)
      g.rotation.y = legion.yaw
      g.scale.setScalar(u)
    })
  })
  return (
    <>
      <primitive object={kit.shell} /><primitive object={kit.ring} /><primitive object={kit.bits} />
      <group ref={mark} visible={false}>
        <mesh rotation-x={-PI / 2} renderOrder={3}><ringGeometry args={[WIDE - 0.08, WIDE + 0.04, 60]} /><meshBasicMaterial color={[3.4, 0.7, 0.35]} toneMapped={false} transparent opacity={0.9} depthWrite={false} /></mesh>
        {[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[-PI / 2, 0, (i * PI) / 2]} renderOrder={3}><ringGeometry args={[WIDE * 0.5, WIDE * 0.55, 20, 1, 0.3, 0.9]} /><meshBasicMaterial color={[3.4, 0.7, 0.35]} toneMapped={false} transparent opacity={0.6} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
      </group>
      {legion.posts.map(([x, z], n) => (
        <Hero key={n} id={n ? 'crew' : 'elder'} mode={n ? n - 1 : 0} pose={(g) => {
          const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
          const [t, u] = [legion.t, here(legion, n)]
          // they come out of the sky on their feet, and go the same way
          g.position.set(ox + x, oy + ground(game) + (1 - u) ** 2 * 5, oz + z)
          g.rotation.y = legion.yaw
          g.scale.setScalar(max(0.01, min(1, u * 3)) * (n ? 0.96 : 1.16))
          const busy = t > COME && t < COME + LAST
          const mine = legion.shells.filter((s) => s.from === n).at(-1)
          const drop = mine ? max(0, 1 - mine.t / 0.3) : 0
          const tired = t > COME + LAST + 0.15
          const frame: Frame = tired ? (n ? { arms: [[-2.7, 0.35 + sin(t * 11 + n) * 0.3], [0, 0.1]], legs: [[0.05, 0.1], [-0.05, 0.1]], head: [-0.1, 0] } : { lean: -0.04, arms: [[-2.35, 0.95], [0, 0.05]], legs: [[0, 0.07], [0, 0.07]], head: [0, 0] }) : u < 1 ? { arms: [[-2.6, 0.5], [-2.6, 0.5]], legs: [[-0.5, 0.1], [0.4, 0.1]] }
            : n ? { y: -0.12, lean: 0.3, arms: [[-1.9 + drop * 1.2, -0.25], [-1.9 + drop * 1.2, -0.25]], legs: [[-0.9, 0.12], [0.7, 0.12]], head: [0.15 - drop * 0.4, 0] }
              : { lean: -0.06, arms: (busy ? [[-1.55 + sin(t * 9) * 0.05, 0.02], [0.1, 0.12]] : [[-2.2, 0.75], [0, 0.08]]), legs: [[0.06, 0.16], [-0.06, 0.16]], head: [-0.08, sin(t * 2) * 0.2] }
          return { pace: 0, show: u > 0.02 && !game.away, frame }
        }} />
      ))}
      {legion.posts.slice(1).map((_, n) => (
        <group key={n} ref={(e) => void (guns.current[n] = e)} visible={false}>
          <Solid build={mortar} />
        </group>
      ))}
    </>
  )
}
const ground = (game: Game) => (game.area.side ? game.side.y : 0)
/** 0: still on the way, 1: standing there; and off again at the end, one after the other */
const here = (l: Legion, n: number) => { const a = (l.t - 0.1 - n * 0.13) / 0.5; const b = (COME + LAST + AIR + 1.1 - n * 0.08 - l.t) / 0.35; return max(0, min(1, a, b)) }
