import * as THREE from 'three'
import { ball, block, bone, cone, pair, plate, prism } from '../shape'
import { type G, put, Solid, Spin } from './shared'

const PI = Math.PI
const [STONE, TRIM, GOLD, DARK] = ['#e8e2d2', '#cfc4aa', '#f0b52e', '#3a4654']
/** the front looks along +z here; the whole thing is turned to face the square */
const hall = (): G[] => [
  put(block(2.1, 0.16, 1.75, 0.03), TRIM, [0, 0.08, 0.05]), put(block(1.9, 0.12, 1.6, 0.03), STONE, [0, 0.21, 0]),
  put(block(1.75, 1.75, 1.05, 0.04), STONE, [0, 1.13, -0.22]), put(block(1.1, 0.95, 0.1, 0.02), DARK, [0, 1.35, 0.29]),
  // the counter, with a brass rail and a slot for the money
  put(block(1.3, 0.62, 0.34, 0.03), '#7a5236', [0, 0.58, 0.42]), put(block(1.44, 0.07, 0.46, 0.02), '#a8784a', [0, 0.92, 0.44]), put(block(0.34, 0.025, 0.1, 0.01), DARK, [0, 0.965, 0.5]),
  ...Array.from({ length: 6 }, (_, i) => put(prism(0.014, 0.014, 0.85, 6), GOLD, [-0.5 + i * 0.2, 1.36, 0.37])),
  // four pillars and a gable
  ...pair((s) => [0.62, 0.99].flatMap((x): G[] => [put(prism(0.085, 0.1, 1.72, 10), '#f4efe2', [s * x * 0.93, 1.13, 0.62]), put(block(0.24, 0.09, 0.24, 0.02), TRIM, [s * x * 0.93, 0.31, 0.62]), put(block(0.24, 0.09, 0.24, 0.02), TRIM, [s * x * 0.93, 1.99, 0.62])])),
  put(block(2.2, 0.2, 1.8, 0.03), TRIM, [0, 2.12, 0.02]), put(plate([[-1.14, 0], [1.14, 0], [0, 0.56]], 1.7, 0.02), STONE, [0, 2.22, 0.02]), put(plate([[-0.8, 0], [0.8, 0], [0, 0.4]], 0.05, 0.01), '#c9b98f', [0, 2.28, 0.89]),
  put(prism(0.15, 0.15, 0.06, 20), GOLD, [0, 2.43, 0.93], 1, [PI / 2, 0, 0]),
  // the cart of radishes at the side
  put(block(0.62, 0.26, 0.44, 0.02), '#a8784a', [1.32, 0.36, 0.6]), ...pair((s) => [put(prism(0.13, 0.13, 0.06, 12), DARK, [1.32 + s * 0.2, 0.13, 0.85], 1, [PI / 2, 0, 0])]),
  ...([[1.14, 0.55, 0.52], [1.38, 0.55, 0.7], [1.5, 0.54, 0.46], [1.3, 0.68, 0.58]] as const).flatMap(([x, y, z], i): G[] => [put(ball, i % 2 ? '#fff4f0' : '#f8e4ee', [x, y, z], [0.13, 0.12, 0.13]), ...[-0.4, 0.1, 0.5].map((a) => put(cone, '#5fae4a', [x + a * 0.1, y + 0.17, z], [0.03, 0.17, 0.03], [0, 0, -a]))]),
  // and the drum the lottery comes out of
  ...pair((s) => [bone(GOLD, [-1.3 + s * 0.24, 0, 0.62], [-1.3 + s * 0.2, 0.74, 0.62], 0.025, 0.025)]), put(block(0.6, 0.06, 0.34, 0.02), DARK, [-1.3, 0.05, 0.62]),
]
const drum = (): G[] => [
  put(prism(0.24, 0.24, 0.34, 8), '#6fd0e8', [0, 0, 0], 1, [0, 0, PI / 2]), ...pair((s) => [put(prism(0.27, 0.27, 0.04, 8), GOLD, [s * 0.18, 0, 0], 1, [0, 0, PI / 2])]),
  ...Array.from({ length: 5 }, (_, i) => put(ball, ['#ff6a5a', '#ffd84a', '#8fe08a', '#fff', '#c79bff'][i], [-0.12 + i * 0.06, Math.cos(i * 2.4) * 0.22, Math.sin(i * 2.4) * 0.22], 0.05)),
]
const coin = (): G[] => [
  put(prism(0.42, 0.42, 0.12, 28), '#ffc93a', [0, 0, 0], 1, [PI / 2, 0, 0]), put(prism(0.34, 0.34, 0.14, 28), '#e89a1c', [0, 0, 0], 1, [PI / 2, 0, 0]),
  ...[1, -1].flatMap((s) => { const z = s * 0.09; return [bone('#fff2c0', [-0.17, -0.17, z], [-0.17, 0.17, z], 0.035, 0.035), bone('#fff2c0', [0.17, -0.17, z], [0.17, 0.17, z], 0.035, 0.035), bone('#fff2c0', [-0.17, 0.17, z], [0, -0.04, z], 0.03, 0.03), bone('#fff2c0', [0.17, 0.17, z], [0, -0.04, z], 0.03, 0.03)] }),
]
/** the smallest bank in the world: one counter, a cart of radishes, a drum of numbers */
export default function Bank({ glow }: { glow: THREE.Material }) {
  return (
    <group position={[7.4, 0, 3]} rotation={[0, -PI / 2, 0]}>
      <Solid build={hall} rough={0.7} />
      <mesh position={[0, 1.86, 0.32]} material={glow}><boxGeometry args={[1.05, 0.04, 0.05]} /></mesh>
      <Spin f={(g, t) => { g.position.set(0, 3.18 + Math.sin(t * 1.6) * 0.05, 0.1); g.rotation.y = t * 0.8 }}><Solid build={coin} rough={0.35} /></Spin>
      <Spin f={(g, t) => { g.position.set(-1.3, 0.74, 0.62); g.rotation.x = t * 1.1 }}><Solid build={drum} /></Spin>
    </group>
  )
}
