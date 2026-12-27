import { l } from './cast.ts'
import type { AreaRules, Spot } from './game.ts'
import { offRoad, RACE_BLOCKS, WIDE } from './race.ts'
import { REACH, TOWN_SPOTS } from './town.ts'

const { old, town } = REACH
/** the loops on top, the town below, joined along the whole of the narrower one */
const within = (x: number, z: number, pad: number) => (z > old.z0 + pad && z < old.z1 && Math.abs(x) < old.x - pad) || (z > town.z0 + (Math.abs(x) < old.x - pad ? 0 : pad) && z < town.z1 - pad && Math.abs(x) < town.x - pad)
/** two loops, and a town at the bottom of them; in the car, until you get out of it */
export const road: AreaRules = {
  id: 'road', name: l('对上眼就开赛的公路', 'The road where a look means a race'), half: [town.x, town.z1], north: -old.z0, within, drive: true, spawn: [-62, 12, Math.PI], blocks: RACE_BLOCKS,
  nofly: [{ x: 0, z: 0, r: 400 }],
  spots: [
    { id: 'home', x: -52, z: 9, r: 3, h: 3.4, name: l('开回飞船', 'Drive back to the ship'), act: { go: 'ship' } },
    { id: 'garage', x: -42, z: 11, r: 2.6, h: 3.4, name: l('车库：换一辆', 'Garage: another car'), act: { swap: true } },
    ...TOWN_SPOTS,
  ],
}
/** where the car stands while you are out of it */
export const CAR_SPOT: Spot = { id: 'car', x: 0, z: 0, r: 2.6, h: 2.6, name: l('上车', 'Get in'), act: { board: true }, at: { x: 0, z: 0, w: 1.1, d: 1.7, h: 1.6 } }
/** the same place on foot */
export const stroll: AreaRules = { ...road, drive: undefined, spots: [CAR_SPOT, ...road.spots.filter((s) => s.id !== 'garage')] }
/** a bit of ground to step out onto, beside the car rather than in the road if there is a choice */
export function kerb(x: number, z: number, yaw: number): [number, number] | null {
  let best: [number, number] | null = null
  let most = -Infinity
  for (let i = 0; i < 16; i++) {
    const a = yaw + Math.PI / 2 + (i * Math.PI) / 8
    const [u, v] = [x + Math.sin(a) * 2, z + Math.cos(a) * 2]
    if (!within(u, v, 0.4) || RACE_BLOCKS.some((b) => ('r' in b ? Math.hypot(u - b.x, v - b.z) < b.r + 0.4 : Math.abs(u - b.x) < b.w / 2 + 0.4 && Math.abs(v - b.z) < b.d / 2 + 0.4))) continue
    const good = Math.min(offRoad(u, v), WIDE) - (i % 8 ? 0.5 : 0)
    if (good > most) [best, most] = [[u, v], good]
  }
  return best
}
