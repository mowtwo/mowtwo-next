import type { L } from '../../i18n/types.ts'
import type { Guest } from '../guests.ts'
import { type Body, dice, type Famous, type Role, type Troop, troopOf, type Who } from './troop.ts'

/**
 * The Hotpot Crest: squares, turns, and three kinds of soup that beat one another in a ring.
 * Only the rules; whoever draws it reads the news each move leaves behind.
 */
const l = (zh: string, en: string): L => ({ zh, en })
export type Soup = 'hot' | 'clear' | 'tomato'
export const SOUPS: Record<Soup, { name: L; beats: Soup; color: string }> = {
  hot: { name: l('红汤', 'Spicy'), beats: 'clear', color: '#ff5a3a' }, clear: { name: l('清汤', 'Clear'), beats: 'tomato', color: '#7ad8ff' }, tomato: { name: l('番茄', 'Tomato'), beats: 'hot', color: '#ffb03a' },
}
export const FOODS = ['ball', 'tofu', 'enoki', 'beef', 'noodle', 'garlic', 'egg', 'referee', 'freezer', 'waiter', 'parsley'] as const
export type FoodId = (typeof FOODS)[number]
export type Stats = { hp: number; atk: number; def: number; res: number; spd: number; move: number }
type Kind = { name: L; say: L; role: Role; soup: Soup; at: Stats; near: number; far: number; boss?: true }
export const FOOD: Record<FoodId, Kind> = {
  ball: { name: l('鱼丸兵', 'Fishball'), say: l('弹！', 'Boing!'), role: 'blade', soup: 'clear', at: { hp: 16, atk: 8, def: 2, res: 1, spd: 6, move: 4 }, near: 1, far: 1 },
  tofu: { name: l('冻豆腐', 'Frozen tofu'), say: l('我全身都是洞，打哪儿都是空的', 'I am mostly holes. Do your worst'), role: 'guard', soup: 'clear', at: { hp: 24, atk: 9, def: 6, res: 0, spd: 1, move: 3 }, near: 1, far: 1 },
  enoki: { name: l('金针菇', 'Enoki'), say: l('明天见', 'See you tomorrow'), role: 'mage', soup: 'tomato', at: { hp: 14, atk: 8, def: 1, res: 4, spd: 5, move: 4 }, near: 1, far: 2 },
  beef: { name: l('肥牛骑士', 'Beef roll rider'), say: l('七上八下，涮我！', 'Seven dips up, eight dips down!'), role: 'blade', soup: 'hot', at: { hp: 18, atk: 10, def: 3, res: 1, spd: 8, move: 6 }, near: 1, far: 1 },
  noodle: { name: l('宽粉射手', 'Wide noodle'), say: l('夹得起来算我输', 'Try picking me up'), role: 'shooter', soup: 'hot', at: { hp: 15, atk: 9, def: 2, res: 2, spd: 5, move: 4 }, near: 2, far: 3 },
  garlic: { name: l('蒜泥法师', 'Garlic mage'), say: l('今晚别想亲嘴', 'No kissing tonight'), role: 'mage', soup: 'hot', at: { hp: 14, atk: 10, def: 1, res: 5, spd: 4, move: 4 }, near: 1, far: 2 },
  egg: { name: l('鹌鹑蛋刺客', 'Quail egg'), say: l('你永远不知道我熟没熟', 'Am I done yet? You will never know'), role: 'blade', soup: 'tomato', at: { hp: 13, atk: 9, def: 1, res: 1, spd: 11, move: 5 }, near: 1, far: 1 },
  freezer: { name: l('冰柜看门人', 'The Freezer'), say: l('关门！冷气都跑了！', 'Shut that door! You are letting the cold out!'), role: 'guard', soup: 'clear', at: { hp: 40, atk: 12, def: 7, res: 2, spd: 3, move: 3 }, near: 1, far: 1, boss: true },
  referee: { name: l('鸳鸯锅裁判', 'The Referee of the Split Pot'), say: l('筷子过界！黄牌！', 'Chopsticks over the line! Yellow card!'), role: 'mage', soup: 'tomato', at: { hp: 44, atk: 13, def: 5, res: 6, spd: 7, move: 4 }, near: 1, far: 2, boss: true },
  waiter: { name: l('催台店长', 'The Manager Who Needs the Table'), say: l('您好，还有五分钟收台', 'Hello! Five minutes, please'), role: 'shooter', soup: 'hot', at: { hp: 48, atk: 14, def: 6, res: 5, spd: 9, move: 5 }, near: 1, far: 3, boss: true },
  parsley: { name: l('香菜大王', 'The Coriander King'), say: l('世上只有两种人：爱我的，和还没习惯的', 'There are two sorts of people: those who love me, and those who will'), role: 'mage', soup: 'tomato', at: { hp: 54, atk: 13, def: 6, res: 7, spd: 8, move: 3 }, near: 1, far: 2, boss: true },
}
/* -------------------------------------------------------------------- ground -- */
export type Tile = '.' | 'T' | 'H' | '~' | '#' | 'P' | 'F' | 'G'
export const TILE: Record<Tile, { name: L; cost: number; dodge: number; def: number; heal: number; does: L }> = {
  '.': { name: l('砧板', 'Chopping board'), cost: 1, dodge: 0, def: 0, heal: 0, does: l('平地', 'Nothing to hide behind') },
  T: { name: l('西兰花林', 'Broccoli wood'), cost: 2, dodge: 20, def: 1, heal: 0, does: l('回避 +20', 'Dodge +20') },
  H: { name: l('土豆山', 'Potato hill'), cost: 3, dodge: 10, def: 3, heal: 0, does: l('防御 +3', 'Defence +3') },
  F: { name: l('藕片堡垒', 'Lotus root fort'), cost: 1, dodge: 15, def: 2, heal: 0.1, does: l('防御 +2，每回合回一点血', 'Defence +2, mends a little') },
  P: { name: l('小铜锅', 'Little copper pot'), cost: 1, dodge: 0, def: 0, heal: 0.3, does: l('每回合回三成血', 'Mends a third each turn') },
  G: { name: l('出口', 'The way out'), cost: 1, dodge: 0, def: 0, heal: 0, does: l('走到这里就过关', 'Get here') },
  '~': { name: l('红汤', 'Boiling soup'), cost: 99, dodge: 0, def: 0, heal: 0, does: l('太烫，过不去', 'Far too hot') },
  '#': { name: l('冰块', 'Ice block'), cost: 99, dodge: 0, def: 0, heal: 0, does: l('过不去', 'No way through') },
}
/* ------------------------------------------------------------------- sauces -- */
export const SAUCES = {
  sesame: { name: l('麻酱', 'Sesame paste'), does: l('全队防御 +2', 'Everybody: defence +2'), color: '#c89a5a' },
  chilli: { name: l('小米辣', 'Bird’s eye chilli'), does: l('全队暴击 +12%', 'Everybody: critical +12%'), color: '#ff3a2a' },
  garlic: { name: l('蒜蓉', 'Crushed garlic'), does: l('全队攻击 +2', 'Everybody: attack +2'), color: '#f4ecd0' },
  oil: { name: l('香油碟', 'Sesame oil'), does: l('全队速度 +2', 'Everybody: speed +2'), color: '#ffc83a' },
  plum: { name: l('冰镇酸梅汤', 'Iced plum drink'), does: l('开局大招就攒好两格', 'Start with two thirds of the big move'), color: '#8a2a4a' },
  jelly: { name: l('红糖冰粉', 'Iced jelly'), does: l('每人每场挡掉第一下', 'The first hit each of you takes does nothing'), color: '#b0603a' },
  sticks: { name: l('超长公筷', 'Very long chopsticks'), does: l('近战也能隔一格夹人', 'Blades and guards reach one square further'), color: '#d8b07a' },
  apron: { name: l('一次性围裙', 'Paper apron'), does: l('不会被暴击', 'Nobody can be hit critically'), color: '#e8f0ff' },
  bell: { name: l('加菜铃', 'The bell on the table'), does: l('每回合第一个打倒敌人的，可以再动一次', 'The first of you to down somebody each turn goes again'), color: '#ffe066' },
  coupon: { name: l('免单券', 'A meal voucher'), does: l('打完仗，倒下的人全部回来', 'Whoever fell comes back after the fight'), color: '#6ae07a' },
} as const
export type SauceId = keyof typeof SAUCES
export const SAUCE_IDS = Object.keys(SAUCES) as SauceId[]

