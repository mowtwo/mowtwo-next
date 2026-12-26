import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { rng, type Time } from '../eggs/parts'
import { clamp01, smooth } from '../eggs/timing'
import { put } from '../zodiac/build'
import { boatAt } from './boatAt'
import { FRONT, GOLD, GROUND, type Live, QUAY, SEA } from './set'
import { at, BAR, BEAT, CUE, span } from './timeline'

/**
 * A fishing village on Pingtan island, Fujian: granite houses with rocks weighing down the roof
 * tiles against typhoons, the wind farm, and out at sea the twin "Stone Sail" rocks.
 */
const worldPos = /* glsl */ `varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`

// Materials are built by hand: uniforms given as a JSX prop are copied by value, so the live
// numbers would only arrive when React happens to re-render.
const NIGHT = { value: 0 }
const useLive = (live: Live, fragmentShader: string, extra?: THREE.ShaderMaterialParameters) =>
  useMemo(() => new THREE.ShaderMaterial({ uniforms: { uFlash: live.flash, uWarm: live.warm, uTime: live.time, uDay: live.day ?? NIGHT, uDawn: live.dawn ?? NIGHT }, vertexShader: worldPos, fragmentShader, ...extra }), [live, fragmentShader, extra])

const HEAD = /* glsl */ `varying vec3 vP; uniform vec3 uFlash; uniform float uWarm; uniform float uTime; uniform float uDay; uniform float uDawn;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }`

const SKY = /* glsl */ `${HEAD}
  void main() {
    float h = clamp((vP.y + 2.5) / 28.0, 0.0, 1.0);
    vec3 c = mix(vec3(0.030, 0.032, 0.075), vec3(0.003, 0.006, 0.022), pow(h, 0.5));
    c += vec3(0.05, 0.018, 0.012) * exp(-h * 12.0);
    float d = length((vP.xy - vec2(0.0, 12.0)) / vec2(30.0, 18.0));
    c += uFlash * 0.05 * exp(-d * d * 1.6);
    c = mix(c, mix(vec3(0.50, 0.72, 0.86), vec3(0.09, 0.27, 0.62), pow(h, 0.55)), uDay);
    c += vec3(0.95, 0.34, 0.10) * uDawn * exp(-h * 7.0) * (0.35 + 0.65 * exp(-vP.x * vP.x * 0.006));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`
/** night sea: long swell, short ripples, light from the shore and the sky pulled into streaks */
const WATER = /* glsl */ `${HEAD}
  void main() {
    vec2 p = vP.xz;
    float t = uTime;
    float r = noise(vec2(p.x * 1.1 + t * 0.25, p.y * 3.6 - t * 0.7)) + 0.5 * noise(vec2(p.x * 2.7 - t * 0.5, p.y * 8.0 + t));
    float crest = smoothstep(0.95, 1.4, r);
    float far = smoothstep(2.0, -30.0, p.y);
    vec3 c = mix(vec3(0.006, 0.016, 0.034), vec3(0.018, 0.022, 0.055), far);
    c += vec3(0.02, 0.035, 0.06) * crest;
    float w = p.x + (r - 0.75) * 0.7;
    float near = smoothstep(${(QUAY - 0.2).toFixed(2)}, ${(QUAY + 0.1).toFixed(2)}, p.y) * exp(-(p.y - ${QUAY.toFixed(2)}) * 0.34);
    float streak = exp(-w * w * 1.6) + 0.6 * exp(-pow(abs(w) - 1.6, 2.0) * 9.0) + 0.5 * exp(-pow(abs(w) - 3.4, 2.0) * 7.0);
    c += vec3(0.55, 0.15, 0.035) * uWarm * near * streak * (0.25 + crest);
    c += uFlash * (0.03 + 0.16 * crest) * (0.35 + 0.65 * exp(-p.x * p.x * 0.02));
    c = mix(c, vec3(0.036, 0.03, 0.062), smoothstep(-24.0, -40.0, p.y));
    c = mix(c, mix(vec3(0.02, 0.21, 0.30), vec3(0.12, 0.40, 0.55), far) + vec3(0.22) * crest, uDay);
    c += vec3(1.0, 0.38, 0.12) * uDawn * (0.12 + crest) * far * exp(-p.x * p.x * 0.03);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`
