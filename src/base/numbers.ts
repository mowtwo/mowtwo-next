import type { L } from '../i18n/types.ts'
import type { FormId } from './game.ts'
import { type ArmId, ITEMS } from './items.ts'

/**
 * What the phone's keys can do. Every change has a number; a few numbers in a row do more than
 * either would alone. Found numbers are kept in the address book on this device.
 */
export const CALLS: Record<string, FormId> = { 119: 'flame', 2002: 'light', 555: 'beetle', 78: 'giant', 1010: 'sun', 1971: 'horn', 9000: 'gold', 2009: 'armor', 369: 'asura', 2008: 'fairy', 2001: 'mask' }
/** and what you can have sent: one of each, and the same number sends it back */
export const ARMS: Record<string, ArmId> = { 1977: 'saber', 190: 'halberd', 200: 'crescent', 1986: 'relic', 1962: 'hammer', 1941: 'shield', 13500: 'staff', 999: 'butcher', 2017: 'pan' }
export type Trick = 'random' | 'back' | 'cap' | 'coins' | 'night' | 'love' | 'tip' | 'five'
export const TRICKS: Record<string, { trick: Trick; name: L }> = {
  321: { trick: 'random', name: { en: 'Any change will do', zh: '随便变一个' } },
  '000': { trick: 'back', name: { en: 'Change back', zh: '解除变身' } },
  9527: { trick: 'cap', name: { en: 'A cap by express', zh: '帽子快递' } },
  8888: { trick: 'coins', name: { en: 'M2 Coin, no questions', zh: 'M2 Coin 到账' } },
  1024: { trick: 'night', name: { en: 'Day for night, retired', zh: '昼夜对调（已退休）' } },
  5201314: { trick: 'love', name: { en: 'Same here', zh: '我也是' } },
  114: { trick: 'tip', name: { en: 'Directory enquiries', zh: '查号台' } },
  12345: { trick: 'five', name: { en: 'Five in a row', zh: '五连呼叫' } },
}
export const ALL = { ...CALLS, ...TRICKS, ...ARMS }
export const armName = (n: string): L => ITEMS[ARMS[n]].name
/** one call right after another */
export const PAIRS: { first: string; then: string; to: FormId; say: L }[] = [
  { first: '119', then: '2002', to: 'gold', say: { en: 'Fire and light, both at once!', zh: '火与光，合二为一！' } },
  { first: '555', then: '1010', to: 'horn', say: { en: 'Two belts, one very big horn!', zh: '两条腰带一起响，头上长出了角！' } },
  { first: '78', then: '119', to: 'sun', say: { en: 'Light plus fire makes a sun!', zh: '光加上火，等于太阳！' } },
]
/** how long a second call to the same number makes you faster */
export const RUSH = 10
/** what directory enquiries gives away: the next one you have not found */
export const CLUES: [string, L][] = [
  ['555', { en: 'Three fives. Then the call key, firmly', zh: '三个五，然后用力按接通' }],
  ['119', { en: 'Something is on fire. You know the number', zh: '着火了该打几？打打看' }],
  ['999', { en: 'One cut, how much? Three nines. Free with every click', zh: '一刀多少？999。点击就送' }],
  ['13500', { en: 'How many catties does the Monkey King’s staff weigh? Dial that', zh: '金箍棒重多少斤？照着数字拨' }],
  ['2002', { en: 'The year the wolf learned to walk on light: 2002', zh: '狼学会踩着光走路的那一年：2002' }],
  ['9000', { en: 'How high is the reading? Over 9000', zh: '战斗力是多少？超过 9000 了' }],
  ['78', { en: 'Somebody very tall lives at number 78, far away', zh: '很远很远的 78 号，住着一个高个子' }],
  ['1010', { en: 'Ten past ten, the sun is up: 1010', zh: '十点十分，太阳正好：1010' }],
  ['2009', { en: 'Dragon, eagle, rhino, tiger, hound: the summer of 2009', zh: '龙、鹰、犀、虎、犬，在 2009 年的暑假里集合' }],
  ['369', { en: 'Fire, then wind, then thunder, then call. Look closely at the keys', zh: '先火，再风，后雷，最后接通。仔细看按键' }],
  ['190', { en: 'Tiger Cage Pass, the year 190. Three against one, and the one was fine', zh: '虎牢关，公元 190 年，三个打一个还没打赢' }],
  ['1941', { en: 'A round shield with a star, first thrown in 1941', zh: '1941 年，有人第一次把圆盾扔了出去' }],
  ['1971', { en: 'A pair of horns, first seen in 1971', zh: '有一对角，1971 年就有人见过' }],
  ['200', { en: 'The wine was warm and the year was 200', zh: '公元 200 年，有人骑马冲进去，砍完就回来了' }],
  ['1977', { en: 'A long time ago, far away: 1977', zh: '很久很久以前，在很远的银河系……其实是 1977 年' }],
  ['2017', { en: 'In 2017 everybody jumped out of a plane looking for a pan', zh: '2017 年，大家都在跳伞找一口锅' }],
  ['1986', { en: 'It is dangerous to go alone. Since 1986', zh: '一个人上路太危险了，1986 年就有人这么说' }],
  ['1962', { en: 'Thunder, in print since 1962', zh: '1962 年的漫画里就开始打雷了' }],
  ['12345', { en: 'Count to five without stopping', zh: '一口气从一数到五' }],
  ['000', { en: 'Three noughts and you are yourself again', zh: '三个零，变回自己' }],
  ['8888', { en: 'Short of M2 Coin? Four eights', zh: '缺 M2 Coin 的话，试试四个八' }],
  ['1024', { en: '1024 used to turn day into night. Ring and ask', zh: '1024 以前能对调昼夜，打过去问问它' }],
  ['9527', { en: 'A certain servant’s number brings a cap: 9527', zh: '9527，会有人送帽子来' }],
  ['5201314', { en: 'The one everybody knows by heart: 520…', zh: '有个号码大家都会背：520 开头' }],
]
export const COMBO_CLUES: L[] = [
  { en: 'In costume already? Call the same number again', zh: '已经变身了？把同一个号码再拨一次' },
  { en: 'Fire first, light straight after', zh: '先打火的号码，马上再打光的' },
  { en: 'Some numbers like company. Try two in a row', zh: '有些号码喜欢结伴，连着拨两个试试' },
]
const KEY = 'm2.base.numbers'
export function known(): string[] {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(x) ? Object.keys(ALL).filter((n) => x.includes(n)) : []
  } catch {
    return []
  }
}
export function found(n: string): string[] {
  const list = [...new Set([...known(), n])]
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // private window: remembered until the phone is put away
  }
  return list
}
