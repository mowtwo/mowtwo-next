import { useMemo } from 'react'
import * as THREE from 'three'
import { Pet } from '../Pet'
import { block, bone, hull, pair, plate, prism, rock, solid, star } from '../shape'
import { box, cone, flat, type G, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

const PI = Math.PI
/**
 * The other card games, each at its own end of the table: a tavern on the far left, a tournament
 * mat on the far right, and near the middle the one where you swipe a card and somebody evolves.
 */
const X = 12.8

/** floors of the two ends, in the table's own canvas; 80 px = 1 m, middle at 800, 575 */
export function floors(x: CanvasRenderingContext2D) {
  // tavern boards
  for (let i = 0; i < 9; i++) { x.fillStyle = ['#8a5a34', '#7d5030', '#94623a'][i % 3]; x.fillRect(-440, i * 128, 436, 124); for (let j = 0; j < 3; j++) { x.fillStyle = 'rgba(50,28,16,0.5)'; x.fillRect(-440 + ((i * 97 + j * 150) % 430), i * 128, 4, 124) } }
  const rug = (r: number, c: string) => { x.fillStyle = c; x.beginPath(); x.arc(800 - X * 80, 575 - 2.4 * 80, r, 0, 7); x.fill() }
  rug(150, '#2f4a8a'); rug(136, '#e0b04a'); rug(126, '#3a5aa6')
  // tournament mat: one side of a match
  x.fillStyle = '#1d4e7a'; x.fillRect(1604, 0, 436, 1150)
  x.fillStyle = '#25608f'; x.fillRect(1622, 20, 400, 1110)
  const c = (a: number) => 800 + a * 80
  const slot = (a: number, b: number, w: number, h: number, k = '#cfe8ff') => { x.strokeStyle = k; x.lineWidth = 4; x.strokeRect(c(a) - w / 2, 575 + b * 80 - h / 2, w, h) }
  x.strokeStyle = 'rgba(255,255,255,0.28)'; x.lineWidth = 10; x.beginPath(); x.arc(c(X), 575 - 20, 150, 0, 7); x.stroke(); x.beginPath(); x.moveTo(1622, 555); x.lineTo(c(X) - 150, 555); x.moveTo(c(X) + 150, 555); x.lineTo(2022, 555); x.stroke()
  slot(X, -0.25, 150, 200, '#ffe07a')
  for (let i = 0; i < 5; i++) slot(X - 1.84 + i * 0.92, 3.1, 64, 90)
  for (let i = 0; i < 6; i++) slot(10.75 + (i % 2) * 0.86, -3.9 + Math.floor(i / 2) * 1.15, 60, 84)
  slot(14.85, -1.6, 74, 104); slot(14.85, -0.1, 74, 104)
}
const spiral = (turns: number, r: number, t: number): G[] => { const p = (i: number): V3 => { const k = i / 26; return [Math.cos(k * turns * 2 * PI) * r * k, Math.sin(k * turns * 2 * PI) * r * k, 0] }; return Array.from({ length: 26 }, (_, i) => bone('#fff', p(i), p(i + 1), t * (0.5 + (i / 26) * 0.7), t * (0.5 + ((i + 1) / 26) * 0.7))) }

const tavern = (): G[] => {
  const S = ['#8a8490', '#787280', '#9a94a0']
  const out: G[] = [
    // fireplace
    ...pair((s) => [0, 1, 2].map((i) => put(block(0.7, 0.55, 1), S[(i + (s > 0 ? 1 : 0)) % 3], [-X + s * 1.15, 0.28 + i * 0.55, -6]))), put(block(3.3, 0.4, 1.15), '#6b4327', [-X, 1.85, -5.95]), put(block(2.2, 1.6, 0.8), S[0], [-X, 2.8, -6.1]), put(block(1.7, 0.4, 0.7), S[2], [-X, 3.75, -6.1]), put(box, '#1c1418', [-X, 0.8, -6.35], [1.7, 1.6, 0.2]), ...[-0.3, 0.05, 0.35].map((a, i) => bone('#5a3524', [-X + a - 0.3, 0.12 + i * 0.05, -5.9], [-X + a + 0.35, 0.16 + (i % 2) * 0.12, -5.75], 0.09, 0.08)),
    ...[-1, -0.35, 0.4, 1.05].map((a, i) => put(prism(0.09, 0.07, 0.2, 6), ['#e0b04a', '#c4c8d0', '#c4323a', '#3f8fd0'][i], [-X + a, 2.14, -5.7])),
    // the stone that brings you home, on its stand
    put(prism(0.75, 0.9, 0.3), '#6b4327', [-X, 0.15, -2.4]), put(prism(0.78, 0.78, 0.3), '#5c6478', [-X, 1.3, -2.4], 1, [PI / 2, 0, 0]), put(torus(0.76, 0.09), '#e0b04a', [-X, 1.3, -2.3]), put(block(0.6, 0.35, 0.5), '#6b4327', [-X, 0.42, -2.4]),
    // barrel table, mugs, stools
    put(prism(0.42, 0.42, 0.9), '#7a4a2c', [-14.4, 0.45, 2.4]), put(prism(0.45, 0.45, 0.08), '#4a4650', [-14.4, 0.28, 2.4]), put(prism(0.45, 0.45, 0.08), '#4a4650', [-14.4, 0.66, 2.4]), put(prism(0.8, 0.8, 0.1), '#94623a', [-14.4, 0.95, 2.4]), ...([[-14.6, 2.2], [-14.1, 2.6]] as [number, number][]).flatMap(([a, b]) => [put(prism(0.1, 0.1, 0.24), '#e0b04a', [a, 1.12, b]), put(rock, '#fff6e0', [a, 1.25, b], [0.12, 0.07, 0.12]), put(torus(0.07, 0.02), '#e0b04a', [a + 0.13, 1.12, b])]), ...([[-13.5, 3], [-15, 3.4]] as [number, number][]).map(([a, b]) => put(prism(0.27, 0.22, 0.5), '#6b4327', [a, 0.25, b])),
    // a pack of cards on a crate
    put(block(0.9, 0.5, 0.7), '#7a4a2c', [-11.6, 0.25, 1.9]), put(hull([[0.34, 0.03, 0.1], [0.34, 0.03, -0.1], [0.34, 1, 0.1], [0.34, 1, -0.1], [0.3, 0.5, 0.17], [0.3, 0.5, -0.17]]), '#3a6ac8', [-11.6, 0.5, 1.9], 1, [-0.12, 0, 0]), ...[0.06, 0.97].map((y) => put(block(0.72, 0.1, 0.23), '#e0b04a', [-11.6, 0.5 + y, 1.9 - y * 0.12], 1, [-0.12, 0, 0])),
    // two minions on a rail: attack on the left, health on the right
    put(block(0.7, 0.24, 2.7), '#6b4327', [-14.7, 0.12, -1.1]),
  ]
  for (const [i, z] of [-1.8, -0.4].entries()) { const c = i ? '#8a94a4' : '#e0b04a'; const o: [number, number][] = i ? [[-0.42, 0.75], [0.42, 0.75], [0.46, 0.1], [0, -0.68], [-0.46, 0.1]] : Array.from({ length: 10 }, (_, k) => [Math.cos(k * 0.628) * 0.44, Math.sin(k * 0.628) * 0.62]); out.push(put(plate(o, 0.12), c, [-14.7, 0.95, z], 1, [0, PI / 2, 0]), put(plate(o.map(([a, b]) => [a * 0.78, b * 0.78] as [number, number]), 0.18), i ? '#4a6a4a' : '#6a3a6a', [-14.7, 0.95, z], 1, [0, PI / 2, 0]), put(rock, i ? '#8a9a5a' : '#e07a3a', [-14.58, 1, z], [0.1, 0.26, 0.24]), ...pair((s) => [put(rock, '#1b1822', [-14.47, 1.05, z + s * 0.09], [0.02, 0.05, 0.035]), bone('#e8dcc4', [-14.56, 1.2, z + s * 0.12], [-14.5, 1.4, z + s * 0.24], 0.04, 0.004)]), put(rock, '#f0b93c', [-14.55, 0.5, z + 0.36], 0.14), put(rock, '#d0303a', [-14.55, 0.5, z - 0.36], 0.14)) }
  return out
}
const ENERGY = ['#5fb84a', '#e8562c', '#3f9ae8', '#ffd23d', '#a05ac8', '#b8683c', '#3a4258', '#9aa4b4']
const SIGN: [number, number][][] = [
  [[0, 0.17], [0.12, 0], [0, -0.17], [-0.12, 0]], [[0, 0.18], [0.12, -0.04], [0.06, -0.16], [-0.06, -0.16], [-0.12, -0.02], [-0.04, 0.03]], [[0, 0.18], [0.12, -0.05], [0, -0.16], [-0.12, -0.05]], [[0.04, 0.18], [-0.1, -0.01], [0, 0], [-0.04, -0.18], [0.1, 0.02], [0.0, 0.02]],
  [[-0.17, 0], [0, 0.1], [0.17, 0], [0, -0.1]], [[-0.13, 0.1], [0.13, 0.1], [0.13, -0.05], [0.04, -0.15], [-0.1, -0.13]], [[-0.1, 0.16], [0.14, 0.05], [0.14, -0.05], [-0.1, -0.16], [0, 0]], [[-0.08, 0.14], [0.08, 0.14], [0.16, 0], [0.08, -0.14], [-0.08, -0.14], [-0.16, 0]],
]
const mat = (): G[] => {
  const back = '#2f5fb8'
  const out: G[] = []
  // deck, discard, six prizes with one already taken
  for (let i = 0; i < 9; i++) out.push(put(box, i % 2 ? '#f2ecd8' : back, [14.85 + (i % 3) * 0.01, 0.03 + i * 0.04, -1.6], [0.76, 0.036, 1.06], [0, (i % 3) * 0.02, 0]))
  for (let i = 0; i < 5; i++) out.push(put(box, back, [10.75 + (i % 2) * 0.86, 0.03, -3.9 + Math.floor(i / 2) * 1.15], [0.68, 0.036, 0.96], [0, (i % 3 - 1) * 0.04, 0]), put(plate(star(0.17, 0.08, 6), 0.02), '#ffd766', [10.75 + (i % 2) * 0.86, 0.055, -3.9 + Math.floor(i / 2) * 1.15], 1, flat))
  // energy, in eight kinds
  for (const [i, c] of ENERGY.entries()) { const [x, z] = [10.8 + (i % 4) * 1.32, 4.75 + Math.floor(i / 4) * 0.95]; out.push(put(prism(0.32, 0.36, 0.14), c, [x, 0.08, z]), put(plate(SIGN[i], 0.05), '#fff8e8', [x, 0.17, z], 1.1, flat)) }
  // stand for the big foil card, plinth for the coin, damage counters
  out.push(put(block(2.4, 0.4, 0.8), '#2a3a58', [X, 0.2, -5.4]), put(prism(0.42, 0.55, 0.5), '#2a3a58', [14.6, 0.25, 1.5]), ...[0, 1, 2].map((i) => put(prism(0.15, 0.17, 0.07), i ? '#e8562c' : '#ffd23d', [11.4 + i * 0.34, 0.05, 0.9 + (i % 2) * 0.2])), put(box, '#f2ecd8', [X, 0.02, -0.25], [1.72, 0.03, 2.35]), put(box, '#c98a52', [X, 0.036, -0.7], [1.5, 0.03, 1.1]))
  for (const i of [0, 1, 3]) out.push(put(box, '#f2ecd8', [X - 1.84 + i * 0.92, 0.03, 3.1], [0.74, 0.036, 1.04]), put(box, ['#5fb84a', '#e8562c', '#fff', '#3f9ae8'][i], [X - 1.84 + i * 0.92, 0.05, 2.9], [0.6, 0.03, 0.5]))
  return out
}
/** a foil card of the fox, as tall as a door */
function Foil() {
  const map = useMemo(() => painted(384, 540, (x) => {
    x.fillStyle = '#e8c860'; x.fillRect(0, 0, 384, 540); const g = x.createLinearGradient(0, 0, 384, 540); g.addColorStop(0, '#f8e8b0'); g.addColorStop(0.5, '#e8a868'); g.addColorStop(1, '#c87848'); x.fillStyle = g; x.fillRect(20, 20, 344, 500)
    x.fillStyle = '#6ab0d8'; x.fillRect(38, 70, 308, 220); x.fillStyle = '#8fd06a'; x.fillRect(38, 230, 308, 60)
    x.fillStyle = '#7a4a28'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(192 + s * 14, 150); x.lineTo(192 + s * 70, 82); x.lineTo(192 + s * 50, 176); x.fill() } x.beginPath(); x.arc(192, 190, 46, 0, 7); x.fill(); x.fillStyle = '#f6ead0'; x.beginPath(); x.ellipse(192, 254, 66, 36, 0, 0, 7); x.fill(); x.fillStyle = '#1b1822'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(192 + s * 19, 188, 7, 11, 0, 0, 7); x.fill() }
    x.fillStyle = '#5a3420'; x.fillRect(38, 38, 150, 16); x.fillRect(280, 38, 66, 16); for (let i = 0; i < 2; i++) { x.beginPath(); x.arc(58, 336 + i * 76, 13, 0, 7); x.fill(); x.fillRect(90, 328 + i * 76, 170, 14); x.fillRect(300, 326 + i * 76, 46, 20); x.globalAlpha = 0.45; x.fillRect(48, 358 + i * 76, 288, 8); x.globalAlpha = 1 }
  }), [])
  return (
    <Spin f={(g, t) => { g.position.set(X, 2.1 + Math.sin(t) * 0.04, -5.4); g.rotation.y = Math.sin(t * 0.5) * 0.4 }}>
      <mesh castShadow>
        <boxGeometry args={[2.1, 2.95, 0.06]} />
        <meshPhysicalMaterial map={map} roughness={0.22} metalness={0.3} iridescence={1} iridescenceIOR={1.9} iridescenceThicknessRange={[200, 700]} clearcoat={1} />
      </mesh>
    </Spin>
  )
}

