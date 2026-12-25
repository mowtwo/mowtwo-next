// oxlint-disable react/only-export-components, react/immutability -- three.js objects are moved in place
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Show } from '../eggs/EggPlayer'
import type { Time } from '../eggs/parts'
import { outBack, smooth } from '../eggs/timing'
import { clock, Cottages, GROUND, Lamp, newLive, type SceneProps, type Shot, Stage, Swarm, speck, useNarrow } from '../island/kit'
import { Tune } from '../island/tune'
import type { SkinId } from '../robot/ids'
import { useRobot } from '../robot/Robot'
import { EXPLODE, skins } from '../robot/skins'

/** April Fools: the robots take themselves apart for an update and come back slightly wrong. */
const c = clock(118)
const APART = 2.6
const SWAP = 4.6
const DONE = 6
const PANIC = 7.2
const FINAL = 9

const LINE: { id: SkinId; wear: SkinId; at: number }[] = [
  { id: 'cat', wear: 'tiger', at: 0 },
  { id: 'm2', wear: 'rabbit', at: 1 },
  { id: 'tiger', wear: 'm2', at: 2 },
  { id: 'rabbit', wear: 'cat', at: 3 },
]

type Home = { o: THREE.Object3D; p: THREE.Vector3; r: THREE.Euler; out: number[]; n: number }
const homes = (model: THREE.Group, wear: SkinId): Home[] => {
  const outs = Object.fromEntries(skins()[wear].extras.map((e) => [e.name, e.out]))
  const list: Home[] = []
  model.traverse((o) => (o as THREE.Mesh).isMesh && list.push({ o, p: o.position.clone(), r: o.rotation.clone(), out: outs[o.name] ?? EXPLODE[o.name] ?? [0, 0, 0], n: list.length }))
  return list
}

function Patient({ id, wear, i, time, narrow }: { id: SkinId; wear: SkinId; i: number; time: Time; narrow: boolean }) {
  const root = useRef<THREE.Group>(null)
  const before = useRobot(id)
  const after = useRobot(id, wear)
  const sets = useMemo(() => [homes(before.model, id), homes(after.model, wear)], [before, after, id, wear])
  const mats = useRef([before.eyeMat, after.eyeMat])
  useFrame(() => {
    const g = root.current
    if (!g) return
    const t = time.current
    const apart = smooth(c.span(t, APART + i * 0.12, APART + 0.9 + i * 0.12)) * (1 - outBack(c.span(t, DONE - 0.9 + i * 0.12, DONE - 0.35 + i * 0.12)))
    const swapped = t > c.at(SWAP)
    before.model.visible = !swapped
    after.model.visible = swapped
    for (const h of sets[swapped ? 1 : 0]) {
      const [x, y, z] = h.out
      h.o.position.set(h.p.x + x * apart, h.p.y + y * apart * 0.9 + Math.sin(t * 2 + h.n) * 0.06 * apart, h.p.z + z * apart)
      h.o.rotation.set(h.r.x + Math.sin(t * 1.4 + h.n) * 0.6 * apart, h.r.y + Math.cos(t * 1.1 + h.n) * 0.8 * apart, h.r.z)
    }
    for (const m of mats.current) m.emissiveIntensity = 1.6 - apart * 1.3
    const x = narrow ? [-0.72, 0.72, 0.72, -0.72][i] : (i - 1.5) * 1.55
    const y = narrow ? (i === 0 || i === 1 ? 1.35 : -0.35) : 0
    const beat = Math.sin((t / c.beat) * Math.PI)
    // they notice: look at each other, freeze, then hop about
    const notice = smooth(c.span(t, DONE + 0.4, DONE + 0.7)) * (1 - smooth(c.span(t, PANIC, PANIC + 0.2)))
    const panic = t > c.at(PANIC) ? 1 : 0
    const s = narrow ? 0.5 : 0.62
    g.position.set(x, GROUND + 1.25 + y + Math.sin(t * 1.6 + i) * 0.04 + panic * Math.abs(Math.sin((t / c.beat / 2 + i * 0.25) * Math.PI)) * 0.3, 0.6)
    g.scale.setScalar(s)
    // one of them came back upside down
    const flip = id === 'rabbit' ? smooth(c.span(t, DONE - 0.9, DONE - 0.3)) * Math.PI : 0
    g.rotation.set(0, (i % 2 ? -1 : 1) * notice * 0.85 + panic * Math.sin(t * 9 + i) * 0.25 + apart * Math.sin(t + i) * 0.3, beat * 0.04 + flip)
  })
  return (
    <group ref={root}>
      <primitive object={before.model} />
      <primitive object={after.model} />
    </group>
  )
}

