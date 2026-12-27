import type { AreaId, View } from './game.ts'
import { AREAS } from './areas/rules.ts'

/**
 * Straight to a place: /secret-base?go=game, ?go=city, ?go=city.light (a thing on a map),
 * with &view=first | third | classic if wanted.
 */
export type Link = { area: AreaId; spot?: string; open?: 'use' | 'phone' | 'map'; view?: View }
const NAMES: Record<string, Omit<Link, 'view'>> = {
  game: { area: 'ship', spot: 'play', open: 'use' },
  map: { area: 'ship', open: 'map' },
  phone: { area: 'ship', open: 'phone' },
  island: { area: 'isle' },
  heroes: { area: 'city' },
  飞船: { area: 'ship' },
  小岛: { area: 'isle' },
  牌桌: { area: 'cards' },
  伙伴: { area: 'pets' },
  码头: { area: 'quay' },
  竞技场: { area: 'arena' },
  大厅: { area: 'arena' },
  竞技大厅: { area: 'arena' },
  front: { area: 'arena' },
  拓荒星: { area: 'planet' },
  wardrobe: { area: 'room' },
  更衣室: { area: 'room' },
  英雄: { area: 'city' },
  yellow: { area: 'gold' },
  小镇: { area: 'gold' },
  giggle: { area: 'toys' },
  玩具岛: { area: 'toys' },
  飞机: { area: 'quay', spot: 'plane' },
  school: { area: 'peak' },
  slack: { area: 'fairy' },
  摸仙: { area: 'fairy' },
  摸仙堡: { area: 'fairy' },
  黑摸仙: { area: 'fairy', spot: 'black' },
  学府: { area: 'peak' },
  山脚: { area: 'foot' },
  farm: { area: 'farm' },
  农场: { area: 'farm' },
  体育场: { area: 'stadium' },
  枪战: { area: 'arena' },
  枪战世界: { area: 'arena' },
  运动场: { area: 'stadium' },
  宿舍: { area: 'dorm' },
  教学楼: { area: 'lesson' },
  食堂: { area: 'canteen' },
  图书馆: { area: 'library' },
  工作室: { area: 'studio' },
  体育馆: { area: 'gym' },
  活动中心: { area: 'club' },
  实验楼: { area: 'bench' },
  商业街: { area: 'mall' },
  行政楼: { area: 'desk' },
  校医院: { area: 'clinic' },
  打字: { area: 'studio', spot: 'keys' },
  机房: { area: 'lesson', spot: 'master' },
  神秘宿舍: { area: 'b117' },
  城堡: { area: 'castle' },
  帽子屋: { area: 'hat' },
  大帐: { area: 'tent' },
  咖啡店: { area: 'cafe' },
  外公车库: { area: 'lab' },
  辛家: { area: 'couch' },
  恶搞之家: { area: 'den' },
  反面: { area: 'dark' },
  陀螺: { area: 'street' },
  小卖部: { area: 'street' },
  横版: { area: 'side' },
  海底: { area: 'deep' },
  龙门: { area: 'deep' },
  赛车: { area: 'road' },
  公路: { area: 'road' },
  '501': { area: 'dorm', spot: 'crate' },
  '502': { area: 'dorm', spot: 'net502' },
  '503': { area: 'dorm', spot: 'cans503' },
  '505': { area: 'dorm', spot: 'owl' },
}
Object.assign(NAMES, { arcade: NAMES.game, 游戏机: NAMES.game, 手机: NAMES.phone, 星图: NAMES.map })

export function readLink(search: string): Link | null {
  const q = new URLSearchParams(search)
  const go = q.get('go')?.trim().toLowerCase()
  if (!go) return null
  const v = q.get('view')
  const view = v === 'first' || v === 'third' || v === 'classic' ? v : undefined
  if (Object.hasOwn(NAMES, go)) return { ...NAMES[go], view }
  const [a, spot] = go.split('.')
  if (!Object.hasOwn(AREAS, a)) return null
  const area = a as AreaId
  return { area, spot: AREAS[area].spots.find((s) => s.id.toLowerCase() === spot)?.id, view }
}
/** the address of where you are, near something or not */
export const linkTo = (area: AreaId, spot?: string) => `${location.origin}${location.pathname}?go=${area}${spot ? `.${spot}` : ''}`
