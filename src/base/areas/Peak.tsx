import { useMemo } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import type { Game } from '../game'
import { CAMPUS, PEAK } from '../peak'
import { AXIS, BOOKS, EAST, EAT, LAMPS } from '../campus'
import { block, bone, cone, hull, pair, prism, rock, solid } from '../shape'
import { benches, plan, rnd, tree, WALL } from './Campus'
import { Chatter, hop, type Move, One, shake } from './cast'
import { ace, cat, fresh, guard, ladle, late, prof, quilt, rider, scoop, snap, tail } from './pupils'
import { box, flat, type G, Gate, painted, put, Solid, Spin, type V3 } from './shared'
import { Falling, Lamp, Mist, Open, outdoors, Sky } from './sky'
import { Names, Quarter, StreetLamps, Walkers } from './Grounds'

/** On top of the mountain: gate, pond, library on one line, and everything else where the ground allowed it. */
const PI = Math.PI
/** a stall with posters on it, turned to face the road */
const stall = (): G[] => [
  put(block(2.5, 0.08, 0.85, 0.03), '#b8854e', [-6.6, 0.82, -4.6]), put(box, '#3a6ac8', [-6.6, 0.45, -4.2], [2.4, 0.7, 0.04]), ...pair((s) => pair((q) => [bone('#c8ccd4', [-6.6 + s * 1.3, 0, -4.6 + q * 0.5], [-6.6 + s * 1.3, 2.35, -4.6 + q * 0.5], 0.035, 0.035)])), ...Array.from({ length: 6 }, (_, i) => put(box, i % 2 ? '#f4f0e6' : '#3a8ae0', [-7.95 + i * 0.54, 2.5, -4.6], [0.54, 0.05, 1.5], [0, 0, (2.5 - i) * -0.05])), ...[0, 1, 2, 3].map((i) => put(box, ['#fffdf4', '#ffe06a', '#ff9ab0', '#a8e08a'][i], [-7.3 + i * 0.45, 0.88, -4.55], [0.26, 0.02, 0.34], [0, i * 0.4, 0])), put(prism(0.09, 0.07, 0.2, 10), '#d8483a', [-5.6, 0.96, -4.7]),
].map((g) => g.translate(6.6, 0, 4.6).rotateY(PI).scale(0.58, 0.58, 0.58).translate(-10, 0, 5.1))
/** bicycles without saddles */
const shed = (): G[] => [-4.85, -2.35].flatMap(rack)
const rack = (z: number): G[] => [
  ...[4.4, 8].map((x) => bone('#8f9aa8', [x, 0, -6.1], [x, 2, -6.1], 0.05, 0.05)), put(box, '#7ab0c8', [6.2, 2.05, -5.7], [4.2, 0.07, 1.7], [0.16, 0, 0]), ...Array.from({ length: 6 }, (_, i) => { const x = 4.6 + i * 0.64; const c = ['#3aa88a', '#d8483a', '#3a7ac0', '#e8b83a', '#8a5ac0', '#2a2d38'][i]; return [...pair((q) => [put(new THREE.TorusGeometry(0.31, 0.025, 5, 14), '#23262e', [x, 0.33, -5.55 + q * 0.47], 1, [0, PI / 2, 0])]), bone(c, [x, 0.33, -6.02], [x, 0.72, -5.7], 0.022, 0.022), bone(c, [x, 0.72, -5.7], [x, 0.76, -5.2], 0.026, 0.026), bone(c, [x, 0.3, -5.55], [x, 0.74, -5.2], 0.026, 0.026), bone(c, [x, 0.3, -5.55], [x, 0.86, -5.76], 0.022, 0.022), bone('#c8ccd4', [x, 0.33, -5.08], [x, 0.98, -5.24], 0.022, 0.02), bone('#23262e', [x - 0.2, 0.98, -5.24], [x + 0.2, 0.98, -5.24], 0.018, 0.018), ...(i === 3 ? [put(block(0.14, 0.06, 0.25, 0.03), '#23262e', [x, 0.89, -5.78])] : [])] }).flat(),
].map((g) => g.translate(-6.2, 0, 5.6).rotateY(PI / 2).scale(0.58, 0.58, 0.58).translate(19, 0, z))
/** the flagpole and the motto: four words, cut deep */
const stone = (): G[] => [put(prism(0.6, 0.75, 0.3, 8), WALL, [0, 0.15, -2.6]), put(prism(0.05, 0.08, 6, 8), '#d8dce4', [0, 3.2, -2.6]), put(block(1.7, 0.95, 0.5, 0.16), '#8f8a7e', [0, 0.72, -2.45])].map((g) => g.translate(0, 0, 2.6).scale(0.68, 0.68, 0.68).translate(AXIS, 0, 6.6))
/** 256 steps, going away down the hill. Every third of them is really there */
export const STEP = 86
export const stairs = (): G[] => [...Array.from({ length: STEP }, (_, i) => put(box, i % 2 ? '#b5ae9f' : '#c2bbab', [0, -0.55 - i * 0.24, 12.1 + i * 0.36], [6.6, 0.6, 0.4])), ...pair((s) => [bone('#8f8878', [s * 3.5, 0.2, 11.8], [s * 3.5, -0.25 - STEP * 0.24, 12 + STEP * 0.36], 0.2, 0.2)])].map((g) => g.translate(AXIS, 0, 7.2))
/** the carp, all the way up, and the hat it is after */
export const carp = () => painted(256, 1024, (x) => {
  const blob = (f: string, pts: [number, number][]) => { x.fillStyle = f; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.quadraticCurveTo((a + pts[i - 1][0]) / 2 + 12, (b + pts[i - 1][1]) / 2, a, b) : x.moveTo(a, b))); x.fill() }
  x.strokeStyle = 'rgba(70,150,190,.75)'; x.lineWidth = 7
  for (let i = 0; i < 26; i++) { x.beginPath(); const y = 260 + i * 30; for (let a = 0; a <= 256; a += 8) x.lineTo(a, y + Math.sin(a * 0.05 + i) * 9); x.stroke() }
  blob('#e8532a', [[128, 330], [196, 430], [186, 600], [150, 760], [128, 800], [106, 760], [66, 600], [60, 430], [128, 330]])
  blob('#ffd9a0', [[128, 380], [160, 470], [150, 640], [128, 740], [106, 640], [96, 470], [128, 380]])
  for (let r = 0; r < 8; r++) for (let k = -2; k <= 2; k++) { x.strokeStyle = '#a8301a'; x.lineWidth = 4; x.beginPath(); x.arc(128 + k * 24 + (r % 2) * 12, 470 + r * 34, 13, 0, PI); x.stroke() }
  for (const s of [-1, 1]) { blob('#f08a3a', [[128 + s * 54, 500], [128 + s * 118, 580], [128 + s * 104, 640], [128 + s * 50, 570]]); blob('#f08a3a', [[128, 770], [128 + s * 86, 930], [128 + s * 30, 900], [128, 850]]); x.fillStyle = '#fff'; x.beginPath(); x.arc(128 + s * 28, 410, 14, 0, 7); x.fill(); x.fillStyle = '#1b1a20'; x.beginPath(); x.arc(128 + s * 28, 405, 7, 0, 7); x.fill() }
  // the top scholar's hat: a black cap with a wing on either side
  x.fillStyle = '#1f1b28'; x.beginPath(); x.roundRect(80, 120, 96, 70, 26); x.fill(); x.beginPath(); x.roundRect(94, 74, 68, 66, 24); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 78, 164, 42, 13, s * -0.12, 0, 7); x.fill() }
  x.fillStyle = '#f0c030'; x.beginPath(); x.arc(128, 150, 13, 0, 7); x.fill(); x.fillRect(80, 180, 96, 10)
})
/** the mountain itself: it falls away to the south and east, and goes on up behind */
const mountain = (): G[] => {
  const out: G[] = [
    put(solid([[-30, -1.6, 20.4], [30, -1.6, 20.4], [-30, -1.6, -20], [30, -1.6, -20], [-52, -28, 58], [54, -28, 58], [-58, -28, -30], [60, -28, -30]]), '#5c7f4c'),
    put(solid([[-31, -2, -19.8], [31, -2, -19.8], [-24, 5, -29], [22, 6.4, -30], [4, 10.5, -36], [-16, 9, -38], [-56, -20, -44], [56, -20, -44], [0, -20, -60]]), '#567a48'),
    ...([[-23, 0.6, -21.4, 2.4], [-26.6, 1.2, -22.6, 3], [12, 0.6, -21.6, 2]] as const).map(([x, y, z, r], i) => put(rock, i % 2 ? '#9a9486' : '#8a8676', [x, y, z], [r, r * 0.8, r * 0.7], [0, i, 0])),
  ]
  // the slope: how high it is at (x, z), near enough to stand a tree on
  for (let i = 0; i < 230; i++) {
    const south = i % 3 !== 0
    const [x, z] = south ? [-46 + rnd(i) * 94, 21.6 + rnd(i + 300) * 26] : [-30 + rnd(i) * 60, -21.4 - rnd(i + 300) * 13]
    if (south && (Math.abs(x - AXIS) < 5 || Math.abs(x - 9.6 - (z - 17) * 0.7) < 8)) continue
    const y = south ? -2 - (z - 20.4) * 0.7 - Math.max(0, Math.abs(x) - 30) * 0.7 : Math.min(9, (-z - 20) * 0.62) - Math.max(0, Math.abs(x + 2) - 20) * 0.62 - 0.4
    out.push(...tree(x, y, z, 1.2 + rnd(i + 9) * 1.3, i))
  }
  return out
}
/** ridges on the other side of the river, a bridge, and the stone tower that ships look for */
const far = (): G[] => {
  const out: G[] = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * PI * 2 + 0.2; const h = 11 + rnd(i) * 9; return put(rock, ['#6d8f7c', '#7a9a8a', '#5f8272'][i % 3], [Math.sin(a) * 63, -27, Math.cos(a) * 63], [17 + rnd(i + 2) * 7, h, 12 + rnd(i + 6) * 5], [0, a + (rnd(i + 8) - 0.5), 0]) })
  const [tx, tz] = [30, 46]
  out.push(put(new THREE.CylinderGeometry(4, 6, 3, 9), '#5f8a56', [tx, -24.6, tz]))
  for (let i = 0; i < 7; i++) out.push(put(prism(1.25 - i * 0.12, 1.36 - i * 0.12, 1.3, 8), '#cfc8b8', [tx, -22.5 + i * 1.5, tz]), put(prism(1.4 - i * 0.12, 1.85 - i * 0.14, 0.28, 8), '#9a9486', [tx, -21.75 + i * 1.5, tz]))
  out.push(put(new THREE.ConeGeometry(0.4, 1.6, 8), '#9a9486', [tx, -11.2, tz]))
  out.push(put(box, '#d8d4cc', [-34, -21.4, 40], [44, 0.6, 1.8], [0, 0.35, 0])); for (const s of [-10, 8]) { const [x, z] = [-34 + s * Math.cos(0.35), 40 - s * Math.sin(0.35)]; out.push(put(box, '#e8e4dc', [x, -19, z], [0.8, 14, 0.8]), ...[-9, -6, -3, 3, 6, 9].map((k) => bone('#e8e4dc', [x, -12.4, z], [x + k * Math.cos(0.35), -21.2, z - k * Math.sin(0.35)], 0.07, 0.07))) }
  return out.map((g) => g.scale(1.32, 0.86, 1.32).translate(0, -5.4, 0))
}
const banyan = (): G[] => ([
  bone('#7a6248', [8.6, 0, 2.2], [8.5, 1.9, 2.2], 0.72, 0.5), ...([[7.2, 3.2, 1.7], [10, 3.3, 1.9], [8.6, 3.5, 3.5], [8.7, 3.6, 0.9]] as V3[]).map((p) => bone('#7a6248', [8.5, 1.7, 2.2], p, 0.3, 0.14)), ...[0, 1, 2, 3, 4, 5].map((i) => bone('#6a5440', [8.6 + Math.cos(i) * 0.4, 0.3, 2.2 + Math.sin(i) * 0.4], [8.6 + Math.cos(i) * 1.1, 0, 2.2 + Math.sin(i) * 1.1], 0.2, 0.05)),
  ...([[7, 3.9, 1.6, 1.5], [10.2, 4, 1.9, 1.55], [8.6, 4.1, 3.7, 1.4], [8.8, 4.3, 0.6, 1.4], [8.6, 4.9, 2.1, 1.7]] as [number, number, number, number][]).map(([x, y, z, r], i) => put(rock, i % 2 ? '#3f7a44' : '#4f8c4a', [x, y, z], [r, r * 0.72, r], [0, i, 0])),
]).map((g) => g.translate(-15.6, 0, -0.8))
const beards = (): G[] => Array.from({ length: 20 }, (_, i) => { const a = i * 2.4; const r = 1 + rnd(i) * 1.3; const [x, z] = [8.6 + Math.cos(a) * r, 2.2 + Math.sin(a) * r]; const y = 3.4; return put(solid([[-0.03, 0, 0], [0.03, 0, 0], [0, 0, 0.04], [0, -0.9 - rnd(i + 4) * 1.2, 0]]), '#8a7458', [x, y, z]) }).map((g) => g.translate(-15.6, 0, -0.8))
const river = () => painted(512, 512, (x) => {
  x.fillStyle = '#7d9c74'; x.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 90; i++) { x.fillStyle = ['#8aa87c', '#6f9068', '#a8a884'][i % 3]; x.beginPath(); x.ellipse(rnd(i) * 512, rnd(i + 40) * 512, 24, 13, i, 0, 7); x.fill() }
  x.strokeStyle = '#7fb4cc'; x.lineWidth = 104; x.beginPath(); x.moveTo(-40, 350); x.bezierCurveTo(140, 520, 330, 330, 560, 470); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-40, 320 + i * 15); x.bezierCurveTo(140, 490 + i * 15, 330, 300 + i * 15, 560, 440 + i * 15); x.stroke() }
})
const sign = (t: string, w: number, h: number, bg: string, fg: string, px: number) => painted(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${px}px "Kaiti SC", STKaiti, system-ui, sans-serif`; x.fillText(t, w / 2, h / 2) })
const pace: Move = (g, t, p) => { const u = t * 1.1; g.position.set(Math.sin(u) * 0.35, Math.abs(Math.sin(t * 8)) * 0.07 + Math.abs(Math.sin(p * 8)) * 0.4 * shake(p), 0); g.rotation.z = Math.sin(t * 8) * 0.05; g.rotation.x = 0.14 }
const purr: Move = (g, t, p) => { g.scale.set(1 + Math.sin(t * 1.6) * 0.02, 1 - Math.sin(t * 1.6) * 0.02, 1); g.rotation.z = p < 2 ? Math.sin((p / 2) * PI) * 1.3 : 0 }
const nod: Move = (g, t, p) => { g.rotation.y = Math.sin(t * 0.5) * 0.25; g.position.y = Math.abs(Math.sin(p * 9)) * 0.12 * shake(p) }
const ACTS: [string, () => G[], Move][] = [['guard', guard, nod], ['late', late, pace], ['ace', ace, hop], ['ladle', ladle, nod], ['cat', cat, purr], ['laps', late, pace], ['rider', rider, pace], ['prof', prof, nod], ['fresh', fresh, nod], ['quilt', quilt, nod], ['snap', snap, nod]]

const [HX, HZ] = PEAK
export default function Peak({ game }: { game: Game }) {
  const { locale } = useLocale()
  const m = useMemo(() => ({ lawn: outdoors(new THREE.MeshStandardMaterial({ map: plan(), roughness: 0.9 }), false, 0.82), river: river(), carp: carp(), motto: sign(locale === 'zh' ? '来都来了' : 'WELL, YOU ARE HERE', 512, 200, '#8f8a7e', '#c8322c', locale === 'zh' ? 104 : 44), food: sign(locale === 'zh' ? '第一食堂' : 'CANTEEN', 512, 128, '#e8622a', '#fff4e0', 84), books: sign(locale === 'zh' ? '图书馆' : 'LIBRARY', 384, 104, '#7a2430', '#f0d08a', locale === 'zh' ? 72 : 60), club: sign(locale === 'zh' ? '社团招新 · 来者不拒' : 'JOIN A CLUB, ANY CLUB', 640, 128, '#3a6ac8', '#fff4e0', locale === 'zh' ? 60 : 46), east: painted(512, 116, (x) => { x.fillStyle = '#b8322c'; x.fillRect(0, 0, 512, 116); x.fillStyle = '#ffe9b8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 66px system-ui, sans-serif'; x.fillText(locale === 'zh' ? '东区宿舍' : 'EAST DORM', 256, 60) }) }), [locale])
  const slope = Math.atan2(0.24, 0.36)
  return (
    <>
      <Sky r={114} />
      <Falling />
      <Mist game={game} />
      <mesh rotation={flat} position={[0, 0.004, 0]} receiveShadow><planeGeometry args={[HX * 2, HZ * 2]} /><primitive object={m.lawn} attach="material" /></mesh>
      <Quarter game={game} /><Open build={stone} /><Open rough={0.7} build={benches} />
      <Open rough={0.6} build={() => [5, 9, 14].flatMap((z) => pair((s) => [bone('#4a5560', [AXIS + s * 1.95, 0, z], [AXIS + s * 1.95, 0.86, z], 0.032, 0.024), put(cone, '#39424c', [AXIS + s * 1.95, 1, z], [0.1, 0.07, 0.1])]))} />
      <StreetLamps at={LAMPS} s={0.62} /><Names /><Walkers game={game} size={0.5} />
      <mesh position={[EAST.x - EAST.w / 2 - 0.4, 2.7, EAST.z]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[2.9, 0.66]} /><meshStandardMaterial map={m.east} roughness={0.7} /></mesh>
     <Open rough={0.7} build={stall} /><Open rough={0.7} build={shed} /><Open rough={0.9} build={stairs} /><Open rough={0.95} build={mountain} /><Open rough={1} build={far} /><Open rough={0.9} build={banyan} />
      <Open rough={0.9} build={beards} sway={(_, y) => Math.max(0, 3.4 - y) * 0.05} />
      <mesh rotation={flat} position={[0, -28.2, 20]}><circleGeometry args={[98, 40]} /><meshStandardMaterial map={m.river} roughness={0.7} /></mesh>
      <mesh position={[AXIS, -0.24 - STEP * 0.12 + 0.3, 19.3 + STEP * 0.18]} rotation={[-PI / 2 + slope, 0, 0]}><planeGeometry args={[6.2, STEP * 0.4327]} /><meshStandardMaterial map={m.carp} transparent roughness={0.9} polygonOffset polygonOffsetFactor={-2} /></mesh>
      <mesh position={[AXIS, 0.5, 6.885]}><planeGeometry args={[0.95, 0.37]} /><meshStandardMaterial map={m.motto} roughness={0.9} /></mesh>
      <mesh position={[EAT.x + 0.1, 1.94, -7.66]}><planeGeometry args={[2.1, 0.5]} /><meshStandardMaterial map={m.food} roughness={0.7} /></mesh>
      <mesh position={[AXIS, 2.95, BOOKS.z + BOOKS.d / 2 + 0.97]}><planeGeometry args={[1.9, 0.51]} /><meshStandardMaterial map={m.books} roughness={0.7} /></mesh>
      <mesh position={[-10, 0.26, 4.85]} rotation={[0, PI, 0]}><planeGeometry args={[1.33, 0.27]} /><meshStandardMaterial map={m.club} roughness={0.8} /></mesh>
      {ACTS.map(([id, build, move]) => <One key={id} who={CAMPUS.find((f) => f.id === id)!} game={game} move={move}><Solid rough={0.8} build={build} />
        {id === 'ladle' && <Spin f={(g, t) => { const u = t % 3.2; g.position.set(-0.3, 1.08 + (u > 1.2 && u < 2.4 ? Math.abs(Math.sin(u * 24)) * 0.06 : 0), 0.38) }}><Solid rough={0.4} build={scoop} /></Spin>}
        {id === 'cat' && <Spin f={(g, t) => { g.position.set(0.3, 0.12, -0.12); g.rotation.set(0, 0.4 + Math.sin(t * 1.4) * 0.4, Math.max(0, Math.sin(t * 1.4)) * 0.5) }}><Solid rough={0.8} build={tail} /></Spin>}</One>)}
      <Chatter game={game} cast={CAMPUS} />
      <Lamp build={() => [...pair((s) => [put(box, '#fff', [AXIS + s * 2.7, 3.78, 18.4], [0.4, 0.34, 0.4])]), ...[5, 9, 14].flatMap((z) => pair((s) => [put(box, '#fff', [AXIS + s * 1.95, 0.9, z], [0.1, 0.13, 0.1])]))]} day={[0.9, 0.85, 0.7]} night={[2.6, 1.9, 0.9]} />
      {/* clouds, below */}
      {Array.from({ length: 11 }, (_, i) => <Spin key={i} f={(g, t) => { const a = i * 0.571 + t * 0.006; const r = 44 + rnd(i) * 16; g.position.set(Math.sin(a) * r, -7 - rnd(i + 5) * 7, Math.cos(a) * r); g.rotation.y = a; g.visible = Math.abs(g.position.x - AXIS) > 9 && g.position.z > -20 && (g.position.x < 4 || g.position.z < 16) }}><mesh geometry={PUFF} scale={[1.6 + rnd(i + 8), 0.8, 1.2]}><meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.86} /></mesh></Spin>)}
      {/* a flag with nothing on it: they could not agree */}
      <Spin f={(g, t) => { g.position.set(AXIS + 0.04, 3.88, 6.6); g.rotation.y = Math.sin(t * 1.3) * 0.16 }}><mesh position={[0.41, 0, 0]}><planeGeometry args={[0.82, 0.5]} /><meshStandardMaterial color="#e8f0f4" side={THREE.DoubleSide} /></mesh></Spin>
      <Gate at={[23.4, 0, 14.6]} color="#ffb86a" size={0.55} />
    </>
  )
}
const PUFF = hull([[3, 0.4, 0], [2.2, 1.2, 0.6], [2.4, 0, 1.2], [2.2, 0, -1.2], [1, 1.8, 0], [1, 0.9, 1.5], [1, 0.8, -1.4], [0, -0.3, 0]])
