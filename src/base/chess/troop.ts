import type { L } from '../../i18n/types.ts'
import { CHANGES, FAMOUS, type FormId, HEROES, type HeroId } from '../game.ts'
import type { Guest, GuestId } from '../guests.ts'
import { type Hue, kitFor, KITS, type Move } from '../kits.ts'
import { FORM_NAMES, PEOPLE } from '../people.ts'
import { SHAPES } from '../shapes.ts'
import { type Style, styleOf } from '../sign.ts'

/**
 * Everybody there is, as a piece on a board. Nothing here has to be written for somebody new: what
 * they are is read off the one big move they already have. The tables below only add flavour.
 */
export type Famous = (typeof FAMOUS)[number]
export type Who = HeroId | GuestId | Famous
export type Body = Who | FormId
export type Role = 'blade' | 'guard' | 'shooter' | 'mage'
export type Kin = 'can' | 'change' | 'heat' | 'card' | 'spook' | 'trek' | 'cosmos' | 'pal'
export type Troop = { id: Who; name: L; color: string; cost: number; role: Role; kin: Kin[]; style: Style; hue: Hue; ult: Move; /** what they turn into, and which shape of it */ form: FormId | null; mode: number }
const l = (zh: string, en: string): L => ({ zh, en })
const ROLE: Record<Style, Role> = { rush: 'blade', kick: 'blade', ride: 'guard', giant: 'guard', ball: 'shooter', beam: 'shooter', rain: 'mage' }
const COST: Partial<Record<Who, number>> = {
  tin: 1, mole: 1, elf: 1, nova: 1, carton: 1, cube: 1, frog: 1, sheet: 2, boy: 2, goggles: 2, catcher: 2, jumper: 2, doc: 2,
  duel: 3, pioneer: 3, tails: 3, sword: 3, scout: 3, sage: 4, biker: 4, gears: 4, drake: 4, gold: 5, moon: 5, mask: 5,
}
const KINS: Partial<Record<Who, Kin[]>> = {
  tin: ['can'], carton: ['can'], cube: ['can', 'trek'], pioneer: ['can', 'trek'], doc: ['can', 'cosmos'], mole: ['trek'], jumper: ['trek'], sword: ['trek'], elf: ['spook'], sheet: ['spook'], frog: ['spook'], boy: ['spook', 'trek'],
  nova: ['cosmos'], scout: ['cosmos', 'change'], goggles: ['change', 'heat'], biker: ['change'], gold: ['change', 'heat'], mask: ['change', 'spook'], tails: ['heat'], gears: ['heat', 'trek'], moon: ['heat', 'spook'], drake: ['heat'], duel: ['card'], sage: ['card'], catcher: ['card'],
}
/** somebody nobody has thought about yet falls in with whoever they are built like */
const BUILT: Record<'tin' | 'mole' | 'elf' | 'nova', Kin> = { tin: 'can', mole: 'trek', elf: 'spook', nova: 'cosmos' }
export function troopOf(id: Who, guest?: Guest): Troop {
  const own = id in PEOPLE ? PEOPLE[id as HeroId] : null
  const star = (FAMOUS as readonly string[]).includes(id) ? (id as Famous) : null
  // the famous go on to the last of their own shapes
  const mode = star ? SHAPES[star].length - 1 : 0
  const form = star ? (mode ? star : null) : own?.form ?? null
  const ult = KITS[kitFor((own ? id : 'tin') as HeroId, star, own || star ? null : (id as GuestId))].ult
  const style = styleOf(ult)
  return {
    id, name: own?.name ?? (star && FORM_NAMES[star]) ?? guest?.name ?? l('一位朋友', 'A friend'), color: own?.color ?? (star && TINT[star]) ?? '#ffe27a', cost: COST[id] ?? (form ? 4 : own ? 2 : 3), role: ROLE[style], kin: KINS[id] ?? (own ? [BUILT[own.kit], ...(form ? ['change' as const] : [])] : ['pal']),
    style, hue: ult.hue ?? 'gold', ult, form, mode,
  }
}
const TINT: Record<Famous, string> = { mask: '#ff8a2c', drake: '#8fd8f0', tails: '#ff8a1e', gears: '#ffcf4a', gold: '#ff8a2a', moon: '#c8283c' }
export const bigOf = (form: FormId, mode = 0) => KITS[kitFor('tin', form, null, mode)].ult
/** everybody, and those of your friends whose word you know */
export const cast = (friends: Guest[] = []): Troop[] => [...[...HEROES, ...FAMOUS].map((h) => troopOf(h)), ...friends.map((g) => troopOf(g.id, g))]
export const isForm = (b: Body): b is FormId => (CHANGES as readonly string[]).includes(b)
export const HUE: Record<Hue, string> = { gold: '#ffc83a', blue: '#5ab4ff', fire: '#ff7a3a', violet: '#b87aff', green: '#6ae07a', white: '#eef4ff', red: '#ff5a5a' }
export const ROLES: Record<Role, { name: L; d: string }> = {
  blade: { name: l('剑客', 'Blade'), d: 'M5 19 17 5l2 2L7 19ZM6 14l5 5' }, guard: { name: l('重装', 'Guard'), d: 'M12 3l7 3v6c0 5-4 8-7 9-3-1-7-4-7-9V6Z' },
  shooter: { name: l('射手', 'Shooter'), d: 'M12 3v5M12 16v5M3 12h5M16 12h5M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10Z' }, mage: { name: l('法师', 'Mage'), d: 'M12 3l2 6 6 2-6 2-2 8-2-8-6-2 6-2Z' },
}
export const KIN: Record<Kin, { name: L; d: string }> = {
  can: { name: l('铁罐头', 'Tins'), d: 'M6 6h12v13H6ZM6 9h12M9 13h.1M15 13h.1' }, change: { name: l('会变身', 'Changers'), d: 'M4 9h13l-3-3M20 15H7l3 3' }, heat: { name: l('热血', 'Hot blood'), d: 'M12 3c4 4 6 7 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 1 2 2 3 3 3 0-3 0-6 1-9Z' },
  card: { name: l('牌佬', 'Card folk'), d: 'M5 6l9-2 3 14-9 2ZM11 10v4' }, spook: { name: l('怪谈', 'Tall tales'), d: 'M6 20V10a6 6 0 0 1 12 0v10l-3-2-3 2-3-2ZM10 11h.1M14 11h.1' }, trek: { name: l('跑图', 'Explorers'), d: 'M4 19l5-12 4 7 2-4 5 9Z' },
  cosmos: { name: l('宇宙', 'Cosmos'), d: 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8ZM3 15c4 2 14-2 18-6' }, pal: { name: l('老友', 'Old friends'), d: 'M8 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6ZM16 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6ZM3 19c0-4 10-4 10 0M13 16c2-2 8-1 8 3' },
}
/** the same numbers every time for the same seed */
export function dice(seed: number) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
export const pick = <T,>(xs: readonly T[], r: () => number): T => xs[Math.floor(r() * xs.length)]
export const shuffled = <T,>(xs: readonly T[], r: () => number): T[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