const WIDE: Shot[] = [
  [0, [0, -0.7, 8.2], [0, -0.7, 0]],
  [APART, [0, -0.6, 7.6], [0, -0.7, 0]],
  [SWAP, [0.6, -0.2, 9], [0, -0.6, 0]],
  [DONE, [0, -0.7, 7.4], [0, -0.75, 0]],
  [PANIC, [0, -0.7, 7.2], [0, -0.7, 0]],
  [FINAL, [1.6, -0.3, 12.4], [2.4, 0, 0]],
  [11.5, [1.8, -0.2, 12.8], [2.5, 0, 0]],
]
const NARROW: Shot[] = [
  [0, [0, -0.2, 11.2], [0, -0.2, 0]],
  [SWAP, [0.3, 0.1, 12], [0, -0.1, 0]],
  [DONE, [0, -0.2, 11], [0, -0.2, 0]],
  [FINAL, [0, 0.2, 14], [0, 0.7, 0]],
  [11.5, [0, 0.3, 14.4], [0, 0.8, 0]],
]

function Scene(p: SceneProps) {
  const { time } = p
  const narrow = useNarrow()
  const live = useMemo(() => newLive(), [])
  return (
    <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg="#7fb4d8" live={live} light={() => ({ day: 0.92 })}>
      <Cottages time={time} on={() => 0} spots={[{ x: -5.6, z: -3.4, r: 0.35 }, { x: 14, z: -6, r: -0.45 }]} />
      {LINE.map((l, i) => (
        <Patient key={l.id} id={l.id} wear={l.wear} i={i} time={time} narrow={narrow} />
      ))}
      {/* the progress dots of a very reliable update */}
      <Swarm
        time={time}
        geo={speck}
        count={12}
        place={(d, i, t) => {
          const a = (i / 12) * Math.PI * 2 - t * 2.4
          const on = smooth(c.span(t, APART + 0.3, APART + 0.7)) * (1 - smooth(c.span(t, DONE - 0.5, DONE - 0.2)))
          d.position.set(Math.sin(a) * 0.34, (narrow ? 2.15 : 1.15) + Math.cos(a) * 0.34, 0.6)
          d.scale.setScalar(0.03 + 0.045 * (((i / 12 + 1) % 1)) * 1).multiplyScalar(on)
        }}
      >
        <meshBasicMaterial color="#ffffff" />
      </Swarm>
      <Lamp time={time} at={[2.5, 2.4, 5]} color="#fff0d8" power={() => 16} />
    </Stage>
  )
}

const show: Show = {
  Scene,
  score: () => new Tune({ bpm: 118, chords: 'C F G C Am F G G C F G C', from: 0, lead: 'pluck', drums: 't.st.ts.', drumsFrom: 0, bells: [6], melody: ['c5 . e5 . g5 . e5 .', 'f5 . a5 . g5 . . .', 'g5 f5 e5 d5 e5 . . .', 'c5 . . . . . . .', 'a4 . . a4 . . a4 .', 'f5 . . f5 . . f5 .', 'g5 . b5 . d6 . . .', 'd6 c6 b5 a5 g5 f5 e5 d5', 'c5 . g5 . e5 . c6 .', 'a5 . f5 . c6 . a5 .', 'g5 . b5 . d6 . b5 .', 'c6 . g5 . c6 . . .'] }),
  titleAt: c.at(FINAL),
  duration: c.at(12),
  camera: { position: [0, -0.7, 8.2], fov: 40 },
  title: { en: 'All systems normal', zh: '一切正常' },
  sub: { en: 'Happy April Fools — from M2', zh: '愚人节快乐 —— M2' },
  captions: [
    [c.at(0.6), { en: 'One moment. The robots have an update to install', zh: '稍等，机器人要装一个小更新' }],
    [c.at(APART + 0.5), { en: 'Updating… 99%', zh: '正在更新… 99%' }],
    [c.at(DONE - 0.2), { en: 'Update complete. Nothing has changed', zh: '更新完成，什么都没变' }],
    [c.at(PANIC), { en: 'Please do not look at your neighbour', zh: '请不要看旁边的人' }],
    [c.at(FINAL), null],
  ],
  sky: '#6fa8cf',
  glow: 'rgba(30, 80, 160, 0.8)',
}
export default show
