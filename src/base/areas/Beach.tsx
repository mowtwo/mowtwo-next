import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { air } from '../air'
import type { Game } from '../game'
import { bone, prism, rock } from '../shape'
import { SHOAL } from './rules'
import { ball, box, cone, cyl, type G, half, Lit, put, Solid, Spin, torus, type V3 } from './shared'
import { Open } from './sky'

/** The sandbank over the bridge: washing, ice lollies, and a man in a bathtub who is about to start something. */
const PI = Math.PI
const { x: CX, z: CZ, r: R } = SHOAL

const planks = (): G[] => [
  ...Array.from({ length: 13 }, (_, i) => put(box, i % 2 ? '#b98552' : '#a87444', [10.9 + i * 0.27, 0.02, CZ], [0.24, 0.07, 1.3])),
  ...[-1, 1].flatMap((s) => [...[0, 1, 2].map((i) => put(cyl, '#7a4e2c', [11.2 + i * 1.3, 0.1, CZ + s * 0.72], [0.06, 1.1, 0.06])), ...[0, 1].map((i) => bone('#e6d3a4', [11.2 + i * 1.3, 0.55, CZ + s * 0.72], [12.5 + i * 1.3, 0.55, CZ + s * 0.72], 0.025, 0.025))]),
]
/** everything that keeps still; measured from the middle of the sandbank */
const things = (): G[] => [
  // the lolly stall: a counter, a striped awning, a lolly on the roof
  put(box, '#3fa39a', [-2.6, 0.5, -2.4], [1.9, 1, 0.8]), put(box, '#f4ead8', [-2.6, 1.02, -2.35], [2.1, 0.08, 1]), ...[-1, 1].map((s) => put(cyl, '#f4ead8', [-2.6 + s * 0.92, 1.2, -2.7], [0.05, 2.4, 0.05])),
  ...Array.from({ length: 7 }, (_, i) => put(box, i % 2 ? '#f4ead8' : '#e8734a', [-3.5 + i * 0.3, 2.3, -2.3], [0.3, 0.06, 1.3], [0.28, 0, 0])), put(box, '#ff9ab0', [-2.6, 3, -2.6], [0.36, 0.62, 0.16]), put(half, '#ff9ab0', [-2.6, 3.3, -2.6], [0.18, 0.18, 0.08]), put(box, '#e6c48a', [-2.6, 2.56, -2.6], [0.09, 0.3, 0.06]),
  ...['#7fd8f0', '#ffd23d', '#b48aff'].map((c, i) => put(box, c, [-3.1 + i * 0.3, 1.2, -2.2], [0.13, 0.3, 0.07], [0, 0, 0.12 - i * 0.1])),
  // two deck chairs under one umbrella
  put(cyl, '#f4ead8', [2.6, 1.05, 2], [0.045, 2.1, 0.045]), ...Array.from({ length: 8 }, (_, i) => put(new THREE.ConeGeometry(1, 1, 3, 1, false, (i * PI) / 4, PI / 4), i % 2 ? '#f4ead8' : '#5a7fd0', [2.6, 2.2, 2], [1.5, 0.55, 1.5])),
  ...[-0.75, 0.75].flatMap((a) => [put(box, '#e8b04a', [2.6 + a, 0.34, 2.2], [0.56, 0.06, 1.1]), put(box, '#e8b04a', [2.6 + a, 0.62, 1.45], [0.56, 0.06, 0.75], [0.95, 0, 0]), ...[-1, 1].map((s) => put(box, '#8a5a35', [2.6 + a + s * 0.26, 0.17, 2.2], [0.05, 0.34, 1]))]),
  put(ball, '#e8734a', [1.2, 0.24, 3.2], 0.24), put(torus(0.24, 0.02), '#f4ead8', [1.2, 0.24, 3.2]),
  // the posts for the washing
  ...[-1, 1].map((s) => put(cyl, '#8a5a35', [-1.7 + s * 1.6, 0.95, 2.9], [0.06, 1.9, 0.06])), bone('#f4ead8', [-3.3, 1.8, 2.9], [-0.1, 1.8, 2.9], 0.014, 0.014), put(prism(0.3, 0.22, 0.3), '#d99c4a', [0.25, 0.15, 3.1]),
  // the generator: a glass tank on a sledge, a copper coil, a kettle that nobody asked for
  put(box, '#7a4e2c', [2.7, 0.1, -1.9], [1.7, 0.2, 0.95]), put(box, '#4b5560', [2.7, 0.26, -1.9], [1.5, 0.12, 0.8]), put(box, '#4b5560', [2.7, 1.12, -1.9], [1.5, 0.12, 0.8]), ...[-1, 1].flatMap((s) => [-1, 1].map((q) => put(cyl, '#c8743a', [2.7 + s * 0.7, 0.7, -1.9 + q * 0.35], [0.04, 0.8, 0.04]))),
  ...[0, 1, 2, 3].map((i) => put(torus(0.17, 0.035), '#c8743a', [2.7, 1.26 + i * 0.09, -1.9], 1, [PI / 2, 0, 0])), put(cyl, '#4b5560', [2.7, 1.4, -1.9], [0.06, 0.5, 0.06]), put(prism(0.14, 0.2, 0.22), '#8fb0b8', [3.2, 1.3, -1.9]), bone('#8fb0b8', [3.35, 1.28, -1.9], [3.56, 1.42, -1.9], 0.03, 0.02),
  // poles for the lights
  ...[[-1.2, -3.6], [1.2, -3.9], [3.7, -3]].map(([x, z]) => put(cyl, '#8a5a35', [x, 1.3, z], [0.05, 2.6, 0.05])),
  // two palms and some stones
  ...[[-4.2, 0.2, 0.18], [4.2, -0.4, -0.22]].flatMap(([x, z, lean]) => [bone('#a8794a', [x, 0, z], [x + lean * 2, 1.3, z], 0.15, 0.12), bone('#a8794a', [x + lean * 2, 1.25, z], [x + lean * 5, 2.7, z], 0.12, 0.09), ...Array.from({ length: 7 }, (_, i) => { const a = i * 0.9; return bone(i % 2 ? '#4f9f4a' : '#69b84c', [x + lean * 5, 2.72, z], [x + lean * 5 + Math.cos(a) * 1.15, 2.4 + (i % 3) * 0.12, z + Math.sin(a) * 1.15], 0.13, 0.02) }), put(ball, '#7a4e2c', [x + lean * 5, 2.55, z + 0.14], 0.12)]),
  ...Array.from({ length: 22 }, (_, i) => { const a = i * 0.2856 + 0.1; const s = 0.22 + ((i * 7) % 5) * 0.07; return put(rock, i % 2 ? '#c9b98e' : '#a99c80', [Math.cos(a) * (R + 1.1), -0.18, Math.sin(a) * (R + 1.1)], [s * 1.3, s, s], [i, i * 2, 0]) }).filter((_, i) => i < 9 || i > 12),
]
const washing = (): G[] => [
  put(box, '#f4f8fc', [-2.9, 1.42, 2.9], [0.5, 0.7, 0.03]), put(box, '#e8734a', [-2.25, 1.5, 2.9], [0.46, 0.5, 0.03]), ...[-1, 1].map((s) => put(box, '#e8734a', [-2.25 + s * 0.29, 1.62, 2.9], [0.16, 0.22, 0.03], [0, 0, s * 0.4])), ...[0, 1].map((i) => put(box, ['#ffd23d', '#5a7fd0'][i], [-1.72 + i * 0.2, 1.58, 2.9], [0.11, 0.34, 0.03])),
  // one enormous pair of spotted shorts
  put(box, '#5a7fd0', [-0.85, 1.6, 2.9], [0.8, 0.34, 0.04]), ...[-1, 1].map((s) => put(box, '#5a7fd0', [-0.85 + s * 0.21, 1.32, 2.9], [0.37, 0.4, 0.04])), ...[0, 1, 2, 3, 4].map((i) => put(ball, '#ffd23d', [-1.12 + i * 0.135, 1.6 - (i % 2) * 0.22, 2.92], [0.05, 0.05, 0.015])),
]
/** he is round, he has a moustache, and the tub is on wheels */
const tub = (): G[] => [
  put(prism(0.78, 0.6, 0.62, 10), '#f4f8fc', [0, 0.48, 0], [1.25, 1, 0.85]), put(prism(0.82, 0.82, 0.08, 10), '#ffd98a', [0, 0.8, 0], [1.25, 1, 0.85]), ...[-1, 1].flatMap((s) => [-1, 1].map((q) => put(cyl, '#4b5560', [s * 0.55, 0.15, q * 0.45], [0.15, 0.08, 0.15], [PI / 2, 0, 0]))),
  ...[[-0.6, 0.3], [-0.4, 0.42], [0.55, 0.35], [0.7, 0.05], [0.4, 0.45], [-0.75, -0.1]].map(([x, z], i) => put(ball, i % 2 ? '#ffffff' : '#dff4ff', [x, 0.88, z], 0.14 + (i % 3) * 0.04)),
]
const uncle = (): G[] => [
  put(prism(0.36, 0.46, 0.5, 9), '#e8a878', [0, 0.98, -0.05]), put(torus(0.44, 0.11), '#3fa39a', [0, 0.98, -0.05], 1, [PI / 2, 0, 0]),
  put(prism(0.24, 0.32, 0.34, 9), '#e8a878', [0, 1.4, -0.03]), put(half, '#e8a878', [0, 1.56, -0.03], [0.25, 0.2, 0.25]), put(ball, '#ffffff', [0.1, 1.68, 0.1], [0.05, 0.03, 0.04]),
  put(box, '#6a4a34', [0, 1.36, 0.27], [0.34, 0.07, 0.08]), ...[-1, 1].flatMap((s) => [put(cone, '#6a4a34', [s * 0.2, 1.4, 0.26], [0.05, 0.16, 0.05], [0, 0, s * -0.7]), put(ball, '#23252c', [s * 0.1, 1.5, 0.235], [0.03, 0.045, 0.02]), put(box, '#6a4a34', [s * 0.1, 1.59, 0.22], [0.12, 0.03, 0.03], [0, 0, s * 0.3]), put(ball, '#e8a878', [s * 0.29, 1.44, -0.02], [0.05, 0.08, 0.06])]), put(ball, '#d88a62', [0, 1.44, 0.29], [0.055, 0.05, 0.06]),
]
const SHOUTS = {
  zh: ['疯狂泡澡世界，启动！', '洗发水呢？哦，我没有头发', '鳗鱼别睡了，来客人了！', '疯狂下班世界，启动！', '水不凉，是我比较烫'],
  en: ['Crazy Bath World, START!', 'Where is my shampoo? Oh. No hair', 'Wake up, eel, we have guests!', 'Crazy Day Off World, START!', 'The water is fine. I am the hot one'],
}
const bubble = (text: string) => {
  const c = document.createElement('canvas')
  c.width = 768
  c.height = 160
  const x = c.getContext('2d')!
  x.fillStyle = 'rgba(16,24,40,0.78)'
  x.beginPath()
  x.roundRect(4, 4, 760, 128, 20)
  x.fill()
  x.beginPath()
  x.moveTo(360, 130)
  x.lineTo(408, 130)
  x.lineTo(384, 156)
  x.fill()
  x.fillStyle = '#fff4d8'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  let size = 56
  do x.font = `400 ${size--}px system-ui, sans-serif`
  while (x.measureText(text).width > 710)
  x.fillText(text, 384, 70)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
const BULBS: V3[] = [[[-1.2, 2.55, -3.6], [1.2, 2.55, -3.9]], [[1.2, 2.55, -3.9], [3.7, 2.55, -3]]].flatMap(([a, b]) => [0.12, 0.31, 0.5, 0.69, 0.88].map((k): V3 => [a[0] + (b[0] - a[0]) * k, 2.55 - Math.sin(k * PI) * 0.4, a[2] + (b[2] - a[2]) * k]))
const HUES = ['#ffb45c', '#7fe0ff', '#ff8ab0', '#b8ff8a', '#ffd23d'].map((c) => new THREE.Color(c))

const camp = (): G[] => [
  ...Array.from({ length: 9 }, (_, i) => { const a = i * 0.698; return put(rock, i % 2 ? '#8f8a86' : '#a8a29a', [Math.cos(a) * 0.42, 0.07, Math.sin(a) * 0.42], [0.13, 0.1, 0.12], [0, i, 0]) }),
  ...[0, 1, 2].map((i) => bone('#6a4630', [Math.cos(i * 2.1) * 0.3, 0.05, Math.sin(i * 2.1) * 0.3], [Math.cos(i * 2.1 + 3) * 0.16, 0.17, Math.sin(i * 2.1 + 3) * 0.16], 0.055, 0.05)),
  // three poles, a chain, the pot
  ...[0.5, 2.6, 4.7].map((a) => bone('#8a5f3a', [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], [Math.cos(a) * -0.05, 1.5, Math.sin(a) * -0.05], 0.035, 0.028)), bone('#5a626c', [0, 1.4, 0], [0, 0.9, 0], 0.012, 0.012),
  put(rock, '#33383f', [0, 0.62, 0], [0.3, 0.2, 0.3]), put(new THREE.CylinderGeometry(0.32, 0.29, 0.08, 10).toNonIndexed(), '#4a5058', [0, 0.72, 0]), bone('#4a5058', [-0.3, 0.74, 0], [0, 0.94, 0], 0.014, 0.014), bone('#4a5058', [0.3, 0.74, 0], [0, 0.94, 0], 0.014, 0.014), bone('#c8945a', [0.1, 0.7, 0.05], [0.34, 1.06, 0.18], 0.022, 0.026),
  // a log to sit on; the rod, propped in the sand by the water
  bone('#8a5f3a', [0.2, 0.13, 1.02], [1.15, 0.13, 0.82], 0.15, 0.14),
  bone('#8a5a35', [0.3, 0.05, 3.4], [0.3, 1.35, 4.6], 0.026, 0.012), bone('#6a4630', [0.3, 0, 3.72], [0.24, 0.5, 3.8], 0.03, 0.025), put(new THREE.CylinderGeometry(0.16, 0.13, 0.28, 9).toNonIndexed(), '#c8743a', [-0.15, 0.14, 3.6]),
]
/** the camp fire: it warms the sand round it, more so at night */
function Camp({ game }: { game: Game }) {
  const [fire, glow] = [useRef<THREE.Group>(null), useRef<THREE.PointLight>(null)]
  const k = useRef(0)
  useFrame((_, dt) => {
    k.current += (+(game.fire > air.t) - k.current) * Math.min(1, dt * 2.5)
    const f = fire.current
    if (f) {
      f.visible = k.current > 0.02
      f.children.forEach((c, i) => { const w = 0.8 + Math.sin(air.t * (7 + i * 1.7) + i * 2) * 0.22; c.scale.set(k.current * (0.9 + w * 0.15), k.current * w, k.current * (0.9 + w * 0.15)); c.rotation.y = air.t * (0.6 + i * 0.3) })
    }
    if (glow.current) glow.current.intensity = k.current * (2 + air.night * 13) * (0.92 + Math.sin(air.t * 11) * 0.05 + Math.sin(air.t * 17.3) * 0.04)
  })
  return (
    <group position={[0.8, 0, 0.8]}>
      <Open rough={0.85} build={camp} />
      <group ref={fire} position={[0, 0.08, 0]}>
        <group><Lit color={[2.8, 0.9, 0.15]} build={() => [0, 1, 2, 3].map((i) => bone('#fff', [Math.cos(i * 1.57) * 0.12, 0, Math.sin(i * 1.57) * 0.12], [Math.cos(i * 1.57) * 0.19, 0.42, Math.sin(i * 1.57) * 0.19], 0.1, 0.005))} /></group>
        <group><Lit color={[3, 2, 0.5]} build={() => [0, 1, 2].map((i) => bone('#fff', [Math.cos(i * 2.1) * 0.06, 0, Math.sin(i * 2.1) * 0.06], [Math.cos(i * 2.1 + 1) * 0.05, 0.36, Math.sin(i * 2.1 + 1) * 0.05], 0.09, 0.005))} /></group>
      </group>
      <pointLight ref={glow} position={[0, 0.75, 0.3]} color="#ff9a4a" intensity={0} distance={8} decay={1.6} />
    </group>
  )
}
export default function Beach({ game }: { game: Game }) {
  const maps = useMemo(() => SHOUTS[document.documentElement.lang.startsWith('zh') ? 'zh' : 'en'].map(bubble), [])
  const words = useRef<THREE.Sprite>(null)
  const arms = useRef<THREE.Group>(null)
  const eel = useRef<THREE.Group>(null)
  const bulbs = useRef<THREE.InstancedMesh>(null)
  // power: 0 asleep, 1 running; near: when you last walked up
  const run = useRef({ power: 0, since: -99, near: false, n: -1 })
  const [d, c] = useMemo(() => [new THREE.Object3D(), new THREE.Color()], [])
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    const s = run.current
    const near = Math.hypot(game.x - CX, game.z - (CZ - 1.6)) < 3.6
    // a new line each time you come up, and another every few seconds you stay
    if (near && (!s.near || t - s.since > 6)) { s.since = t; s.n++ }
    s.near = near
    s.power += ((near ? 1 : 0) - s.power) * Math.min(1, dt * (near ? 2.2 : 0.7))
    const age = t - s.since
    const shout = age < 3.6 ? Math.min(1, age * 5, (3.6 - age) * 4) : 0
    if (words.current) {
      words.current.visible = shout > 0.01
      const m = words.current.material
      m.map = maps[Math.max(0, s.n) % maps.length]
      m.opacity = shout
    }
    if (arms.current) arms.current.children.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.7 + shout * (1.9 + Math.sin(t * 14) * 0.12)) })
    if (eel.current) {
      eel.current.children.forEach((q, i) => { q.position.set(-0.5 + i * 0.125, 0.7 + Math.sin(t * (1.2 + s.power * 9) - i * 0.8) * 0.13, Math.cos(t * (0.8 + s.power * 5) - i * 0.6) * 0.14) })
    }
    if (bulbs.current) {
      BULBS.forEach((b, i) => {
        d.position.set(...b)
        d.updateMatrix()
        bulbs.current!.setMatrixAt(i, d.matrix)
        const on = 0.35 + s.power * (1.3 + (Math.sin(t * 5 + i * 2) > 0.2 ? 0.9 : 0)) + air.night * 0.2
        bulbs.current!.setColorAt(i, c.copy(HUES[i % HUES.length]).multiplyScalar(on))
      })
      bulbs.current.instanceMatrix.needsUpdate = true
      if (bulbs.current.instanceColor) bulbs.current.instanceColor.needsUpdate = true
    }
  })
  return (
    <>
      <Open rough={0.9} build={planks} />
      <group position={[CX, 0, CZ]}>
        <mesh position={[0, -0.26, 0]} receiveShadow><cylinderGeometry args={[R + 1, R + 1.7, 0.52, 18]} /><meshStandardMaterial color="#ecd9a0" roughness={1} flatShading /></mesh>
        <Open rough={0.85} build={things} />
        <Open rough={0.95} build={washing} sway={(_, y) => Math.max(0, 1.8 - y) * 0.16} />
        <group position={[0, 0, -2.3]}>
          <Spin f={(g, t) => { g.rotation.z = Math.sin(t * 1.4) * 0.02 }}>
            <Solid rough={0.35} build={tub} />
            <Solid rough={0.6} build={uncle} />
            <group ref={arms}>{[-1, 1].map((s) => <group key={s} position={[s * 0.36, 1.2, -0.03]}><Solid rough={0.6} build={() => [bone('#e8a878', [0, 0, 0], [0, -0.42, 0.08], 0.1, 0.075), put(ball, '#e8a878', [0, -0.47, 0.09], 0.1)]} /></group>)}</group>
          </Spin>
          <sprite ref={words} position={[0, 2.55, 0.2]} scale={[3.1, 0.646, 1]} visible={false}><spriteMaterial transparent depthTest={false} depthWrite={false} toneMapped={false} /></sprite>
        </group>
        <group position={[2.7, 0, -1.9]}>
          <group ref={eel}>{Array.from({ length: 9 }, (_, i) => <mesh key={i} scale={0.11 - i * 0.007}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={i ? '#5a6ad0' : '#ffd23d'} emissive={i % 3 ? '#1a2a80' : '#ffd23d'} emissiveIntensity={0.7} flatShading /></mesh>)}</group>
          <mesh position={[0, 0.7, 0]}><boxGeometry args={[1.4, 0.78, 0.7]} /><meshStandardMaterial color="#8fe0ff" transparent opacity={0.28} roughness={0.1} depthWrite={false} /></mesh>
        </group>
        <Camp game={game} />
        <instancedMesh ref={bulbs} args={[undefined, undefined, BULBS.length]} frustumCulled={false}><icosahedronGeometry args={[0.09, 1]} /><meshBasicMaterial toneMapped={false} /></instancedMesh>
      </group>
    </>
  )
}
