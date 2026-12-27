import { Lit, Solid, Spin } from '../areas/shared'
import type { AreaId } from '../game'
import { AREAS } from '../areas/rules'
import { block, bone, type G, pair, plate, prism, put } from '../shape'
import { CARD_TABLES } from './where'

/** A low square table, three stools, a game half played, and an egg on the floor. */
const PI = Math.PI
const build = (): G[] => [
  put(block(1, 0.08, 1, 0.03), '#8a4a2a', [0, 0.62, 0]), put(block(0.84, 0.02, 0.84, 0.008), '#2f6a4a', [0, 0.665, 0]), ...pair((s) => pair((q) => [bone('#6a3820', [s * 0.4, 0.6, q * 0.4], [s * 0.44, 0, q * 0.44], 0.045, 0.035)])), put(block(0.86, 0.06, 0.86, 0.02), '#6a3820', [0, 0.52, 0]),
  ...[[0, 0.86, 0], [-0.84, -0.2, 1], [0.84, -0.2, 2]].flatMap(([x, z, i]) => [put(prism(0.2, 0.22, 0.09, 10), ['#c8303a', '#3a6ab8', '#c89a2a'][i], [x, 0.38, z]), ...[0, 1, 2].map((k) => bone('#6a3820', [x + Math.sin(k * 2.1) * 0.1, 0.34, z + Math.cos(k * 2.1) * 0.1], [x + Math.sin(k * 2.1) * 0.19, 0, z + Math.cos(k * 2.1) * 0.19], 0.024, 0.02))]),
  // three hands face down, a pile face up
  ...[[0, 0.3, 0], [-0.3, -0.08, PI / 2], [0.3, -0.08, PI / 2]].flatMap(([x, z, r], j) => [-1, 0, 1].map((i) => put(block(0.1, 0.006, 0.145, 0.002), ['#b8403a', '#3a5a98', '#8a6a2a'][j], [x + (r ? 0 : i * 0.07), 0.682 + i * 0.003, z + (r ? i * 0.07 : 0)], 1, [0, r + i * -0.14, 0]))),
  ...[0.2, -0.5, 0.9].map((r, i) => put(block(0.1, 0.006, 0.145, 0.002), '#fdf3da', [i * 0.03 - 0.03, 0.682 + i * 0.006, -0.02], 1, [0, r, 0])), put(prism(0.05, 0.04, 0.07, 8), '#e8e4da', [-0.36, 0.71, 0.32]), put(prism(0.05, 0.04, 0.07, 8), '#e8e4da', [0.35, 0.71, -0.36]),
  // it was a shooting game after all
  put(prism(0.14, 0.17, 0.012, 7), '#fffdf4', [0.62, 0.008, 0.66]), put(prism(0.055, 0.075, 0.035, 8), '#ffb81a', [0.6, 0.02, 0.66]),
]
export function CardTable({ area }: { area: AreaId }) {
  const [x, z, yaw] = CARD_TABLES[area]!
  const [ox, oy, oz] = AREAS[area].origin ?? [0, 0, 0]
  return (
    <group position={[ox + x, oy, oz + z]} rotation={[0, yaw, 0]} scale={AREAS[area].size ?? 1}>
      <Solid rough={0.7} build={build} />
      <Spin f={(g, t) => { g.position.y = 1.18 + Math.sin(t * 1.7) * 0.05; g.rotation.y = t * 0.9 }}>
        <Solid rough={0.5} build={() => [put(block(0.26, 0.37, 0.018, 0.006), '#fdf3da')]} />
        <Lit color={[2.6, 0.7, 0.4]} build={() => pair((s) => [put(plate([[0, 0.1], [0.07, 0], [0, -0.1], [-0.07, 0]], 0.004, 0.002), '#fff', [0, 0, s * 0.014])])} />
      </Spin>
    </group>
  )
}
