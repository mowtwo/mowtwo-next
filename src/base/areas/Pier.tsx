import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import { GROUND, SEA } from '../../spring/set'
import { air } from '../air'
import { KEYS } from '../beat'
import type { Game } from '../game'
import { PIER } from '../pier'
import { ball, block, bone, half, hull, pair, plate, prism, star } from '../shape'
import { box, type G, Lit, painted, put, Solid, Spin, torus } from './shared'

const PI = Math.PI
const WET = SEA - GROUND
const { w: W, from: A, deck: D, end: E, dx: X } = PIER
const WOOD = ['#a8835c', '#9c7850', '#b38d66', '#946f49']
const planks = (): G[] => [
  ...Array.from({ length: Math.round((D - A) / 0.36) }, (_, i) => put(box, WOOD[(i * 7) % 4], [0, -0.05, A + 0.2 + i * 0.36], [W * 2, 0.1, 0.33])), ...Array.from({ length: Math.round((E - D) / 0.4) }, (_, i) => put(box, WOOD[(i * 5 + 1) % 4], [0, -0.05, D + 0.2 + i * 0.4], [X * 2, 0.1, 0.37])),
  ...pair((s) => [put(box, '#6f5236', [s * (W - 0.15), -0.18, (A + D) / 2], [0.2, 0.18, D - A]), ...[5.2, 7.3, 9.4].flatMap((z) => [put(prism(0.12, 0.14, 1.9, 8), '#5f4630', [s * (W - 0.1), -0.6, z]), put(prism(0.1, 0.12, 0.5, 8), '#6f5236', [s * W, 0.24, z])]), ...[D + 0.3, 14.2, E - 0.3].map((z) => put(prism(0.16, 0.18, 2.1, 8), '#5f4630', [s * (X - 0.2), -0.6, z])), bone('#d8c49a', [s * W, 0.42, 5.2], [s * W, 0.3, 6.25], 0.025, 0.025), bone('#d8c49a', [s * W, 0.3, 6.25], [s * W, 0.42, 7.3], 0.025, 0.025), bone('#d8c49a', [s * W, 0.42, 7.3], [s * W, 0.3, 8.35], 0.025, 0.025), bone('#d8c49a', [s * W, 0.3, 8.35], [s * W, 0.42, 9.4], 0.025, 0.025)]),
  // the gate on to the deck: spring, with the character the right way up, which is upside down
  ...pair((s) => [put(prism(0.09, 0.12, 3, 8), '#a8322c', [s * 1.72, 1.5, 11.8])]), put(box, '#a8322c', [0, 2.95, 11.8], [4.1, 0.16, 0.18]), put(box, '#c8443a', [0, 2.62, 11.8], [3.5, 0.1, 0.1]),
  // board, bench
  ...pair((s) => [put(box, '#7a5a3a', [2.3 + s * 0.68, 1.05, 12.1], [0.1, 2.1, 0.1])]), put(box, '#7a5a3a', [2.3, 1.42, 12.08], [1.5, 1.3, 0.06]), put(hull([[0.9, 0, 0.3], [0.9, 0, -0.3], [0.8, 0.22, 0]]), '#8a4a3a', [2.3, 2.1, 12.1]),
  put(box, '#b38d66', [0.2, 0.46, 16.5], [1.7, 0.07, 0.45]), ...pair((s) => [put(box, '#6f5236', [0.2 + s * 0.68, 0.22, 16.5], [0.09, 0.44, 0.4])]),
  // lobster pots, a coil
  ...[[5.7, 16.2, 0.2], [5.1, 16.4, -0.1]].flatMap(([x, z, r]) => [put(block(0.55, 0.4, 0.45, 0.06), '#8a7a58', [x, 0.2, z], 1, [0, r, 0]), put(box, '#5a4c34', [x, 0.2, z], [0.57, 0.03, 0.47], [0, r, 0])]), ...[0, 1, 2].map((i) => put(torus(0.26 - i * 0.02, 0.035), '#d8c49a', [2.9, 0.04 + i * 0.06, 16.3], 1, [PI / 2, 0, 0])),
]
/** eight painted planks, a little proud of the others; each gives when you tread on it */
const PAINT = ['#c8584a', '#d88a4a', '#d8b84a', '#7aa85a', '#4a9a94', '#4a7ab0', '#7a62a8', '#b0608a']
function Notes({ game }: { game: Game }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    g.current?.children.forEach((c, i) => {
      const m = c as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
      const k = Math.max(0, 1 - (game.planks.now - game.planks.lit[i]) / 0.7)
      m.position.y = 0.012 - k * 0.03
      m.material.emissiveIntensity = k * 1.5
    })
  })
  return <group ref={g}>{KEYS.map((z, i) => <mesh key={z} position={[0, 0.012, z]} receiveShadow><boxGeometry args={[2.5 - i * 0.07, 0.05, 0.42]} /><meshStandardMaterial color={PAINT[i]} emissive={PAINT[i]} emissiveIntensity={0} roughness={0.75} /></mesh>)}</group>
}
const tower = (): G[] => [
  put(prism(0.85, 1, 0.5, 10), '#8d857a', [0, 0.25, 0]), ...[0, 1, 2, 3, 4].map((i) => put(prism(0.66 - i * 0.055 - 0.055, 0.66 - i * 0.055, 0.8, 12), i % 2 ? '#d8483a' : '#f4f0e6', [0, 0.9 + i * 0.8, 0])), put(prism(0.62, 0.55, 0.12, 12), '#3a4654', [0, 4.55, 0]), ...Array.from({ length: 8 }, (_, i) => bone('#3a4654', [Math.sin(i * 0.785) * 0.55, 4.6, Math.cos(i * 0.785) * 0.55], [Math.sin(i * 0.785) * 0.55, 4.88, Math.cos(i * 0.785) * 0.55], 0.015, 0.015)), put(torus(0.55, 0.018), '#3a4654', [0, 4.88, 0], 1, [PI / 2, 0, 0]),
  put(prism(0.04, 0.44, 0.4, 10), '#d8483a', [0, 5.5, 0]), put(ball, '#e8b83a', [0, 5.74, 0], 0.07), put(box, '#6f4a2e', [0.72, 0.95, 0.35], [0.1, 0.95, 0.5], [0, -0.45, 0]),
]
const tree = (): G[] => [
  put(prism(0.3, 0.36, 0.3, 8), '#8a7a58', [0, 0.15, 0]), ...[0, 1, 2, 3].map((i) => put(prism(0.12 + (3 - i) * 0.1, 0.72 - i * 0.15, 0.55, 9), i % 2 ? '#2f7a5a' : '#38896a', [0, 0.55 + i * 0.42, 0])), ...Array.from({ length: 15 }, (_, i) => { const u = i / 15; const r = 0.7 - u * 0.52; return put(ball, ['#ff7a3a', '#ffd23d', '#f4f0e6', '#4ab0d8'][i % 4], [Math.sin(i * 2.2) * r, 0.42 + u * 1.55, Math.cos(i * 2.2) * r], 0.085) }), put(plate(star(0.2, 0.09), 0.05), '#ffb84a', [0, 2.3, 0]),
]
/** the boat that only comes out once a year */
const dragon = (): G[] => [
  put(hull([[0.42, 0.28, 1.6], [0.42, 0.28, -1.6], [0.26, -0.1, 1.4], [0.26, -0.1, -1.4], [0.1, 0.42, 2.3], [0.1, 0.42, -2.3]]), '#c8342c'), put(box, '#6f3a24', [0, 0.29, 0], [0.68, 0.03, 3.2]), ...[-1.2, -0.6, 0, 0.6, 1.2].map((z) => put(box, '#e8b83a', [0, 0.33, z], [0.8, 0.05, 0.14])), ...pair((s) => [put(box, '#e8b83a', [s * 0.42, 0.2, 0], [0.03, 0.06, 3.2]), ...[-0.9, 0, 0.9].map((z) => bone('#d8b080', [s * 0.4, 0.4, z], [s * 0.95, -0.12, z - 0.2], 0.02, 0.05))]),
  put(prism(0.2, 0.2, 0.26, 12), '#d8483a', [0, 0.5, 1.25]), put(prism(0.205, 0.205, 0.03, 12), '#f8ecd0', [0, 0.64, 1.25]),
  bone('#2f9a5a', [0, 0.4, 2.2], [0, 0.95, 2.55], 0.17, 0.13), put(hull([[0.15, 0.95, 2.4], [0.17, 1.15, 2.45], [0.1, 0.98, 3], [0.09, 1.1, 2.98], [0.12, 1.2, 2.6]]), '#38ab66'), put(hull([[0.1, 0.88, 2.5], [0.07, 0.87, 2.9], [0.1, 0.93, 2.5]]), '#e8d8b0'), ...pair((s) => [bone('#e8b83a', [s * 0.09, 1.18, 2.5], [s * 0.2, 1.46, 2.25], 0.035, 0.012), put(ball, '#fff8e0', [s * 0.12, 1.14, 2.72], 0.05), put(ball, '#16181e', [s * 0.14, 1.14, 2.75], 0.026), bone('#e8532a', [s * 0.1, 0.98, 2.95], [s * 0.3, 1.1, 3.15], 0.014, 0.006)]), bone('#2f9a5a', [0, 0.4, -2.2], [0, 0.95, -2.6], 0.13, 0.03), put(hull([[0.02, 0.8, -2.5], [0.02, 1.25, -2.75], [0.02, 0.95, -2.9]]), '#e8b83a'),
]
const trawler = (): G[] => [
  put(hull([[0.8, 0.5, 1.1], [0.8, 0.45, -1.7], [0.55, -0.25, 0.9], [0.55, -0.25, -1.6], [0.08, 0.85, 2.3]]), '#2f6a9a'), put(box, '#e8e0cc', [0, 0.5, -0.4], [1.4, 0.05, 2.3]), put(block(0.9, 0.85, 0.9, 0.06), '#f4f0e6', [0, 0.95, -0.9]), put(box, '#d8483a', [0, 1.42, -0.88], [1.1, 0.09, 1.15]), ...pair((s) => [put(box, '#33506a', [s * 0.22, 1.08, -0.44], [0.3, 0.3, 0.02])]), bone('#8a5a34', [0, 0.5, 0.35], [0, 2.4, 0.35], 0.045, 0.03), bone('#8a5a34', [0, 1.1, 0.35], [0, 1.9, 1.7], 0.03, 0.02), ...pair((s) => [put(ball, '#ff7a3a', [s * 0.85, 0.3, 0.6], 0.12), put(ball, '#ff7a3a', [s * 0.86, 0.3, -0.2], 0.12)]),
]
const FEASTS = { zh: ['春节', '元宵', '情人节', '愚人节', '端午', '七夕', '中秋', '国庆', '1024', '万圣节', '冬至', '圣诞', '元旦'], en: ['Spring', 'Lanterns', 'Valentine', 'April 1', 'Dragon boats', 'Qixi', 'Mid-autumn', 'Oct 1', '1024', 'Halloween', 'Solstice', 'Christmas', 'New Year'] }

