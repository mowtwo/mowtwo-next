import type { L } from '../i18n/types.ts'

/**
 * A farm that runs by the real clock, whether you are looking or not. Buy a seed, sow it, and it goes
 * through five ages; weeds, bugs and drought come on their own and each one left alone costs part of the
 * crop. Some plants bear more than once. When they are done they wither and have to be dug out. What you
 * leave lying about, the neighbours take; what they leave lying about is yours.
 * Pure rules: nothing here knows what time it is unless it is told.
 */
export type Shape = 'root' | 'leafy' | 'blade' | 'grain' | 'stalk' | 'bush' | 'melon' | 'climb' | 'flower' | 'shroom' | 'spear' | 'spiky' | 'tree' | 'palm' | 'cactus'
/** what eating one does: quick feet, a leap, being big, being small, luck with the neighbours and the till */
export type Boon = 'fast' | 'leap' | 'big' | 'small' | 'luck'
type Row = [id: string, zh: string, en: string, shape: Shape, fruit: string, leaf: string, seasons: number, boon: Boon]
// in the order the shop lets you have them; everything about price and time follows from the place in this list
const ROWS = [
  ['radish', '白萝卜', 'radish', 'root', '#f6f0f2', '#58b850', 1, 'leap'], ['carrot', '胡萝卜', 'carrot', 'root', '#f58a2a', '#4fae4a', 1, 'fast'], ['cabbage', '大白菜', 'cabbage', 'leafy', '#f2f6dc', '#8fd06a', 1, 'big'], ['scallion', '小葱', 'spring onion', 'blade', '#f4f8ee', '#4fae4a', 1, 'small'], ['wheat', '小麦', 'wheat', 'grain', '#e8c25a', '#a8b85a', 1, 'big'],
  ['corn', '玉米', 'corn', 'stalk', '#ffd23d', '#58a83f', 1, 'leap'], ['potato', '土豆', 'potato', 'root', '#d8b07a', '#4a9a3c', 1, 'big'], ['yam', '平潭地瓜', 'island sweet potato', 'root', '#c8506a', '#5a9a3c', 1, 'big'], ['eggplant', '茄子', 'aubergine', 'bush', '#6a3aa0', '#5a9a4a', 1, 'small'], ['tomato', '番茄', 'tomato', 'bush', '#ee3a2c', '#4a9a3c', 2, 'fast'],
  ['pea', '豌豆', 'peas', 'climb', '#8fd84a', '#4fae4a', 1, 'leap'], ['chili', '辣椒', 'chilli', 'bush', '#e8281c', '#3d8a3a', 2, 'fast'], ['berry', '草莓', 'strawberry', 'bush', '#f0304a', '#58b850', 2, 'luck'], ['pumpkin', '南瓜', 'pumpkin', 'melon', '#f08a24', '#5a9a3c', 1, 'big'], ['cucumber', '黄瓜', 'cucumber', 'climb', '#4a9a3a', '#58b850', 2, 'leap'],
  ['loofah', '丝瓜', 'loofah', 'climb', '#7ab84a', '#5a9a3c', 2, 'small'], ['bitter', '苦瓜', 'bitter melon', 'climb', '#9ad86a', '#3d8a3a', 2, 'small'], ['gourd', '冬瓜', 'winter melon', 'melon', '#8ab890', '#4a8a3c', 1, 'big'], ['watermelon', '西瓜', 'watermelon', 'melon', '#2f8a3a', '#58a83f', 1, 'fast'], ['rice', '水稻', 'rice', 'grain', '#f0d070', '#8ab850', 1, 'big'],
  ['peanut', '花生', 'peanut', 'root', '#d8a868', '#58a83f', 1, 'luck'], ['taro', '芋头', 'taro', 'leafy', '#a890b0', '#3d8a4a', 1, 'big'], ['ginger', '生姜', 'ginger', 'root', '#e0b85a', '#6ab04a', 1, 'fast'], ['garlic', '大蒜', 'garlic', 'blade', '#f8f4f0', '#6ab04a', 1, 'small'], ['broccoli', '西兰花', 'broccoli', 'leafy', '#3a8a3a', '#6ab87a', 1, 'leap'],
  ['shiitake', '香菇', 'shiitake', 'shroom', '#8a5a3a', '#e8dcc4', 3, 'big'], ['lotus', '莲藕', 'lotus', 'flower', '#ff9ac0', '#3d9a5a', 1, 'leap'], ['bamboo', '竹笋', 'bamboo shoot', 'spear', '#a87a4a', '#6ab04a', 2, 'leap'], ['sunflower', '向日葵', 'sunflower', 'flower', '#ffc82a', '#4a9a3c', 1, 'luck'], ['rose', '玫瑰', 'rose', 'flower', '#e02848', '#3d8a3a', 2, 'luck'],
  ['jasmine', '茉莉花', 'jasmine', 'flower', '#fffdf4', '#3d8a3a', 3, 'luck'], ['tulip', '郁金香', 'tulip', 'flower', '#ff6a8a', '#58b06a', 1, 'luck'], ['lavender', '薰衣草', 'lavender', 'grain', '#a07ae0', '#7aa87a', 2, 'small'], ['cane', '甘蔗', 'sugar cane', 'stalk', '#8a4a6a', '#6ab04a', 1, 'fast'], ['pineapple', '菠萝', 'pineapple', 'spiky', '#f0b02a', '#4a9a4a', 1, 'leap'],
  ['grape', '葡萄', 'grapes', 'climb', '#7a3ab0', '#58a83f', 3, 'luck'], ['apple', '苹果', 'apple', 'tree', '#e83028', '#4a9a3c', 3, 'fast'], ['pear', '梨', 'pear', 'tree', '#e8e07a', '#58a83f', 3, 'small'], ['peach', '桃子', 'peach', 'tree', '#ff9a9a', '#58a83f', 3, 'luck'], ['orange', '橙子', 'orange', 'tree', '#ff9a1a', '#3d8a3a', 3, 'fast'],
  ['lemon', '柠檬', 'lemon', 'tree', '#ffe83a', '#4a9a3c', 3, 'fast'], ['cherry', '樱桃', 'cherry', 'tree', '#e0183a', '#58a83f', 3, 'small'], ['loquat', '枇杷', 'loquat', 'tree', '#ffb03a', '#3d8a3a', 3, 'leap'], ['longan', '龙眼', 'longan', 'tree', '#c89a5a', '#3d7a3a', 3, 'luck'], ['lychee', '荔枝', 'lychee', 'tree', '#e8405a', '#3d8a3a', 3, 'fast'],
  ['olive', '橄榄', 'olive', 'tree', '#a8c03a', '#5a8a4a', 3, 'small'], ['pomelo', '柚子', 'pomelo', 'tree', '#e8e85a', '#3d8a3a', 2, 'big'], ['pomegranate', '石榴', 'pomegranate', 'tree', '#e04a3a', '#58a83f', 3, 'luck'], ['kiwi', '猕猴桃', 'kiwi', 'climb', '#9a7a4a', '#58a83f', 3, 'leap'], ['blueberry', '蓝莓', 'blueberry', 'bush', '#4a5ad0', '#4a8a4a', 3, 'small'],
  ['banana', '香蕉', 'banana', 'palm', '#ffe03a', '#58b04a', 2, 'leap'], ['papaya', '木瓜', 'papaya', 'palm', '#ff9a3a', '#4a9a4a', 2, 'big'], ['coconut', '椰子', 'coconut', 'palm', '#8a5a3a', '#4a9a4a', 3, 'leap'], ['mango', '芒果', 'mango', 'tree', '#ffb82a', '#3d8a3a', 3, 'fast'], ['starfruit', '杨桃', 'star fruit', 'tree', '#e8e04a', '#58a83f', 3, 'luck'],
  ['passion', '百香果', 'passion fruit', 'climb', '#7a2a6a', '#4a9a4a', 3, 'fast'], ['durian', '榴莲', 'durian', 'tree', '#b8b03a', '#3d7a3a', 2, 'big'], ['ginseng', '人参果', 'baby fruit', 'tree', '#f8d8b0', '#4a9a4a', 1, 'small'], ['clover', '四叶草', 'four-leaf clover', 'blade', '#b8f07a', '#3da04a', 1, 'luck'],
  // out of line, and not only in this list
  ['dragon', '火龙果', 'dragon fruit', 'cactus', '#f0288a', '#3d9a5a', 3, 'fast'],
] as const satisfies readonly Row[]
export type SeedId = (typeof ROWS)[number][0]
export type Seed = { id: SeedId; name: L; shape: Shape; fruit: string; leaf: string; seasons: number; boon: Boon; level: number; price: number; mins: number; yield: number; pays: number; exp: number }
export const SEEDS: Seed[] = ROWS.map(([id, zh, en, shape, fruit, leaf, seasons, boon], n) => {
  const i = id === 'dragon' ? 26 : n
  const mins = Math.round(2 * 1.083 ** i)
  const price = Math.round(1 + i * 0.7 + mins * 0.06)
  const crop = 6 + (i % 5) + (seasons > 1 ? 0 : 3)
  // each round of a crop brings back its seed and a wage for the time it stood there
  const pays = Math.max(1, Math.round((price / seasons + 3 + mins ** 0.5) / crop))
  return { id, name: { zh, en }, shape, fruit, leaf, seasons, boon, level: id === 'dragon' ? 12 : 1 + Math.floor(i / 2), price, mins, yield: crop, pays: id === 'dragon' ? 5 : pays, exp: Math.round(3 + mins ** 0.6) }
})
export const SEED = Object.fromEntries(SEEDS.map((s) => [s.id, s])) as Record<SeedId, Seed>
const isSeed = (x: unknown): x is SeedId => typeof x === 'string' && Object.hasOwn(SEED, x)
export const BOONS: Record<Boon, { name: L; sec: number; say: L }> = {
  fast: { name: { zh: '跑得快', en: 'quick feet' }, sec: 30, say: { zh: '脚下生风，走路、游泳、开车都更快', en: 'Quicker on foot, in water and at the wheel' } },
  leap: { name: { zh: '跳得高', en: 'a spring in it' }, sec: 40, say: { zh: '跳得比平时高一倍，横版里也是', en: 'You jump twice as high, in the sideways world too' } },
  big: { name: { zh: '变大个', en: 'large' }, sec: 40, say: { zh: '整个人大了一圈', en: 'All of you, half as much again' } },
  small: { name: { zh: '变小个', en: 'small' }, sec: 40, say: { zh: '缩成一小只，步子反而更快', en: 'Half the size, and quicker for it' } },
  luck: { name: { zh: '好运气', en: 'luck' }, sec: 90, say: { zh: '这段时间卖菜多三成，偷菜不会被抓', en: 'A third more at the till, and no dog notices you' } },
}

