// oxlint-disable react/no-unknown-property
import { useMemo } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import { AXIS, SOUTH } from '../campus'
import type { Game } from '../game'
import { FOOT, LOWS, PEAK } from '../peak'
import { block, bone, pair, prism, rock } from '../shape'
import { awake, BRICK, campus, plan, rnd, tree, WALL } from './Campus'
import { Chatter, type Move, One, shake } from './cast'
import { carp } from './Peak'
import { guard, ladle, late } from './pupils'
import { box, flat, type G, Gate, painted, put, Solid } from './shared'
import { Falling, Lamp, Open, Sky } from './sky'

/** The road at the bottom. Behind it the mountain, and on the mountain, all of it. */
const PI = Math.PI
/** the school again, this size, each row standing higher than the one in front */
const S = 0.55
const TIP = 0.62
const TERRACE = new THREE.Matrix4().set(S, 0, 0, 0, 0, S, -TIP * S, 0, 0, 0, S, 0, 0, 0, 0, 1)
const [TOP, RISE] = [11, 19]
const START = -7.2
const END = START - RISE
const ease = (u: number) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v) }
/** how high the hill is */
const lie = (x: number, z: number) => {
  const front = Math.min(1, Math.max(0, (START - z) / RISE)) * TOP
  const back = z < END ? (END - z) * TIP - 0.7 : 0
  const steps = 1 - ease((Math.abs(x) - 2.4) / 3)
  // it bulges, except where the steps have been cut into it
  const bump = (Math.sin(x * 0.7 + z * 0.4) + Math.sin(x * 0.31 - z * 0.7)) * 0.5 * Math.min(1, front / 2)
  const side = 1 - ease((Math.abs(x - 7) - 21) / 20) * 0.92
  return (front + Math.max(0, back) + ease((-z - 47) / 17) * (4 + 9 * Math.exp(-(((x - 12) / 13) ** 2)) + 5 * Math.exp(-(((x + 12) / 9) ** 2)) + Math.sin(x * 0.8) * 0.7)) * side + bump * (1 - steps) * (z < END + 2 ? 0 : 1) - steps * 0.35 - 0.12
}
const hill = (): G[] => {
  const g = new THREE.PlaneGeometry(116, 66, 76, 48).rotateX(-PI / 2).translate(6, 0, START - 32.6)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, lie(p.getX(i), p.getZ(i)))
  return [put(g, '#5f8650')]
}
const woods = (): G[] => {
  const out: G[] = []
  for (let i = 0; i < 260; i++) {
    const [x, z] = [-44 + rnd(i) * 100, START - 1.4 - rnd(i + 400) * 44]
    if (Math.abs(x) < 3.6 || (z < END + 1.4 && z > END - 23 && x > -9.6 && x < 23.6)) continue
    out.push(...tree(x, lie(x, z) - 0.15, z, 0.7 + rnd(i + 7) * 0.8, i))
  }
  for (let i = 0; i < 90; i++) { const [x, z] = [-24 + rnd(i + 600) * 62, -48.6 - rnd(i + 700) * 13]; out.push(...tree(x, lie(x, z) - 0.2, z, 0.9 + rnd(i + 3) * 0.8, i)) }
  for (let i = 0; i < 16; i++) { const [x, z] = [4 + rnd(i + 50) * 34 * (i % 2 ? 1 : -1), START - 3 - rnd(i + 80) * 15]; if (Math.abs(x) > 4) out.push(put(rock, i % 2 ? '#9a9486' : '#8a8676', [x, lie(x, z), z], [1.1, 0.7, 0.9], [0, i, 0])) }
  return out
}
const N = 64
const steps = (): G[] => [
  ...Array.from({ length: N }, (_, i) => put(box, i % 2 ? '#b5ae9f' : '#c9c2b2', [0, ((i + 0.5) / N) * TOP - 0.3, START - ((i + 0.5) / N) * RISE], [3.7, 0.7, RISE / N + 0.02])), ...pair((s) => [bone('#8f8878', [s * 2, 0.35, START], [s * 2, TOP + 0.35, END], 0.16, 0.16)]),
  // the way in at the bottom
  ...pair((s) => [put(block(0.6, 2.8, 0.6, 0.05), BRICK, [s * 2.6, 1.4, -6.2]), put(block(0.84, 0.2, 0.84, 0.05), WALL, [s * 2.6, 2.9, -6.2])]), put(block(6.4, 0.7, 0.3, 0.05), '#8f8a7e', [0, 3.35, -6.2]),
]
const street = (): G[] => [
  put(box, '#a9a294', [0, -0.6, 0], [FOOT[0] * 2 + 60, 1.18, FOOT[1] * 2 + 1.4]), put(box, '#6b8a58', [0, -0.7, 16], [FOOT[0] * 2 + 60, 1.18, 20]), ...[-14, -9, -3.5, 3, 8.5, 14.5].flatMap((x, i) => tree(x, -0.1, 9.4 + (i % 2) * 1.2, 0.7, i)),
  // breakfast: a cart, a pot wide enough to run a batter round, an umbrella
  put(block(2.8, 0.9, 0.8, 0.04), '#c8452e', [-7.4, 0.45, -4.8]), put(block(3, 0.08, 1, 0.02), '#d8dce0', [-7.4, 0.94, -4.8]), put(prism(0.42, 0.3, 0.24, 14), '#2a2d34', [-8, 1.08, -4.8]), put(prism(0.38, 0.38, 0.03, 14), '#f4eedc', [-8, 1.19, -4.8]), ...Array.from({ length: 5 }, (_, i) => put(rock, '#d8a048', [-7.2 + (i % 3) * 0.24, 1.03 + (i > 2 ? 0.1 : 0), -4.8 + (i % 2) * 0.12], [0.13, 0.07, 0.13], [0, i, 0])), bone('#8f9aa8', [-6.2, 0, -4.9], [-6.2, 2.7, -4.9], 0.04, 0.04), put(new THREE.ConeGeometry(1.7, 0.55, 8), '#e8622a', [-6.6, 2.8, -4.7]), ...[[-9.8, -3.4], [-9.8, -2.2]].map(([x, z]) => put(prism(0.2, 0.24, 0.42, 8), '#3a7ac0', [x, 0.21, z])),
  // the stop
  ...[-1.6, 1.6].map((x) => bone('#5a6474', [13.6 + x, 0, -4.4], [13.6 + x, 2.3, -4.4], 0.05, 0.05)), put(box, '#3a8ac0', [13.6, 2.35, -4.1], [3.8, 0.1, 1.2]), put(block(2.6, 0.08, 0.4, 0.02), '#a8794a', [13.6, 0.5, -4.2]), ...[-1, 1].map((x) => put(box, '#5a6474', [13.6 + x, 0.25, -4.2], [0.08, 0.5, 0.3])), put(box, '#a8d0dc', [13.6, 1.4, -4.55], [3.1, 1.1, 0.04]),
  // a motorbike with a big seat
  ...pair((s) => [put(new THREE.TorusGeometry(0.27, 0.07, 6, 14), '#1c1e26', [10.6, 0.34, 1.6 + s * 0.55], 1, [0, PI / 2, 0])]), put(block(0.24, 0.3, 0.7, 0.08), '#d8382e', [10.6, 0.68, 1.75]), put(block(0.26, 0.12, 0.8, 0.05), '#23262e', [10.6, 0.88, 1.35]), bone('#3a3e4a', [10.3, 1.12, 1.98], [10.9, 1.12, 1.98], 0.025, 0.025), bone('#8a929c', [10.6, 0.34, 2.14], [10.6, 1.1, 1.98], 0.035, 0.03),
  // plane trees along the kerb, lamp posts
  ...[-15.6, -11.6, 6.4, 16.4].flatMap((x, i) => tree(x, 0, -5.8, 0.85, i)), ...[-12.4, -4.6, 5, 11].flatMap((x) => [bone('#5a6474', [x, 0, 3.6], [x, 3.6, 3.6], 0.06, 0.04), bone('#5a6474', [x, 3.6, 3.6], [x, 3.7, 2.8], 0.035, 0.03)]),
  // the case it all started with
  put(block(0.5, 0.72, 0.3, 0.06), '#f0b43a', [3.3, 0.46, -4.3]), bone('#5a6474', [3.3, 0.8, -4.4], [3.3, 1.15, -4.45], 0.02, 0.02), ...pair((s) => [put(prism(0.06, 0.06, 0.05, 8), '#23262e', [3.3 + s * 0.18, 0.06, -4.3], 1, [0, 0, PI / 2])]),
]
const road = () => painted(1536, 640, (x) => {
  x.fillStyle = '#c8bea9'; x.fillRect(0, 0, 1536, 640); for (let i = 0; i < 48; i++) for (let j = 0; j < 20; j++) { x.fillStyle = ['#cfc5b0', '#c4b9a3', '#d4cbb8'][(i * 7 + j * 5) % 3]; x.fillRect(i * 32 + 1, j * 32 + 1, 30, 30) }
  x.fillStyle = '#5c6068'; x.fillRect(0, 250, 1536, 250); x.fillStyle = '#e8e6dc'; x.fillRect(0, 258, 1536, 5); x.fillRect(0, 487, 1536, 5); x.fillStyle = '#f0c040'; for (let i = 0; i < 26; i++) x.fillRect(i * 62, 372, 36, 6)
  // stripes, so that you can get to the steps
  x.fillStyle = '#f0ede4'; for (let i = 0; i < 6; i++) x.fillRect(768 - 88 + i * 32, 268, 18, 214)
})
const word = (t: string, w: number, h: number, bg: string, fg: string, px: number) => painted(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${px}px "Kaiti SC", STKaiti, system-ui, sans-serif`; x.fillText(t, w / 2, h / 2) })
const nod: Move = (g, t, p) => { g.rotation.y = Math.sin(t * 0.5) * 0.25; g.position.y = Math.abs(Math.sin(p * 9)) * 0.12 * shake(p) }
const pant: Move = (g, t, p) => { g.rotation.x = 0.16 + Math.sin(t * 5) * 0.03; g.position.y = Math.abs(Math.sin(p * 8)) * 0.3 * shake(p) }
const ACTS: [string, () => G[], Move][] = [['aunt', ladle, nod], ['case', late, pant], ['biker', guard, nod]]

export default function Foot({ game }: { game: Game }) {
  const { locale } = useLocale()
  const zh = locale === 'zh'
  const m = useMemo(() => ({ road: road(), plan: plan(), carp: carp(), arch: word(zh ? '来都来了' : 'YOU ARE HERE NOW', 768, 96, '#8f8a7e', '#c8322c', zh ? 74 : 60), stop: word(zh ? '256 路 · 山脚站' : '256 · THE FOOT', 512, 72, '#3a8ac0', '#ffffff', 46), soup: word(zh ? '锅边糊 海蛎饼' : 'SOUP · FRITTERS', 512, 96, '#c8452e', '#ffe9b8', 62) }), [zh])
  return (
    <>
      <Sky r={114} />
      <Falling />
      <mesh rotation={flat} position={[0, 0.004, 0]} receiveShadow><planeGeometry args={[34, 14.2]} /><meshStandardMaterial map={m.road} roughness={0.9} /></mesh>
      <Open build={street} /><Open rough={0.95} build={hill} /><Open rough={0.95} build={woods} /><Open rough={0.9} build={steps} />
      {/* its own south gate is where the steps come out */}
      <group position={[0, TOP, END]}><group matrixAutoUpdate={false} matrix={TERRACE}>
        <group position={[-AXIS, 0.1, -SOUTH - 0.6]}>
          <Open build={campus} /><Lamp build={awake} day={[0.36, 0.54, 0.64]} night={[2.1, 1.5, 0.7]} />
          <mesh rotation={flat} position={[0, 0.02, 0]} receiveShadow><planeGeometry args={[PEAK[0] * 2, PEAK[1] * 2]} /><meshStandardMaterial map={m.plan} roughness={0.9} /></mesh>
        </group>
      </group></group>
      <mesh position={[0, TOP / 2 + 0.36, START - RISE / 2]} rotation={[-PI / 2 + Math.atan2(TOP, RISE), 0, 0]}><planeGeometry args={[3.5, Math.hypot(TOP, RISE)]} /><meshStandardMaterial map={m.carp} transparent roughness={0.9} polygonOffset polygonOffsetFactor={-2} /></mesh>
      <mesh position={[0, 3.35, -6.03]}><planeGeometry args={[5.2, 0.62]} /><meshStandardMaterial map={m.arch} roughness={0.9} /></mesh>
      <mesh position={[13.6, 2.56, -3.5]}><planeGeometry args={[2.9, 0.41]} /><meshStandardMaterial map={m.stop} roughness={0.7} /></mesh>
      <mesh position={[-7.4, 0.5, -4.38]}><planeGeometry args={[2.5, 0.47]} /><meshStandardMaterial map={m.soup} roughness={0.8} /></mesh>
      {ACTS.map(([id, build, move]) => <One key={id} who={LOWS.find((f) => f.id === id)!} game={game} move={move}><Solid rough={0.8} build={build} /></One>)}
      <Chatter game={game} cast={LOWS} />
      <Lamp build={() => [-12.4, -4.6, 5, 11].map((x) => put(box, '#fff', [x, 3.64, 2.7], [0.24, 0.1, 0.4]))} day={[0.9, 0.86, 0.74]} night={[2.8, 2.1, 1.1]} />
      <Gate at={[-13.4, 0, 3.6]} color="#9ad0a8" size={0.8} />
    </>
  )
}
