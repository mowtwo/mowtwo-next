// oxlint-disable react/only-export-components
import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Show } from '../eggs/EggPlayer'
import { rng } from '../eggs/parts'
import { clamp01, outBack, outBounce, smooth } from '../eggs/timing'
import { Clay, clock, Cottages, GROUND, Lamp, Moon, Move, newLive, SIDES, SIDES_NARROW, type SceneProps, type Shot, speck, sphere, Stage, Swarm, TAU, useNarrow } from '../island/kit'
import { Tune } from '../island/tune'
import { Actor } from '../robot/Actor'
import { put } from '../zodiac/build'

/**
 * Mid-Autumn on Pingtan: children pile roof tiles into a tower on open ground and burn it.
 * The custom is on the district's heritage list. The big "gift cakes" are the local mooncake.
 * docs/festivals.md has the sources.
 */
const c = clock(96)
const FIRE = 5.5
const FINAL = 9
const LAYERS = 13
const X = -0.2
const Z = -0.4

/** courses of tiles, leaving gaps the fire shows through */
const TILES = (() => {
  const list: { a: number; r: number; y: number; w: number; layer: number }[] = []
  for (let l = 0; l < LAYERS; l++) {
    const r = 0.95 * Math.pow(1 - l / (LAYERS + 1.6), 0.8)
    const n = Math.max(4, Math.round((r * TAU) / 0.42))
    for (let i = 0; i < n; i++) list.push({ a: ((i + (l % 2) / 2) / n) * TAU, r, y: 0.09 + l * 0.185, w: ((r * TAU) / n) * 0.8, layer: l })
  }
  return list
})()

const cake = () => {
  const rand = rng(3)
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 40)
  return mergeGeometries([
    put(cyl, '#7a4a2a', [0, 0.3, 0], [0.5, 0.05, 0.5]), ...[0, 1, 2].map((i) => put(cyl, '#6b4024', [Math.cos((i / 3) * TAU) * 0.34, 0.14, Math.sin((i / 3) * TAU) * 0.34], [0.03, 0.3, 0.03])),
    put(cyl, '#c8262c', [0, 0.335, 0], [0.4, 0.014, 0.4]), put(cyl, '#e2a653', [0, 0.38, 0], [0.33, 0.08, 0.33]), put(new THREE.TorusGeometry(0.31, 0.04, 10, 40), '#c98436', [0, 0.38, 0], 1, [Math.PI / 2, 0, 0]),
    ...Array.from({ length: 70 }, () => {
      const a = rand() * TAU
      const r = Math.sqrt(rand()) * 0.3
      return put(sphere, '#fff3d0', [Math.cos(a) * r, 0.423, Math.sin(a) * r], [0.011, 0.005, 0.007], [0, rand() * 3, 0])
    }),
  ])
}

const WIDE: Shot[] = [
  [0, [2.2, -1.0, 6.4], [-0.6, 0.4, -2]],
  [3, [0.8, -0.9, 6.8], [0, -0.9, 0]],
  [FIRE, [-0.5, -1.0, 6.2], [0, -0.7, 0]],
  [7.5, [0.2, -0.7, 8.4], [0.1, 0.1, -1]],
  [FINAL, [0.8, -0.5, 10.4], [1.7, 0.7, -1]],
  [12, [1.2, -0.4, 10.9], [1.9, 0.75, -1]],
]
const NARROW: Shot[] = [
  [0, [0.8, -0.8, 9.4], [0, 0.4, -2]],
  [3, [0.3, -0.7, 10.4], [0, -0.5, 0]],
  [FIRE, [-0.2, -0.8, 9.8], [0, -0.4, 0]],
  [FINAL, [0, -0.3, 13.6], [0, 0.9, -1]],
  [12, [0, -0.2, 14], [0, 1, -1]],
]

