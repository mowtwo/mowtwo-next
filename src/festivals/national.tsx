// oxlint-disable react/only-export-components
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Show } from '../eggs/EggPlayer'
import { softDot, type Time } from '../eggs/parts'
import { smooth } from '../eggs/timing'
import { Clay, clock, Cottages, GROUND, Lamp, Move, newLive, SEA, type SceneProps, type Shot, speck, sphere, Stage, Swarm, TAU, useNarrow } from '../island/kit'
import { Tune } from '../island/tune'
import { Actor } from '../robot/Actor'
import type { SkinId } from '../robot/ids'
import { hull } from '../spring/Village'
import { put } from '../zodiac/build'

/**
 * National Day on the quay: the flag goes up as the sun does, then the boats put out.
 * The flag is drawn to its official construction (3:2, a 30 × 20 grid, every small star
 * pointing at the big one's centre) and nothing passes in front of it. The music is our own:
 * the anthem may not be used as background music.
 */
const c = clock(100)
const UP = 1.2
const TOP = 6
const FINAL = 8.6

function flagMap() {
  const U = 32
  const cv = document.createElement('canvas')
  cv.width = 30 * U
  cv.height = 20 * U
  const x = cv.getContext('2d')!
  x.fillStyle = '#ee1c25'
  x.fillRect(0, 0, cv.width, cv.height)
  x.fillStyle = '#ffff00'
  /** a five-pointed star with one point in direction `a` */
  const star = (cx: number, cy: number, r: number, a: number) => {
    const inner = (r * Math.sin(Math.PI / 10)) / Math.sin((7 * Math.PI) / 10)
    x.beginPath()
    for (let i = 0; i < 10; i++) {
      const q = i % 2 ? inner : r
      const b = a + (i * Math.PI) / 5
      x.lineTo((cx + Math.cos(b) * q) * U, (cy + Math.sin(b) * q) * U)
    }
    x.fill()
  }
  star(5, 5, 3, -Math.PI / 2)
  for (const [sx, sy] of [[10, 2], [12, 4], [12, 7], [10, 9]]) star(sx, sy, 1, Math.atan2(5 - sy, 5 - sx))
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** cloth, held at the pole (x = 0) */
function Flag({ time, map, w, phase = 0 }: { time: Time; map: THREE.Texture; w: number; phase?: number }) {
  const mesh = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 2 / 3, 30, 8).translate(0.5, 0, 0), [])
  useFrame(() => {
    const p = mesh.current?.geometry.attributes.position
    if (!p) return
    const t = time.current
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      p.setZ(i, Math.sin(x * 7 - t * 5 + phase + p.getY(i) * 1.2) * 0.065 * x)
    }
    p.needsUpdate = true
    mesh.current!.geometry.computeVertexNormals()
  })
  return (
    <mesh ref={mesh} geometry={geo} scale={w} frustumCulled={false}>
      <meshStandardMaterial map={map} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.22} roughness={0.75} side={THREE.DoubleSide} />
    </mesh>
  )
}

const boat = () => mergeGeometries([
  hull(),
  put(new THREE.BoxGeometry(0.5, 0.36, 0.42), '#f3efe4', [-0.25, 0.22, 0]), put(new THREE.BoxGeometry(0.6, 0.05, 0.52), '#c8262c', [-0.25, 0.42, 0]),
  ...[1, -1].map((s) => put(new THREE.BoxGeometry(0.16, 0.14, 0.02), '#28405a', [-0.16, 0.25, s * 0.215])),
  put(new THREE.CylinderGeometry(0.88, 0.8, 0.03, 32), '#6b4327', [0, 0.03, 0], [1, 1, 0.4]),
])

const WIDE: Shot[] = [
  [0, [1.2, -0.9, 8.4], [0, -0.7, 0]],
  [UP, [0.8, -0.8, 8.2], [-0.2, -0.4, 0]],
  [TOP, [-0.3, -0.5, 9.4], [-0.3, 0.6, 0]],
  [7, [0, -0.2, 11], [0.2, 0.5, 0]],
  [FINAL, [1.5, 0, 12.4], [2.5, 0.75, -1]],
  [12, [1.7, 0.1, 12.8], [2.6, 0.8, -1]],
]
const NARROW: Shot[] = [
  [0, [0.4, -0.4, 13], [0, -0.3, 0]],
  [UP, [0.3, -0.3, 12.8], [0, -0.1, 0]],
  [TOP, [0, 0, 13.6], [0, 0.6, 0]],
  [7, [0, 0.2, 15], [0, 0.8, 0]],
  [FINAL, [0, 0.4, 17], [0, 1.5, -1]],
  [12, [0, 0.5, 17.4], [0, 1.6, -1]],
]
const CREW: { id: SkinId; x: number; s: number }[] = [
  { id: 'cat', x: -2.75, s: 0.43 },
  { id: 'tiger', x: -1.55, s: 0.45 },
  { id: 'm2', x: 0.35, s: 0.48 },
  { id: 'rabbit', x: 1.5, s: 0.39 },
]
const FLEET = [
  { z: -8.2, s: 1.25, v: 0.75, from: 5.6, x: -9.5 },
  { z: -9.4, s: 1.3, v: 0.8, from: 5.6, x: 1.2 },
  { z: -11.5, s: 1.3, v: 0.55, from: 4, x: -5.5 },
  { z: -14, s: 1.4, v: 0.6, from: 4, x: 4 },
]