export type Plot = { id: SeedId; /** when this round began */ at: number; /** which round, from 1 */ round: number; /** weeds, bugs, drought seen to: one bit an age */ fixed: number; /** ages already fertilised */ fed: number }
export type Farm = { plots: (Plot | null)[]; open: number; exp: number; bins: Partial<Record<SeedId, number>>; /** every kind ever brought in */ got: Partial<Record<SeedId, number>>; dog: number; /** what was done next door this half hour */ out: { w: number; did: string[] } }
export const PLOTS = 18
export const NEW_FARM: Farm = { plots: Array(PLOTS).fill(null), open: 6, exp: 0, bins: {}, got: {}, dog: 0, out: { w: 0, did: [] } }
/** where the five ages begin, as a share of the whole; the last one is ripe */
export const AGES = [0, 0.15, 0.35, 0.6, 0.85, 1]
export const AGE: L[] = [{ zh: '种子', en: 'seed' }, { zh: '发芽', en: 'sprout' }, { zh: '小叶', en: 'small leaves' }, { zh: '大叶', en: 'big leaves' }, { zh: '开花', en: 'in flower' }, { zh: '成熟', en: 'ripe' }]
const MIN = 60_000
/** a new round starts from big leaves: the plant is still there */
const REGROW = 0.5
/** bugs do not come to a plant nobody eats, but everything here gets eaten */
export type Woe = 'dry' | 'weed' | 'bug'
export const lengthOf = (p: Plot) => SEED[p.id].mins * MIN * (p.round > 1 ? REGROW : 1)
export const levelOf = (exp: number) => { let l = 1; let left = exp; while (left >= need(l) && l < 60) left -= need(l++); return l }
export const need = (level: number) => Math.round(12 + level * 9 + level ** 2.45)
/** how far into this level, 0 … 1 */
export const along = (exp: number) => { let l = 1; let left = exp; while (left >= need(l) && l < 60) left -= need(l++); return left / need(l) }
const hash = (...n: number[]) => { let h = 2166136261; for (const v of n) { h ^= Math.floor(v) & 0xffffffff; h = Math.imul(h, 16777619); h ^= Math.floor(v / 4294967296); h = Math.imul(h ^ (h >>> 13), 1540483477) } return ((h ^ (h >>> 15)) >>> 0) / 4294967296 }
/** 0 … 1 through this round */
export const grown = (p: Plot, now: number) => Math.max(0, Math.min(1, (now - p.at) / lengthOf(p)))
/** 0 … 5; a second round never looks younger than big leaves */
export const ageOf = (p: Plot, now: number) => { const u = grown(p, now); const a = AGES.findLastIndex((k) => u >= k); return p.round > 1 ? Math.max(3, a) : a }
export const spent = (p: Plot) => p.round > SEED[p.id].seasons
/** what comes in each age: always thirst at first, then whatever the dice say */
const woeIn = (p: Plot, age: number): Woe | null => {
  if (age < 1 || age > 4) return null
  if (age === 1 && p.round === 1) return 'dry'
  const k = hash(p.at / 1000, age, p.round)
  return k < 0.22 ? 'weed' : k < 0.44 ? 'bug' : k < 0.6 ? 'dry' : null
}
/** what is wrong with it just now */
export function woesOf(p: Plot, now: number): { age: number; woe: Woe }[] {
  if (spent(p)) return []
  const u = grown(p, now)
  return [1, 2, 3, 4].flatMap((age) => { const woe = u >= AGES[age] && !(p.fixed & (1 << age)) ? woeIn(p, age) : null; return woe ? [{ age, woe }] : [] })
}
/** ripe for long enough and somebody notices */
const TAKEN = 20 * MIN
export const lostTo = (p: Plot, now: number, dog: number) => { const over = now - Math.max(p.at + lengthOf(p), dog); return over < TAKEN ? 0 : Math.min(3, Math.floor(over / TAKEN)) }
/** how much is on it if you pick it now */
export const cropOf = (p: Plot, now: number, dog = 0) => Math.max(2, Math.round(SEED[p.id].yield * (1 - 0.15 * woesOf(p, now).length)) - lostTo(p, now, dog))
export const ripeAt = (p: Plot) => p.at + lengthOf(p)