/** granite slabs, lit by the lanterns */
const SLABS = /* glsl */ `${HEAD}
  void main() {
    vec2 p = vP.xz;
    float edge = smoothstep(${(QUAY - 0.55).toFixed(2)}, ${(QUAY - 0.5).toFixed(2)}, p.y);
    vec2 q = mix(p / vec2(1.25, 0.8), vec2(p.x / 1.7, 0.5), edge);
    q.x += 0.43 * hash(vec2(floor(q.y), 3.0));
    vec2 f = abs(fract(q) - 0.5);
    vec2 w = fwidth(q) * 1.2;
    float joint = max(smoothstep(0.485 - w.x, 0.49, f.x), (1.0 - edge) * smoothstep(0.475 - w.y, 0.485, f.y));
    joint = max(joint, smoothstep(0.04, 0.0, abs(p.y - ${(QUAY - 0.52).toFixed(2)})));
    float s = (0.78 + 0.44 * hash(floor(q))) * (0.86 + 0.28 * noise(p * 14.0)) * (1.0 - 0.6 * joint * smoothstep(16.0, 3.0, length(p)));
    if (vP.y < ${(GROUND - 0.02).toFixed(2)}) s = 0.35 + 0.25 * noise(vec2(p.x * 3.0, vP.y * 9.0));
    vec2 m = p - vec2(0.0, 0.2);
    vec3 c = vec3(0.016, 0.018, 0.034) + vec3(0.30, 0.105, 0.034) * uWarm * exp(-dot(m, m) * 0.075);
    c += uFlash * 0.05 * smoothstep(-14.0, 2.0, p.y);
    c = mix(c, vec3(0.42, 0.38, 0.33), uDay);
    c += vec3(0.16, 0.07, 0.03) * uDawn;
    gl_FragColor = vec4(c * s, 1.0);
    #include <colorspace_fragment>
  }`

const FAR = ['#0d1024', '#0c0f22', '#101329', '#090b18']
const HAZE = new THREE.Color('#5f8fa0')
const BACKDROP = { side: THREE.BackSide, depthWrite: false }

