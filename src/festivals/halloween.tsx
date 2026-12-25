// oxlint-disable react/only-export-components
import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Show } from '../eggs/EggPlayer'
import type { Time } from '../eggs/parts'
import { clamp01, smooth } from '../eggs/timing'
import { Clay, clock, Cottages, GROUND, Lamp, Moon, Move, newLive, SIDES, SIDES_NARROW, type SceneProps, type Shot, sphere, Stage, Steam, Swarm, TAU, useNarrow } from '../island/kit'
import { Tune } from '../island/tune'
import { Actor } from '../robot/Actor'
import type { SkinId } from '../robot/ids'
import { put } from '../zodiac/build'

/** Halloween: four robots under four sheets. So who is the fifth? */
const c = clock(100)
const COUNT = 2.6
const FIVE = 5
const OFF = 6
const GONE = 7.4
const FINAL = 8.6
const CREW: (SkinId | null)[] = ['cat', 'm2', null, 'tiger', 'rabbit']

/** a sheet hanging from a round head, folds at the hem */
const sheet = () => {
  const pts = [[0, 1.18], [0.45, 1.1], [0.82, 0.86], [1.06, 0.45], [1.16, -0.1], [1.24, -0.75], [1.36, -1.35], [1.5, -1.8]].map(([x, y]) => new THREE.Vector2(x, y))
  const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(26), 72)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    const a = Math.atan2(z, x)
    const low = clamp01((0.5 - y) / 2.3)
    const k = 1 + Math.sin(a * 9) * 0.085 * low + Math.sin(a * 5 + 1) * 0.05 * low
    p.setXYZ(i, x * k, y + Math.sin(a * 9 + 0.6) * 0.1 * low, z * k)
  }
  g.computeVertexNormals()
  return g
}
const holes = () => mergeGeometries([1, -1].flatMap((s) => [put(sphere, '#07060c', [s * 0.36, 0.2, 1.02], [0.17, 0.26, 0.1], [0, s * 0.32, s * -0.1])]).concat(put(sphere, '#07060c', [0, -0.32, 1.1], [0.13, 0.18, 0.08])))

const pumpkin = () => {
  const ribs = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU; return put(sphere, i % 2 ? '#e8721c' : '#f0852a', [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2], [0.17, 0.27, 0.17]) })
  return mergeGeometries([...ribs, put(new THREE.CylinderGeometry(0.03, 0.055, 0.17, 8), '#4a6a2a', [0.01, 0.31, 0], 1, [0, 0, -0.2])])
}
/** carved like the site's own mask: slanted eyes and a pointed grin */
const carved = () => {
  const tri = (pts: [number, number][]) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.05, bevelEnabled: false })
  return mergeGeometries([tri([[-0.19, 0.12], [-0.05, 0.03], [-0.06, -0.02], [-0.18, 0.03]]), tri([[0.19, 0.12], [0.18, 0.03], [0.06, -0.02], [0.05, 0.03]]), tri([[-0.18, -0.08], [-0.1, -0.12], [-0.05, -0.08], [0, -0.13], [0.05, -0.08], [0.1, -0.12], [0.18, -0.08], [0.09, -0.19], [0, -0.21], [-0.09, -0.19]])]).translate(0, 0, 0.335)
}

const WIDE: Shot[] = [
  [0, [-0.8, -1.2, 7.6], [0, -0.6, 0]],
  [COUNT, [0, -0.9, 8.4], [0, -0.7, 0]],
  [FIVE, [0, -0.8, 7.2], [0, -0.7, 0]],
  [GONE, [0, -0.6, 8.4], [0, -0.3, 0]],
  [FINAL, [1.6, -0.5, 11.8], [2.4, 0.2, 0]],
  [11, [1.8, -0.4, 12.2], [2.5, 0.25, 0]],
]
const NARROW: Shot[] = [
  [0, [-0.3, -0.8, 11.6], [0, -0.2, 0]],
  [FIVE, [0, -0.4, 11.4], [0, -0.2, 0]],
  [GONE, [0, -0.2, 12.4], [0, 0.1, 0]],
  [FINAL, [0, 0, 14.6], [0, 0.9, 0]],
  [11, [0, 0.1, 15], [0, 1, 0]],
]

