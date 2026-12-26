import type { L } from '../i18n/types.ts'
import { type FormId, type PetId, PETS } from './game.ts'

/** The partner pack: up to six friends, each resting in a thing of its own. Pure rules. */
export const PACK = 6
export type Carrier = 'ball' | 'capsule' | 'card'
/** where you sit on a grown one: height of the back, how far forward, how much it grows under you */
export type Saddle = { h: number; z: number; size: number; /** leans forward this much under you */ lean?: number; flies?: true }
type Pal = { name: L; say: L; in: Carrier; color: string; from: 'isle' | 'pets' | 'cards'; ride?: Saddle }
export const PALS: Record<PetId, Pal> = {
  leaf: { name: { en: 'Sprout', zh: '小芽' }, say: { en: 'Turns its leaf to the sun, and you with it.', zh: '叶子朝着太阳转，顺便把你也转过去。' }, in: 'ball', color: '#7cc458', from: 'isle' },
  ember: { name: { en: 'Ember', zh: '小火苗' }, say: { en: 'Sleeps warm. Do not lend it paper.', zh: '抱着睡很暖和，就是别借它本子。' }, in: 'ball', color: '#f0713a', from: 'isle' },
  drop: { name: { en: 'Drop', zh: '小水滴' }, say: { en: 'Rains on you, but fondly.', zh: '它喷你一脸水，是喜欢你。' }, in: 'ball', color: '#4fa8e8', from: 'isle' },
  fox: { name: { en: 'Bushy-tailed fox', zh: '绒尾狐' }, say: { en: 'Has not decided what to be when it grows up.', zh: '长大想当什么，它还没想好。' }, in: 'ball', color: '#d08a4a', from: 'pets', ride: { h: 0.74, z: -0.1, size: 1.5 } },
  dino: { name: { en: 'Small dinosaur', zh: '小恐龙' }, say: { en: 'Always hungry, always first to run ahead.', zh: '永远喊饿，也永远冲在最前面。' }, in: 'capsule', color: '#f09a38', from: 'pets' },
  volt: { name: { en: 'Storm sprite', zh: '雷冠精灵' }, say: { en: 'Your hair will stand up. That is a greeting.', zh: '你头发竖起来了，那是它在打招呼。' }, in: 'capsule', color: '#ffc928', from: 'pets' },
  lumi: { name: { en: 'Star-tailed cub', zh: '星尾兽' }, say: { en: 'The star on its tail is a night light.', zh: '尾巴上那颗星，晚上能当小夜灯。' }, in: 'capsule', color: '#5f95f0', from: 'pets', ride: { h: 0.78, z: -0.1, size: 1.45 } },
  tiger: { name: { en: 'Little swordtiger', zh: '小剑虎' }, say: { en: 'Practises one stroke, a thousand times a day.', zh: '一天练一千遍，练的都是同一招。' }, in: 'capsule', color: '#e8963a', from: 'pets' },
  orbit: { name: { en: 'Ringed star', zh: '环星' }, say: { en: 'Goes round you. You are the planet now.', zh: '绕着你转，你现在是行星了。' }, in: 'capsule', color: '#ffd766', from: 'pets' },
  wyrm: { name: { en: 'White dragon', zh: '白龙' }, say: { en: 'Only three of it were ever printed. This is the fourth.', zh: '据说全世界只印了三张，这是第四张。' }, in: 'card', color: '#9cc8ff', from: 'cards', ride: { h: 0.72, z: 0.36, size: 1.4, lean: 0.95, flies: true } },
  mage: { name: { en: 'Mage', zh: '魔法师' }, say: { en: 'Will wait a whole game face down for you.', zh: '愿意为你盖在场上，盖一整局。' }, in: 'card', color: '#b48aff', from: 'cards' },
}
/** The fox can grow up to be several things. Nobody says which, or why. */
export const FOXES: L[] = [{ en: 'Three-tailed fox', zh: '三尾狐' }, { en: 'Dawn fox', zh: '晨光狐' }, { en: 'Night fox', zh: '夜影狐' }, { en: 'Flame fox', zh: '火焰狐' }, { en: 'Frost fox', zh: '霜雪狐' }]
export function foxFor(where: 'altar' | 'card', form: FormId | null, hour: number): number {
  if (form === 'flame') return 3
  if (form === 'light') return 4
  return where === 'card' ? 0 : hour >= 6 && hour < 18 ? 1 : 2
}
export const palName = (id: PetId, grown: PetId[], fox: number): L => (id === 'fox' && grown.includes('fox') ? FOXES[fox] : PALS[id].name)
export const isPal = (id: string): id is PetId => id in PALS
/** what a save may hold. Older ones knew only the one walking with you, and those that had grown. */
export function cleanPals(pals: unknown, pet: PetId | null, grown: PetId[]): PetId[] {
  const list = Array.isArray(pals) ? pals.filter((p, i) => PETS.includes(p) && pals.indexOf(p) === i) as PetId[] : [...grown]
  return (pet && !list.slice(0, PACK).includes(pet) ? [pet, ...list.filter((p) => p !== pet)] : list).slice(0, PACK)
}
export const join = (pals: PetId[], id: PetId): PetId[] | null => (pals.includes(id) ? pals : pals.length >= PACK ? null : [...pals, id])
/** only a grown one can carry you */
export const saddleOf = (id: PetId | null, grown: PetId[]): Saddle | null => (id && grown.includes(id) ? PALS[id].ride ?? null : null)
