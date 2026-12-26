import { l } from './cast.ts'
import type { AreaRules } from './game.ts'
import { LAND, RACE_BLOCKS } from './race.ts'

/** where you are never out of the car */
export const road: AreaRules = {
  id: 'road', name: l('对上眼就开赛的公路', 'The road where a look means a race'), half: LAND, drive: true, spawn: [-62, 12, Math.PI], blocks: RACE_BLOCKS,
  nofly: [{ x: 0, z: 0, r: 200 }],
  spots: [
    { id: 'home', x: -52, z: 9, r: 3, h: 3.4, name: l('开回飞船', 'Drive back to the ship'), act: { go: 'ship' } },
    { id: 'garage', x: -42, z: 11, r: 2.6, h: 3.4, name: l('车库：换一辆', 'Garage: another car'), act: { swap: true } },
  ],
}
