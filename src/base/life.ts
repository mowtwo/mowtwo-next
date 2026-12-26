import { cleanWins } from './clash.ts'
import { cleanStuff, type StuffId } from './craft.ts'
import type { L } from '../i18n/types.ts'
import { cook, DISH_IDS, DISHES, type DishId, FISH, FISH_IDS, type FishId, type Food, FOOD_IDS, type Larder, POT } from './fishing.ts'
import { cleanBag, cleanHands, type ItemId } from './items.ts'

/**
 * Living on the island: three beds to tend, errands that change every day, fish, a shop, and
 * three moons nobody mentions. Pure rules; crops grow by the real clock, also while you are away.
 */
export type Bed = { due: number; wet: boolean }
export type Chore = 'water' | 'harvest' | 'fish' | 'shake' | 'vane'
export type Life = {
  beds: (Bed | null)[]
  shells: number
  moons: string[]
  /** how many things from the shop are standing outside */
  decor: number
  /** the day the errands are from, and how far they are */
  day: string
  done: Partial<Record<Chore, number>>
  /** when the big tree has fruit again */
  fruit: number
  /** on the little planet: ore in hand, how much of the camp stands, cubes laid */
  ore: number
  kit: number
  cubes: number
  /** the backpack, and what is out of it and in the hands */
  bag: ItemId[]
  /** the bag with no bottom */
  sack?: boolean
  hands: ItemId[]
  /** every kind caught: how many, and the biggest in cm */
  fish: Partial<Record<FishId, { n: number; best: number }>>
  /** what there is to cook with, and what has come out of the pot */
  larder: Larder
  /** out of the ground, for the workbench */
  stuff: Partial<Record<StuffId, number>>
  /** how often you have beaten whom in the dish */
  wins: Record<string, number>
  dishes: DishId[]
}
export const CROPS: { name: L; ms: number; pays: number; food: Food }[] = [
  { name: { en: 'radishes', zh: '萝卜' }, ms: 2 * 60_000, pays: 3, food: 'radish' },
  { name: { en: 'strawberries', zh: '草莓' }, ms: 6 * 60_000, pays: 8, food: 'berry' },
  { name: { en: 'pumpkins', zh: '南瓜' }, ms: 15 * 60_000, pays: 18, food: 'pumpkin' },
]
export const DECOR: { name: L; price: number }[] = [
  { name: { en: 'rocking horse', zh: '小木马' }, price: 12 },
  { name: { en: 'string lights', zh: '彩灯串' }, price: 25 },
  { name: { en: 'tent', zh: '小帐篷' }, price: 40 },
  { name: { en: 'balloon arch', zh: '气球拱门' }, price: 60 },
]
export const MOONS = ['mill', 'tree', 'night']
const CHORES: Record<Chore, { n: number; name: L }> = {
  water: { n: 2, name: { en: 'water the beds', zh: '浇水' } },
  harvest: { n: 2, name: { en: 'bring in a crop', zh: '收菜' } },
  fish: { n: 2, name: { en: 'catch something', zh: '钓鱼' } },
  shake: { n: 1, name: { en: 'shake the big tree', zh: '摇一摇大树' } },
  vane: { n: 1, name: { en: 'turn the weather vane', zh: '转一次风向标' } },
}
const REWARD = 8
export const NEW_LIFE: Life = { beds: [null, null, null], shells: 0, moons: [], decor: 0, day: '', done: {}, fruit: 0, ore: 0, kit: 0, cubes: 0, bag: [], hands: [], fish: {}, larder: {}, stuff: {}, wins: {}, dishes: [] }

export const dayOf = (ms: number) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}
/** three of the five, the same three for everybody that day */
export function choresOf(day: string): Chore[] {
  let h = 7
  for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const all = Object.keys(CHORES) as Chore[]
  const skip = h % 5
  const other = (skip + 1 + (Math.floor(h / 5) % 4)) % 5
  return all.filter((_, i) => i !== skip && i !== other)
}