function Scene(p: SceneProps) {
  const { time } = p
  const narrow = useNarrow()
  const live = useMemo(() => newLive(), [])
  const g = useMemo(() => ({ tile: new THREE.BoxGeometry(1, 0.05, 0.3), cake: cake(), core: new THREE.ConeGeometry(0.78, 2.5, 20, 1, true) }), [])
  const seeds = useMemo(() => { const r = rng(9); return Array.from({ length: 130 }, () => [r(), r(), r(), r()]) }, [])
  const fire = (t: number) => smooth(c.span(t, FIRE, FIRE + 1)) * (0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3))
  const cheer = (t: number, ph: number) => (t > c.at(FIRE + 0.6) ? Math.abs(Math.sin((t / c.beat / 2 + ph) * Math.PI)) * 0.16 : 0)
  // stacking: each one nods down as a course lands
  const lay = (t: number, ph: number) => (t < c.at(FIRE - 0.5) ? Math.max(0, Math.sin((t / c.beat / 2 + ph) * TAU)) * 0.22 : 0)
  const spots = narrow
    ? { m2: [1.35, 0.42, 1.0, -0.5], cat: [-1.4, 0.38, 0.9, 0.55], rabbit: [-0.75, 0.34, 2.0, 0.3], tiger: [0.85, 0.36, 2.1, -0.3] }
    : { m2: [2.0, 0.56, 0.6, -0.55], cat: [-2.05, 0.48, 0.5, 0.6], rabbit: [-1.35, 0.42, 1.9, 0.35], tiger: [1.45, 0.46, 1.95, -0.35] }
  return (
    <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg="#050a1c" live={live} light={(t) => ({ warm: 0.12 + fire(t) * 0.95 })}>
      <Moon time={time} size={narrow ? 2.3 : 3} f={(o, t) => o.position.set(narrow ? 1.6 : -4.6, THREE.MathUtils.lerp(-1, narrow ? 7.4 : 7.4, 1 - Math.pow(1 - c.span(t, 0, 7), 2)), -26)} />
      <Cottages time={time} on={() => 0.75} spots={narrow ? SIDES_NARROW : SIDES} />
      <group position={[X, GROUND, Z]}>
        <Swarm
          time={time}
          geo={g.tile}
          count={TILES.length}
          colors
          place={(d, i, t, col) => {
            const o = TILES[i]
            const k = outBounce(c.span(t, 0.4 + (i / TILES.length) * 4.3, 0.75 + (i / TILES.length) * 4.3))
            d.position.set(Math.cos(o.a) * o.r, o.y + (1 - k) * 1.6, Math.sin(o.a) * o.r)
            d.rotation.set(0.1 * Math.sin(i * 7), -o.a + Math.PI / 2 + Math.sin(i * 3.1) * 0.08, 0.04 * Math.sin(i * 5))
            d.scale.set(o.w, 1, 1).multiplyScalar(k > 0 ? 1 : 0)
            const hot = fire(t) * (1 - o.layer / LAYERS) * 0.5
            col.set(i % 3 ? '#8f3d2a' : '#7a3324').lerp(HOT, hot)
          }}
        >
          <meshStandardMaterial roughness={0.85} />
        </Swarm>
        <Move time={time} f={(o, t) => { const k = fire(t); o.visible = k > 0.01; o.scale.set(1, 0.2 + k * 0.8, 1); o.position.y = 1.22 * (0.2 + k * 0.8) }}>
          <mesh geometry={g.core}>
            <meshBasicMaterial color={[2.1, 0.55, 0.07]} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </Move>
        {/* flames out of the top, embers above */}
        <Swarm
          time={time}
          geo={speck}
          count={130}
          colors
          place={(d, i, t, col) => {
            const [a, b, e, f] = seeds[i]
            const flame = i < 46
            const life = flame ? 0.7 + b * 0.5 : 2.4 + b * 2
            const u = (t / life + a) % 1
            const born = t - u * life
            const h = flame ? 1.2 : 4.6
            const r = (flame ? 0.3 : 0.45 + u * 1.5) * (1 - (flame ? u : 0))
            d.position.set(Math.cos(e * TAU + u * 2) * r * f + Math.sin(t * 2 + i) * 0.05, 2.3 + u * h, Math.sin(e * TAU + u * 2) * r * f)
            d.scale.setScalar(born > c.at(FIRE + 0.4) ? (flame ? 0.15 * (1 - u) * (0.4 + f) : 0.026 * (1 - u * u)) : 0)
            if (flame) d.scale.y *= 2.1
            // yellow at the root, red at the tip
            col.setRGB(2.4 - u * 0.9, (flame ? 1.15 : 1) * Math.pow(1 - u, 1.6) + 0.16, 0.14 * (1 - u))
          }}
        >
          <meshBasicMaterial toneMapped={false} />
        </Swarm>
        <Lamp time={time} at={[0, 1.4, 1.1]} color="#ff7a2a" power={(t) => fire(t) * 13} />
      </group>
      <mesh geometry={g.cake} position={narrow ? [0, GROUND, 2.1] : [0.05, GROUND, 2.05]} scale={0.95}>
        <Clay />
      </mesh>
      <Lamp time={time} at={[2, 1.2, 5]} color="#ffcfa0" power={() => 9} />
      {(Object.entries(spots) as ['m2' | 'cat' | 'rabbit' | 'tiger', number[]][]).map(([id, [x, s, z, yaw]], i) => (
        <Actor
          key={id}
          id={id}
          time={time}
          beat={c.beat}
          move={(o, t) => {
            const k = outBack(clamp01((t - i * 0.25) / 0.9))
            o.visible = k > 0
            o.position.set(x * (2 - k), GROUND + s * 1.3 + cheer(t, i * 0.25) + Math.sin(t * 1.6 + i) * 0.03, z)
            o.scale.setScalar(s)
            // the rabbit can't take its eyes off the moon
            const moon = id === 'rabbit' ? smooth(c.span(t, 2, 3)) * (1 - smooth(c.span(t, FIRE, FIRE + 0.5))) : 0
            const face = smooth(c.span(t, FINAL - 0.5, FINAL + 0.5))
            o.rotation.set(lay(t, i * 0.25) - moon * 0.35, yaw * (2.6 - face * 1.8) * (1 - moon) - moon * 2.4, Math.sin((t / c.beat) * Math.PI) * 0.03)
          }}
        />
      ))}
    </Stage>
  )
}
const HOT = new THREE.Color('#ff7a30')

