// oxlint-disable react/only-export-components
import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Show } from '../eggs/EggPlayer'
import { softDot, type Time } from '../eggs/parts'
import { clamp01, outBack, outBounce, smooth } from '../eggs/timing'
import { Clay, clock, Cottages, Glow, GROUND, Lamp, Moon, Move, newLive, SEA, SIDES, SIDES_NARROW, type SceneProps, type Shot, speck, sphere, Stage, Steam, Swarm, TAU, useNarrow } from '../island/kit'
import { Tune } from '../island/tune'
import { Actor } from '../robot/Actor'
import { Gemini } from '../robot/Gemini'
import type { SkinId } from '../robot/ids'
import { put } from '../zodiac/build'

/**
 * M2 has two birthdays, 9 June and the 15th of the fifth lunar month, and is a Gemini:
 * one head, two faces. The sun face has the first, the moon face the second (a 15th is
 * always a full moon). When both fall on one day, the two come apart and share it.
 */
type Kind = 'solar' | 'lunar' | 'both'
const c = clock(108)
const LAND = 1.6
const TURN = 3
const SPLIT = 3
const WISH = 9
const FINAL = 10.4

const TABLE = GROUND + 0.62
const TZ = 1.5

/** a tapered cake: two tiers, dripping icing, strawberries */
const cake = () => {
  const cyl = (r: number, h: number) => new THREE.CylinderGeometry(r, r, h, 48)
  const ring = (n: number, r: number, y: number, f: (a: number, i: number) => THREE.BufferGeometry[]) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i).map((g) => g.translate(Math.cos((i / n) * TAU) * r, y, Math.sin((i / n) * TAU) * r))).flat()
  const berry = () => [put(sphere, '#e8323c', [0, 0.045, 0], [0.05, 0.06, 0.05]), put(new THREE.ConeGeometry(0.035, 0.03, 6), '#4f9a3f', [0, 0.105, 0])]
  return mergeGeometries([
    put(cyl(0.66, 0.03), '#f2f5fb', [0, 0.015, 0]),
    put(cyl(0.54, 0.26), '#fff1dc', [0, 0.16, 0]), put(cyl(0.55, 0.05), '#ff9db0', [0, 0.29, 0]),
    put(cyl(0.36, 0.24), '#fff1dc', [0, 0.43, 0]), put(cyl(0.37, 0.05), '#ff9db0', [0, 0.55, 0]),
    ...ring(16, 0.535, 0.24, (_, i) => [put(sphere, '#ff9db0', [0, 0, 0], [0.05, 0.05 + (i % 3) * 0.022, 0.03])]),
    ...ring(11, 0.355, 0.5, (_, i) => [put(sphere, '#ff9db0', [0, 0, 0], [0.045, 0.045 + (i % 2) * 0.025, 0.03])]),
    ...ring(10, 0.43, 0.315, berry), ...ring(5, 0.2, 0.575, berry),
  ])
}
/** 6 is a tube with a loop; turned upside down it is the 9 */
const six = () => {
  const pts = [[0.1, 0.2], [0.02, 0.17], [-0.07, 0.07], [-0.105, -0.05], [-0.075, -0.15], [0, -0.19], [0.08, -0.15], [0.1, -0.07], [0.06, 0], [-0.02, 0.01], [-0.085, -0.04]]
  return put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))), 60, 0.032, 10), '#ffffff')
}
/** porcelain bowl, soup, a nest of noodles, greens */
const bowl = () => {
  const out = new THREE.LatheGeometry([[0, 0], [0.2, 0], [0.2, 0.05], [0.34, 0.12], [0.5, 0.3], [0.55, 0.42], [0.52, 0.42], [0.46, 0.3], [0.3, 0.14]].map(([x, y]) => new THREE.Vector2(x, y)), 48)
  const nest = Array.from({ length: 26 }, (_, i) => put(new THREE.TorusGeometry(0.1 + ((i * 37) % 23) / 85, 0.013, 6, 36), i % 3 ? '#fff0c4' : '#ffe6a6', [Math.sin(i * 2.4) * 0.08, 0.375 + (i % 5) * 0.012, Math.cos(i * 2.4) * 0.08], 1, [Math.PI / 2 + Math.sin(i * 1.7) * 0.14, Math.cos(i * 2.9) * 0.14, 0]))
  return mergeGeometries([
    put(out, '#f7fbff'), put(new THREE.TorusGeometry(0.535, 0.016, 8, 48), '#2f62c9', [0, 0.42, 0], 1, [Math.PI / 2, 0, 0]), put(new THREE.TorusGeometry(0.43, 0.01, 8, 48), '#2f62c9', [0, 0.2, 0], 1, [Math.PI / 2, 0, 0]),
    put(new THREE.CylinderGeometry(0.47, 0.47, 0.01, 40), '#d99a4a', [0, 0.355, 0]), ...nest,
    ...Array.from({ length: 16 }, (_, i) => put(new THREE.TorusGeometry(0.018, 0.007, 5, 10), '#4fa545', [Math.sin(i * 5.1) * 0.36, 0.415, Math.cos(i * 3.3) * 0.36], 1, [1.4, 0, i])),
  ])
}
const table = () => mergeGeometries([put(new THREE.CylinderGeometry(1, 1, 0.07, 64), '#a5673c', [0, -0.035, 0]), put(new THREE.TorusGeometry(1, 0.035, 8, 64), '#7d4a2a', [0, -0.035, 0], 1, [Math.PI / 2, 0, 0]), put(new THREE.CylinderGeometry(0.13, 0.3, 0.55, 20), '#7d4a2a', [0, -0.34, 0])])

