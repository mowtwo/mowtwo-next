// oxlint-disable react/only-export-components
import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Show } from '../eggs/EggPlayer'
import { clamp01, outBounce, smooth } from '../eggs/timing'
import { Clay, clock, Cottages, GROUND, Move, newLive, SEA, type SceneProps, type Shot, sphere, Stage, Swarm } from '../island/kit'
import { Tune } from '../island/tune'
import { Actor } from '../robot/Actor'
import type { SkinId } from '../robot/ids'
import { put } from '../zodiac/build'

/** Dragon boats on the open sea, as raced along the Fujian coast, tide and wind included. */
const c = clock(126)
const FINISH = 9.2
const TITLE = 11
const LINE = 1.9 // x of the finish
const LEN = 2.3 // half length

function boat(hull: string, trim: string) {
  const g = new THREE.CylinderGeometry(1, 1, 2, 40, 24, true, -Math.PI / 2, Math.PI)
  g.rotateZ(Math.PI / 2) // along x, open side up
  g.rotateX(-Math.PI / 2 + Math.PI)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const w = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 3.4)), 0.55)
    p.setXYZ(i, x * LEN, -Math.abs(p.getY(i)) * 0.26 * w + 0.18 + Math.pow(Math.abs(x), 5) * 0.32, p.getZ(i) * 0.34 * w)
  }
  g.computeVertexNormals()
  const ring = (z: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => { const x = i / 10 - 1; const w = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 3.4)), 0.55); return new THREE.Vector3(x * LEN, 0.19 + Math.pow(Math.abs(x), 5) * 0.32, z * 0.34 * w) })), 60, 0.022, 6)
  const neck = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[2.15, 0.4], [2.42, 0.62], [2.5, 0.92], [2.72, 1.1]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 24, 0.12, 12)
  const tail = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-2.15, 0.4], [-2.5, 0.7], [-2.45, 1.05], [-2.75, 1.25]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 24, 0.06, 8)
  const horn = new THREE.ConeGeometry(0.035, 0.34, 8)
  return mergeGeometries([
    put(g, hull), put(ring(1), trim), put(ring(-1), trim), put(neck, hull), put(tail, trim),
    put(sphere, '#6b4327', [0, 0.06, 0], [LEN * 0.92, 0.05, 0.27]),
    // head: snout, brow, eyes, horns, whiskers, mane
    put(sphere, hull, [2.86, 1.16, 0], [0.24, 0.17, 0.17]), put(sphere, trim, [3.03, 1.1, 0], [0.13, 0.09, 0.13]), put(sphere, '#c8262c', [2.98, 1.02, 0], [0.13, 0.03, 0.08]),
    ...[1, -1].flatMap((s) => [
      put(sphere, '#ffffff', [2.9, 1.27, s * 0.1], 0.062), put(sphere, '#15131a', [2.935, 1.285, s * 0.125], 0.034),
      put(horn, '#f3e3c2', [2.7, 1.42, s * 0.09], 1, [s * 0.25, 0, 0.7]), put(new THREE.TorusGeometry(0.16, 0.012, 6, 16, Math.PI), trim, [3.1, 1.0, s * 0.16], 1, [0, s * 0.6, Math.PI]),
      ...[0, 1, 2].map((i) => put(new THREE.ConeGeometry(0.05, 0.26, 6), trim, [2.6 - i * 0.09, 1.12 - i * 0.2, s * 0.11], 1, [s * 0.5, 0, 1.6])),
    ]),
    ...Array.from({ length: 9 }, (_, i) => put(new THREE.TorusGeometry(0.1, 0.014, 5, 14, Math.PI), trim, [-1.6 + i * 0.4, 0.05, 0.29 - Math.abs(i - 4) * 0.012], 1, [0.35, 0, 0])),
    // drum
    put(new THREE.CylinderGeometry(0.17, 0.17, 0.24, 24), '#c8262c', [1.45, 0.3, 0]), put(new THREE.CylinderGeometry(0.165, 0.165, 0.25, 24), '#f3e3c2', [1.45, 0.303, 0]),
  ])
}
const oar = () => mergeGeometries([put(new THREE.CylinderGeometry(0.014, 0.014, 0.8, 6), '#c99a5a', [0, -0.4, 0]), put(sphere, '#e8c080', [0, -0.84, 0], [0.06, 0.13, 0.016])])
const zongzi = () => {
  const g = new THREE.TetrahedronGeometry(0.2, 2)
  const base = new THREE.TetrahedronGeometry(0.2, 0)
  // rounded: halfway between the sphere and the pyramid
  const ray = new THREE.Raycaster()
  const m = new THREE.Mesh(base, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize()
    ray.set(new THREE.Vector3(), v)
    const d = ray.intersectObject(m)[0]?.distance ?? 0.1
    v.multiplyScalar(d * 0.72 + 0.045)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return mergeGeometries([put(g, '#4f7f3a'), ...[0, 1.1, 2.2].map((a) => put(new THREE.TorusGeometry(0.108, 0.008, 5, 24), '#f3e3c2', [0, 0, 0], 1, [a, a * 0.7, 0]))])
}

const Z = [6.1, 4.55]
/** the rabbit's boat trails, then wins by an ear */
const TEAMS: { crew: [SkinId, SkinId]; hull: string; trim: string }[] = [
  { crew: ['rabbit', 'cat'], hull: '#1f8f6a', trim: '#ffd27a' },
  { crew: ['tiger', 'm2'], hull: '#c8262c', trim: '#ffd27a' },
]
const run = (t: number, i: number) => {
  const k = c.span(t, 0.3, FINISH)
  const surge = Math.sin((t / c.beat) * Math.PI) * 0.06
  const lead = Math.sin(k * Math.PI * 1.5) * 0.7 * (i ? 1 : -1) * (1 - k)
  const glide = 1 - Math.exp(-Math.max(0, t - c.at(FINISH)) * 0.7)
  // bows 3.1 ahead of the middle; at the line they are level
  return -11 + k * (11 + LINE - 3.15) + lead + surge * (k < 1 ? 1 : 0) + glide * (i ? 2.3 : 0.9)
}

const WIDE: Shot[] = [
  [0, [-6.4, -0.6, 12.6], [-7.2, -1.4, 5]],
  [2.4, [-6.2, 0.9, 11.6], [-6.4, -1.6, 5]],
  [6, [-1.6, 1.3, 12.0], [-2.3, -1.4, 5]],
  [FINISH - 0.7, [1.0, 0.6, 10.9], [0.9, -1.3, 5]],
  [FINISH + 0.5, [1.4, 0.6, 10.6], [0.9, -1.2, 5]],
  [TITLE, [1.9, 1.2, 15.2], [2.8, -0.1, 3]],
  [14, [2.2, 1.3, 15.6], [3.0, 0.0, 3]],
]
const NARROW: Shot[] = [
  [0, [-7.6, 0.3, 17], [-7.8, -1, 5]],
  [2.4, [-7, 1.4, 16], [-7, -1.1, 5]],
  [6, [-3, 1.8, 16.6], [-3, -1, 5]],
  [FINISH - 0.7, [0.8, 0, 14.4], [0.6, -0.9, 5]],
  [FINISH + 0.5, [1.2, 0, 13.6], [1.1, -0.8, 5]],
  [TITLE, [0, 2.2, 22.5], [0, 0.8, 3]],
  [14, [0, 2.3, 23], [0, 0.9, 3]],
]

function Scene(p: SceneProps) {
  const { time } = p
  const live = useMemo(() => newLive(), [])
  const g = useMemo(() => ({ boats: TEAMS.map((b) => boat(b.hull, b.trim)), oar: oar(), zong: zongzi() }), [])
  const stroke = (t: number) => (t / c.beat) * Math.PI
  return (
    <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg="#7fb4d8" live={live} light={() => ({ day: 1 })}>
      <Cottages time={time} on={() => 0} spots={[{ x: -7.2, z: -1.6, r: 0.25 }, { x: -2.6, z: -2.2, r: 0.05, s: 1.1 }, { x: 2.6, z: -1.8, r: -0.1 }]} />
      {TEAMS.map((team, i) => (
        <group key={i}>
          <Move time={time} f={(o, t) => { o.position.set(run(t, i), SEA + 0.04 + Math.sin(t * 2.1 + i) * 0.05, Z[i]); o.rotation.set(Math.sin(t * 1.7 + i) * 0.03, 0, Math.sin(stroke(t)) * 0.02 + 0.01) }}>
            <mesh geometry={g.boats[i]}>
              <Clay rough={0.45} />
            </mesh>
            <Swarm
              time={time}
              geo={g.oar}
              count={12}
              place={(d, n, t) => {
                const s = n % 2 ? 1 : -1
                const rest = smooth(c.span(t, FINISH, FINISH + 0.6))
                d.position.set(-1.3 + Math.floor(n / 2) * 0.38, 0.42, s * 0.3)
                d.rotation.set(-s * (0.62 + rest * 0.7), 0, Math.sin(stroke(t)) * 0.6 * (1 - rest))
              }}
            >
              <Clay />
            </Swarm>
          </Move>
          {team.crew.map((id, n) => (
            <Actor
              key={id}
              id={id}
              time={time}
              beat={c.beat}
              move={(o, t) => {
                o.visible = true
                const won = i === 0 ? smooth(c.span(t, FINISH + 0.4, FINISH + 0.8)) : 0
                const hop = won * Math.abs(Math.sin(stroke(t))) * 0.22
                // the drummer sits by the bow and beats; the other keeps time in the stern
                const beat = Math.max(0, Math.sin(stroke(t) * 2)) * (1 - won)
                o.position.set(run(t, i) + (n ? -1.75 : 1.9), SEA + 0.72 + hop - (n ? 0 : beat * 0.05), Z[i] + 0.02)
                o.scale.setScalar(0.34)
                const camYaw = n ? 0.55 : -0.5
                o.rotation.set(n ? Math.sin(stroke(t)) * 0.12 : beat * 0.25, camYaw * (1 - won * 0.7), (i ? 0.1 : 0) * smooth(c.span(t, FINISH + 0.5, FINISH + 1)) * Math.sin(t * 3))
              }}
            />
          ))}
          {/* spray from bow and oars */}
          <Swarm
            time={time}
            geo={sphere}
            count={46}
            place={(d, n, t) => {
              const life = 0.55
              const u = ((t / life + n * 0.618) % 1)
              const born = t - u * life
              const bow = n < 18
              const s = n % 2 ? 1 : -1
              const x0 = run(born, i) + (bow ? 2.1 : -1.3 + (n % 6) * 0.38)
              d.position.set(x0 - u * 0.4, SEA + 0.05 + (bow ? 1.3 : 0.9) * u - 1.7 * u * u, Z[i] + s * ((bow ? 0.12 : 0.66) + u * 0.3))
              d.scale.setScalar(born < c.at(FINISH) && born > 0 ? 0.045 * (1 - u) + 0.012 : 0)
            }}
          >
            <meshBasicMaterial color="#f2fbff" />
          </Swarm>
        </group>
      ))}
      {/* finish line: two poles, a red rope and the prize */}
      {[Z[0] + 0.6, Z[1] - 1.1].map((z) => (
        <mesh key={z} position={[LINE, SEA + 1.3, z]}>
          <cylinderGeometry args={[0.035, 0.045, 2.9, 10]} />
          <meshStandardMaterial color="#c8262c" />
        </mesh>
      ))}
      <mesh position={[LINE, SEA + 2.7, (Z[0] + Z[1]) / 2 - 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, Z[0] - Z[1] + 1.7, 8]} />
        <meshStandardMaterial color="#ffd27a" />
      </mesh>
      <Swarm
        time={time}
        geo={g.zong}
        count={14}
        place={(d, i, t) => {
          // they drop into the winners' boat
          const z = Z[1] - 0.95 + (i / 13) * (Z[0] - Z[1] + 1.4)
          const k = outBounce(c.span(t, FINISH + 0.35 + i * 0.05, FINISH + 1.1 + i * 0.05))
          const x = run(t, 0) - 1.1 + (i % 7) * 0.33
          d.position.set(THREE.MathUtils.lerp(LINE, x, clamp01(k * 1.4)), THREE.MathUtils.lerp(SEA + 2.4, SEA + 0.36 + Math.floor(i / 7) * 0.2, k), THREE.MathUtils.lerp(z, Z[0] + (i % 2 ? 0.08 : -0.08), clamp01(k * 1.4)))
          d.rotation.set(0.4 + i, i * 1.3 + k * 4, Math.sin(t * 2 + i) * 0.1)
          d.scale.setScalar(0.72 + k * 0.3)
        }}
      >
        <Clay rough={0.7} />
      </Swarm>
      {/* gulls */}
      {[0, 1, 2].map((i) => (
        <Move key={i} time={time} f={(o, t) => { const a = t * 0.35 + i * 2.1; o.position.set(-1 + Math.cos(a) * (4 + i), 1.8 + i * 0.5 + Math.sin(t + i) * 0.2, -1 + Math.sin(a) * 3); o.rotation.y = -a + Math.PI }}>
          {[1, -1].map((s) => (
            <mesh key={s} position={[0, 0, s * 0.16]} rotation={[s * 0.35, 0, 0]}>
              <boxGeometry args={[0.1, 0.012, 0.34]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          ))}
        </Move>
      ))}
      <mesh position={[0, GROUND - 0.2, 2.45]}>
        <boxGeometry args={[19, 0.05, 0.1]} />
        <meshStandardMaterial color="#8a7f70" />
      </mesh>
    </Stage>
  )
}

const show: Show = {
  Scene,
  score: () => new Tune({ bpm: 126, chords: 'G G C D G Em C D G G C D G G', from: 1, lead: 'both', drums: 'dtdtddtt', drumsFrom: 0, bells: [9, 11], melody: ['g5 . b5 . d6 . b5 .', 'a5 . b5 a5 g5 . e5 .', 'd5 . g5 . a5 . b5 .', 'd6 . b5 . a5 . . .', 'e5 . g5 . a5 . b5 .', 'd6 e6 d6 . b5 . a5 .', 'g5 a5 b5 . d6 . e6 .', 'g6 . . . d6 . e6 .', 'd6 . b5 . a5 . g5 .', 'a5 . b5 . d6 . e6 .', 'd6 . . . b5 . d6 .', 'g6 . . . . . . .'] }),
  titleAt: c.at(TITLE),
  duration: c.at(14.4),
  camera: { position: [-6.4, -0.6, 12.6], fov: 40 },
  title: { en: 'Happy Dragon Boat Day', zh: '端午安康' },
  sub: { en: 'The zongzi are for everyone — from M2', zh: '粽子人人有份 —— M2' },
  captions: [
    [c.at(0.4), { en: 'Out here the dragon boats race on the open sea', zh: '在福建海边，龙舟直接划进海里' }],
    [c.at(3.6), { en: 'So the tide and the wind get a say too', zh: '划得快不快，还要问问潮水和风' }],
    [c.at(FINISH - 0.1), { en: 'Rabbit wins. By an ear.', zh: '兔队赢了，赢在耳朵长' }],
    [c.at(TITLE), null],
  ],
  sky: '#6fa8cf',
  glow: 'rgba(20, 90, 70, 0.8)',
}
export default show