function Scene(p: SceneProps) {
  const { time } = p
  const narrow = useNarrow()
  const live = useMemo(() => newLive(), [])
  const g = useMemo(() => ({ map: flagMap(), boat: boat(), dot: softDot() }), [])
  const rise = (t: number) => smooth(c.span(t, UP, 7.4))
  const px = narrow ? -0.95 : -0.75
  const w = narrow ? 1.75 : 2.1
  const top = GROUND + (narrow ? 4.5 : 4.9)
  // evenly, hand over hand
  const flagY = (t: number) => THREE.MathUtils.lerp(GROUND + 1.55 + w / 3, top - w / 3 - 0.08, c.span(t, UP, TOP))
  return (
    <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg="#0b1330" live={live} light={(t) => ({ warm: 0.3 * (1 - rise(t)), dawn: smooth(c.span(t, 0, 2.5)) * 0.8 * (1 - 0.8 * smooth(c.span(t, 4, 7.4))), day: rise(t) * 0.85 })}>
      <Move time={time} f={(o, t) => o.position.set(narrow ? 4.6 : 5.6, SEA - 2.4 + rise(t) * 8.4, -34)}>
        <sprite scale={24} renderOrder={-1}>
          <spriteMaterial map={g.dot} color="#ff9a4a" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <mesh>
          <circleGeometry args={[2, 48]} />
          <meshBasicMaterial color={[2.6, 1.3, 0.5]} toneMapped={false} />
        </mesh>
      </Move>
      <Cottages time={time} on={(t) => 1 - rise(t)} spots={narrow ? [{ x: -3.5, z: -4.4, r: 0.35, s: 0.9 }, { x: 3.7, z: -4.6, r: -0.35, s: 0.9 }] : [{ x: -6.4, z: -2.9, r: 0.45 }, { x: 15.5, z: -7, r: -0.6 }]} />

      {/* pole on a granite step */}
      <group position={[px, GROUND, 0]}>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[1, 0.18, 1]} />
          <meshStandardMaterial color="#a79c8c" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.62, 0.16, 0.62]} />
          <meshStandardMaterial color="#b9ae9d" roughness={0.9} />
        </mesh>
        <mesh position={[0, (top - GROUND) / 2, 0]}>
          <cylinderGeometry args={[0.028, 0.045, top - GROUND, 16]} />
          <meshStandardMaterial color="#e4e8ee" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh geometry={sphere} position={[0, top - GROUND + 0.05, 0]} scale={0.085}>
          <meshStandardMaterial color="#f0b44c" metalness={0.7} roughness={0.25} />
        </mesh>
      </group>
      <Move time={time} f={(o, t) => o.position.set(px + 0.035, flagY(t), 0)}>
        <Flag time={time} map={g.map} w={w} />
      </Move>

      {CREW.map((q, i) => (
        <Actor
          key={q.id}
          id={q.id}
          time={time}
          beat={c.beat}
          move={(o, t) => {
            o.visible = true
            const s = q.s * (narrow ? 0.86 : 1)
            const x = narrow ? [-2.05, -1.45, 0.35, 1.55][i] : q.x
            const wait = 1 - smooth(c.span(t, UP - 0.5, UP))
            // still while the flag goes up; hop once it is there
            const cheer = t > c.at(TOP + 0.3) ? Math.abs(Math.sin((t / c.beat / 2 + i * 0.25) * Math.PI)) * 0.2 * (1 - smooth(c.span(t, FINAL + 0.6, FINAL + 1.6)) * 0.6) : 0
            o.position.set(x, GROUND + s * 1.25 + Math.sin(t * 1.5 + i) * 0.02 * wait + cheer, narrow && i === 0 ? 0.2 : 0.95)
            o.scale.setScalar(s)
            const watch = smooth(c.span(t, UP - 0.3, UP + 0.4)) * (1 - smooth(c.span(t, TOP + 0.2, TOP + 0.7)))
            const look = watch * (0.08 + 0.16 * c.span(t, UP, TOP))
            // the tiger nods off while they wait
            const doze = i === 1 ? wait * (0.22 + Math.sin(t * 1.6) * 0.1) : 0
            o.rotation.set(-look + doze, watch * (x < px ? 1 : -1) * 0.3, doze * 0.4)
          }}
        />
      ))}

      {FLEET.map((b, i) => (
        <Move
          key={i}
          time={time}
          f={(o, t) => {
            const age = Math.max(0, t - c.at(b.from))
            // out behind the quay, so no mast ever crosses the crew
            o.position.set((b.x + age * b.v) * (narrow ? 0.7 : 1), SEA + 0.12 + Math.sin(t * 1.7 + i) * 0.05, b.z)
            o.rotation.set(Math.sin(t * 1.3 + i) * 0.04, -0.08, Math.sin(t * 1.6 + i) * 0.03)
            o.scale.setScalar(b.s)
          }}
        >
          <mesh geometry={g.boat}>
            <Clay rough={0.5} />
          </mesh>
          <group position={[-0.6, 1.36, 0]}>
            <Flag time={time} map={g.map} w={0.46} phase={i * 2} />
          </group>
        </Move>
      ))}
      {/* balloons, let go behind the crew */}
      <Swarm
        time={time}
        geo={sphere}
        count={36}
        colors
        place={(d, i, t, col) => {
          const age = t - c.at(TOP + 0.2) - (i % 9) * 0.16
          const side = i % 2 ? 1 : -1
          // out to the sides and away, never across the flag
          d.position.set(px + side * (2.6 + ((i * 37) % 30) / 11 + age * 0.12) + (side > 0 ? 0.7 : 0) + Math.sin(t + i) * 0.1, GROUND + 0.2 + age * (0.72 + ((i * 13) % 10) / 28), -2.2 - ((i * 7) % 10) / 6)
          d.scale.set(0.15, 0.18, 0.15).multiplyScalar(age > 0 ? 1 : 0)
          if (age <= 0) d.scale.setScalar(0)
          col.set(['#e8323c', '#ffcf4a', '#ff7a5a'][i % 3])
        }}
      >
        <meshPhysicalMaterial roughness={0.25} clearcoat={0.8} />
      </Swarm>
      <Swarm time={time} geo={speck} count={70} place={(d, i, t) => { d.position.set((narrow ? 2.6 : 3.8) + Math.sin(i * 7.1) * 3.2 * (0.4 + rise(t)), SEA + 0.05, -8 - ((i * 13) % 70) * 0.3); d.scale.set(0.16, 0.012, 0.03).multiplyScalar(rise(t) * Math.max(0, Math.sin(t * 3 + i * 2.3)) + 1e-4) }}>
        <meshBasicMaterial color={[2.6, 1.5, 0.7]} toneMapped={false} />
      </Swarm>
      {[0, 1, 2].map((i) => (
        <Move key={i} time={time} f={(o, t) => { const a = t * 0.35 + i * (TAU / 3); o.position.set(4 + Math.cos(a) * (2.4 + i * 0.5), 2 + i * 0.4 + Math.sin(t + i) * 0.2, -5 + Math.sin(a) * 2); o.rotation.y = -a + Math.PI }}>
          {[1, -1].map((s) => (
            <mesh key={s} position={[0, 0, s * 0.16]} rotation={[s * 0.35, 0, 0]}>
              <boxGeometry args={[0.1, 0.012, 0.34]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          ))}
        </Move>
      ))}
      <Lamp time={time} at={[1.5, 1.6, 6]} color="#ffd8b0" power={(t) => 14 - rise(t) * 9} />
      <Lamp time={time} at={[1, 1.5, -3]} color="#ff9a4a" power={(t) => rise(t) * 18} />
    </Stage>
  )
}

