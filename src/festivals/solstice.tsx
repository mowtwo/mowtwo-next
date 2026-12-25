// oxlint-disable react/only-export-components
import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Show } from '../eggs/EggPlayer'
import { clamp01, outBack, smooth } from '../eggs/timing'
import { Clay, clock, Cottages, GROUND, Lamp, Move, newLive, SIDES, SIDES_NARROW, type SceneProps, type Shot, sphere, Stage, Steam, Swarm, useNarrow } from '../island/kit'
import { Tune } from '../island/tune'
import { Actor } from '../robot/Actor'
import type { SkinId } from '../robot/ids'
import { put } from '../zodiac/build'

/**
 * Winter solstice, the longest night, the Fuzhou way: the family sits round a flat bamboo tray
 * rolling rice balls (糍), which are boiled and turned in sweet soybean flour.
 */
const c = clock(92)
const ROLL = 1.4
const FLOUR = 4.6
const PILE = 6.4
const FINAL = 8.6
const N = 35
const TOP = GROUND + 0.98
const R = 1.5

const tray = () => {
  const woven: THREE.BufferGeometry[] = []
  for (let i = -9; i <= 9; i++) {
    const w = Math.sqrt(Math.max(0, 1 - (i / 9.6) ** 2)) * R * 1.02
    woven.push(put(new THREE.BoxGeometry(w * 2, 0.014, 0.075), i % 2 ? '#d9b26a' : '#c99f58', [0, 0.012, (i / 9.6) * R]), put(new THREE.BoxGeometry(0.05, 0.02, w * 2), '#b98c48', [(i / 9.6) * R, 0.008, 0]))
  }
  return mergeGeometries([
    ...woven,
    put(new THREE.CylinderGeometry(R + 0.06, R - 0.02, 0.2, 64, 1, true), '#b98c48', [0, 0.07, 0]),
    ...[0.17, 0.0].map((y) => put(new THREE.TorusGeometry(R + (y ? 0.06 : 0), 0.032, 8, 72), '#a87a3a', [0, y, 0], 1, [Math.PI / 2, 0, 0])),
    // table under it
    put(new THREE.CylinderGeometry(1.75, 1.75, 0.07, 56), '#7a4626', [0, -0.08, 0]), put(new THREE.CylinderGeometry(0.14, 0.3, 0.86, 20), '#643820', [0, -0.54, 0]),
  ])
}
/** a pyramid of balls: 5×5, 3×3, 1 */
const HEAP = (() => {
  const out: [number, number, number][] = []
  for (const [n, y] of [[5, 0], [3, 1], [1, 2]]) for (let i = 0; i < n * n; i++) out.push([((i % n) - (n - 1) / 2) * 0.235, 0.14 + y * 0.2, (Math.floor(i / n) - (n - 1) / 2) * 0.235])
  return out
})()

const WIDE: Shot[] = [
  [0, [-1.2, 0.2, 7.6], [0, -0.6, 0]],
  [2.2, [0, 1.9, 5.6], [0, -1.0, 0.2]],
  [FLOUR, [0.5, 1.9, 5.0], [0, -1.1, 0.2]],
  [PILE + 0.6, [0, 0.8, 5.4], [0, -0.9, 0]],
  [FINAL, [1.3, 0.3, 10.0], [2.0, 0.1, 0]],
  [11, [1.5, 0.4, 10.4], [2.1, 0.15, 0]],
]
const NARROW: Shot[] = [
  [0, [-0.3, 0.8, 11.6], [0, -0.3, 0]],
  [2.2, [0, 3.0, 9.4], [0, -0.8, 0.2]],
  [FLOUR, [0.2, 3.0, 9.0], [0, -0.9, 0.2]],
  [PILE + 0.6, [0, 1.6, 10], [0, -0.6, 0]],
  [FINAL, [0, 0.8, 13.4], [0, 0.7, 0]],
  [11, [0, 0.9, 13.8], [0, 0.8, 0]],
]

