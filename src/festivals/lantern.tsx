// oxlint-disable react/only-export-components
import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Show } from '../eggs/EggPlayer'
import { rng } from '../eggs/parts'
import { clamp01, outBack, smooth } from '../eggs/timing'
import { Clay, clock, Cottages, Glow, GROUND, Lamp, Moon, Move, newLive, SIDES, SIDES_NARROW, type SceneProps, type Shot, sphere, Stage, Steam, Swarm, TAU, useNarrow } from '../island/kit'
import { Tune } from '../island/tune'
import { Actor } from '../robot/Actor'
import type { SkinId } from '../robot/ids'
import { put } from '../zodiac/build'

/** Lantern Festival: a bowl of yuanxiao, some of which look back at you. */
const c = clock(112)
const FINAL = 9
const R = 1.75
const SOUP = 0.92

/** where each robot surfaces, and when */
const GUESTS: { id: SkinId; x: number; z: number; s: number; at: number }[] = [
  { id: 'rabbit', x: -0.42, z: 0.62, s: 0.36, at: 3.2 },
  { id: 'cat', x: -1.05, z: -0.2, s: 0.38, at: 4.2 },
  { id: 'tiger', x: 1.0, z: -0.12, s: 0.38, at: 4.9 },
  { id: 'm2', x: 0.12, z: -0.78, s: 0.44, at: 5.6 },
]
const BALLS = (() => {
  const r = rng(21)
  const out: { x: number; z: number; s: number; ph: number }[] = GUESTS.map((g) => ({ x: g.x, z: g.z, s: 0.36, ph: r() * 6 }))
  while (out.length < 15) {
    const a = r() * TAU
    const d = Math.sqrt(r()) * (R - 0.42)
    const o = { x: Math.cos(a) * d, z: Math.sin(a) * d, s: 0.24 + r() * 0.08, ph: r() * 6 }
    if (out.every((q) => Math.hypot(q.x - o.x, q.z - o.z) > q.s + o.s - 0.06)) out.push(o)
    else if (r() < 0.004) break
  }
  return out
})()

const bowl = () => {
  const profile = [[0.62, 0], [0.7, 0.02], [0.66, 0.14], [1.25, 0.42], [1.68, 0.86], [1.86, 1.16], [1.94, 1.17], [1.9, 1.08], [1.72, 0.8], [1.3, 0.38], [0.2, 0.2]].map(([x, y]) => new THREE.Vector2(x, y))
  return mergeGeometries([
    put(new THREE.LatheGeometry(profile, 64), '#f5f1e8'),
    ...[1.13, 1.0].map((y, i) => put(new THREE.TorusGeometry(1.86 - i * 0.075, 0.022 - i * 0.008, 8, 80), '#c8262c', [0, y, 0], 1, [Math.PI / 2, 0, 0])),
    // red clouds around the outside
    ...Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * TAU
      return put(new THREE.TorusGeometry(0.15, 0.024, 6, 24, Math.PI * 1.4).rotateX(0.8).rotateY(a), '#c8262c', [Math.sin(a) * 1.57, 0.7, Math.cos(a) * 1.57])
    }),
  ])
}

/** ribbed paper: bright in the middle, darker at the edge and along the ribs */
const paper = () => {
  const g = new THREE.SphereGeometry(0.26, 32, 14).scale(1, 0.86, 1)
  const n = g.attributes.normal
  const c = new Float32Array(n.count * 3)
  for (let i = 0; i < n.count; i++) c.fill((0.25 + 0.75 * Math.pow(Math.abs(n.getZ(i)), 1.5)) * (i % 4 ? 1 : 0.55) * (1 - 0.6 * Math.pow(Math.abs(n.getY(i)), 6)), i * 3, i * 3 + 3)
  g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  return g
}

const WIDE: Shot[] = [
  [0, [0.6, 1.0, 6.2], [0, -1.1, 0.5]],
  [3, [0.2, 1.5, 5.0], [-0.1, -1.2, 0.6]],
  [6, [0, 0.5, 6.6], [0, -0.8, 0.4]],
  [FINAL, [0.9, 0.3, 9.4], [1.7, 0.4, -0.5]],
  [12, [1.3, 0.4, 9.9], [1.9, 0.45, -0.5]],
]
const NARROW: Shot[] = [
  [0, [0.2, 1.6, 9.8], [0, -0.7, 0.5]],
  [3, [0.1, 2.2, 8.6], [0, -1, 0.6]],
  [6, [0, 1, 10.4], [0, -0.5, 0.4]],
  [FINAL, [0, 0.7, 13], [0, 0.6, -0.5]],
  [12, [0, 0.8, 13.4], [0, 0.7, -0.5]],
]
const LIGHTS = ['#ff5a3a', '#ffb03a', '#ff6fa0', '#7fe0a0', '#7fb8ff']