const show: Show = {
  Scene,
  score: () => new Tune({ bpm: 100, chords: 'C C F C G Am F G C F G C C', from: 1, lead: 'both', drums: 'd...t.t.', drumsFrom: 6, bells: [TOP, 9], melody: ['g4 . c5 . e5 . d5 .', 'c5 . f5 . a5 . g5 .', 'e5 . g5 . c6 . b5 .', 'd6 . b5 . g5 . . .', 'c6 . b5 . a5 . c6 .', 'a5 . c6 . f6 . e6 .', 'd6 . e6 . g6 . . .', 'e6 . c6 . g5 . c6 .', 'a5 . c6 . d6 . e6 .', 'd6 . . . g5 . b5 .', 'c6 . . . . . . .'] }),
  titleAt: c.at(FINAL),
  duration: c.at(12.2),
  camera: { position: [1.2, -0.9, 8.4], fov: 40 },
  title: { en: 'Happy National Day', zh: '国庆快乐' },
  sub: { en: '1 October, from an island in China — M2', zh: '10 月 1 日，祝祖国生日快乐 —— M2' },
  captions: [
    [c.at(0.2), { en: 'Not light yet, and they are already waiting on the quay', zh: '天还没亮，大家已经在码头等着了' }],
    [c.at(UP + 0.4), { en: 'The sun and the flag come up together', zh: '太阳和国旗，一起升起来' }],
    [c.at(TOP + 0.3), { en: 'And the boats put out', zh: '海面亮了，船也出发了' }],
    [c.at(FINAL), null],
  ],
  sky: '#0b1330',
  glow: 'rgba(230, 40, 30, 0.75)',
}
export default show