export type Did = { farm: Farm; shells?: number; say: L; kind: 'sow' | 'water' | 'clear' | 'pick' | 'dig' | 'feed' | 'wait' | 'no' | 'open'; seed?: SeedId; n?: number }
const set = (f: Farm, i: number, p: Plot | null): Farm => ({ ...f, plots: f.plots.map((q, k) => (k === i ? p : q)) })
const no = (farm: Farm, zh: string, en: string): Did => ({ farm, kind: 'no', say: { zh, en } })
export function sow(f: Farm, i: number, id: SeedId, now: number, shells: number): Did {
  const s = SEED[id]
  if (i >= f.open || f.plots[i]) return no(f, '这块地现在种不了', 'Nothing can go in here just now')
  if (levelOf(f.exp) < s.level) return no(f, `${s.level} 级才能种${s.name.zh}`, `${s.name.en}: level ${s.level}`)
  if (shells < s.price) return no(f, `还差 ${s.price - shells} M2 Coin`, `${s.price - shells} M2 Coin short`)
  return { farm: set({ ...f, exp: f.exp + 2 }, i, { id, at: now, round: 1, fixed: 0, fed: 0 }), shells: -s.price, kind: 'sow', seed: id, say: { zh: `种下了${s.name.zh}，${span(s.mins * MIN).zh}后成熟`, en: `Sown: ${s.name.en}. Ripe in ${span(s.mins * MIN).en}` } }
}
export function span(ms: number): L {
  const s = Math.max(1, Math.ceil(ms / 1000))
  if (s < 60) return { zh: `${s} 秒`, en: `${s} s` }
  const m = Math.ceil(s / 60)
  return m < 60 ? { zh: `${m} 分钟`, en: `${m} min` } : { zh: `${Math.floor(m / 60)} 小时${m % 60 ? ` ${m % 60} 分` : ''}`, en: `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` }
}
const CURE: Record<Woe, L> = { dry: { zh: '浇好水了', en: 'Watered' }, weed: { zh: '杂草拔掉了', en: 'Weeded' }, bug: { zh: '虫子请走了', en: 'The bugs have been shown out' } }
/** whatever this plot needs next. Sowing is a choice, so it is not in here */
export function tend(f: Farm, i: number, now: number): Did {
  const p = f.plots[i]
  if (!p) return no(f, '空地，选一种种子', 'Empty. Choose a seed')
  const s = SEED[p.id]
  if (spent(p)) return { farm: set({ ...f, exp: f.exp + 3 }, i, null), kind: 'dig', say: { zh: '枯藤铲掉了，地又空出来了', en: 'Dug out. The bed is free again' } }
  const [first] = woesOf(p, now)
  if (first && grown(p, now) < 1) return { farm: set({ ...f, exp: f.exp + 1 }, i, { ...p, fixed: p.fixed | (1 << first.age) }), kind: first.woe === 'dry' ? 'water' : 'clear', say: CURE[first.woe] }
  if (grown(p, now) < 1) return { farm: f, kind: 'wait', say: { zh: `${s.name.zh}还要 ${span(ripeAt(p) - now).zh}`, en: `${s.name.en}: ${span(ripeAt(p) - now).en} to go` } }
  const n = cropOf(p, now, f.dog)
  const lost = lostTo(p, now, f.dog)
  const farm = set({ ...f, exp: f.exp + s.exp, bins: { ...f.bins, [p.id]: Math.min(999, (f.bins[p.id] ?? 0) + n) }, got: { ...f.got, [p.id]: Math.min(99_999, (f.got[p.id] ?? 0) + n) } }, i, { ...p, at: now, round: p.round + 1, fixed: 0, fed: 0 })
  const more = p.round < s.seasons ? { zh: `，还能再收 ${s.seasons - p.round} 季`, en: `; ${s.seasons - p.round} more to come` } : { zh: '，这棵种完了，记得铲掉', en: '; that was the last. Dig it out' }
  return { farm, kind: 'pick', seed: p.id, n, say: { zh: `收了 ${n} 个${s.name.zh}${lost ? `（被邻居偷了 ${lost} 个）` : ''}${more.zh}`, en: `${n} × ${s.name.en}${lost ? ` (${lost} went next door)` : ''}${more.en}` } }
}
export const FEEDS = [{ price: 4, name: { zh: '普通化肥', en: 'Plain feed' }, say: { zh: '这个阶段少等一半', en: 'Half of this age, gone' } }, { price: 15, name: { zh: '极速化肥', en: 'Rocket feed' }, say: { zh: '直接到下一个阶段', en: 'Straight on to the next age' } }] as const
/** once for each age */
export function feed(f: Farm, i: number, kind: 0 | 1, now: number, shells: number): Did {
  const p = f.plots[i]
  if (!p || spent(p) || grown(p, now) >= 1) return no(f, '现在用不上化肥', 'It does not need feeding')
  const u = grown(p, now)
  const age = AGES.findLastIndex((k) => u >= k)
  if (p.fed & (1 << age)) return no(f, '这个阶段已经施过肥了', 'Fed already at this age')
  const { price, name } = FEEDS[kind]
  if (shells < price) return no(f, `还差 ${price - shells} M2 Coin`, `${price - shells} M2 Coin short`)
  const left = (AGES[age + 1] - u) * lengthOf(p) * (kind ? 1 : 0.5)
  // the dice for weeds hang on when it was sown: whole minutes would reroll them, so what is cured stays cured
  return { farm: set({ ...f, exp: f.exp + 1 }, i, { ...p, at: p.at - Math.ceil(left), fed: p.fed | (1 << age) }), shells: -price, kind: 'feed', say: { zh: `${name.zh}：快了 ${span(left).zh}`, en: `${name.en}: ${span(left).en} sooner` } }
}
/** the next bed: what it costs, and who may have it */
export const nextPlot = (open: number) => (open >= PLOTS ? null : { price: 20 + (open - 6) * 18, level: 2 + (open - 6) })
export function reclaim(f: Farm, shells: number): Did {
  const n = nextPlot(f.open)
  if (!n) return no(f, '地都开完了', 'There is no more land')
  if (levelOf(f.exp) < n.level) return no(f, `${n.level} 级才能开这块地`, `This one opens at level ${n.level}`)
  if (shells < n.price) return no(f, `开这块地还差 ${n.price - shells} M2 Coin`, `${n.price - shells} M2 Coin short of a new bed`)
  return { farm: { ...f, open: f.open + 1 }, shells: -n.price, kind: 'open', say: { zh: '开了一块新地', en: 'One more bed' } }
}
/** everything that can be done without deciding anything */
export function tendAll(f: Farm, now: number): { farm: Farm; did: Did[] } {
  const did: Did[] = []
  let farm = f
  for (let i = 0; i < f.open; i++) for (let k = 0; k < 5 && farm.plots[i]; k++) {
    const d = tend(farm, i, now)
    if (d.kind === 'wait' || d.kind === 'no') break
    farm = d.farm
    did.push(d)
    if (d.kind === 'dig') break
  }
  return { farm, did }
}
export const rained = (f: Farm, now: number): Farm => {
  if (!f.plots.some((p) => p && woesOf(p, now).some((w) => w.woe === 'dry'))) return f
  return { ...f, plots: f.plots.map((p) => (p ? { ...p, fixed: woesOf(p, now).reduce((b, w) => (w.woe === 'dry' ? b | (1 << w.age) : b), p.fixed) } : p)) }
}
export const worth = (id: SeedId, n: number, lucky: boolean) => Math.round(SEED[id].pays * n * (lucky ? 1.3 : 1))
export function sell(f: Farm, id: SeedId, n: number, lucky = false): { farm: Farm; shells: number } {
  const k = Math.min(n, f.bins[id] ?? 0)
  return { farm: { ...f, bins: { ...f.bins, [id]: (f.bins[id] ?? 0) - k } }, shells: worth(id, k, lucky) }
}
export const pluck = (f: Farm, id: SeedId): Farm | null => ((f.bins[id] ?? 0) > 0 ? sell(f, id, 1).farm : null)
export const DOG = { price: 30, hours: 12, name: { zh: '看门狗，上班 12 小时', en: 'A watchdog, twelve hours' } as L }

