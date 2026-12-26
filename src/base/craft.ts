import type { L } from '../i18n/types.ts'
import { roomOf, type ItemId, take } from './items.ts'
import type { Life } from './life.ts'

/**
 * The workbench: nine squares, and nobody minds which goes where. Whatever is closest to what you
 * put in is what comes out; two of anything is already enough to make something.
 */
export const STUFF_IDS = ['clay', 'resin', 'crystal', 'scrap', 'fossil'] as const
export type StuffId = (typeof STUFF_IDS)[number]
export type MatId = StuffId | 'ore' | 'shell'
export const MATS: Record<MatId, { name: L; color: string; d: string }> = {
  shell: { name: { en: 'Shell', zh: '贝壳' }, color: '#ffd0c0', d: 'M12 20C5 18 3 11 6 6c2 2 3 2 6-2 3 4 4 4 6 2 3 5 1 12-6 14ZM12 20V6M12 20 7.500 9M12 20l4.500-11' },
  clay: { name: { en: 'Clay', zh: '陶土' }, color: '#ff9a6a', d: 'M4 17c0-4 3-4 4-7s6-4 8 0 4 3 4 7ZM8 13h3M13 10h2' },
  ore: { name: { en: 'Ore', zh: '矿石' }, color: '#8ff0c8', d: 'M5 14l3-7 6-2 5 6-2 7-8 1ZM8 7l4 6 7-2M12 13l-3 6' },
  resin: { name: { en: 'Resin', zh: '树脂' }, color: '#ffd84a', d: 'M12 3c4 6 6 8 6 12a6 6 0 0 1-12 0c0-4 2-6 6-12ZM9 15a3 3 0 0 0 3 3' },
  crystal: { name: { en: 'Crystal', zh: '晶体' }, color: '#c89aff', d: 'M12 3l5 6-5 12L7 9ZM7 9h10M12 3v18' },
  scrap: { name: { en: 'Scrap', zh: '废铁' }, color: '#c0ccd8', d: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 4v4M12 16v4M4 12h4M16 12h4M6.500 6.500l2.500 2.500M15 15l2.500 2.500M17.500 6.500 15 9M9 15l-2.500 2.500' },
  fossil: { name: { en: 'Fossil', zh: '化石' }, color: '#f4e8cc', d: 'M12 12a2 2 0 1 1 2 2 4 4 0 1 1 1-7 6 6 0 1 1-8 9' },
}
export const MAT_IDS = Object.keys(MATS) as MatId[]
export const have = (life: Life, m: MatId): number => (m === 'shell' ? life.shells : m === 'ore' ? life.ore : (life.stuff[m] ?? 0))
export const add = (life: Life, m: MatId, n = 1): Life => (m === 'shell' ? { ...life, shells: Math.max(0, life.shells + n) } : m === 'ore' ? { ...life, ore: Math.max(0, life.ore + n) } : { ...life, stuff: { ...life.stuff, [m]: Math.max(0, Math.min(99, (life.stuff[m] ?? 0) + n)) } })

/** what each thing is mostly made of. A hint, not an order */
export const WISH: Partial<Record<ItemId, Partial<Record<MatId, number>>>> = {
  block: { clay: 4 },
  horn: { shell: 3, resin: 1 },
  lantern: { crystal: 1, resin: 2 },
  mallet: { scrap: 2, ore: 2 },
  pick: { clay: 2, scrap: 1 },
  gun: { crystal: 2, scrap: 2 },
  copter: { scrap: 3, resin: 1 },
  door: { ore: 2, resin: 2 },
  stone: { ore: 2, crystal: 1 },
  bolt: { crystal: 2, ore: 1 },
  peach: { resin: 3 },
  void: { crystal: 3 },
  cane: { fossil: 2, resin: 1 },
  fan: { fossil: 2, shell: 1 },
  disc: { scrap: 2, crystal: 1, fossil: 1 },
  blue: { shell: 2, crystal: 1 },
}
export const LEAST = 2
export type Guess = { id: ItemId; /** 0 … 1 */ sure: number }
/** the nearest thing you do not have yet; the amounts hardly matter, the mixture does */
export function guess(life: Life, laid: MatId[]): Guess | null {
  if (laid.length < LEAST) return null
  const n: Partial<Record<MatId, number>> = {}
  for (const m of laid) n[m] = (n[m] ?? 0) + 1
  const len = (v: Partial<Record<MatId, number>>) => Math.hypot(...Object.values(v))
  let best: Guess | null = null
  for (const [id, wish] of Object.entries(WISH) as [ItemId, Partial<Record<MatId, number>>][]) {
    if (life.bag.includes(id)) continue
    const sure = MAT_IDS.reduce((s, m) => s + (n[m] ?? 0) * (wish[m] ?? 0), 0) / (len(n) * len(wish))
    if (sure > 0.05 && (!best || sure > best.sure + 1e-9)) best = { id, sure }
  }
  return best
}
/** used up either way; if there is nothing left to make, it is worth a few shells */
export function build(life: Life, laid: MatId[]): { life: Life; got: ItemId | null } | null {
  if (laid.length < LEAST || life.bag.length >= roomOf(life)) return null
  let l = life
  for (const m of laid) { if (have(l, m) < 1) return null; l = add(l, m, -1) }
  const g = guess(life, laid)
  return g ? { life: take(l, g.id), got: g.id } : { life: add(l, 'shell', laid.length * 2), got: null }
}
export const cleanStuff = (x: unknown): Partial<Record<StuffId, number>> => {
  const o = (typeof x === 'object' && x ? x : {}) as Record<string, unknown>
  return Object.fromEntries(STUFF_IDS.flatMap((s) => { const v = o[s]; return typeof v === 'number' && v >= 1 && v < 1e6 ? [[s, Math.min(99, Math.floor(v))]] : [] }))
}
/** things the hose brings up that are of no use to anybody */
export const JUNK: L[] = [
  { en: 'One sock. Left foot', zh: '吸到一只袜子，左脚的' },
  { en: 'Half a treasure map. The other half is under your feet', zh: '吸到半张藏宝图，另外半张在你脚底下' },
  { en: 'A remote control. No television was ever found', zh: '吸到一个遥控器，电视至今没找到' },
  { en: 'Somebody’s winter nuts. Put them back', zh: '吸到别人过冬的松果，快放回去' },
  { en: 'A sign: “Do not dig here”', zh: '吸到一块牌子：「此处禁止挖掘」' },
  { en: 'The keys you lost three years ago', zh: '吸到你三年前丢的那把钥匙' },
  { en: 'A cartridge about a film. Bury it again', zh: '吸到一盘电影改编的游戏卡带，赶紧埋回去' },
  { en: 'Three hundred identical swords', zh: '吸到一把一模一样的铁剑，第三百把' },
]
