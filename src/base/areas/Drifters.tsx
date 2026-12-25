import * as THREE from 'three'
import { block, bone, hull, pair, prism, rock, solid } from '../shape'
import { ODD } from '../lookout'
import { ball, box, type G, Lit, put, Solid, Spin, torus, type V3 } from './shared'

/** People and things that got lost out in space, and the second telescope that finds them. */
const PI = Math.PI
/** hanging in the void: a slow bob, and a slow tumble for whoever has stopped steering */
const hang = (i: number, turn: V3, tumble = 0) => (g: THREE.Group, t: number) => {
  const [x, y, z] = ODD[i].at
  g.position.set(x, y + Math.sin(t * 0.3 + i) * 0.12, z)
  g.rotation.set(turn[0] + t * tumble, turn[1] + Math.sin(t * 0.14 + i) * 0.15, turn[2] + t * tumble * 0.6)
}
const STONE = ['#8d8378', '#a59a8c', '#6e655c']
const [SKIN, HAIR] = ['#c98f62', '#4a2a5c']
/** half man, half rock, curled up, long past thinking about it */
const still = (): G[] => [
  put(hull([[0.42, 0.5, 0], [0.3, -0.35, 0.05], [0.2, 0.62, -0.18], [0.3, 0.45, 0.24], [0.24, -0.3, -0.18], [0.24, -0.3, 0.2]]), STONE[1]), put(hull([[0.17, 0.72, 0.2], [0.2, 1, 0.16], [0.14, 1.16, 0.05], [0.12, 0.7, 0.36], [0.16, 0.95, 0.38], [0.15, 0.9, -0.08]]), SKIN), ...pair((s) => [put(box, '#2a1a20', [s * 0.09, 0.96, 0.39], [0.09, 0.02, 0.02]), bone('#7a3a8a', [s * 0.15, 0.86, 0.33], [s * 0.1, 0.72, 0.36], 0.015, 0.01)]),
  // a turban-like brow with three horns, and hair that went on growing
  put(prism(0.2, 0.24, 0.14, 8), '#8a4a9a', [0, 1.08, 0.13], 1, [0.2, 0, 0]), bone(STONE[0], [0, 1.12, 0.3], [0, 1.62, 0.5], 0.06, 0.01), ...pair((s) => [bone(STONE[0], [s * 0.14, 1.1, 0.24], [s * 0.36, 1.5, 0.42], 0.05, 0.01), bone(HAIR, [s * 0.1, 1, -0.06], [s * 0.42, 0.35, -0.75], 0.12, 0.03), bone(HAIR, [s * 0.05, 1.05, -0.08], [s * 0.2, 0.75, -1.15], 0.11, 0.02)]),
  // arms crossed in front, knees drawn up
  bone(SKIN, [0.42, 0.42, 0.05], [0.4, 0, 0.42], 0.13, 0.1), bone(SKIN, [0.4, 0, 0.42], [-0.3, 0.4, 0.5], 0.1, 0.07), bone(STONE[0], [-0.42, 0.42, 0.05], [-0.42, -0.05, 0.4], 0.13, 0.1), bone(STONE[0], [-0.42, -0.05, 0.4], [0.3, 0.2, 0.56], 0.1, 0.07),
  bone(SKIN, [0.2, -0.3, 0], [0.32, -0.25, 0.75], 0.17, 0.12), bone(STONE[1], [0.32, -0.25, 0.75], [0.25, -0.95, 0.45], 0.12, 0.07), bone(STONE[1], [-0.2, -0.3, 0], [-0.3, -0.6, 0.6], 0.17, 0.12), bone(STONE[1], [-0.3, -0.6, 0.6], [-0.25, -1.25, 0.2], 0.12, 0.07),
  ...[[0.5, 0.1, -0.2], [-0.4, -0.4, -0.25], [0.1, -0.5, -0.3], [-0.52, 0.5, -0.1]].map((p, i) => put(rock, STONE[i % 3], p as V3, 0.17 + (i % 2) * 0.07)),
]
/** a giant of light at full speed, one arm out: silver, red and blue */
const flyer = (): G[] => [
  put(hull([[0.36, 0.5, 0], [0.24, -0.3, 0], [0.26, 0.5, 0.2], [0.24, 0.45, -0.18], [0.18, -0.3, 0.14], [0.18, -0.3, -0.12]]), '#d8dfe8'), put(hull([[0.16, 0.72, 0.05], [0.18, 0.95, 0.08], [0.1, 1.12, 0], [0.1, 0.72, 0.2], [0.12, 1, 0.18], [0.12, 0.9, -0.14]]), '#d8dfe8'), put(solid([[0.03, 0.95, 0.2], [-0.03, 0.95, 0.2], [0.02, 1.26, 0.02], [-0.02, 1.26, 0.02], [0, 1.1, -0.24], [0, 0.92, -0.12]]), '#e8eef6'),
  put(block(0.62, 0.12, 0.36, 0.03), '#d8b04a', [0, 0.4, 0.03]), put(block(0.5, 0.22, 0.34, 0.04), '#c8302a', [0, 0.12, 0.02]), put(block(0.4, 0.14, 0.3, 0.03), '#2a52b8', [0, -0.12, 0.02]),
  bone('#d8dfe8', [0.36, 0.45, 0], [0.4, 1.05, 0.1], 0.11, 0.09), bone('#c8302a', [0.4, 1.05, 0.1], [0.36, 1.7, 0.14], 0.1, 0.09), bone('#d8dfe8', [-0.36, 0.42, 0], [-0.62, 0.05, 0.1], 0.11, 0.09), bone('#2a52b8', [-0.62, 0.05, 0.1], [-0.4, 0.2, 0.4], 0.09, 0.08),
  ...pair((s) => [bone(s > 0 ? '#c8302a' : '#2a52b8', [s * 0.16, -0.3, 0], [s * 0.2, -0.95, -0.05], 0.14, 0.11), bone('#d8dfe8', [s * 0.2, -0.95, -0.05], [s * 0.18, -1.6, -0.12], 0.11, 0.08)]),
]
/** arms folded, a face on the chest as well as on the head, one drill for every problem */
const heaven = (): G[] => [
  put(hull([[1.5, 1.5, 0], [0.9, -0.6, 0], [1.2, 1.5, 0.7], [0.8, -0.5, 0.6], [1.2, 1.3, -0.6], [0.7, -0.5, -0.5]]), '#b8262a'), put(block(1.5, 0.34, 0.16, 0.05), '#f2f4f8', [0, 0.2, 0.72]), put(block(1.1, 0.16, 0.2, 0.04), '#23283a', [0, 0.2, 0.76]),
  put(block(0.75, 0.8, 0.7, 0.12), '#3a5ab8', [0, 2, 0.05]), put(block(0.5, 0.4, 0.2, 0.05), '#e8ecf4', [0, 1.88, 0.38]), put(solid([[0.7, 2.5, 0.4], [-0.7, 2.5, 0.4], [0.12, 2.15, 0.5], [-0.12, 2.15, 0.5], [0.3, 2.35, 0.3], [-0.3, 2.35, 0.3]]), '#f0b52e'), bone('#f0b52e', [0, 2.35, 0.2], [0, 3.1, 0.25], 0.12, 0.02),
  ...pair((s) => [put(block(0.95, 0.9, 1, 0.16), '#23283a', [s * 1.8, 1.35, 0]), put(prism(0.02, 0.3, 0.8, 8), '#cfd6e2', [s * 1.95, 2.1, 0], 1, [0, 0, -s * 0.35]), bone('#b8262a', [s * 1.8, 1, 0.1], [s * 1.5, 0.35, 0.75], 0.32, 0.28), bone('#23283a', [s * 1.5, 0.35, 0.75], [-s * 0.45, 0.72 + s * 0.1, 1.15], 0.28, 0.24), bone('#b8262a', [s * 0.5, -0.5, 0], [s * 0.85, -1.7, 0.1], 0.36, 0.34), bone('#23283a', [s * 0.85, -1.7, 0.1], [s * 1, -3, 0], 0.42, 0.5), put(block(0.8, 0.4, 1.3, 0.1), '#b8262a', [s * 1, -3.2, 0.2]), put(solid([[s * 0.6, 1.4, -0.5], [s * 0.8, 0.2, -0.6], [s * 4.2, 3.4, -1.4], [s * 3.6, 0.6, -1.3], [s * 2.6, -1.2, -1.2], [s * 0.6, 0.8, -0.7]]), '#7a1a22')]),
]
/** a red car with the roof down, and somebody in a white suit who is in no hurry */
const car = (): G[] => [
  put(hull([[0.72, 0, 1.7], [0.85, 0.05, 0.6], [0.88, 0.1, -1.4], [0.8, -0.3, 1.6], [0.86, -0.32, -1.5], [0.5, 0.05, 1.95], [0.5, -0.25, 1.95], [0.78, 0.22, -1.5], [0.7, 0.2, 0.55]]), '#c8232a'), put(block(1.25, 0.1, 1.05, 0.03), '#23262f', [0, 0.22, -0.3]), put(solid([[0.62, 0.2, 0.55], [-0.62, 0.2, 0.55], [0.5, 0.56, 0.2], [-0.5, 0.56, 0.2], [0.62, 0.2, 0.5], [-0.62, 0.2, 0.5]]), '#5f7890'),
  ...pair((s) => [put(prism(0.33, 0.33, 0.26, 12), '#1a1c24', [s * 0.84, -0.3, 1.1], 1, [0, 0, PI / 2]), put(prism(0.33, 0.33, 0.26, 12), '#1a1c24', [s * 0.86, -0.3, -1], 1, [0, 0, PI / 2]), put(prism(0.18, 0.18, 0.3, 6), '#b8c0cc', [s * 0.86, -0.3, 1.1], 1, [0, 0, PI / 2]), put(prism(0.18, 0.18, 0.3, 6), '#b8c0cc', [s * 0.88, -0.3, -1], 1, [0, 0, PI / 2]), put(block(0.46, 0.5, 0.14, 0.05), '#2c303c', [s * 0.34, 0.42, -0.72], 1, [-0.15, 0, 0])]),
  // the driver, one elbow on the door
  put(block(0.42, 0.52, 0.3, 0.08), '#eef2f8', [0.34, 0.48, -0.48]), put(ball, '#eef2f8', [0.34, 0.95, -0.46], 0.23), put(ball, '#1a2030', [0.34, 0.96, -0.38], [0.18, 0.16, 0.19]), bone('#eef2f8', [0.54, 0.62, -0.45], [0.88, 0.3, -0.25], 0.09, 0.07), bone('#eef2f8', [0.88, 0.3, -0.25], [0.86, 0.32, 0.12], 0.07, 0.06), bone('#eef2f8', [0.16, 0.6, -0.45], [0.3, 0.42, 0.14], 0.08, 0.06), put(torus(0.16, 0.025), '#23262f', [0.34, 0.42, 0.2], 1, [-0.4, 0, 0]),
]
/** a world for one: a rose under glass, a lamp, two small volcanoes, a yellow scarf */
const small = (): G[] => [
  put(rock, '#8a93b0', [0, 0, 0], 1.15), put(prism(0.12, 0.3, 0.26, 8), '#6a7290', [0.75, 0.86, 0.3], 1, [0.2, 0, -0.7]), put(prism(0.09, 0.22, 0.2, 8), '#6a7290', [0.35, 0.95, -0.65], 1, [-0.6, 0, -0.3]),
  bone('#4a9a50', [-0.55, 0.95, 0.35], [-0.58, 1.35, 0.38], 0.02, 0.02), put(rock, '#e0304a', [-0.58, 1.42, 0.38], 0.09), put(block(0.1, 0.03, 0.05, 0.01), '#4a9a50', [-0.52, 1.18, 0.37], 1, [0, 0, 0.5]),
  bone('#3a4058', [-1, 0.6, -0.1], [-1.35, 1.25, -0.12], 0.03, 0.025), put(prism(0.05, 0.1, 0.1, 6), '#3a4058', [-1.46, 1.5, -0.12], 1, [0, 0, 0.5]),
  // he looks at the sunset
  put(hull([[0.11, 1.5, 0], [0.19, 1.12, 0], [0.09, 1.5, 0.08], [0.13, 1.12, 0.12], [0.13, 1.12, -0.12], [0.09, 1.5, -0.08]]), '#5aa884', [0.12, 0, 0]), put(ball, '#f2cfae', [0.12, 1.66, 0], 0.15), put(rock, '#f0c84a', [0.12, 1.74, -0.03], [0.17, 0.13, 0.17]), put(torus(0.1, 0.035), '#ffd23d', [0.12, 1.52, 0], 1, [PI / 2, 0, 0]), bone('#ffd23d', [0.1, 1.52, -0.08], [-0.2, 1.62, -0.5], 0.05, 0.07), ...pair((s) => [bone('#f4f0e4', [0.12 + s * 0.06, 1.15, 0], [0.12 + s * 0.07, 1.02, 0.02], 0.05, 0.05)]),
]
const swirl = (at: V3, r: number): G[] => Array.from({ length: 54 }, (_, i) => { const k = i / 54; const a = k * 7 + (i % 2) * PI; return put(box, '#fff', [at[0] + Math.cos(a) * r * k, at[1] + Math.sin(a * 3) * 0.04, at[2] + Math.sin(a) * r * k], 0.05 + (1 - k) * 0.1) })

