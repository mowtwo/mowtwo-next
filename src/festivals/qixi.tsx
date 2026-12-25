// oxlint-disable react/only-export-components
import { useMemo } from 'react'
import * as THREE from 'three'
import type { Show } from '../eggs/EggPlayer'
import { rng } from '../eggs/parts'
import { clamp01, outBack, smooth } from '../eggs/timing'
import { Clay, clock, Cottages, Glow, GROUND, Lamp, Move, newLive, type SceneProps, type Shot, speck, sphere, Stage, Swarm, useNarrow } from '../island/kit'
import { Tune } from '../island/tune'
import { Actor } from '../robot/Actor'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { put } from '../zodiac/build'

/** Qixi in Fuzhou turned into a neighbours' day: every house cooks broad beans and gives them away. */
const c = clock(88)
const BRIDGE = 3
const BEANS = 5
const FINAL = 8.6
const N = 190

const bean = () => mergeGeometries([put(sphere, '#a9b45a', [0, 0, 0], [0.13, 0.095, 0.05]), put(sphere, '#a9b45a', [0.04, -0.035, 0], [0.085, 0.07, 0.048]), put(sphere, '#2c2418', [-0.06, -0.085, 0], [0.045, 0.014, 0.024], [0, 0, -0.3])])
const pot = () => mergeGeometries([put(new THREE.CylinderGeometry(0.26, 0.2, 0.2, 28, 1, true), '#8a4a2c'), put(new THREE.TorusGeometry(0.26, 0.025, 8, 32), '#a85c38', [0, 0.1, 0], 1, [Math.PI / 2, 0, 0]), ...Array.from({ length: 14 }, (_, i) => put(sphere, i % 3 ? '#a9b45a' : '#c2c86e', [Math.cos(i * 2.4) * 0.04 * Math.sqrt(i) * 1.3, 0.08 + (i % 3) * 0.015, Math.sin(i * 2.4) * 0.04 * Math.sqrt(i) * 1.3], [0.075, 0.045, 0.05], [0, i, 0]))])

const WIDE: Shot[] = [
  [0, [-1.8, 0.2, 7.4], [-2.6, 0.2, -2]],
  [2.6, [0, 0.3, 10.4], [0, 0.3, -2]],
  [BEANS, [0, 0.4, 10.2], [0, 0.35, -2]],
  [7.4, [0.4, 0.4, 10.2], [0.4, 0.35, -2]],
  [FINAL, [1.5, 0.3, 13.0], [2.3, 0.9, -2]],
  [11.4, [1.8, 0.4, 13.6], [2.5, 1.0, -2]],
]
const NARROW: Shot[] = [
  [0, [-0.6, 0.4, 12], [-0.8, 0.4, -2]],
  [2.6, [0, 0.6, 14], [0, 1.0, -2]],
  [BEANS, [0, 0.7, 13.6], [0, 1.0, -2]],
  [FINAL, [0, 0.7, 16.4], [0, 1.6, -2]],
  [11.4, [0, 0.8, 16.8], [0, 1.7, -2]],
]

