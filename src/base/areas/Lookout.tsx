import { useMemo } from 'react'
import * as THREE from 'three'
import { block, bone, hull, pair, plate, prism, rock, solid } from '../shape'
import { VIEWS_OUT } from '../lookout'
import { ball, box, cyl, type G, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

/** Outside the window: three ships that somebody will recognise by their outline, and the worlds they go between. */
const PI = Math.PI
const at = (id: string) => VIEWS_OUT.find((v) => v.id === id)!.at
const drift = (id: string, turn: number, k = 1, tip = 0) => (g: THREE.Group, t: number) => { const [x, y, z] = at(id); g.position.set(x + Math.sin(t * 0.13 * k + turn) * 0.5, y + Math.sin(t * 0.21 * k) * 0.35, z); g.rotation.set(tip + Math.sin(t * 0.17) * 0.04, turn + Math.sin(t * 0.11 * k) * 0.12, Math.sin(t * 0.19) * 0.04) }

/** a whale of a ship: a great round window for a face, a submarine's tower, box engines at its sides, a pointed tail */
const RIM = [1.02, 1.62] as const
const egg = (): G[] => [
  put(hull([[1.5, 0, 2.1], [1.1, 1.15, 2.1], [1.1, -1.1, 2.1], [0, 1.6, 2], [0, -1.5, 2], [2, 0.1, 0.4], [1.5, 1.35, 0.2], [1.4, -1.35, 0.2], [0, 1.85, 0], [0, -1.8, 0.2], [1.6, 0.35, -2], [1, 1.1, -2.2], [0.9, -0.9, -2], [0.7, 0.5, -4.2], [0, 0.75, -6]]), '#b9c4d2'),
  put(hull([[1.15, 1.2, 1], [0.95, 1.95, 0.6], [0.9, 1.9, -1.2], [0.8, 1.1, -2.8]]), '#dfe6ee'),
  // belts of plating, and a dark stripe low on the hull
  put(prism(1.9, 1.96, 0.16, 14), '#7f8da2', [0, 0.05, 1.2], [1, 1, 0.92], [PI / 2, 0, 0]), put(prism(1.95, 1.9, 0.14, 14), '#7f8da2', [0, 0.05, -0.3], [1, 1, 0.94], [PI / 2, 0, 0]),
  // the window: a heavy gold rim standing off the face
  put(prism(RIM[1], RIM[1] + 0.14, 0.5, 16), '#8b97aa', [0, 0.05, 2.2], 1, [PI / 2, 0, 0]), put(torus(1.28, 0.24), '#f0b52e', [0, 0.05, 2.5]), put(prism(RIM[0], RIM[0], 0.2, 16), '#a8641c', [0, 0.05, 2.42], 1, [PI / 2, 0, 0]),
  // the tower, one storey on another, with its gallery and masts
  put(prism(0.72, 1, 0.7, 10), '#b9c4d2', [0, 2.2, -0.3]), put(prism(0.5, 0.68, 0.9, 10), '#dfe6ee', [0, 2.95, -0.35]), put(prism(0.82, 0.62, 0.2, 10), '#7f8da2', [0, 3.45, -0.35]), put(prism(0.42, 0.5, 0.75, 10), '#dfe6ee', [0, 3.9, -0.4]), put(prism(0.64, 0.5, 0.18, 10), '#7f8da2', [0, 4.35, -0.4]), put(prism(0.22, 0.4, 0.4, 8), '#b9c4d2', [0, 4.62, -0.4]),
  bone('#7f8da2', [0, 4.7, -0.4], [0, 5.9, -0.45], 0.06, 0.02), bone('#7f8da2', [0.25, 4.4, -0.55], [0.5, 5.2, -0.8], 0.04, 0.02),
  ...pair((s) => [
    // box engines on struts
    put(solid([[s * 1.5, -0.2, 0.6], [s * 1.5, -0.7, 0.4], [s * 1.5, -0.3, -1], [s * 2.6, -1, 0.4], [s * 2.6, -1.4, 0.2], [s * 2.6, -1, -0.9]]), '#8b97aa'), put(block(1.05, 0.95, 2.5, 0.16), '#8fa0ba', [s * 2.85, -1.25, -0.2]), put(block(0.8, 0.7, 0.5, 0.1), '#5b6b86', [s * 2.85, -1.25, 1.2]), put(block(1.1, 0.16, 1.7, 0.04), '#3a6fc0', [s * 2.85, -0.76, -0.3]),
    // a mouth line towards the tail, and a fin
    put(block(0.06, 0.22, 2.4, 0.02), '#39465e', [s * 1.42, 0.32, -2.1], 1, [0, s * -0.33, 0]), put(solid([[s * 0.8, 0.9, -2.6], [s * 0.6, 0.8, -4], [s * 1.9, 1.3, -4.4], [s * 1.7, 1.2, -4.9], [s * 0.7, 0.6, -3.4]]), '#8b97aa'),
  ]),
  // one of the crew, out for a walk: a barrel with a round face
  put(prism(0.42, 0.36, 0.62, 10), '#2f7fd0', [2.9, 1.7, 2.1]), put(prism(0.3, 0.42, 0.2, 10), '#dfe6ee', [2.9, 2.08, 2.1]), put(prism(0.34, 0.34, 0.1, 12), '#10141e', [2.9, 1.74, 2.5], 1, [PI / 2, 0, 0]), ...pair((s) => [bone('#dfe6ee', [2.9 + s * 0.38, 1.7, 2.1], [2.9 + s * 0.72, 1.7 + s * 0.35, 2.15], 0.08, 0.1), put(block(0.24, 0.16, 0.36, 0.04), '#f0b52e', [2.9 + s * 0.2, 1.28, 2.16])]), bone('#f0b52e', [2.7, 1.5, 1.8], [1.2, 1.2, 1.2], 0.03, 0.03),
]
/** the second ship: a grey wedge with orange edges, a red wheel in its side, two barrels behind */
const brick = (): G[] => [
  put(hull([[0.25, -0.1, 4.6], [0.8, 0.3, 2.6], [0.9, -0.45, 2.4], [1.35, 0.45, -0.6], [1.3, -0.75, -0.6], [1, 0.8, -1.6], [1, -0.6, -2.4], [0.9, 0.5, -2.6]]), '#9aa6b4'), put(hull([[0.55, 0.45, 2], [0.75, 1.15, 0.2], [0.7, 1.3, -1.2], [0.8, 0.6, -2.2]]), '#c4ccd6'),
  put(block(0.9, 0.5, 1, 0.1), '#9aa6b4', [0, 1.5, -0.9]), put(block(1.05, 0.14, 1.15, 0.04), '#e8702a', [0, 1.8, -0.9]), put(solid([[0.08, 1.8, -0.9], [-0.08, 1.8, -0.9], [0.08, 1.8, -1.5], [-0.08, 1.8, -1.5], [0.05, 2.7, -1.7], [-0.05, 2.7, -1.7], [0.05, 2.6, -1.9]]), '#9aa6b4'),
  ...pair((s) => [
    put(solid([[s * 0.35, 0.02, 4.5], [s * 0.9, 0.38, 2.5], [s * 0.95, 0.2, 2.4], [s * 1.42, 0.5, -0.4], [s * 1.42, 0.3, -0.4], [s * 0.3, -0.14, 4.4]]), '#e8702a'),
    put(prism(0.98, 1.06, 0.5, 14), '#6b7686', [s * 1.45, -0.2, -0.5], 1, [0, 0, PI / 2]), put(torus(0.72, 0.13), '#c4ccd6', [s * 1.74, -0.2, -0.5], 1, [0, PI / 2, 0]),
    put(prism(0.36, 0.36, 2.2, 8), '#6b7686', [s * 0.75, 0.15, -3.3], 1, [PI / 2, 0, 0]), put(prism(0.46, 0.46, 0.3, 8), '#e8702a', [s * 0.75, 0.15, -4], 1, [PI / 2, 0, 0]),
    put(solid([[s * 1.1, 0.5, -0.9], [s * 1.1, 0.4, -2.2], [s * 2.5, 1.2, -2.6], [s * 2.4, 1.2, -3.2], [s * 1.1, 0.6, -1.9]]), '#c4ccd6'),
  ]),
]
/** a long dark hull between four blades */
const blade = (): G[] => [
  put(hull([[0.8, 0, 0], [0.7, 0.6, -0.8], [0.7, -0.5, -0.8], [0.45, 0.35, 2], [0.4, -0.3, 2], [0.1, 0, 4.4], [0.65, 0.3, -3], [0.6, -0.3, -3]]), '#34509a'), put(hull([[0.35, 0.55, 0.6], [0.4, 0.95, -0.8], [0.3, 0.55, -2.4], [0.15, 0.4, 1.7]]), '#4f74c8'), put(block(0.24, 0.1, 3, 0.03), '#d8e2f4', [0, -0.45, -0.2]),
  ...pair((s) => [1, -1].flatMap((u) => [put(solid([[s * 0.5, u * 0.3, -0.6], [s * 0.55, u * 0.2, -2.6], [s * 0.4, u * 0.5, -2.4], [s * 2.5, u * 1.7, -3.6], [s * 2.35, u * 1.75, -2.9]]), '#3f60b0'), put(block(0.3, 0.34, 1.5, 0.08), '#d8e2f4', [s * 2.35, u * 1.65, -3.1])])),
]
const world = (sea: string, land: string[], build: (x: CanvasRenderingContext2D) => void = () => {}) =>
  painted(512, 256, (x) => {
    x.fillStyle = sea
    x.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 46; i++) {
      x.fillStyle = land[i % land.length]
      const [a, b, w, h] = [(i * 137) % 512, 30 + ((i * 71) % 196), 22 + ((i * 13) % 46), 9 + ((i * 7) % 24)]
      for (const o of [0, 512, -512]) { x.beginPath(); x.ellipse(a + o, b, w, h, (i % 5) * 0.3, 0, 7); x.fill() }
    }
    build(x)
  })