/* ------------------------------------------------------ over the fence */
export type Mate = { id: string; name: L; say: L; dog: number }
export const MATES: Mate[] = [
  { id: 'wang', name: { zh: '隔壁老王', en: 'Old Wang next door' }, say: { zh: '我就是过来借个葱。', en: 'Only came to borrow an onion.' }, dog: 0.12 },
  { id: 'youth', name: { zh: '瓜田里拿叉子的少年', en: 'The boy in the melon field' }, say: { zh: '你偷瓜可以，猹不行。', en: 'You may take a melon. The badger may not.' }, dog: 0.2 },
  { id: 'liu', name: { zh: '在后院种菜的刘皇叔', en: 'An emperor’s uncle, growing cabbages' }, say: { zh: '种菜只是爱好，真的没有别的想法。', en: 'It is a hobby. I have no other plans at all.' }, dog: 0.08 },
  { id: 'zombie', name: { zh: '门口有一排豌豆的人家', en: 'The house with peas in a row out front' }, say: { zh: '他们快来了……不是说你。', en: 'They are coming… not you.' }, dog: 0.3 },
]
const HALF = 30 * MIN
export type Bait = { id: SeedId; ripe: boolean; woe: Woe | null; done: boolean }
/** what grows next door this half hour: the same for as long as you look */
export function nextDoor(f: Farm, m: number, now: number): Bait[] {
  const w = Math.floor(now / HALF)
  const top = Math.max(6, SEEDS.findLastIndex((s) => s.level <= levelOf(f.exp) + 2))
  return Array.from({ length: 6 }, (_, i) => {
    const k = hash(w, m * 7 + 3, i)
    const ripe = hash(w, m, i + 40) < 0.55
    const id = m === 3 && i < 3 ? 'pea' : m === 1 && i < 3 ? 'watermelon' : SEEDS[Math.floor(k * (top + 1))].id
    return { id, ripe, woe: ripe ? null : (['weed', 'bug', 'dry'] as const)[Math.floor(hash(w, i, m + 9) * 3)], done: f.out.w === w && f.out.did.includes(`${m}.${i}`) }
  })
}
/** ripe: take some. Not ripe: be a good neighbour */
export function visit(f: Farm, m: number, i: number, now: number, roll: number, lucky = false): Did {
  const w = Math.floor(now / HALF)
  const b = nextDoor(f, m, now)[i]
  if (!b || b.done) return no(f, '这块已经来过了', 'Been here already')
  const s = SEED[b.id]
  const farm = { ...f, out: { w, did: [...(f.out.w === w ? f.out.did : []), `${m}.${i}`] } }
  if (!b.ripe) return { farm: { ...farm, exp: f.exp + 2 }, shells: 1, kind: 'clear', say: { zh: `${CURE[b.woe ?? 'dry'].zh}，邻居谢谢你 +1 M2 Coin`, en: `${CURE[b.woe ?? 'dry'].en}. Thanks from over the fence, +1 M2 Coin` } }
  if (!lucky && roll < MATES[m].dog) return { farm, shells: -3, kind: 'no', say: { zh: '汪！被狗追了三条街，掉了 3 M2 Coin', en: 'Woof! Chased three streets, 3 M2 Coin dropped' } }
  const n = 1 + Math.floor(((roll * 97) % 1) * 3)
  return { farm: { ...farm, exp: f.exp + 1, bins: { ...f.bins, [b.id]: Math.min(999, (f.bins[b.id] ?? 0) + n) } }, kind: 'pick', seed: b.id, n, say: { zh: `偷到 ${n} 个${s.name.zh}，快跑`, en: `${n} × ${s.name.en}. Run` } }
}