const WIDE: Shot[] = [
  [0, [1.2, -0.3, 9.4], [0, -0.7, 0]],
  [LAND, [0.5, -0.5, 7.4], [0, -0.7, 0]],
  [5, [-0.7, -0.4, 6.7], [0, -0.75, 0]],
  [WISH - 0.4, [0, -0.55, 5.9], [0, -0.85, 0]],
  [FINAL, [1.6, -0.2, 10.2], [2.1, 0.15, -1]],
  [13.4, [1.8, -0.1, 10.6], [2.2, 0.2, -1]],
]
const NARROW: Shot[] = [
  [0, [0.6, 0.2, 14], [0, -0.2, 0]],
  [LAND, [0.3, -0.2, 11.6], [0, -0.4, 0]],
  [5, [-0.5, -0.1, 10.8], [0, -0.4, 0]],
  [WISH - 0.4, [0, -0.2, 10], [0, -0.5, 0]],
  [FINAL, [0, 0.2, 14], [0, 1, -1]],
  [13.4, [0, 0.3, 14.4], [0, 1.1, -1]],
]
const GUESTS: { id: SkinId; x: number; z: number; s: number }[] = [
  { id: 'cat', x: -1.62, z: 1.05, s: 0.42 },
  { id: 'rabbit', x: 1.6, z: 1.05, s: 0.38 },
  { id: 'm2', x: -2.62, z: 0.55, s: 0.44 },
  { id: 'tiger', x: 2.62, z: 0.55, s: 0.43 },
]

function Candle({ x, y, z, up, time }: { x: number; y: number; z: number; up: boolean; time: Time }) {
  const g = useMemo(() => six(), [])
  return (
    <group position={[x, y, z]}>
      <mesh geometry={g} rotation={[0, 0, up ? 0 : Math.PI]}>
        <meshPhysicalMaterial color={up ? '#ffb82e' : '#8f7bff'} roughness={0.35} clearcoat={0.5} />
      </mesh>
      <Move
        time={time}
        f={(o, t) => {
          const out = 1 - smooth(c.span(t, WISH, WISH + 0.12))
          o.position.set(up ? 0.1 : 0.02, 0.29, 0)
          o.scale.set(0.034, 0.075 * (1 + Math.sin(t * 17 + x * 9) * 0.12), 0.034).multiplyScalar(Math.max(1e-4, out))
        }}
      >
        <mesh geometry={sphere}>
          <Glow color={[3, 1.5, 0.45]} />
        </mesh>
      </Move>
    </group>
  )
}

