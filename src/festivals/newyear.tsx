// oxlint-disable react/only-export-components
import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Show } from '../eggs/EggPlayer'
import { softDot, type Time } from '../eggs/parts'
import { outBounce, smooth } from '../eggs/timing'
import { clock, Glow, GROUND, Lamp, Move, newLive, SEA, type SceneProps, type Shot, speck, sphere, Stage, Swarm, useNarrow } from '../island/kit'
import { Tune } from '../island/tune'
import { Actor } from '../robot/Actor'
import type { SkinId } from '../robot/ids'
import { festivalYear } from '../zodiac/years'

/** New Year on the quay: the last digit rolls over, and the first sun comes up out of the sea. */
const c = clock(96)
const FLIP = 4
const RISE = 4.4
const FINAL = 8
const YEAR = festivalYear()

const face = (s: string) => {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 256
  const x = cv.getContext('2d')!
  x.fillStyle = '#c8262c'
  x.fillRect(0, 0, 256, 256)
  x.fillStyle = '#ffe2a0'
  x.font = '800 190px "JetBrains Mono", ui-monospace, monospace'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText(s, 128, 142)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function Digit({ from, to, i, time, narrow }: { from: string; to: string; i: number; time: Time; narrow: boolean }) {
  const geo = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 4, 0.07), [])
  // box faces: +x -x +y -y +z -z. Rolling forward brings the top face to the front.
  const maps = useMemo(() => { const a = face(from); const b = face(to); return [a, a, b, a, a, a] }, [from, to])
  const s = narrow ? 0.62 : 0.82
  const changes = from !== to
  return (
    <Move
      time={time}
      f={(o, t) => {
        const k = changes ? c.span(t, FLIP - 0.12 * (3 - i), FLIP + 0.3 - 0.12 * (3 - i)) : 0
        const count = [1, 2, 3].reduce((a, b) => a + Math.exp(-Math.abs(t - c.at(b)) * 14), 0)
        o.position.set((i - 1.5) * s * 1.1, GROUND + s / 2 + Math.sin(k * Math.PI) * 0.9 + count * 0.12 + (t > c.at(FLIP + 0.3) ? Math.abs(Math.sin((t / c.beat / 2 + i * 0.25) * Math.PI)) * 0.1 : 0), 1.75)
        o.rotation.x = outBounce(k) * (Math.PI / 2)
        o.scale.setScalar(s)
      }}
    >
      <mesh geometry={geo}>
        {maps.map((m, n) => (
          <meshPhysicalMaterial key={n} attach={`material-${n}`} map={m} roughness={0.35} clearcoat={0.5} emissive="#ffffff" emissiveMap={m} emissiveIntensity={0.18} />
        ))}
      </mesh>
    </Move>
  )
}

const WIDE: Shot[] = [
  [0, [0.8, -0.9, 7.4], [0, -0.9, 0]],
  [FLIP, [0, -0.7, 6.8], [0, -0.8, 0]],
  [5.6, [0, -0.2, 8.6], [0, 0, -2]],
  [FINAL, [1.6, -0.2, 11.6], [2.4, 0.3, -2]],
  [10.6, [1.8, -0.1, 12], [2.5, 0.35, -2]],
]
const NARROW: Shot[] = [
  [0, [0.2, -0.5, 10.6], [0, -0.5, 0]],
  [FLIP, [0, -0.4, 10.2], [0, -0.4, 0]],
  [5.6, [0, 0, 12], [0, 0.4, -2]],
  [FINAL, [0, 0.2, 14.4], [0, 1.2, -2]],
  [10.6, [0, 0.3, 14.8], [0, 1.3, -2]],
]
const CREW: { id: SkinId; x: number; s: number }[] = [
  { id: 'cat', x: -1.9, s: 0.44 },
  { id: 'rabbit', x: -0.72, s: 0.4 },
  { id: 'm2', x: 0.66, s: 0.5 },
  { id: 'tiger', x: 1.95, s: 0.44 },
]

