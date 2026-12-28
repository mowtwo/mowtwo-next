import { type Bank, cleanBank, NEW_BANK } from './bank.ts'
import { cleanEdge, type Edge, NO_EDGE } from './boon.ts'
import { cleanTallies, type Tallies } from './stats.ts'
import { cleanMate, type Mate, NEW_MATE } from './mate.ts'
import { cleanWins } from './clash.ts'
import { cleanStuff, type StuffId } from './craft.ts'
import type { L } from '../i18n/types.ts'
import { cook, kilos, DISH_IDS, DISHES, type DishId, FISH, FISH_IDS, type FishId, type Food, FOOD_IDS, type Larder, POT } from './fishing.ts'
import { cleanFarm, type Did, type Farm, levelOf, NEW_FARM, rained, SEED, type SeedId, type Shape } from './farm.ts'
import { type Album, bigness, cleanFinds, type FindId, type Find, FINDS, KINDS, measure } from './finds.ts'
import { cleanBag, cleanHands, type ItemId } from './items.ts'

/**
 * Living on the island: a farm (see farm.ts), errands that change every day, fish, a shop, and
 * three moons nobody mentions. Pure rules; crops grow by the real clock, also while you are away.
 */
export type Chore = 'water' | 'harvest' | 'fish' | 'shake' | 'vane'
export type Life = {
  farm: Farm
  /** for the one who cannot leave dragon fruit alone: how red the mouth is, 0 to 5, and whether it is pyjamas today */
  red: number
  /** has been told why the lights are out */
  woke: boolean
  /** saved up elsewhere for the next battle of partners: see boon.ts */
  edge: Edge
  pyjamas: boolean
  /** the body and the paint of whoever flies at your shoulder */
  mate: Mate
  /** the furthest lot you have seen off in the hall */
  waves: number
  shells: number
  /** dollars. No shop here takes them */
  dollars: number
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
  /** no racing before then: you gave up and could not pay */
  barred: number
  bank: Bank
  /** everything with a winner, counted */
  log: Tallies
  dishes: DishId[]
  /** insects, ore and treasure: how many, and the biggest */
  finds: Album
  /** the sword in the stone wants somebody who turns up: the day of the last visit, and how many in a row */
  sign: { day: string; n: number }
}
export const DECOR: { name: L; price: number }[] = [
  { name: { en: 'rocking horse', zh: '小木马' }, price: 12 },
  { name: { en: 'string lights', zh: '彩灯串' }, price: 25 },
  { name: { en: 'tent', zh: '小帐篷' }, price: 40 },
  { name: { en: 'balloon arch', zh: '气球拱门' }, price: 60 },
]
export const MOONS = ['mill', 'tree', 'night']
const CHORES: Record<Chore, { n: number; name: L }> = {
  water: { n: 2, name: { en: 'water the farm', zh: '去农场浇水' } },
  harvest: { n: 2, name: { en: 'bring in a crop', zh: '去农场收菜' } },
  fish: { n: 2, name: { en: 'catch something', zh: '钓鱼' } },
  shake: { n: 1, name: { en: 'shake the big tree', zh: '摇一摇大树' } },
  vane: { n: 1, name: { en: 'turn the weather vane', zh: '转一次风向标' } },
}
const REWARD = 8
export const NEW_LIFE: Life = { farm: NEW_FARM, red: 0, woke: false, edge: NO_EDGE, pyjamas: false, mate: NEW_MATE, waves: 0, shells: 0, dollars: 0, moons: [], decor: 0, barred: 0, bank: NEW_BANK, day: '', done: {}, fruit: 0, ore: 0, kit: 0, cubes: 0, bag: [], hands: [], fish: {}, larder: {}, stuff: {}, wins: {}, log: {}, dishes: [], finds: {}, sign: { day: '', n: 0 } }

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
const plus = (n: number): L => ({ en: `+${n} M2 Coin`, zh: `+${n} M2 Coin` })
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
/** what a crop is worth to a cook */
const LARDER: Partial<Record<Shape, Food>> = { root: 'radish', melon: 'pumpkin', bush: 'berry', tree: 'fruit', palm: 'fruit' }
/** whatever was just done in the fields: the money, the noise, the errands, something for the pot */
export function farmed(life: Life, d: Did, now: number): News {
  const f = d.kind === 'pick' && d.seed ? LARDER[SEED[d.seed].shape] : undefined
  const sound: Sound | undefined = ({ sow: 'plant', water: 'water', clear: 'pick', pick: 'loot', dig: 'plant', feed: 'coin', open: 'gold', no: 'miss', wait: undefined } as const)[d.kind]
  const news: News = { life: { ...life, farm: d.farm, shells: Math.max(0, Math.min(99_999, life.shells + (d.shells ?? 0))), larder: store(life.larder, f, 2) }, sound, say: d.say, big: levelOf(d.farm.exp) > levelOf(life.farm.exp) }
  if (news.big) news.say = join(d.say, { en: `Level ${levelOf(d.farm.exp)}! New seeds in the shop`, zh: `升到 ${levelOf(d.farm.exp)} 级，店里有新种子` })
  return d.kind === 'water' ? chore(news, 'water', now) : d.kind === 'pick' ? chore(news, 'harvest', now) : news
}
/** rain does the watering; the same object back if there was nothing to do */
export function rainOn(life: Life, now: number): Life {
  const farm = rained(life.farm, now)
  return farm === life.farm ? life : { ...life, farm }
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
  const mark: L[] = !old ? [{ en: 'first one!', zh: '第一次钓到！' }] : cm > old.best ? [{ en: `heavier than your last best, ${kilos(id, old.best)}`, zh: `重量突破！原纪录 ${kilos(id, old.best)}` }] : []
  return chore({
    life: { ...life, shells: life.shells + pays, fish: { ...life.fish, [id]: { n: (old?.n ?? 0) + 1, best: Math.max(old?.best ?? 0, cm) } }, larder: store(life.larder, f.food) },
    sound: id === 'king' ? 'win' : !old ? 'gold' : 'coin',
    big: id === 'king',
    say: join({ en: `${f.name.en}, ${cm} cm, ${kilos(id, cm)}. ${f.say.en}`, zh: `${f.name.zh}，${cm} 厘米，${kilos(id, cm)}。${f.say.zh}` }, ...mark, ...(clean && f.tug > 0 ? [{ en: 'never slipped once', zh: '一次都没脱手' }] : []), plus(pays)),
  }, 'fish', now)
}
/** out of the net, the rock or the ground: into the album, and whatever is of use into the bag */
export function found(life: Life, id: FindId, roll: number): News {
  const f: Find = FINDS[id]
  const old = life.finds[id]
  const v = bigness(id, roll)
  const first = !Object.keys(life.finds).some((k) => FINDS[k as FindId].kind === f.kind)
  const { tool } = KINDS.find((k) => k.kind === f.kind)!
  const { ore = 0, dollars = 0, ...stuff } = f.gives ?? {}
  const next = { ...life.stuff }
  for (const [k, n] of Object.entries(stuff) as [StuffId, number][]) next[k] = Math.min(99, (next[k] ?? 0) + n)
  return {
    life: { ...life, shells: Math.min(99_999, life.shells + f.pays), ore: Math.min(999, life.ore + ore), dollars: Math.min(99_999, life.dollars + dollars), stuff: next, finds: { ...life.finds, [id]: { n: (old?.n ?? 0) + 1, best: Math.max(old?.best ?? 0, v) } } },
    sound: f.often < 0.5 ? 'win' : !old ? 'gold' : 'loot',
    big: f.often < 0.5 || !old,
    say: join({ en: `${f.name.en}, ${measure(id, v)}. ${f.say.en}`, zh: `${f.name.zh}，${measure(id, v)}。${f.say.zh}` }, ...(first ? [{ en: `the ${tool.en} is yours to keep`, zh: `${tool.zh}归你了` }] : []), ...(!old ? [{ en: 'new in the album', zh: '图鉴新增' }] : v > old.best ? [{ en: `bigger than your best, ${measure(id, old.best)}`, zh: `破纪录！原来是 ${measure(id, old.best)}` }] : []), plus(f.pays)),
  }
}
/** once a day, and it counts the days */
export function signIn(life: Life, now: number): { news: News; n: number; again: boolean } {
  const day = dayOf(now)
  if (life.sign.day === day) return { news: { life }, n: life.sign.n, again: true }
  const n = life.sign.day === dayOf(now - 86_400_000) ? life.sign.n + 1 : 1
  const pays = 5 + 3 * Math.min(7, n)
  return { n, again: false, news: { life: { ...life, sign: { day, n }, shells: Math.min(99_999, life.shells + pays) }, sound: n % 7 ? 'clang' : 'win', big: n % 7 === 0, say: join({ en: `Signed in: day ${n}`, zh: `签到成功，连续 ${n} 天` }, plus(pays)) } }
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
  if (short > 0) return { life, sound: 'miss', say: { en: `${short} M2 Coin short`, zh: `还差 ${short} M2 Coin` } }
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
    { en: `You have ${life.shells} M2 Coin. The bear-eared cottage takes them.`, zh: `你有 ${life.shells} M2 Coin，可以去熊耳朵小屋换东西。` },
  ]
}