export function Seaside({ live, time, narrow, wide }: { live: Live; time: Time; narrow: boolean; /** there is sea behind you as well */ wide?: boolean }) {
  const sky = useLive(live, SKY, BACKDROP)
  const water = useLive(live, WATER)
  const slabs = useLive(live, SLABS)
  const blades = useRef<(THREE.Group | null)[]>([])
  const beacons = useRef<(THREE.Mesh | null)[]>([])
  const far = useRef<(THREE.MeshBasicMaterial | null)[]>([])
  const starMat = useRef<THREE.PointsMaterial>(null)
  const { stars, isles, sails, rotor } = useMemo(() => {
    const rand = rng(12)
    const p = new Float32Array(300 * 3)
    for (let i = 0; i < 300; i++) {
      const a = Math.PI * (1 + rand())
      p.set([Math.cos(a) * 34, 1 + rand() * 26, Math.sin(a) * 34], i * 3)
    }
    const stars = new THREE.BufferGeometry()
    stars.setAttribute('position', new THREE.BufferAttribute(p, 3))
    const isle = (w: number, h: number, seed: number) => {
      const s = new THREE.Shape()
      s.moveTo(-w / 2, -0.3)
      for (let i = 0; i <= 30; i++) {
        const u = i / 30
        s.lineTo((u - 0.5) * w, Math.sin(u * Math.PI) * h * (0.75 + 0.25 * Math.sin(u * 9 + seed)) + Math.sin(u * 31 + seed) * 0.05)
      }
      s.lineTo(w / 2, -0.3)
      return new THREE.ShapeGeometry(s)
    }
    // two standing stones on a flat reef, the taller one leaning like a sail
    const stone = (pts: [number, number][]) => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))))
    const sails = mergeGeometries([
      stone([[-2.6, -0.2], [-2.3, 0.28], [-1, 0.42], [1.2, 0.4], [2.4, 0.2], [2.8, -0.2]]),
      stone([[-1.05, 0.3], [-1.12, 1.5], [-0.86, 2.7], [-0.52, 2.95], [-0.2, 2.5], [-0.06, 1.3], [-0.12, 0.3]]),
      stone([[0.3, 0.3], [0.26, 1.05], [0.5, 1.72], [0.82, 1.8], [1.06, 1.2], [1.1, 0.3]]),
    ])
    const blade = new THREE.Shape([new THREE.Vector2(-0.05, 0), new THREE.Vector2(-0.08, 0.4), new THREE.Vector2(0, 2), new THREE.Vector2(0.05, 0)])
    const one = new THREE.ShapeGeometry(blade)
    const rotor = mergeGeometries([0, 1, 2].map((i) => one.clone().rotateZ((i * Math.PI * 2) / 3)))
    return { stars, isles: [isle(26, 2.3, 1), isle(18, 1.5, 4), isle(12, 1, 2)], sails, rotor }
  }, [])
  const mills = narrow ? [[-3.6, 1.6, 1], [3.9, 1.9, 1.1], [6.6, 1.2, 0.8]] : [[-15, 1.3, 1], [-11.5, 1.7, 1.1], [9.5, 1.5, 1.05], [13, 1.8, 1.15], [16.5, 1.1, 0.95]]
  useFrame(() => {
    const t = time.current
    const day = live.day?.value ?? 0
    far.current.forEach((m, i) => m?.color.set(FAR[i]).lerp(HAZE, day * 0.62))
    if (starMat.current) starMat.current.opacity = 0.75 * (1 - day)
    blades.current.forEach((b, i) => b && (b.rotation.z = -t * (0.75 + i * 0.07) + i))
    beacons.current.forEach((b, i) => b && (b.visible = (t * 0.6 + i * 0.13) % 1 < 0.35))
  })
  return (
    <>
      <mesh renderOrder={-2} material={sky}>
        <sphereGeometry args={[42, 24, 16]} />
      </mesh>
      <points geometry={stars}>
        <pointsMaterial ref={starMat} color="#c4d0f2" size={0.11} transparent opacity={0.75} depthWrite={false} />
      </points>
      <mesh material={water} position={[0, SEA, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 62]} />
      </mesh>
      {wide && <mesh material={water} position={[0, SEA, 36]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[90, 30]} /></mesh>}
      <mesh material={slabs} position={[0, GROUND - 0.5, QUAY - 4.5]}>
        <boxGeometry args={[19, 1, 9]} />
      </mesh>
      {[
        { g: isles[0], p: [narrow ? 5 : 13, SEA, -28], c: '#0d1024' },
        { g: isles[1], p: [narrow ? -5 : -13, SEA, -27], c: '#0c0f22' },
        { g: isles[2], p: [1, SEA, -30], c: '#101329' },
      ].map(({ g, p, c }, i) => (
        <mesh key={i} geometry={g} position={p as [number, number, number]}>
          <meshBasicMaterial ref={(m) => void (far.current[i] = m)} color={c} />
        </mesh>
      ))}
      <mesh geometry={sails} position={[narrow ? -3.7 : -7.6, SEA, -19]} scale={narrow ? 0.62 : 0.85}>
        <meshBasicMaterial ref={(m) => void (far.current[3] = m)} color="#090b18" />
      </mesh>
      {mills.map(([x, y, s], i) => (
        <group key={i} position={[x, SEA + y, -27.5]} scale={s}>
          <mesh position={[0, 1.8, 0]}>
            <cylinderGeometry args={[0.045, 0.09, 3.6, 8]} />
            <meshBasicMaterial color="#4a5270" />
          </mesh>
          <group ref={(g) => void (blades.current[i] = g)} position={[0, 3.6, 0.1]}>
            <mesh geometry={rotor}>
              <meshBasicMaterial color="#6a7396" side={THREE.DoubleSide} />
            </mesh>
          </group>
          <mesh ref={(b) => void (beacons.current[i] = b)} position={[0, 3.72, 0.2]}>
            <sphereGeometry args={[0.07, 8, 6]} />
            <meshBasicMaterial color={[3, 0.25, 0.2]} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  )
}

/* ------------------------------------------------------------ paper -- */

const BRUSH = '"Kaiti SC", STKaiti, KaiTi, "Songti SC", SimSun, serif'
/** gold brush characters on red paper */
function paper(text: string, w: number, h: number, horizontal = false, flip = false) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d')!
  x.fillStyle = '#b5121b'
  x.fillRect(0, 0, w, h)
  x.strokeStyle = '#f3bd57'
  x.lineWidth = 5
  x.strokeRect(9, 9, w - 18, h - 18)
  x.fillStyle = '#ffd27a'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  const chars = [...text]
  const step = ((horizontal ? w : h) - 40) / chars.length
  x.font = `700 ${Math.floor(Math.min(step, (horizontal ? h : w) - 36) * 0.96)}px ${BRUSH}`
  if (flip) {
    // the square hangs on its corner (+45°); the character ends up exactly upside down: 福倒 = 福到
    x.translate(w / 2, h / 2)
    x.rotate(Math.PI * 1.25)
    x.font = `700 ${Math.floor(w * 0.64)}px ${BRUSH}`
    x.fillText(text, 0, 6)
  } else
    chars.forEach((ch, i) => {
      const s = 20 + step * (i + 0.5)
      if (horizontal) x.fillText(ch, s, h / 2 + 4)
      else x.fillText(ch, w / 2, s + 4)
    })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/* ------------------------------------------------------------ house -- */

/** rough courses of granite: warm and blue greys, thin pale mortar, no two rows alike */
function granite(seed: number) {
  const S = 512
  const c = document.createElement('canvas')
  c.width = c.height = S
  const x = c.getContext('2d')!
  const rand = rng(seed)
  x.fillStyle = '#4c4844'
  x.fillRect(0, 0, S, S)
  const tones = ['#8d8579', '#a3988a', '#7d7b7c', '#978a76', '#6f6e72', '#aba091', '#85776a']
  let y = 0
  while (y < S - 8) {
    const h = Math.min(S - y, 42 + rand() * 34)
    let w = 0
    while (w < S - 6) {
      const l = Math.min(S - w, S - w < 90 ? S : 50 + rand() * 90)
      x.fillStyle = tones[Math.floor(rand() * tones.length)]
      const j = () => (rand() - 0.5) * 5
      x.beginPath()
      x.moveTo(w + 3 + j() / 2, y + 3 + j() / 2)
      x.lineTo(w + l - 3 + j() / 2, y + 3 + j() / 2)
      x.lineTo(w + l - 3 + j() / 2, y + h - 3 + j() / 2)
      x.lineTo(w + 3 + j() / 2, y + h - 3 + j() / 2)
      x.fill()
      w += l
    }
    y += h
  }
  for (let i = 0; i < 9000; i++) {
    x.fillStyle = rand() > 0.5 ? 'rgba(255,245,225,0.10)' : 'rgba(20,20,30,0.13)'
    x.fillRect(rand() * S, rand() * S, 1 + rand() * 3, 1 + rand() * 3)
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(0.42, 0.42)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

type House = { w: number; h: number; d: number; rise: number }
/** walls as one block with a gable at each end; UVs in metres so the stones keep their size */
function walls({ w, h, d, rise }: House) {
  const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(d / 2, h), new THREE.Vector2(0, h + rise), new THREE.Vector2(-d / 2, h)])
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2)
  // courses run level on every side
  const [p, n, uv] = [g.attributes.position, g.attributes.normal, g.attributes.uv]
  for (let i = 0; i < p.count; i++) uv.setXY(i, Math.abs(n.getX(i)) > 0.5 ? p.getZ(i) : p.getX(i), p.getY(i))
  return g
}
/** tile rows down the front slope, and a rock on every other joint */
function roofParts({ w, h, d, rise }: House, seed: number) {
  const rand = rng(seed)
  const slope = Math.atan2(rise, d / 2)
  const len = Math.hypot(rise, d / 2)
  const tiles: THREE.BufferGeometry[] = []
  const rocks: THREE.BufferGeometry[] = []
  const rows = Math.round(w / 0.2)
  const tube = new THREE.CylinderGeometry(0.062, 0.062, len, 8, 1, true)
  const rock = new THREE.DodecahedronGeometry(1, 0)
  const greys = ['#a59a8b', '#8f8a86', '#b8ac9b', '#7f7b7a']
  for (const side of [1, -1]) {
    tiles.push(put(new THREE.BoxGeometry(w - 0.02, 0.06, len), '#5b4a46', [0, h + rise / 2 + 0.03, (side * d) / 4], 1, [side * slope, 0, 0]))
    for (let i = 0; i < rows; i++) {
      const x = -w / 2 + ((i + 0.5) / rows) * w
      tiles.push(put(tube, i % 3 ? '#8a5a4a' : '#77493d', [x, h + rise / 2 + 0.07, (side * d) / 4 + side * 0.02], 1, [Math.PI / 2 + side * slope, 0, 0]))
      if (side < 0) continue
      const n = 5
      for (let j = 0; j < n; j++) {
        if ((i + j) % 2) continue
        const k = (j + 0.5) / n
        const r = 0.062 + rand() * 0.022
        rocks.push(put(rock, greys[Math.floor(rand() * 4)], [x + (rand() - 0.5) * 0.04, h + rise * (1 - k) + 0.17, k * (d / 2) + 0.04], [r * 1.25, r * 0.85, r * 1.1], [rand(), rand() * 3, rand()]))
      }
    }
  }
  // the ridge is mortared and weighted too
  tiles.push(put(new THREE.BoxGeometry(w + 0.06, 0.13, 0.24), '#b5a999', [0, h + rise + 0.09, 0]))
  // gables rise a little above the tiles and hold them in
  for (const e of [-1, 1]) for (const side of [1, -1]) tiles.push(put(new THREE.BoxGeometry(0.2, 0.15, len + 0.06), '#9a8f80', [e * (w / 2 - 0.07), h + rise / 2 + 0.09, (side * d) / 4], 1, [side * slope, 0, 0]))
  return mergeGeometries([...tiles, ...rocks])
}

const MAIN: House = { w: 4.7, h: 2.35, d: 2.6, rise: 0.92 }
const SIDE: House = { w: 3.4, h: 2.1, d: 2.4, rise: 0.8 }

export function Homes({ time, narrow, banner }: { time: Time; narrow: boolean; banner: string }) {
  const scrolls = useRef<(THREE.Group | null)[]>([])
  const doors = useRef<(THREE.Group | null)[]>([])
  const inside = useRef<THREE.MeshBasicMaterial>(null)
  const panes = useMemo(() => [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ toneMapped: false })), [])
  const g = useMemo(() => ({ walls: walls(MAIN), roof: roofParts(MAIN, 31), sideWalls: walls(SIDE), sideRoof: roofParts(SIDE, 8) }), [])
  // right-hand scroll is read first
  const tex = useMemo(() => ({ stone: granite(5), first: paper('海阔潮平归棹稳', 128, 832), second: paper('时来运转满堂春', 128, 832), top: paper(banner, 512, 136, true), fu: paper('福', 256, 256, false, true) }), [banner])
  useFrame(() => {
    const t = time.current
    scrolls.current.forEach((s, i) => {
      if (!s) return
      const k = smooth(clamp01((t - at(CUE.scrolls) - (i === 2 ? BAR : i * BEAT)) / 1.1))
      s.visible = k > 0
      if (i === 2) s.scale.x = Math.max(k, 1e-3)
      else s.scale.y = Math.max(k, 1e-3) // unrolls from the top
    })
    // midnight: the doors open to the firecrackers
    const open = smooth(span(t, CUE.crackers - 0.35, CUE.crackers + 0.5))
    doors.current.forEach((d, i) => d && (d.rotation.y = (i ? 1 : -1) * open * 1.95))
    inside.current?.color.setRGB(1.5, 0.72, 0.26).multiplyScalar(0.25 + open * 0.75)
    panes.forEach((m, i) => {
      const on = clamp01((t - at(CUE.lanterns) - (i * 1.5 + 0.5) * BEAT) * 4)
      m.color.setRGB(0.02 + on * 1.55, 0.02 + on * 0.72, 0.03 + on * 0.22)
    })
  })
  const stone = <meshStandardMaterial map={tex.stone} roughness={0.92} />
  const lintel = <meshStandardMaterial color="#b8ad9c" roughness={0.85} />
  const clay = <meshStandardMaterial vertexColors roughness={0.8} />
  const wood = <meshStandardMaterial color="#8f1a1c" roughness={0.5} />
  const sheet = (map: THREE.Texture) => <meshStandardMaterial map={map} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.25} roughness={0.7} side={THREE.DoubleSide} />
  const window = (x: number, m: THREE.Material, key: number) => (
    <group key={key} position={[x, 1.42, 0]}>
      <mesh material={m} position={[0, 0, 0.012]}>
        <planeGeometry args={[0.42, 0.52]} />
      </mesh>
      {[-0.105, 0, 0.105].map((b) => (
        <mesh key={b} position={[b, 0, 0.03]}>
          <boxGeometry args={[0.035, 0.54, 0.04]} />
          {lintel}
        </mesh>
      ))}
      {[0.32, -0.32].map((y) => (
        <mesh key={y} position={[0, y, 0.03]}>
          <boxGeometry args={[0.66, 0.13, 0.1]} />
          {lintel}
        </mesh>
      ))}
    </group>
  )
  return (
    <>
      <group position={[0, GROUND, FRONT]}>
        <mesh geometry={g.walls} position={[0, 0, -MAIN.d / 2]}>{stone}</mesh>
        <mesh geometry={g.roof} position={[0, 0, -MAIN.d / 2]}>{clay}</mesh>
        {window(-1.62, panes[0], 0)}
        {window(1.62, panes[1], 1)}
        {/* doorway */}
        <mesh position={[0, 0.88, 0.014]}>
          <planeGeometry args={[1.06, 1.76]} />
          <meshBasicMaterial ref={inside} toneMapped={false} />
        </mesh>
        {[-0.62, 0.62].map((x) => (
          <mesh key={x} position={[x, 0.9, 0.05]}>
            <boxGeometry args={[0.18, 1.8, 0.16]} />
            {lintel}
          </mesh>
        ))}
        <mesh position={[0, 1.88, 0.05]}>
          <boxGeometry args={[1.62, 0.2, 0.18]} />
          {lintel}
        </mesh>
        <mesh position={[0, 0.05, 0.16]}>
          <boxGeometry args={[1.5, 0.1, 0.34]} />
          {lintel}
        </mesh>
        {[-1, 1].map((s, i) => (
          <group key={s} ref={(d) => void (doors.current[i] = d)} position={[s * 0.53, 0.98, 0.05]}>
            <mesh position={[-s * 0.262, 0, 0]}>
              <boxGeometry args={[0.52, 1.74, 0.05]} />
              {wood}
            </mesh>
            <mesh position={[-s * 0.262, 0.2, 0.032]} rotation={[0, 0, Math.PI / 4]}>
              <planeGeometry args={[0.3, 0.3]} />
              {sheet(tex.fu)}
            </mesh>
          </group>
        ))}
        {[-1, 1].map((s, i) => (
          <group key={s} ref={(m) => void (scrolls.current[i] = m)} position={[s * 0.9, 1.93, 0.06]} visible={false}>
            <mesh position={[0, -0.86, 0]}>
              <planeGeometry args={[0.27, 1.72]} />
              {sheet(s > 0 ? tex.first : tex.second)}
            </mesh>
          </group>
        ))}
        <group ref={(m) => void (scrolls.current[2] = m)} position={[0, 2.13, 0.06]} visible={false}>
          <mesh>
            <planeGeometry args={[1.12, 0.29]} />
            {sheet(tex.top)}
          </mesh>
        </group>
      </group>
      {!narrow &&
        [
          { x: -5.1, z: -2.7, r: 0.42 },
          { x: 5.3, z: -3.1, r: -0.5 },
        ].map((o, i) => (
          <group key={i} position={[o.x, GROUND, o.z]} rotation={[0, o.r, 0]}>
            <mesh geometry={g.sideWalls} position={[0, 0, -SIDE.d / 2]}>{stone}</mesh>
            <mesh geometry={g.sideRoof} position={[0, 0, -SIDE.d / 2]}>{clay}</mesh>
            {window(-0.85, panes[2], 0)}
            {window(0.85, panes[2], 1)}
          </group>
        ))}
    </>
  )
}