/** the hand-held reader, grown to the size of a door; a blue card goes through every few seconds */
function Reader() {
  return (
    <group position={[3.5, 0, 3.4]}>
      <Solid rough={0.4} metal={0.15} build={() => [put(prism(1, 1.1, 0.12), '#2a3a58', [0, 0.06, 0]), put(hull([[0.55, 0.3, 0.16], [0.68, 0.75, 0.16], [0.68, 1.45, 0.16], [0.42, 1.95, 0.16], [0.55, 0.3, -0.16], [0.68, 0.75, -0.16], [0.68, 1.45, -0.16], [0.42, 1.95, -0.16], [0.4, 1.2, 0.26]]), '#ece8f0', [0, 0, 0]), put(prism(0.46, 0.5, 0.12), '#c43a44', [0, 1.28, 0.24], 1, [PI / 2, 0, 0]), put(block(0.6, 0.5, 0.08), '#1c2a34', [0, 1.28, 0.3]), ...pair((s) => [put(prism(0.1, 0.11, 0.09), '#c43a44', [s * 0.3, 0.62, 0.21], 1, [PI / 2, 0, 0])]), put(block(0.16, 1.5, 0.12), '#c43a44', [0.86, 1.15, 0.12]), put(block(0.16, 1.5, 0.12), '#c43a44', [0.86, 1.15, -0.12]), bone('#3a4258', [-0.4, 1.9, 0], [-0.75, 2.25, 0], 0.05, 0.04), put(torus(0.13, 0.03), '#c43a44', [-0.82, 2.34, 0])]} />
      <Lit color={[0.4, 2.2, 1.5]} build={() => [put(plate([[-0.18, -0.12], [0, 0.17], [0.18, -0.12]], 0.02, 0.003), '#fff', [0, 1.26, 0.345]), put(plate([[-0.24, -0.19], [0.24, -0.19], [0.24, -0.165], [-0.24, -0.165]], 0.02, 0.002), '#fff', [0, 1.28, 0.345])]} />
      <Spin f={(g, t) => { const u = (t * 0.32) % 1; g.position.set(0.86, 2.75 - THREE.MathUtils.smoothstep(u, 0.1, 0.75) * 2.7, 0); g.scale.setScalar(u > 0.93 ? (1 - u) / 0.07 : Math.min(1, u / 0.06) + 0.001) }}>
        <Solid rough={0.35} build={() => [put(box, '#2f7fe0', [0.12, 0, 0], [0.62, 0.86, 0.035])]} />
        <Lit color={[0.5, 1.5, 3]} build={() => [put(plate([[0, 0.2], [0.13, 0], [0, -0.2], [-0.13, 0]], 0.05, 0.003), '#fff', [0.16, 0, 0]), ...pair((s) => [put(box, '#fff', [0.12, s * 0.4, 0], [0.56, 0.02, 0.045])])]} />
      </Spin>
    </group>
  )
}

