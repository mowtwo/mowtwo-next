import type { AreaRules } from '../game.ts'
import { BOXES, HALF } from './ground.ts'

/** the paint yard, as a place on the star map. The match has its own rules; this is only where it stands */
export const front: AreaRules = {
  id: 'front', name: { zh: '彩弹战场', en: 'The paint yard' }, half: HALF, spawn: [-16, 0, Math.PI / 2],
  blocks: BOXES.map(({ x, z, w, d }) => ({ x, z, w, d })),
  spots: [{ id: 'home', x: -16.4, z: 2.4, r: 0.8, h: 2, name: { zh: '回飞船', en: 'Back to the ship' }, act: { go: 'ship' } }],
}
