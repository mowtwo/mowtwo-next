import { useFrame } from '@react-three/fiber'
import { type RefObject, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { FORMS } from './forms'
import { type FormId, MORPH, type Game } from './game'
import { type Cue, longOf, riteOf } from './rites'
import { Show } from './Show'
import { HIT, Slap } from './Slap'

/**
 * The change happens nowhere: the place you were in goes dark and code streams past.
 * Bits of it wind up round you, and a ring goes out when it is done.
 */
const CALM = window.matchMedia('(prefers-reduced-motion: reduce)')
const N = 96
const RAIN = 220
const LAMPS = { lamps: true }
export function Morph({ game, world, stage, onCue, onSwap, onDone }: { game: Game; world: RefObject<THREE.Group | null>; /** everything there is to see of it, for warm.ts */ stage: RefObject<THREE.Group | null>; onCue: (c: Cue) => void; /** the moment one shape gives way to another */ onSwap: (form: FormId, to: number) => void; onDone: () => void }) {
  const sky = useRef<THREE.Mesh>(null)
  const lamps = useRef<THREE.Group>(null)
  const hex = useRef<THREE.Mesh>(null)
  const [rain, dark, bits, pillar, ring, root] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.MeshBasicMaterial>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Group>(null)]
  const { d, box, c } = useMemo(() => ({ d: new THREE.Object3D(), box: new THREE.BoxGeometry(1, 1, 1), c: new THREE.Color() }), [])
  useFrame((_, dt) => {
    const g = root.current
    const m = game.morph
    if (!g) return
    const f = game.feast
    g.visible = !!m || !!f
    const rite = riteOf(m)
    game.away = (!!m && m.t > MORPH * 0.07) || (!!f && f.t > 0.12)
    if (sky.current) sky.current.visible = game.away
    if (lamps.current) lamps.current.visible = game.away
    if (world.current) world.current.visible = !game.away && !game.unseen
    if (f && !m && rain.current && dark.current && bits.current && pillar.current && ring.current && hex.current) {
      // the same nowhere, only pink, and what comes past is seeds
      bits.current.visible = pillar.current.visible = ring.current.visible = false
      hex.current.visible = rain.current.visible = true
      const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
      g.position.set(ox + game.x, oy + game.height, oz + game.z)
      dark.current.color.setRGB(0.16, 0.012, 0.075)
      for (let i = 0; i < RAIN; i++) {
        const a = i * 2.39996
        const r = 5.5 + (i % 7) * 0.9
        d.position.set(Math.cos(a) * r, ((i * 1.37 + f.t * (1.2 + (i % 5) * 0.5)) % 12) - 3.5, Math.sin(a) * r)
        d.rotation.y = -a
        d.scale.set(0.05, 0.09 + (i % 3) * 0.03, 0.05)
        d.updateMatrix()
        rain.current.setMatrixAt(i, d.matrix)
      }
      rain.current.instanceMatrix.needsUpdate = true
      ;(rain.current.material as THREE.MeshBasicMaterial).color.setRGB(1.5, 0.2, 0.75)
      return
    }
    if (!m || !bits.current || !pillar.current || !ring.current || !rain.current || !dark.current) return
    // steps keep to the music, so a slow frame is made up for
    const from = m.t
    m.t += Math.min(dt, rite ? 0.3 : 0.05) * (m.quick ?? 1)
    const long = longOf(m, MORPH)
    if (m.to !== undefined && rite && from < rite.parts[0] && m.t >= rite.parts[0]) onSwap(m.form, m.to)
    if (rite) for (const cue of rite.cues) if (cue.at >= from && cue.at < m.t) onCue(cue)
    if (m.t > long + 0.35) {
      // out with these lamps in the same picture as the others come back: both at once is a third set of shaders
      g.visible = false
      if (lamps.current) lamps.current.visible = false
      return onDone()
    }
    const u = Math.min(1, m.t / long)
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    g.position.set(ox + game.x, oy + game.height, oz + game.z)
    // the picture swings round to the front and ends a little low, looking up
    if (rite && game.close?.eye) {
      const [a, r, high, at] = rite.shot(m.t)
      game.close.eye[0] = game.x + Math.sin(game.yaw + a) * r
      const h = game.height
      const j = rite.shake && m.t > rite.shake[0] && m.t < rite.shake[1] && !CALM.matches ? 0.035 * (m.t / rite.shake[1]) : 0
      game.close.eye[0] += Math.sin(m.t * 83) * j
      game.close.eye[1] = high + h + Math.sin(m.t * 97) * j
      game.close.eye[2] = game.z + Math.cos(game.yaw + a) * r
      game.close.look = [game.x, at + h, game.z]
    } else if (m.watch && game.close?.eye) {
      // on the watch first; when it is slapped down the picture falls back, straight in front, low
      const back = THREE.MathUtils.smoothstep(u, HIT, HIT + 0.09)
      const [r, side] = [2.35 + back * 2.15 - u * 0.5 * back, Math.sin(u * 5) * 0.1 * back]
      game.close.eye[0] = game.x + Math.sin(game.yaw + side) * r
      game.close.eye[1] = 1.95 - back * 1.3
      game.close.eye[2] = game.z + Math.cos(game.yaw + side) * r
      const near = 1.5 * (1 - back)
      game.close.look = [game.x + Math.sin(game.yaw) * near, 1.42 - back * 0.22, game.z + Math.cos(game.yaw) * near]
    } else if (game.close?.eye) {
      const a = game.yaw + (1 - u) * (1 - u) * 2.4 + 0.25
      const r = 3.5 - Math.sin(u * Math.PI) * 0.8
      game.close.eye[0] = game.x + Math.sin(a) * r
      game.close.eye[1] = 1.9 - u * 1.25
      game.close.eye[2] = game.z + Math.cos(a) * r
      game.close.look[1] = 0.85 + u * 0.12
    }
    const [cr, cg, cb] = FORMS[m.form].color
    c.setRGB(cr, cg, cb)
    const busy = Math.min(1, u * 6) * (1 - THREE.MathUtils.smoothstep(u, 0.82, 0.95))
    for (let i = 0; i < N; i++) {
      const row = i % 4
      const a = (Math.floor(i / 4) / (N / 4)) * Math.PI * 2 + (row % 2 ? -1 : 1) * m.t * (2.6 + row * 0.5)
      const y = 0.15 + ((row * 0.5 + m.t * 0.75) % 2)
      const r = 0.95 - 0.25 * Math.sin(y * 1.5)
      d.position.set(Math.cos(a) * r, y, Math.sin(a) * r)
      d.rotation.y = -a
      // ones and noughts: long and short
      d.scale.set(0.015, ((i * 7) % 3 ? 0.13 : 0.05) * busy + 1e-4, 0.05)
      d.updateMatrix()
      bits.current.setMatrixAt(i, d.matrix)
    }
    bits.current.instanceMatrix.needsUpdate = true
    ;(bits.current.material as THREE.MeshBasicMaterial).color.copy(c)
    const plain = !m.watch && !rite
    rain.current.visible = game.away && (plain || rite?.scene === 'own')
    bits.current.visible = pillar.current.visible = plain
    if (hex.current) hex.current.visible = plain
    dark.current.color.setRGB(cr * 0.012, cg * 0.012, cb * 0.02)
    for (let i = 0; i < RAIN; i++) {
      const a = i * 2.39996
      const r = 5.5 + (i % 7) * 0.9
      const v = 3 + (i % 5) * 1.6
      d.position.set(Math.cos(a) * r, ((i * 1.37 + m.t * v) % 12) - 3.5, Math.sin(a) * r)
      d.rotation.y = -a
      d.scale.set(0.02, 0.25 + (i % 4) * 0.4, 0.035)
      d.updateMatrix()
      rain.current.setMatrixAt(i, d.matrix)
    }
    rain.current.instanceMatrix.needsUpdate = true
    ;(rain.current.material as THREE.MeshBasicMaterial).color.setRGB(cr * 0.42, cg * 0.42, cb * 0.42)
    const pm = pillar.current.material as THREE.MeshBasicMaterial
    pm.color.copy(c)
    pm.opacity = 0.035 * busy
    pillar.current.scale.set(1 + Math.sin(m.t * 30) * 0.03, 1, 1)
    const out = THREE.MathUtils.clamp((u - 0.84) / 0.16, 0, 1)
    ring.current.visible = out > 0
    ring.current.scale.setScalar(0.5 + out * 4)
    const rm = ring.current.material as THREE.MeshBasicMaterial
    rm.color.copy(c)
    rm.opacity = 1 - out
  })
  return (
    <group ref={(g) => { root.current = stage.current = g }} visible={false}>
      <mesh ref={sky}>
        <sphereGeometry args={[16, 20, 12]} />
        <meshBasicMaterial ref={dark} side={THREE.BackSide} />
      </mesh>
      <instancedMesh ref={rain} args={[box, undefined, RAIN]} frustumCulled={false}>
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {/* its own lamps, lit only once the place is gone: the two together would burn everything white */}
      <group ref={lamps} visible={false} userData={LAMPS}>
        <hemisphereLight args={['#dfe8ff', '#4a3a60', 1.6]} />
        <directionalLight position={[3, 5, 4]} intensity={2.4} />
      </group>
      <mesh ref={hex} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[1.18, 1.22, 6]} />
        <meshBasicMaterial color={[1.4, 1.6, 2]} toneMapped={false} />
      </mesh>
      <instancedMesh ref={bits} args={[box, undefined, N]} frustumCulled={false}>
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <mesh ref={pillar} position={[0, 2, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 4, 10, 1, true]} />
        <meshBasicMaterial toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.86, 1, 28]} />
        <meshBasicMaterial toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <Slap game={game} />
      <Show game={game} />
    </group>
  )
}
