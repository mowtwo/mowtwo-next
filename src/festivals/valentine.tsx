// oxlint-disable react/only-export-components
import { useMemo } from 'react'
import * as THREE from 'three'
import type { Show } from '../eggs/EggPlayer'
import { rng } from '../eggs/parts'
import { smooth } from '../eggs/timing'
import { Clay, clock, Cottages, Glow, GROUND, Lamp, Move, newLive, SEA, SIDES, SIDES_NARROW, type SceneProps, type Shot, speck, Stage, Swarm, TAU, useNarrow } from '../island/kit'
import { Tune } from '../island/tune'
import { Actor } from '../robot/Actor'
import { hull } from '../spring/Village'

/** Pingtan's "blue tears": plankton that lights up where the water is disturbed. A boat draws with it. */
const c = clock(84)
const FROM = 1
const TO = 7
const FINAL = 7.8
const N = 900
const CZ = 9.2
const SIZE = 0.2

const curve = (a: number) => [16 * Math.pow(Math.sin(a), 3), 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)]
/** angle by distance travelled, so the boat keeps its speed and the light is even */
const ANGLE = (() => {
  const M = 600
  const len = [0]
  for (let i = 1; i <= M; i++) {
    const [x0, y0] = curve(((i - 1) / M) * TAU)
    const [x1, y1] = curve((i / M) * TAU)
    len.push(len[i - 1] + Math.hypot(x1 - x0, y1 - y0))
  }
  let j = 0
  return Array.from({ length: M + 1 }, (_, i) => {
    const want = (i / M) * len[M]
    while (j < M - 1 && len[j + 1] < want) j++
    return ((j + (want - len[j]) / (len[j + 1] - len[j] || 1)) / M) * TAU
  })
})()
/** the classic heart; u 0 → 1 starts and ends at the notch */
const heart = (u: number, out: THREE.Vector3) => {
  const f = Math.max(0, Math.min(1, u)) * 600
  const i = Math.min(599, Math.floor(f))
  const [x, y] = curve(ANGLE[i] + (ANGLE[i + 1] - ANGLE[i]) * (f - i))
  return out.set(x * SIZE, SEA + 0.03, CZ - (y + 2) * SIZE * 0.95)
}
const drawn = (t: number) => { const k = c.span(t, FROM, TO); return k * k * (3 - 2 * k) * 0.35 + k * 0.65 }

const WIDE: Shot[] = [
  [0, [0.6, -1.0, 13.6], [0, -1.6, 6]],
  [2.4, [2.6, 0.6, 15.4], [0.2, -2.1, 8.4]],
  [5, [1, 4.6, 17.4], [0, -2.3, 8.6]],
  [TO, [0.8, 8.4, 17.0], [0.4, -2.4, 9.0]],
  [FINAL + 0.4, [2.6, 9.2, 17.2], [2.6, -2.4, 9.0]],
  [11, [2.8, 9.7, 17.4], [2.7, -2.4, 9.0]],
]
const NARROW: Shot[] = [
  [0, [0.2, -0.4, 18], [0, -1.4, 6]],
  [2.4, [0.8, 2, 20], [0, -1.9, 8.4]],
  [5, [0.4, 8, 21], [0, -2.2, 8.6]],
  [TO, [0, 17, 22], [0, -2.4, 6.9]],
  [11, [0, 18, 22], [0, -2.4, 6.3]],
]

