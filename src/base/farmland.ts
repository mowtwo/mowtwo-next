import type { L } from '../i18n/types.ts'
import { MATES, PLOTS } from './farm.ts'
import type { AreaRules, Spot } from './game.ts'

/** The farm itself: three rows of six, a shop at the end of them, a shed, and a fence with neighbours behind it. */
const l = (zh: string, en: string): L => ({ zh, en })
export const FARM: [number, number] = [11.4, 8.2]
/** the front row is the one you have from the start */
export const plotAt = (i: number): [number, number] => [-8.4 + (i % 6) * 2.05, 2.7 - Math.floor(i / 6) * 2.75]
export const PLOT = 1.6
export const SHED = { x: 7.9, z: -4.9 }
export const STALL = { x: 7.6, z: 0.4 }
export const KENNEL = { x: 4.9, z: 5.2 }
export const SCARE = { x: 4.4, z: -1.6 }
const FARM_SPOTS: Spot[] = [
  { id: 'home', x: 9.7, z: 6.4, r: 0.8, h: 2.2, name: l('回小岛', 'Back to the island'), act: { go: 'isle' } },
  ...Array.from({ length: PLOTS }, (_, i): Spot => { const [x, z] = plotAt(i); return { id: `plot${i}`, x, z: z + 1.18, r: 0.3, h: 1.5, name: l('这块地', 'This bed'), act: { plot: i }, at: { x, z, w: PLOT / 2, d: PLOT / 2, h: 0.7 }, quiet: true } }),
  { id: 'seeds', x: STALL.x, z: STALL.z + 1.5, r: 0.6, h: 2.7, name: l('种子店', 'The seed stall'), act: { barn: 'seeds' }, at: { x: STALL.x, z: STALL.z, w: 1.4, d: 0.7, h: 2.3 } },
  { id: 'shed', x: SHED.x - 0.3, z: SHED.z + 2.1, r: 0.6, h: 3, name: l('仓库', 'The barn'), act: { barn: 'bins' }, at: { x: SHED.x, z: SHED.z, w: 1.8, d: 1.3, h: 2.9 } },
  { id: 'fence', x: -5, z: -5.6, r: 0.7, h: 2, name: l('翻去邻居家', 'Over the fence'), act: { barn: 'mates' }, at: { x: -5, z: -6.7, w: 1.4, d: 0.3, h: 1.5 } },
  { id: 'scare', x: SCARE.x + 0.9, z: SCARE.z + 0.4, r: 0.5, h: 2.6, name: l('稻草人', 'The scarecrow'), act: { say: [l('赶了三年麻雀，现在它们管我叫房东。', 'Three years of chasing sparrows. They call me the landlord now.'), l('地里的菜熟了不收，最先知道的不是你，是隔壁。', 'When something is ripe and nobody picks it, the first to know is not you. It is next door.')] }, at: { x: SCARE.x, z: SCARE.z, w: 0.6, d: 0.3, h: 2.2 } },
  { id: 'kennel', x: KENNEL.x, z: KENNEL.z - 1.15, r: 0.45, h: 1.6, name: l('狗窝', 'The kennel'), act: { say: [l('牌子：内有恶犬。下面一行小字：看心情。', 'BEWARE OF THE DOG. Below, smaller: depends on the day.'), l('雇它看门，在仓库里就能付钱。', 'Hire it from the barn.')] }, at: { x: KENNEL.x, z: KENNEL.z, w: 0.6, d: 0.6, h: 1.1 } },
]
export const farmland: AreaRules = {
  id: 'farm', name: l('全岛农场', 'The island farm'), half: FARM, spawn: [6, 4.2, Math.PI],
  blocks: [{ x: SHED.x, z: SHED.z, w: 3.7, d: 2.7 }, { x: STALL.x, z: STALL.z, w: 2.9, d: 1.2 }, { x: KENNEL.x, z: KENNEL.z, w: 1.2, d: 1.2 }, { x: SCARE.x, z: SCARE.z, r: 0.25 }, { x: 0, z: -6.9, w: 22.8, d: 0.5 }, { x: 10.5, z: -1.4, r: 0.5 }],
  spots: FARM_SPOTS,
}
export const neighbours = MATES.length
