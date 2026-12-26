import type { Block, Spot } from '../game.ts'
import { type ModeId, MODES } from './modes.ts'
import { BELL, COVER, HALL, STANDS, TOYS } from './toys.ts'

/** The hall south of the storm: four gates to the matches along its north wall, joke weapons down both sides, and a bell */
export const NORTH = HALL.z - HALL.d
export const GATES: [ModeId, number, number][] = [['hero', -11.2, NORTH + 1.5], ['team', -5.4, NORTH + 1.5], ['rounds', 5.4, NORTH + 1.5], ['royale', 11.2, NORTH + 1.5]]
/** the storm, a way through, and the hall */
export const inArena = (x: number, z: number, pad: number) => {
  if (Math.hypot(x, z) < 12.4 - pad) return true
  if (Math.abs(x) < HALL.w - pad && Math.abs(z - HALL.z) < HALL.d - pad) return true
  return Math.abs(x) < HALL.door - pad && z > 11 && z < NORTH + 1
}
const [bx, bz] = BELL
/** the round table with the pot on it */
export const POT: [number, number] = [4.2, 32]
/** and the tub with a raft in it, on the other side */
export const TUB: [number, number] = [-4.2, 32]
/** the valley under glass, the little kitchen, and a chest freezer that goes down a long way */
export const VALE: [number, number] = [-9.4, 31.4]
export const COOK: [number, number] = [9.4, 31.4]
export const CHILL: [number, number] = [13.2, 33.6]
export const hallBlocks: Block[] = [
  { x: VALE[0], z: VALE[1], w: 2.4, d: 1.4 }, { x: COOK[0], z: COOK[1], w: 2.4, d: 1.4 }, { x: CHILL[0], z: CHILL[1], w: 1.7, d: 1.1 },
  ...GATES.flatMap(([, x, z]) => [{ x: x - 1.75, z: z - 0.7, w: 0.6, d: 0.6 }, { x: x + 1.75, z: z - 0.7, w: 0.6, d: 0.6 }]),
  ...COVER.map(([x, z]) => ({ x, z, w: 2.2, d: 0.8 })), { x: bx, z: bz, r: 0.4 }, { x: POT[0], z: POT[1], r: 0.95 }, { x: TUB[0], z: TUB[1], r: 0.95 },
]
export const hallSpots: Spot[] = [
  ...GATES.map(([id, x, z]) => ({ id: `war-${id}`, x, z: z + 0.5, r: 1.15, h: 2.6, name: MODES[id].name, act: { war: id } })),
  // you see them turning there; no need for a sign over each
  ...STANDS.map(({ id, x, z }): Spot => ({ id: `toy-${id}`, x: x - Math.sign(x) * 0.7, z, r: 1.05, h: 2, quiet: true, name: id === 'box' ? { zh: '开盲盒：随机一把', en: 'Blind box: any one of them' } : { zh: `拿起${TOYS[id].name.zh}`, en: `Pick up: ${TOYS[id].name.en}` }, act: { toy: id }, at: { x, z, w: 0.6, d: 0.6, h: 1.6 } })),
  { id: 'bell', x: bx, z: bz + 1, r: 0.9, h: 2.5, name: { zh: '敲钟：叫小怪出来 / 收工', en: 'The bell: bring them on, or call it off' }, act: { bell: true }, at: { x: bx, z: bz, w: 0.4, d: 0.4, h: 2.2 } },
  { id: 'auto', x: TUB[0], z: TUB[1] + 0.95, r: 2.3, h: 2, name: { zh: '鱼池桌：开一局《摸鱼之弈》（自走棋）', en: 'The pond table: Pond Tactics' }, at: { x: TUB[0], z: TUB[1], w: 0.9, d: 0.9, h: 1.3 }, act: { table: 'auto' } },
  { id: 'rift', x: VALE[0], z: VALE[1] - 1.1, r: 2.1, h: 2, name: { zh: '沙盘：开一局《峡谷摸鱼》（推塔）', en: 'The model valley: Slacking in the Valley (towers)' }, at: { x: VALE[0], z: VALE[1], w: 1.2, d: 0.8, h: 1.3 }, act: { table: 'rift' } },
  { id: 'kitchen', x: COOK[0], z: COOK[1] - 1.1, r: 2.1, h: 2, name: { zh: '备菜台：开一局《后厨战争》（即时战略）', en: 'The prep table: Kitchen Wars (strategy)' }, at: { x: COOK[0], z: COOK[1], w: 1.2, d: 0.8, h: 1.3 }, act: { table: 'kitchen' } },
  { id: 'cellar', x: CHILL[0] - 0.3, z: CHILL[1] - 1, r: 1.5, h: 2, name: { zh: '开着的冰柜：下《冰柜地窖》（刷装备）', en: 'The open freezer: Under the Freezer (loot)' }, at: { x: CHILL[0], z: CHILL[1], w: 0.9, d: 0.6, h: 1.4 }, act: { table: 'cellar' } },
  { id: 'emblem', x: POT[0], z: POT[1] + 0.95, r: 2.3, h: 2, name: { zh: '火锅桌：开一局《火锅纹章》', en: 'The hotpot table: The Hotpot Crest' }, at: { x: POT[0], z: POT[1], w: 0.9, d: 0.9, h: 1.3 }, act: { table: 'emblem' } },
]
