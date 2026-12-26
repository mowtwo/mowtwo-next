import { useMemo } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import { FRIENDS } from '../friends3d'
import type { Game } from '../game'
import type { Look } from '../Hero'
import { Vehicle3D } from '../Ride'
import { block, bone, pair, prism } from '../shape'
import { BENCH, DESK, GO, STUDIO, SX, SZ } from '../studio'
import { air } from '../air'
import { Chatter, type Move, One, shake } from './cast'
import { wall, Wall, words } from './Dorm'
import { b, INK, mop, person } from './person'
import { gaming, plain } from './seats'
import { box, flat, type G, Gate, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

/** The studio at night: nobody has gone home. */
const PI = Math.PI
const H = 3.2
const [E, N] = [SX + 0.4, SZ + 0.45]
const planks = () => painted(512, 512, (x) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { x.fillStyle = ['#a87a50', '#b08458', '#9e7048', '#b88c60'][(i * 3 + j) % 4]; x.fillRect(i * 64, j * 180 - (i % 2) * 90, 63, 179); x.fillStyle = 'rgba(60,34,16,.12)'; for (let k = 0; k < 3; k++) x.fillRect(i * 64 + 10 + k * 18, j * 180 - (i % 2) * 90 + 6, 2, 160) } })
const plan = (zh: boolean) => painted(1024, 544, (x) => {
  x.fillStyle = '#f8fafc'; x.fillRect(0, 0, 1024, 544); x.textBaseline = 'middle'; x.fillStyle = '#1f3a5a'; x.font = '700 50px system-ui, sans-serif'; x.fillText(zh ? '上线时间' : 'LAUNCH', 40, 60)
  x.font = '500 38px system-ui, sans-serif'
  for (let i = 0; i < 7; i++) { const [p, q] = [50 + (i % 2) * 170, 136 + Math.floor(i / 2) * 74]; x.fillStyle = i === 6 ? '#d8322a' : '#6a7484'; x.fillText(zh ? '明天' : 'tomorrow', p, q, 150); if (i < 6) { x.strokeStyle = '#d8322a'; x.lineWidth = 5; x.beginPath(); x.moveTo(p - 8, q + 4); x.lineTo(p + 110, q - 6); x.stroke() } }
  // boxes and arrows; every arrow comes back to the same box
  x.strokeStyle = '#2f6ad8'; x.lineWidth = 5; x.fillStyle = '#2f6ad8'; x.textAlign = 'center'; x.font = '500 32px system-ui, sans-serif'
  const at: [string, number, number][] = [[zh ? '想法' : 'idea', 560, 110], [zh ? '开会' : 'meeting', 850, 110], [zh ? '改需求' : 'changes', 850, 300], [zh ? '再开会' : 'meeting', 560, 300]]
  for (const [t, p, q] of at) { x.strokeRect(p - 90, q - 36, 180, 72); x.fillText(t, p, q) }
  for (const [p, q, r, s] of [[650, 110, 756, 110], [850, 146, 850, 260], [760, 300, 654, 300], [560, 264, 560, 150]]) { x.beginPath(); x.moveTo(p, q); x.lineTo(r, s); x.stroke(); x.beginPath(); x.arc(r, s, 9, 0, 7); x.fill() }
  x.fillStyle = '#2a8a4a'; x.font = '500 34px system-ui, sans-serif'; x.fillText(zh ? '做出来（待定）' : 'build it (to be decided)', 700, 420); x.fillStyle = '#98a2b0'; x.font = '400 22px system-ui, sans-serif'; x.fillText(zh ? '擦掉这行的人请客' : 'wipe this off and you buy dinner', 860, 512)
})
const awards = (zh: boolean) => painted(1024, 600, (x) => {
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#e4e0d4'; x.fillRect(0, 0, 1024, 600)
  const t = zh ? ['参与奖', '优秀参与奖', '最佳参与奖', '连续参与奖', '', '路过奖'] : ['TOOK PART', 'TOOK PART WELL', 'BEST PART', 'AGAIN', '', 'WALKED PAST']
  t.forEach((s, i) => { const [p, q] = [30 + (i % 3) * 330, 24 + Math.floor(i / 3) * 290]; x.fillStyle = '#c89a3a'; x.fillRect(p, q, 304, 230); x.fillStyle = s ? '#fff6dc' : '#d8d2c2'; x.fillRect(p + 14, q + 14, 276, 202); x.fillStyle = '#c8322c'; x.font = '700 40px system-ui, sans-serif'; if (s) { x.fillText(s, p + 152, q + 96, 250); x.beginPath(); x.arc(p + 236, q + 168, 24, 0, 7); x.fill() } else { x.fillStyle = '#7a7466'; x.font = '400 26px system-ui, sans-serif'; x.fillText(zh ? '下次一定' : 'next time', p + 152, q + 252) } })
})
const goban = () => painted(256, 256, (x) => { x.fillStyle = '#dcae68'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#4a2a12'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { const p = 24 + i * 26; x.beginPath(); x.moveTo(24, p); x.lineTo(232, p); x.moveTo(p, 24); x.lineTo(p, 232); x.stroke() } })
/** the same friend who can come in by the front door, standing still for once */
const still = (k: Look): { solid: G[]; glow: G[] } => {
  const to = (g: G[], x: number, y: number, z: number, turn = 0) => g.map((q) => q.rotateZ(turn).translate(x, y, z))
  const grow = (g: G[]) => g.map((q) => q.scale(1.42, 1.42, 1.42))
  return { solid: grow([...k.body, ...to(k.head, 0, k.headY, 0), ...pair((s) => to(k.arm(s), s * k.armAt[0], k.armAt[1], k.armAt[2], s * 0.14)).flat(), ...pair((s) => to(k.leg(s), s * k.legX, 0.33, 0)).flat()]), glow: grow(to(k.glow, 0, k.headY, 0)) }
}
const SEATS: [number, number][] = [[-3.4, 1], [-1.5, 1], [-3.4, -1], [-1.5, -1]]
const desks = (): G[] => [
  put(block(DESK.w, 0.07, DESK.d, 0.02), '#d8b080', [DESK.x, 0.76, DESK.z]), ...pair((s) => pair((k) => [put(box, '#4a5262', [DESK.x + s * 2.1, 0.37, DESK.z + k * 0.75], [0.08, 0.74, 0.08])]).flat()).flat(), put(block(4.2, 0.34, 0.05, 0.02), '#3a6a5a', [DESK.x, 0.96, DESK.z]),
  ...SEATS.flatMap(([x, s], i) => { const z = DESK.z + s * 0.24; return [put(block(0.95, 0.54, 0.05, 0.02), '#20242c', [x, 1.22, z]), put(box, '#20242c', [x, 0.9, z], [0.07, 0.24, 0.05]), put(box, '#20242c', [x, 0.8, z], [0.3, 0.02, 0.2]), put(block(0.5, 0.03, 0.17, 0.01), i % 2 ? '#e8ecf0' : '#2a2f3a', [x, 0.81, DESK.z + s * 0.62]), put(block(0.07, 0.03, 0.11, 0.012), '#e8ecf0', [x + s * 0.4, 0.81, DESK.z + s * 0.62]), put(prism(0.05, 0.042, 0.11, 10), ['#d8483a', '#f4f0e6', '#3a7ac0', '#e8b83a'][i], [x - s * 0.55, 0.85, DESK.z + s * 0.55])] }),
  ...gaming('#3ad0a0', -3.4, 0.1, 1, PI / 2), ...plain('#3a7ac0', -1.5, 0.05, 1, PI / 2), ...plain('#d8584a', -3.4, -2.85, 1, -PI / 2), ...gaming('#e8a03a', -1.5, -2.9, 1, -PI / 2),
  // nobody has ever seen all of this plugged in
  ...Array.from({ length: 9 }, (_, i) => bone(i % 2 ? '#2a2d38' : '#5a6070', [-4 + i * 0.42, 0.03, DESK.z + Math.sin(i * 1.7) * 0.4], [-3.6 + i * 0.42, 0.03, DESK.z + Math.sin((i + 1) * 1.7) * 0.4], 0.016, 0.016)), put(block(0.6, 0.06, 0.12, 0.015), '#f4f0e6', [-2.2, 0.04, DESK.z]),
  // paper that was important
  ...[[-2.5, 0.3, 0.2], [-0.5, -0.5, 0.7], [-4.2, 0.5, -0.3]].map(([x, z, r]) => put(box, '#fffdf4', [x, 0.8, DESK.z + z], [0.24, 0.008, 0.32], [0, r, 0])),
]
const DUCK: V3 = [-0.35, 0.8, DESK.z]
const duck = (): G[] => [b('#ffd23a', [0, 0.13, 0], [0.19, 0.13, 0.15]), b('#ffd23a', [0.1, 0.31, 0], 0.115), put(prism(0.03, 0.06, 0.09, 6), '#ff8a2a', [0.23, 0.3, 0], 1, [0, 0, -PI / 2]), ...pair((s) => [b(INK, [0.18, 0.34, s * 0.055], 0.018)]), b('#ffc21a', [-0.18, 0.2, 0], [0.07, 0.07, 0.06])]
const things = (): G[] => [
  // the bench: vice, spanner, a hair dryer standing in for a wind tunnel
  put(block(3.5, 0.1, 1.1, 0.02), '#a8744a', [BENCH.x, 0.8, BENCH.z]), ...pair((s) => [put(block(0.14, 0.75, 0.9, 0.02), '#6a4a30', [BENCH.x + s * 1.55, 0.38, BENCH.z])]), put(block(2.9, 0.06, 0.8, 0.02), '#8a5f3a', [BENCH.x, 0.24, BENCH.z]),
  put(block(3.3, 1.1, 0.06, 0.02), '#d0c4a8', [BENCH.x, 1.75, -SZ - 0.36]), ...[0, 1, 2, 3, 4].map((i) => bone(['#c8322c', '#8f9aa8', '#e8b83a', '#8f9aa8', '#3a7ac0'][i], [BENCH.x - 1.3 + i * 0.3, 1.5, -SZ - 0.28], [BENCH.x - 1.3 + i * 0.3, 2 - (i % 2) * 0.1, -SZ - 0.28], 0.03, 0.02)), put(torus(0.13, 0.03), '#8f9aa8', [BENCH.x + 0.55, 1.85, -SZ - 0.28]), put(torus(0.2, 0.045), '#23262e', [BENCH.x + 1.15, 1.8, -SZ - 0.26]),
  bone('#e85a8a', [BENCH.x - 1.5, 1.06, BENCH.z + 0.1], [BENCH.x - 1.08, 1.06, BENCH.z + 0.05], 0.09, 0.075), bone('#c83a6a', [BENCH.x - 1.38, 1.04, BENCH.z + 0.1], [BENCH.x - 1.34, 0.86, BENCH.z + 0.14], 0.035, 0.03), put(prism(0.09, 0.09, 0.3, 10), '#c8322c', [BENCH.x + 1.4, 1, BENCH.z - 0.1]), put(prism(0.03, 0.06, 0.08, 8), '#d8dce4', [BENCH.x + 1.4, 1.19, BENCH.z - 0.1]),
  // a low table with a board on it, two pots of stones
  put(prism(0.56, 0.5, 0.1, 10), '#7a4a28', [GO.x, 0.6, GO.z]), put(prism(0.12, 0.2, 0.56, 8), '#5f3820', [GO.x, 0.28, GO.z]), put(block(0.66, 0.09, 0.66, 0.015), '#d8a860', [GO.x, 0.7, GO.z]), ...pair((s) => [put(prism(0.09, 0.07, 0.09, 10), s > 0 ? '#23262e' : '#f0ece0', [GO.x + s * 0.02, 0.69, GO.z + s * 0.45])]),
  ...[[0, 0, 1], [1, 1, 0], [-1, 1, 1], [2, 0, 0], [-2, -1, 1], [1, -2, 0], [0, 2, 1], [-1, -2, 0], [2, 2, 1]].map(([x, z, k]) => put(prism(0.026, 0.026, 0.02, 10), k ? '#16181f' : '#f6f4ee', [GO.x + x * 0.067, 0.76, GO.z + z * 0.067])),
  // the sofa: somebody lives here
  put(block(1.1, 0.34, 2.7, 0.08), '#4a6a8a', [-6.25, 0.24, 1.9]), put(block(0.3, 0.72, 2.7, 0.1), '#40607e', [-6.72, 0.56, 1.9]), ...pair((s) => [put(block(1.05, 0.5, 0.26, 0.09), '#40607e', [-6.25, 0.38, 1.9 + s * 1.36])]),
  ...pair((s) => [put(block(0.24, 0.1, 0.14, 0.04), '#8ac8f0', [-5.3 + s * 0.06, 0.05, 3 + s * 0.12], 1, [0, s * 0.3, 0])]),
  // a rack held together by a charm
  put(block(1, 2, 1, 0.04), '#262b36', [-6.4, 1, -4.4]), ...[0.35, 0.75, 1.15, 1.55].map((y) => put(block(0.86, 0.32, 0.04, 0.01), '#3c4454', [-6.4, y, -3.89])), put(box, '#ffd84a', [-6.05, 1.35, -3.86], [0.16, 0.42, 0.01]), put(box, '#c8322c', [-6.05, 1.38, -3.853], [0.03, 0.28, 0.008]),
  // noodles by the crate, stacked by somebody who had time while it compiled
  ...[0, 1, 2, 3, 4, 5].flatMap((r) => Array.from({ length: 6 - (r > 3 ? r - 3 : 0) }, (_, i) => put(prism(0.12, 0.09, 0.22, 10), ['#d8322a', '#8a4aa8', '#e8a02a', '#3a8a5a'][(i + r * 2) % 4], [-6.5, 0.12 + r * 0.23, -2.2 + i * 0.24 + (r > 3 ? (r - 3) * 0.12 : 0)]))), ...[0, 1, 2, 3, 4, 5].flatMap((r) => Array.from({ length: 6 - (r > 3 ? r - 3 : 0) }, (_, i) => put(prism(0.123, 0.123, 0.015, 10), '#f4efe0', [-6.5, 0.235 + r * 0.23, -2.2 + i * 0.24 + (r > 3 ? (r - 3) * 0.12 : 0)]))),
  put(block(3.3, 1.78, 0.05, 0.02), '#8f9aa8', [-2.2, 1.65, -SZ - 0.4]), put(block(2, 0.05, 0.12, 0.01), '#8f9aa8', [-2.2, 0.75, -SZ - 0.33]), ...['#d8322a', '#2f6ad8', '#2a8a4a'].map((c, i) => bone(c, [-2.8 + i * 0.3, 0.8, -SZ - 0.32], [-2.62 + i * 0.3, 0.8, -SZ - 0.32], 0.016, 0.016)),
  // whatever would not fit in the bin
  put(prism(0.2, 0.15, 0.42, 10), '#5a6878', [0.75, 0.21, -3.4]), ...[[0.75, 0.46, -3.4], [1.1, 0.07, -3.1], [0.4, 0.07, -3.7], [1.25, 0.07, -3.7]].map(([x, y, z]) => put(new THREE.IcosahedronGeometry(0.075, 0), '#fffdf4', [x, y, z])),
]
const sleeper = (): G[] => [
  // lying along the sofa, with a jacket for a blanket and the laptop still open
  put(block(0.72, 0.3, 1.5, 0.13), '#e8943a', [0.05, 0.56, 0.25]), b('#e8b890', [0, 0.62, -0.78], [0.2, 0.19, 0.23]), ...mop('#241c18', 0, [0.2, 0.25, 0.21], 1.08).map((g) => g.rotateX(-PI / 2).translate(0, 0.6, -0.84)), put(block(0.5, 0.16, 0.4, 0.07), '#f4f0e6', [0, 0.48, -0.86]), ...pair((s) => [bone(INK, [s * 0.05, 0.81, -0.72], [s * 0.12, 0.8, -0.72], 0.009, 0.009)]), put(block(0.13, 0.16, 0.2, 0.05), '#f4f4f0', [-0.1, 0.56, 1.05]), put(block(0.13, 0.16, 0.2, 0.05), '#f4f4f0', [0.14, 0.56, 1.08]),
].map((g) => g.rotateY(0))
const client = (): G[] => person({ top: '#e8ecf2', legs: '#3a4250', boots: '#1c1c22', belt: '#6a4a30', arms: ['hold', 'point'], mouth: 'smile', brow: '#2a1c18', extra: [
  ...mop('#2a1c18', 1.7, [0.2, 0.25, 0.21], 1.1), put(block(0.05, 0.36, 0.02, 0.006), '#c8322c', [0, 1.16, 0.165]), put(block(0.42, 0.52, 0.12, 0.02), '#fffdf4', [0.24, 1.2, 0.42], 1, [-0.3, -0.2, 0]), put(block(0.44, 0.03, 0.13, 0.01), '#d8322a', [0.24, 1.36, 0.38], 1, [-0.3, -0.2, 0]), ...[0, 1, 2].map((i) => put(box, ['#ffd84a', '#8ad8ff', '#ff9ab8'][i], [0.14 + i * 0.1, 1.48, 0.33], [0.06, 0.1, 0.008], [-0.3, -0.2, 0])),
] })
const doze: Move = (g, t, p) => { g.scale.y = 1 + Math.sin(t * 1.2) * 0.02; g.position.y = Math.abs(Math.sin(p * 10)) * 0.12 * shake(p, 1) }
const lively: Move = (g, t, p) => { g.position.y = Math.abs(Math.sin(p * 8)) * 0.34 * shake(p); g.rotation.y = Math.sin(t * 0.7) * 0.14; g.scale.y = 1 + Math.sin(t * 2) * 0.008 }
const urge: Move = (g, t, p) => { g.rotation.y = Math.sin(t * 0.8) * 0.2; g.rotation.x = Math.max(0, Math.sin(t * 1.6)) * 0.07; g.position.y = Math.abs(Math.sin(p * 9)) * 0.14 * shake(p) }
const who = (id: string) => STUDIO.find((f) => f.id === id)!
/** the button he said not to press */
const lift = (game: Game) => { const p = game.poked.id === 'jetman' ? air.t - game.poked.t : 99; return p < 2.6 ? Math.sin((p / 2.6) * PI) : 0 }
function Friend({ id, game, of }: { id: string; game: Game; of: 'g13' | 'g14' | 'g16' }) {
  // a fresh one each time: still() moves the pieces it is given
  const [look, k] = useMemo(() => { const f = FRIENDS[of](); return [f, still(f)] as const }, [of])
  return <One who={who(id)} game={game} move={lively}><Solid rough={0.6} build={() => k.solid} /><Lit color={look.glowColor} build={() => k.glow} /></One>
}

export default function Studio({ game }: { game: Game }) {
  const { locale } = useLocale()
  const zh = locale === 'zh'
  const m = useMemo(() => { const f = planks(); f.wrapS = f.wrapT = THREE.RepeatWrapping; f.repeat.set(4, 3); return { floor: f, wall: wall(), plan: plan(zh), awards: awards(zh), goban: goban(), last: words(zh ? '最后走的人请关灯' : 'LAST ONE OUT, LIGHTS OFF', 512, 128, '#fff4c0', '#c8322c', zh ? 52 : 34) } }, [zh])
  return (
    <>
      <color attach="background" args={['#0e1016']} />
      <mesh rotation={flat} receiveShadow><planeGeometry args={[E * 2, N * 2]} /><meshStandardMaterial map={m.floor} roughness={0.55} /></mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, H, 0]}><planeGeometry args={[E * 2, N * 2]} /><meshStandardMaterial color="#d8d4c8" /></mesh>
      <Wall map={m.wall} at={[0, -N]} w={E * 2} h={H} y={H / 2} /><Wall map={m.wall} at={[0, N]} w={E * 2} turn={PI} h={H} y={H / 2} />
      {[1, -1].map((s) => <Wall key={s} map={m.wall} at={[-s * E, 0]} w={N * 2} turn={(s * PI) / 2} h={H} y={H / 2} />)}
      <mesh position={[-2.2, 1.65, -SZ - 0.37]}><planeGeometry args={[3.2, 1.7]} /><meshStandardMaterial map={m.plan} roughness={0.35} /></mesh>
      <mesh position={[E - 0.03, 1.7, -0.6]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[2.9, 1.7]} /><meshStandardMaterial map={m.awards} roughness={0.6} /></mesh>
      <mesh position={[-2.2, 1.6, N - 0.03]} rotation={[0, PI, 0]}><planeGeometry args={[1.2, 0.3]} /><meshStandardMaterial map={m.last} roughness={0.7} /></mesh>
      <mesh position={[GO.x, 0.75, GO.z]} rotation={flat}><planeGeometry args={[0.62, 0.62]} /><meshStandardMaterial map={m.goban} roughness={0.6} /></mesh>
      <Solid rough={0.65} build={() => [...desks(), ...things()]} />
      <group position={DUCK}><Spin f={(g, t) => { const n = game.near?.id === 'duck'; g.rotation.y = -1.1 + Math.sin(t * (n ? 3 : 0.4)) * (n ? 0.5 : 0.2) }}><Solid rough={0.35} build={duck} /></Spin></group>
      {/* four screens: two of code, one of nothing, one that says why */}
      {SEATS.map(([x, s], i) => <Lit key={i} color={i === 3 ? [1.8, 0.3, 0.3] : i === 2 ? [0.2, 0.5, 1.3] : [0.3, 1.3, 0.7]} build={() => { const z = DESK.z + s * 0.268; return i > 1 ? [put(box, '#fff', [x, 1.22, z], [0.86, 0.46, 0.006])] : Array.from({ length: 8 }, (_, r) => put(box, '#fff', [x - 0.38 + ((r * 5) % 3) * 0.06 + (0.2 + ((r * 7) % 5) * 0.07) / 2, 1.41 - r * 0.052, z], [0.2 + ((r * 7) % 5) * 0.07, 0.018, 0.006])) }} />)}
      <Spin f={(g, t) => { g.visible = Math.sin(t * 6) > -0.4 }}><Lit color={[0.4, 2.2, 0.8]} build={() => [0.35, 0.75, 1.15, 1.55].flatMap((y, i) => [0, 1, 2, 3].map((k) => put(box, '#fff', [-6.75 + k * 0.12 + (i % 2) * 0.05, y + 0.06, -3.865], [0.04, 0.04, 0.01])))} /></Spin>
      <Lit color={[1.9, 1.75, 1.5]} build={() => [[-3.6, -1.4], [1.2, -1.4], [-3.6, 2.4], [4.4, 1.6]].map(([x, z]) => put(box, '#fff', [x, H - 0.04, z], [1.7, 0.05, 0.16]))} />
      {/* the car on the bench does what the big one does */}
      <Spin f={(g, t) => { const k = lift(game); g.position.set(BENCH.x + 0.2, 0.86 + k * 1.05, BENCH.z + 0.05); g.rotation.set(Math.sin(k * PI) * 0.2, PI / 2 + 0.2 + Math.sin(t * 9) * 0.03 * k, 0) }}><group scale={0.27}><Vehicle3D id="volt" /></group></Spin>
      <Spin f={(g, t) => { const k = lift(game); g.visible = k > 0.03; g.position.set(BENCH.x + 0.2, 0.86, BENCH.z + 0.05); g.scale.set(1 + k * 0.6 + Math.sin(t * 40) * 0.06, 0.2 + k, 1 + k * 0.6) }}>
        {[[-0.4, -0.18], [-0.4, 0.18], [0.4, -0.18], [0.4, 0.18]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.42, z]}><coneGeometry args={[0.12, 0.85, 8, 1, true]} /><meshBasicMaterial color="#dff2ff" transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
      </Spin>
      <Friend id="jetman" game={game} of="g13" /><Friend id="caller" game={game} of="g14" /><Friend id="typist" game={game} of="g16" />
      <One who={who('crash')} game={game} move={doze}><group rotation={[0, -PI / 2, 0]}><Solid rough={0.9} build={sleeper} /></group></One>
      <One who={who('client')} game={game} move={urge}><Solid rough={0.8} build={client} /></One>
      <Chatter game={game} cast={STUDIO} />
      <Gate at={[0, 0, 4.7]} color="#ffb86a" size={0.62} />
    </>
  )
}