function Scene(p: SceneProps) {
  const { time } = p
  const narrow = useNarrow()
  const live = useMemo(() => newLive(), [])
  const g = useMemo(() => ({ tray: tray() }), [])
  const crew: { id: SkinId; x: number; z: number; s: number }[] = narrow
    ? [{ id: 'cat', x: -1.15, z: -1.35, s: 0.42 }, { id: 'm2', x: -0.45, z: -2.1, s: 0.46 }, { id: 'tiger', x: 1.2, z: -1.35, s: 0.42 }, { id: 'rabbit', x: 0.55, z: -2.05, s: 0.4 }]
    : [{ id: 'cat', x: -2.1, z: -0.4, s: 0.46 }, { id: 'm2', x: -0.8, z: -1.95, s: 0.52 }, { id: 'tiger', x: 2.15, z: -0.4, s: 0.46 }, { id: 'rabbit', x: 0.85, z: -1.9, s: 0.44 }]
  const lap = (t: number) => t * 1.5
  return (
    <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg="#050817" live={live} light={() => ({ warm: 0.7 })}>
      <Cottages time={time} on={() => 1} spots={[...(narrow ? SIDES_NARROW : SIDES), { x: 0, z: -4.6, r: 0, s: 1.15 }]} />
      <Move time={time} f={(o, t) => { const k = smooth(c.span(t, ROLL, ROLL + 0.5)) * (1 - smooth(c.span(t, PILE - 0.2, PILE + 0.2))); o.position.set(0, TOP, 0); o.rotation.set(Math.sin(lap(t) * 2) * 0.035 * k, 0, Math.cos(lap(t) * 2) * 0.035 * k) }}>
        <mesh geometry={g.tray}>
          <Clay rough={0.8} />
        </mesh>
        {/* soybean flour, poured in halfway */}
        <Move time={time} f={(o, t) => { const k = smooth(c.span(t, FLOUR - 0.5, FLOUR + 0.2)); o.scale.set(Math.max(k, 1e-3), Math.max(k, 1e-3), Math.max(k, 1e-3)); o.position.y = 0.022 }}>
          <mesh scale={[1.28, 0.035, 1.28]} geometry={sphere}>
            <meshStandardMaterial color="#d79a45" roughness={1} />
          </mesh>
        </Move>
        <Swarm
          time={time}
          geo={sphere}
          count={N}
          colors
          place={(d, i, t, col) => {
            const born = c.span(t, 0.3 + i * 0.035, 0.7 + i * 0.035)
            // rolling round the tray, each on its own lane
            const lane = 0.28 + 0.92 * Math.sqrt((i + 0.5) / N)
            const a = i * 2.399 + lap(t) * (1.25 - lane * 0.3)
            const wob = Math.sin(t * 2.1 + i) * 0.04
            d.position.set(Math.cos(a) * (lane + wob), 0.135, Math.sin(a) * (lane + wob))
            const k = smooth(c.span(t, PILE + i * 0.018, PILE + 0.5 + i * 0.018))
            const [hx, hy, hz] = HEAP[i]
            d.position.lerp(V.set(hx, hy, hz), k)
            d.position.y += Math.sin(k * Math.PI) * 0.7 + (1 - outBack(born)) * 1.6
            d.scale.setScalar(born > 0 ? 0.115 : 0)
            const dust = clamp01((t - c.at(FLOUR + (i % 9) * 0.08)) / 1.6)
            col.set('#fffaf0').lerp(TAN, dust)
          }}
        >
          <meshPhysicalMaterial roughness={0.55} clearcoat={0.15} />
        </Swarm>
      </Move>
      {crew.map((q, i) => (
        <Actor
          key={q.id}
          id={q.id}
          time={time}
          beat={c.beat}
          move={(o, t) => {
            const k = outBack(clamp01((t - i * 0.2) / 0.8))
            o.visible = k > 0
            const work = t > c.at(ROLL) && t < c.at(PILE) ? 1 : 0
            // follow the rolling with the whole head
            const a = lap(t) * 2 + i
            const cheer = t > c.at(PILE + 0.8) ? Math.abs(Math.sin((t / c.beat / 2 + i * 0.25) * Math.PI)) * 0.14 : 0
            o.position.set(q.x + Math.cos(a) * 0.05 * work, TOP + q.s * 1.05 + Math.sin(t * 1.4 + i) * 0.025 + cheer - (1 - k) * 2, q.z)
            o.scale.setScalar(q.s)
            const down = smooth(c.span(t, 0.8, ROLL)) * (1 - smooth(c.span(t, PILE + 0.4, PILE + 0.9)))
            o.rotation.set(0.32 * down + Math.sin(a) * 0.05 * work, -q.x * (0.32 * down + 0.08), Math.cos(a) * 0.05 * work)
          }}
        />
      ))}
      <Steam time={time} count={18} opacity={0.1} place={(d, i, t) => { const u = (t * 0.2 + i * 0.139) % 1; d.position.set(Math.sin(i * 4.1) * 0.6 + Math.sin(t + i) * 0.08, TOP + 0.5 + u * 1.7, Math.cos(i * 2.7) * 0.4); d.scale.setScalar(0.6 * Math.sin(u * Math.PI) * smooth(c.span(t, PILE, PILE + 1)) + 1e-4) }} />
      {/* the longest night: stars wheel overhead */}
      <Move time={time} f={(o, t) => { o.position.set(0, 7, -30); o.rotation.z = t * 0.1 }}>
        <Swarm time={time} geo={sphere} count={150} place={(d, i, t) => { const r = 3 + ((i * 61) % 150) / 8; const a = i * 2.399; d.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); d.scale.setScalar(0.03 + ((i * 17) % 10) * 0.006 * (0.7 + 0.3 * Math.sin(t * 2 + i))) }}>
          <meshBasicMaterial color={[1.2, 1.3, 1.7]} toneMapped={false} />
        </Swarm>
      </Move>
      <Lamp time={time} at={[0, 1.9, 1.4]} color="#ffc078" power={() => 13} />
      <Lamp time={time} at={[2, 0.4, 5]} color="#ffd8b0" power={() => 9} />
    </Stage>
  )
}
const TAN = new THREE.Color('#dba353')
const V = new THREE.Vector3()

