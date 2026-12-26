import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import type { Game } from '../game'
import { BACK, BAYS, DECK, DOOR } from '../hangar'
import { ball, block, bone, half, hull, pair, prism, rock } from '../shape'
import { box, cyl, flat, type G, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

const PI = Math.PI
const [HX, H] = [9.8, 5.4]
const MID = (DECK + BACK) / 2
const LONG = BACK - DECK

const ground = () => painted(1024, 640, (x) => {
  x.fillStyle = '#39434f'; x.fillRect(0, 0, 1024, 640)
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { x.fillStyle = (i + j) % 2 ? '#424d5a' : '#3d4753'; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124) }
  // the way out, and a box for each of the four
  x.fillStyle = '#ffb52e'; for (const a of [392, 624]) x.fillRect(a, 0, 8, 640)
  for (let k = 0; k < 6; k++) { const y = 60 + k * 100; x.beginPath(); x.moveTo(470, y); x.lineTo(512, y + 40); x.lineTo(554, y); x.lineTo(554, y + 18); x.lineTo(512, y + 58); x.lineTo(470, y + 18); x.fill() }
  x.strokeStyle = '#e8edf2'; x.lineWidth = 6; x.font = '800 74px system-ui, sans-serif'; x.textAlign = 'center'; x.fillStyle = 'rgba(232,237,242,.85)'
  BAYS.forEach((b, i) => { const [u, v] = [((b.x + HX) / (HX * 2)) * 1024, ((b.z - DECK) / LONG) * 640]; x.setLineDash([26, 16]); x.strokeRect(u - 118, v - 118, 236, 236); x.setLineDash([]); x.fillText(`0${i + 1}`, u + (b.x < 0 ? 70 : -70), v + 108) })
})
const steel = () => painted(512, 256, (x) => { x.fillStyle = '#4d5a69'; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#5a6877' : '#546170'; x.fillRect(i * 128 + 4, 4, 120, 150); x.fillStyle = '#3e4956'; x.fillRect(i * 128 + 4, 172, 120, 80); for (let k = 0; k < 5; k++) { x.fillStyle = 'rgba(10,16,28,.4)'; x.fillRect(i * 128 + 22, 186 + k * 11, 84, 5) } } x.fillStyle = '#ffb52e'; x.fillRect(0, 156, 512, 12); x.fillStyle = '#20262e'; for (let k = 0; k < 16; k++) { x.beginPath(); x.moveTo(k * 32, 168); x.lineTo(k * 32 + 14, 168); x.lineTo(k * 32 + 26, 156); x.lineTo(k * 32 + 12, 156); x.fill() } })
const word = (t: string, bg: string, fg: string, w = 512, h = 96) => painted(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${h * 0.56}px system-ui, sans-serif`; x.fillText(t, w / 2, h * 0.53) })

/* ---- the four, nose towards +z ---- */
const saucer = (): G[] => [
  put(prism(1.55, 1.05, 0.3, 14), '#9aa6a8', [0, 0.72, 0]), put(prism(0.95, 1.55, 0.26, 14), '#b8c2c2', [0, 1.0, 0]), put(prism(1.6, 1.6, 0.08, 14), '#6f7c80', [0, 0.87, 0]), put(prism(0.6, 0.9, 0.2, 10), '#59656a', [0, 0.5, 0]),
  // bins for engines, lamps off a car, tape
  ...pair((s) => [put(prism(0.24, 0.3, 0.6, 10), '#7d8a90', [s * 0.62, 1.0, -1.35], 1, [PI / 2, 0, 0]), put(prism(0.31, 0.31, 0.07, 10), '#525d62', [s * 0.62, 1.0, -1.1], 1, [PI / 2, 0, 0]), put(prism(0.19, 0.15, 0.16, 12), '#d8dcd8', [s * 0.55, 0.93, 1.45], 1, [PI / 2, 0, 0]), bone('#59656a', [s * 0.95, 0.6, 0.55], [s * 1.2, 0.04, 0.8], 0.06, 0.05), put(prism(0.16, 0.18, 0.05, 8), '#59656a', [s * 1.2, 0.03, 0.8]), put(box, '#c8b088', [s * 1.05, 1.03, 0.2], [0.36, 0.02, 0.14], [0, s * 0.7, s * -0.36])]),
  bone('#59656a', [0, 0.6, -0.95], [0, 0.04, -1.25], 0.06, 0.05), put(prism(0.16, 0.18, 0.05, 8), '#59656a', [0, 0.03, -1.25]),
  ...pair((s) => [put(block(0.36, 0.4, 0.34, 0.05), '#8a5a3c', [s * 0.3, 1.2, -0.1])]), put(torus(0.13, 0.02), '#22262c', [-0.3, 1.38, 0.34], 1, [-0.6, 0, 0]), put(box, '#c8a070', [0.3, 1.5, -0.42], [0.2, 0.16, 0.2]), bone('#c8ccd0', [0.75, 1.1, -0.5], [0.95, 1.95, -0.6], 0.015, 0.01), put(rock, '#e8532a', [0.95, 1.97, -0.6], 0.045),
]
const STEEL = '#d3dae0'
const car = (): G[] => [
  put(hull([[0.78, 0.3, 1.75], [0.78, 0.5, 1.7], [0.82, 0.68, 0.55], [0.82, 0.74, -1.6], [0.8, 0.3, -1.7], [0.82, 0.3, 0]]), STEEL), put(hull([[0.7, 0.7, 0.6], [0.52, 1.12, -0.15], [0.52, 1.14, -0.7], [0.7, 0.74, -1.5]]), '#39424c'), put(box, STEEL, [0, 1.14, -0.42], [0.98, 0.03, 0.62]), put(box, '#2a3038', [0, 0.42, 0], [1.68, 0.06, 3.3]),
  // doors that go up, two vents, six cables and a fusion unit made from a coffee machine
  ...pair((s) => [put(hull([[0.02, 0, 0.5], [0.02, 0, -0.5], [0.03, 0.75, 0.42], [0.03, 0.75, -0.5]]), STEEL, [s * 0.58, 1.14, -0.3], 1, [0, 0, s * -0.75]), put(prism(0.17, 0.2, 0.42, 8), '#59636e', [s * 0.42, 0.92, -1.45], 1, [-0.7, 0, 0]), ...[1.1, -1.05].flatMap((z) => [put(prism(0.3, 0.3, 0.2, 14), '#1c2026', [s * 0.76, 0.3, z], 1, [0, 0, PI / 2]), put(prism(0.17, 0.17, 0.22, 8), '#c8d0d6', [s * 0.76, 0.3, z], 1, [0, 0, PI / 2])]), bone('#2a3038', [s * 0.84, 0.5, 0.9], [s * 0.84, 0.56, -1.4], 0.022, 0.022), put(box, '#f4f6f4', [s * 0.5, 0.48, 1.72], [0.34, 0.1, 0.03])]),
  put(prism(0.13, 0.16, 0.3, 10), '#f0ece0', [0, 1.0, -1.25]), put(prism(0.09, 0.09, 0.1, 10), '#d8483a', [0, 1.19, -1.25]), put(box, '#f0c040', [0, 0.42, -1.73], [0.44, 0.13, 0.02]),
]
const fighter = (): G[] => [
  put(hull([[0.13, 0.98, 2.1], [0.09, 1.08, 2.1], [0.3, 0.86, 0.2], [0.3, 1.22, 0], [0.32, 0.84, -1.35], [0.26, 1.3, -1.3]]), '#d8d6cc'), put(hull([[0.19, 1.2, 0.35], [0.14, 1.44, -0.15], [0.19, 1.24, -0.6]]), '#33404c'), ...pair((s) => [put(box, '#e0662a', [s * 0.2, 1.05, 1.1], [0.06, 0.1, 1])]),
  ...pair((s) => [1, -1].flatMap((v) => [
    put(hull([[0, 0.02, 0.35], [0, 0.02, -0.5], [0, -0.02, 0.35], [0, -0.02, -0.5], [1.4, 0.015, -0.1], [1.4, 0.015, -0.5]].map(([a, b, c]) => [a, b, c] as V3)), '#cfcdc4', [s * 0.25, 1.05 + v * 0.08, -0.7], [1, 1, 1], [0, 0, s * v * 0.24]),
    put(box, '#e0662a', [s * 1.0, 1.05 + v * 0.28, -0.95], [0.16, 0.05, 0.5], [0, 0, s * v * 0.24]), put(prism(0.17, 0.14, 0.75, 10), '#8f959a', [s * 0.48, 1.05 + v * 0.23, -0.85], 1, [PI / 2, 0, 0]), put(prism(0.13, 0.13, 0.05, 10), '#2a2f36', [s * 0.48, 1.05 + v * 0.23, -1.24], 1, [PI / 2, 0, 0]), bone('#a8aca8', [s * 1.6, 1.05 + v * 0.42, -1.1], [s * 1.6, 1.05 + v * 0.42, 0.75], 0.035, 0.02),
  ])),
  bone('#8f959a', [0, 0.9, 1.2], [0, 0.04, 1.35], 0.05, 0.05), ...pair((s) => [bone('#8f959a', [s * 0.24, 0.86, -0.7], [s * 0.4, 0.04, -0.8], 0.05, 0.05)]), put(prism(0.13, 0.13, 0.12, 10), '#e8ecee', [0, 1.33, -0.75]), put(half, '#5a8ac8', [0, 1.38, -0.75], [0.13, 0.13, 0.13]),
]
const BLUE = '#1f4a94'
const phone = (): G[] => [
  put(block(1.5, 0.16, 1.5, 0.03), '#1a3c78', [0, 0.08, 0]), put(box, BLUE, [0, 1.42, 0], [1.24, 2.56, 1.24]), ...pair((s) => pair((q) => [put(box, '#25559f', [s * 0.62, 1.42, q * 0.62], [0.16, 2.6, 0.16])])), put(box, '#25559f', [0, 2.72, 0], [1.44, 0.24, 1.44]), put(prism(0.62, 0.92, 0.16, 4), '#1a3c78', [0, 2.92, 0], 1, [0, PI / 4, 0]), put(prism(0.09, 0.11, 0.1, 8), '#c8d0d8', [0, 3.04, 0]),
  ...[0, 1, 2, 3].flatMap((k) => { const at = (x: number, y: number, z: number): V3 => [x * Math.cos((k * PI) / 2) + z * Math.sin((k * PI) / 2), y, -x * Math.sin((k * PI) / 2) + z * Math.cos((k * PI) / 2)]; return pair((s) => [...[0.55, 1.1].map((y) => put(box, '#183a72', at(s * 0.28, y, 0.625), [0.42, 0.42, 0.02], [0, (k * PI) / 2, 0])), put(box, '#e8f0f4', at(s * 0.28, 1.66, 0.65), [0.24, 0.3, 0.02], [0, (k * PI) / 2, 0])]) }),
]
const litter = (): G[] => [
  // tools on wheels, a cone or two, a trolley of fuel, the hoist
  put(block(1, 0.62, 0.5, 0.04), '#c8382e', [-2.6, 0.5, 18]), ...[0.32, 0.5, 0.68].map((y) => put(box, '#e8e4da', [-2.6, y, 18.26], [0.7, 0.02, 0.02])), ...pair((s) => [put(prism(0.08, 0.08, 0.06, 8), '#20242a', [-2.6 + s * 0.4, 0.09, 18.2], 1, [0, 0, PI / 2])]), bone('#c8ccd4', [-2.85, 0.85, 18], [-2.4, 0.87, 18.1], 0.03, 0.03), put(torus(0.07, 0.025), '#c8ccd4', [-2.92, 0.85, 17.98], 1, flat),
  ...([[-3.3, 8.2], [3.3, 8.2], [3.4, 13.2]] as const).flatMap(([x, z]) => [put(prism(0.04, 0.2, 0.52, 8), '#ff7a2e', [x, 0.28, z]), put(prism(0.12, 0.15, 0.12, 8), '#f8f4ea', [x, 0.3, z]), put(box, '#ff7a2e', [x, 0.02, z], [0.46, 0.04, 0.46])]),
]
/** overhead, and nearest the picture from above: left out of that one */
const beams = (): G[] => [
  ...pair((s) => [put(box, '#e8a02e', [s * 3.4, H - 0.3, MID], [0.22, 0.26, LONG]), ...[8.6, 12, 15.4, 18.6].map((z) => put(box, '#8b97a4', [s * (HX - 0.12), H / 2, z], [0.26, H, 0.34]))]), put(box, '#c8821e', [0, H - 0.52, 13.1], [7.2, 0.2, 0.5]), bone('#20242a', [1, H - 0.6, 13.1], [1, 3.7, 13.1], 0.02, 0.02), put(torus(0.13, 0.035, PI * 1.5), '#c8ccd4', [1, 3.55, 13.1]),
  // round the way out
  ...pair((s) => [put(box, '#8b97a4', [s * 6.3, 2.3, BACK - 0.1], [0.4, 4.6, 0.5])]), put(box, '#8b97a4', [0, 4.6, BACK - 0.1], [13, 0.4, 0.5]),
]
const jamb = (): G[] => [...pair((s) => [put(box, '#d9d2bf', [s * (DOOR.w + 0.12), DOOR.h / 2, DECK + 0.1], [0.24, DOOR.h, 0.5])]), put(box, '#d9d2bf', [0, DOOR.h + 0.1, DECK + 0.1], [DOOR.w * 2 + 0.48, 0.22, 0.5])]

/** opens for whoever comes, from either side: quick away, a small bounce, unhurried shut */
function Doors({ game }: { game: Game }) {
  const [root, a, b] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const k = useRef(0)
  const leaf = () => [put(box, '#5f7080', [0, DOOR.h / 2, 0], [DOOR.w - 0.02, DOOR.h, 0.07]), put(box, '#ffb52e', [0, 1.2, 0], [DOOR.w - 0.02, 0.12, 0.08]), put(box, '#3a4654', [0, 2.1, 0], [1.5, 0.6, 0.085])]
  useFrame((_, dt) => {
    if (!root.current || !a.current || !b.current) return
    root.current.visible = game.view !== 'classic'
    const want = Math.abs(game.x) < 3.4 && Math.abs(game.z - DECK) < 2.6 ? 1 : 0
    k.current += (want - k.current) * Math.min(1, dt * (want ? 7 : 3))
    const open = k.current + Math.sin(k.current * PI) * 0.03
    a.current.position.x = -DOOR.w / 2 - open * (DOOR.w - 0.15)
    b.current.position.x = DOOR.w / 2 + open * (DOOR.w - 0.15)
  })
  return <group ref={root} position={[0, 0, DECK + 0.1]}><group ref={a}><Solid metal={0.4} rough={0.4} build={leaf} /></group><group ref={b}><Solid metal={0.4} rough={0.4} build={leaf} /></group></group>
}

export default function Hangar({ game }: { game: Game }) {
  const { locale } = useLocale()
  const zh = locale === 'zh'
  const m = useMemo(() => {
    const side = steel(); side.wrapS = THREE.RepeatWrapping; side.repeat.set(3, 1)
    const p = new Float32Array(900)
    for (let i = 0; i < 300; i++) p.set([Math.sin(i * 12.9) * 105, Math.sin(i * 7.7) * 60 + 8, 110 + (i % 9)], i * 3)
    return { ground: ground(), side, sign: word(zh ? '机 库' : 'HANGAR', '#20262e', '#ffb52e'), help: word(zh ? '有 事 请 打 电 话' : 'TELEPHONE FOR HELP', '#10203c', '#ffffff', 512, 64), stars: new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)) }
  }, [zh])
  const veil = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(({ clock }) => { if (veil.current) veil.current.opacity = 0.13 + Math.sin(clock.elapsedTime * 1.7) * 0.025 })
  const at = (i: number): V3 => [BAYS[i].x, 0, BAYS[i].z]
  return (
    <>
      <pointLight position={[-4.6, 4.4, 13]} color="#ffd6a4" intensity={52} distance={13} />
      <pointLight position={[4.6, 4.4, 13]} color="#ffd6a4" intensity={52} distance={13} />
      <pointLight position={[0, 2.4, 18]} color="#4ab0ff" intensity={20} distance={9} />
      <mesh rotation={flat} position={[0, 0, MID]} receiveShadow><planeGeometry args={[HX * 2, LONG]} /><meshStandardMaterial map={m.ground} roughness={0.5} metalness={0.3} /></mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, H, MID]}><planeGeometry args={[HX * 2, LONG]} /><meshStandardMaterial color="#333d4a" roughness={0.9} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * HX, H / 2, MID]} rotation={[0, (-s * PI) / 2, 0]}><planeGeometry args={[LONG, H]} /><meshStandardMaterial map={m.side} roughness={0.6} metalness={0.25} /></mesh>)}
      {/* the far end, cut round the door on to space */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 8.05, H / 2, BACK]} rotation={[0, PI, 0]}><planeGeometry args={[3.5, H]} /><meshStandardMaterial color="#4d5a69" roughness={0.7} /></mesh>)}
      <mesh position={[0, 5, BACK]} rotation={[0, PI, 0]}><planeGeometry args={[12.6, 0.8]} /><meshStandardMaterial color="#4d5a69" roughness={0.7} /></mesh>
      <mesh position={[0, 2.25, BACK - 0.05]} rotation={[0, PI, 0]}><planeGeometry args={[12.4, 4.5]} /><meshBasicMaterial ref={veil} color={[0.05, 0.18, 0.42]} toneMapped={false} transparent opacity={0.14} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      <points geometry={m.stars}><pointsMaterial color="#dfe8ff" size={0.42} /></points>
      <Spin f={(g, t) => { g.position.set(-22, 14, 92); g.rotation.y = t * 0.02 }}><mesh geometry={ball} scale={9}><meshStandardMaterial color="#c8b8a8" emissive="#8a7a78" emissiveIntensity={0.6} roughness={1} /></mesh></Spin>
      {/* this side of the wall between; from above you look in over it */}
      <Spin f={(g) => { g.visible = game.view !== 'classic' }}>
        {[-1, 1].map((s) => <mesh key={s} position={[s * (HX + DOOR.w) / 2, H / 2, DECK + 0.24]}><planeGeometry args={[HX - DOOR.w, H]} /><meshStandardMaterial map={m.side} roughness={0.6} metalness={0.25} /></mesh>)}
        <mesh position={[0, (H + DOOR.h) / 2, DECK + 0.24]}><planeGeometry args={[DOOR.w * 2, H - DOOR.h]} /><meshStandardMaterial color="#546170" roughness={0.7} /></mesh>
      </Spin>
      <Solid rough={0.4} metal={0.3} build={jamb} />
      <Lit color={[2.4, 1.5, 0.5]} build={() => [...pair((s) => [put(box, '#fff', [s * (DOOR.w - 0.01), DOOR.h / 2, DECK - 0.1], [0.03, DOOR.h, 0.03])]), ...[8.8, 11.6, 14.4, 17.2].flatMap((z) => pair((s) => [put(box, '#fff', [s * (HX - 0.06), 4.5, z], [0.05, 0.1, 1.4])]))]} />
      <mesh position={[0, DOOR.h + 0.1, DECK - 0.16]} rotation={[0, PI, 0]}><planeGeometry args={[1.1, 0.2]} /><meshBasicMaterial map={m.sign} /></mesh>
      <Doors game={game} />
      <Solid rough={0.55} metal={0.2} build={litter} />
      <Spin f={(g) => { g.visible = game.view !== 'classic' }}><Solid rough={0.55} metal={0.2} build={beams} /></Spin>

      <Spin f={(g, t) => { g.position.set(BAYS[0].x, Math.sin(t * 1.3) * 0.015, BAYS[0].z); g.rotation.set(0, 0.9, Math.sin(t * 1.1) * 0.012) }}>
        <Solid rough={0.45} metal={0.35} build={saucer} />
        <mesh geometry={half} position={[0, 1.1, 0]} scale={[0.86, 0.82, 0.86]}><meshPhysicalMaterial color="#bfeee0" transparent opacity={0.24} roughness={0.05} depthWrite={false} /></mesh>
        <Lit color={[0.6, 2.2, 1.2]} build={() => [put(prism(0.42, 0.3, 0.05, 10), '#fff', [0, 0.39, 0]), ...pair((s) => [put(prism(0.15, 0.15, 0.02, 12), '#fff', [s * 0.55, 0.93, 1.54], 1, [PI / 2, 0, 0])])]} />
      </Spin>
      <group position={at(1)} rotation={[0, -0.75, 0]}>
        <Solid rough={0.32} metal={0.2} build={car} />
        <Lit color={[2.4, 1.5, 0.5]} build={() => pair((s) => [put(box, '#fff', [s * 0.5, 0.48, 1.742], [0.28, 0.06, 0.01])])} />
        <Lit color={[1, 1.8, 3]} build={() => [bone('#fff', [0, 0.95, -0.05], [0, 0.8, -0.02], 0.014, 0.014), ...pair((s) => [bone('#fff', [0, 0.95, -0.05], [s * 0.1, 1.05, -0.08], 0.014, 0.014), bone('#fff', [s * 0.84, 0.36, 1.3], [s * 0.84, 0.36, -1.5], 0.012, 0.012)])]} />
      </group>
      {/* two lines of fire, from next Tuesday */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Spin key={i} f={(g, t) => { const [u, s] = [0.4 + Math.floor(i / 2) * 0.42, i % 2 ? 0.76 : -0.76]; const [a, z] = [-0.75, -1.8 - u]; g.position.set(BAYS[1].x + Math.cos(a) * s + Math.sin(a) * z, 0.02, BAYS[1].z - Math.sin(a) * s + Math.cos(a) * z); g.scale.set(1, 0.7 + Math.sin(t * 9 + i * 2) * 0.3, 1) }}><Lit color={[2.6, 1.1, 0.2]} build={() => [put(hull([[0.07, 0, 0.12], [0.07, 0, -0.12], [0.02, 0.24, 0]]), '#fff')]} /></Spin>)}
      <group position={at(2)} rotation={[0, 0.6, 0]}><Solid rough={0.5} metal={0.2} build={fighter} /><Lit color={[2.6, 0.7, 0.9]} build={() => pair((s) => [1, -1].map((v) => put(prism(0.1, 0.1, 0.02, 10), '#fff', [s * 0.48, 1.05 + v * 0.23, -1.27], 1, [PI / 2, 0, 0])))} /></group>
      <Spin f={(g, t) => { g.position.set(-7 + Math.sin(t * 0.6) * 0.12, 0.3, 13.2); g.rotation.z = -Math.sin(t * 0.6) * 0.45 }}><Solid rough={0.5} build={() => [put(ball, '#f2efe6', [0, 0, 0], 0.3), put(torus(0.19, 0.04), '#e0762a', [0, 0, 0.22]), put(torus(0.19, 0.04), '#e0762a', [0.22, 0, 0], 1, [0, PI / 2, 0])]} /></Spin>
      <Spin f={(g, t) => { g.position.set(-7 + Math.sin(t * 0.6) * 0.18, 0.56, 13.2); g.rotation.set(0, Math.sin(t * 0.9) * 0.8 + 0.8, -Math.sin(t * 0.6) * 0.12) }}><Solid rough={0.5} build={() => [put(half, '#f2efe6', [0, 0, 0], [0.19, 0.19, 0.19]), put(prism(0.193, 0.193, 0.03, 14), '#e0762a', [0, 0.02, 0]), put(ball, '#16181e', [0, 0.1, 0.15], 0.05), bone('#c8ccd4', [0.05, 0.18, 0], [0.05, 0.32, 0], 0.008, 0.005)]} /></Spin>
      <Spin f={(g, t) => { const w = Math.sin(t * 0.5) > 0.93 ? 1 : 0; g.position.set(BAYS[3].x, 0, BAYS[3].z); g.rotation.y = -PI / 2 + 0.5 + Math.sin(t * 34) * 0.012 * w }}>
        <Solid rough={0.6} build={phone} />
        <Lit color={[1.8, 1.8, 1.4]} build={() => [0, 1, 2, 3].flatMap((k) => pair((s) => [put(box, '#fff', [s * 0.28 * Math.cos((k * PI) / 2) + 0.664 * Math.sin((k * PI) / 2), 2.12, -s * 0.28 * Math.sin((k * PI) / 2) + 0.664 * Math.cos((k * PI) / 2)], [0.42, 0.42, 0.02], [0, (k * PI) / 2, 0])]))} />
        {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0.725 * Math.sin((k * PI) / 2), 2.72, 0.725 * Math.cos((k * PI) / 2)]} rotation={[0, (k * PI) / 2, 0]}><planeGeometry args={[1.2, 0.15]} /><meshBasicMaterial map={m.help} /></mesh>)}
        <Spin f={(g, t) => { g.scale.setScalar(0.6 + Math.max(0, Math.sin(t * 2.4)) * 0.5); g.position.y = 3.14 }}><mesh geometry={cyl} scale={[0.08, 0.14, 0.08]}><meshBasicMaterial color={[1.6, 2, 2.6]} toneMapped={false} /></mesh></Spin>
      </Spin>
    </>
  )
}
