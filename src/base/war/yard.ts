import type { AreaRules } from '../game.ts'
import { type ModeId, MODES } from './modes.ts'

/** The hall in front of the paint yards: nobody shoots here. Four gates, and behind each another way of playing */
export const GATES: [ModeId, number, number][] = [['hero', -9.6, -6.4], ['team', -3.2, -7.4], ['rounds', 3.2, -7.4], ['royale', 9.6, -6.4]]
export const front: AreaRules = {
  id: 'front', name: { zh: '枪战大厅', en: 'The paint hall' }, half: [14, 10], spawn: [0, 5.6, Math.PI],
  blocks: [{ x: -12.6, z: 2.6, w: 1.4, d: 6 }, { x: 12.6, z: 2.6, w: 1.4, d: 6 }, { x: 0, z: 0.4, w: 3.2, d: 1.3 }, ...GATES.flatMap(([, x, z]) => [{ x: x - 1.75, z: z - 0.7, w: 0.6, d: 0.6 }, { x: x + 1.75, z: z - 0.7, w: 0.6, d: 0.6 }])],
  spots: [
    ...GATES.map(([id, x, z]) => ({ id: `war-${id}`, x, z: z + 0.5, r: 1.15, h: 2.6, name: MODES[id].name, act: { war: id } })),
    { id: 'home', x: -6, z: 7.6, r: 0.8, h: 2, name: { zh: '回飞船', en: 'Back to the ship' }, act: { go: 'ship' } },
  ],
}
