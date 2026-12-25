// oxlint-disable react/only-export-components
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Show } from '../eggs/EggPlayer'
import type { Time } from '../eggs/parts'
import { clamp01, outBack, outBounce, smooth } from '../eggs/timing'
import { clock, Glow, GROUND, Lamp, Move, type SceneProps, type Shot, speck, Stage, Swarm, useNarrow } from '../island/kit'
import { Tune } from '../island/tune'
import { Actor } from '../robot/Actor'
import type { SkinId } from '../robot/ids'

/** 24 October, 10/24: ten powers of two add up to 1023. Somebody has to bring the last one. */
const c = clock(120)
const FIRST = 1
const ONE = 7.4 // the missing 1 lands
const FINAL = 9
const S = 0.86

const VALUES = [512, 256, 128, 64, 32, 16, 8, 4, 2, 1]
const COLORS = ['#0f5a4a', '#11705a', '#128a68', '#14a578', '#1fbf88', '#35d398', '#5be3ae', '#86efc4', '#b4f7da', '#e2fff2']
/** a pyramid: 4, 3, 2, 1 */
const SPOT = VALUES.map((_, i) => {
  let row = 0
  let k = i
  while (k >= 4 - row) k -= 4 - row++
  return { x: (k - (3 - row) / 2) * (S + 0.05), y: row * (S + 0.03) + S / 2 }
})
const dropAt = (i: number) => FIRST + i * 0.42

function label(text: string, fg: string, bg: string, wide = false) {
  const cv = document.createElement('canvas')
  cv.width = wide ? 768 : 256
  cv.height = 256
  const x = cv.getContext('2d')!
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  const draw = (s: string) => {
    x.clearRect(0, 0, cv.width, 256)
    if (bg) {
      x.fillStyle = bg
      x.fillRect(0, 0, cv.width, 256)
    }
    x.fillStyle = fg
    x.font = `800 ${wide ? 200 : s.length > 3 ? 96 : s.length > 2 ? 124 : 150}px "JetBrains Mono", ui-monospace, monospace`
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText(s, cv.width / 2, 138)
    tex.needsUpdate = true
  }
  draw(text)
  return { tex, draw }
}

function Block({ geo, value, color, time, f }: { geo: THREE.BufferGeometry; value: number; color: string; time: Time; f: (g: THREE.Group, t: number) => void }) {
  const dark = value < 32 || value > 1000
  const { tex } = useMemo(() => label(String(value), dark ? '#04140f' : '#dffff2', color), [value, dark, color])
  return (
    <Move time={time} f={f}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial map={tex} roughness={0.35} clearcoat={0.6} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.16} />
      </mesh>
    </Move>
  )
}

/** running total above the pile */
function Sum({ time, narrow }: { time: Time; narrow: boolean }) {
  const face = useMemo(() => label('0', '#5fffc0', '', true), [])
  const shown = useRef('0')
  const draw = useRef(face.draw)
  return (
    <Move
      time={time}
      f={(g, t) => {
        const n = VALUES.reduce((a, v, i) => a + (t > c.at(dropAt(i) + 0.25) ? v : 0), 0) + (t > c.at(ONE) ? 1 : 0)
        if (String(n) !== shown.current) draw.current((shown.current = String(n)))
        g.visible = t > c.at(FIRST)
        const done = smooth(c.span(t, ONE, ONE + 0.3))
        g.position.set(0, GROUND + (narrow ? 5.35 : 4.95) - done * 0.1, 0)
        g.scale.setScalar(1 + Math.exp(-Math.max(0, t - c.at(ONE)) * 4) * done * 0.4)
      }}
    >
      <mesh>
        <planeGeometry args={[2.7, 0.9]} />
        <meshBasicMaterial map={face.tex} transparent toneMapped={false} />
      </mesh>
    </Move>
  )
}

const FLOOR = /* glsl */ `
  varying vec3 vP; uniform float uTime; uniform float uPulse;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec2 p = vP.xz * 1.1;
    vec2 id = floor(p); vec2 f = fract(p) - 0.5;
    vec2 w = fwidth(p);
    float turn = step(0.5, hash(id));
    float tr = turn > 0.5 ? abs(f.x) : abs(f.y);
    float line = 1.0 - smoothstep(0.02, 0.02 + w.x * 1.5, tr);
    float along = turn > 0.5 ? p.y : p.x;
    float run = smoothstep(0.86, 1.0, fract(along * 0.18 - uTime * 0.5 + hash(id.yx) * 0.3));
    float pad = 1.0 - smoothstep(0.09, 0.09 + w.x, length(f));
    float r = length(vP.xz);
    float ring = exp(-pow((r - uPulse * 16.0) * 1.2, 2.0)) * step(0.001, uPulse);
    vec3 c = vec3(0.002, 0.010, 0.008) + vec3(0.02, 0.30, 0.19) * (line * (0.16 + run * 1.3) + pad * 0.35);
    c += vec3(0.1, 1.0, 0.65) * ring * (0.2 + line);
    gl_FragColor = vec4(c * exp(-r * 0.13), 1.0);
    #include <colorspace_fragment>
  }`

