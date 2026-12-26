import { useMemo } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import type { Game } from '../game'
import { COLS, FAR, LH, LONG, NEAR, PUPILS, ROOM_A, ROOM_B, ROWS, SCREENS } from '../lesson'
import { block, bone, pair, prism } from '../shape'
import { Chatter, type Move, One, shake } from './cast'
import { tiles, wall, Wall, words } from './Dorm'
import { brain, fixer, gamer, nap, passer, spy, teacher } from './pupils'
import { plain } from './seats'
import { box, flat, type G, Gate, Lit, painted, put, Solid, Spin, torus } from './shared'

/** The first teaching building: a lesson going on on one side of the wall, and nobody learning to program on the other. */
const PI = Math.PI
const { x: HX, z: HZ, h: H } = LH
const LEN = NEAR - FAR
const MID = (NEAR + FAR) / 2
/** the middle of the whole floor */
const CZ = (FAR + HZ + 0.15) / 2
const GREEN = '#6fa38a'

/** a wall with a row of windows in it, and the mountain outside on a good day */
const panes = () => painted(1024, 384, (x) => {
  x.fillStyle = '#ece8dc'; x.fillRect(0, 0, 1024, 384); x.fillStyle = GREEN; x.fillRect(0, 250, 1024, 134); x.fillStyle = '#4f7f6a'; x.fillRect(0, 244, 1024, 7)
  for (let i = 0; i < 4; i++) {
    const p = i * 256 + 22; x.save(); x.beginPath(); x.rect(p, 44, 212, 186); x.clip()
    const g = x.createLinearGradient(0, 44, 0, 230); g.addColorStop(0, '#8ac8f0'); g.addColorStop(1, '#e8f6fc'); x.fillStyle = g; x.fillRect(p, 44, 212, 186)
    x.fillStyle = '#ffffff'; for (const [a, b, r] of [[60, 92, 15], [80, 86, 20], [102, 94, 14]]) { x.beginPath(); x.arc(p + a + i * 14, b, r, 0, 7); x.fill() }
    x.fillStyle = '#9ac4b0'; x.beginPath(); x.moveTo(p, 230); for (let k = 0; k <= 212; k += 8) x.lineTo(p + k, 178 - Math.sin((k + i * 256) * 0.018) * 22); x.lineTo(p + 212, 230); x.fill(); x.fillStyle = '#5f9a68'; x.beginPath(); x.moveTo(p, 230); for (let k = 0; k <= 212; k += 8) x.lineTo(p + k, 206 - Math.sin((k + i * 256) * 0.027 + 1) * 12); x.lineTo(p + 212, 230); x.fill(); x.restore()
    x.strokeStyle = '#f8f8f4'; x.lineWidth = 9; x.strokeRect(p, 44, 212, 186); x.lineWidth = 6; x.beginPath(); x.moveTo(p + 106, 44); x.lineTo(p + 106, 230); x.stroke()
  }
})
/** free marks, a countdown that has run out, and a corner nobody may wipe */
const slate = (zh: boolean) => painted(1024, 420, (x) => {
  x.fillStyle = '#2f5a48'; x.fillRect(0, 0, 1024, 420); for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(255,255,255,.035)'; x.beginPath(); x.ellipse((i * 211) % 1024, (i * 97) % 420, 120, 26, i * 0.3, 0, 7); x.fill() }
  const hand = '"Kaiti SC", STKaiti, "Comic Sans MS", cursive'; x.fillStyle = '#f4f6ee'; x.textBaseline = 'middle'
  x.font = `600 ${zh ? 60 : 46}px ${hand}`; x.fillText(zh ? '送分题' : 'Free marks', 60, 60); x.font = `400 40px ${hand}`; x.fillText('1 + 1 = ?', 60, 132); x.fillText(zh ? 'A. 2   B. 二   C. 贰' : 'A. 2   B. two   C. II', 60, 190); x.fillText(zh ? 'D. 以上都对，但只有一个得分' : 'D. all right, one gets the marks', 60, 246)
  x.strokeStyle = '#f4f6ee'; x.lineWidth = 4; x.beginPath(); x.arc(590, 120, 66, 0, 7); x.stroke(); x.beginPath(); x.moveTo(590, 40); x.lineTo(590, 200); x.moveTo(510, 120); x.lineTo(670, 120); x.stroke(); x.fillStyle = '#ffd86a'; x.beginPath(); x.moveTo(590, 120); x.lineTo(654, 104); x.lineTo(638, 74); x.fill()
  x.fillStyle = '#ff9a8a'; x.font = `600 ${zh ? 44 : 34}px ${hand}`; x.fillText(zh ? '距离期末考试' : 'Days to the final', 730, 70); x.font = `700 110px ${hand}`; x.fillText(zh ? '-3 天' : '-3', 740, 160)
  x.fillStyle = '#ffe68a'; x.font = `600 ${zh ? 48 : 36}px ${hand}`; x.strokeStyle = '#ffe68a'; x.strokeRect(46, 330, zh ? 170 : 250, 66); x.fillText(zh ? '勿擦！' : 'DO NOT WIPE', 60, 365); x.fillStyle = '#c8d8d0'; x.font = `400 32px ${hand}`; x.fillText(zh ? '值日生：（空着）' : 'On duty: (blank)', 730, 370)
})
/** the back door from inside: a small window, and who is in it */
const back = () => painted(256, 512, (x) => {
  x.fillStyle = '#7a8a9a'; x.fillRect(0, 0, 256, 512); x.strokeStyle = '#5a6878'; x.lineWidth = 8; x.strokeRect(24, 280, 208, 200); x.fillStyle = '#1c2028'; x.fillRect(66, 60, 124, 170); x.strokeStyle = '#c8ccd4'; x.strokeRect(66, 60, 124, 170)
  x.fillStyle = '#e8b890'; x.beginPath(); x.ellipse(128, 156, 44, 56, 0, 0, 7); x.fill(); x.fillStyle = '#1c1714'; x.beginPath(); x.ellipse(128, 112, 47, 26, 0, 0, 7); x.fill(); x.strokeStyle = '#e8b83a'; x.lineWidth = 5
  for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.beginPath(); x.arc(128 + s * 20, 152, 14, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#1b1a20'; x.beginPath(); x.arc(128 + s * 20 - 4, 155, 6, 0, 7); x.fill() } x.strokeStyle = '#7a3a34'; x.beginPath(); x.moveTo(114, 192); x.lineTo(128, 186); x.lineTo(142, 192); x.stroke()
})
const fame = (zh: boolean) => painted(768, 480, (x) => {
  x.fillStyle = '#b8322c'; x.fillRect(0, 0, 768, 480); x.fillStyle = '#ffe28a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 64px system-ui, sans-serif'; x.fillText(zh ? '光荣榜' : 'HONOURS', 384, 52)
  for (let i = 0; i < 8; i++) { const [a, b] = [44 + (i % 4) * 174, 106 + (i >> 2) * 182]; x.fillStyle = '#fff8e8'; x.fillRect(a, b, 158, 164); if (!i) { x.strokeStyle = '#c8b898'; x.setLineDash([8, 8]); x.strokeRect(a + 26, b + 14, 106, 110); x.setLineDash([]); x.fillStyle = '#8a7a5a'; x.font = '600 26px system-ui, sans-serif'; x.fillText(zh ? '已借走' : 'on loan', a + 79, b + 70); continue }
    x.fillStyle = ['#a8d0e8', '#f0d8a8', '#c8e0b8', '#e8c0c8'][i % 4]; x.fillRect(a + 26, b + 14, 106, 110); x.fillStyle = '#e8b890'; x.beginPath(); x.arc(a + 79, b + 66, 26, 0, 7); x.fill(); x.fillStyle = i === 7 ? '#ffffff' : ['#1c1714', '#5a3a24', '#2a2a3a'][i % 3]; x.beginPath(); x.ellipse(a + 79, b + 46, 30, i === 7 ? 20 : 15, 0, 0, 7); x.fill(); x.fillStyle = ['#2f5fa8', '#d8483a', '#5a9a6a'][i % 3]; x.beginPath(); x.ellipse(a + 79, b + 126, 42, 30, 0, PI, 0); x.fill(); x.fillStyle = '#8a7a5a'; x.fillRect(a + 34, b + 138, 90, 8) }
})
const desk = (x: number, z: number, i: number): G[] => [
  put(box, '#d8b07a', [x, 0.74, z], [0.55, 0.04, 0.92]), put(box, '#8f9aa8', [x, 0.62, z], [0.44, 0.16, 0.84]), ...pair((s) => pair((q) => [bone('#8f9aa8', [x + s * 0.2, 0, z + q * 0.4], [x + s * 0.2, 0.72, z + q * 0.4], 0.018, 0.018)])), ...plain(['#4a7a9a', '#c89a5a', '#4a7a9a'][i % 3], x + 0.65, z, 1, i === 11 ? 0.4 : 0),
  ...(i % 5 === 3 ? [] : [put(box, ['#c8322c', '#3a6ac8', '#e8b83a', '#4a9a6a'][i % 4], [x - 0.06, 0.785, z + (i % 2 ? 0.24 : -0.26)], [0.24, 0.05, 0.18], [0, i, 0]), put(box, ['#4a9a6a', '#8a5ac0', '#e8782a'][i % 3], [x - 0.05, 0.83, z + (i % 2 ? 0.25 : -0.25)], [0.22, 0.04, 0.17], [0, i * 1.3, 0])]),
]
const room = (): G[] => [
  // a step up, the teacher's desk, chalk in every colour but white
  put(box, '#a8794a', [ROOM_A.l + 1.4, 0.03, -7.2], [2.8, 0.06, 6]), put(block(0.7, 1.02, 1.5, 0.04), '#b8854e', [-11.6, 0.52, -7.2]), put(box, '#8a5a34', [-11.6, 1.05, -7.2], [0.85, 0.05, 1.7]), put(block(0.16, 0.06, 0.24, 0.02), '#f4f0e6', [-11.6, 1.11, -7.7]), ...[0, 1, 2, 3].map((i) => bone(['#ff8a9a', '#ffe06a', '#8ad0ff', '#a8e08a'][i], [-11.62 + i * 0.04, 1.15, -7.79], [-11.62 + i * 0.04, 1.15, -7.62], 0.013, 0.013)), put(box, '#fffdf4', [-11.55, 1.09, -7], [0.4, 0.03, 0.3], [0, 0.2, 0]),
  put(box, '#a8794a', [ROOM_A.l + 0.05, 1.8, -7.2], [0.08, 1.95, 4.7]), put(box, '#c8ccd4', [ROOM_A.l + 0.12, 0.84, -7.2], [0.16, 0.04, 4.6]), put(block(0.07, 0.08, 0.2, 0.02), '#3a4a5a', [ROOM_A.l + 0.14, 0.9, -6]),
  ...COLS.flatMap((x, i) => ROWS.flatMap((z, j) => desk(x, z, i * 4 + j))), ...[-9, -4].flatMap((x) => [put(box, '#e8e4da', [x, H - 0.06, -5.4], [0.2, 0.05, 1.6]), put(box, '#e8e4da', [x, H - 0.06, -9], [0.2, 0.05, 1.6])]),
  // the brooms
  bone('#a8794a', [-1, 0.2, -3], [-0.85, 1.5, -2.8], 0.02, 0.02), put(prism(0.05, 0.16, 0.34, 8), '#d8a85a', [-1.02, 0.17, -3.02]), put(prism(0.2, 0.16, 0.36, 10), '#3a7ac0', [-1.4, 0.18, -3]),
]
const lab = (): G[] => [
  ...LONG.flatMap((z, j) => [put(box, '#e4ddcc', [8.2, 0.74, z], [8.6, 0.05, 0.75]), put(box, '#c8c0ae', [8.2, 0.4, z - 0.34], [8.5, 0.66, 0.04]), ...[-4.2, 0, 4.2].map((d) => put(box, '#8f9aa8', [8.2 + d, 0.37, z], [0.05, 0.74, 0.66])),
    ...SCREENS.flatMap((x, i) => [put(block(0.72, 0.46, 0.05, 0.02), '#23272f', [x, 1.12, z - 0.14]), put(box, '#23272f', [x, 0.86, z - 0.17], [0.07, 0.2, 0.05]), put(box, '#23272f', [x, 0.775, z - 0.14], [0.28, 0.02, 0.2]), put(box, '#3a404c', [x, 0.78, z + 0.19], [0.5, 0.03, 0.17]), put(box, '#3a404c', [x + 0.36, 0.78, z + 0.19], [0.07, 0.03, 0.1]), ...(j === 1 && i === 1 ? plain('#3a6ac8', x, z + 0.8, 0) : []).map((g) => g), ...(j === 1 && i === 1 ? [] : stool(x, z + 0.75, i + j))])]),
  // the plug nobody put in
  bone('#3a8ae0', [4.4, 0.72, -10.4], [4.1, 0.05, -10.6], 0.012, 0.012), bone('#3a8ae0', [4.1, 0.03, -10.6], [3.7, 0.03, -10.2], 0.012, 0.012), put(box, '#c8e8ff', [3.66, 0.03, -10.17], [0.09, 0.03, 0.05], [0, 0.7, 0]),
  put(block(0.75, 1, 1.7, 0.04), '#b8854e', [14, 0.5, -5.6]), put(block(0.05, 0.5, 0.8, 0.02), '#23272f', [14.1, 1.36, -5.6]), put(box, '#23272f', [14.12, 1.08, -5.6], [0.06, 0.16, 0.08]),
  put(block(0.8, 2.1, 0.8, 0.04), '#2a2f3a', [14.2, 1.05, -10.9]), ...[0.5, 0.9, 1.3, 1.7].map((y) => put(box, '#4a5262', [13.79, y, -10.9], [0.02, 0.3, 0.68])),
]
const stool = (x: number, z: number, i: number): G[] => [put(prism(0.2, 0.2, 0.06, 12), ['#4a7ac0', '#d8584a', '#4a9a6a'][i % 3], [x + (i % 2) * 0.1, 0.5, z]), ...[0, 1, 2].map((k) => bone('#8f9aa8', [x + (i % 2) * 0.1, 0.48, z], [x + (i % 2) * 0.1 + Math.sin(k * 2.1) * 0.2, 0, z + Math.cos(k * 2.1) * 0.2], 0.018, 0.018))]
const hallway = (): G[] => [
  // hot tap, umbrellas and lost property, shoe covers
  put(block(0.95, 1.25, 0.42, 0.04), '#c8ccd4', [6.6, 0.63, 2.18]), ...[-0.25, 0, 0.25].map((d) => bone('#8a929c', [6.6 + d, 0.95, 1.97], [6.6 + d, 0.88, 1.86], 0.022, 0.018)), put(box, '#d8322a', [6.6, 1.12, 1.965], [0.5, 0.1, 0.01]),
  put(block(2.1, 0.5, 0.42, 0.03), '#b8854e', [-6.4, 0.25, 2.16]), ...[0, 1, 2, 3, 4].map((i) => put(prism(0.05, 0.17, 0.12, 8), ['#d8483a', '#3a7ac0', '#e8b83a', '#4a9a6a', '#8a5ac0'][i], [-7.2 + i * 0.38, 0.57, 2.16])), ...[0, 1, 2].map((i) => bone(['#2a2d38', '#d8483a', '#3a7ac0'][i], [-5.2 + i * 0.12, 0.03, 2.2], [-5.25 + i * 0.12, 0.9, 2.3], 0.05, 0.02)),
  put(block(1.5, 0.55, 0.4, 0.03), '#3a7ac0', [8.2, 0.28, -2.28]), ...Array.from({ length: 7 }, (_, i) => put(block(0.17, 0.06, 0.26, 0.025), '#8ac8f0', [7.65 + i * 0.18, 0.57 + (i % 2) * 0.04, -2.26], 1, [0, i, 0.2])),
  // the lift, both halves of its door
  put(box, '#8f9aa8', [HX - 0.04, 1.2, 0], [0.1, 2.4, 2.2]), ...pair((s) => [put(box, '#c8d0d8', [HX - 0.1, 1.1, s * 0.47], [0.04, 2.15, 0.9])]), put(box, '#e8b83a', [HX - 0.13, 1.1, 0], [0.02, 0.1, 2.1], [0.6, 0, 0]), put(box, '#e8b83a', [HX - 0.13, 1.1, 0], [0.02, 0.1, 2.1], [-0.6, 0, 0]),
  ...[ROOM_A.door, ROOM_B.door].flatMap((x) => [...pair((s) => [put(box, '#5a6878', [x + s * 0.64, 1.12, NEAR], [0.09, 2.24, 0.18])]), put(box, '#5a6878', [x, 2.27, NEAR], [1.37, 0.1, 0.18]), put(box, '#7a8a9a', [x - 0.6, 1.1, NEAR - 0.6], [0.06, 2.18, 1.15])]),
]
const point: Move = (g, t, p) => { g.rotation.y = Math.sin(t * 0.7) * 0.22; g.rotation.z = Math.sin(t * 2.2) * 0.02; g.position.y = Math.abs(Math.sin(p * 11)) * 0.12 * shake(p) }
const lurk: Move = (g, t, p) => { g.position.x = Math.sin(t * 0.5) * 0.12; g.rotation.y = p < 2.4 ? Math.sin((Math.min(1, p) * PI) / 2) * 2.4 * Math.min(1, (2.4 - p) * 3) : 0; g.rotation.x = 0.06 }
const doze: Move = (g, t, p) => { const k = shake(p, 1.2); g.position.y = Math.sin(t * 1.3) * 0.015 + Math.abs(Math.sin(p * 9)) * 0.16 * k; g.rotation.x = Math.sin(t * 1.3) * 0.02 }
const fidget: Move = (g, t, p) => { g.rotation.y = Math.sin(t * 0.9) * 0.12; g.position.y = Math.abs(Math.sin(p * 9)) * 0.1 * shake(p) }
const ACTS: [string, () => G[], Move][] = [['teacher', teacher, point], ['spy', spy, lurk], ['nap', nap, doze], ['brain', brain, fidget], ['note', passer, fidget], ['fixer', fixer, fidget], ['gamer', gamer, doze]]

export default function Lesson({ game }: { game: Game }) {
  const { locale } = useLocale()
  const zh = locale === 'zh'
  const m = useMemo(() => { const f = tiles(); f.wrapS = f.wrapT = THREE.RepeatWrapping; f.repeat.set(8, 3.9); const w = panes(); w.wrapS = THREE.RepeatWrapping; w.repeat.set(3.5, 1); return { wall: wall(), panes: w, floor: f, slate: slate(zh), back: back(), fame: fame(zh), a: words('101', 256, 96, '#2f6a56', '#f4f0e0', 60), b: words(zh ? '机房' : 'COMPUTERS', 256, 96, '#2f4a7a', '#f4f0e0', zh ? 56 : 36), lift: words(zh ? '正在维修' : 'OUT OF ORDER', 384, 96, '#f0c030', '#1f1c1a', zh ? 58 : 42), quiet: words(zh ? '上课时间 保持安静' : 'QUIET, PLEASE', 640, 96, '#ece8dc', '#b8322c', 52) } }, [zh])
  const fronts = [ROOM_A, ROOM_B].flatMap((r) => [[r.l - 0.2, r.door - 0.64], [r.door + 0.64, r.r + 0.1]] as [number, number][])
  return (
    <>
      <color attach="background" args={['#14181a']} />
      <mesh rotation={flat} position={[0, 0, CZ]} receiveShadow><planeGeometry args={[HX * 2, HZ + 0.15 - FAR]} /><meshStandardMaterial map={m.floor} roughness={0.55} /></mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, H, CZ]}><planeGeometry args={[HX * 2, HZ + 0.15 - FAR]} /><meshStandardMaterial color="#e4e0d4" /></mesh>
      {/* seen from inside only, so that you can look in from above */}
      {[[HZ + 0.15, PI], [FAR, 0]].map(([z, turn]) => <mesh key={z} position={[0, H / 2, z]} rotation={[0, turn, 0]} receiveShadow><planeGeometry args={[HX * 2, H]} /><meshStandardMaterial map={m.panes} roughness={0.85} /></mesh>)}
      {[1, -1].map((s) => <Wall key={s} map={m.wall} at={[-s * HX, CZ]} w={HZ - FAR + 0.15} turn={(s * PI) / 2} h={H} y={H / 2} />)}
      {[1, -1].map((s) => <Wall key={s} map={m.wall} at={[-0.5 + s * 0.06, MID]} w={LEN} turn={(s * PI) / 2} h={H} y={H / 2} />)}
      {fronts.map(([p, q]) => <group key={p}><Wall map={m.wall} at={[(p + q) / 2, NEAR + 0.02]} w={q - p} y={0.5} h={1} /><Wall map={m.wall} at={[(p + q) / 2, NEAR - 0.02]} w={q - p} turn={PI} h={H} y={H / 2} /></group>)}
      <Spin f={(g) => { g.visible = game.view !== 'classic' }}>{fronts.map(([p, q]) => <Wall key={p} map={m.wall} at={[(p + q) / 2, NEAR + 0.02]} w={q - p} y={(H + 1) / 2} h={H - 1} />)}
        {([[ROOM_A.door, m.a], [ROOM_B.door, m.b]] as const).map(([x, t]) => <mesh key={x} position={[x, 2.6, NEAR + 0.12]}><planeGeometry args={[1.1, 0.41]} /><meshStandardMaterial map={t} roughness={0.7} /></mesh>)}
        <mesh position={[4.6, 2.3, NEAR + 0.04]}><planeGeometry args={[3, 0.45]} /><meshStandardMaterial map={m.quiet} roughness={0.8} /></mesh></Spin>
      <mesh position={[-4, 1.1, NEAR - 0.05]} rotation={[0, PI, 0]}><planeGeometry args={[1.1, 2.2]} /><meshStandardMaterial map={m.back} roughness={0.6} /></mesh><mesh position={[-4, 1.1, NEAR + 0.05]}><planeGeometry args={[1.1, 2.2]} /><meshStandardMaterial color="#7a8a9a" roughness={0.6} /></mesh><mesh position={[-4, 1.62, NEAR + 0.06]}><planeGeometry args={[0.53, 0.73]} /><meshStandardMaterial color="#a8d0dc" emissive="#5a7a80" roughness={0.15} /></mesh>
      <mesh position={[ROOM_A.l + 0.1, 1.8, -7.2]} rotation={[0, PI / 2, 0]}><planeGeometry args={[4.5, 1.8]} /><meshStandardMaterial map={m.slate} roughness={0.9} /></mesh>
      <mesh position={[-HX + 0.05, 1.75, 0]} rotation={[0, PI / 2, 0]}><planeGeometry args={[2.6, 1.62]} /><meshStandardMaterial map={m.fame} roughness={0.7} /></mesh>
      <mesh position={[HX - 0.16, 1.62, 0]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[1.1, 0.28]} /><meshStandardMaterial map={m.lift} roughness={0.7} /></mesh>
      <Solid rough={0.75} build={() => [...room(), ...lab(), ...hallway()]} />
      {/* strip lights; thirteen screens doing as they are told, one that is not, one with nothing to say */}
      <Lit color={[1.8, 1.9, 1.8]} build={() => [...[-10, -3, 4, 11].map((x) => put(box, '#fff', [x, H - 0.05, 0], [1.6, 0.05, 0.14])), ...[4.5, 8.2, 11.9].flatMap((x) => [-5, -9].map((z) => put(box, '#fff', [x, H - 0.05, z], [1.5, 0.05, 0.14]))), ...[-9, -4].flatMap((x) => [-5.4, -9].map((z) => put(box, '#fff', [x, H - 0.09, z], [0.12, 0.03, 1.5])))]} />
      <Lit color={[0.16, 0.42, 0.95]} build={() => LONG.flatMap((z, j) => SCREENS.flatMap((x, i) => ((j === 1 && i === 1) || (j === 2 && !i) ? [] : [put(box, '#fff', [x, 1.12, z - 0.11], [0.66, 0.4, 0.008])])))} />
      <Lit color={[1.1, 1.15, 1.2]} build={() => [put(box, '#fff', [SCREENS[0], 1.12, LONG[2] - 0.11], [0.66, 0.4, 0.008]), ...LONG.flatMap((z, j) => SCREENS.flatMap((x, i) => ((j === 1 && i === 1) || (j === 2 && !i) ? [] : [put(torus(0.045, 0.012, PI), '#fff', [x, 1.16, z - 0.1]), put(box, '#fff', [x, 1.11, z - 0.1], [0.13, 0.09, 0.01])])))]} />
      <Lit color={[0.35, 0.85, 0.3]} build={() => [put(box, '#fff', [SCREENS[1], 1.12, LONG[1] - 0.11], [0.66, 0.4, 0.008])]} />
      <Solid build={() => [...pair((s) => [put(box, '#142a14', [SCREENS[1] + s * 0.09, 1.19, LONG[1] - 0.1], [0.08, 0.08, 0.01]), put(box, '#142a14', [SCREENS[1] + s * 0.06, 1.03, LONG[1] - 0.1], [0.04, 0.12, 0.01])]), put(box, '#142a14', [SCREENS[1], 1.09, LONG[1] - 0.1], [0.09, 0.1, 0.01])]} />
      <Lit color={[2, 0.2, 0.16]} build={() => [put(box, '#fff', [14.06, 1.36, -5.6], [0.012, 0.42, 0.72])]} />
      <Spin f={(g, t) => { g.visible = Math.sin(t * 5) > -0.3 }}><Lit color={[0.4, 2, 0.8]} build={() => [0.5, 0.9, 1.3, 1.7].flatMap((y, i) => [0, 1, 2].map((k) => put(box, '#fff', [13.77, y + 0.06, -11.1 + k * 0.14 + (i % 2) * 0.07], [0.01, 0.03, 0.05])))} /></Spin>
      {[-9, -4].map((x) => <Spin key={x} f={(g, t) => { g.position.set(x, H - 0.4, -7.2); g.rotation.y = t * 4 }}><Solid build={() => [bone('#8f9aa8', [0, 0, 0], [0, 0.4, 0], 0.02, 0.02), put(prism(0.12, 0.12, 0.12, 10), '#e8ecf0'), ...[0, 1, 2].map((i) => put(box, '#e8ecf0', [Math.cos(i * 2.094) * 0.48, 0, Math.sin(i * 2.094) * 0.48], [0.76, 0.02, 0.17], [0.12, -i * 2.094, 0]))]} /></Spin>)}
      {ACTS.map(([id, build, move]) => <One key={id} who={PUPILS.find((f) => f.id === id)!} game={game} move={move}><Solid rough={0.8} build={build} /></One>)}
      <Chatter game={game} cast={PUPILS} />
      <Gate at={[0, 0, 1.5]} color="#ffb86a" size={0.62} />
    </>
  )
}
