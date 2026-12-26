import { useMemo } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import { air } from '../air'
import { COUNTER, DINERS, HATCH, MH, TABLES, WHEEL } from '../canteen'
import type { Game } from '../game'
import { block, bone, pair, prism } from '../shape'
import { Chatter, type Move, One, shake } from './cast'
import { darkchef, eater, kindaunt, sprint, wokboy } from './diners'
import { tiles, words } from './Dorm'
import { box, flat, type G, Gate, Lit, painted, put, Solid, Spin } from './shared'

/** The canteen at noon: six windows, eight tables, and a wheel that decides nothing. */
const PI = Math.PI
const { x: HX, far: FAR, south: SOUTH, h: H } = MH
const DEEP = SOUTH - FAR
const CZ = (SOUTH + FAR) / 2

/** cream above, tiled below, a green line between; and tall windows, if there is a view */
const side = (view: boolean) => painted(1024, 512, (x) => {
  x.fillStyle = '#f4ecd8'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#e8f0ec'; x.fillRect(0, 300, 1024, 212); x.strokeStyle = 'rgba(90,130,120,.28)'; x.lineWidth = 2
  for (let i = 0; i <= 32; i++) { x.beginPath(); x.moveTo(i * 32, 300); x.lineTo(i * 32, 512); x.stroke() } for (let j = 0; j < 7; j++) { x.beginPath(); x.moveTo(0, 300 + j * 32); x.lineTo(1024, 300 + j * 32); x.stroke() }
  x.fillStyle = '#e8742a'; x.fillRect(0, 290, 1024, 12)
  if (view) for (let i = 0; i < 3; i++) {
    const p = i * 341 + 40; x.save(); x.beginPath(); x.rect(p, 60, 262, 200); x.clip(); const g = x.createLinearGradient(0, 60, 0, 260); g.addColorStop(0, '#8ac8f0'); g.addColorStop(1, '#eef8fc'); x.fillStyle = g; x.fillRect(p, 60, 262, 200)
    x.fillStyle = '#9ac4b0'; x.beginPath(); x.moveTo(p, 260); for (let k = 0; k <= 262; k += 8) x.lineTo(p + k, 200 - Math.sin((k + i * 341) * 0.017) * 24); x.lineTo(p + 262, 260); x.fill(); x.restore(); x.strokeStyle = '#f8f8f4'; x.lineWidth = 10; x.strokeRect(p, 60, 262, 200); x.lineWidth = 6; x.beginPath(); x.moveTo(p + 131, 60); x.lineTo(p + 131, 260); x.stroke()
  }
})
const COLOURS = ['#e8432a', '#f0a02a', '#f0d04a', '#6ab85a', '#4aa8c8', '#5a6ad0', '#a85ac0']
const dial = (zh: boolean) => painted(512, 512, (x) => {
  const t = zh ? ['随便', '都行', '麻辣烫', '和昨天一样', '减肥', '点外卖', '先写作业'] : ['anything', 'up to you', 'hotpot', 'same again', 'diet', 'order in', 'homework']
  x.translate(256, 256)
  t.forEach((w, i) => { const [a, b] = [(i / 7) * PI * 2, ((i + 1) / 7) * PI * 2]; x.fillStyle = COLOURS[i]; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 250, a, b); x.fill(); x.save(); x.rotate((a + b) / 2); x.fillStyle = '#fff'; x.font = `700 ${zh ? 36 : 32}px system-ui, sans-serif`; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(w, 232, 0); x.restore() })
  x.fillStyle = '#fff8e8'; x.beginPath(); x.arc(0, 0, 44, 0, 7); x.fill()
})
const match = (zh: boolean) => painted(512, 288, (x) => {
  x.fillStyle = '#2f8a4a'; x.fillRect(0, 0, 512, 288); for (let i = 0; i < 8; i += 2) { x.fillStyle = '#379a54'; x.fillRect(i * 64, 0, 64, 288) } x.strokeStyle = '#f4f8f4'; x.lineWidth = 5; x.strokeRect(330, 70, 150, 150); x.beginPath(); x.arc(110, 144, 60, 0, 7); x.stroke()
  for (const [a, b, c] of [[290, 130, '#e8432a'], [350, 180, '#f4f4f4'], [390, 110, '#f4f4f4'], [180, 200, '#e8432a']] as const) { x.fillStyle = c; x.fillRect(a - 8, b, 16, 26); x.fillStyle = '#e8b890'; x.beginPath(); x.arc(a, b - 8, 9, 0, 7); x.fill() }
  // and there goes the signal
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${i % 2 ? '255,255,255' : '20,24,30'},.5)`; x.fillRect((i * 157) % 512, 40 + ((i * 53) % 90), 40, 4) } x.fillStyle = 'rgba(12,16,22,.8)'; x.fillRect(120, 120, 272, 56); x.fillStyle = '#fff'; x.font = '600 34px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(zh ? '信号中断' : 'NO SIGNAL', 256, 149)
})
const bowl = (x: number, y: number, z: number, c = '#f4f8fa'): G => put(prism(0.15, 0.08, 0.1, 12), c, [x, y, z])
const table = ([x, z]: [number, number], i: number): G[] => [
  put(block(4, 0.07, 0.86, 0.03), i % 2 ? '#f0a04a' : '#7ac0a8', [x, 0.76, z]), ...pair((s) => [put(block(0.1, 0.72, 0.6, 0.02), '#9aa4ae', [x + s * 1.5, 0.37, z]), put(block(3.8, 0.07, 0.36, 0.03), i % 2 ? '#7ac0a8' : '#f0a04a', [x, 0.46, z + s * 0.83]), ...pair((q) => [bone('#9aa4ae', [x + q * 1.4, 0, z + s * 0.83], [x + q * 1.4, 0.44, z + s * 0.83], 0.035, 0.035)])]),
  // chopsticks and tissues in the middle; half-finished lunches
  put(prism(0.06, 0.06, 0.2, 8), '#e8e4da', [x + 0.1, 0.89, z]), ...[0, 1, 2, 3].map((k) => bone('#a8643a', [x + 0.1, 0.9, z], [x + 0.07 + k * 0.02, 1.08, z + 0.03 - k * 0.02], 0.008, 0.008)),
  ...(i === 4 || i === 1 ? [] : [-1.3, 1.1].flatMap((d, k) => (i + k) % 3 === 2 ? [] : [put(block(0.52, 0.03, 0.36, 0.01), '#d8dce4', [x + d, 0.81, z + (k ? 0.2 : -0.2)]), bowl(x + d - 0.1, 0.87, z + (k ? 0.2 : -0.2)), put(prism(0.12, 0.12, 0.02, 10), k ? '#fffdf4' : '#c8622a', [x + d - 0.1, 0.92, z + (k ? 0.2 : -0.2)]), put(block(0.16, 0.05, 0.2, 0.02), ['#6ab85a', '#e8432a', '#f0d04a'][(i + k) % 3], [x + d + 0.13, 0.85, z + (k ? 0.2 : -0.2)])])),
]
const FOOD = [['#d8322a', '#6ab85a', '#f0e8d8', '#e8a04a'], ['#8a3ac0', '#e8283a', '#4a8a3a', '#e8c0e8'], ['#a8432a', '#f0c84a', '#6ab85a', '#fffdf4'], [], ['#ffd84a', '#fff0b0', '#e8a04a', '#ffe88a'], []]
const kitchen = (): G[] => [
  put(block(HX * 2, 1, 1, 0.03), '#d8dce0', [0, 0.5, COUNTER]), put(box, '#e8742a', [0, 0.86, COUNTER + 0.505], [HX * 2, 0.12, 0.02]), put(block(HX * 2, 0.06, 1.2, 0.02), '#f0f2f4', [0, 1.02, COUNTER + 0.04]), put(block(HX * 2, 0.62, 0.16, 0.03), '#f4ecd8', [0, 2.95, COUNTER + 0.35]),
  ...[-HX + 0.2, -9, -4.55, 0, 4.55, 9, HX - 0.2].map((x) => put(block(0.24, H, 0.3, 0.03), '#f4ecd8', [x, H / 2, COUNTER + 0.3])),
  ...HATCH.flatMap((x, i) => FOOD[i].flatMap((c, k) => [put(block(0.62, 0.08, 0.6, 0.02), '#a8b0b8', [x - 1.02 + k * 0.68, 1.07, COUNTER]), put(block(0.54, 0.07, 0.52, 0.03), c, [x - 1.02 + k * 0.68, 1.12, COUNTER]), ...[0, 1, 2, 3, 4].map((n) => put(block(0.12, 0.08, 0.12, 0.03), c, [x - 1.02 + k * 0.68 + Math.sin(n * 2.3) * 0.17, 1.17, COUNTER + Math.cos(n * 2.3) * 0.16], 1, [n, n, 0]))])),
  // hotpot: skewers in a trough of red
  ...Array.from({ length: 16 }, (_, i) => bone('#c89a5a', [HATCH[0] - 1 + i * 0.13, 1.1, COUNTER], [HATCH[0] - 1.05 + i * 0.13 + (i % 3) * 0.05, 1.55, COUNTER - 0.1], 0.01, 0.01)),
  // the shutter that never goes up
  ...Array.from({ length: 11 }, (_, i) => put(block(4.1, 0.15, 0.06, 0.02), i % 2 ? '#b8bec6' : '#a8aeb6', [HATCH[3], 1.12 + i * 0.15, COUNTER + 0.3])), put(box, '#f0dc8a', [HATCH[3] + 0.5, 1.9, COUNTER + 0.34], [0.7, 0.44, 0.01], [0, 0, -0.06]),
  // the barrel, the ladle, one wisp of egg
  put(prism(0.56, 0.5, 0.86, 18), '#c8ccd4', [HATCH[5], 0.98, COUNTER + 0.2]), put(prism(0.5, 0.5, 0.02, 18), '#e8d8a0', [HATCH[5], 1.36, COUNTER + 0.2]), put(box, '#fff4a8', [HATCH[5] + 0.12, 1.375, COUNTER + 0.3], [0.13, 0.01, 0.05], [0, 0.7, 0]), bone('#8a929c', [HATCH[5] - 0.2, 1.32, COUNTER + 0.1], [HATCH[5] - 0.55, 1.95, COUNTER], 0.02, 0.02), ...Array.from({ length: 7 }, (_, i) => bowl(HATCH[5] + 1.1, 1.1 + i * 0.06, COUNTER)),
  // behind them: stoves, pots, a row of ladles
  put(block(HX * 2, 0.9, 0.7, 0.03), '#b8bec6', [0, 0.45, FAR + 0.4]), ...[-8, -5.6, -3.6, -1.2, 5.6, 8].flatMap((x, i) => [put(prism(0.34, 0.3, 0.3 + (i % 2) * 0.25, 14), i % 2 ? '#c8ccd4' : '#33363e', [x, 1.05, FAR + 0.42]), put(prism(0.35, 0.35, 0.04, 14), '#8a929c', [x, 1.22 + (i % 2) * 0.13, FAR + 0.42])]), ...[-9, -4.4, 6.8].map((x) => put(block(2.6, 0.6, 0.9, 0.04), '#a8b0b8', [x, 3.1, FAR + 0.5])),
]
const rest = (): G[] => [
  ...TABLES.flatMap(table),
  // the tissues, saving eight seats
  put(block(0.26, 0.09, 0.16, 0.03), '#8ad0ff', [-9.4, 0.84, 1.55]), put(box, '#ffffff', [-9.4, 0.9, 1.55], [0.1, 0.05, 0.02], [0.3, 0, 0]),
  // empty bowls, in towers
  ...[[3.1, 9], [3.45, 14], [5, 17], [5.4, 12], [5.8, 6]].flatMap(([x, n], k) => Array.from({ length: n }, (_, i) => bowl(x + Math.sin(i * 0.9 + k) * 0.02, 0.85 + i * 0.075, -2.3 + (k % 2) * 0.24, i % 5 === 2 ? '#a8d0e8' : '#f4f8fa'))),
  // trays going home
  put(block(0.9, 0.9, 2.9, 0.04), '#c8ccd4', [13.8, 0.45, 1.2]), ...[0.4, 1.3, 2.1].flatMap((z, k) => Array.from({ length: 6 + k * 3 }, (_, i) => put(block(0.44, 0.035, 0.6, 0.01), ['#e8742a', '#7ac0a8', '#d8dce4'][k], [13.75, 0.93 + i * 0.045, z], 1, [0, Math.sin(i * 2) * 0.07, 0]))), bone('#3a4a3a', [13.5, 0, 3.4], [13.5, 0.7, 3.4], 0.32, 0.36),
  // the wheel’s stand; the television
  put(prism(0.4, 0.5, 0.1, 12), '#5a6878', [WHEEL.x, 0.05, WHEEL.z]), bone('#5a6878', [WHEEL.x, 0.1, WHEEL.z], [WHEEL.x, 1.6, WHEEL.z], 0.07, 0.06), put(prism(0.92, 0.92, 0.1, 28), '#fff8e8', [WHEEL.x + 0.1, 1.55, WHEEL.z], 1, [0, 0, PI / 2]), put(block(0.12, 0.26, 0.12, 0.03), '#d8261a', [WHEEL.x + 0.2, 2.5, WHEEL.z], 1, [0, 0, 0.3]),
  put(block(0.12, 1.12, 1.9, 0.03), '#1c1f26', [-HX + 0.2, 2.65, -2.2]), bone('#5a6878', [-HX, 2.65, -2.2], [-HX + 0.2, 2.65, -2.2], 0.05, 0.05),
]
const stand: Move = (g, t, p) => { g.rotation.y = Math.sin(t * 0.7) * 0.14; g.position.y = Math.abs(Math.sin(p * 9)) * 0.1 * shake(p) }
const pour: Move = (g, t, p) => { g.rotation.z = Math.sin(t * 1.3) * 0.02; g.rotation.x = p < 1.6 ? Math.sin((p / 1.6) * PI) * 0.16 : 0 }
const gobble: Move = (g, t, p) => { const k = p < 3 ? 26 : 11; g.position.y = Math.abs(Math.sin(t * k * 0.5)) * 0.035; g.rotation.x = 0.06 + Math.sin(t * k) * 0.03 }
const dash: Move = (g, t, p) => { const k = p < 2 ? 22 : 13; g.position.y = Math.abs(Math.sin(t * k)) * 0.09; g.rotation.x = p < 2 ? 0.3 : 0.16; g.rotation.z = Math.sin(t * k) * 0.05 }
const ACTS: [string, () => G[], Move][] = [['darkchef', darkchef, stand], ['kindaunt', kindaunt, pour], ['wok', wokboy, stand], ['eater', eater, gobble], ['sprint', sprint, dash]]
/** how far the lid is off: it lifts by itself now and then, and at once if you ask */
const lift = (game: Game) => { const p = game.poked.id === 'wok' ? air.t - game.poked.t : 99; const u = p < 3.4 ? p : (air.t % 9) - 5.4; return u < 0 || u > 3.4 ? 0 : Math.min(1, u * 3, (3.4 - u) * 2) }

export default function Canteen({ game }: { game: Game }) {
  const { locale } = useLocale()
  const zh = locale === 'zh'
  const m = useMemo(() => {
    const f = tiles(); f.wrapS = f.wrapT = THREE.RepeatWrapping; f.repeat.set(7, 3.7)
    const [v, w] = [side(true), side(false)]; v.wrapS = w.wrapS = THREE.RepeatWrapping; v.repeat.set(2, 1); w.repeat.set(3.4, 1)
    const names: [string, string, string][] = [['麻辣烫', 'HOTPOT', '#c8322c'], ['创意菜', 'CREATIVE', '#6a2a9a'], ['家常菜', 'HOME COOKING', '#e8742a'], ['教职工窗口', 'STAFF ONLY', '#5a6878'], ['特级小厨师', 'MASTER CHEF', '#c89a1a'], ['免费汤', 'FREE SOUP', '#2f8a6a']]
    return { floor: f, view: v, wall: w, dial: dial(zh), match: match(zh), signs: names.map(([a, b, c]) => words(zh ? a : b, 512, 96, c, '#fff8e8', zh ? 64 : 52)), note: words(zh ? '本窗口\n明天开放' : 'OPENING\nTOMORROW', 256, 160, '#f0dc8a', '#5a4a2a', zh ? 50 : 40), grain: words(zh ? '谁 知 盘 中 餐' : 'THINK OF THE FARMER', 768, 128, '#c8322c', '#fff0c8', zh ? 78 : 54) }
  }, [zh])
  return (
    <>
      <color attach="background" args={['#1a1614']} />
      <mesh rotation={flat} position={[0, 0, CZ]} receiveShadow><planeGeometry args={[HX * 2, DEEP]} /><meshStandardMaterial map={m.floor} roughness={0.5} /></mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, H, CZ]}><planeGeometry args={[HX * 2, DEEP]} /><meshStandardMaterial color="#efe8d8" /></mesh>
      <mesh position={[0, H / 2, FAR]} receiveShadow><planeGeometry args={[HX * 2, H]} /><meshStandardMaterial map={m.wall} roughness={0.6} /></mesh>
      <mesh position={[0, H / 2, SOUTH]} rotation={[0, PI, 0]}><planeGeometry args={[HX * 2, H]} /><meshStandardMaterial map={m.view} roughness={0.8} /></mesh>
      {[1, -1].map((s) => <mesh key={s} position={[s * HX, H / 2, CZ]} rotation={[0, (-s * PI) / 2, 0]} receiveShadow><planeGeometry args={[DEEP, H]} /><meshStandardMaterial map={m.view} roughness={0.8} /></mesh>)}
      <Solid rough={0.5} build={kitchen} /><Solid rough={0.7} build={rest} />
      {HATCH.map((x, i) => <mesh key={x} position={[x, 2.95, COUNTER + 0.45]}><planeGeometry args={[3, 0.56]} /><meshStandardMaterial map={m.signs[i]} emissive="#ffffff" emissiveMap={m.signs[i]} emissiveIntensity={i === 3 ? 0 : 0.45} roughness={0.7} /></mesh>)}
      <mesh position={[HATCH[3] + 0.5, 1.9, COUNTER + 0.35]} rotation={[0, 0, -0.06]}><planeGeometry args={[0.66, 0.41]} /><meshStandardMaterial map={m.note} roughness={0.9} /></mesh>
      <mesh position={[HX - 0.04, 2.7, 1.2]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[4, 0.67]} /><meshStandardMaterial map={m.grain} roughness={0.8} /></mesh>
      <mesh position={[-HX + 0.27, 2.65, -2.2]} rotation={[0, PI / 2, 0]}><planeGeometry args={[1.76, 0.99]} /><meshBasicMaterial map={m.match} toneMapped={false} /></mesh>
      {/* it slows down when nobody is asking */}
      <group position={[WHEEL.x + 0.16, 1.55, WHEEL.z]} rotation={[0, PI / 2, 0]}><Spin f={(g, t) => { const near = game.near?.id === 'wheel'; const u = g.userData as { t?: number; v?: number }; const d = Math.min(0.05, t - (u.t ?? t)); u.t = t; u.v = (u.v ?? 0.3) + ((near ? 3.2 : 0.3) - (u.v ?? 0.3)) * d * 1.5; g.rotation.z -= u.v * d }}><mesh><circleGeometry args={[0.86, 28]} /><meshStandardMaterial map={m.dial} roughness={0.6} /></mesh></Spin></group>
      <Lit color={[1.7, 1.6, 1.4]} build={() => [-9.6, -3.2, 3.2, 9.6].flatMap((x) => [-3.6, 1.6].map((z) => put(box, '#fff', [x, H - 0.05, z], [2, 0.05, 0.16])))} />
      <Lit color={[2, 0.55, 0.12]} build={() => [-8, -3.6, 5.6].flatMap((x) => [-0.16, 0, 0.16].map((d) => put(new THREE.ConeGeometry(0.05, 0.16, 6), '#fff', [x + d, 0.94, FAR + 0.78])))} />
      {/* the dish: a dome, a plate, and rather more light than rice gives off */}
      <Solid rough={0.4} build={() => [put(prism(0.42, 0.34, 0.05, 20), '#fffdf8', [HATCH[4] + 0.75, 1.24, COUNTER + 0.1]), ...Array.from({ length: 22 }, (_, i) => put(block(0.09, 0.07, 0.09, 0.02), ['#ffd84a', '#fff4c0', '#ffe88a', '#6ab85a'][i % 7 === 3 ? 3 : i % 3], [HATCH[4] + 0.75 + Math.sin(i * 2.4) * 0.013 * (22 - i), 1.29 + i * 0.007, COUNTER + 0.1 + Math.cos(i * 2.4) * 0.013 * (22 - i)], 1, [i, i, 0]))]} />
      <Spin f={(g) => { const k = lift(game); g.position.set(HATCH[4] + 0.75 + k * 0.3, 1.27 + k * 0.75, COUNTER + 0.1); g.rotation.z = -k * 0.7 }}><Solid rough={0.2} metal={0.6} build={() => [put(new THREE.SphereGeometry(0.4, 18, 8, 0, PI * 2, 0, PI / 2), '#dce0e8'), put(prism(0.05, 0.05, 0.08, 8), '#c89a1a', [0, 0.43, 0])]} /></Spin>
      <Spin f={(g, t) => { const k = lift(game); g.visible = k > 0.02; g.position.set(HATCH[4] + 0.75, 1.3, COUNTER + 0.1); g.scale.set(k * (1 + Math.sin(t * 21) * 0.08), k, k); g.rotation.y = t * 0.8 }}>
        {Array.from({ length: 9 }, (_, i) => <mesh key={i} rotation={[0, i * 0.698, 0]} position={[Math.sin(i * 0.698) * 0.3, 1.1, Math.cos(i * 0.698) * 0.3]}><planeGeometry args={[0.16, 2.2]} /><meshBasicMaterial color={[2.4, 1.8, 0.5]} transparent opacity={0.32} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} /></mesh>)}
      </Spin>
      {/* steam */}
      {[HATCH[0], HATCH[2], HATCH[5]].flatMap((x) => [0, 1, 2].map((i) => <Spin key={`${x}${i}`} f={(g, t) => { const u = (t * 0.35 + i / 3) % 1; g.position.set(x + Math.sin(t + i * 2) * 0.16 + (i - 1) * 0.2, 1.35 + u * 1.1, COUNTER + 0.1); g.scale.setScalar(Math.sin(u * PI) * 0.2 + 1e-3) }}><mesh><icosahedronGeometry args={[1, 1]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.16} depthWrite={false} /></mesh></Spin>))}
      {ACTS.map(([id, build, move]) => <One key={id} who={DINERS.find((f) => f.id === id)!} game={game} move={move}><Solid rough={0.8} build={build} />
        {id === 'kindaunt' && <Spin f={(g, t) => { g.position.y = 2.2 + Math.sin(t * 2) * 0.03; g.rotation.x = 0.2 }}><Lit color={[2.2, 1.7, 0.5]} build={() => [put(new THREE.TorusGeometry(0.2, 0.02, 6, 20), '#fff', [0, 0, 0], 1, [PI / 2, 0, 0])]} /></Spin>}</One>)}
      <Chatter game={game} cast={DINERS} />
      <Gate at={[0, 0, 5]} color="#ffb86a" size={0.62} />
    </>
  )
}