function make(kind: Kind) {
  const sun = kind !== 'lunar'
  const moon = kind !== 'solar'
  const both = kind === 'both'
  return function Scene(p: SceneProps) {
    const { time } = p
    const narrow = useNarrow()
    const live = useMemo(() => newLive(), [])
    const g = useMemo(() => ({ cake: cake(), bowl: bowl(), table: table(), dot: softDot(), confetti: new THREE.PlaneGeometry(0.07, 0.13) }), [])
    const cx = both ? -0.42 : 0
    const bx = both ? 0.5 : 0
    const dish = both ? 0.74 : 1
    const party = (t: number) => t > c.at(WISH + 0.15)
    const hop = (t: number, i: number) => (party(t) ? Math.abs(Math.sin((t / c.beat / 2 + i * 0.25) * Math.PI)) * 0.26 : 0)
    const light = kind === 'solar' ? () => ({ day: 0.95, warm: 0.05 }) : kind === 'lunar' ? () => ({ warm: 0.55 }) : () => ({ dawn: 0.9, day: 0.16, warm: 0.4 })
    const head = 0.6
    return (
      <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg={kind === 'solar' ? '#7fb4d8' : '#04071a'} live={live} light={light}>
        <Cottages time={time} on={() => (kind === 'solar' ? 0 : 1)} spots={narrow ? SIDES_NARROW : SIDES} />
        {sun && (
          <Move time={time} f={(o, t) => o.position.set(narrow ? (both ? -3.4 : 2.6) : both ? -9 : -5.5, (both ? 1.4 : 7) + Math.sin(t * 0.2) * 0.2, -33)}>
            <sprite scale={both ? 17 : 13} renderOrder={-1}>
              <spriteMaterial map={g.dot} color={both ? '#ff8a3a' : '#fff0c0'} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
            <mesh>
              <circleGeometry args={[1.7, 48]} />
              <meshBasicMaterial color={both ? [2.6, 1.15, 0.42] : [2.4, 2, 1.2]} toneMapped={false} />
            </mesh>
          </Move>
        )}
        {moon && <Moon time={time} size={both ? 1.7 : 2.6} f={(o, t) => o.position.set(narrow ? (both ? 3.4 : 0) : both ? 4.3 : -4.2, SEA + (both ? 5.4 : 1 + smooth(c.span(t, 0, 5)) * 6.2), -32)} />}

        <mesh geometry={g.table} position={[0, TABLE, TZ]}>
          <Clay rough={0.5} />
        </mesh>
        {sun && (
          <group position={[cx, TABLE, TZ]} scale={dish * 0.86}>
            <mesh geometry={g.cake}>
              <Clay rough={0.45} />
            </mesh>
            <Candle x={-0.5} y={0.5} z={0.12} up time={time} />
            <Candle x={0.5} y={0.5} z={0.12} up={false} time={time} />
          </group>
        )}
        {moon && (
          <group position={[bx, TABLE, TZ]} scale={dish}>
            <mesh geometry={g.bowl}>
              <Clay rough={0.3} />
            </mesh>
            {/* 太平面: Fuzhou birthday noodles, always with two duck eggs */}
            {[0, 1].map((i) => (
              <Move key={i} time={time} f={(o, t) => { const k = c.span(t, 4 + i * 0.5, 4.5 + i * 0.5); o.visible = k > 0; o.position.set(i ? 0.17 : -0.15, 0.46 + (1 - outBounce(k)) * 2.6, 0.14); o.rotation.set(0.3, i, i ? -0.5 : 0.5) }}>
                <mesh geometry={sphere} scale={[0.12, 0.155, 0.12]}>
                  <meshPhysicalMaterial color="#fffdf6" roughness={0.3} clearcoat={0.6} />
                </mesh>
              </Move>
            ))}
            <Steam time={time} count={14} opacity={0.09} place={(d, i, t) => { const u = (t * 0.28 + i / 14) % 1; d.position.set(Math.sin(i * 2.3 + t * 0.7) * 0.2, 0.5 + u * 1.1, 0.1 + Math.cos(i * 1.9) * 0.14); d.scale.setScalar(0.12 + u * 0.24) }} />
          </group>
        )}

        <Gemini
          time={time}
          beat={c.beat}
          apart={(t) => (both ? smooth(c.span(t, SPLIT, SPLIT + 0.9)) : 0)}
          move={(o, t) => {
            const k = c.span(t, 0.7, LAND)
            const s = head * (narrow ? 0.94 : 1)
            o.visible = k > 0
            const sway = Math.sin(t * 1.5) * 0.03
            const nod = Math.sin(Math.PI * c.span(t, WISH - 0.35, WISH + 0.3))
            o.position.set(0, TABLE + s * 1.12 + (sun ? 0.3 : 0.16) + (1 - outBounce(k)) * 4.2 + sway + hop(t, 0) - nod * 0.06, 0.42 + nod * 0.16)
            o.scale.setScalar(s * (0.6 + 0.4 * outBack(k)))
            // the lunar one keeps the moon face to us; each shows the other face once, and dances round at the end
            const show = smooth(c.span(t, TURN, TURN + 0.6)) + smooth(c.span(t, TURN + 1.7, TURN + 2.3))
            const spin = smooth(c.span(t, WISH + 0.3, WISH + 1.3)) * 2
            const drop = (1 - smooth(k)) * 2
            o.rotation.set(nod * 0.28, both ? drop * Math.PI : ((kind === 'lunar' ? 1 : 0) + show + spin + drop) * Math.PI, Math.sin((t / c.beat) * (Math.PI / 2)) * 0.035)
          }}
          pose={(o, who, t, k) => {
            if (!both) return
            const s = who === 'sun' ? -1 : 1
            o.position.set(s * 0.88 * k, Math.sin(Math.PI * k) * 0.5, 0)
            o.rotation.y += -s * 0.16 * k 
            o.rotation.z = s * 0.09 * k * Math.sin((t / c.beat) * (Math.PI / 2))
            o.scale.setScalar(1 - 0.16 * k)
          }}
        />
        {GUESTS.map((q, i) => (
          <Actor
            key={q.id}
            id={q.id}
            time={time}
            beat={c.beat}
            move={(o, t) => {
              o.visible = true
              const s = q.s * (narrow ? 0.88 : 1)
              const side = Math.sign(q.x)
              // surprise: they jump when the head of the table drops in
              const start = Math.sin(Math.PI * c.span(t, LAND - 0.2, LAND + 0.25)) * 0.3
              o.position.set(q.x * (narrow ? 0.72 : 1), GROUND + s * 1.25 + (Math.abs(q.x) > 2 ? 0.42 : 0.2) + Math.sin(t * 1.5 + i) * 0.03 + start + hop(t, i + 1), q.z * (narrow && Math.abs(q.x) > 2 ? 0 : 1))
              o.scale.setScalar(s)
              const sing = t > c.at(2) && t < c.at(WISH) ? Math.sin((t / c.beat) * (Math.PI / 2) + i) * 0.09 : 0
              o.rotation.set(0.04, -side * (0.42 - 0.3 * smooth(c.span(t, WISH, WISH + 0.4))), sing)
            }}
          />
        ))}

        <Swarm
          time={time}
          geo={g.confetti}
          count={150}
          colors
          place={(d, i, t, col) => {
            const age = t - c.at(WISH + 0.15)
            const s = i % 2 ? 1 : -1
            const v = 1.4 + ((i * 53) % 100) / 28
            const drag = 1 - Math.exp(-age * 1.5)
            d.position.set(s * (narrow ? 2 : 3.6) - s * drag * v * 1.1, GROUND + 0.2 + drag * (3.4 + ((i * 29) % 100) / 45) - age * 0.62, 0.9 + Math.sin(i * 3.3) * 1.1)
            d.rotation.set(t * 4 + i, t * 3 + i * 2, i)
            d.scale.setScalar(age > 0 && d.position.y > GROUND - 0.1 ? 1 : 0)
            col.set(both ? ['#ffc93c', '#8f7bff'][i % 2] : (sun ? ['#ffc93c', '#ff8a2a', '#fff3d6', '#5fe6ff'] : ['#8f7bff', '#d9e0f5', '#5aa2ff', '#ffd27a'])[i % 4])
          }}
        >
          <meshStandardMaterial side={THREE.DoubleSide} roughness={0.5} />
        </Swarm>
        {/* the twins' own light: gold and silver motes that circle the head */}
        <Swarm
          time={time}
          geo={speck}
          count={40}
          colors
          place={(d, i, t, col) => {
            const a = t * (0.5 + (i % 5) * 0.07) + i * 2.4
            const r = 0.95 + (i % 7) * 0.11
            d.position.set(Math.cos(a) * r * (both ? 1.5 : 1), TABLE + 0.85 + Math.sin(a * 1.3 + i) * 0.55, 0.35 + Math.sin(a) * r * 0.6)
            d.scale.setScalar(0.017 * clamp01(c.span(t, LAND, LAND + 1)) * (0.6 + 0.4 * Math.sin(t * 4 + i * 2)))
            if (i % 2) col.setRGB(2.6, 1.6, 0.4)
            else col.setRGB(0.9, 1.2, 2.8)
          }}
        >
          <meshBasicMaterial toneMapped={false} />
        </Swarm>
        <Lamp time={time} at={[0, 1.7, 5]} color="#ffd8b0" power={() => (kind === 'solar' ? 9 : 17)} />
        <Lamp time={time} at={[cx, TABLE + 1.2, TZ + 0.6]} color="#ffb060" power={(t) => (sun ? 2.6 * (1 - smooth(c.span(t, WISH, WISH + 0.12))) * (1 + Math.sin(t * 17) * 0.07) : 1.4)} />
      </Stage>
    )
  }
}