function Scene(p: SceneProps) {
  const { time } = p
  const narrow = useNarrow()
  const live = useMemo(() => newLive(), [])
  const g = useMemo(() => ({ bean: bean(), pot: pot() }), [])
  const stars = useMemo(() => { const r = rng(77); return Array.from({ length: N }, () => [r(), r(), r(), r()]) }, [])
  const milky = useMemo(() => { const r = rng(5); return Array.from({ length: 420 }, () => { const u = r(); const w = (r() + r() + r() - 1.5) * 3.4; return [-20 + u * 40 + w * 0.3, 3 + u * 11 + w, -30 - r() * 4, 0.02 + Math.pow(r(), 4) * 0.075, r()] }) }, [])
  const hx = narrow ? 1.95 : 3.7
  const hs = narrow ? 0.72 : 1
  const roof = GROUND + 2.95 * hs
  const z = -2.2
  /** the bridge: a point u along it */
  const arch = (u: number, out: THREE.Object3D) => out.position.set(THREE.MathUtils.lerp(-hx, hx, u) * 0.8, roof + 0.25 + Math.sin(u * Math.PI) * (narrow ? 1.0 : 1.35), z)
  const hop = (t: number, a: number, b: number) => { const k = c.span(t, a, b); return k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0 }
  return (
    <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg="#050720" live={live} light={() => ({ warm: 0.45 })}>
      <Cottages time={time} on={() => 1} spots={[{ x: -hx, z: z + 1.1, r: 0.12, s: hs }, { x: hx, z: z + 1.1, r: -0.12, s: hs }]} />
      <Swarm time={time} geo={speck} count={420} colors place={(d, i, t, col) => { const [x, y, zz, s, h] = milky[i]; d.position.set(x, y, zz); d.scale.setScalar(s * (0.75 + 0.25 * Math.sin(t * (1 + h * 3) + i))); col.setHSL(0.55 + h * 0.25, 0.6, 0.75) }}>
        <meshBasicMaterial toneMapped={false} />
      </Swarm>
      {/* stars come down and hold hands */}
      <Swarm
        time={time}
        geo={speck}
        count={N}
        colors
        place={(d, i, t, col) => {
          const [a, b, e, f] = stars[i]
          const u = i / (N - 1)
          const k = smooth(c.span(t, BRIDGE - 0.6 + Math.abs(u - 0.5) * -1.6 + 0.8 + a * 0.3, BRIDGE + 0.9 + a * 0.5))
          arch(u, d)
          d.position.y += (b - 0.5) * 0.22
          d.position.z += (e - 0.5) * 0.7
          d.position.lerp(V.set((a - 0.5) * 26, 5 + b * 9, -24), 1 - k)
          d.scale.setScalar((0.028 + f * 0.034) * (0.8 + 0.3 * Math.sin(t * 3 + i * 1.7)))
          col.setRGB(0.45 + f * 0.8, 0.6 + f * 0.2, 1.5 - f * 0.5)
        }}
      >
        <meshBasicMaterial toneMapped={false} />
      </Swarm>
      {/* broad beans roll across it, both ways */}
      <Swarm
        time={time}
        geo={g.bean}
        count={18}
        place={(d, i, t) => {
          const back = i % 2 === 1
          const start = BEANS + Math.floor(i / 2) * 0.32 + (back ? 0.9 : 0)
          const k = c.span(t, start, start + 1.5)
          arch(back ? 1 - k : k, d)
          d.position.y += 0.16 + Math.abs(Math.sin(k * Math.PI * 7)) * 0.13
          d.position.z += back ? -0.13 : 0.13
          d.rotation.z = (back ? 1 : -1) * k * 16
          d.scale.setScalar(k > 0 && k < 1 ? 1.15 : 0)
        }}
      >
        <Clay rough={0.4} />
      </Swarm>
      {[-1, 1].map((s) => (
        <Move key={s} time={time} f={(o, t) => { o.position.set(s * hx * (narrow ? 0.62 : 0.88), roof + 0.28, z + 0.72); o.rotation.z = Math.sin(t * 9) * 0.04 * clamp01(t - c.at(BEANS)) }}>
          <mesh geometry={g.pot} scale={hs}>
            <Clay />
          </mesh>
        </Move>
      ))}
      {(['cat', 'rabbit'] as const).map((id, i) => (
        <Actor
          key={id}
          id={id}
          time={time}
          beat={c.beat}
          move={(o, t) => {
            const s = i ? 1 : -1
            o.visible = true
            // at the end both walk out to the middle
            const meet = smooth(c.span(t, 7, FINAL - 0.1))
            const u = i ? 1 - meet * 0.41 : meet * 0.41
            arch(u, o)
            const home = narrow ? 0.98 : 1.2
            o.position.x = THREE.MathUtils.lerp(s * hx * home, o.position.x, meet)
            o.position.y += 0.3 * hs + 0.04 + Math.abs(Math.sin(meet * Math.PI * 5)) * 0.12 + hop(t, 4.6, 5) * 0.2
            o.scale.setScalar(narrow ? 0.34 : 0.42)
            o.rotation.set(-0.1 * (1 - meet) + 0.02, THREE.MathUtils.lerp(-s * 0.75, -s * 0.42, meet), Math.sin(t * 1.2 + i) * 0.04)
          }}
        />
      ))}
      {(['m2', 'tiger'] as const).map((id, i) => (
        <Actor
          key={id}
          id={id}
          time={time}
          beat={c.beat}
          move={(o, t) => {
            const k = outBack(c.span(t, 1.2 + i * 0.3, 2.2 + i * 0.3))
            o.visible = k > 0
            o.position.set((i ? 0.85 : -0.8) * (narrow ? 0.72 : 1), GROUND + 0.62 + Math.sin(t * 1.7 + i) * 0.04 + hop(t, BEANS + 0.8 + i * 0.4, BEANS + 1.2 + i * 0.4) * 0.3 - (1 - k) * 2, narrow ? 1.4 : 1.2)
            o.scale.setScalar(narrow ? 0.4 : 0.46)
            const look = smooth(c.span(t, BRIDGE - 0.4, BRIDGE + 0.4)) * (1 - smooth(c.span(t, FINAL, FINAL + 0.6)))
            o.rotation.set(-0.34 * look, (i ? -0.25 : 0.25) * (1 - look), 0)
          }}
        />
      ))}
      <Swarm
        time={time}
        geo={sphere}
        count={26}
        place={(d, i, t) => {
          // fireflies by the wall
          d.position.set(Math.sin(i * 7.7 + t * 0.2) * (narrow ? 2.4 : 5.4), GROUND + 0.4 + (i % 5) * 0.24 + Math.sin(t * 0.9 + i) * 0.2, 0.6 + Math.cos(i * 3.1 + t * 0.3) * 1.3)
          d.scale.setScalar(0.016 * Math.max(0, Math.sin(t * 1.4 + i * 2.2)))
        }}
      >
        <Glow color={[1.7, 2.2, 0.5]} />
      </Swarm>
      <Lamp time={time} at={[0, 1.8, 2.4]} color="#b8c4ff" power={(t) => 5 + 9 * smooth(c.span(t, BRIDGE, BRIDGE + 1))} />
      <Lamp time={time} at={[0, -0.6, 4]} color="#ffb27a" power={() => 8} />
    </Stage>
  )
}
const V = new THREE.Vector3()