/* ------------------------------------------------------------------- people -- */
/** one of yours, between fights */
export type Mate = { id: Who; lv: number; xp: number; /** what the levels have added */ up: Stats; /** washing up, until somebody fetches them */ out?: boolean }
export type Unit = {
  n: number; side: 0 | 1; who: Body | FoodId; id: Who | null; food: FoodId | null; name: L; role: Role; soup: Soup; boss: boolean; lv: number; xp: number
  s: Stats; hp: number; near: number; far: number; x: number; z: number; done: boolean
  /** 0 … 3: three, and the big move is ready */ charge: number; /** turns left of being somebody bigger */ big: number; form: Famous | Body | null; mode: number
  shield: boolean; /** stands where it is until somebody comes near */ still: boolean; troop: Troop | null
}
const BASE: Record<Role, Stats> = {
  blade: { hp: 20, atk: 9, def: 4, res: 2, spd: 8, move: 5 }, guard: { hp: 25, atk: 10, def: 7, res: 1, spd: 4, move: 4 },
  shooter: { hp: 18, atk: 9, def: 3, res: 3, spd: 7, move: 5 }, mage: { hp: 17, atk: 10, def: 2, res: 6, spd: 6, move: 5 },
}
/** out of a hundred, each level */
const GROW: Record<Role, Omit<Stats, 'move'>> = {
  blade: { hp: 80, atk: 60, def: 35, res: 25, spd: 65 }, guard: { hp: 95, atk: 55, def: 65, res: 20, spd: 25 }, shooter: { hp: 70, atk: 60, def: 30, res: 30, spd: 55 }, mage: { hp: 65, atk: 70, def: 20, res: 60, spd: 45 },
}
export const NOTHING: Stats = { hp: 0, atk: 0, def: 0, res: 0, spd: 0, move: 0 }
const SOUP_OF: Record<Troop['hue'], Soup> = { fire: 'hot', red: 'hot', gold: 'tomato', green: 'tomato', violet: 'tomato', blue: 'clear', white: 'clear' }
export const soupOf = (t: Troop): Soup => SOUP_OF[t.hue]
export const mate = (id: Who, lv = 1, r: () => number = Math.random, t = troopOf(id)): Mate => { const m: Mate = { id, lv: 1, xp: 0, up: { ...NOTHING } }; while (m.lv < lv) grow(m, t.role, r); return m }
export function grow(m: Mate, role: Role, r: () => number) {
  const g = GROW[role]; const got: Partial<Stats> = {}
  m.lv++
  for (const k of ['hp', 'atk', 'def', 'res', 'spd'] as const) if (r() * 100 < g[k]) { m.up[k]++; got[k] = 1 }
  if (!Object.keys(got).length) { m.up.hp++; got.hp = 1 }
  return got
}
export const statsOf = (m: Mate, t: Troop, sauces: readonly SauceId[] = []): Stats => {
  const b = BASE[t.role]; const dear = Math.floor(t.cost / 2)
  return { hp: b.hp + m.up.hp + dear, atk: b.atk + m.up.atk + (dear > 1 ? 1 : 0) + (sauces.includes('garlic') ? 2 : 0), def: b.def + m.up.def + (sauces.includes('sesame') ? 2 : 0), res: b.res + m.up.res + (sauces.includes('sesame') ? 2 : 0), spd: b.spd + m.up.spd + (sauces.includes('oil') ? 2 : 0), move: b.move }
}
/* -------------------------------------------------------------------- fight -- */
export type Aim = { rout: true } | { boss: true } | { hold: number } | { reach: true }
export type Level = { name: L; rows: string[]; foes: { who: FoodId; at: [number, number]; lv: number; still?: boolean }[]; /** late arrivals */ late?: { turn: number; who: FoodId; at: [number, number]; lv: number }[]; aim: Aim }
export type Strike = { by: number; to: number; hit: boolean; crit: boolean; dmg: number; /** what the one hit has left */ left: number; /** a friend standing next to it could not resist */ help?: boolean; shield?: boolean }
export type News =
  | { what: 'walk'; n: number; path: [number, number][] }
  | { what: 'fight'; a: number; b: number; strikes: Strike[] }
  | { what: 'ult'; n: number; at: [number, number]; strikes: Strike[] }
  | { what: 'big'; n: number }
  | { what: 'small'; n: number }
  | { what: 'fall'; n: number }
  | { what: 'heal'; n: number; hp: number }
  | { what: 'level'; n: number; lv: number; got: Partial<Stats> }
  | { what: 'again'; n: number }
  | { what: 'come'; n: number }
  | { what: 'turn'; side: 0 | 1; turn: number }
  | { what: 'end'; won: boolean }