const MELODY = ['. . . . . . c5 c5', 'd5 . c5 . f5 . e5 .', '. . . . . . c5 c5', 'd5 . c5 . g5 . f5 .', '. . . . . . c5 c5', 'c6 . a5 . f5 . e5 .', 'd5 . . . . . bb5 bb5', 'a5 . f5 . g5 . f5 .', 'f5 . . . c6 . a5 .', 'bb5 . d6 . c6 . a5 .', 'g5 . a5 . bb5 . g5 .', 'f5 . . . . . . .']
const show = (kind: Kind, title: Show['title'], sub: Show['sub'], captions: Show['captions'], sky: string, glow: string): Show => ({
  Scene: make(kind),
  // the birthday song everybody knows (public domain), after two bars of waiting
  score: () => new Tune({ bpm: 108, chords: 'F C F C F C F Bb F F Bb C F F', from: 1, lead: kind === 'lunar' ? 'pluck' : kind === 'solar' ? 'box' : 'both', drums: 'd.s.t.s.', drumsFrom: 9, bells: [WISH], melody: MELODY }),
  titleAt: c.at(FINAL),
  duration: c.at(13.8),
  camera: { position: [1.2, -0.3, 9.4], fov: 40 },
  title,
  sub,
  captions: [...captions!, [c.at(FINAL), null]],
  sky,
  glow,
})

