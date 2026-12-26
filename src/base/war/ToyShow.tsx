import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLocale } from '../../i18n/context'
import { type G, Lit } from '../areas/shared'
import type { Game } from '../game'
import type { Sound } from '../life'
import { ball, block, bone, box, cone, cyl, flat, plate, prism, put, rock, torus } from '../shape'
import { HEARTS, type MobId, type Range, type Say, STANDS, type ToyId, TOYS } from './toys'
import { Own } from './own'
import { hallBlocks, inArena } from './yard'

/** What the hall looks like while it is being shot up: the things you hold, what comes out of them, and who gets it. */
const PI = Math.PI
/** pointing along +z, about as long as an arm */
const LOOKS: Record<ToyId, () => G[]> = {
  tears: () => [put(ball, '#f4d0b0', [0, 0, 0], [0.26, 0.25, 0.24]), ...[-1, 1].flatMap((s) => [put(box, '#2a2430', [s * 0.1, 0.05, 0.23], [0.09, 0.02, 0.03], [0, 0, s * 0.5]), put(ball, '#8fd4ff', [s * 0.11, -0.08, 0.23], [0.04, 0.09, 0.03])]), put(ball, '#8a3a3a', [0, -0.1, 0.23], [0.06, 0.05, 0.03])],
  keys: () => [put(block(0.34, 0.08, 0.7, 0.02), '#2c313c'), ...Array.from({ length: 24 }, (_, i) => put(block(0.06, 0.05, 0.06, 0.012), i === 5 ? '#ff5a4a' : i % 5 ? '#e4e8f0' : '#8ab0e0', [-0.12 + (i % 4) * 0.08, 0.06, -0.28 + Math.floor(i / 4) * 0.11]))],
  boba: () => [...[0, 1, 2, 3, 4].map((i) => put(cyl, '#d8dce4', [Math.sin((i / 5) * PI * 2) * 0.07, Math.cos((i / 5) * PI * 2) * 0.07, 0.3], [0.03, 0.4, 0.03], [PI / 2, 0, 0])), put(prism(0.17, 0.13, 0.36, 10), '#e8d0b0', [0, 0.06, -0.12]), put(prism(0.18, 0.18, 0.04, 10), '#ff8ab0', [0, 0.26, -0.12]), bone('#ff5a8a', [0.04, 0.25, -0.12], [0.1, 0.55, -0.16], 0.02, 0.02), ...[0, 1, 2, 3, 4, 5].map((i) => put(ball, '#3a2018', [Math.sin(i * 2) * 0.12, -0.07 + (i % 2) * 0.05, -0.12 + Math.cos(i * 2) * 0.12], 0.035))],
  cactus: () => [put(cyl, '#5ab04a', [0, 0, 0.1], [0.12, 0.6, 0.12], [PI / 2, 0, 0]), put(ball, '#5ab04a', [0, 0, 0.42], 0.13), ...[-1, 1].flatMap((s) => [bone('#4a9a3e', [s * 0.1, 0, 0.05], [s * 0.24, 0, 0.06], 0.06, 0.06), bone('#4a9a3e', [s * 0.24, 0, 0.06], [s * 0.25, 0, 0.3], 0.06, 0.05)]), put(prism(0.16, 0.11, 0.2, 8), '#c8693a', [0, 0, -0.26], 1, [PI / 2, 0, 0]), put(ball, '#ff7ab0', [0.03, 0.12, 0.42], 0.06)],
  banana: () => [0, 1, 2, 3, 4].map((i) => { const a = -0.9 + i * 0.45; return put(ball, i % 4 ? '#ffd83a' : '#6a4a20', [Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3 - 0.2], [i % 4 ? 0.12 : 0.05, i % 4 ? 0.075 : 0.045, i % 4 ? 0.075 : 0.05], [0, a, 0]) }),
  pan: () => [put(prism(0.27, 0.21, 0.09, 12), '#3a4150', [0, 0, 0.18]), put(prism(0.22, 0.2, 0.02, 12), '#20242e', [0, 0.045, 0.18]), bone('#8a5a34', [0, 0.01, -0.06], [0, 0.02, -0.42], 0.035, 0.03)],
  ducks: () => [put(ball, '#ffc83a', [0, -0.02, -0.02], [0.19, 0.15, 0.24]), put(ball, '#ffd24a', [0, 0.17, 0.12], 0.14), put(cone, '#ff8a2a', [0, 0.15, 0.27], [0.05, 0.1, 0.05], [PI / 2, 0, 0]), ...[-1, 1].map((s) => put(ball, '#1c1a20', [s * 0.07, 0.21, 0.22], 0.024)), put(cone, '#ffc83a', [0, 0.06, -0.26], [0.09, 0.16, 0.05], [-PI / 2.6, 0, 0])],
  fish: () => [put(cyl, '#4a5a48', [0, 0, 0], [0.14, 0.75, 0.14], [PI / 2, 0, 0]), put(torus(0.15, 0.025), '#e8b83a', [0, 0, 0.36]), put(torus(0.15, 0.025), '#e8b83a', [0, 0, -0.34]), put(ball, '#8ab0c8', [0, 0, 0.42], [0.09, 0.11, 0.2]), ...[-1, 1].map((s) => put(ball, '#fff', [s * 0.08, 0.03, 0.52], 0.03)), bone('#33402f', [0, -0.12, 0.02], [0, -0.3, -0.03], 0.04, 0.04)],
  router: () => [put(block(0.46, 0.1, 0.32, 0.03), '#f0f3f8', [0, 0, 0]), ...[-0.18, 0, 0.18].map((x) => bone('#2a3040', [x, 0.04, -0.14], [x * 1.3, 0.42, -0.2], 0.022, 0.018)), ...[-0.12, -0.04, 0.04, 0.12].map((x) => put(box, '#3af08a', [x, 0.02, 0.17], [0.03, 0.02, 0.02]))],
  swatter: () => [put(torus(0.22, 0.03), '#c79bff', [0, 0, 0.32], [1, 1.2, 1], flat), ...[-0.12, -0.04, 0.04, 0.12].flatMap((x) => [put(box, '#e4e8f0', [x, 0, 0.32], [0.008, 0.008, 0.44]), put(box, '#e4e8f0', [0, 0, 0.32 + x * 1.2], [0.4, 0.008, 0.008])]), bone('#4a3a7a', [0, 0, 0.06], [0, 0, -0.38], 0.045, 0.04)],
  rainbow: () => [put(cyl, '#fff', [0, 0, 0], [0.13, 0.6, 0.13], [PI / 2, 0, 0]), ...['#ff5a5a', '#ffa03a', '#ffe04a', '#5ad86a', '#5a9aff', '#b06aff'].map((c, i) => put(torus(0.14, 0.022), c, [0, 0, -0.24 + i * 0.1])), put(cone, '#ffd84a', [0, 0.18, 0.2], [0.04, 0.22, 0.04], [0.5, 0, 0]), ...[-1, 1].map((s) => put(cone, '#fff', [s * 0.09, 0.17, 0.02], [0.05, 0.13, 0.03]))],
  hole: () => [put(prism(0.3, 0.33, 0.07, 14), '#aab2c4', [0, 0, 0.1], 1, [PI / 2, 0, 0]), put(ball, '#2a2440', [0, 0, 0.17], 0.07), put(torus(0.3, 0.035), '#7a5ad8', [0, 0, 0.08])],
  sprinkler: () => [put(prism(0.2, 0.24, 0.12, 8), '#3a4654', [0, -0.22, 0]), put(prism(0.05, 0.07, 0.24, 6), '#6a7686', [0, -0.08, 0]), put(block(0.24, 0.2, 0.3, 0.04), '#4ad0b0', [0, 0.1, -0.02]), put(cyl, '#e4e8f0', [0, 0.1, 0.24], [0.04, 0.26, 0.04], [PI / 2, 0, 0]), put(torus(0.12, 0.02), '#2a8a76', [0, 0.26, -0.04])],
}
const SHOTS: Partial<Record<ToyId | 'foe' | 'own', () => G[]>> = {
  // a wide edge, whatever colour you are
  own: () => [put(plate([[-1, -0.35], [-0.55, 0.15], [0, 0.35], [0.55, 0.15], [1, -0.35], [0.5, -0.02], [0, 0.08], [-0.5, -0.02]], 0.2), '#fff', [0, 0, 0], 1, [PI / 2, 0, 0]), put(ball, '#fff', [0, 0, 0.12], 0.26)],
  tears: () => [put(ball, '#8fd4ff', [0, 0, 0], [0.9, 0.9, 1.1]), put(ball, '#fff', [0.3, 0.45, 0.3], 0.25)],
  keys: () => [put(block(1.7, 1, 1.7, 0.2), '#eef1f6'), put(block(1.1, 0.2, 1.1, 0.1), '#8ab0e0', [0, 0.5, 0])],
  boba: () => [put(ball, '#4a2a1c', [0, 0, 0], 1)], cactus: () => [put(cone, '#d8f0a0', [0, 0, 0], [0.35, 3, 0.35], [PI / 2, 0, 0])],
  banana: () => LOOKS.banana().map((g) => g.translate(0, 0, 0.1).scale(3.2, 3.2, 3.2)), pan: () => LOOKS.pan().map((g) => g.translate(0, 0, -0.05).scale(2.4, 2.4, 2.4)), ducks: () => LOOKS.ducks().map((g) => g.scale(3.4, 3.4, 3.4)),
  fish: () => [put(ball, '#8ab0c8', [0, 0, 0], [0.55, 0.65, 1.5]), put(cone, '#6a90a8', [0, 0, -1.7], [0.2, 0.8, 0.8], [PI / 2, 0, 0]), put(cone, '#ffa03a', [0, 0, -2.4], [0.3, 1, 0.3], [-PI / 2, 0, 0])],
  router: () => [0.45, 0.72, 1].map((r) => put(torus(r, 0.07, PI * 0.7), '#7ab0ff', [0, 0, 0], 1, [PI / 2, 0, -PI * 0.15 + PI / 2 - PI * 0.35 + PI * 0.15])),
  hole: () => [put(ball, '#0c0818', [0, 0, 0], 1), put(torus(1.5, 0.12), '#a07aff', [0, 0, 0], 1, flat), put(torus(2.1, 0.06), '#5a3ac8', [0, 0, 0], 1, flat)],
  sprinkler: () => [put(ball, '#7af0d8', [0, 0, 0], [0.8, 0.8, 1.4])], foe: () => [put(ball, '#ff4a5a', [0, 0, 0], 1), put(ball, '#ffd0d0', [0, 0.3, 0], 0.7)],
}
const eyes = (y: number, z: number, gap: number, s: number, ink = '#1a1420'): G[] => [-1, 1].flatMap((k) => [put(ball, '#fff', [k * gap, y, z], [s, s * 1.2, s * 0.5]), put(ball, ink, [k * gap, y, z + s * 0.4], [s * 0.45, s * 0.6, s * 0.3])])
const MOBS: Record<MobId, () => G[]> = {
  post: () => [put(cyl, '#8a5a34', [0, 0.5, 0], [0.07, 1, 0.07]), ...[['#f4f0e4', 0.42, 0], ['#d8322e', 0.32, 0.03], ['#f4f0e4', 0.21, 0.06], ['#d8322e', 0.1, 0.09]].map(([c, r, z]) => put(prism(r as number, r as number, 0.08, 16), c as string, [0, 1.15, z as number], 1, [PI / 2, 0, 0]))],
  // a bug report: green, and there are always more
  blob: () => [put(ball, '#7ad05a', [0, 0.3, 0], [0.38, 0.32, 0.38]), put(ball, '#a8ec84', [0, 0.46, 0.06], [0.22, 0.14, 0.2]), ...eyes(0.36, 0.32, 0.12, 0.09), ...[-1, 1].map((s) => bone('#3a7a2a', [s * 0.08, 0.58, 0], [s * 0.18, 0.8, 0.05], 0.02, 0.03))],
  spit: () => [put(ball, '#ff8a4a', [0, 0.42, 0], [0.34, 0.4, 0.34]), put(cyl, '#e06a2a', [0, 0.42, 0.36], [0.12, 0.24, 0.12], [PI / 2, 0, 0]), put(ball, '#3a1408', [0, 0.42, 0.48], [0.09, 0.09, 0.03]), ...eyes(0.66, 0.24, 0.13, 0.08), put(cone, '#ffc04a', [0, 0.9, 0], [0.12, 0.3, 0.12])],
  dash: () => [put(ball, '#8a6ad8', [0, 0.42, -0.05], [0.36, 0.36, 0.48]), put(ball, '#a88af0', [0, 0.46, 0.36], [0.24, 0.24, 0.2]), ...[-1, 1].map((s) => bone('#f4ecd8', [s * 0.18, 0.58, 0.42], [s * 0.34, 0.74, 0.78], 0.06, 0.015)), ...eyes(0.54, 0.5, 0.11, 0.06, '#c01030')],
  fat: () => [put(ball, '#e05a7a', [0, 0.66, 0], [0.74, 0.68, 0.72]), put(ball, '#f08aa0', [0, 0.52, 0.34], [0.46, 0.4, 0.42]), ...eyes(0.92, 0.6, 0.2, 0.11), put(box, '#5a1424', [0, 0.66, 0.74], [0.3, 0.05, 0.04]), ...[-1, 1].map((s) => put(cone, '#ffd0a0', [s * 0.42, 1.28, 0], [0.12, 0.3, 0.12], [0, 0, -s * 0.4]))],
  // the client: a suit, a tie, and one more small change
  boss: () => [put(ball, '#2c3448', [0, 1, 0], [1.1, 1, 0.95]), put(ball, '#f0c8a0', [0, 2, 0.05], [0.7, 0.62, 0.62]), put(plate([[-0.24, 0.5], [0.24, 0.5], [0, -0.4]], 0.06), '#f4f6fa', [0, 1.35, 0.86]), put(plate([[-0.07, 0.3], [0.07, 0.3], [0.12, -0.35], [0, -0.5], [-0.12, -0.35]], 0.05), '#d8322e', [0, 1.2, 0.95]), ...eyes(2.08, 0.6, 0.24, 0.14, '#c01030'), put(box, '#5a2420', [0, 1.72, 0.64], [0.36, 0.06, 0.05]), ...[-1, 1].flatMap((s) => [put(ball, '#2c3448', [s * 1.15, 1, 0.3], [0.3, 0.55, 0.3]), put(ball, '#f0c8a0', [s * 1.2, 0.55, 0.5], 0.24), put(box, '#1a1c28', [s * 0.24, 2.32, 0.6], [0.3, 0.06, 0.06], [0, 0, -s * 0.35])]), ...[-2, -1, 0, 1, 2].map((i) => put(cone, '#ffd23a', [i * 0.22, 2.78 - Math.abs(i) * 0.05, 0], [0.11, 0.34, 0.11])), put(torus(0.52, 0.07), '#ffd23a', [0, 2.6, 0], 1, flat)],
}
const MOB_IDS = Object.keys(MOBS) as MobId[]
/** stays put together even right in front of the camera */
const whole = () => {}
const skin = () => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
const many = (g: G, n: number, mat: THREE.Material, shade = false) => { const m = new THREE.InstancedMesh(g, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = shade; if (shade) m.setColorAt(0, new THREE.Color('#fff')); return m }
const shapes = new Map<ToyId, G>()
const shapeOf = (id: ToyId) => { let g = shapes.get(id); if (!g) shapes.set(id, (g = mergeGeometries(LOOKS[id]()))); return g }
const Toy = ({ id }: { id: ToyId }) => <mesh geometry={shapeOf(id)} castShadow><meshStandardMaterial vertexColors roughness={0.5} metalness={0.1} side={THREE.DoubleSide} onBeforeCompile={whole} /></mesh>
/** the lot of them down both sides, each on its own light */
export function Racks() {
  const spin = useRef<(THREE.Group | null)[]>([])
  useFrame(({ clock }) => spin.current.forEach((g, i) => { if (g) { g.rotation.y = clock.elapsedTime * 0.7 + i; g.position.y = 0.95 + Math.sin(clock.elapsedTime * 1.6 + i) * 0.06 } }))
  return (
    <>
      {STANDS.map(({ id, x, z }, i) => (
        <group key={id} position={[x, 0, z]}>
          <group ref={(g) => void (spin.current[i] = g)} scale={1.5}>{id === 'box' ? <mesh castShadow><boxGeometry args={[0.42, 0.42, 0.42]} /><meshStandardMaterial color="#e8b83a" roughness={0.4} emissive="#c86a1a" emissiveIntensity={0.5} /></mesh> : <Toy id={id} />}</group>
          <Lit color={new THREE.Color(id === 'box' ? '#ffd23a' : TOYS[id].color).multiplyScalar(1.6).toArray() as [number, number, number]} build={() => [put(torus(0.56, 0.025), '#fff', [0, 0.04, 0], 1, flat)]} />
        </group>
      ))}
    </>
  )
}
const NOISE: Partial<Record<Say, Sound>> = { boom: 'boom', down: 'pop', ouch: 'doh', heart: 'pick', wave: 'horn', clear: 'gold', over: 'back', put: 'plant' }
const BANG: Record<ToyId, Sound> = { tears: 'water', keys: 'bite', boba: 'bite', cactus: 'slap', banana: 'swing', pan: 'clang', ducks: 'quack', fish: 'launch', router: 'hum', swatter: 'slap', rainbow: 'beam', hole: 'rift', sprinkler: 'plant' }
/** runs it, and draws it */
export function ToyShow({ game, range, sound, onWave, onFray }: { game: Game; range: Range; sound: (s: Sound) => void; onWave: (best: number) => void; /** they are here, or they have gone */ onFray: (on: boolean) => void }) {
  const kit = useMemo(() => {
    const glow = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide })
    glow.onBeforeCompile = whole
    const shots = new Map((Object.keys(SHOTS) as (ToyId | 'foe' | 'own')[]).map((id) => [id, many(mergeGeometries(SHOTS[id]!()), 260, glow)]))
    shots.get('own')!.setColorAt(0, new THREE.Color())
    const mobs = new Map(MOB_IDS.map((id) => [id, many(mergeGeometries(MOBS[id]()), 40, skin(), true)]))
    const ring = many(new THREE.RingGeometry(0.72, 1, 24).rotateX(-PI / 2) as G, 60, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }))
    ring.setColorAt(0, new THREE.Color())
    const bits = many(put(rock, '#fff', [0, 0, 0], 1), 200, new THREE.MeshBasicMaterial({ toneMapped: false }))
    bits.setColorAt(0, new THREE.Color())
    const hearts = many(mergeGeometries([put(plate([[0, -0.3], [0.3, 0.05], [0.24, 0.24], [0.1, 0.24], [0, 0.12], [-0.1, 0.24], [-0.24, 0.24], [-0.3, 0.05]], 0.12), '#ff4a6a')]), 12, glow)
    const zap = many(put(box, '#d8b8ff', [0, 0, 0.5], [1, 1, 1]), 60, glow)
    const beam = ['#ff5a5a', '#ffa03a', '#ffe04a', '#5ad86a', '#5a9aff', '#b06aff'].map((c, i) => new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 1).translate((i - 2.5) * 0.075, 0, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.5), toneMapped: false })))
    return { shots, mobs, ring, bits, hearts, zap, beam, all: [...shots.values(), ...mobs.values(), ring, bits, hearts, zap] }
  }, [])
  useEffect(() => () => { for (const m of kit.all) { m.geometry.dispose(); m.dispose() } for (const b of kit.beam) b.geometry.dispose() }, [kit])
  const held = useRef<THREE.Group>(null)
  const line = useRef<THREE.Group>(null)
  const puts = useRef<(THREE.Group | null)[]>([])
  const aim = useRef<THREE.Mesh>(null)
  const [toy, setToy] = useState<ToyId | null>(range.toy)
  const [n, setN] = useState(0)
  const v = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: new THREE.Vector3(), s: new THREE.Vector3(), e: new THREE.Euler(), c: new THREE.Color(), at: 0, best: 0, on: false }), [])
  const world = useMemo(() => ({ x: 0, z: 0, free: (x: number, z: number, pad: number) => inArena(x, z, pad) && hallBlocks.every((b) => ('r' in b ? Math.hypot(x - b.x, z - b.z) > b.r + pad : Math.abs(x - b.x) > b.w / 2 + pad || Math.abs(z - b.z) > b.d / 2 + pad)) }), [])
  const [mine] = useState(() => new Own())
  if (import.meta.env.DEV) Object.assign(window, { m2range: range })
  useEffect(() => { game.onBullet = (yaw, far, dmg) => range.bullet(game.x, game.z, yaw, far, dmg); return () => { game.onBullet = null } }, [game, range])
  // it all stays here
  useEffect(() => () => { range.drop(); if (range.on) range.stop() }, [range])
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    world.x = game.x; world.z = game.z
    if (range.toy || range.own) {
      if (game.view === 'classic') { const to = game.cursor(); range.yaw = to ? Math.atan2(to[0] - game.x, to[1] - game.z) : range.aimFor(game.x, game.z, game.yaw) } else range.yaw = game.look.yaw
      if (game.busy) range.hold = false
      if (range.hold && game.view !== 'first') game.yaw = range.yaw
    }
    // to hit anybody you have to get up first
    if (game.bed && range.hold) game.bed = null
    range.blind = !!game.bed
    if (!game.busy && !game.morph) { mine.step(range, game, Math.min(dt, 0.05)); range.step(Math.min(dt, 0.05), world) }
    if (range.on !== v.on) onFray((v.on = range.on))
    if (range.toy !== toy) setToy(range.toy)
    if (range.puts.length !== n) setN(range.puts.length)
    // one of each noise at a time, and not every bullet
    const heard = new Set(range.says)
    range.says.length = 0
    for (const s of heard) {
      if (s === 'shot') { if (t - v.at > 0.13) { v.at = t; sound(range.toy ? BANG[range.toy] : 'swing') } } else if (NOISE[s]) sound(NOISE[s])
      if (s === 'clear' || s === 'over') { const b = s === 'clear' ? range.wave : range.best; if (b > v.best) onWave((v.best = b)) }
    }
    const { m, q, p, s, e, c } = v
    const lay = (mesh: THREE.InstancedMesh, i: number) => mesh.setMatrixAt(i, m.compose(p, q.setFromEuler(e), s))
    const done = (mesh: THREE.InstancedMesh, i: number) => { mesh.count = i; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true }
    for (const [id, mesh] of kit.shots) {
      let i = 0
      for (const b of range.shots) {
        if (b.toy !== id) continue
        p.set(b.x, id === 'foe' ? 0.5 : 0.75, b.z); s.setScalar(b.size)
        e.set(0, id === 'banana' || id === 'pan' || id === 'hole' || id === 'keys' ? b.spin : Math.atan2(b.vx, b.vz), 0)
        lay(mesh, i++)
        if (b.of) mesh.setColorAt(i - 1, c.set(b.of.color).multiplyScalar(1.7))
      }
      done(mesh, i)
    }
    for (const [id, mesh] of kit.mobs) {
      let i = 0
      for (const b of range.mobs) {
        if (b.kind !== id || i >= 40) continue
        const [in_, hit] = [Math.min(1, b.born / 0.5), Math.max(0, 1 - b.ouch / 0.12)]
        const hop = id === 'post' ? 0 : id === 'dash' && b.dash > 0 ? 0 : Math.abs(Math.sin(t * (id === 'fat' || id === 'boss' ? 5 : 9) + b.n))
        p.set(b.x + (id === 'dash' && b.wait < 0.45 && b.dash <= 0 ? Math.sin(t * 60) * 0.04 : 0), hop * 0.12 + (1 - in_) * 1.5, b.z)
        s.set((1 + hit * 0.18) * in_, (1 - hit * 0.16 - (1 - hop) * 0.08) * in_, (1 + hit * 0.18) * in_)
        e.set(id === 'post' ? -hit * 0.3 : 0, id === 'post' ? 0 : b.yaw, 0)
        lay(mesh, i)
        mesh.setColorAt(i++, c.setScalar(1 + hit * 2.2))
      }
      done(mesh, i)
    }
    let [i, k] = [0, 0]
    for (const f of range.puffs) {
      const u = f.t / 0.45
      if (i < 60) { p.set(f.x, 0.3, f.z); s.setScalar(f.r * (0.3 + u * 0.8)); e.set(0, 0, 0); lay(kit.ring, i); kit.ring.setColorAt(i++, c.set(f.color).multiplyScalar(1.6 * (1 - u))) }
      for (let a = 0; a < 6 && k < 200; a++) { const w = a * 1.05 + f.x; p.set(f.x + Math.sin(w) * f.r * u, 0.5 + Math.sin(u * 3) * 0.6, f.z + Math.cos(w) * f.r * u); s.setScalar(0.11 * (1 - u) * Math.min(1.6, f.r)); e.set(u * 6, a, 0); lay(kit.bits, k); kit.bits.setColorAt(k++, c.set(f.color).multiplyScalar(1.4)) }
    }
    done(kit.ring, i); done(kit.bits, k)
    i = 0
    for (const h of range.drops.slice(0, 12)) { p.set(h.x, 0.6 + Math.sin(t * 3 + h.x) * 0.08, h.z); s.setScalar(h.t > 11 && Math.sin(t * 20) > 0 ? 0.6 : 1.1); e.set(0, t * 2, 0); lay(kit.hearts, i++) }
    done(kit.hearts, i)
    i = 0
    for (const z of range.sparks) {
      let [x0, z0] = z.a
      for (let j = 1; j <= 4 && i < 60; j++) {
        const f = j / 4
        const wob = j < 4 ? (Math.random() - 0.5) * 0.5 : 0
        const [x1, z1] = [z.a[0] + (z.b[0] - z.a[0]) * f + wob, z.a[1] + (z.b[1] - z.a[1]) * f + wob]
        p.set(x0, 0.75, z0); s.set(0.05, 0.05, Math.hypot(x1 - x0, z1 - z0)); e.set(0, Math.atan2(x1 - x0, z1 - z0), 0); lay(kit.zap, i++); [x0, z0] = [x1, z1]
      }
    }
    done(kit.zap, i)
    if (held.current) {
      const [a, back] = [range.yaw, range.hold ? Math.max(0, range.cool) * 0.25 : 0]
      held.current.visible = !!range.toy && !game.hidden
      held.current.position.set(game.x + Math.sin(a) * (0.42 - back) - Math.cos(a) * 0.4, game.height + 0.85 + Math.sin(t * 2.4) * 0.03, game.z + Math.cos(a) * (0.42 - back) + Math.sin(a) * 0.4)
      held.current.rotation.y = a
    }
    if (line.current) { line.current.visible = range.beam > 0; line.current.position.set(game.x + Math.sin(range.yaw) * 0.5, 0.8, game.z + Math.cos(range.yaw) * 0.5); line.current.rotation.set(0, range.yaw, Math.sin(t * 30) * 0.06); line.current.scale.set(1 + Math.sin(t * 40) * 0.12, 1, Math.max(0.1, range.beam - 0.5)) }
    if (aim.current) { aim.current.visible = !!range.toy && game.view === 'classic'; aim.current.position.set(game.x + Math.sin(range.yaw) * 2.6, 0.05, game.z + Math.cos(range.yaw) * 2.6); aim.current.rotation.set(-PI / 2, 0, range.yaw + PI) }
    puts.current.forEach((g, j) => { const o = range.puts[j]; if (g && o) { g.position.set(o.x, 0.42, o.z); g.rotation.y = o.yaw } })
  })
  return (
    <>
      {kit.all.map((m) => <primitive key={m.uuid} object={m} />)}
      <group ref={held}>{toy && <Toy id={toy} />}</group>
      <group ref={line} visible={false}>{kit.beam.map((m) => <primitive key={m.uuid} object={m} />)}</group>
      <mesh ref={aim} visible={false}><coneGeometry args={[0.13, 0.32, 3]} /><meshBasicMaterial color="#ffe9a0" transparent opacity={0.85} toneMapped={false} /></mesh>
      {[0, 1].map((j) => <group key={j} ref={(g) => void (puts.current[j] = g)} visible={j < n}><Toy id="sprinkler" /></group>)}
    </>
  )
}
/** up in the middle: hearts, which lot this is, and how the big one is doing */
export function RangeHud({ range, best }: { range: Range; best: number }) {
  const { t } = useLocale()
  const [s, setS] = useState('')
  useEffect(() => {
    const id = window.setInterval(() => { const boss = range.mobs.find((m) => m.kind === 'boss'); setS(range.on ? [range.wave, range.hearts, range.score, boss ? Math.round((boss.hp / boss.max) * 100) : -1, range.rest > 0 ? 1 : 0].join() : '') }, 120)
    return () => window.clearInterval(id)
  }, [range])
  if (!s) return null
  const [wave, hearts, score, boss, rest] = s.split(',').map(Number)
  return (
    <div className="range" role="status">
      <div className="range-hearts" aria-label={`${hearts}/${HEARTS}`}>{Array.from({ length: HEARTS }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={i < hearts ? 'on' : ''}><path d="M12 20 4 12a5 5 0 0 1 8-6 5 5 0 0 1 8 6Z" /></svg>)}</div>
      <b>{rest ? t({ zh: '清场！下一波马上来', en: 'All down. More on the way' }) : t({ zh: `第 ${wave} 波`, en: `Wave ${wave}` })}</b>
      <span>{t({ zh: `${score} 分${best ? ` · 最远第 ${best} 波` : ''}`, en: `${score} points${best ? ` · best: wave ${best}` : ''}` })}</span>
      {boss >= 0 && <div className="range-boss"><small>{t({ zh: '甲方：再改一版', en: 'The client: one more change' })}</small><i style={{ width: `${boss}%` }} /></div>}
    </div>
  )
}