const num = (x: unknown, max: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(0, Math.min(max, x)) : 0)
/** saves from when there were three beds, one crop each: what stood in them stands in the first three plots */
const moved = (beds: unknown): Farm => ({ ...NEW_FARM, plots: NEW_FARM.plots.map((_, i) => { const b = (Array.isArray(beds) && i < 3 ? beds[i] : null) as { due?: unknown } | null; const id = (['radish', 'berry', 'pumpkin'] as SeedId[])[i]; return b && typeof b.due === 'number' && Number.isFinite(b.due) ? { id, at: Math.floor(b.due - SEED[id].mins * 60_000), round: 1, fixed: 30, fed: 0 } : null }) })
const cleanSign = (x: unknown): Life['sign'] => { const o = (typeof x === 'object' && x !== null ? x : {}) as { day?: unknown; n?: unknown }; return { day: typeof o.day === 'string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(o.day) ? o.day : '', n: Math.floor(num(o.n, 9999)) } }
/** a save can hold anything */
export function cleanLife(x: unknown): Life {
  if (typeof x !== 'object' || x === null) return NEW_LIFE
  const s = x as Record<string, unknown>
  const done = (typeof s.done === 'object' && s.done !== null ? s.done : {}) as Record<string, unknown>
  const [fish, larder] = [s.fish, s.larder].map((o) => (typeof o === 'object' && o !== null ? o : {}) as Record<string, unknown>)
  return {
    farm: s.farm === undefined ? moved(s.beds) : cleanFarm(s.farm),
    red: Math.floor(num(s.red, 5)),
    woke: s.woke === true,
    edge: cleanEdge(s.edge),
    pyjamas: s.pyjamas === true,
    mate: cleanMate(s.mate),
    waves: Math.max(0, Math.min(999, Math.floor(Number(s.waves) || 0))),
    shells: Math.floor(num(s.shells, 99_999)),
    dollars: Math.floor(num(s.dollars, 99_999)),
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
    barred: num(s.barred, 1e14),
    bank: cleanBank(s.bank),
    log: cleanTallies(s.log),
    dishes: DISH_IDS.filter((d) => Array.isArray(s.dishes) && s.dishes.includes(d)),
    finds: cleanFinds(s.finds),
    sign: cleanSign(s.sign),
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