function Scene(p: SceneProps) {
  const { time } = p
  const narrow = useNarrow()
  const live = useMemo(() => newLive(), [])
  const g = useMemo(() => ({ sheet: sheet(), holes: holes(), pumpkin: pumpkin(), carved: carved() }), [])
  const s = narrow ? 0.4 : 0.52
  /** phones: three in front, two behind and higher */
  const home = (i: number): [number, number, number] => (narrow ? [[-1.12, 0, 0.9], [-0.62, 1.15, -0.5], [0, 0, 1.2], [0.62, 1.15, -0.5], [1.12, 0, 0.9]][i] as [number, number, number] : [(i - 2) * 1.55, 0, Math.abs(i - 2) * -0.25 + 0.5])
  const pose = (o: THREE.Object3D, t: number, i: number) => {
    const [x, y, z] = home(i)
    const k = 1 - Math.pow(1 - c.span(t, 0.2 + i * 0.35, 1.5 + i * 0.35), 3)
    const ghost = CREW[i] === null
    const jump = Math.exp(-Math.max(0, t - c.at(FIVE + 0.3)) * 3) * (t > c.at(FIVE + 0.3) && !ghost ? 1 : 0)
    // counted off, one per beat: each dips as its number is called
    const called = c.span(t, COUNT + i * 0.45, COUNT + 0.4 + i * 0.45)
    o.position.set(x + (1 - k) * (i < 2 ? -7 : 7), GROUND + 1.0 + y + Math.sin(t * 1.5 + i * 1.3) * 0.09 + jump * 0.3 + Math.sin(called * Math.PI) * 0.28, z)
    o.scale.setScalar(s)
    const notice = smooth(c.span(t, FIVE, FIVE + 0.4)) * (1 - smooth(c.span(t, GONE, GONE + 0.5)))
    o.rotation.set(0, ghost ? Math.sin(t * 0.7) * 0.12 : (i < 2 ? 1 : -1) * notice * 0.8, Math.sin(t * 1.1 + i) * 0.06)
    return ghost
  }
  return (
    <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg="#080614" live={live} light={() => ({ warm: 0.32 })}>
      <Moon time={time} size={narrow ? 1.9 : 2.6} f={(o) => o.position.set(narrow ? 2.8 : -5.6, narrow ? 7.2 : 7.2, -27)} />
      <Cottages time={time} on={(t) => 0.55 + 0.45 * Math.sign(Math.sin(t * 23) + Math.sin(t * 7) + 1.3) * 0.5} spots={narrow ? SIDES_NARROW : SIDES} />
      {CREW.map((id, i) => (
        <Move
          key={i}
          time={time}
          f={(o, t) => {
            const ghost = pose(o, t, i)
            const off = ghost ? 0 : c.span(t, OFF + i * 0.1, OFF + 0.7 + i * 0.1)
            const leave = ghost ? smooth(c.span(t, GONE, GONE + 2.2)) : 0
            o.position.y += off * off * 5 + leave * (narrow ? 13 : 6.5)
            o.position.x += leave * (narrow ? 0.4 : -1.2) * Math.sin(leave * 4)
            o.position.z -= off * 2 + leave * 3
            o.rotation.x -= off * 1.6
            o.visible = off < 1
            o.scale.y *= 1 + Math.sin(t * 2.3 + i) * 0.02 + off * 0.4
          }}
        >
          <Ghost geo={g.sheet} holes={g.holes} real={id === null} time={time} />
        </Move>
      ))}
      {CREW.map(
        (id, i) =>
          id && (
            <Actor
              key={id}
              id={id}
              time={time}
              beat={c.beat}
              move={(o, t) => {
                pose(o, t, i)
                // ears give them away
                o.visible = t > c.at(0.2)
                const out = smooth(c.span(t, OFF + i * 0.1, OFF + 0.3 + i * 0.1))
                o.scale.setScalar(s * (0.86 + out * 0.14))
                const look = smooth(c.span(t, GONE, GONE + 0.5)) * (1 - smooth(c.span(t, FINAL + 0.4, FINAL + 1)))
                o.rotation.x -= look * 0.45
              }}
            />
          ),
      )}
      <Swarm time={time} geo={g.pumpkin} count={7} place={(d, i) => { PUMP(d, i, narrow) }}>
        <Clay rough={0.5} />
      </Swarm>
      <Swarm time={time} geo={g.carved} count={7} colors place={(d, i, t, col) => { PUMP(d, i, narrow); const k = clamp01((t - 0.3 - i * 0.2) * 5) * (0.8 + 0.2 * Math.sin(t * 11 + i * 4)); col.setRGB(0.04 + 2.4 * k, 0.02 + 1.0 * k, 0.02 + 0.15 * k) }}>
        <meshBasicMaterial toneMapped={false} />
      </Swarm>
      {/* mist along the ground */}
      <Steam time={time} count={22} opacity={0.05} place={(d, i, t) => { d.position.set((((i * 1.7 + t * 0.25) % 14) - 7) * (narrow ? 0.5 : 1), GROUND + 0.35 + (i % 3) * 0.16, -1.6 + (i % 5) * 0.75); d.scale.set(1.9, 0.7, 1) }} />
      <Lamp time={time} at={[0, -1.1, 3.6]} color="#ff8a3a" power={(t) => 6 + Math.sin(t * 11) * 0.6} />
      <Lamp time={time} at={[-2, 3.4, 4]} color="#a9b4ff" power={() => 20} />
    </Stage>
  )
}
const PUMP = (d: THREE.Object3D, i: number, narrow: boolean) => {
  const x = [-3.3, -2.5, -0.75, 0.8, 2.45, 3.2, 3.75][i]
  d.position.set(narrow ? x * 0.46 : x, GROUND + 0.27, 1.75 + (i % 2) * 0.4)
  d.rotation.y = -x * 0.07 + (i % 3) * 0.1 - 0.1
  d.scale.setScalar((narrow ? 0.62 : 0.85) + (i % 3) * 0.14)
}