export default function Drifters() {
  return (
    <>
      <Spin f={hang(0, [0.15, 0.35, 0.3], 0.02)}><Solid rough={0.95} build={still} /></Spin>
      <Spin f={hang(1, [-0.95, -0.5, -0.35])}><Solid rough={0.3} metal={0.3} build={flyer} /><Lit color={[0.6, 2.2, 3]} build={() => [put(prism(0.08, 0.08, 0.06, 4), '#fff', [0, 0.36, 0.22], 1, [PI / 2, 0, 0]), ...pair((s) => [put(ball, '#fff', [s * 0.085, 0.92, 0.17], [0.05, 0.08, 0.05])])]} /></Spin>
      {/* the gate of light he is heading for */}
      <Spin f={(g, t) => { const [x, y, z] = ODD[1].at; g.position.set(x + 1.3, y + 1.9, z - 3.4); g.rotation.set(0.35, -0.35, t * 0.25) }}><Lit color={[1.6, 1.5, 0.95]} build={() => [2.1, 1.65, 1.2].flatMap((r, i) => Array.from({ length: 22 }, (_, k) => { const a = (k / 22) * PI * 2 + i * 0.3; return put(box, '#fff', [Math.cos(a) * r, Math.sin(a) * r, -i * 0.7], [0.06, 0.3 - i * 0.05, 0.06], [0, 0, a + 0.5]) }))} /></Spin>
      <Spin f={hang(2, [0, 0.5, 0])}><Solid rough={0.35} metal={0.35} build={heaven} /><Lit color={[0.6, 2.6, 1.4]} build={() => pair((s) => [put(block(0.4, 0.14, 0.05, 0.02), '#fff', [s * 0.42, 0.75, 0.73], 1, [0, 0, s * 0.3]), put(block(0.2, 0.07, 0.05, 0.01), '#fff', [s * 0.18, 2.08, 0.42], 1, [0, 0, s * 0.3])])} /></Spin>
      <Spin f={(g, t) => { const [x, y, z] = ODD[2].at; g.position.set(x - 4.6, y + 2.2, z + 0.5); g.rotation.set(0.7, t * 0.4, 0.3) }}><Lit color={[1.5, 0.9, 2.2]} build={() => swirl([0, 0, 0], 1.9)} /></Spin>
      <Spin f={(g, t) => { const [x, y, z] = ODD[2].at; g.position.set(x + 4.8, y + 1.2, z - 0.5); g.rotation.set(0.9, -t * 0.4, -0.3) }}><Lit color={[0.7, 1.5, 2.2]} build={() => swirl([0, 0, 0], 1.7)} /></Spin>
      <Spin f={hang(3, [0.18, 0.75, 0.12])}><Solid rough={0.3} metal={0.35} build={car} /><Lit color={[1.8, 1.7, 1.4]} build={() => pair((s) => [put(block(0.24, 0.1, 0.06, 0.02), '#fff', [s * 0.56, -0.02, 1.84])])} /></Spin>
      <Spin f={hang(4, [0.1, 0.3, 0.05])}><Solid rough={0.8} build={small} /><Lit color={[2.6, 1.9, 0.8]} build={() => [put(ball, '#fff', [-1.42, 1.38, -0.12], 0.07)]} /><mesh geometry={ball} position={[-0.57, 1.28, 0.38]} scale={[0.19, 0.27, 0.19]}><meshStandardMaterial color="#cfe8ff" transparent opacity={0.22} roughness={0.1} /></mesh></Spin>
      <Spin f={hang(5, [0.12, 0.55, 0.1])}><Solid rough={0.12} metal={0.6} build={() => [put(new THREE.BoxGeometry(1.6, 3.6, 0.4), '#0b0c12')]} /><Lit color={[0.5, 0.6, 0.9]} build={() => [put(new THREE.BoxGeometry(1.64, 0.015, 0.44), '#fff', [0, 1.81, 0]), put(new THREE.BoxGeometry(0.015, 3.6, 0.015), '#fff', [0.81, 0, 0.21]), put(new THREE.BoxGeometry(0.015, 3.6, 0.015), '#fff', [-0.81, 0, 0.21])]} /></Spin>
      {/* the second telescope, by the glass */}
      <group position={[2.6, 0, -6.1]}>
        <Solid rough={0.35} metal={0.4} build={() => [...[0, 1, 2].map((i) => bone('#6a4a2e', [0, 1.05, 0], [Math.sin(i * 2.09) * 0.36, 0.02, Math.cos(i * 2.09) * 0.36], 0.035, 0.03)), put(prism(0.09, 0.11, 0.16, 8), '#c9a24a', [0, 1.12, 0]), put(prism(0.08, 0.1, 0.8, 8), '#b8563a', [0, 1.32, -0.1], 1, [-PI / 2 + 0.35, 0, 0]), put(prism(0.12, 0.12, 0.12, 8), '#c9a24a', [0, 1.46, -0.5], 1, [-PI / 2 + 0.35, 0, 0])]} />
      </group>
    </>
  )
}