export default function Pier({ glow, game }: { glow: THREE.Material; game: Game }) {
  const { locale } = useLocale()
  const m = useMemo(() => {
    const zh = locale === 'zh'
    return {
      board: painted(512, 440, (x) => { x.fillStyle = '#f6ecd2'; x.fillRect(0, 0, 512, 440); x.textAlign = 'center'; x.fillStyle = '#a8322c'; x.font = '700 48px system-ui, sans-serif'; x.fillText(zh ? '海上节日表' : 'COMING UP', 256, 62); x.font = `500 ${zh ? 36 : 27}px system-ui, sans-serif`; FEASTS[zh ? 'zh' : 'en'].forEach((f, i) => { const [a, b] = [i < 12 ? 98 + (i % 3) * 158 : 256, 128 + Math.floor(i / 3) * 64]; x.fillStyle = ['#d8483a', '#2f7a9a', '#c8862a', '#4a8a4a'][i % 4]; x.fillText(f, a, b) }) }),
      fu: painted(128, 128, (x) => { x.translate(64, 64); x.fillStyle = '#d8281f'; x.save(); x.rotate(PI / 4); x.fillRect(-42, -42, 84, 84); x.restore(); x.rotate(PI); x.fillStyle = '#ffd24a'; x.font = '700 56px "Kaiti SC", STKaiti, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('福', 0, 3) }),
    }
  }, [locale])
  const ray = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.86, 0.55), transparent: true, opacity: 0.02, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), [])
  const beam = useRef(ray)
  const orb = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => { beam.current.opacity = 0.01 + air.night * 0.06; orb.current?.color.setRGB(0.95 + air.night * 0.15, 0.82 + air.night * 0.1, 0.5 + air.night * 0.05) })
  return (
    <>
      <Solid rough={0.8} build={planks} />
      <Notes game={game} />
      <mesh position={[2.3, 1.42, 12.13]}><planeGeometry args={[1.38, 1.18]} /><meshStandardMaterial map={m.board} roughness={0.8} /></mesh>
      {[1, -1].map((s) => <mesh key={s} position={[0, 2.62, 11.8 + s * 0.11]} rotation={[0, s > 0 ? 0 : PI, 0]}><planeGeometry args={[0.72, 0.72]} /><meshStandardMaterial map={m.fu} transparent roughness={0.8} /></mesh>)}
      {[-1.15, 1.15].map((x) => <Spin key={x} f={(g, t) => { g.position.set(x, 2.5, 11.8); g.rotation.z = Math.sin(t * 1.4 + x) * 0.06 }}><mesh position={[0, -0.26, 0]} scale={[0.2, 0.17, 0.2]} geometry={ball}><meshStandardMaterial color="#e0342a" emissive="#ff4a20" emissiveIntensity={0.7} roughness={0.7} /></mesh><Solid build={() => [put(prism(0.1, 0.1, 0.05, 8), '#e8b83a', [0, -0.09, 0]), put(prism(0.1, 0.1, 0.05, 8), '#e8b83a', [0, -0.42, 0]), bone('#e8b83a', [0, -0.44, 0], [0, -0.68, 0], 0.03, 0.045)]} /></Spin>)}
      {/* lamps down both sides */}
      {[5.2, 9.4].flatMap((z) => [-1, 1].map((s) => <group key={`${z}${s}`} position={[s * W, 0, z]}><Solid build={() => [put(prism(0.035, 0.05, 1.5, 6), '#4a3a2c', [0, 0.9, 0]), put(prism(0.05, 0.16, 0.12, 6), '#4a3a2c', [0, 1.86, 0])]} /><mesh geometry={ball} position={[0, 1.72, 0]} scale={0.1} material={glow} /></group>))}
      <group position={[-5, 0, 13.1]}>
        <Solid rough={0.7} build={tower} />
        <mesh position={[0, 4.95, 0]} material={glow}><cylinderGeometry args={[0.32, 0.32, 0.62, 10]} /></mesh>
        <Spin f={(g, t) => { g.position.y = 4.95; g.rotation.y = t * 0.45 }}>{[0, PI].map((r) => <mesh key={r} rotation={[0, r, PI / 2]} position={[r ? 4.6 : -4.6, 0, 0]} material={ray}><coneGeometry args={[1.1, 9, 12, 1, true]} /></mesh>)}</Spin>
      </group>
      <group position={[-4.4, 0, 16]}><Solid rough={0.75} build={tree} /></group>
      <group position={[4.7, 0, 13]}>
        <Solid rough={0.8} build={() => [put(half, '#8a6a48', [0, 0.32, 0], [0.62, -0.32, 0.62]), put(prism(0.62, 0.62, 0.06, 12), '#a8835c', [0, 0.32, 0]), bone('#2a2f38', [0.5, 0.3, 0.3], [0.9, 0.03, 0.8], 0.02, 0.02), bone('#2a2f38', [0.9, 0.03, 0.8], [1.6, 0.03, 0.5], 0.02, 0.02)]} />
        <Spin f={(g, t) => { g.position.y = 1.22 + Math.sin(t * 0.9) * 0.04; g.rotation.y = t * 0.1 }}><mesh geometry={ball} scale={0.68}><meshBasicMaterial ref={orb} toneMapped={false} /></mesh><Lit color={[0.78, 0.6, 0.32]} build={() => [[0.4, 0.3, 0.55, 0.15], [-0.35, -0.1, 0.58, 0.2], [0.1, -0.4, 0.55, 0.13], [-0.5, 0.35, -0.35, 0.18], [0.55, -0.1, -0.4, 0.16]].map(([x, y, z, r]) => put(ball, '#fff', [x * 0.93, y * 0.93, z * 0.93], [r, r, r * 0.5]))} /></Spin>
      </group>
      <Spin f={(g, t) => { g.position.set(-4.1, WET + 0.12 + Math.sin(t * 1.1) * 0.05, 8); g.rotation.set(Math.sin(t * 0.8) * 0.02, 0.08, Math.sin(t * 1.3) * 0.04) }}><Solid rough={0.6} build={dragon} /></Spin>
      <Spin f={(g, t) => { g.position.set(8.1, WET + 0.22 + Math.sin(t * 0.9 + 1) * 0.06, 14.2); g.rotation.set(Math.sin(t * 0.7) * 0.03, -0.12, Math.sin(t * 1.1) * 0.05) }}><Solid rough={0.7} build={trawler} /></Spin>
    </>
  )
}