export type Sound = 'suck' | 'doh' | 'bass' | 'swing' | 'hum' | 'clang' | 'door' | 'slap' | 'standby' | 'plant' | 'water' | 'pick' | 'coin' | 'shake' | 'splash' | 'bite' | 'miss' | 'moon' | 'pop' | 'morph' | 'back' | 'loot' | 'gold' | 'moo' | 'whirr' | 'rift' | 'horn' | 'win' | 'drill' | 'launch' | 'mark' | 'boom' | 'beam' | 'giggle' | 'shout' | 'boing' | 'quack' | 'bark'
export type News = { life: Life; say?: L; sound?: Sound; big?: boolean }
const plus = (n: number): L => ({ en: `+${n} shells`, zh: `+${n} 贝壳` })
const join = (...p: L[]): L => ({ en: p.map((x) => x.en).join(' · '), zh: p.map((x) => x.zh).join(' · ') })

/** one step further with today's errands, if this is one of them */
export function chore(news: News, c: Chore, now: number): News {
  const day = dayOf(now)
  const old = news.life
  const life: Life = old.day === day ? { ...old, done: { ...old.done } } : { ...old, day, done: {} }
  const { n, name } = CHORES[c]
  const had = life.done[c] ?? 0
  if (!choresOf(day).includes(c) || had >= n) return { ...news, life }
  life.done[c] = had + 1
  if (had + 1 < n) return { ...news, life, say: join(...(news.say ? [news.say] : []), { en: `${name.en} ${had + 1}/${n}`, zh: `${name.zh} ${had + 1}/${n}` }) }
  life.shells += REWARD
  return { ...news, life, sound: 'coin', say: join(...(news.say ? [news.say] : []), { en: `errand done: ${name.en}`, zh: `任务完成：${name.zh}` }, plus(REWARD)) }
}
const withBed = (l: Life, i: number, b: Bed | null): Life => ({ ...l, beds: l.beds.map((x, j) => (j === i ? b : x)) })
const wetter = (b: Bed, now: number): Bed => ({ due: now + (b.due - now) / 2, wet: true })

/** whatever the bed needs next: sow, water, wait, bring in */
export function tend(life: Life, i: number, now: number): News {
  const [b, crop] = [life.beds[i], CROPS[i]]
  if (!b) return { life: withBed(life, i, { due: now + crop.ms, wet: false }), sound: 'plant', say: { en: `Sown: ${crop.name.en}`, zh: `种下了${crop.name.zh}` } }
  if (now >= b.due) return chore({ life: { ...withBed(life, i, null), shells: life.shells + crop.pays, larder: store(life.larder, crop.food, 2) }, sound: 'pick', say: join({ en: `Fresh ${crop.name.en}`, zh: `收了一篮${crop.name.zh}` }, plus(crop.pays)) }, 'harvest', now)
  if (!b.wet) return chore({ life: withBed(life, i, wetter(b, now)), sound: 'water', say: { en: 'Watered. Twice as fast now', zh: '浇好了，长得快一倍' } }, 'water', now)
  return { life, say: waitFor(b, now) }
}
export function waitFor(b: Bed, now: number): L {
  const s = Math.max(1, Math.ceil((b.due - now) / 1000))
  return s < 60 ? { en: `Ripe in ${s} s`, zh: `还要 ${s} 秒` } : { en: `Ripe in ${Math.ceil(s / 60)} min`, zh: `还要 ${Math.ceil(s / 60)} 分钟` }
}
/** rain does the watering; the same object back if there was nothing to do */
export function rainOn(life: Life, now: number): Life {
  if (!life.beds.some((b) => b && !b.wet && b.due > now)) return life
  return { ...life, beds: life.beds.map((b) => (b && !b.wet && b.due > now ? wetter(b, now) : b)) }
}
/** 0 … 1 */
export const grownBy = (b: Bed, i: number, now: number) => Math.max(0, Math.min(1, 1 - (b.due - now) / (CROPS[i].ms * (b.wet ? 0.5 : 1))))
export function bedName(life: Life, i: number, now: number): L {
  const [b, { name }] = [life.beds[i], CROPS[i]]
  if (!b) return { en: `Sow ${name.en}`, zh: `种${name.zh}` }
  if (now >= b.due) return { en: `Pick the ${name.en}`, zh: `收${name.zh}` }
  const w = waitFor(b, now)
  return b.wet ? { en: `${name.en[0].toUpperCase()}${name.en.slice(1)}: ${w.en.toLowerCase()}`, zh: `${name.zh}，${w.zh}` } : { en: `Water the ${name.en}`, zh: `给${name.zh}浇水` }
}

