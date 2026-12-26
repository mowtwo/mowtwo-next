import { useMemo } from 'react'
import { useLocale } from '../../i18n/context'
import { B, BEDS, FOOD_AT } from '../b117'
import { MARK } from '../wrist'
import { block, bone, hull, plate, prism, rock } from '../shape'
import { gaming, plain } from './seats'
import { box, flat, type G, Gate, Lit, painted, put, Solid, Spin, torus } from './shared'

const PI = Math.PI
/** late afternoon over the strait, painted: sea, an island, the bridge */
const outside = () => painted(1024, 512, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#6f8fc0'); g.addColorStop(0.55, '#f0b48a'); g.addColorStop(1, '#ffdca0'); x.fillStyle = g; x.fillRect(0, 0, 1024, 300)
  x.fillStyle = '#fff0c4'; x.beginPath(); x.arc(690, 238, 34, 0, 7); x.fill()
  const s = x.createLinearGradient(0, 290, 0, 512); s.addColorStop(0, '#f0b890'); s.addColorStop(0.3, '#6f9ab0'); s.addColorStop(1, '#2f5f80'); x.fillStyle = s; x.fillRect(0, 290, 1024, 222)
  x.fillStyle = '#56708a'; x.beginPath(); x.moveTo(60, 292); x.lineTo(150, 246); x.lineTo(210, 262); x.lineTo(270, 226); x.lineTo(350, 268); x.lineTo(430, 292); x.fill()
  x.strokeStyle = '#6a7488'; x.lineWidth = 5; x.beginPath(); x.moveTo(430, 284); x.lineTo(1024, 276); x.stroke(); x.lineWidth = 2
  for (const p of [560, 820]) { x.fillStyle = '#6a7488'; x.fillRect(p - 3, 196, 6, 96); for (let i = 1; i < 7; i++) for (const k of [-1, 1]) { x.beginPath(); x.moveTo(p, 200); x.lineTo(p + k * i * 18, 280); x.stroke() } }
  x.fillStyle = 'rgba(255,240,200,.6)'; for (let i = 0; i < 34; i++) x.fillRect(690 - 40 + ((i * 47) % 90) - i * 0.8, 300 + i * 6, 18 + (i % 5) * 7, 2)
})
const tiles = () => painted(512, 512, (x) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { x.fillStyle = ['#d8cdb8', '#d0c4ac', '#dfd5c2'][(i * 5 + j * 3) % 3]; x.fillRect(i * 85.4 + 1, j * 64 + 1, 83, 62) } })
const paper = (zh: boolean) => painted(384, 512, (x) => {
  x.fillStyle = '#f8efd6'; x.fillRect(0, 0, 384, 512); x.fillStyle = '#3a4a5a'; x.textAlign = 'center'; x.font = `700 ${zh ? 38 : 30}px system-ui, sans-serif`; x.fillText(zh ? '鹭岛软件学院' : 'EGRET ISLAND', 192, 84); x.font = '800 96px system-ui, sans-serif'; x.fillStyle = '#b8483a'; x.fillText('B117', 192, 200)
  x.fillStyle = '#3a4a5a'; x.font = `400 ${zh ? 34 : 26}px "Kaiti SC", STKaiti, serif`; (zh ? ['六个人', '已经全部离开了'] : ['all six of them', 'have left now']).forEach((s, i) => x.fillText(s, 192, 290 + i * 48)); for (let i = 0; i < 6; i++) { x.strokeStyle = '#4a9a6a'; x.lineWidth = 6; x.strokeRect(54 + i * 48, 400, 30, 30); x.beginPath(); x.moveTo(59 + i * 48, 414); x.lineTo(68 + i * 48, 424); x.lineTo(84 + i * 48, 396); x.stroke() }
})
const wood = '#c49a68'
/** what each of them sat on */
const SEAT: ((x: number, z: number, s: number) => G[])[] = [(x, z, s) => plain('#4a7a9a', x, z, s), (x, z, s) => gaming('#d8483a', x, z, s, 0.3), (x, z, s) => gaming('#8a5ac0', x, z, s), (x, z, s) => gaming('#2f7ae0', x, z, s, -0.2), (x, z, s) => gaming('#3fc45a', x, z, s, 0.5), (x, z, s) => plain('#b88a58', x, z, s, 0.2)]
/** bed on top, desk below. The mattress has gone; what they left behind has not */
const bunk = (i: number): G[] => {
  const { s, z, mine } = BEDS[i]
  const at = (d: number) => s * (B.x - d)
  return [
    ...[-1.14, 1.14].flatMap((d) => [0.08, 1.04].map((k) => put(box, '#7f8f9c', [at(k), 1.2, z + d], [0.06, 2.4, 0.06]))), put(box, wood, [at(0.56), 1.72, z], [1, 0.07, 2.3]), put(box, '#7f8f9c', [at(1.04), 2.08, z], [0.04, 0.05, 2.3]), put(box, '#7f8f9c', [at(1.04), 1.92, z], [0.03, 0.03, 2.3]),
    // a quilt folded and left at the end of it
    put(block(0.7, 0.24, 0.5, 0.08), ['#8fb0c8', '#d8b088', '#b0a0c8', '#c8d070', '#58b0be', '#d89a9a'][i], [at(0.56), 1.88, z - 0.8]), put(block(0.6, 0.12, 0.34, 0.05), '#f4efe2', [at(0.56), 2.06, z - 0.8]),
    ...[0, 1, 2, 3].map((k) => put(box, '#7f8f9c', [at(1.06), 0.35 + k * 0.4, z - 1.0], [0.04, 0.04, 0.3])),
    put(box, wood, [at(0.48), 0.74, z], [0.9, 0.06, 2.2]), put(box, wood, [at(0.12), 1.22, z], [0.2, 0.04, 2.1]), put(box, '#b08858', [at(0.5), 0.36, z - 0.92], [0.8, 0.7, 0.34]),
    ...Array.from({ length: 3 + ((i * 2) % 4) }, (_, k) => put(box, ['#c85a4a', '#4a7ac0', '#e0b850', '#5a9a78', '#8a6ab0', '#d88040'][(i + k) % 6], [at(0.12), 1.37, z + 0.9 - k * 0.12], [0.15, 0.24 + ((i + k) % 3) * 0.03, 0.09], [k === 2 ? 0.18 : 0, 0, 0])),
    // the computer: a tower and a screen, or a laptop
    ...(i % 3 === 1 ? [put(block(0.05, 0.42, 0.72, 0.02), '#23272f', [at(0.26), 1.06, z - 0.25]), put(box, '#23272f', [at(0.26), 0.82, z - 0.25], [0.05, 0.12, 0.08]), put(box, '#23272f', [at(0.28), 0.78, z - 0.25], [0.2, 0.02, 0.28]), put(box, '#2f3540', [at(0.62), 0.785, z - 0.25], [0.17, 0.03, 0.5]), put(box, '#2f3540', [at(0.62), 0.785, z + 0.12], [0.1, 0.03, 0.07]), put(block(0.42, 0.46, 0.2, 0.03), '#2a2f3a', [at(0.4), 0.24, z + 0.9])] : [put(box, '#b8bec8', [at(0.5), 0.785, z - 0.25], [0.32, 0.025, 0.46]), put(box, '#b8bec8', [at(0.3), 0.95, z - 0.25], [0.025, 0.32, 0.46], [0, 0, -s * 0.2])]),
    ...SEAT[i](at(1.2 + (mine ? 0.1 : 0)), z - 0.25, -s),
  ]
}
/** a tub of fish in chilli oil, and a cutlet with the cheese getting out */
const dinner = (i: number): G[] => {
  const { s, z } = BEDS[i]
  const [x, q] = [s * (B.x - 0.66), z + FOOD_AT]
  return [
    put(prism(0.19, 0.14, 0.13, 14), '#f4f0e6', [x, 0.835, q + 0.17]), put(prism(0.172, 0.172, 0.02, 14), '#c8301a', [x, 0.9, q + 0.17]), ...Array.from({ length: 6 }, (_, k) => put(hull([[0.05, 0, 0.02], [0.05, 0.02, -0.02], [0.02, 0.025, 0.03]]), '#fbeedd', [x + Math.sin(k * 2.4) * 0.09, 0.91, q + 0.17 + Math.cos(k * 2.4) * 0.09], 1, [0, k, 0.2])), ...Array.from({ length: 9 }, (_, k) => put(box, k % 3 ? '#8a1a10' : '#4a9a3a', [x + Math.sin(k * 1.9 + 1) * 0.12, 0.92, q + 0.17 + Math.cos(k * 1.9 + 1) * 0.12], [0.045, 0.012, 0.014], [0, k * 1.3, 0])),
    bone('#c89a5a', [x - 0.1, 0.92, q + 0.3], [x + 0.2 * -s, 0.99, q - 0.02 + 0.1], 0.007, 0.005), bone('#c89a5a', [x - 0.07, 0.92, q + 0.32], [x + 0.23 * -s, 0.99, q + 0.11], 0.007, 0.005),
    put(block(0.36, 0.03, 0.3, 0.012), '#f8f4ea', [x, 0.785, q - 0.2]), put(hull([[0.14, 0.03, 0.05], [0.09, 0.035, 0.1], [0.15, 0, 0.06], [0.1, 0, 0.12], [0.13, 0.028, -0.07], [0.14, 0, -0.08]]), '#d8892e', [x, 0.81, q - 0.21]), ...Array.from({ length: 12 }, (_, k) => put(rock, k % 2 ? '#e8a848' : '#b86a20', [x + Math.sin(k * 2.1) * 0.1, 0.84, q - 0.21 + Math.cos(k * 1.7) * 0.08], 0.02)),
    put(hull([[0.05, 0.03, 0.02], [0.06, 0, 0.05], [0.03, 0.02, 0.04], [0.04, 0, -0.02]]), '#ffd84a', [x - s * 0.13, 0.805, q - 0.17]), put(rock, '#ffe070', [x - s * 0.17, 0.81, q - 0.13], 0.025),
  ]
}
const shell = (): G[] => [
  ...[-3.4, -1.15, 1.15, 3.4].map((x) => put(box, '#e4e0d4', [x, B.h / 2, -B.z], [0.1, B.h, 0.12])), ...[0.05, 1, 2.55].map((y) => put(box, '#e4e0d4', [0, y, -B.z], [B.x * 2, 0.08, 0.12])),
  put(box, '#8a6040', [-0.2, 1.1, B.z - 0.03], [1.1, 2.2, 0.07]), put(box, '#5f4028', [-0.2, 2.24, B.z - 0.03], [1.3, 0.1, 0.12]), put(torus(0.05, 0.016), '#c8ccd4', [0.24, 1.05, B.z - 0.09]),
  // six hooks, one key; a carton nobody came back for
  ...[0, 1, 2, 3, 4, 5].map((i) => bone('#9aa4ae', [-2.6 + i * 0.26, 1.7, B.z], [-2.6 + i * 0.26, 1.66, B.z - 0.1], 0.014, 0.014)), put(torus(0.045, 0.01), '#e8b83a', [-1.56, 1.6, B.z - 0.09]), bone('#e8b83a', [-1.56, 1.555, B.z - 0.09], [-1.56, 1.44, B.z - 0.09], 0.01, 0.01),
  put(block(0.6, 0.42, 0.5, 0.02), '#b88a58', [2.6, 0.21, 4.75], 1, [0, 0.2, 0]), put(box, '#e0c890', [2.6, 0.425, 4.75], [0.1, 0.01, 0.5], [0, 0.2, 0]),
]
export default function B117() {
  const { locale } = useLocale()
  const m = useMemo(() => ({ sea: outside(), tile: tiles(), note: paper(locale === 'zh'), mark: plate(MARK, 0.05, 0.01) }), [locale])
  const mine = BEDS[4]
  return (
    <>
      <color attach="background" args={['#1a1410']} />
      <mesh rotation={flat} receiveShadow><planeGeometry args={[B.x * 2, B.z * 2]} /><meshStandardMaterial map={m.tile} roughness={0.5} /></mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, B.h, 0]}><planeGeometry args={[B.x * 2, B.z * 2]} /><meshStandardMaterial color="#e4dccb" /></mesh>
      {([[-B.x, 0, PI / 2, B.z * 2], [B.x, 0, -PI / 2, B.z * 2], [0, B.z, PI, B.x * 2]] as const).map(([x, z, r, w]) => <mesh key={r} position={[x, B.h / 2, z]} rotation={[0, r, 0]} receiveShadow><planeGeometry args={[w, B.h]} /><meshStandardMaterial color="#efe6d2" roughness={0.9} /></mesh>)}
      <mesh position={[0, 1.9, -B.z - 1.6]}><planeGeometry args={[12, 6]} /><meshBasicMaterial map={m.sea} /></mesh>
      <Solid rough={0.75} build={() => [...shell(), ...BEDS.flatMap((_, i) => bunk(i)), ...BEDS.flatMap((b, i) => (b.food ? dinner(i) : []))]} />
      <mesh position={[1.5, 1.6, B.z - 0.02]} rotation={[0, PI, 0]}><planeGeometry args={[0.6, 0.8]} /><meshStandardMaterial map={m.note} /></mesh>
      {/* five screens asleep; one was never switched off */}
      <Lit color={[0.03, 0.05, 0.08]} build={() => BEDS.flatMap((b, i) => (b.mine ? [] : i % 3 === 1 ? [put(box, '#fff', [b.s * (B.x - 0.29), 1.06, b.z - 0.25], [0.012, 0.37, 0.67])] : [put(box, '#fff', [b.s * (B.x - 0.317), 0.955, b.z - 0.25], [0.01, 0.28, 0.42], [0, 0, -b.s * 0.2])]))} />
      <mesh position={[B.x - 0.29, 1.06, mine.z - 0.25]}><boxGeometry args={[0.012, 0.37, 0.67]} /><meshBasicMaterial color={[0.05, 0.2, 0.28]} toneMapped={false} /></mesh>
      <Spin f={(g, t) => { g.position.set(B.x - 0.3, 1.06 + Math.sin(t * 1.3) * 0.02, mine.z - 0.25); g.rotation.y = -PI / 2; g.scale.setScalar(0.12) }}><mesh geometry={m.mark}><meshBasicMaterial color={[0.5, 1.9, 2.3]} toneMapped={false} /></mesh></Spin>
      <Spin f={(g, t) => { g.position.set(0, 2.85, 0); g.rotation.y = Math.sin(t * 0.25) * 0.5 }}><Solid build={() => [put(prism(0.1, 0.1, 0.16, 8), '#e8e4da'), ...[0, 1, 2].map((i) => put(box, '#e8e4da', [Math.cos(i * 2.094) * 0.42, 0, Math.sin(i * 2.094) * 0.42], [0.66, 0.02, 0.15], [0.12, -i * 2.094, 0]))]} /></Spin>
      {[[-1.6, 1.8, 0], [1.2, 2.4, 3]].map(([x, y, o]) => <Spin key={o} f={(g, t) => { const u = ((t * 0.05 + o * 0.2) % 1) * 12 - 6; g.position.set(u, y + Math.sin(t + o) * 0.1 + x * 0.05, -B.z - 1.2); g.scale.y = 0.6 + Math.sin(t * 5 + o) * 0.5 }}><Solid build={() => [put(hull([[0.02, 0, 0], [0.02, 0, 0.02], [0.2, 0.09, 0], [0.12, 0.02, 0]]), '#ffffff'), bone('#ffffff', [-0.08, 0, 0], [0.12, 0.01, 0], 0.015, 0.02)]} /></Spin>)}
      <Gate at={[0, 0, 4.3]} color="#7ad8ff" size={0.6} />
    </>
  )
}