function Scene(p: SceneProps) {
  const { time } = p
  const narrow = useNarrow()
  const live = useMemo(() => newLive(), [])
  const g = useMemo(() => hull(), [])
  const drops = useMemo(() => {
    const r = rng(14)
    return Array.from({ length: N }, (_, i) => {
      const u = i / N
      const n = r() + r() + r() - 1.5
      return { p: heart(u, new THREE.Vector3()).add(new THREE.Vector3(n * 0.42, 0, (r() + r() + r() - 1.5) * 0.42)), u, s: 0.014 + Math.pow(r(), 3) * 0.05, ph: r() * 9 }
    })
  }, [])
  const a = useMemo(() => new THREE.Vector3(), [])
  const b = useMemo(() => new THREE.Vector3(), [])
  /** boat pose, shared by the hull and its two passengers */
  const sail = (o: THREE.Object3D, t: number, along: number, up: number) => {
    const u = drawn(t)
    heart(Math.min(u, 0.996), a)
    heart(Math.min(u, 0.996) + 0.004, b)
    let yaw = Math.atan2(-(b.z - a.z), b.x - a.x)
    heart(u, a)
    // home again: turn side on, so both passengers face us
    yaw *= 1 - smooth(c.span(t, TO - 0.2, FINAL))
    o.position.set(a.x + Math.cos(yaw) * along, SEA + up + Math.sin(t * 1.6) * 0.03, a.z - Math.sin(yaw) * along)
    return yaw
  }
  return (
    <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg="#04071a" live={live} light={() => ({ warm: 0.35 })}>
      <Cottages time={time} on={() => 1} spots={[...(narrow ? SIDES_NARROW : SIDES), { x: 0, z: -3.4, r: 0, s: 1.05 }]} />
      <Swarm
        time={time}
        geo={speck}
        count={N}
        colors
        place={(d, i, t, col) => {
          const q = drops[i]
          const age = (drawn(t) - q.u) * 14 + (drawn(t) > q.u ? Math.max(0, t - c.at(TO)) : 0)
          d.position.copy(q.p)
          d.position.x += Math.sin(t * 0.7 + q.ph) * 0.05
          const fresh = Math.exp(-Math.max(0, age) * 1.6)
          const pulse = t > c.at(TO) ? 0.35 * Math.max(0, Math.sin((t / c.beat) * Math.PI)) ** 6 : 0
          d.scale.set(1.5, 0.3, 1).multiplyScalar(age > 0 ? q.s * (1 + fresh * 1.3 + pulse) * (0.7 + 0.3 * Math.sin(t * 2.4 + q.ph)) : 0)
          col.setRGB(0.1 + fresh * 0.8, 0.9 + fresh * 0.9 + pulse, 2.6 + pulse)
        }}
      >
        <meshBasicMaterial toneMapped={false} />
      </Swarm>
      <Move time={time} f={(o, t) => { const yaw = sail(o, t, 0, 0.18); o.rotation.set(Math.sin(t * 1.4) * 0.05, yaw, 0); }}>
        <mesh geometry={g} scale={0.92}>
          <Clay rough={0.5} />
        </mesh>
      </Move>
      {(['cat', 'rabbit'] as const).map((id, i) => (
        <Actor
          key={id}
          id={id}
          time={time}
          beat={c.beat}
          move={(o, t) => {
            o.visible = true
            sail(o, t, i ? 0.36 : -0.34, 0.62)
            o.scale.setScalar(0.34)
            // they mostly face us, and lean on each other at the end
            const end = smooth(c.span(t, TO, FINAL))
            const lift = smooth(c.span(t, 4, TO)) * 0.55
            o.rotation.set(-lift, Math.sin(t * 0.8 + i * 2) * 0.25 * (1 - end), (i ? 1 : -1) * 0.2 * end + Math.sin(t * 1.4) * 0.04)
          }}
        />
      ))}
      {/* the other two watch from the quay, a little apart */}
      {(['m2', 'tiger'] as const).map((id, i) => (
        <Actor
          key={id}
          id={id}
          time={time}
          beat={c.beat}
          move={(o, t) => {
            o.visible = true
            const x = i ? 1.15 : -1.1
            // caught glancing at each other
            const glance = Math.sin(Math.PI * c.span(t, 5.2, 6.2))
            o.position.set(x * (narrow ? 0.85 : 1), GROUND + 0.6 + Math.sin(t * 1.5 + i) * 0.03 + glance * 0.1, narrow ? 2.05 : 1.7)
            o.scale.setScalar(0.45)
            o.rotation.set(-smooth(c.span(t, 5, TO)) * 0.4 + 0.08, (i ? -1 : 1) * glance * 0.9, 0)
          }}
        />
      ))}
      {/* hearts drift up once it is closed */}
      <Swarm
        time={time}
        geo={speck}
        count={60}
        place={(d, i, t) => {
          const u = ((t - c.at(TO)) * 0.22 + i * 0.0618 * 2.6) % 1
          heart((i * 0.618) % 1, d.position)
          d.position.y += Math.max(0, u) * 2.6
          d.scale.setScalar(t > c.at(TO) + i * 0.03 ? 0.03 * Math.sin(u * Math.PI) : 0)
        }}
      >
        <Glow color={[2.4, 0.7, 1.3]} />
      </Swarm>
      <Lamp time={time} at={[0, 1.4, 11]} color="#9fc4ff" power={(t) => 6 + 14 * drawn(t)} />
      <Lamp time={time} at={[0, 0.6, 4]} color="#ffb27a" power={() => 7} />
    </Stage>
  )
}

const show: Show = {
  Scene,
  score: () => new Tune({ bpm: 84, chords: 'C Em F G C Am F G C F G C', from: 1, lead: 'box', drums: '....s...', drumsFrom: 2, bells: [7], melody: ['e5 . g5 . c6 . b5 .', 'g5 . . . e5 . . .', 'a5 . g5 . f5 . e5 .', 'd5 . . . . . g5 .', 'e5 . g5 . c6 . d6 .', 'e6 . . . c6 . . .', 'a5 . c6 . d6 . b5 .', 'c6 . . . g5 . . .', 'a5 . g5 . c6 . . .', 'b5 . d6 . c6 . . .'] }),
  titleAt: c.at(FINAL),
  duration: c.at(11),
  camera: { position: [0.6, -1, 13.6], fov: 40 },
  title: { en: "Happy Valentine's", zh: '情人节快乐' },
  sub: { en: 'Someone lights up when you pass by — from M2', zh: '你经过的地方，都在发光 —— M2' },
  captions: [
    [c.at(0.4), { en: 'Some nights the sea off Pingtan glows. They call it blue tears', zh: '平潭的海，有些夜里会发光，叫「蓝眼泪」' }],
    [c.at(3), { en: 'Wherever the boat goes, the light follows', zh: '船划到哪里，光就跟到哪里' }],
    [c.at(5.2), { en: 'Hang on, what are you two drawing?', zh: '咦，你们两个在画什么？' }],
    [c.at(FINAL), null],
  ],
  sky: '#04071a',
  glow: 'rgba(255, 90, 150, 0.7)',
}
export default show