/** fruit every five minutes; null while there is none */
export function shake(life: Life, now: number): News | null {
  if (now < life.fruit) return null
  return chore({ life: { ...life, fruit: now + 5 * 60_000, shells: life.shells + 3, larder: store(life.larder, 'fruit', 3) }, sound: 'shake', say: join({ en: 'Three red fruits came down', zh: '掉下来三个红果子' }, plus(3)) }, 'shake', now)
}
const store = (l: Larder, f: Food | undefined, n = 1): Larder => (f ? { ...l, [f]: Math.min(99, (l[f] ?? 0) + n) } : l)
/** out of the water: into the album, a share for the pot, shells for the rest */
export function land(life: Life, id: FishId, cm: number, clean: boolean, now: number): News {
  const f = FISH[id]
  const old = life.fish[id]
  const pays = f.pays + (clean && f.tug > 0 ? Math.ceil(f.pays / 2) : 0)
  const mark: L[] = !old ? [{ en: 'first one!', zh: '第一次钓到！' }] : cm > old.best ? [{ en: 'your biggest yet', zh: '破了自己的纪录' }] : []
  return chore({
    life: { ...life, shells: life.shells + pays, fish: { ...life.fish, [id]: { n: (old?.n ?? 0) + 1, best: Math.max(old?.best ?? 0, cm) } }, larder: store(life.larder, f.food) },
    sound: id === 'king' ? 'win' : !old ? 'gold' : 'coin',
    big: id === 'king',
    say: join({ en: `${f.name.en}, ${cm} cm. ${f.say.en}`, zh: `${f.name.zh}，${cm} 厘米。${f.say.zh}` }, ...mark, ...(clean && f.tug > 0 ? [{ en: 'never slipped once', zh: '一次都没脱手' }] : []), plus(pays)),
  }, 'fish', now)
}
/** four things into the pot; null if they are not all there */
export function stew(life: Life, pot: Food[]): { life: Life; dish: DishId } | null {
  const larder = { ...life.larder }
  for (const f of pot) {
    if (!larder[f]) return null
    larder[f] = larder[f] - 1
  }
  if (pot.length !== POT) return null
  const dish = cook(pot)
  const d = DISHES[dish]
  return { dish, life: { ...life, larder, shells: life.shells + (d.shells ?? 0), dishes: life.dishes.includes(dish) ? life.dishes : [...life.dishes, dish] } }
}
export function buy(life: Life): News {
  const d = DECOR[life.decor]
  if (!d) return { life }
  const short = d.price - life.shells
  if (short > 0) return { life, sound: 'miss', say: { en: `${short} shells short`, zh: `还差 ${short} 个贝壳` } }
  return { life: { ...life, shells: life.shells - d.price, decor: life.decor + 1 }, sound: 'coin', say: { en: `Out on the island now: ${d.name.en}`, zh: `${d.name.zh}已经摆到岛上了` } }
}
export function findMoon(life: Life, id: string): News {
  if (life.moons.includes(id)) return { life }
  const moons = [...life.moons, id]
  return { life: { ...life, moons, shells: life.shells + 15 }, sound: 'moon', big: true, say: { en: `You found a moon! ${moons.length} / ${MOONS.length}`, zh: `你找到了一颗月亮！${moons.length} / ${MOONS.length}` } }
}
/** what the mole says when asked */
export function errands(life: Life, now: number): L[] {
  const day = dayOf(now)
  const done = life.day === day ? life.done : {}
  const list = choresOf(day).map((c) => ({ ...CHORES[c], had: Math.min(CHORES[c].n, done[c] ?? 0) }))
  const left = list.filter((c) => c.had < c.n)
  return [
    left.length
      ? { en: `Today, if you have a minute: ${left.map((c) => `${c.name.en} (${c.had}/${c.n})`).join(', ')}.`, zh: `今天想请你帮忙：${left.map((c) => `${c.name.zh}（${c.had}/${c.n}）`).join('、')}。` }
      : { en: 'All done for today! Come back tomorrow, there is always something.', zh: '今天的忙都帮完啦！明天再来，地里总有活干。' },
    { en: `You have ${life.shells} shells. The bear-eared cottage takes them.`, zh: `你有 ${life.shells} 个贝壳，可以去熊耳朵小屋换东西。` },
  ]
}