const show: Show = {
  Scene,
  score: () => new Tune({ bpm: 88, chords: 'F Am Dm C F C Bb C F Dm C F', from: 1, lead: 'box', drums: '..s...s.', drumsFrom: 3, bells: [8.6], melody: ['c5 . f5 . a5 . g5 .', 'f5 . . . d5 . . .', 'c5 . f5 . g5 . a5 .', 'c6 . . . a5 . . .', 'c6 . d6 . c6 . a5 .', 'g5 . a5 . f5 . d5 .', 'c5 . d5 . f5 . g5 .', 'a5 . . . c6 . . .', 'd6 . c6 . a5 . g5 .', 'f5 . . . . . . .'] }),
  titleAt: c.at(FINAL),
  duration: c.at(11.8),
  camera: { position: [-1.8, 0.2, 7.4], fov: 40 },
  title: { en: 'Happy Qixi', zh: '七夕快乐' },
  sub: { en: 'Here, have some beans — from M2', zh: '来，吃颗豆子 —— M2' },
  captions: [
    [c.at(0.5), { en: 'In Fuzhou, Qixi is also a day for neighbours', zh: '福州人的七夕，也是邻里的节日' }],
    [c.at(BRIDGE - 0.2), { en: 'However far apart, there is a bridge tonight', zh: '住得再远，今晚也有一座桥' }],
    [c.at(BEANS), { en: 'Every house cooks broad beans and sends them round', zh: '家家煮蚕豆，你送我，我送你' }],
    [c.at(FINAL), null],
  ],
  sky: '#050720',
  glow: 'rgba(130, 140, 255, 0.75)',
}
export default show
