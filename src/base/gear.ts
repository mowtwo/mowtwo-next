import type { L } from '../i18n/types.ts'

/** What the people behind the words bring along: something to ride, or something to do. */
export const VEHICLES = ['forme', 'sedan', 'ev', 'bike', 'tank', 'share'] as const
export type Vehicle = (typeof VEHICLES)[number]
export const GEAR_IDS = [...VEHICLES, 'gate', 'jets', 'hook', 'sack', 'bed', 'deck'] as const
export type GearId = (typeof GEAR_IDS)[number]
export const isVehicle = (x: unknown): x is Vehicle => (VEHICLES as readonly unknown[]).includes(x)
/** how high you sit, and times walking speed */
export const RIDE: Record<Vehicle, { seat: number; quick: number; size: number }> = {
  forme: { seat: 0.2, quick: 2.5, size: 0.7 }, sedan: { seat: 0.16, quick: 2.3, size: 0.7 }, ev: { seat: 0.16, quick: 2.4, size: 0.7 }, bike: { seat: 0.36, quick: 2.6, size: 0.95 }, tank: { seat: 0.34, quick: 1.5, size: 1 }, share: { seat: 0.34, quick: 2, size: 0.95 },
}
const CAR = 'M3 15v-3l3-1 2-4h8l3 4 2 1v3M3 15h18M7 18a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3M17 18a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3'
export const GEAR: Record<GearId, { name: L; say: L; d: string; color: string }> = {
  forme: { name: { en: 'The lotus car', zh: '莲花牌 SUV「给我」' }, say: { en: 'For whom? For me.', zh: '这车叫什么？叫「给我」。给谁？给我。' }, d: CAR, color: '#ffd83a' },
  sedan: { name: { en: 'The lucky star saloon', zh: '吉星高照牌轿车' }, say: { en: 'Barbell in the boot. The back end hangs low.', zh: '后备箱放着杠铃，车屁股有点沉。' }, d: CAR, color: '#8ab8e8' },
  ev: { name: { en: 'Duck brother electric', zh: '比鸭弟电车' }, say: { en: 'Fully charged. It quacks when it reverses.', zh: '电已充满。倒车的时候会嘎嘎叫。' }, d: CAR, color: '#5ae0c8' },
  bike: { name: { en: 'The patrol bike', zh: '警务铁骑' }, say: { en: 'Helmet on? Then off we go.', zh: '头盔戴好了吗？戴好就出发。' }, d: 'M6 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 15l4-5h5l3 5M10 10 8 7H6M15 10l-1-4h3', color: '#6af08a' },
  tank: { name: { en: 'A tank, desk size', zh: '桌子那么大的坦克' }, say: { en: 'It has right of way. Ask anybody.', zh: '它有优先通行权，不信你问别人。' }, d: 'M4 17h16l1-3H3ZM7 14v-3h8v3M15 12h6M6 20h12', color: '#a8c06a' },
  share: { name: { en: 'A bicycle for hire', zh: '共享单车' }, say: { en: 'Scan, click, off you go. The one that still has a saddle', zh: '扫码成功，骑走吧！这辆居然还有坐垫' }, d: 'M6 18a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M18 18a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M6 14.500 9 8h7l2 6.500M9 8l3.500 6.500L16 8M8 6.500h3M16 8l-.500-3H18', color: '#5ad0ff' },
  deck: { name: { en: 'A pack of cards', zh: '随身牌局' }, say: { en: 'Sit down, landlord', zh: '地主，坐' }, d: 'M9 5h9v14H9ZM9 7 5 8.500 8.500 19M13.500 9l2 3-2 3-2-3Z', color: '#ffb0a0' },
  gate: { name: { en: 'The pass to everywhere', zh: '万能传送器' }, say: { en: 'Any place there is, including the ones with no address', zh: '哪儿都能去，包括没有地址的地方' }, d: 'M12 3a5 9 0 1 0 0 18 5 9 0 0 0 0-18M12 8v8M9.500 12h5', color: '#5fe6ff' },
  jets: { name: { en: 'Rocket suit', zh: '火箭喷气甲' }, say: { en: 'Justice will— and down again', zh: '正义从天……哎，掉下来了' }, d: 'M9 3h6v9H9ZM7 6v5M17 6v5M10 12l-1 4M14 12l1 4M10 18l-.500 3M14 18l.500 3', color: '#ffb84a' },
  hook: { name: { en: 'Grappling claw', zh: '猫爪钩索' }, say: { en: 'Got it!', zh: '抓住了，喵！' }, d: 'M4 20 14 10M14 10l-1-5M14 10l5 1M14 10l5-5', color: '#ff9a5a' },
  sack: { name: { en: 'The bag with no bottom', zh: '无底背包' }, say: { en: 'There is always room for one more', zh: '再塞一个也塞得下' }, d: 'M7 10a5 5 0 0 1 10 0v10H7ZM9.500 5V4a2.500 2.500 0 0 1 5 0v1M9 15c1.500-2 4.500 2 6 0s-4.500-2-6 0', color: '#c8a8ff' },
  bed: { name: { en: 'A bed, right here', zh: '随地一张床' }, say: { en: 'Zzz…', zh: 'Zzz……' }, d: 'M3 18V8M3 15h18v3M21 15v-2a3 3 0 0 0-3-3h-8v5M6.500 13a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3', color: '#a8c8ff' },
}