const num = (x: unknown, max: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(0, Math.min(max, x)) : 0)
/** a save can hold anything */
export function cleanLife(x: unknown): Life {
  if (typeof x !== 'object' || x === null) return NEW_LIFE
  const s = x as Record<string, unknown>
  const beds = Array.isArray(s.beds) ? s.beds : []
  const done = (typeof s.done === 'object' && s.done !== null ? s.done : {}) as Record<string, unknown>
  const [fish, larder] = [s.fish, s.larder].map((o) => (typeof o === 'object' && o !== null ? o : {}) as Record<string, unknown>)
  return {
    beds: CROPS.map((_, i) => {
      const b = beds[i] as { due?: unknown; wet?: unknown } | null | undefined
      return b && typeof b.due === 'number' && Number.isFinite(b.due) ? { due: b.due, wet: b.wet === true } : null
    }),
    shells: Math.floor(num(s.shells, 99_999)),
    moons: MOONS.filter((m) => Array.isArray(s.moons) && s.moons.includes(m)),
    decor: Math.floor(num(s.decor, DECOR.length)),
    day: typeof s.day === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(s.day) ? s.day : '',
    done: Object.fromEntries((Object.keys(CHORES) as Chore[]).filter((c) => num(done[c], 9) > 0).map((c) => [c, Math.floor(num(done[c], 9))])),
    fruit: num(s.fruit, 1e14),
    ore: Math.floor(num(s.ore, 999)),
    kit: Math.floor(num(s.kit, 4)),
    cubes: Math.floor(num(s.cubes, 999)),
    bag: cleanBag(s.bag),
    hands: cleanHands(s.hands, cleanBag(s.bag)),
    fish: Object.fromEntries(FISH_IDS.flatMap((id) => { const f = fish[id] as { n?: unknown; best?: unknown } | undefined; const n = Math.floor(num(f?.n, 9999)); return n ? [[id, { n, best: Math.floor(num(f?.best, 999)) }]] : [] })),
    larder: Object.fromEntries(FOOD_IDS.flatMap((f) => { const n = Math.floor(num(larder[f], 99)); return n ? [[f, n]] : [] })),
    stuff: cleanStuff(s.stuff),
    wins: cleanWins(s.wins),
    dishes: DISH_IDS.filter((d) => Array.isArray(s.dishes) && s.dishes.includes(d)),
  }
}

/** the line in the water: cast, wait for the float to go under, pull */
export class Rod {
  phase: 'idle' | 'wait' | 'bite' | 'reel' = 'idle'
  private until = 0
  /** 1.5 s to pull */
  static readonly WINDOW = 1.5
  cast(t: number, roll: number) {
    this.phase = 'wait'
    this.until = t + 2 + roll * 4
  }
  /** what changed, if anything */
  tick(t: number): 'bite' | 'lost' | null {
    if (this.phase === 'idle' || this.phase === 'reel' || t < this.until) return null
    if (this.phase === 'wait') {
      this.phase = 'bite'
      this.until = t + Rod.WINDOW
      return 'bite'
    }
    this.phase = 'idle'
    return 'lost'
  }
  /** true if there was something on it; then the pull begins */
  pull() {
    const got = this.phase === 'bite'
    this.phase = got ? 'reel' : 'idle'
    return got
  }
}
