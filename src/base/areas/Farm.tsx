// oxlint-disable react/no-unknown-property
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLocale } from '../../i18n/context'
import { air } from '../air'
import { ageOf, grown, PLOTS, spent, woesOf } from '../farm'
import { FARM, KENNEL, PLOT, plotAt, SCARE, SHED, STALL } from '../farmland'
import type { Game } from '../game'
import { ball, block, bone, box, cone, cyl, type G, half, pair, plate, prism, put, rock, torus } from '../shape'
import { rnd, tree } from './Campus'
import { bug, fruitOf, plantOf, weeds } from './Plants'
import { Gate, painted, Solid, Spin, type V3 } from './shared'
import { Falling, Lamp, Open, outdoors, Sky } from './sky'

/** Three rows of six, by the clock on the wall. */
const PI = Math.PI
const DRY = new THREE.Color('#9a6a40')
const WET = new THREE.Color('#543622')
const HUE = { dry: new THREE.Color(0.35, 1.3, 2.8), weed: new THREE.Color(0.7, 2.3, 0.4), bug: new THREE.Color(2.7, 0.55, 0.35), ripe: new THREE.Color(2.9, 2, 0.45), dead: new THREE.Color(1, 0.8, 0.6) }
const furrows = (): G[] => [put(block(PLOT, 0.12, PLOT, 0.03), '#fff', [0, 0.02, 0]), ...[-0.54, -0.18, 0.18, 0.54].map((x) => put(prism(0.06, 0.15, 0.09, 4, 0.01), '#fff', [x, 0.11, 0], [1, 1, 1], [0, 0, 0])).flatMap((g, i) => [g, put(block(0.24, 0.08, PLOT - 0.12, 0.035), i % 2 ? '#f2ece4' : '#ffffff', [[-0.54, -0.18, 0.18, 0.54][i], 0.1, 0])])]
let ground: THREE.BufferGeometry | null = null
/** one bed: the soil, whatever is in it, and whatever is wrong with it */
export function Bed({ game, i, at, size = 1 }: { game: Game; i: number; at: V3; size?: number }) {
  const [crop, soil, grass, bugs, sign] = [useRef<THREE.Mesh>(null), useRef<THREE.MeshStandardMaterial>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  const patch = useRef<THREE.Mesh>(null)
  const mat = useMemo(() => outdoors(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }), false), [])
  const geo = useMemo(() => (ground ??= mergeGeometries(furrows())), [])
  const seen = useRef('')
  const next = useRef(0)
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    const f = game.life.farm
    const p = f.plots[i]
    if (patch.current) patch.current.visible = i < f.open
    if (sign.current) sign.current.position.y = 1.55 + Math.sin(t * 2.6 + i) * 0.07 + (game.near?.id === `plot${i}` ? 0.25 : 0)
    if (sign.current) sign.current.rotation.y = t * 1.6
    if (bugs.current?.visible) bugs.current.children.forEach((b, k) => { const a = t * (0.35 + k * 0.1) + k * 2; b.position.set(Math.cos(a) * 0.55, 0.14, Math.sin(a * 1.3) * 0.5); b.rotation.y = -a * 1.1 })
    if (crop.current && p) { const u = grown(p, Date.now()); crop.current.scale.setScalar(u >= 1 && !spent(p) ? 1 + Math.sin(t * 3 + i) * 0.025 : 0.94 + (u * 6 % 1) * 0.06) }
    if (soil.current) soil.current.color.lerp(!p || air.wet > 0.4 || seen.current.includes('dry') ? (air.wet > 0.4 ? WET : DRY) : WET, Math.min(1, dt * 4))
    // the rest does not change from one frame to the next
    if (t < next.current) return
    next.current = t + 0.25
    const now = Date.now()
    const woes = p ? woesOf(p, now).map((w) => w.woe) : []
    const age = p ? (spent(p) ? 6 : ageOf(p, now)) : -1
    const key = `${p?.id}${age}${woes.join()}`
    if (key === seen.current) return
    seen.current = key
    if (crop.current) { crop.current.visible = !!p; if (p) crop.current.geometry = plantOf(p.id, age) }
    if (grass.current) grass.current.visible = woes.includes('weed') && age < 5
    if (bugs.current) bugs.current.visible = woes.includes('bug') && age < 5
    if (sign.current) {
      const what = age === 6 ? 'dead' : age === 5 ? 'ripe' : woes[0]
      sign.current.visible = !!what
      if (what) (sign.current.material as THREE.MeshBasicMaterial).color.copy(HUE[what])
    }
  })
  return (
    <group position={at} scale={size}>
      <mesh ref={patch} geometry={geo} receiveShadow><meshStandardMaterial ref={soil} color="#9a6a40" vertexColors roughness={1} /></mesh>
      <mesh ref={crop} position={[0, 0.12, 0]} material={mat} castShadow receiveShadow visible={false}><bufferGeometry /></mesh>
      <group ref={grass} visible={false} position={[0, 0.1, 0]}><Solid rough={0.8} build={weeds} /></group>
      <group ref={bugs} visible={false}>{[0, 1, 2].map((k) => <group key={k}><Solid rough={0.5} build={bug} /></group>)}</group>
      <mesh ref={sign} visible={false}><octahedronGeometry args={[0.13, 0]} /><meshBasicMaterial toneMapped={false} /></mesh>
    </group>
  )
}
/** not yours yet: stones, thistles; the next one has a board */
function Wild({ game }: { game: Game }) {
  const all = useRef<(THREE.Group | null)[]>([])
  const board = useRef<THREE.Group>(null)
  useFrame(() => {
    const { open } = game.life.farm
    all.current.forEach((g, k) => { if (g) g.visible = k + 6 >= open })
    if (!board.current) return
    board.current.visible = open < PLOTS
    const [x, z] = plotAt(Math.min(open, PLOTS - 1))
    board.current.position.set(x, 0, z)
  })
  return (
    <>
      {Array.from({ length: PLOTS - 6 }, (_, k) => { const [x, z] = plotAt(k + 6); return <group key={k} ref={(g) => { all.current[k] = g }} position={[x, 0, z]} rotation={[0, k * 1.3, 0]}><Solid rough={0.9} build={() => [put(rock, '#9a9486', [0.3, 0.08, -0.25], [0.26, 0.18, 0.22]), put(rock, '#8a8676', [-0.4, 0.06, 0.2], [0.17, 0.12, 0.15]), ...weeds().map((g) => g.scale(0.9, 0.7, 0.9))]} /></group> })}
      <group ref={board}><Solid rough={0.8} build={() => [bone('#8a5a35', [0, 0, 0.1], [0, 0.75, 0.1], 0.04, 0.035), put(plate([[-0.34, -0.17], [0.3, -0.17], [0.42, 0], [0.3, 0.17], [-0.34, 0.17]], 0.06), '#d8a860', [0, 0.72, 0.16]), put(box, '#6a4326', [0, 0.72, 0.21], [0.05, 0.2, 0.02]), put(box, '#6a4326', [0, 0.72, 0.21], [0.2, 0.05, 0.02])]} /></group>
    </>
  )
}
const RED = '#c8452e'
const barn = (): G[] => {
  const { x, z } = SHED
  return [
    put(block(3.5, 2.1, 2.5, 0.05), RED, [x, 1.05, z]), ...Array.from({ length: 11 }, (_, i) => put(box, '#a83822', [x - 1.65 + i * 0.33, 1.05, z + 1.26], [0.02, 2, 0.02])),
    ...pair((s) => [put(plate([[0, 0], [1.5, 0.95], [1.5, 1.12], [0, 0.18]], 2.9), '#5a4a44', [x + s * 1.94, 1.95, z - 0], [s * -1, 1, 1])]), put(plate([[-1.75, 0], [1.75, 0], [0, 1.08]], 2.4), RED, [x, 2.05, z]),
    put(block(1.5, 1.6, 0.08, 0.02), '#f4eee2', [x, 0.82, z + 1.28]), put(block(1.32, 1.42, 0.06, 0.02), '#9a3420', [x, 0.8, z + 1.31]), ...pair((s) => [bone('#f4eee2', [x + s * 0.62, 0.14, z + 1.36], [x - s * 0.62, 1.46, z + 1.36], 0.045, 0.045)]), put(prism(0.28, 0.28, 0.08, 10), '#f4eee2', [x, 2.5, z + 1.28], 1, [PI / 2, 0, 0]), put(prism(0.21, 0.21, 0.1, 10), '#3a2a2a', [x, 2.5, z + 1.28], 1, [PI / 2, 0, 0]),
    // what did not fit inside
    ...[[-2.35, 0.32, 0.9], [-2.4, 0.32, 0.1], [-2.38, 0.94, 0.5]].map(([a, y, b]) => put(prism(0.32, 0.32, 0.72, 12), '#e0b84a', [x + a, y, z + b], 1, [0, 0, PI / 2])), ...[0, 1, 2].map((i) => put(block(0.5, 0.36, 0.42, 0.03), '#b98352', [x + 2.2, 0.18 + (i === 2 ? 0.37 : 0), z + 0.9 - (i % 2) * 0.55])),
  ]
}
const stall = (): G[] => {
  const { x, z } = STALL
  const put3 = (id: Parameters<typeof fruitOf>[0], a: number, y: number, b: number, k = 0.8) => fruitOf(id).map((g) => (g.index ? g.toNonIndexed() : g.clone()).scale(k, k, k).translate(x + a, y, z + b))
  return [
    put(block(2.7, 0.8, 0.8, 0.04), '#b98352', [x, 0.4, z]), put(block(2.9, 0.07, 1, 0.02), '#e0b87a', [x, 0.83, z]), ...pair((s) => [bone('#8a5a35', [x + s * 1.3, 0, z - 0.4], [x + s * 1.3, 2.5, z - 0.4], 0.05, 0.05), bone('#8a5a35', [x + s * 1.3, 0, z + 0.4], [x + s * 1.3, 2.1, z + 0.4], 0.05, 0.05)]),
    ...Array.from({ length: 9 }, (_, i) => put(box, i % 2 ? '#fff6e6' : '#4a9a3c', [x - 1.44 + i * 0.36, 2.34, z + 0.05], [0.36, 0.05, 1.35], [0.4, 0, 0])), ...[-0.95, -0.32, 0.32, 0.95].map((a, i) => put(block(0.52, 0.16, 0.56, 0.03), ['#8a5a35', '#9a6a42'][i % 2], [x + a, 0.94, z + 0.08])),
    ...[-0.12, 0.12].flatMap((q) => [...put3('tomato', -0.95 + q, 1.08, 0.12), ...put3('orange', -0.32 + q, 1.08, 0.1), ...put3('corn', 0.32 + q, 1.12, 0.1, 0.9), ...put3('cabbage', 0.95 + q * 1.2, 1.1, 0.1, 0.9)]),
  ]
}
const things = (): G[] => [
  // scarecrow
  bone('#8a5a35', [SCARE.x, 0, SCARE.z], [SCARE.x, 1.75, SCARE.z], 0.045, 0.04), bone('#8a5a35', [SCARE.x - 0.7, 1.28, SCARE.z], [SCARE.x + 0.7, 1.34, SCARE.z], 0.035, 0.035), put(block(0.62, 0.66, 0.3, 0.08), '#4a6ab0', [SCARE.x, 1.1, SCARE.z]), ...pair((s) => [put(prism(0.09, 0.13, 0.5, 7), '#4a6ab0', [SCARE.x + s * 0.48, 1.31, SCARE.z], 1, [0, 0, s * -1.5]), put(cone, '#e0c060', [SCARE.x + s * 0.8, 1.32, SCARE.z], [0.09, 0.22, 0.09], [0, 0, s * 1.6]), put(box, '#2a2430', [SCARE.x + s * 0.08, 1.74, SCARE.z + 0.2], [0.05, 0.05, 0.02], [0, 0, PI / 4])]), put(ball, '#e8cc88', [SCARE.x, 1.7, SCARE.z], [0.21, 0.23, 0.2]), put(cone, '#c89a3a', [SCARE.x, 2, SCARE.z], [0.22, 0.34, 0.22]), put(cyl, '#d8aa4a', [SCARE.x, 1.86, SCARE.z], [0.42, 0.04, 0.42]), put(box, RED, [SCARE.x, 1.46, SCARE.z + 0.12], [0.36, 0.09, 0.2]),
  // kennel
  put(block(1, 0.7, 1, 0.04), '#d8a860', [KENNEL.x, 0.35, KENNEL.z]), put(plate([[-0.66, 0], [0.66, 0], [0, 0.5]], 1.16), '#3a7ac0', [KENNEL.x, 0.68, KENNEL.z]), put(plate([[-0.22, 0], [0.22, 0], [0.22, 0.32], [0, 0.5], [-0.22, 0.32]], 0.04), '#2a2026', [KENNEL.x, 0.04, KENNEL.z - 0.5]),
  // a well by the stall
  put(prism(0.5, 0.54, 0.6, 10), '#a8a294', [10.5, 0.3, -1.4]), put(prism(0.4, 0.4, 0.04, 10), '#3a8ac0', [10.5, 0.6, -1.4]), ...pair((s) => [bone('#8a5a35', [10.5 + s * 0.46, 0.5, -1.4], [10.5 + s * 0.46, 1.6, -1.4], 0.04, 0.04)]), put(plate([[-0.7, 0], [0.7, 0], [0, 0.42]], 0.9), RED, [10.5, 1.58, -1.4]),
]
const fences = (): G[] => {
  const out: G[] = []
  const rail = (a: [number, number], b: [number, number]) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.9); for (let i = 0; i <= n; i++) out.push(put(plate([[-0.07, 0], [0.07, 0], [0.07, 0.85], [0, 0.95], [-0.07, 0.85]], 0.06), '#f3e3c0', [a[0] + ((b[0] - a[0]) * i) / n, 0, a[1] + ((b[1] - a[1]) * i) / n], 1, [0, Math.atan2(b[1] - a[1], b[0] - a[0]) * -1, 0])); for (const y of [0.35, 0.68]) out.push(bone('#e0cc9c', [a[0], y, a[1]], [b[0], y, b[1]], 0.03, 0.03)) }
  const [x, z] = FARM
  rail([-x, -6.9], [-6.1, -6.9]); rail([-3.9, -6.9], [x, -6.9]); rail([-x, -6.9], [-x, z]); rail([x, -6.9], [x, z]); rail([-x, z], [x, z])
  // steps over it, for people who borrow things
  out.push(put(block(1.4, 0.1, 0.4, 0.02), '#b98352', [-5, 0.32, -6.5]), put(block(1.4, 0.1, 0.4, 0.02), '#b98352', [-5, 0.62, -6.9]), ...pair((s) => [bone('#8a5a35', [-5 + s * 0.6, 0, -6.6], [-5 + s * 0.6, 1.5, -6.9], 0.04, 0.04)]))
  return out
}
/** the neighbours' roofs, their fields, and a hill to stop the eye */
const far = (): G[] => [
  put(box, '#7ab04a', [0, -0.6, 0], [120, 1.18, 90]), ...[[-9.4, '#d8553c', 0], [-3, '#4a7ac0', 1], [3.4, '#8a5ab0', 2], [10.6, '#d89a3a', 3]].flatMap(([x, c, i]) => [put(block(2.5, 1.7, 1.9, 0.05), '#f6ead0', [x as number, 0.85, -14.6 - ((i as number) % 2)]), put(plate([[-1.65, 0], [1.65, 0], [0, 1.15]], 2.3), c as string, [x as number, 1.65, -14.6 - ((i as number) % 2)]), put(box, '#7a4326', [x as number, 0.5, -13.62 - ((i as number) % 2)], [0.5, 0.95, 0.06]), ...[0, 1, 2].map((k) => put(block(0.7, 0.12, 2.2, 0.03), '#7a5030', [(x as number) - 1 + k * 1, 0.02, -10.6])), ...Array.from({ length: 9 }, (_, k) => put(ball, ['#58a83f', '#6ab84a', c as string][k % 3], [(x as number) - 1 + (k % 3), 0.2, -11.4 + Math.floor(k / 3) * 0.8], [0.2, 0.22, 0.2]))]),
  ...Array.from({ length: 44 }, (_, i) => { const a = -30 + rnd(i) * 60; return tree(a, 0, Math.abs(a) > 14 ? -14 + rnd(i + 9) * 20 : -18 - rnd(i + 70) * 7, 0.9 + rnd(i + 3) * 0.8, i) }).flat(), ...[[-22, -34, 17, 8], [6, -40, 22, 11], [28, -34, 15, 7]].map(([x, z, r, h]) => put(half, '#6a9a4a', [x, -0.5, z], [r, h, r * 0.7])),
]
const floor = () => painted(1024, 736, (x) => {
  x.fillStyle = '#86bc52'; x.fillRect(0, 0, 1024, 736)
  for (let i = 0; i < 1500; i++) { x.fillStyle = ['#7cb24a', '#92c65e', '#76a846'][i % 3]; x.fillRect(rnd(i) * 1024, rnd(i + 3000) * 736, 3, 9) }
  // trodden earth between the rows and up to the stall
  const at = (a: number, b: number): [number, number] => [((a + FARM[0]) / (FARM[0] * 2)) * 1024, ((b + FARM[1]) / (FARM[1] * 2)) * 736]
  x.lineCap = 'round'; x.lineJoin = 'round'
  for (const [w, c] of [[50, '#b89a68'], [40, '#cdb07c']] as const) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (const r of [4.05, 1.32, -1.43]) { x.moveTo(...at(-9.2, r)); x.lineTo(...at(3.2, r)) } x.moveTo(...at(3.2, 4.05)); x.lineTo(...at(3.2, -5.4)); x.lineTo(...at(-5, -5.6)); x.moveTo(...at(3.2, 4.05)); x.lineTo(...at(9.7, 6.2)); x.moveTo(...at(3.2, 2.4)); x.lineTo(...at(7.6, 2.1)); x.moveTo(...at(3.2, -2.7)); x.lineTo(...at(7.6, -2.7)); x.stroke() }
})
/** on duty: walks the rows; off duty: there is a kennel and nobody in it */
function Dog({ game }: { game: Game }) {
  return (
    <Spin f={(g, t) => {
      const on = game.life.farm.dog > Date.now()
      g.visible = on
      if (!on) return
      const u = (t * 0.09) % 2
      const k = u < 1 ? u : 2 - u
      g.position.set(-9.2 + k * 12.4, Math.abs(Math.sin(t * 7)) * 0.04, 5.35)
      g.rotation.y = u < 1 ? PI / 2 : -PI / 2
    }}>
      <Solid rough={0.7} build={() => [put(block(0.26, 0.28, 0.6, 0.07), '#e0a04a', [0, 0.42, 0]), put(block(0.27, 0.27, 0.27, 0.07), '#e0a04a', [0, 0.66, 0.36]), put(block(0.15, 0.12, 0.16, 0.03), '#fff0d8', [0, 0.61, 0.54]), put(ball, '#22202a', [0, 0.65, 0.62], 0.032), ...pair((s) => [put(cone, '#b8762a', [s * 0.1, 0.84, 0.33], [0.05, 0.13, 0.04]), put(box, '#22202a', [s * 0.07, 0.71, 0.495], [0.035, 0.045, 0.02]), ...[-0.2, 0.2].map((z) => put(prism(0.045, 0.05, 0.3, 6), '#fff0d8', [s * 0.09, 0.15, z]))]), bone('#e0a04a', [0, 0.52, -0.3], [0, 0.76, -0.42], 0.05, 0.03), put(torus(0.13, 0.02), RED, [0, 0.55, 0.26], 1, [0.4, 0, 0])]} />
    </Spin>
  )
}
export default function Farm({ game }: { game: Game }) {
  const { locale } = useLocale()
  const zh = locale === 'zh'
  const m = useMemo(() => ({ floor: floor(), name: painted(512, 96, (x) => { x.fillStyle = '#fff6e6'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#3a7a2c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 60px "Kaiti SC", STKaiti, serif'; x.fillText(zh ? '种子 · 化肥' : 'SEEDS & FEED', 256, 50) }) }), [zh])
  return (
    <>
      <Sky r={80} />
      <Falling />
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow><planeGeometry args={[FARM[0] * 2, FARM[1] * 2]} /><meshStandardMaterial map={m.floor} roughness={0.95} /></mesh>
      <Open rough={0.95} build={far} /><Open build={barn} /><Open build={stall} /><Open rough={0.85} build={things} /><Open rough={0.85} build={fences} />
      <mesh position={[STALL.x, 1.86, STALL.z + 0.72]}><planeGeometry args={[1.9, 0.36]} /><meshStandardMaterial map={m.name} roughness={0.8} /></mesh>
      {Array.from({ length: PLOTS }, (_, i) => { const [x, z] = plotAt(i); return <Bed key={i} game={game} i={i} at={[x, 0, z]} /> })}
      <Wild game={game} />
      <Dog game={game} />
      <Lamp build={() => [put(ball, '#fff', [SHED.x + 1.2, 1.8, SHED.z + 1.4], 0.1), put(ball, '#fff', [STALL.x - 1.1, 2, STALL.z + 0.5], 0.08), put(ball, '#fff', [STALL.x + 1.1, 2, STALL.z + 0.5], 0.08)]} day={[0.9, 0.8, 0.6]} night={[3, 2.1, 0.9]} />
      <Gate at={[9.7, 0, 6.4]} color="#8be08a" size={0.8} />
    </>
  )
}