function Ghost({ geo, holes, real, time }: { geo: THREE.BufferGeometry; holes: THREE.BufferGeometry; real: boolean; time: Time }) {
  return (
    <>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color={real ? '#dfe8ff' : '#f2ece2'} roughness={0.95} side={THREE.DoubleSide} emissive={real ? '#5a7cff' : '#000000'} emissiveIntensity={real ? 0.22 : 0} transparent={real} opacity={real ? 0.86 : 1} />
      </mesh>
      <Move time={time} f={(o, t) => { o.scale.y = Math.abs((t % 3.1) - 0.08) < 0.08 ? 0.2 : 1 }}>
        <mesh geometry={holes}>
          <meshBasicMaterial vertexColors />
        </mesh>
      </Move>
    </>
  )
}

const show: Show = {
  Scene,
  score: () => new Tune({ bpm: 100, chords: 'Am Am E Am Dm Am E Am F E Am Am', from: 0, lead: 'both', drums: 'd...t.s.', drumsFrom: 1, bells: [0, 5, 7], melody: ['a4 . . c5 . . e5 .', 'd5 . c5 . b4 . . .', 'e5 . . . e5 . . .', 'c5 . e5 . a5 . . .', 'f5 . . . d5 . . .', 'a5 . . . . . . .', 'g#5 . b5 . e5 . . .', 'c6 . b5 . a5 . . .', 'a5 . c6 . f5 . a5 .', 'g#5 . b5 . d6 . b5 .', 'a5 . e5 . a5 . . .'] }),
  titleAt: c.at(FINAL),
  duration: c.at(11.6),
  camera: { position: [-0.8, -1.2, 7.6], fov: 40 },
  title: { en: 'Happy Halloween', zh: '万圣节快乐' },
  sub: { en: 'Count your guests twice — from M2', zh: '记得再数一遍人数 —— M2' },
  captions: [
    [c.at(0.4), { en: 'Four robots. Four bed sheets. A perfect plan', zh: '四个机器人，四条床单，计划完美' }],
    [c.at(COUNT), { en: 'One, two, three, four…', zh: '一，二，三，四……' }],
    [c.at(FIVE - 0.25), { en: '…five?', zh: '……五？' }],
    [c.at(OFF + 0.6), { en: 'So who was that?', zh: '那刚才那位是谁？' }],
    [c.at(FINAL), null],
  ],
  sky: '#080614',
  glow: 'rgba(255, 120, 30, 0.75)',
}
export default show
