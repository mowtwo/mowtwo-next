import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import { air } from '../air'
import { DOORS, HALL, MATES, OURS } from '../dorm'
import type { Game } from '../game'
import { bone, block, hull, pair, prism, rock } from '../shape'
import { Chatter, type Move, One } from './cast'
import { b, INK } from './person'
import { gaming, sofa } from './seats'
import { box, flat, type G, Gate, Lit, painted, put, Solid, Spin, torus } from './shared'

const PI = Math.PI
const { x: HX, z: HZ, h: H } = HALL
const [L, R] = [OURS.x - OURS.w / 2, OURS.x + OURS.w / 2]

/** every public building of a certain age: white above, green below */
const wall = () => painted(512, 384, (x) => { x.fillStyle = '#ece8dc'; x.fillRect(0, 0, 512, 384); x.fillStyle = '#6fa38a'; x.fillRect(0, 222, 512, 162); x.fillStyle = '#4f7f6a'; x.fillRect(0, 216, 512, 7); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(90,80,60,.05)'; x.beginPath(); x.ellipse((i * 97) % 512, (i * 53) % 384, 30, 12, i, 0, 7); x.fill() } })
const tiles = () => painted(512, 512, (x) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = ['#c9c2b2', '#c0b8a7', '#d0cabb'][(i * 3 + j * 5) % 3]; x.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); x.fillStyle = 'rgba(70,60,50,.1)'; for (let k = 0; k < 5; k++) x.fillRect(i * 64 + ((k * 23 + j * 11) % 58), j * 64 + ((k * 17 + i * 7) % 58), 3, 3) } })
const doorFace = (n: string) => painted(256, 512, (x) => {
  x.fillStyle = '#8a5a34'; x.fillRect(0, 0, 256, 512); x.strokeStyle = '#6b4326'; x.lineWidth = 8; x.strokeRect(26, 120, 204, 150); x.strokeRect(26, 300, 204, 180)
  x.fillStyle = '#d8e4ea'; x.fillRect(26, 20, 204, 76); x.strokeRect(26, 20, 204, 76)
  x.fillStyle = '#f4efe0'; x.fillRect(78, 140, 100, 56); x.fillStyle = '#b8322c'; x.font = '700 44px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 128, 170)
  if (n.endsWith('05')) { x.save(); x.translate(128, 390); x.rotate(PI / 4); x.fillStyle = '#d8362a'; x.fillRect(-46, -46, 92, 92); x.rotate(-PI / 4); x.rotate(PI); x.fillStyle = '#f0c030'; x.font = '700 58px "Kaiti SC", STKaiti, serif'; x.fillText('福', 0, 4); x.restore() }
  x.fillStyle = '#c8ccd4'; x.beginPath(); x.arc(228, 286, 11, 0, 7); x.fill()
})
const words = (t: string, w: number, h: number, bg: string, fg: string, px: number) => painted(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${px}px system-ui, sans-serif`; t.split('\n').forEach((s, i, a) => x.fillText(s, w / 2, h / 2 + (i - (a.length - 1) / 2) * px * 1.3)) })

function Wall({ map, at, w, turn = 0, y = H / 2, h = H }: { map: THREE.Texture; at: [number, number]; w: number; turn?: number; y?: number; h?: number }) {
  const t = useMemo(() => { const c = map.clone(); c.wrapS = THREE.RepeatWrapping; c.repeat.set(w / 4, h / H); c.offset.set(0, (y - h / 2) / H); c.needsUpdate = true; return c }, [map, w, y, h])
  return <mesh position={[at[0], y, at[1]]} rotation={[0, turn, 0]} receiveShadow><planeGeometry args={[w, h]} /><meshStandardMaterial map={t} roughness={0.85} /></mesh>
}
function Shut({ n, x, back }: { n: string; x: number; back?: boolean }) {
  const map = useMemo(() => doorFace(n), [n])
  return <group position={[x, 0, back ? HZ + 0.1 : -HZ - 0.1]} rotation={[0, back ? PI : 0, 0]}><mesh position={[0, 1.08, 0.03]}><boxGeometry args={[1.04, 2.16, 0.06]} /><meshStandardMaterial map={map} roughness={0.6} /></mesh><Solid build={() => frame()} /></group>
}
const frame = (): G[] => [...pair((s) => [put(box, '#5f3c22', [s * 0.57, 1.1, 0.03], [0.1, 2.2, 0.16])]), put(box, '#5f3c22', [0, 2.22, 0.03], [1.24, 0.1, 0.16])]
/** the one that opens: it knows you, and the light comes out before you go in */
function Ours({ game }: { game: Game }) {
  const map = useMemo(() => doorFace('505'), [])
  const [leaf, ray] = [useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  const k = useRef(0)
  useFrame((_, dt) => {
    if (!leaf.current || !ray.current) return
    const want = Math.abs(game.x - OURS.x) < 1.5 && game.z > -3.1 && game.z < 1.3 ? 1 : 0
    k.current += (want - k.current) * Math.min(1, dt * (want ? 5 : 2.6))
    // a little past, and back
    leaf.current.rotation.y = k.current * 1.72 + Math.sin(k.current * PI) * 0.12
    ;(ray.current.material as THREE.MeshBasicMaterial).opacity = Math.sin(Math.min(1, k.current) * PI) * 0.4 + k.current * 0.1
    ray.current.scale.x = 0.1 + k.current * 0.9
  })
  return (
    <>
      <group position={[OURS.x, 0, -HZ - 0.12]}><Solid build={frame} /></group>
      <group ref={leaf} position={[OURS.x - 0.52, 0, -HZ - 0.16]}><mesh position={[0.52, 1.08, 0]} castShadow><boxGeometry args={[1.04, 2.16, 0.06]} /><meshStandardMaterial map={map} roughness={0.6} /></mesh></group>
      <mesh ref={ray} rotation={flat} position={[OURS.x, 0.02, -0.55]}><planeGeometry args={[1.1, 1.8]} /><meshBasicMaterial color={[1.8, 1.4, 0.8]} toneMapped={false} transparent opacity={0} depthWrite={false} /></mesh>
    </>
  )
}

/** bed above, desk below: one each */
const bunk = (x: number, z: number, s: 1 | -1, sheet: string, wood = '#c89a62'): G[] => [
  ...[-1.08, 1.08].flatMap((d) => [put(box, '#5f7080', [x - 0.48, 1.05, z + d], [0.06, 2.1, 0.06]), put(box, '#5f7080', [x + 0.48, 1.05, z + d], [0.06, 2.1, 0.06])]), put(box, wood, [x, 1.62, z], [1, 0.08, 2.2]), put(block(0.92, 0.16, 2.1, 0.05), sheet, [x, 1.74, z]), put(block(0.6, 0.14, 0.36, 0.05), '#f4f0e6', [x, 1.88, z - 0.8]), put(box, '#5f7080', [x + s * 0.48, 1.98, z], [0.04, 0.05, 2.1]),
  put(box, wood, [x, 0.74, z], [0.86, 0.06, 1.9]), put(box, wood, [x - s * 0.36, 1.18, z], [0.16, 0.04, 1.8]), ...[-0.7, -0.45, -0.25, 0.1, 0.3, 0.62].map((d, i) => put(box, ['#c8322c', '#3a6ac8', '#e8b83a', '#4a9a6a', '#8a5ac0', '#e8782a'][i], [x - s * 0.36, 1.32, z + d], [0.13, 0.22 + (i % 3) * 0.03, 0.09])),
  // laptop, facing out
  put(box, '#2a2d38', [x + s * 0.12, 0.79, z], [0.3, 0.025, 0.44]), put(box, '#2a2d38', [x - s * 0.06, 0.95, z], [0.03, 0.3, 0.46], [0, 0, s * 0.2]),
]
const room = (): G[] => [
  ...bunk(0.68, -3.1, 1, '#c8dc4a'), ...bunk(0.68, -6.2, 1, '#e8a04a'), ...bunk(5.72, -3.1, -1, '#4ab0c0'), ...bunk(5.72, -6.2, -1, '#8a94a8'),
  // what each of them leaves lying about, and what they sit on
  ...gaming('#8ac83a', 1.5, -3.1, 1), ...sofa(1.62, -6.2, 1), ...gaming('#e8782a', 4.9, -3.1, -1), ...gaming('#3a6ac8', 4.9, -6.2, -1),
  ...[...pair((s) => [put(hull([[0, 0.09, 0], [0.05, 0, 0.02], [0.05, 0, -0.02]]), '#e8954a', [0.72, 0.98, -2.5 + s * 0.09])]), put(torus(0.11, 0.022, PI), '#e8954a', [0.72, 0.87, -2.5], 1, [0, PI / 2, 0]), b('#2a2d38', [0.72, 0.83, -2.39], [0.05, 0.06, 0.03]), b('#2a2d38', [0.72, 0.83, -2.61], [0.05, 0.06, 0.03])].map((g) => g.translate(4.96, 0, 0)),
  put(block(0.13, 0.05, 0.22, 0.02), '#2a2d38', [0.86, 0.8, -5.55]), b('#e8783a', [0.88, 0.835, -5.49], 0.018), b('#5fe6ff', [0.88, 0.835, -5.6], 0.018), put(prism(0.1, 0.08, 0.13, 10), '#d8362a', [0.6, 0.84, -5.4]), bone('#c89a5a', [0.6, 0.9, -5.4], [0.7, 1.06, -5.3], 0.007, 0.006),
  ...[bone('#c8ccd6', [4.62, 0.11, -2.25], [5.2, 0.11, -2.25], 0.025, 0.025), ...[4.6, 4.7, 5.12, 5.22].map((x, i) => put(prism(0.11, 0.11, 0.06, 6), i % 2 ? '#2a2d38' : '#e8b83a', [x, 0.11, -2.25], 1, [0, 0, PI / 2])), put(prism(0.09, 0.09, 0.24, 10), '#f4f0e6', [5.62, 0.9, -2.45]), put(prism(0.05, 0.05, 0.05, 8), '#d8362a', [5.62, 1.04, -2.45])].map((g) => g.translate(0, 0, -3.1)),
  ...[put(hull([[0.09, 0.09, 0.16], [0.09, 0.09, -0.16], [0.1, 0.03, 0.2], [0.1, 0.03, -0.2]]), '#6f7f4a', [5.62, 0.79, -5.5]), ...pair((s) => [put(block(0.05, 0.08, 0.4, 0.02), '#33352c', [5.62 + s * 0.11, 0.81, -5.5])]), put(prism(0.07, 0.085, 0.07, 8), '#7d8e54', [5.62, 0.92, -5.52]), bone('#59663c', [5.62, 0.93, -5.46], [5.62, 0.95, -5.22], 0.014, 0.012), put(prism(0.15, 0.12, 0.07, 12), '#ffffff', [5.66, 0.86, -6.95]), put(prism(0.125, 0.125, 0.035, 12), '#26304a', [5.66, 0.81, -6.95])].map((g) => g.translate(-4.94, 0, 3.1)),
  // balcony doors, washing, a fan, a bin that is nobody's turn
  ...[L + 0.6, 2.1, 4.3, R - 0.6].map((x) => put(box, '#c8ccd4', [x, 1.3, OURS.back + 0.06], [0.07, 2.6, 0.1])), put(box, '#c8ccd4', [OURS.x, 2.6, OURS.back + 0.06], [OURS.w, 0.08, 0.1]), put(box, '#c8ccd4', [OURS.x, 1.05, OURS.back + 0.06], [OURS.w, 0.06, 0.08]),
  put(prism(0.16, 0.13, 0.34, 8), '#5a6a7a', [4.4, 0.17, -1.95]), ...[0, 1, 2].map((i) => put(rock, '#f0ece0', [4.4 + (i - 1) * 0.07, 0.36 + (i % 2) * 0.05, -1.95], 0.07)),
  bone('#a8794a', [2.35, 0.3, -1.72], [2.3, 1.6, -1.68], 0.022, 0.022), put(hull([[0.05, 0.34, 0.03], [0.05, 0.34, -0.03], [0.17, 0, 0.05], [0.17, 0, -0.05]]), '#e0b04a', [2.36, 0, -1.72]),
]
const CLOTH = '#2c2540'
const upstairs = (): G[] => [
  put(new THREE.CylinderGeometry(0.2, 0.42, 1.35, 9, 3), CLOTH, [0, 0.78, 0]), b(CLOTH, [0, 1.42, 0], [0.32, 0.18, 0.24]), put(hull([[0.24, 1.6, 0.1], [0.22, 1.86, 0.06], [0.24, 1.6, -0.18], [0, 2.02, -0.14], [0.15, 1.42, 0.14], [0.12, 1.92, 0.14]]), CLOTH), b('#0c0a14', [0, 1.68, 0.09], [0.17, 0.19, 0.1]), ...pair((s) => [bone(CLOTH, [s * 0.28, 1.4, 0], [s * 0.12, 1.08, 0.3], 0.1, 0.12), b('#d8d0e8', [s * 0.07, 1.06, 0.36], 0.05)]),
  // plays with both eyes shut, and has a tag round the neck with a room number nobody can check
  put(block(0.44, 0.22, 0.06, 0.04), '#e8e4da', [0, 1.1, 0.42], 1, [-0.5, 0, 0]), put(prism(0.035, 0.035, 0.03, 8), '#d8362a', [0.16, 1.12, 0.46], 1, [1.07, 0, 0]), put(box, '#2a2d38', [-0.16, 1.12, 0.455], [0.07, 0.022, 0.02], [-0.5, 0, 0]), put(box, '#2a2d38', [-0.16, 1.12, 0.455], [0.022, 0.07, 0.02], [-0.5, 0, 0]), put(prism(0.09, 0.09, 0.02, 6), '#e8b83a', [0, 1.36, 0.2], 1, [PI / 2, 0, 0]),
]
const owl = (): G[] => [b('#a87a50', [0, 0.2, 0], [0.15, 0.2, 0.14]), b('#e8d4b0', [0, 0.17, 0.07], [0.1, 0.14, 0.09]), b('#a87a50', [0, 0.43, 0.01], [0.14, 0.12, 0.12]), ...pair((s) => [b('#fff6e0', [s * 0.055, 0.45, 0.09], [0.055, 0.06, 0.04]), b(INK, [s * 0.05, 0.45, 0.125], 0.022), bone('#8a5f3a', [s * 0.09, 0.52, 0.02], [s * 0.13, 0.62, 0], 0.035, 0.006), bone('#8a5f3a', [s * 0.14, 0.3, 0], [s * 0.15, 0.04, -0.06], 0.06, 0.02)]), bone('#f0a04a', [0, 0.42, 0.12], [0, 0.38, 0.17], 0.022, 0.005), put(block(0.28, 0.2, 0.2, 0.03), '#f4f0e6', [0, -0.26, 0.04]), put(box, '#e8532a', [0, -0.25, 0.145], [0.16, 0.08, 0.01]), bone('#f4f0e6', [-0.08, -0.16, 0.04], [0, -0.02, 0.03], 0.01, 0.01), bone('#f4f0e6', [0.08, -0.16, 0.04], [0, -0.02, 0.03], 0.01, 0.01)]

/** nods off, further and further, and catches it at the last moment */
const doze: Move = (g, t, p) => { const u = (t * 0.22) % 1; const nod = p < 3 ? 0 : u < 0.85 ? (u / 0.85) ** 2 : 1 - (u - 0.85) / 0.15; g.position.y = 0.06 + Math.sin(t * 1.1) * 0.03 + (p < 0.35 ? Math.sin((p / 0.35) * PI) * 0.22 : 0); g.rotation.x = nod * 0.24; g.rotation.z = nod * 0.1 }
const who = (id: string) => MATES.find((f) => f.id === id)!

/** stairs at the end: up behind a chain, down in the dark */
const flight = (floor: number): G[] => [
  ...Array.from({ length: 7 }, (_, i) => put(box, i % 2 ? '#b8b2a4' : '#a8a294', [-HX - 0.15 - i * 0.28, 0.1 + i * 0.2, -0.7], [0.3, 0.2 + i * 0.02, 1.2])), ...Array.from({ length: 7 }, (_, i) => put(box, i % 2 ? '#a8a294' : '#989284', [-HX - 0.15 - i * 0.28, -0.1 - i * 0.2, 0.7], [0.3, 0.2, 1.2])), put(box, '#6fa38a', [-HX - 1, 0.55, 0], [2.1, 1.1, 0.08]), bone('#8a5a34', [-HX + 0.05, 1.12, 0], [-HX - 2, 1.3, 0], 0.045, 0.045),
  ...(floor === 5 ? [...[-1.28, -0.14].map((z) => put(prism(0.03, 0.05, 1, 6), '#e8b83a', [-HX + 0.2, 0.5, z])), ...Array.from({ length: 9 }, (_, i) => put(torus(0.05, 0.014), i % 2 ? '#d8362a' : '#f4f0e6', [-HX + 0.2, 0.92 - Math.sin((i / 8) * PI) * 0.16, -1.26 + i * 0.138], 1, [0, PI / 2, i % 2 ? 0.8 : 0]))] : []),
]
/** what is left of the fourth floor */
const pile = (): G[] => [
  ...[[-1.9, 0.3, -0.5, 0.5], [-1.7, 0.34, 0.6, -0.4], [-1.8, 0.95, 0, 0.1]].map(([x, y, z, r], i) => put(block(0.34, 1.9, 0.95, 0.08), ['#e8e4da', '#9ab8d0', '#e0c0b0'][i], [x, y + 0.65, z], 1, [r * 0.3, r, 0.22 + i * 0.08])), put(box, '#c89a62', [-0.9, 0.7, -0.4], [1.2, 0.07, 0.8], [0.1, 0.3, 0.5]), put(box, '#c89a62', [-0.6, 1.2, 0.5], [1.3, 0.07, 0.8], [0.3, -0.2, -0.4]), ...[0, 1, 2, 3].map((i) => bone('#5f7080', [-1.3 + i * 0.35, 0, -0.9 + i * 0.5], [-1 + i * 0.3, 1.5, -0.6 + i * 0.4], 0.03, 0.03)),
  put(hull([[0.2, 0, 0.16], [0.2, 0, -0.16], [0.05, 0.66, 0]]), '#f0c030', [-3.1, 0, 0.75]), put(prism(0.16, 0.12, 0.3, 10), '#3a6ac8', [-4.2, 0.15, -0.8]), put(prism(0.2, 0.15, 0.26, 10), '#d8483a', [-7, 0.13, 0.85]),
]

export default function Dorm({ game, floor = 5 }: { game: Game; floor?: 4 | 5 }) {
  const { locale } = useLocale()
  const zh = locale === 'zh'
  const m = useMemo(() => { const f = tiles(); f.wrapS = f.wrapT = THREE.RepeatWrapping; f.repeat.set(7, 0.75); const g = tiles(); g.wrapS = g.wrapT = THREE.RepeatWrapping; g.repeat.set(1.7, 1.8); return { wall: wall(), hall: f, room: g, six: words(zh ? '六楼\n暂未开放' : 'SIX\nnot open yet', 256, 160, '#b8322c', '#fff4e0', 44), sign: words(zh ? `东区宿舍 ${floor}F` : `EAST DORM ${floor}F`, 512, 96, '#2f6a56', '#f4f0e0', 52) } }, [zh, floor])
  const five = floor === 5
  return (
    <>
      <color attach="background" args={['#12100f']} />
      <mesh rotation={flat} receiveShadow><planeGeometry args={[HX * 2, HZ * 2 + 0.3]} /><meshStandardMaterial map={m.hall} roughness={five ? 0.55 : 0.2} metalness={five ? 0 : 0.15} /></mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, H, 0]}><planeGeometry args={[HX * 2, HZ * 2 + 0.3]} /><meshStandardMaterial color="#d8d4c8" /></mesh>
      <Wall map={m.wall} at={[0, HZ + 0.15]} w={HX * 2} turn={PI} />
      <Wall map={m.wall} at={[HX, 0]} w={HZ * 2 + 0.3} turn={-PI / 2} />
      {five ? <><Wall map={m.wall} at={[(-HX + L) / 2, -HZ - 0.15]} w={HX + L} /><Wall map={m.wall} at={[(HX + R) / 2, -HZ - 0.15]} w={HX - R} /></> : <Wall map={m.wall} at={[0, -HZ - 0.15]} w={HX * 2} />}
      <Solid rough={0.8} build={() => flight(floor)} />
      <mesh position={[-HX - 2.1, 1.4, 0]} rotation={[0, PI / 2, 0]}><planeGeometry args={[HZ * 2 + 0.3, 5]} /><meshBasicMaterial color="#0c0b10" /></mesh>
      <mesh position={[-HX + 1.2, 2.66, -HZ - 0.12]}><planeGeometry args={[1.9, 0.36]} /><meshStandardMaterial map={m.sign} roughness={0.7} /></mesh>
      {DOORS.map((x, i) => <group key={x}>{!(five && i === 2) && <Shut n={`${floor}0${i * 2 + 1}`} x={x} />}<Shut n={`${floor}0${i * 2 + 2}`} x={x + 1.5} back /></group>)}
      {/* strip lights, one of them nearly finished */}
      {[-8, 0, 8].map((x, i) => <Spin key={x} f={(g, t) => { g.visible = i !== 0 || Math.sin(t * 23) + Math.sin(t * 7.3) > -1.3 }}><mesh position={[x, H - 0.05, 0]}><boxGeometry args={[1.6, 0.06, 0.14]} /><meshBasicMaterial color={[1.9, 2, 1.9]} toneMapped={false} /></mesh></Spin>)}
      {!five && <Solid rough={0.8} build={pile} />}
      {five && (
        <>
          <mesh position={[-HX + 0.25, 1.75, -0.7]} rotation={[0, PI / 2, 0]}><planeGeometry args={[0.8, 0.5]} /><meshStandardMaterial map={m.six} roughness={0.7} emissive="#ffffff" emissiveMap={m.six} emissiveIntensity={0.25} /></mesh>
          <Ours game={game} />
          {/* from above you look in over the top of the front wall */}
          {[[L, OURS.x - 0.62], [OURS.x + 0.62, R]].map(([p, q]) => <group key={p}><Wall map={m.wall} at={[(p + q) / 2, -HZ - 0.15]} w={q - p} y={0.5} h={1} /><Wall map={m.wall} at={[(p + q) / 2, -HZ - 0.17]} w={q - p} turn={PI} /></group>)}
          <Spin f={(g) => { g.visible = game.view !== 'classic' }}>{[[L, OURS.x - 0.62], [OURS.x + 0.62, R]].map(([p, q]) => <Wall key={p} map={m.wall} at={[(p + q) / 2, -HZ - 0.15]} w={q - p} y={2} h={2} />)}<Wall map={m.wall} at={[OURS.x, -HZ - 0.15]} w={1.3} y={2.64} h={0.72} /></Spin>
          <mesh rotation={flat} position={[OURS.x, 0, (OURS.back + OURS.front) / 2]} receiveShadow><planeGeometry args={[OURS.w, OURS.front - OURS.back]} /><meshStandardMaterial map={m.room} roughness={0.6} /></mesh>
          <mesh rotation={[PI / 2, 0, 0]} position={[OURS.x, H, (OURS.back + OURS.front) / 2]}><planeGeometry args={[OURS.w, OURS.front - OURS.back]} /><meshStandardMaterial color="#d8d4c8" /></mesh>
          <Wall map={m.wall} at={[L, (OURS.back + OURS.front) / 2]} w={OURS.front - OURS.back} turn={PI / 2} /><Wall map={m.wall} at={[R, (OURS.back + OURS.front) / 2]} w={OURS.front - OURS.back} turn={-PI / 2} />
          {/* the night outside, and the lights of the town at the bottom of the hill */}
          <mesh position={[OURS.x, H / 2, OURS.back]}><planeGeometry args={[OURS.w, H]} /><meshBasicMaterial color="#1c2a4a" /></mesh>
          <Lit color={[1.6, 1.2, 0.6]} build={() => Array.from({ length: 34 }, (_, i) => put(box, '#fff', [L + 0.3 + ((i * 1.37) % (OURS.w - 0.6)), 0.95 + ((i * 0.31) % 0.5), OURS.back + 0.02], [0.03, 0.03, 0.01]))} />
          <Solid rough={0.7} build={room} />
          <Lit color={[0.5, 1.5, 1.9]} build={() => [[0.64, -3.1, 1], [0.64, -6.2, 1], [5.76, -3.1, -1], [5.76, -6.2, -1]].map(([x, z, s]) => put(box, '#fff', [x, 0.95, z], [0.012, 0.26, 0.4], [0, 0, s * 0.2]))} />
          <Spin f={(g, t) => { g.position.set(OURS.x, 2.72, -4.6); g.rotation.y = t * 5 }}><Solid build={() => [put(prism(0.1, 0.1, 0.16, 8), '#e8e4da'), ...[0, 1, 2].map((i) => put(box, '#e8e4da', [Math.cos(i * 2.094) * 0.42, 0, Math.sin(i * 2.094) * 0.42], [0.66, 0.02, 0.15], [0.12, -i * 2.094, 0]))]} /></Spin>
          <Spin f={(g, t) => { g.position.set(4.3, 1.42 + Math.abs(Math.sin(t * 5)) * 0.03, OURS.back + 0.35); g.rotation.y = Math.sin(t * 0.8) > 0.7 ? 0.9 : Math.sin(t * 0.8) < -0.7 ? -0.9 : 0 }}><Solid rough={0.8} build={owl} /></Spin>
          <One who={who('upstairs')} game={game} move={doze}><Solid rough={0.9} build={upstairs} /><Lit color={[0.5, 1.8, 2.2]} build={() => [put(box, '#fff', [0, 1.115, 0.452], [0.2, 0.13, 0.01], [-0.5, 0, 0])]} />
            <Spin f={(g) => { const p = game.poked.id === 'upstairs' ? air.t - game.poked.t : 9; g.position.set(0, 1.7, 0.18); g.scale.y = p < 3 ? 1 : 0.16 }}><Lit color={[2.2, 1.2, 3]} build={() => pair((s) => [b('#fff', [s * 0.065, 0, 0], [0.03, 0.034, 0.01])])} /></Spin>
            {[0, 1, 2].map((i) => <Spin key={i} f={(g, t) => { const p = game.poked.id === 'upstairs' ? air.t - game.poked.t : 9; const u = (t * 0.35 + i / 3) % 1; g.visible = p > 3; g.position.set(0.24 + u * 0.35 + Math.sin(t * 2 + i) * 0.04, 1.9 + u * 0.6, 0.1); g.scale.setScalar(0.4 + u * 0.8) }}><Lit color={[1.2, 1.4, 2]} build={() => [put(box, '#fff', [0, 0.07, 0], [0.15, 0.025, 0.02]), put(box, '#fff', [0, -0.07, 0], [0.15, 0.025, 0.02]), put(box, '#fff', [0, 0, 0], [0.19, 0.025, 0.02], [0, 0, 0.75])]} /></Spin>)}</One>
          {/* under the tiles: two rings and six marks, one for each bed at the other end */}
          <Spin f={(g, t) => { g.position.set(OURS.x, 0.025, -4.7); g.rotation.y = t * 0.3; g.scale.setScalar(1 + Math.sin(t * 1.4) * 0.03) }}><Lit color={[0.5, 1.3, 1.9]} build={() => [put(torus(0.72, 0.014), '#fff', [0, 0, 0], 1, flat), put(torus(0.52, 0.01), '#fff', [0, 0, 0], 1, flat), ...[0, 1, 2].map((i) => put(box, '#fff', [Math.sin(i * 2.094) * 0.26, 0, Math.cos(i * 2.094) * 0.26], [0.9, 0.006, 0.014], [0, i * 2.094, 0])), ...[0, 1, 2, 3, 4, 5].map((i) => put(box, '#fff', [Math.sin(i * 1.047) * 0.62, 0, Math.cos(i * 1.047) * 0.62], [0.09, 0.006, 0.05], [0, i * 1.047, 0]))]} /></Spin>
          <Chatter game={game} cast={MATES} />
          <Gate at={[12, 0, 0]} color="#ffb86a" size={0.62} />
        </>
      )}
    </>
  )
}