const show: Show = {
  Scene,
  score: () => new Tune({ bpm: 96, chords: 'G Em C G C D Em G C D G G', from: 1, lead: 'both', drums: 'd..td.t.', drumsFrom: 4, bells: [5.5, 9], melody: ['d5 . g5 . a5 . b5 .', 'a5 . g5 . e5 . . .', 'g5 . a5 . b5 . d6 .', 'b5 . . . a5 . . .', 'e5 . g5 . a5 b5 a5 .', 'g5 . e5 . d5 . e5 .', 'g5 . a5 b5 d6 . b5 .', 'a5 . b5 . g5 . . .', 'd6 . b5 . a5 . b5 .', 'd6 . e6 . g6 . . .'] }),
  titleAt: c.at(FINAL),
  duration: c.at(12.4),
  camera: { position: [2.2, -1, 6.4], fov: 40 },
  title: { en: 'Happy Mid-Autumn', zh: '中秋快乐' },
  sub: { en: 'A full moon to you — from M2', zh: '月圆人圆 —— M2' },
  captions: [
    [c.at(0.6), { en: 'Mid-Autumn on Pingtan: gather old roof tiles, build a tower', zh: '平潭中秋：捡来旧瓦片，垒一座瓦塔' }],
    [c.at(FIRE - 0.3), { en: 'The moon is up. Light it!', zh: '月亮上来了，点火！' }],
    [c.at(7.2), { en: 'They say the island has done this since the Yuan dynasty', zh: '烧瓦塔，相传从元代烧到今天' }],
    [c.at(FINAL), null],
  ],
  sky: '#050a1c',
  glow: 'rgba(255, 150, 60, 0.7)',
}
export default show