export function Decks() {
  return (
    <>
      <Solid rough={0.7} build={tavern} />
      <Solid rough={0.6} build={mat} />
      <Lit color={[0.4, 1.5, 3]} build={() => [...spiral(2.4, 0.56, 0.05).map((g) => g.translate(-X, 1.3, -2.22)), ...Array.from({ length: 7 }, (_, i) => crystal(i))]} />
      <Solid rough={0.3} build={() => [7, 8, 9].map((i) => put(crystal(i), '#3a4a78'))} />
      {[0, 1, 2].map((k) => (
        <Spin key={k} f={(g, t) => { g.position.set(-X + (k - 1) * 0.34, 0.2, -5.75); const s = 1 + Math.sin(t * (8 + k * 2) + k) * 0.18; g.scale.set(1, s, 1) }}>
          <mesh geometry={cone} position={[0, 0.36, 0]} scale={[0.26, k === 1 ? 0.95 : 0.68, 0.2]}>
            <meshBasicMaterial color={([[2.3, 0.8, 0.12], [2.6, 1.5, 0.4], [2, 0.5, 0.08]] as V3[])[k]} toneMapped={false} />
          </mesh>
        </Spin>
      ))}
      <Foil />
      {/* heads or tails */}
      <Spin f={(g, t) => { const u = (t * 0.45) % 1; g.position.set(14.6, 0.95 + Math.sin(Math.min(1, u * 1.6) * PI) * 1.1, 1.5); g.rotation.set(u < 0.625 ? u * 1.6 * PI * 8 : 0, 0.3, 0) }}>
        <Solid rough={0.25} metal={0.5} build={() => [put(prism(0.42, 0.42, 0.09, 12), '#f0b93c', [0, 0, 0], 1, [PI / 2, 0, 0]), put(plate(star(0.26, 0.12), 0.12), '#fff0b0')]} />
      </Spin>
      <Pet line="wolf" stage={1} pose={(g, t) => { g.position.set(X, 0.05 + Math.abs(Math.sin(t * 1.4)) * 0.02, -0.1); g.rotation.y = Math.sin(t * 0.5) * 0.35 }} />
      <Reader />
    </>
  )
}
const crystal = (i: number): G => put(solid([[-0.13, 0.22, 0], [0.13, 0.22, 0], [0, 0.22, 0.1], [0, 0.22, -0.1], [0, 0.62, 0], [0, 0, 0]]), '#fff', [-15.05 + i * 0.5, 0.02, 5.7], 1, [0, 0, 0.12])
