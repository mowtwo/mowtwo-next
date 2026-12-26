import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { put, Solid, ball } from './areas/shared'
import { FORMS } from './forms'
import { MORPH, type Game } from './game'
import { riteOf } from './rites'
import { block, plate, prism } from './shape'
import { CYAN, MARK } from './wrist'

/**
 * How the watch does it: the dial jumps up, spins, and is slapped down. Then everything is that
 * blue, small marks run up the dark, and one as big as a house lights up behind you.
 */
const PI = Math.PI
/** the slap, as a part of the whole */
export const HIT = 0.3
const s = THREE.MathUtils.smoothstep
export function Slap({ game }: { game: Game }) {
  const [root, watch, dial, big, edge, small, flash, scan, floor] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Group>(null)]
  const { mark, d, c } = useMemo(() => ({ mark: plate(MARK, 0.12, 0.02), d: new THREE.Object3D(), c: new THREE.Color() }), [])
  useFrame(() => {
    const m = game.morph
    const g = root.current
    if (!g) return
    g.visible = !!m?.watch && !riteOf(m)
    if (!m?.watch || riteOf(m) || !watch.current || !dial.current || !big.current || !edge.current || !small.current || !flash.current || !scan.current || !floor.current) return
    const u = Math.min(1, m.t / MORPH)
    const before = u < HIT
    g.rotation.y = game.yaw
    c.setRGB(...FORMS[m.form].color)
    // the watch: up, round, down
    watch.current.visible = u < HIT + 0.05
    const up = s(u, 0.05, 0.1)
    const hit = s(u, HIT - 0.025, HIT)
    dial.current.position.y = 0.02 + (up - hit) * 0.17
    dial.current.rotation.y = s(u, 0.1, HIT - 0.05) * PI * 4
    watch.current.rotation.set(0.95 - hit * 0.12, Math.sin(u * 14) * 0.05, 0)
    // light: out from the slap, and once more at the end
    const since = (u - HIT) * MORPH
    const last = (u - 0.9) * MORPH
    flash.current.visible = (since > 0 && since < 0.24) || (last > 0 && last < 0.26)
    flash.current.scale.setScalar(0.2 + (last > 0 ? last * 16 : since * 22))
    ;(flash.current.material as THREE.MeshBasicMaterial).opacity = last > 0 ? 0.3 - last * 1.15 : 0.7 - since * 2.9
    // the big one: drawn in from far away, slams to a stop, breathes, burns out white
    const on = s(u, HIT + 0.02, HIT + 0.14)
    big.current.visible = edge.current.visible = !before
    const size = 3.7 + (1 - on) * 6 + Math.sin(m.t * 9) * 0.03 + s(u, 0.9, 1) * 0.6
    big.current.scale.set(size, size, 1.4); edge.current.scale.set(size * 1.09, size * 1.1, 0.7)
    big.current.position.set(0, 2.35, -5.2 - (1 - on) * 6); edge.current.position.set(0, 2.35, -5.45 - (1 - on) * 6)
    const k = (0.35 + 0.65 * on) * (1 + s(u, 0.86, 0.94) * 0.9)
    ;(big.current.material as THREE.MeshBasicMaterial).color.setRGB(CYAN[0] * k, CYAN[1] * k, CYAN[2] * k)
    ;(edge.current.material as THREE.MeshBasicMaterial).color.setRGB(0.03, 0.12, 0.17)
    // little ones, going up
    small.current.visible = !before
    for (let i = 0; i < 70; i++) {
      const a = i * 2.39996
      const r = 4 + (i % 6) * 1.1
      const z = -1.4 - Math.abs(Math.sin(a)) * r
      const y = ((i * 1.31 + m.t * (2 + (i % 4))) % 10) - 2.5
      d.position.set(Math.cos(a) * r * 1.2, y, z)
      d.rotation.set(0, 0, 0)
      d.scale.setScalar((0.08 + (i % 5) * 0.035) * on)
      d.updateMatrix()
      small.current.setMatrixAt(i, d.matrix)
    }
    small.current.instanceMatrix.needsUpdate = true
    // a band of light runs over you, head to foot and back, and leaves somebody else
    const v = s(u, HIT + 0.08, 0.84)
    scan.current.visible = v > 0 && v < 1
    scan.current.position.y = 1 + Math.cos(v * PI * 3) * 1
    ;(scan.current.material as THREE.MeshBasicMaterial).color.setRGB(...CYAN).lerp(c, v)
    floor.current.visible = !before
    floor.current.scale.setScalar(on)
  })
  return (
    <group ref={root} visible={false}>
      <group ref={watch} position={[0, 1.45, 1.5]}>
        <Solid rough={0.35} metal={0.5} build={() => [put(block(0.3, 0.05, 1.1, 0.02), '#1a212a', [0, -0.05, 0]), put(prism(0.27, 0.3, 0.09, 24), '#3a444f'), put(prism(0.245, 0.27, 0.02, 24), '#7a8896', [0, 0.05, 0]), ...[0, 1, 2, 3].map((i) => put(block(0.07, 0.07, 0.05, 0.01), '#5fd8ee', [Math.sin(i * PI / 2 + PI / 4) * 0.29, 0.02, Math.cos(i * PI / 2 + PI / 4) * 0.29], 1, [0, i * PI / 2 + PI / 4, 0]))]} />
        <group ref={dial}>
          <Solid rough={0.3} metal={0.4} build={() => [put(prism(0.19, 0.2, 0.09, 24), '#11181f', [0, 0.03, 0]), put(prism(0.1, 0.1, 0.2, 12), '#2c3641', [0, -0.09, 0])]} />
          <mesh position={[0, 0.078, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.175, 28]} /><meshBasicMaterial color={CYAN} toneMapped={false} /></mesh>
          <mesh geometry={mark} position={[0, 0.084, 0]} rotation={[-PI / 2, 0, 0]} scale={[0.105, 0.105, 0.05]}><meshBasicMaterial color="#061218" /></mesh>
        </group>
      </group>
      <mesh ref={flash} geometry={ball} position={[0, 1.2, 0.6]} visible={false}><meshBasicMaterial color={[0.9, 1.3, 1.4]} toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <mesh ref={edge} geometry={mark}><meshBasicMaterial toneMapped={false} /></mesh>
      <mesh ref={big} geometry={mark}><meshBasicMaterial toneMapped={false} /></mesh>
      <instancedMesh ref={small} args={[mark, undefined, 70]} frustumCulled={false}><meshBasicMaterial color={[0.16, 0.6, 0.75]} toneMapped={false} /></instancedMesh>
      <mesh ref={scan} rotation={[PI / 2, 0, 0]}><torusGeometry args={[0.72, 0.022, 6, 40]} /><meshBasicMaterial toneMapped={false} /></mesh>
      <group ref={floor}><mesh geometry={mark} position={[0, 0.02, 0]} rotation={[-PI / 2, 0, 0]} scale={[1.1, 1.1, 0.05]}><meshBasicMaterial color={[0.2, 0.75, 0.95]} toneMapped={false} /></mesh></group>
    </group>
  )
}