const WORLDS: { id: string; r: number; map: () => THREE.Texture; light: number; more?: () => G[] }[] = [
  { id: 'green', r: 4.2, light: 0.3, map: () => world('#3f9ac0', ['#3f9a4a', '#56b45a', '#2f7a42']), more: () => Array.from({ length: 16 }, (_, i) => { const [a, b] = [i * 2.4, Math.sin(i * 1.7) * 0.9]; const p: V3 = [Math.cos(a) * Math.cos(b) * 4.25, Math.sin(b) * 4.25, Math.sin(a) * Math.cos(b) * 4.25]; return put(rock, i % 2 ? '#4aa850' : '#2f7a42', p, 0.45 + (i % 3) * 0.16) }) },
  { id: 'fire', r: 4, light: 0.55, map: () => world('#5a1c14', ['#2a1214', '#3a1816', '#241014'], (x) => { x.strokeStyle = '#ff8a2a'; x.lineWidth = 4; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo((i * 47) % 512, (i * 53) % 256); for (let k = 0; k < 6; k++) x.lineTo(((i * 47) % 512) + k * 24, ((i * 53) % 256) + Math.sin(k * 2.1 + i) * 26); x.stroke() } }), more: () => [0, 1, 2, 3].map((i) => put(prism(0.35, 1.1, 1.1, 8), '#3a1816', [Math.cos(i * 1.7) * 3.6, 1.7 + (i % 2) * 0.6, Math.sin(i * 1.7) * 3.2], 1, [Math.sin(i * 1.7) * 0.9, 0, -Math.cos(i * 1.7) * 0.9])) },
  { id: 'gear', r: 3.6, light: 0.25, map: () => world('#7f8898', ['#9aa4b4', '#6a7484', '#b0863a'], (x) => { x.strokeStyle = '#39465e'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.strokeRect(i * 57, 0, 57, 256); x.strokeRect(0, i * 32, 512, 32) } }), more: () => [put(torus(4.9, 0.3), '#b0863a', [0, 0, 0], 1, [PI / 2 - 0.3, 0, 0]), ...Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * PI * 2; return put(block(0.8, 0.5, 0.7, 0.08), '#d0a24a', [Math.cos(a) * 5.2, -Math.sin(a) * Math.sin(0.3) * 5.2 * -1, Math.sin(a) * Math.cos(0.3) * 5.2], 1, [0, -a, 0]) })] },
  { id: 'sea', r: 4.4, light: 0.3, map: () => world('#2a6ab8', ['#3a86d0', '#2f78c4', '#5aa4e0']), more: () => [put(rock, '#e8d8a0', [0, 4.3, 0.6], [1.1, 0.35, 1.1]), put(prism(0.22, 0.34, 1.6, 8), '#f4f8fc', [0, 5.3, 0.6]), put(prism(0.05, 0.36, 0.4, 8), '#d8302a', [0, 6.3, 0.6]), put(box, '#d8302a', [0, 5.2, 0.6], [0.62, 0.26, 0.62])] },
]
export default function Lookout() {
  const maps = useMemo(() => WORLDS.map((w) => w.map()), [])
  const rocks = useMemo(() => Array.from({ length: 26 }, (_, i): [V3, number] => [[-34 + ((i * 29.7) % 74), -9 + ((i * 13.3) % 8), -40 - ((i * 7.1) % 22)], 0.25 + (i % 4) * 0.2]), [])
  return (
    <>
      {/* they need a sun of their own: the room's lamps stop at the glass */}
      <directionalLight position={[-14, 14, 30]} intensity={1.1} color="#fff0d8" />
      <Spin f={drift('egg', 1.42, 1, 0.12)}><Solid rough={0.4} metal={0.25} build={egg} /><Lit color={[2.6, 1.75, 0.45]} build={() => [put(prism(0.94, 0.94, 0.1, 16), '#fff', [0, 0.05, 2.52], 1, [PI / 2, 0, 0])]} /><Lit color={[0.6, 2, 2.8]} build={() => [...pair((s) => [put(block(0.7, 0.6, 0.12, 0.05), '#fff', [s * 2.85, -1.25, -1.5]), put(prism(0.05, 0.09, 0.04, 8), '#fff', [2.9 + s * 0.13, 1.78, 2.56], [1, 1, 1.5], [PI / 2, 0, 0])]), ...[0, 1, 2, 3, 4].map((i) => put(box, '#fff', [1.63 - i * 0.03, 0.95, 0.5 - i * 0.42], [0.06, 0.12, 0.2])), put(box, '#fff', [0, 3.02, 0.28], [0.5, 0.14, 0.08])]} /></Spin>
      <Spin f={drift('brick', -1.75, 0.8, 0.42)}><Solid rough={0.45} metal={0.3} build={brick} /><Lit color={[1.5, 0.16, 0.08]} build={() => pair((s) => [put(prism(0.58, 0.58, 0.1, 14), '#fff', [s * 1.72, -0.2, -0.5], 1, [0, 0, PI / 2])])} /><Lit color={[0.6, 2, 2.8]} build={() => [put(block(0.7, 0.22, 0.08, 0.03), '#fff', [0, 1.55, -0.38]), ...pair((s) => [put(prism(0.32, 0.32, 0.08, 8), '#fff', [s * 0.75, 0.15, -4.42], 1, [PI / 2, 0, 0]), put(box, '#fff', [s * 0.62, 0.75, 1], [0.08, 0.1, 0.7])])]} /></Spin>
      <Spin f={drift('blade', -1.1, 1.1, 0.3)}><Solid rough={0.3} metal={0.45} build={blade} /><Lit color={[0.5, 2.2, 3]} build={() => pair((s) => [1, -1].flatMap((u) => [put(plate([[0, 0.12], [1.9, 0], [0, -0.12]], 0.05), '#fff', [s * 2.35, u * 1.65, -3.7], 1, [0, PI / 2, 0]), put(box, '#fff', [s * 0.62, u * 0.12, 0.4], [0.04, 0.06, 1.6])]))} /></Spin>
      {WORLDS.map((w, i) => (
        <Spin key={w.id} f={(g, t) => { g.position.set(...at(w.id)); g.rotation.set(0.15, t * 0.05 + i, 0.12) }}>
          <mesh geometry={ball} scale={w.r}><meshStandardMaterial map={maps[i]} roughness={0.85} emissive="#ffffff" emissiveMap={maps[i]} emissiveIntensity={w.light} /></mesh>
          {w.more && <Solid build={w.more} />}
        </Spin>
      ))}
      <Solid rough={0.9} build={() => rocks.map(([p, s], i) => put(rock, i % 3 ? '#5a607a' : '#7a7088', p, [s * 1.4, s, s], [i, i * 2, 0]))} />
      {/* the telescope on the console */}
      <group position={[0, 0.32, -4.9]} scale={0.68}>
        <Solid rough={0.35} metal={0.4} build={() => [put(cyl, '#c9a24a', [0, 1.12, 0], [0.09, 0.4, 0.09]), put(prism(0.16, 0.2, 0.62, 8), '#e9e2cf', [0, 1.42, -0.12], 1, [-PI / 2 + 0.22, 0, 0]), put(prism(0.21, 0.21, 0.14, 8), '#c9a24a', [0, 1.5, -0.44], 1, [-PI / 2 + 0.22, 0, 0]), put(prism(0.09, 0.12, 0.3, 8), '#39465e', [0, 1.33, 0.3], 1, [-PI / 2 + 0.22, 0, 0]), ...pair((s) => [bone('#c9a24a', [s * 0.1, 1.2, 0], [s * 0.42, 1.12, 0.2], 0.025, 0.025)])]} />
        <Lit color={[0.6, 2, 2.6]} build={() => [put(prism(0.15, 0.15, 0.04, 8), '#fff', [0, 1.52, -0.52], 1, [-PI / 2 + 0.22, 0, 0])]} />
      </group>
    </>
  )
}