export const solar = show(
  'solar',
  { en: 'My birthday', zh: '今天我生日' },
  { en: '9 June. The moon face has its own day — from M2', zh: '公历 6 月 9 日，农历生日还有一次 —— M2' },
  [
    [c.at(0.3), { en: 'Shh, somebody is about to arrive', zh: '嘘，寿星马上就到' }],
    [c.at(LAND), { en: '9 June: a Gemini', zh: '6 月 9 日，双子座' }],
    [c.at(TURN), { en: 'So of course there is another face round the back', zh: '所以转过去，还有另一张脸' }],
    [c.at(5.6), { en: 'Turn a 6 upside down and it is a 9. Same with me', zh: '6 倒过来是 9，我转过来是另一个我' }],
    [c.at(WISH - 0.8), { en: 'Make a wish', zh: '许个愿吧' }],
  ],
  '#6fa8cf',
  'rgba(200, 110, 10, 0.75)',
)
export const lunar = show(
  'lunar',
  { en: 'My birthday, by the moon', zh: '农历生日' },
  { en: 'The 15th of the fifth lunar month — from M2', zh: '农历五月十五，月亮也来了 —— M2' },
  [
    [c.at(0.3), { en: 'The 15th of the fifth lunar month: a full moon', zh: '农历五月十五，月亮正圆' }],
    [c.at(LAND), { en: 'Tonight it is the moon face at the table', zh: '今晚轮到月亮这张脸过生日' }],
    [c.at(TURN), { en: 'The sun face has had its cake already', zh: '太阳那张脸，公历已经过过了' }],
    [c.at(5.4), { en: 'Fuzhou birthday noodles always come with two duck eggs. One for each face', zh: '福州人过生日吃太平面，配两个鸭蛋，一脸一个' }],
    [c.at(WISH - 0.8), { en: 'Make a wish to the moon', zh: '对着月亮许个愿' }],
  ],
  '#04071a',
  'rgba(120, 110, 255, 0.75)',
)
export const both = show(
  'both',
  { en: 'Two birthdays, one day', zh: '双份生日快乐' },
  { en: 'Solar and lunar, celebrated together — from M2', zh: '公历农历同一天，两个合并过 —— M2' },
  [
    [c.at(0.3), { en: 'The sun is still here, and the moon is already up', zh: '太阳还没走，月亮已经来了' }],
    [c.at(LAND), { en: '9 June and the 15th of the fifth lunar month are the same day this year', zh: '今年 6 月 9 日，正好也是农历五月十五' }],
    [c.at(SPLIT), { en: 'One head is not enough for that', zh: '两个生日撞在一起，那就分成两个人过' }],
    [c.at(5.6), { en: 'It happens once in nineteen years', zh: '十九年才遇上一次' }],
    [c.at(WISH - 0.8), { en: 'Two wishes, then', zh: '所以可以许两个愿' }],
  ],
  '#1a1030',
  'rgba(255, 130, 60, 0.7)',
)