function Scene(p: SceneProps) {
  const { time } = p
  const narrow = useNarrow()
  const live = useMemo(() => newLive(), [])
  const dot = useMemo(() => softDot(), [])
  const rise = (t: number) => smooth(c.span(t, RISE, FINAL + 0.6))
  const [a, b] = [String(YEAR - 1), String(YEAR)]
  return (
    <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg="#04071a" live={live} light={(t) => ({ warm: 0.35 * (1 - rise(t)), day: rise(t) * 0.42, dawn: smooth(c.span(t, FLIP, RISE + 1.6)) * 0.95 })}>
      {/* the sun */}
      <Move time={time} f={(o, t) => { o.visible = t > c.at(FLIP); o.position.set(narrow ? 0 : -0.75, SEA - 2.6 + rise(t) * (narrow ? 7.6 : 6.8), -34) }}>
        <sprite scale={26} renderOrder={-1}>
          <spriteMaterial map={dot} color="#ff8a3a" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <mesh>
          <circleGeometry args={[2.3, 48]} />
          <meshBasicMaterial color={[2.6, 1.15, 0.42]} toneMapped={false} />
        </mesh>
      </Move>
      {[0, 1, 2, 3].map((i) => (
        <Digit key={i} from={a[i]} to={b[i]} i={i} time={time} narrow={narrow} />
      ))}
      {CREW.map((q, i) => (
        <Actor
          key={q.id}
          id={q.id}
          time={time}
          beat={c.beat}
          move={(o, t) => {
            o.visible = true
            const party = t > c.at(FLIP + 0.2) && t < c.at(5.4) ? Math.abs(Math.sin((t / c.beat / 2 + i * 0.25) * Math.PI)) * 0.4 : 0
            const x = narrow ? q.x * 0.68 : q.x
            const s = q.s * (narrow ? 0.86 : 1)
            // phones: two of them stand on the numbers
            o.position.set(x, GROUND + s * 1.3 + (narrow ? 0.62 : 0.55) + Math.sin(t * 1.5 + i) * 0.03 + party, 0.35)
            o.scale.setScalar(s)
            // everyone turns to the sun, then back to you
            const turn = smooth(c.span(t, 5.4, 6)) * (1 - smooth(c.span(t, FINAL - 0.6, FINAL)))
            o.rotation.set(-0.1 * turn, (i < 2 ? 1 : -1) * turn * 2.5, Math.sin((t / c.beat) * Math.PI) * 0.03)
          }}
        />
      ))}
      {/* paper streamers at midnight */}
      <Swarm
        time={time}
        geo={CONFETTI}
        count={150}
        colors
        place={(d, i, t, col) => {
          const age = t - c.at(FLIP + 0.2)
          const s = i % 2 ? 1 : -1
          const v = 1.4 + ((i * 53) % 100) / 28
          const drag = 1 - Math.exp(-age * 1.5)
          d.position.set(s * (narrow ? 2 : 3.6) - s * drag * v * 1.1, GROUND + 0.2 + drag * (3.4 + ((i * 29) % 100) / 45) - age * 0.62, 0.9 + Math.sin(i * 3.3) * 1.1)
          d.rotation.set(t * 4 + i, t * 3 + i * 2, i)
          d.scale.setScalar(age > 0 && d.position.y > GROUND - 0.1 ? 1 : 0)
          col.set(['#ffd27a', '#ff5a5a', '#5fe6ff', '#b9ff8a', '#ff9ad0'][i % 5])
        }}
      >
        <meshStandardMaterial side={THREE.DoubleSide} roughness={0.5} />
      </Swarm>
      <Swarm time={time} geo={speck} count={70} place={(d, i, t) => { d.position.set(Math.sin(i * 7.1) * 3.2 * (0.4 + rise(t)), SEA + 0.05, -8 - ((i * 13) % 70) * 0.3); d.scale.set(0.16, 0.012, 0.03).multiplyScalar(rise(t) * Math.max(0, Math.sin(t * 3 + i * 2.3)) + 1e-4) }}>
        <Glow color={[2.6, 1.3, 0.5]} />
      </Swarm>
      <Lamp time={time} at={[1.5, 1.6, 5]} color="#ffd8b0" power={() => 13} />
      <Lamp time={time} at={[0, 1.5, -3]} color="#ff9a4a" power={(t) => rise(t) * 26} />
      <mesh geometry={sphere} scale={1e-4} />
    </Stage>
  )
}
const CONFETTI = new THREE.PlaneGeometry(0.07, 0.13)

const show: Show = {
  Scene,
  score: () => new Tune({ bpm: 96, chords: 'G G Em D C G Am D G C G', from: 1, lead: 'both', drums: 'd.s.t.s.', drumsFrom: 4, bells: [1, 2, 3, 4, 8], melody: ['d5 . . . . . . .', 'g5 . . . . . . .', 'a5 . . . b5 . . .', 'd6 . b5 . g5 . b5 .', 'c6 . b5 . g5 . . .', 'e5 . g5 . a5 . c6 .', 'b5 . a5 . d6 . . .', 'd6 . e6 . g6 . d6 .', 'e6 . c6 . d6 . b5 .', 'g5 . . . . . . .'] }),
  titleAt: c.at(FINAL),
  duration: c.at(11.2),
  camera: { position: [0.8, -0.9, 7.4], fov: 40 },
  title: { en: 'Happy New Year', zh: '元旦快乐' },
  sub: { en: `Hello, ${YEAR} — from M2`, zh: `你好，${YEAR} —— M2` },
  captions: [
    [c.at(0.3), { en: 'The last seconds of the old year', zh: '旧年的最后几秒' }],
    [c.at(1), { en: 'Three', zh: '三' }],
    [c.at(2), { en: 'Two', zh: '二' }],
    [c.at(3), { en: 'One', zh: '一' }],
    [c.at(FLIP), { en: `${YEAR}!`, zh: `${YEAR}！` }],
    [c.at(5.5), { en: 'And here, it comes up out of the sea', zh: '海岛的新年，从海上升起来' }],
    [c.at(FINAL), null],
  ],
  sky: '#04071a',
  glow: 'rgba(255, 140, 60, 0.75)',
}
export default show