export type Odds = { dmg: number; hit: number; crit: number; times: number }
const at = (x: number, z: number) => `${x},${z}`
const far = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.abs(a.x - b.x) + Math.abs(a.z - b.z)

export class Field {
  w: number
  h: number
  tiles: Tile[][]
  units: Unit[] = []
  turn = 1
  side: 0 | 1 = 0
  over: 'won' | 'lost' | null = null
  news: News[] = []
  level: Level
  sauces: readonly SauceId[]
  team: Mate[]
  private r: () => number
  private n = 0
  private rang = false
  constructor(level: Level, team: Mate[], sauces: readonly SauceId[], seed: number, friends: Guest[] = []) {
    this.level = level; this.sauces = sauces; this.team = team; this.r = dice(seed)
    this.h = level.rows.length; this.w = level.rows[0].length
    const starts: [number, number][] = []
    this.tiles = level.rows.map((row, z) => [...row].map((c, x): Tile => { if (c === '@') { starts.push([x, z]); return '.' } return c as Tile }))
    team.filter((m) => !m.out).slice(0, starts.length).forEach((m, i) => {
      const t = troopOf(m.id, friends.find((g) => g.id === m.id)); const s = statsOf(m, t, sauces)
      const reach = t.role === 'shooter' ? [2, 3] : t.role === 'mage' ? [1, 2] : [1, sauces.includes('sticks') ? 2 : 1]
      this.units.push({ n: this.n++, side: 0, who: m.id, id: m.id, food: null, name: t.name, role: t.role, soup: soupOf(t), boss: false, lv: m.lv, xp: m.xp, s, hp: s.hp, near: reach[0], far: reach[1], x: starts[i][0], z: starts[i][1], done: false, charge: sauces.includes('plum') ? 2 : 0, big: 0, form: t.form, mode: t.mode, shield: sauces.includes('jelly'), still: false, troop: t })
    })
    for (const f of level.foes) this.enter(f.who, f.at, f.lv, !!f.still)
  }
  private enter(who: FoodId, [x, z]: [number, number], lv: number, still: boolean) {
    const k = FOOD[who]; const up = lv - 1
    const s: Stats = { hp: k.at.hp + Math.round(up * (k.boss ? 1.6 : 1.25)), atk: k.at.atk + Math.round(up * 0.62), def: k.at.def + Math.round(up * 0.4), res: k.at.res + Math.round(up * 0.36), spd: k.at.spd + Math.round(up * 0.45), move: k.at.move }
    const u: Unit = { n: this.n++, side: 1, who, id: null, food: who, name: k.name, role: k.role, soup: k.soup, boss: !!k.boss, lv, xp: 0, s, hp: s.hp, near: k.near, far: k.far, x, z, done: false, charge: 0, big: 0, form: null, mode: 0, shield: false, still, troop: null }
    this.units.push(u)
    return u
  }
  tile(x: number, z: number): Tile | null { return this.tiles[z]?.[x] ?? null }
  on(x: number, z: number) { return this.units.find((u) => u.hp > 0 && u.x === x && u.z === z) ?? null }
  get(n: number) { return this.units.find((u) => u.n === n)! }
  alive(side: 0 | 1) { return this.units.filter((u) => u.side === side && u.hp > 0) }
  /** everywhere somebody can stand this turn, and the way there */
  reach(u: Unit, steps = u.s.move): Map<string, { x: number; z: number; cost: number; from: string | null }> {
    const out = new Map([[at(u.x, u.z), { x: u.x, z: u.z, cost: 0, from: null as string | null }]])
    const open = [{ x: u.x, z: u.z, cost: 0 }]
    while (open.length) {
      open.sort((a, b) => a.cost - b.cost)
      const c = open.shift()!
      if (c.cost > out.get(at(c.x, c.z))!.cost) continue
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const [x, z] = [c.x + dx, c.z + dz]; const t = this.tile(x, z)
        if (!t) continue
        const cost = c.cost + TILE[t].cost; const who = this.on(x, z)
        if (cost > steps || (who && who.side !== u.side) || cost >= (out.get(at(x, z))?.cost ?? 1e9)) continue
        out.set(at(x, z), { x, z, cost, from: at(c.x, c.z) }); open.push({ x, z, cost })
      }
    }
    return out
  }
  /** where of that you can stop */
  stops(u: Unit, steps?: number) { return [...this.reach(u, steps).values()].filter((p) => { const o = this.on(p.x, p.z); return !o || o === u }) }
  path(u: Unit, x: number, z: number): [number, number][] {
    const all = this.reach(u, 60); const out: [number, number][] = []
    for (let k: string | null = at(x, z); k; k = all.get(k)?.from ?? null) { const p = all.get(k); if (!p) return []; out.unshift([p.x, p.z]) }
    return out
  }
  can(u: Unit, foe: Unit, from: { x: number; z: number } = u) { const d = far(from, foe); return d >= u.near && d <= u.far }
  /** everything the other side could hit next turn */
  danger(side: 0 | 1 = 1) {
    const out = new Set<string>()
    for (const u of this.alive(side)) for (const p of u.still ? [u] : this.stops(u)) for (let dx = -u.far; dx <= u.far; dx++) for (let dz = -u.far; dz <= u.far; dz++) { const d = Math.abs(dx) + Math.abs(dz); if (d >= u.near && d <= u.far && this.tile(p.x + dx, p.z + dz)) out.add(at(p.x + dx, p.z + dz)) }
    return out
  }
  odds(a: Unit, b: Unit, from: { x: number; z: number } = a, to: { x: number; z: number } = b): Odds {
    const ground = TILE[this.tile(to.x, to.z)!]; void from
    const ring = SOUPS[a.soup].beats === b.soup ? 1 : SOUPS[b.soup].beats === a.soup ? -1 : 0
    const wall = (a.role === 'mage' ? b.s.res : b.s.def) + ground.def + (b.big ? 2 : 0)
    return {
      dmg: Math.max(1, a.s.atk + (a.big ? 4 : 0) + ring * 2 - wall), hit: Math.max(20, Math.min(100, 88 + (a.s.spd - b.s.spd) * 2 + ring * 12 - ground.dodge)),
      crit: this.sauces.includes('apron') && a.side ? 0 : Math.max(0, 4 + Math.floor(a.s.spd / 3) + (a.side === 0 && this.sauces.includes('chilli') ? 12 : 0)), times: a.s.spd + (a.big ? 2 : 0) >= b.s.spd + 5 ? 2 : 1,
    }
  }
  private hit(a: Unit, b: Unit, o: { dmg: number; hit: number; crit: number }, out: Strike[], help = false) {
    // two rolls and their middle: what looks likely nearly always happens
    const hit = ((this.r() + this.r()) / 2) * 100 < o.hit; const crit = hit && this.r() * 100 < o.crit
    let dmg = hit ? o.dmg * (crit ? 2 : 1) : 0
    const shield = hit && b.shield
    if (shield) { b.shield = false; dmg = 0 }
    b.hp = Math.max(0, b.hp - dmg); b.still = false
    out.push({ by: a.n, to: b.n, hit, crit, dmg, left: b.hp, ...(help ? { help } : {}), ...(shield ? { shield } : {}) })
  }
  walk(u: Unit, x: number, z: number) {
    if (u.x === x && u.z === z) return
    const path = this.path(u, x, z)
    u.x = x; u.z = z
    this.news.push({ what: 'walk', n: u.n, path })
  }
  fight(a: Unit, b: Unit) {
    const s: Strike[] = []
    const [x, y] = [this.odds(a, b), this.odds(b, a)]; const back = this.can(b, a)
    const live = () => a.hp > 0 && b.hp > 0
    this.hit(a, b, x, s)
    if (live()) { const pal = this.alive(a.side).find((q) => q !== a && far(q, b) === 1 && this.r() < 0.35); if (pal) { const o = this.odds(pal, b); this.hit(pal, b, { dmg: Math.max(1, Math.floor(o.dmg / 2)), hit: o.hit, crit: 0 }, s, true) } }
    if (live() && back) this.hit(b, a, y, s)
    if (live() && x.times > 1) this.hit(a, b, x, s)
    if (live() && back && y.times > 1) this.hit(b, a, y, s)
    this.news.push({ what: 'fight', a: a.n, b: b.n, strikes: s })
    for (const u of [a, b]) if (u.hp > 0) u.charge = Math.min(3, u.charge + 1)
    this.after(a, [b]); this.after(b, [a], false)
    this.rest(a, b.hp <= 0)
  }
  /** three fights and it is ready: those who can change, change; the rest let go of it */
  ready(u: Unit) { return u.side === 0 && u.charge >= 3 && !u.big }
  changes(u: Unit) { return !!u.form }
  grow(u: Unit) { u.charge = 0; u.big = 3; u.hp = Math.min(u.s.hp, u.hp + Math.round(u.s.hp * 0.4)); this.news.push({ what: 'big', n: u.n }) }
  /** where it could land, and who would be under it */
  blast(u: Unit, x: number, z: number) { return Math.abs(u.x - x) + Math.abs(u.z - z) <= 4 ? this.units.filter((q) => q.hp > 0 && q.side !== u.side && Math.abs(q.x - x) <= 1 && Math.abs(q.z - z) <= 1) : [] }
  ult(u: Unit, x: number, z: number) {
    const s: Strike[] = []; const hit = this.blast(u, x, z)
    u.charge = 0
    for (const b of hit) { const o = this.odds(u, b); const near = b.x === x && b.z === z; this.hit(u, b, { dmg: Math.round(o.dmg * (near ? 1.6 : 1)) + 3, hit: 100, crit: 0 }, s) }
    this.news.push({ what: 'ult', n: u.n, at: [x, z], strikes: s })
    this.after(u, hit); this.rest(u, hit.some((b) => b.hp <= 0))
  }
  wait(u: Unit) { this.rest(u, false) }
  private after(a: Unit, hit: Unit[], first = true) {
    for (const b of hit) if (b.hp <= 0 && first) this.news.push({ what: 'fall', n: b.n })
    if (!first && a.hp > 0 && hit[0].hp <= 0) this.news.push({ what: 'fall', n: hit[0].n })
    if (a.side || a.hp <= 0 || !hit.length) return
    const m = this.team.find((q) => q.id === a.id)
    if (!m) return
    m.xp += hit.reduce((s, b) => s + (b.hp <= 0 ? (b.boss ? 100 : 45) + Math.max(0, b.lv - a.lv) * 6 : 14), 0)
    while (m.xp >= 100) {
      m.xp -= 100
      const got = grow(m, a.role, this.r)
      for (const [k, v] of Object.entries(got)) a.s[k as keyof Stats] += v
      a.hp += got.hp ?? 0; a.lv = m.lv
      this.news.push({ what: 'level', n: a.n, lv: m.lv, got })
    }
    a.xp = m.xp
  }
  private rest(u: Unit, downed: boolean) {
    u.done = true
    if (downed && u.side === 0 && u.hp > 0 && !this.rang && this.sauces.includes('bell')) { this.rang = true; u.done = false; this.news.push({ what: 'again', n: u.n }) }
    this.check()
  }
  private check() {
    if (this.over) return
    const aim = this.level.aim
    const [us, them] = [this.alive(0), this.alive(1)]
    if (!us.length) this.over = 'lost'
    else if ('boss' in aim ? !them.some((u) => u.boss) : 'reach' in aim ? us.some((u) => u.done && this.tile(u.x, u.z) === 'G') || !them.length : !them.length && !(this.level.late ?? []).some((q) => q.turn > this.turn)) this.over = 'won'
    if (this.over) this.news.push({ what: 'end', won: this.over === 'won' })
  }
  /** yours are done: theirs start */
  end() {
    if (this.over) return
    if (this.side === 1) {
      this.turn++
      const aim = this.level.aim
      if ('hold' in aim && this.turn > aim.hold) { this.over = 'won'; this.news.push({ what: 'end', won: true }); return }
      for (const q of this.level.late ?? []) if (q.turn === this.turn) { const free = [q.at, ...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]): [number, number] => [q.at[0] + x, q.at[1] + z])].find(([x, z]) => { const t = this.tile(x, z); return t && TILE[t].cost < 9 && !this.on(x, z) }); if (free) this.news.push({ what: 'come', n: this.enter(q.who, free, q.lv, false).n }) }
    }
    this.side = this.side ? 0 : 1; this.rang = false
    this.news.push({ what: 'turn', side: this.side, turn: this.turn })
    for (const u of this.alive(this.side)) {
      u.done = false
      if (u.big && !--u.big) this.news.push({ what: 'small', n: u.n })
      const heal = Math.min(u.s.hp - u.hp, Math.round(u.s.hp * TILE[this.tile(u.x, u.z)!].heal))
      if (heal > 0) { u.hp += heal; this.news.push({ what: 'heal', n: u.n, hp: heal }) }
    }
  }
  /** one of theirs makes up its mind (or one of yours, if you would rather watch); false: that was the last of them */
  think(): boolean {
    if (this.over) return false
    const u = this.alive(this.side).find((q) => !q.done)
    if (!u) return false
    if (this.ready(u) && this.changes(u)) this.grow(u)
    const them = this.alive(u.side ? 0 : 1)
    let best: { p: { x: number; z: number }; b: Unit; v: number } | null = null
    const spots = u.still && !them.some((b) => far(u, b) <= u.s.move + u.far) ? [{ x: u.x, z: u.z }] : this.stops(u)
    for (const p of spots) for (const b of them) {
      if (!this.can(u, b, p)) continue
      const o = this.odds(u, b, p); const ground = TILE[this.tile(p.x, p.z)!]
      const back = this.can(b, u, b) || (far(p, b) >= b.near && far(p, b) <= b.far) ? this.odds(b, u, b, p) : null
      const deal = Math.min(b.hp, o.dmg * o.times * (o.hit / 100)); const kill = o.dmg * o.times >= b.hp
      const v = deal * 2 + (kill ? 14 * (o.hit / 100) : 0) - (back && !kill ? back.dmg * back.times * (back.hit / 100) * (u.side ? 0.5 : 1.2) : 0) + ground.def * 0.6 + ground.dodge * 0.05 + (b.boss ? 3 : 0)
      if (!best || v > best.v) best = { p, b, v }
    }
    if (this.ready(u) && !this.changes(u)) { let top: { x: number; z: number; v: number } | null = null; for (const b of them) { const v = this.blast(u, b.x, b.z).length; if (v && (!top || v > top.v)) top = { x: b.x, z: b.z, v } } if (top) { this.ult(u, top.x, top.z); return true } }
    if (best) { u.still = false; this.walk(u, best.p.x, best.p.z); this.fight(u, best.b); return true }
    if (!u.still) {
      // nobody in reach: go towards the nearest, by the way there really is
      const aim = this.level.aim; const all = this.reach(u, 60)
      const goal = u.side === 0 && 'reach' in aim ? [...all.values()].filter((p) => this.tile(p.x, p.z) === 'G') : them.map((b) => ({ x: b.x, z: b.z }))
      let to: { x: number; z: number; v: number } | null = null
      const flow = this.flow(goal)
      for (const p of this.stops(u)) { const v = flow.get(at(p.x, p.z)) ?? 1e6; if (!to || v < to.v) to = { x: p.x, z: p.z, v } }
      if (to) this.walk(u, to.x, to.z)
    }
    this.wait(u)
    return true
  }
  private flow(goals: { x: number; z: number }[]) {
    const out = new Map(goals.map((g) => [at(g.x, g.z), 0])); const open = goals.map((g) => ({ ...g, c: 0 }))
    while (open.length) { open.sort((a, b) => a.c - b.c); const q = open.shift()!; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const [x, z] = [q.x + dx, q.z + dz]; const t = this.tile(x, z); if (!t || TILE[t].cost > 9) continue; const c = q.c + TILE[t].cost; if (c < (out.get(at(x, z)) ?? 1e9)) { out.set(at(x, z), c); open.push({ x, z, c }) } } }
    return out
  }
  /** when it is over: who is washing up */
  settle() { for (const m of this.team) { const u = this.units.find((q) => q.side === 0 && q.id === m.id); if (u && u.hp <= 0) m.out = !this.sauces.includes('coupon') } }
}