const WIDE: Shot[] = [
  [0, [-1.6, -0.6, 7.6], [0, -0.9, 0]],
  [4, [0.8, 0.4, 9], [0, 0.1, 0]],
  [6, [0.4, 0.5, 9.8], [0, 0.6, 0]],
  [ONE + 0.4, [0.2, 0.5, 9.8], [0, 0.6, 0]],
  [FINAL, [1.4, 0.4, 11.4], [2.2, 0.4, 0]],
  [11.5, [1.7, 0.5, 11.8], [2.3, 0.4, 0]],
]
const NARROW: Shot[] = [
  [0, [-0.5, 0, 12.4], [0, -0.3, 0]],
  [4, [0.3, 0.7, 13.4], [0, 0.4, 0]],
  [ONE + 0.4, [0, 0.8, 13.8], [0, 0.7, 0]],
  [FINAL, [0, 0.8, 15], [0, 1.2, 0]],
  [11.5, [0, 0.9, 15.4], [0, 1.3, 0]],
]

function Scene(p: SceneProps) {
  const { time } = p
  const narrow = useNarrow()
  const box = useMemo(() => new RoundedBoxGeometry(S, S, S, 4, 0.08), [])
  const floor = useMemo(() => new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uPulse: { value: 0 } }, vertexShader: 'varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: FLOOR }), [])
  const ground = useRef(floor)
  useFrame(() => {
    ground.current.uniforms.uTime.value = time.current
    ground.current.uniforms.uPulse.value = c.span(time.current, ONE, ONE + 1.6) % 1
  })
  const merge = (t: number) => smooth(c.span(t, ONE + 0.15, ONE + 0.6))
  const top = SPOT[9].y + S / 2
  /** M2 carries the 1 in, hops up beside the pile and drops it */
  const carry = (t: number): [number, number] => {
    const walk = smooth(c.span(t, 5.6, 6.5))
    const jump = smooth(c.span(t, 6.6, 7.1))
    const back = smooth(c.span(t, ONE + 0.1, ONE + 0.7))
    const side = narrow ? 1.3 : 3.3
    return [THREE.MathUtils.lerp(THREE.MathUtils.lerp(6.5, side, walk), narrow ? 0.95 : 1.05, jump * (1 - back)), 0.62 + (top + 0.75 - 0.62) * jump * (1 - back) + Math.abs(Math.sin(walk * Math.PI * 4)) * 0.18 * (walk < 1 ? 1 : 0)]
  }
  const watch: { id: SkinId; x: number; z: number; s: number; yaw: number; at: number }[] = narrow
    ? [{ id: 'cat', x: -1.3, z: 2.4, s: 0.36, yaw: 0.35, at: 0.2 }, { id: 'rabbit', x: -0.42, z: 3.1, s: 0.32, yaw: 0.1, at: 0.5 }, { id: 'tiger', x: 0.45, z: 3.1, s: 0.34, yaw: -0.1, at: 0.8 }]
    : [{ id: 'cat', x: -3.35, z: 0.2, s: 0.5, yaw: 0.6, at: 0.2 }, { id: 'rabbit', x: -2.45, z: 0.9, s: 0.42, yaw: 0.45, at: 0.5 }, { id: 'tiger', x: 2.4, z: 0.7, s: 0.45, yaw: -0.4, at: 0.8 }]
  return (
    <Stage {...p} c={c} wide={WIDE} narrow={NARROW} bg="#010806">
      <mesh material={floor} position={[0, GROUND, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[70, 70]} />
      </mesh>
      {VALUES.map((v, i) => (
        <Block
          key={v}
          geo={box}
          value={v}
          color={COLORS[i]}
          time={time}
          f={(g, t) => {
            const k = c.span(t, dropAt(i), dropAt(i) + 0.4)
            const m = merge(t)
            g.visible = k > 0 && m < 1
            g.position.set(SPOT[i].x * (1 - m), GROUND + THREE.MathUtils.lerp(SPOT[i].y + (1 - outBounce(k)) * 5, 1.4, m), 0)
            g.rotation.set(0, (1 - k) * 0.9 + m * 3, 0)
            g.scale.setScalar(1 - m * 0.6)
          }}
        />
      ))}
      <Block
        geo={box}
        value={1}
        color="#e2fff2"
        time={time}
        f={(g, t) => {
          const [x, y] = carry(t)
          const held = t < c.at(7.12)
          const fall = c.span(t, 7.12, ONE)
          const m = merge(t)
          g.visible = t > c.at(5.5) && m < 1
          const ty = top + 0.22
          g.position.set(held ? x - 0.55 : THREE.MathUtils.lerp(x - 0.55, 0, fall) * (1 - m), GROUND + (held ? y + 0.55 : THREE.MathUtils.lerp(y + 0.55, ty, fall * fall) * (1 - m) + 1.4 * m), 0.35 * (held ? 1 : 1 - fall))
          g.scale.setScalar(0.52)
          g.rotation.set(0, Math.sin(t * 3) * 0.2, 0)
        }}
      />
      <Block
        geo={box}
        value={1024}
        color="#7dffcf"
        time={time}
        f={(g, t) => {
          const k = outBack(c.span(t, ONE + 0.45, ONE + 0.95))
          g.visible = k > 0
          g.scale.setScalar(Math.max(k, 1e-3) * (narrow ? 2.3 : 2.7))
          g.position.set(0, GROUND + (narrow ? 1.35 : 1.55) + Math.abs(Math.sin((t / c.beat / 2) * Math.PI)) * 0.12 * k, -0.2)
          g.rotation.set(0, (1 - clamp01(k)) * 4 - 0.18 + Math.sin(t * 0.9) * 0.12, 0)
        }}
      />
      <Sum time={time} narrow={narrow} />
      {watch.map((w, i) => (
        <Actor
          key={w.id}
          id={w.id}
          time={time}
          beat={c.beat}
          move={(o, t) => {
            const k = outBack(clamp01((t - w.at) / 0.8))
            o.visible = k > 0
            const party = t > c.at(ONE + 0.5) ? Math.abs(Math.sin((t / c.beat / 2 + i * 0.33) * Math.PI)) * 0.4 : 0
            o.position.set(w.x, GROUND + w.s * 1.3 - (1 - k) * 2 + party, w.z)
            o.scale.setScalar(w.s)
            // everybody turns to look for the missing one
            const search = smooth(c.span(t, 5.2, 5.6)) * (1 - smooth(c.span(t, ONE, ONE + 0.4)))
            o.rotation.set(-0.1 * (1 - search), w.yaw * (1 - search) + search * 1.0, Math.sin((t / c.beat) * Math.PI + i) * 0.04)
          }}
        />
      ))}
      <Actor
        id="m2"
        time={time}
        beat={c.beat}
        move={(o, t) => {
          const [x, y] = carry(t)
          o.visible = t > c.at(5.5)
          const s = narrow ? 0.4 : 0.5
          const party = t > c.at(ONE + 0.8) ? Math.abs(Math.sin((t / c.beat / 2) * Math.PI)) * 0.3 : 0
          o.position.set(x, GROUND + y + party, narrow ? THREE.MathUtils.lerp(1, 2.4, smooth(c.span(t, ONE + 0.1, ONE + 0.7))) : 0.6)
          o.scale.setScalar(s)
          o.rotation.set(0, -0.55, 0)
        }}
      />
      {/* zeros and ones burst out: here, plain sparks */}
      <Swarm
        time={time}
        geo={speck}
        count={140}
        place={(d, i, t) => {
          const age = t - c.at(ONE + 0.5)
          const a = i * 2.399
          const up = ((i * 37) % 100) / 100
          const v = 2.2 + ((i * 53) % 100) / 40
          d.position.set(Math.cos(a) * v * age * (1 - up * 0.5), GROUND + 1.5 + (1.5 + up * 5) * age - 3 * age * age, Math.sin(a) * v * age * 0.6)
          d.scale.setScalar(age > 0 && d.position.y > GROUND ? 0.045 * Math.max(0, 1 - age / 2.6) : 0)
        }}
      >
        <Glow color={[0.6, 2.4, 1.6]} />
      </Swarm>
      <Lamp time={time} at={[2.5, 2.2, 5]} color="#d8fff0" power={() => 22} />
      <Lamp time={time} at={[-4, 1, 3]} color="#5fffc0" power={(t) => 8 + 40 * Math.exp(-Math.max(0, t - c.at(ONE + 0.4)) * 2) * (t > c.at(ONE + 0.4) ? 1 : 0)} />
    </Stage>
  )
}

const show: Show = {
  Scene,
  score: () => new Tune({ bpm: 120, chords: 'Am Am F G Am Am Dm E C G Am C', from: 1, lead: 'pluck', drums: 'd.s.t.ss', drumsFrom: 1, bells: [7, 9], melody: ['a4 c5 e5 a5 e5 c5 a4 c5', 'a4 c5 f5 a5 f5 c5 a4 c5', 'b4 d5 g5 b5 g5 d5 b4 d5', 'c5 e5 a5 c6 a5 e5 c5 e5', 'a5 . . . . . . .', 'd5 . f5 . a5 . d6 .', 'e6 . . . . . . .', 'c6 . g5 . c6 . e6 .', 'd6 . b5 . g5 . d6 .', 'c6 . a5 . e6 . c6 .', 'g6 . . . . . . .'] }),
  titleAt: c.at(FINAL),
  duration: c.at(12),
  camera: { position: [-1.6, -0.6, 7.6], fov: 40 },
  title: { en: 'Happy 10/24', zh: '1024 快乐' },
  sub: { en: "Programmers' Day in China — may it compile first time — from M2", zh: '程序员节，愿你一次编译通过 —— M2' },
  captions: [
    [c.at(0.4), { en: "24 October is Programmers' Day in China", zh: '10 月 24 日，程序员节' }],
    [c.at(3), { en: '512 + 256 + 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1', zh: '512 + 256 + 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1' }],
    [c.at(5.2), { en: '1023. Off by one, as always', zh: '1023，果然又差了 1' }],
    [c.at(ONE), null],
  ],
  sky: '#010806',
  glow: 'rgba(60, 255, 180, 0.6)',
}
export default show