function Scene(p: SceneProps) {
  const { time } = p
  const narrow = useNarrow()
  const live = useMemo(() => newLive(), [])
  const g = useMemo(() => ({ bowl: bowl(), lamp: paper() }), [])
  const n = narrow ? 10 : 18
  const bobbing = (t: number, ph: number) => Math.sin(t * 1.5 + ph) * 0.035
  const up = (t: number, at: number) => outBack(c.span(t, at, at + 0.55))
  return (
    <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg="#050817" live={live} light={(t) => ({ warm: smooth(c.span(t, 0, 2)) * 0.9 })}>
      <Moon time={time} size={narrow ? 1.8 : 2.2} f={(o) => o.position.set(narrow ? -3 : -6.4, narrow ? 5.4 : 8, -27)} />
      <Cottages time={time} on={() => 1} spots={narrow ? SIDES_NARROW : SIDES} />
      {/* paper lanterns strung between the houses */}
      <Swarm
        time={time}
        geo={g.lamp}
        count={n}
        colors
        place={(d, i, t, col) => {
          const row = i % 2
          const u = (Math.floor(i / 2) + 0.5 + row * 0.35) / (n / 2) - 0.5
          const w = narrow ? 6.4 : 13
          d.position.set(u * w, 1.75 + row * 0.75 + u * u * 3.2 + Math.sin(t * 1.3 + i) * 0.03, -2.4 - row * 1.1)
          d.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.1
          const on = clamp01((t - i * 0.13) * 4)
          col.set(LIGHTS[(i * 2 + row) % 5]).multiplyScalar(0.08 + on * 1.7)
        }}
      >
        <meshBasicMaterial vertexColors toneMapped={false} />
      </Swarm>
      <group position={[0, GROUND, 0.7]}>
        <mesh geometry={g.bowl}>
          <Clay rough={0.25} />
        </mesh>
        <mesh position={[0, SOUP, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.76, 48]} />
          <meshPhysicalMaterial color="#e9b860" roughness={0.12} metalness={0.1} clearcoat={1} />
        </mesh>
        <Swarm
          time={time}
          geo={sphere}
          count={BALLS.length}
          place={(d, i, t) => {
            const b = BALLS[i]
            const guest = GUESTS[i]
            // one with a guest inside shivers, then opens
            const shiver = guest ? c.span(t, guest.at - 0.8, guest.at) * (t < c.at(guest.at) ? 1 : 0) : 0
            const gone = guest ? smooth(c.span(t, guest.at, guest.at + 0.2)) : 0
            d.position.set(b.x + Math.sin(t * 46) * 0.03 * shiver, SOUP + 0.08 + bobbing(t, b.ph) + shiver * 0.07, b.z)
            d.scale.set(1, 0.86, 1).multiplyScalar(b.s * (1 + shiver * 0.12) * (1 - gone))
          }}
        >
          <meshPhysicalMaterial color="#fffaf0" roughness={0.35} clearcoat={0.6} emissive="#4a3a28" emissiveIntensity={0.35} />
        </Swarm>
        {/* the wrapper bursts, soup flies */}
        <Swarm
          time={time}
          geo={sphere}
          count={64}
          place={(d, i, t) => {
            const q = GUESTS[i % 4]
            const age = t - c.at(q.at)
            const a = i * 2.4
            const v = 0.7 + ((i * 7) % 5) * 0.2
            d.position.set(q.x + Math.cos(a) * v * age * 0.9, SOUP + 0.15 + (2.6 + ((i * 3) % 7) * 0.25) * age - 4.6 * age * age, q.z + Math.sin(a) * v * age * 0.9)
            d.scale.setScalar(age > 0 && d.position.y > SOUP - 0.1 ? 0.035 + ((i * 5) % 4) * 0.018 : 0)
          }}
        >
          <meshPhysicalMaterial color="#fff2d4" roughness={0.25} />
        </Swarm>
        {GUESTS.map((q, i) => (
          <Actor
            key={q.id}
            id={q.id}
            time={time}
            beat={c.beat}
            move={(o, t) => {
              const k = up(t, q.at)
              o.visible = t > c.at(q.at)
              const dance = t > c.at(6.5) ? Math.abs(Math.sin((t / c.beat / 2 + i * 0.25) * Math.PI)) * 0.13 : 0
              o.position.set(q.x, SOUP - 0.5 + k * (0.5 + q.s * 0.86) + bobbing(t, i) + dance, q.z)
              o.scale.setScalar(q.s)
              // a shake of the head, like a wet dog
              const wet = Math.exp(-Math.max(0, t - c.at(q.at + 0.5)) * 2.4) * (t > c.at(q.at + 0.5) ? 1 : 0)
              o.rotation.set(-0.06, -q.x * 0.22 + Math.sin(t * 26) * 0.35 * wet, Math.sin((t / c.beat) * Math.PI + i) * 0.05)
            }}
          />
        ))}
        {/* steam */}
        <Steam
          time={time}
          count={26}
          place={(d, i, t) => {
            const u = (t * 0.16 + i * 0.137) % 1
            d.position.set(Math.sin(i * 5.1) * 1.3 + Math.sin(t * 0.8 + i) * 0.12, SOUP + 0.2 + u * 2.1, Math.cos(i * 3.3) * 0.9 - 0.3)
            d.scale.setScalar(0.75 * Math.sin(u * Math.PI))
          }}
        />
        <Lamp time={time} at={[0.4, 3.0, 2.6]} color="#ffc890" power={() => 15} />
      </group>
      {/* sky lanterns, far out over the water */}
      <Move time={time} f={(o, t) => { o.visible = t > c.at(7) }}>
        <Swarm
          time={time}
          geo={sphere}
          count={22}
          place={(d, i, t) => {
            const age = Math.max(0, t - c.at(7) - i * 0.12)
            d.position.set(Math.sin(i * 12.9) * (narrow ? 5 : 11), -1.6 + age * (0.42 + (i % 4) * 0.07), -12 - (i % 5) * 1.6)
            d.scale.set(0.11, 0.15, 0.11).multiplyScalar(clamp01(age * 2))
          }}
        >
          <Glow color={[2.4, 1.0, 0.3]} />
        </Swarm>
      </Move>
      <Lamp time={time} at={[-3, 1.6, 4]} color="#ff9a6a" power={() => 6} />
    </Stage>
  )
}