/* ---------------------------------------------------------- set pieces -- */

/** the same houses without the New Year dressing, for other island scenes; `cap` lays snow on the roof */
export function StoneHouse({ glow, seed = 8, cap = false }: { glow: THREE.Material; seed?: number; cap?: boolean }) {
  const g = useMemo(() => ({ walls: walls(SIDE), roof: roofParts(SIDE, seed), snow: cap ? snowCap(SIDE) : null }), [seed, cap])
  const stone = useMemo(() => granite(seed), [seed])
  return (
    <group position={[0, 0, -SIDE.d / 2]}>
      <mesh geometry={g.walls}>
        <meshStandardMaterial map={stone} roughness={0.92} />
      </mesh>
      <mesh geometry={g.roof}>
        <meshStandardMaterial vertexColors roughness={0.8} />
      </mesh>
      {g.snow && (
        <mesh geometry={g.snow}>
          <meshStandardMaterial color="#e8f1ff" roughness={0.95} />
        </mesh>
      )}
      <Windows glow={glow} xs={[-0.95, 0.95]} y={1.3} z={SIDE.d / 2} />
      <mesh material={glow} position={[0, 0.72, SIDE.d / 2 + 0.012]}>
        <planeGeometry args={[0.62, 1.4]} />
      </mesh>
    </group>
  )
}
function Windows({ glow, xs, y, z }: { glow: THREE.Material; xs: number[]; y: number; z: number }) {
  return (
    <>
      {xs.map((x) => (
        <group key={x} position={[x, y, z]}>
          <mesh material={glow} position={[0, 0, 0.012]}>
            <planeGeometry args={[0.46, 0.56]} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[0.05, 0.56, 0.04]} />
            <meshStandardMaterial color="#b8ad9c" />
          </mesh>
        </group>
      ))}
    </>
  )
}
/** patches of snow between the roof stones, thicker toward the eaves */
function snowCap({ w, h, d, rise }: House) {
  const g = new THREE.PlaneGeometry(w + 0.04, 1, 44, 12)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const k = 0.5 - p.getY(i) // 0 ridge, 1 eave
    const lump = 0.13 + 0.035 * Math.sin(x * 7.3 + k * 5) + 0.03 * Math.sin(x * 3.1 - k * 11)
    p.setXYZ(i, x, h + rise * (1 - k) + lump, k * (d / 2) + 0.05)
  }
  g.computeVertexNormals()
  return g
}