const show: Show = {
  Scene,
  score: () => new Tune({ bpm: 92, chords: 'F Dm Bb C F Dm Gm C F Bb C F', from: 1, lead: 'both', drums: 's.s.s.s.', drumsFrom: 1, bells: [8.6], melody: ['a5 . g5 f5 d5 . f5 .', 'd5 . f5 . g5 . . .', 'a5 . g5 . c6 . a5 .', 'f5 . a5 . g5 . f5 .', 'd5 . . . f5 . . .', 'g5 . a5 . c6 . d6 .', 'c6 . a5 . g5 . . .', 'c6 . d6 . f6 . d6 .', 'd6 . c6 . a5 . g5 .', 'g5 . a5 . f5 . . .'] }),
  titleAt: c.at(FINAL),
  duration: c.at(11.6),
  camera: { position: [-1.2, 0.2, 7.6], fov: 40 },
  title: { en: 'Happy Winter Solstice', zh: '冬至快乐' },
  sub: { en: 'From tomorrow, every day gets longer — from M2', zh: '从明天起，白天一天比一天长 —— M2' },
  captions: [
    [c.at(0.5), { en: 'The longest night: the family sits down to roll rice balls', zh: '一年里最长的夜，一家人围着搓糍' }],
    [c.at(FLOUR - 0.5), { en: 'A turn in sweet soybean flour', zh: '再到黄豆粉里滚一圈' }],
    [c.at(PILE), { en: 'In the Fuzhou dialect they sound like "good fortune is on its way"', zh: '福州话里，「糍」和「时来运转」的「时」同音' }],
    [c.at(FINAL), null],
  ],
  sky: '#050817',
  glow: 'rgba(255, 170, 80, 0.7)',
}
export default show