const int = (x: unknown, max: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.floor(Math.max(0, Math.min(max, x))) : 0)
/** a save can hold anything */
export function cleanFarm(x: unknown): Farm {
  const s = (typeof x === 'object' && x !== null ? x : {}) as Record<string, unknown>
  const plots = Array.isArray(s.plots) ? s.plots : []
  const sums = (o: unknown, max: number) => Object.fromEntries(Object.entries((typeof o === 'object' && o !== null ? o : {}) as Record<string, unknown>).flatMap(([k, v]) => (isSeed(k) && int(v, max) ? [[k, int(v, max)]] : [])))
  const out = (typeof s.out === 'object' && s.out !== null ? s.out : {}) as Record<string, unknown>
  return {
    plots: Array.from({ length: PLOTS }, (_, i): Plot | null => { const p = plots[i] as Partial<Plot> | null | undefined; return p && isSeed(p.id) && typeof p.at === 'number' && Number.isFinite(p.at) ? { id: p.id, at: p.at, round: Math.max(1, int(p.round, 9)), fixed: int(p.fixed, 31), fed: int(p.fed, 31) } : null }),
    open: Math.max(6, int(s.open, PLOTS)), exp: int(s.exp, 1e6), bins: sums(s.bins, 999), got: sums(s.got, 99_999), dog: int(s.dog, 1e14),
    out: { w: int(out.w, 1e9), did: Array.isArray(out.did) ? out.did.filter((d): d is string => typeof d === 'string' && /^\d\.\d$/.test(d)).slice(0, 24) : [] },
  }
}