/** a small granite village church: gable to the front, lit arched window, plain cross */
export function Church({ glow }: { glow: THREE.Material }) {
  const g = useMemo(() => {
    const s: House = { w: 4.2, h: 2.5, d: 2.8, rise: 1.25 }
    const arch = (w: number, h: number) => {
      const a = new THREE.Shape()
      a.moveTo(-w / 2, 0)
      a.lineTo(w / 2, 0)
      a.lineTo(w / 2, h - w / 2)
      a.absarc(0, h - w / 2, w / 2, 0, Math.PI, false)
      return new THREE.ShapeGeometry(a, 14)
    }
    return {
      nave: walls(s).rotateY(Math.PI / 2),
      roof: roofParts(s, 17).rotateY(Math.PI / 2),
      snow: [snowCap(s).rotateY(Math.PI / 2), snowCap(s).rotateY(-Math.PI / 2)],
      tower: walls({ w: 1.15, h: 4.3, d: 1.15, rise: 0.001 }),
      door: arch(0.72, 1.45),
      rose: arch(0.5, 1.0),
      belfry: arch(0.44, 0.8),
      z: s.w / 2,
    }
  }, [])
  const stone = useMemo(() => granite(21), [])
  const wall = <meshStandardMaterial map={stone} roughness={0.92} />
  const pale = <meshStandardMaterial color="#c9bfae" roughness={0.85} />
  const snow = <meshStandardMaterial color="#e8f1ff" roughness={0.95} />
  return (
    <group>
      <mesh geometry={g.nave}>{wall}</mesh>
      <mesh geometry={g.roof}>
        <meshStandardMaterial vertexColors roughness={0.8} />
      </mesh>
      {g.snow.map((m, i) => (
        <mesh key={i} geometry={m}>{snow}</mesh>
      ))}
      <group position={[0, 0, g.z]}>
        <mesh geometry={g.tower} position={[0, 0, 0.2]}>{wall}</mesh>
        <mesh geometry={g.door} material={glow} position={[0, 0, 0.79]} />
        <mesh geometry={g.rose} material={glow} position={[0, 1.85, 0.79]} />
        <mesh geometry={g.belfry} material={glow} position={[0, 3.25, 0.79]} />
        <mesh position={[0, 4.36, 0.2]}>
          <boxGeometry args={[1.36, 0.14, 1.36]} />
          {pale}
        </mesh>
        <mesh position={[0, 4.88, 0.2]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.92, 0.95, 4]} />
          {snow}
        </mesh>
        <mesh position={[0, 5.72, 0.2]}>
          <boxGeometry args={[0.09, 0.82, 0.09]} />
          <meshBasicMaterial color={[1.7, 1.25, 0.7]} toneMapped={false} />
        </mesh>
        <mesh position={[0, 5.86, 0.2]}>
          <boxGeometry args={[0.46, 0.09, 0.09]} />
          <meshBasicMaterial color={[1.7, 1.25, 0.7]} toneMapped={false} />
        </mesh>
      </group>
      {[-0.95, 0.95].map((x) => (
        <mesh key={x} geometry={g.rose} material={glow} position={[x, 0.95, g.z + 0.012]} scale={0.85} />
      ))}
    </group>
  )
}

