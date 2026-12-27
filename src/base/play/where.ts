import type { AreaId, AreaRules } from '../game.ts'

/** where somebody has left a card table standing: x, z, and which way it is turned */
export const CARD_TABLES: Partial<Record<AreaId, [number, number, number]>> = {
  street: [4.6, 4.6, 0.3], cards: [11.3, 4.1, -0.3], canteen: [6.4, 4.2, 0.1], club: [0.4, 0.6, 0.2], dorm: [4.3, -0.2, 0.2], planet: [-6.3, -2.5, 0.5],
  isle: [-2.2, 1.2, 0.3], quay: [-4.6, 0.4, 0.2], stadium: [-4.2, 9, 0.2], pets: [-3, 2.2, 0.4], arena: [-2.6, 8.7, 0.3], city: [-2.6, 7.3, 0.2], gold: [-2.6, 15.4, 0.3],
  farm: [2.6, 6.4, 0.2], peak: [-13.2, 10.6, 0.2], lesson: [2.6, 0.4, 0.1], b117: [-0.2, -1.9, 0.1], toys: [-18.3, 6.4, 0.3],
}
export const TABLE_R = 0.62
/** a table is something to walk round, and to sit down at from any side you can get to */
export function withTables(areas: Record<AreaId, AreaRules>) {
  for (const [id, at] of Object.entries(CARD_TABLES) as [AreaId, [number, number, number]][]) {
    const a = areas[id]
    const [x, z] = at
    a.blocks.push({ x, z, r: TABLE_R * (a.size ?? 1) })
    a.spots.push({ id: 'trio', x, z: z + (id === 'dorm' ? 0.95 : 1.15 * (a.size ? 0.7 : 1)), r: a.size ? 0.55 : 0.7, h: a.size ? 1.2 : 1.9, name: { zh: '开一局三国牌', en: 'A game of Three Kingdoms cards' }, at: { x, z, w: 0.6, d: 0.6, h: 1 }, act: { table: 'trio' } })
  }
  return areas
}
