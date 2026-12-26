import { useMemo } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import { air } from '../air'
import type { Game } from '../game'
import { CHAINED, LR, PAPERS, READ, READERS, SEALED } from '../library'
import { block, bone, hull, pair, prism } from '../shape'
import { Chatter, type Move, One, shake } from './cast'
import { exam, noter, sealer, shade, shelver, typer } from './diners'
import { words } from './Dorm'
import { plain } from './seats'
import { box, flat, type G, Gate, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

/** The round library: books all the way round and up, green lamps, and a sky painted on the ceiling. */
const PI = Math.PI
const WALL = LR + 0.75
const TOP = 6.6
const [OAK, DARK, GILT] = ['#8a5a34', '#5f3a22', '#d8a84a']
const BOOKS = ['#a8322c', '#2f5a8a', '#3a7a5a', '#c89a3a', '#6a3a7a', '#d8cdb8', '#3a3f4e', '#b8623a', '#4a8a9a', '#8a2f4a']
const rnd = (i: number) => { const v = Math.sin(i * 57.3 + 2.7) * 43758.5453; return v - Math.floor(v) }
/** round the room: 0 is the far side, and the angle goes to the right */
const ring = (a: number, r: number, y: number): V3 => [Math.sin(a) * r, y, -Math.cos(a) * r]
/** one bay of shelves, bent to the wall by being short */
const bay = (a: number, wide: number, y0: number, rows: number, each: number, count: number, seed: number): G[] => {
  const at = (g: G[]) => g.map((q) => q.translate(0, 0, -LR - 0.3).rotateY(-a))
  const h = rows * each
  return at([
    put(box, DARK, [0, y0 + h / 2, -0.2], [wide, h, 0.05]), ...pair((s) => [put(box, OAK, [s * (wide / 2 - 0.03), y0 + h / 2, 0], [0.09, h + 0.1, 0.46])]), ...Array.from({ length: rows + 1 }, (_, i) => put(box, OAK, [0, y0 + i * each, 0], [wide, 0.06, 0.46])),
    ...Array.from({ length: rows }, (_, r) => Array.from({ length: count }, (_, i) => {
      const k = seed * 97 + r * 31 + i
      if (rnd(k) < 0.07) return []
      const w = (wide - 0.2) / count; const tall = each * (0.6 + rnd(k + 5) * 0.27)
      return [put(box, BOOKS[Math.floor(rnd(k + 9) * BOOKS.length)], [-wide / 2 + 0.1 + (i + 0.5) * w, y0 + r * each + 0.03 + tall / 2, 0.02], [w * (0.72 + rnd(k + 3) * 0.22), tall, 0.32], [0, 0, rnd(k + 1) > 0.9 ? 0.12 : 0])]
    }).flat()).flat(),
  ])
}
const BAYS = Array.from({ length: 15 }, (_, i) => (i - 7) * 0.262)
const shelves = (): G[] => [...BAYS.flatMap((a, i) => bay(a, 2.7, 0.08, 4, 0.78, 11, i)), ...[-1, 1].flatMap((s) => [2.13, 2.39, 2.65].flatMap((a, i) => bay(s * a, 2.7, 0.08, 2, 0.5, 11, 40 + i * s)))]
const upstairs = (): G[] => [
  ...BAYS.flatMap((a, i) => bay(a, 2.7, 3.75, 3, 0.7, 9, 20 + i)),
  // the gallery and its rail
  ...Array.from({ length: 30 }, (_, i) => { const a = (i - 14.5) * 0.131; const [x, , z] = ring(a, LR - 0.35, 0); const [u, , w] = ring(a, LR - 0.95, 0); return [put(box, OAK, [x, 3.6, z], [1.42, 0.12, 1.25], [0, -a, 0]), put(box, GILT, [u, 3.6, w], [1.32, 0.16, 0.05], [0, -a, 0]), put(box, DARK, [u, 4.45, w], [1.32, 0.07, 0.1], [0, -a, 0]), ...[-0.42, 0, 0.42].map((d) => { const [p, , q] = ring(a + d / LR, LR - 0.95, 0); return bone(DARK, [p, 3.65, q], [p, 4.42, q], 0.025, 0.025) })] }).flat(),
  ...[-1.9, -1.15, -0.4, 0.4, 1.15, 1.9].flatMap((a) => { const [x, , z] = ring(a + 0.03, LR - 0.8, 0); return [put(prism(0.13, 0.15, 3.5, 10), '#e8dcc4', [x, 1.78, z]), put(prism(0.22, 0.15, 0.18, 10), GILT, [x, 3.46, z]), put(prism(0.18, 0.22, 0.16, 10), GILT, [x, 0.08, z])] }),
]
const lamp = (x: number, z: number): G[] => [put(prism(0.09, 0.12, 0.04, 10), GILT, [x, 0.82, z]), bone(GILT, [x, 0.83, z], [x, 1.16, z], 0.016, 0.016), put(new THREE.CylinderGeometry(0.1, 0.1, 0.44, 10, 1, false, 0, PI), '#2f8a5a', [x, 1.16, z], 1, [0, 0, PI / 2])]
const furniture = (): G[] => [
  // the paper rack: today's on top, one open on the ledge
  ...pair((s) => [put(box, DARK, [PAPERS.x + s * 0.7, 0.85, PAPERS.z], [0.08, 1.7, 0.5])]), put(box, OAK, [PAPERS.x, 1.74, PAPERS.z], [1.56, 0.1, 0.56]), ...[0, 1, 2].flatMap((r) => [put(box, OAK, [PAPERS.x, 0.3 + r * 0.46, PAPERS.z], [1.4, 0.05, 0.46]), ...[0, 1, 2].flatMap((i) => [put(block(0.36, 0.4, 0.03, 0.006), ['#f4efe2', '#d8483a', '#2f7f9a', '#e8b04a'][(i + r) % 4], [PAPERS.x - 0.44 + i * 0.44, 0.52 + r * 0.46, PAPERS.z - 0.12], 1, [0.28, 0, 0]), put(box, (i + r) % 4 ? '#fff4e0' : '#23272f', [PAPERS.x - 0.44 + i * 0.44, 0.6 + r * 0.46, PAPERS.z - 0.125], [0.27, 0.06, 0.03], [0.28, 0, 0])])]),
  // the librarian’s ring, with a gap nobody has found
  ...Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * PI * 2; return [put(block(0.62, 1, 0.42, 0.03), i % 2 ? OAK : '#94623a', [Math.sin(a) * 1.3, 0.5, Math.cos(a) * 1.3], 1, [0, a, 0]), put(box, DARK, [Math.sin(a) * 1.3, 1.03, Math.cos(a) * 1.3], [0.64, 0.06, 0.52], [0, a, 0])] }).flat(),
  ...[0, 1, 2, 3].map((i) => put(box, BOOKS[i], [-1, 1.09 + i * 0.07, 0.86], [0.36, 0.065, 0.26], [0, i * 0.3, 0])), put(prism(0.09, 0.12, 0.08, 10), GILT, [0.75, 1.11, 1.05]), put(block(0.5, 0.34, 0.03, 0.01), '#23272f', [1.16, 1.3, 0.5], 1, [0, 0.9, 0]),
  ...READ.flatMap(([x, z], i) => [
    put(block(4.2, 0.08, 1.05, 0.03), OAK, [x, 0.76, z]), ...pair((s) => pair((q) => [put(prism(0.07, 0.05, 0.72, 8), DARK, [x + s * 1.9, 0.36, z + q * 0.4])])), ...lamp(x - 1, z), ...lamp(x + 1, z),
    ...pair((s) => [-1.35, 0, 1.35].flatMap((d) => plain(DARK, x + d, z + s * 0.86, 0, s > 0 ? 0 : PI))).map((g) => g),
    ...(i > 1 ? [] : [put(block(0.4, 0.05, 0.3, 0.02), BOOKS[i * 3], [x + 1.4, 0.83, z + 0.2], 1, [0, 0.4, 0])]),
  ]),
  // a wall of revision, a flask, and the word it always stops at
  ...[-6.25, -4.15].flatMap((x, k) => Array.from({ length: 9 }, (_, i) => put(box, BOOKS[(i * 3 + k) % 10], [x + Math.sin(i) * 0.03, 0.84 + i * 0.085, 2.3], [0.42, 0.08, 0.3], [0, Math.sin(i * 2 + k) * 0.16, 0]))), put(prism(0.07, 0.07, 0.3, 10), '#3a7ac0', [-4.6, 0.96, 2.5]), put(prism(0.05, 0.06, 0.07, 10), '#c8ccd4', [-4.6, 1.14, 2.5]),
  // one cup, one seat
  put(prism(0.09, 0.08, 0.26, 12), '#ff9ab0', [-5.2, 0.94, -2.65]), put(prism(0.095, 0.095, 0.04, 12), '#fff4f8', [-5.2, 1.08, -2.65]),
  // the heaviest book, and what it has done to the table
  put(block(0.95, 0.5, 0.7, 0.04), '#c8262a', [5.2, 1.06, -2.4]), put(box, '#f8f4e8', [5.2, 1.06, -2.06], [0.87, 0.42, 0.06]), put(box, GILT, [5.2, 1.32, -2.4], [0.7, 0.012, 0.12]),
  // the plinth, the lectern with the other one on it
  put(block(1, 0.8, 0.9, 0.06), '#8f8a7e', [CHAINED.x, 0.4, CHAINED.z]), put(block(1.12, 0.1, 1, 0.03), '#a9a294', [CHAINED.x, 0.85, CHAINED.z]), ...pair((s) => [bone('#5a6068', [CHAINED.x + s * 0.5, 0.86, CHAINED.z + 0.4], [CHAINED.x + s * 0.5, 0.02, CHAINED.z + 0.62], 0.03, 0.03)]),
  put(prism(0.16, 0.34, 1, 8), '#f0e4ec', [SEALED.x, 0.5, SEALED.z]), put(block(0.7, 0.08, 0.6, 0.03), GILT, [SEALED.x, 1.03, SEALED.z], 1, [0.3, 0, 0]),
  // the ladder
  ...pair((s) => [bone(OAK, [-1.6 + s * 0.24, 0, -9.35], [-1.6 + s * 0.2, 3.5, -9.98], 0.035, 0.03)]), ...Array.from({ length: 9 }, (_, i) => bone('#a8733e', [-1.83, 0.35 + i * 0.36, -9.41 - i * 0.065], [-1.37, 0.35 + i * 0.36, -9.41 - i * 0.065], 0.02, 0.02)),
]
const parquet = () => painted(1024, 1024, (x) => {
  x.fillStyle = '#9a6a40'; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) { x.fillStyle = ['#a27246', '#93623a', '#aa7a4c', '#9c6c42'][(i * 3 + j * 7) % 4]; if ((i + j) % 2) for (let k = 0; k < 4; k++) x.fillRect(i * 32 + 1, j * 32 + k * 8, 30, 7); else for (let k = 0; k < 4; k++) x.fillRect(i * 32 + k * 8, j * 32 + 1, 7, 30) }
  const c = (r: number, f: string) => { x.fillStyle = f; x.beginPath(); x.arc(512, 512, r, 0, 7); x.fill() }
  // a rug the colour of a compass
  c(172, '#d8a84a'); c(164, '#7a2430'); c(146, '#d8a84a'); c(141, '#8f2e3c'); x.fillStyle = '#e0b860'
  for (let i = 0; i < 16; i++) { x.save(); x.translate(512, 512); x.rotate((i * PI) / 8); x.beginPath(); x.moveTo(0, i % 2 ? -118 : -138); x.lineTo(9, -88); x.lineTo(-9, -88); x.fill(); x.restore() }
  x.fillStyle = '#7a2430'; x.fillRect(472, 670, 80, 354); x.strokeStyle = '#d8a84a'; x.lineWidth = 5; x.strokeRect(480, 662, 64, 370)
})
/** plaster, tall windows, afternoon */
const round = () => painted(2048, 512, (x) => {
  x.fillStyle = '#efe4cc'; x.fillRect(0, 0, 2048, 512); x.fillStyle = '#8a5a34'; x.fillRect(0, 400, 2048, 112); x.fillStyle = GILT; x.fillRect(0, 394, 2048, 8); x.fillRect(0, 10, 2048, 10)
  for (let i = 0; i < 16; i++) { const p = i * 128 + 30; const path = () => { x.beginPath(); x.moveTo(p, 350); x.lineTo(p, 110); x.arc(p + 34, 110, 34, PI, 0); x.lineTo(p + 68, 350); x.closePath() }; const g = x.createLinearGradient(0, 70, 0, 350); g.addColorStop(0, '#ffd890'); g.addColorStop(1, '#fff4d8'); path(); x.fillStyle = g; x.fill(); x.strokeStyle = '#fffaf0'; x.lineWidth = 6; path(); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(p + 34, 76); x.lineTo(p + 34, 350); for (const y of [150, 215, 280]) { x.moveTo(p, y); x.lineTo(p + 68, y) } x.stroke() }
})
/** midnight blue, gold stars, and three constellations nobody else has */
const heaven = () => painted(2048, 512, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0e1638'); g.addColorStop(1, '#2a3f7a'); x.fillStyle = g; x.fillRect(0, 0, 2048, 512)
  for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(255,236,180,${0.3 + rnd(i) * 0.7})`; x.beginPath(); x.arc(rnd(i + 500) * 2048, rnd(i + 900) * 512, 1 + rnd(i + 70) * 2.4, 0, 7); x.fill() }
  const join = (ox: number, pts: [number, number][], close = true) => { x.strokeStyle = 'rgba(240,200,110,.85)'; x.lineWidth = 3; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(ox + a, b) : x.moveTo(ox + a, b))); if (close) x.closePath(); x.stroke(); x.fillStyle = '#fff4c8'; for (const [a, b] of pts) { x.beginPath(); x.arc(ox + a, b, 7, 0, 7); x.fill() } }
  for (const k of [0, 1]) {
    const o = k * 1024
    join(o + 90, [[0, 330], [30, 250], [90, 235], [170, 235], [230, 250], [260, 330], [215, 345], [175, 300], [85, 300], [45, 345]]); join(o + 130, [[30, 268], [60, 268]], false); join(o + 262, [[20, 262], [44, 278]], false)
    join(o + 440, [[0, 340], [0, 280], [40, 220], [110, 200], [180, 220], [220, 280], [220, 340], [185, 350], [180, 290], [40, 290], [35, 350]])
    join(o + 760, [[0, 220], [150, 220], [150, 360], [0, 360]]); join(o + 785, [[0, 262], [95, 262]], false); join(o + 785, [[0, 300], [50, 300]], false)
  }
  for (const y of [500, 506]) { x.fillStyle = GILT; x.fillRect(0, y, 2048, 3) }
})
/** a very worried cover */
const beast = (): G[] => [
  put(block(0.72, 0.13, 0.9, 0.03), '#5a2f7a', [0, 0.12, 0], 1, [-0.16, 0, 0]), put(block(0.72, 0.13, 0.9, 0.03), '#5a2f7a', [0, -0.12, 0]), put(box, '#f0e4c8', [0, 0, -0.02], [0.64, 0.16, 0.8]), ...[-2, -1, 0, 1, 2].flatMap((i) => [put(hull([[0.05, 0.03, 0], [0, -0.11, 0.02], [0.04, 0.03, -0.05]]), '#fffaf0', [i * 0.135, 0.1, 0.46]), put(hull([[0.05, -0.03, 0], [0, 0.09, 0.02], [0.04, -0.03, -0.05]]), '#fffaf0', [i * 0.135 + 0.06, -0.08, 0.46])]),
  ...pair((s) => [put(new THREE.SphereGeometry(0.1, 12, 8), '#fff8d0', [s * 0.17, 0.27, 0.18]), put(new THREE.SphereGeometry(0.045, 8, 6), '#1b1a20', [s * 0.15, 0.3, 0.27]), bone('#2a1438', [s * 0.05, 0.36, 0.24], [s * 0.28, 0.44, 0.16], 0.03, 0.02)]), put(hull([[0.08, 0, 0.44], [0.07, -0.03, 0.8], [0.02, 0.03, 0.44], [0.03, -0.05, 0.84]]), '#e8506a'),
]
const chain = (): G[] => Array.from({ length: 12 }, (_, i) => put(torus(0.07, 0.02), '#9aa0a8', [Math.sin((i / 12) * PI * 2) * 0.48, 0.02 + Math.cos((i / 12) * PI * 2) * 0.3, -0.12], [1, 1, 1], [0, i % 2 ? PI / 2 : 0, (i / 12) * -PI * 2]))
const card = (i: number) => painted(128, 256, (x) => { x.fillStyle = '#f8ecd8'; x.fillRect(0, 0, 128, 256); x.fillStyle = ['#c8324a', '#3a6ac8', '#3a9a6a', '#c89a2a', '#7a4ac0'][i % 5]; x.fillRect(9, 9, 110, 238); x.strokeStyle = '#ffe09a'; x.lineWidth = 4; x.strokeRect(17, 17, 94, 222); x.beginPath(); x.arc(64, 128, 38, 0, 7); x.stroke(); x.fillStyle = '#ffe09a'; x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 13 : 33; x.lineTo(64 + Math.sin(k * PI / 5) * r, 128 - Math.cos(k * PI / 5) * r) } x.fill() })
const hush: Move = (g, t, p) => { g.position.y = Math.abs(Math.sin(p * 11)) * 0.1 * shake(p); g.rotation.y = Math.sin(t * 0.45) * 0.9; g.scale.setScalar(1 + (p < 1.2 ? Math.sin((p / 1.2) * PI) * 0.12 : 0)) }
const nodoff: Move = (g, t, p) => { const u = t % 7; g.rotation.x = p < 1.5 ? 0 : u > 5 ? Math.min(0.3, (u - 5) * 0.2) : 0.04; g.position.y = Math.abs(Math.sin(p * 9)) * 0.12 * shake(p) }
const clack: Move = (g, t, p) => { g.position.y = Math.abs(Math.sin(t * 16)) * 0.014 + (p < 0.6 ? Math.sin((p / 0.6) * PI) * 0.2 : 0); g.rotation.z = Math.sin(t * 8) * 0.015 }
const plot: Move = (g, t, p) => { g.rotation.y = Math.sin(t * 0.6) * 0.1; g.rotation.x = p < 2 ? -0.14 * Math.sin((p / 2) * PI) : 0 }
const wave: Move = (g, t, p) => { g.position.y = Math.abs(Math.sin(t * 2.2)) * 0.05 + Math.abs(Math.sin(p * 8)) * 0.3 * shake(p); g.rotation.y = Math.sin(t * 0.9) * 0.2 + (p < 1.4 ? (p / 1.4) * PI * 2 : 0) }
const ACTS: [string, () => G[], Move][] = [['shelver', shelver, hush], ['exam', exam, nodoff], ['typer', typer, clack], ['noter', noter, plot], ['sealer', sealer, wave]]

export default function Library({ game }: { game: Game }) {
  const { locale } = useLocale()
  const zh = locale === 'zh'
  const m = useMemo(() => ({ floor: parquet(), round: round(), sky: heaven(), cards: [0, 1, 2, 3, 4].map(card), shh: words(zh ? '嘘' : 'SHH', 256, 256, '#7a2430', '#f0d08a', zh ? 170 : 110), heavy: words(zh ? '五年模拟\n三年真题' : 'FIVE YEARS\nOF MOCKS', 256, 180, '#c8262a', '#ffe28a', zh ? 58 : 42), maths: words(zh ? '高等\n数学' : 'MATHS\nII', 128, 160, '#5a2f7a', '#f0d08a', zh ? 46 : 34) }), [zh])
  const NOTER = READERS.find((f) => f.id === 'noter')!
  return (
    <>
      <color attach="background" args={['#15100d']} />
      <mesh rotation={flat} receiveShadow><circleGeometry args={[WALL, 56]} /><meshStandardMaterial map={m.floor} roughness={0.55} /></mesh>
      {/* seen from inside only, so that you can look in from above */}
      <mesh position={[0, TOP / 2, 0]}><cylinderGeometry args={[WALL, WALL, TOP, 56, 1, true]} /><meshStandardMaterial map={m.round} roughness={0.85} side={THREE.BackSide} /></mesh>
      <mesh position={[0, TOP, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[WALL, 48, 16, 0, PI * 2, 0, PI / 2]} /><meshBasicMaterial map={m.sky} side={THREE.BackSide} /></mesh>
      <Solid rough={0.8} build={shelves} /><Solid rough={0.8} build={upstairs} /><Solid rough={0.6} build={furniture} />
      <mesh position={[0, 3.05, -LR + 0.22]}><planeGeometry args={[0.8, 0.8]} /><meshStandardMaterial map={m.shh} roughness={0.7} /></mesh>
      <mesh position={[5.2, 1.06, -2.02]}><planeGeometry args={[0.62, 0.4]} /><meshStandardMaterial map={m.heavy} roughness={0.7} /></mesh><mesh position={[5.2, 1.316, -2.4]} rotation={flat}><planeGeometry args={[0.84, 0.58]} /><meshStandardMaterial map={m.heavy} roughness={0.7} /></mesh>
      <Lit color={[1.9, 1.7, 1]} build={() => READ.flatMap(([x, z]) => [-1, 1].map((d) => put(box, '#fff', [x + d, 1.13, z], [0.36, 0.03, 0.1])))} />
      <Lit color={[2, 1.4, 0.6]} build={() => [-1.53, -0.77, 0, 0.77, 1.53].map((a) => put(new THREE.SphereGeometry(0.11, 10, 8), '#fff', ring(a, LR - 0.75, 3.4)))} />
      {/* rings within rings, over the desk */}
      <group position={[0, 5.4, -1]}>{[0.95, 0.76, 0.57].map((r, i) => <Spin key={r} f={(g, t) => g.rotation.set(t * 0.13 * (i + 1), t * 0.21, i)}><Solid rough={0.3} metal={0.5} build={() => [put(new THREE.TorusGeometry(r, 0.026, 6, 40), GILT)]} /></Spin>)}<Lit color={[2, 1.5, 0.7]} build={() => [put(new THREE.SphereGeometry(0.2, 14, 10), '#fff')]} /></group>
      {/* the locked one: quiet, quiet, then not */}
      <Spin f={(g, t) => { const near = game.near?.id === 'chained'; const u = t % 4; const k = near ? 1 : u > 2.8 ? 0.7 : 0.08; g.position.set(CHAINED.x + Math.sin(t * 31) * 0.03 * k, 1.12 + Math.abs(Math.sin(t * 13)) * 0.12 * k, CHAINED.z); g.rotation.set(0.34, 0.25 + Math.sin(t * 23) * 0.07 * k, Math.sin(t * 27) * 0.07 * k) }}><Solid rough={0.7} build={beast} /><Solid rough={0.35} metal={0.5} build={chain} /><mesh position={[0, 0.196, -0.19]} rotation={[-PI / 2 - 0.16, 0, 0]}><planeGeometry args={[0.36, 0.42]} /><meshStandardMaterial map={m.maths} roughness={0.8} /></mesh></Spin>
      {/* the other one, open, and what got out */}
      <Solid rough={0.7} build={() => pair((s) => [put(block(0.32, 0.05, 0.46, 0.02), '#d83a6a', [SEALED.x + s * 0.16, 1.1, SEALED.z], 1, [0.3, 0, s * 0.12]), put(box, '#fff4e8', [SEALED.x + s * 0.155, 1.135, SEALED.z + 0.01], [0.28, 0.03, 0.4], [0.3, 0, s * 0.12])])} />
      {Array.from({ length: 10 }, (_, i) => <Spin key={i} f={(g, t) => { const p = game.poked.id === 'sealer' ? air.t - game.poked.t : 99; const a = i * 0.628 + t * (0.5 + (i % 3) * 0.12); const r = (0.8 + (i % 4) * 0.28) * (p < 2 ? 1 - Math.sin((p / 2) * PI) * 0.85 : 1); g.position.set(SEALED.x - 0.3 + Math.sin(a) * r, 1.5 + (i % 5) * 0.34 + Math.sin(t * 1.4 + i) * 0.14, SEALED.z + 0.2 + Math.cos(a) * r * 0.8); g.rotation.set(Math.sin(t + i) * 0.5, a, Math.sin(t * 0.7 + i * 2) * 0.6) }}><mesh><planeGeometry args={[0.2, 0.4]} /><meshStandardMaterial map={m.cards[i % 5]} side={THREE.DoubleSide} roughness={0.6} emissive="#ffb8d0" emissiveIntensity={0.12} /></mesh></Spin>)}
      {/* nothing behind him */}
      <group position={[NOTER.x + 0.95, 0, NOTER.z - 0.55]} rotation={[0, NOTER.yaw, 0]}><Spin f={(g, t) => { g.position.set(Math.sin(t * 0.7) * 0.12, 0.55 + Math.sin(t * 1.1) * 0.12, 0); g.rotation.x = 0.12; g.rotation.z = Math.sin(t * 0.9) * 0.06 }}><group scale={1.25}><Solid rough={0.85} build={shade} /></group></Spin></group>
      {/* the keyboard, every colour at once */}
      <Spin f={(g, t) => { (((g.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color).setHSL((t * 0.2) % 1, 0.9, 0.6) }}><mesh position={[5.2, 0.8, 2.2]}><boxGeometry args={[0.66, 0.02, 0.3]} /><meshBasicMaterial toneMapped={false} /></mesh></Spin>
      {ACTS.map(([id, build, move]) => <One key={id} who={READERS.find((f) => f.id === id)!} game={game} move={move}><Solid rough={0.8} build={build} /></One>)}
      <Chatter game={game} cast={READERS} />
      <Gate at={[0, 0, 8.7]} color="#ffb86a" size={0.62} />
    </>
  )
}