/* ------------------------------------------------------------- boat -- */

/** a small Fujian fishing boat: raised bow, red rail, painted eyes so it can find its way home */
// oxlint-disable-next-line react/only-export-components
export function hull() {
  const g = new THREE.SphereGeometry(1, 40, 24)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = Math.min(p.getY(i), 0)
    p.setXYZ(i, x * 1.05, y * 0.42 + Math.pow(Math.abs(x), 2.4) * (x > 0 ? 0.36 : 0.2), p.getZ(i) * 0.42)
  }
  g.computeVertexNormals()
  const ring = (dy: number, k: number) => {
    const pts = Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2
      const x = Math.cos(a)
      return new THREE.Vector3(x * 1.05 * k, dy + Math.pow(Math.abs(x), 2.4) * (x > 0 ? 0.36 : 0.2), Math.sin(a) * 0.42 * k)
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 90, 0.035, 8, true)
  }
  const ball = new THREE.SphereGeometry(1, 16, 12)
  const eyes = [1, -1].flatMap((s) => [put(ball, '#ffffff', [0.74, 0.02, s * 0.29], [0.095, 0.095, 0.035], [0, s * 0.55, 0]), put(ball, '#14141c', [0.755, 0.025, s * 0.318], [0.05, 0.05, 0.025], [0, s * 0.55, 0])])
  return mergeGeometries([
    put(g, '#1d6f78'), put(ring(0.0, 1.0), '#c8262c'), put(ring(-0.1, 0.985), '#f3e3c2'), ...eyes,
    put(new THREE.CylinderGeometry(0.025, 0.03, 1.5, 8), '#8a5a35', [-0.62, 0.75, 0]),
    put(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 6), '#8a5a35', [-0.4, 1.4, 0], 1, [0, 0, Math.PI / 2]),
  ])
}