const show: Show = {
  Scene,
  score: () => new Tune({ bpm: 112, chords: 'C Am F G C Am Dm G C F G C', from: 1, lead: 'both', drums: 'd.t.d.tt', drumsFrom: 3, bells: [9], melody: ['g5 . e5 g5 a5 . g5 .', 'e5 . d5 e5 c5 . . .', 'd5 . e5 g5 a5 . c6 .', 'a5 . g5 . . . . .', 'c6 . a5 c6 d6 . c6 .', 'a5 . g5 a5 e5 . . .', 'd5 e5 g5 . a5 . g5 .', 'c6 . . . g5 . a5 .', 'c6 . d6 . e6 . d6 .', 'c6 . a5 . c6 . . .'] }),
  titleAt: c.at(FINAL),
  duration: c.at(12.4),
  camera: { position: [0.6, 1, 6.2], fov: 40 },
  title: { en: 'Happy Lantern Festival', zh: '元宵快乐' },
  sub: { en: 'Soft, sweet and all in one bowl — from M2', zh: '团团圆圆，甜甜糯糯 —— M2' },
  captions: [
    [c.at(0.4), { en: 'Fifteenth night of the year: round moon, round bowl, round dumplings', zh: '正月十五，月亮圆，碗圆，元宵也圆' }],
    [c.at(2.4), { en: 'Wait. Did that one just move?', zh: '等等，刚才是不是有一颗动了？' }],
    [c.at(6), { en: 'This bowl comes with a surprise in every fourth bite', zh: '这一碗，有四颗是带馅的' }],
    [c.at(FINAL), null],
  ],
  sky: '#050817',
  glow: 'rgba(255, 120, 60, 0.7)',
}
export default show