export function Boat({ time, narrow, geoLantern, paperGlow }: { time: Time; narrow: boolean; geoLantern: THREE.BufferGeometry; paperGlow: THREE.Material['onBeforeCompile'] }) {
  const root = useRef<THREE.Group>(null)
  const flag = useRef<THREE.Mesh>(null)
  const g = useMemo(() => hull(), [])
  useFrame(() => {
    const t = time.current
    if (!root.current || !flag.current) return
    root.current.visible = t > at(CUE.boat)
    boatAt(t, narrow, root.current.position)
    const push = Math.exp(-Math.max(0, t - at(CUE.ashore)) * 1.6) * (t > at(CUE.ashore) ? 0.12 : 0)
    root.current.rotation.set(Math.sin(t * 1.2) * 0.04, 0.12, Math.sin(t * 1.5 + 1) * 0.03 + push * Math.sin(t * 7))
    flag.current.rotation.y = Math.sin(t * 4) * 0.35
  })
  return (
    <group ref={root} visible={false}>
      <mesh geometry={g}>
        <meshPhysicalMaterial vertexColors roughness={0.5} clearcoat={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.4, 1]}>
        <circleGeometry args={[0.92, 32]} />
        <meshStandardMaterial color="#6b4327" roughness={0.9} />
      </mesh>
      <group position={[-0.62, 1.46, 0]}>
        <mesh ref={flag}>
          <boxGeometry args={[0.001, 0.001, 0.001]} />
          <mesh position={[-0.17, 0, 0]}>
            <planeGeometry args={[0.34, 0.22]} />
            <meshStandardMaterial color="#d9202c" emissive="#5a0a0a" side={THREE.DoubleSide} />
          </mesh>
        </mesh>
      </group>
      <mesh geometry={geoLantern} position={[-0.18, 1.4, 0]} scale={0.42}>
        <meshBasicMaterial color={[1.55, 0.12, 0.035]} toneMapped={false} onBeforeCompile={paperGlow} />
      </mesh>
      <mesh position={[0.62, 0.3, 0]}>
        <boxGeometry args={[0.2, 0.16, 0.2]} />
        <meshStandardMaterial color={GOLD} roughness={0.6} />
      </mesh>
    </group>
  )
}
