import type { L } from '../../i18n/types.ts'
import type { FoodId } from './emblem.ts'
import { cast as skill, champion, Melee, nearTo, restSkills, type Skill, START, type Unit, useSkills } from './melee.ts'
import { dice, pick, type Troop } from './troop.ts'

/** 《冰柜地窖》: under the hotpot house there is a freezer, and under that another. Things live there; they are wearing your clothes. */
const l = (zh: string, en: string): L => ({ zh, en })
const { max, min, floor, round } = Math
export const SLOTS = ['hand', 'head', 'body', 'feet', 'ring', 'luck'] as const
export type Slot = (typeof SLOTS)[number]
export const SLOT: Record<Slot, { name: L; d: string; what: L[] }> = {
  hand: { name: l('武器', 'Weapon'), d: 'M5 19 17 5l2 2L7 19ZM6 14l5 5', what: [l('擀面杖', 'Rolling pin'), l('漏勺', 'Slotted spoon'), l('冻鱼', 'Frozen fish'), l('加长筷子', 'Extra-long chopsticks'), l('烧烤夹', 'Tongs')] },
  head: { name: l('帽子', 'Hat'), d: 'M4 16h16M7 16c0-7 2-9 5-9s5 2 5 9', what: [l('厨师帽', 'Chef’s hat'), l('浴帽', 'Shower cap'), l('锅盖', 'Pot lid'), l('外卖头盔', 'Courier helmet')] },
  body: { name: l('衣服', 'Coat'), d: 'M8 4 4 7l2 4 2-1v10h8V10l2 1 2-4-4-3-2 2h-4Z', what: [l('围裙', 'Apron'), l('军大衣', 'Army greatcoat'), l('格子衬衫', 'Checked shirt'), l('冲锋衣', 'Shell jacket')] },
  feet: { name: l('鞋', 'Shoes'), d: 'M5 6h5v7l9 3v3H5Z', what: [l('洞洞鞋', 'Foam clogs'), l('老布鞋', 'Cloth shoes'), l('雨靴', 'Wellingtons'), l('一只拖鞋', 'One slipper')] },
  ring: { name: l('戒指', 'Ring'), d: 'M12 8a6 6 0 1 0 0 12a6 6 0 0 0 0-12ZM9 4h6l-3 4Z', what: [l('易拉罐环', 'Ring pull'), l('洋葱圈', 'Onion ring'), l('钥匙圈', 'Key ring'), l('橡皮筋', 'Rubber band')] },
  luck: { name: l('护身符', 'Charm'), d: 'M12 3l2.500 6 6.500.500-5 4 1.800 6.500-5.800-3.500L6.200 20 8 13.500 3 9.500 9.500 9Z', what: [l('过期会员卡', 'Expired club card'), l('幸运小票', 'Lucky receipt'), l('冰箱贴', 'Fridge magnet'), l('半张优惠券', 'Half a voucher')] },
}
export const RANKS: { name: L; c: string; n: number; k: number }[] = [
  { name: l('剩菜', 'Leftover'), c: '#aab4bc', n: 1, k: 1 }, { name: l('家常', 'Home-made'), c: '#6ad48a', n: 2, k: 1.12 }, { name: l('招牌', 'House special'), c: '#5aa8ff', n: 3, k: 1.25 }, { name: l('限定', 'Limited'), c: '#c88aff', n: 4, k: 1.4 }, { name: l('隐藏菜单', 'Off the menu'), c: '#ffb03a', n: 4, k: 1.65 },
]
export type Stat = 'atk' | 'hp' | 'def' | 'crit' | 'drink' | 'haste' | 'speed' | 'coins' | 'quick'
/** what it is called, what one level of it is worth, and how it is written */
export const STAT: Record<Stat, { name: L; base: number; per: number; pct: boolean; most: number }> = {
  atk: { name: l('攻击', 'Attack'), base: 5, per: 1.9, pct: false, most: 1e9 }, hp: { name: l('血量', 'HP'), base: 40, per: 15, pct: false, most: 1e9 }, def: { name: l('防御', 'Defence'), base: 2, per: 0.75, pct: false, most: 1e9 },
  crit: { name: l('暴击', 'Critical'), base: 0.04, per: 0.0012, pct: true, most: 0.7 }, drink: { name: l('打人回血', 'Life from blows'), base: 0.02, per: 0.0005, pct: true, most: 0.2 }, haste: { name: l('技能冷却', 'Skill rest'), base: 0.04, per: 0.001, pct: true, most: 0.5 },
  speed: { name: l('移速', 'Speed'), base: 0.04, per: 0.0008, pct: true, most: 0.45 }, quick: { name: l('攻速', 'Attack speed'), base: 0.05, per: 0.0012, pct: true, most: 0.8 }, coins: { name: l('多掉零钱', 'More change'), base: 0.12, per: 0.003, pct: true, most: 3 },
}
/** what only the best of them can do */
export const QUIRKS = {
  ring: { name: l('打一下，炸一圈', 'Every fifth blow bursts') }, ice: { name: l('打中的人会变慢', 'Whoever you hit slows down') }, two: { name: l('大招冷却减半', 'The big one rests half as long') }, thorn: { name: l('谁打你谁也疼', 'Whoever hits you is hit back') }, last: { name: l('每层能站起来一次', 'Get up again, once a floor') },
} as const
export type Quirk = keyof typeof QUIRKS
export type Item = { n: number; slot: Slot; what: number; rank: number; lv: number; up: number; stats: [Stat, number][]; quirk?: Quirk }
export type Bag = { v: 1; lv: number; xp: number; coins: number; on: Partial<Record<Slot, Item>>; bag: Item[]; deep: number; cola: number; n: number }
export const fresh = (): Bag => ({ v: 1, lv: 1, xp: 0, coins: 0, on: {}, bag: [], deep: 1, cola: 3, n: 0 })
export const ROOM = 24
export const needFor = (lv: number) => round(60 * lv ** 1.45)
const MAIN: Record<Slot, Stat> = { hand: 'atk', head: 'hp', body: 'def', feet: 'speed', ring: 'crit', luck: 'haste' }
const value = (s: Stat, lv: number, rank: number, roll: number) => { const q = STAT[s]; const v = (q.base + q.per * lv) * RANKS[rank].k * (0.8 + roll * 0.4); return q.pct ? round(v * 1000) / 1000 : max(1, round(v)) }
export function forge(lv: number, rank: number, r: () => number, n: number, slot: Slot = pick(SLOTS, r)): Item {
  const main = MAIN[slot]; const stats: [Stat, number][] = [[main, value(main, lv, rank, r()) * (STAT[main].pct ? 1 : 1.5)]]
  const rest = (Object.keys(STAT) as Stat[]).filter((s) => s !== main)
  while (stats.length < RANKS[rank].n + 1 && rest.length) { const s = rest.splice(floor(r() * rest.length), 1)[0]; stats.push([s, value(s, lv, rank, r()) * (STAT[s].pct ? 1 : 0.7)]) }
  return { n, slot, what: floor(r() * SLOT[slot].what.length), rank, lv, up: 0, stats: stats.map(([s, v]) => [s, STAT[s].pct ? round(v * 1000) / 1000 : max(1, round(v))]), ...(rank === 4 ? { quirk: pick(Object.keys(QUIRKS) as Quirk[], r) } : {}) }
}
export const statOf = (i: Item, s: Stat) => (i.stats.find((q) => q[0] === s)?.[1] ?? 0) * (1 + i.up * 0.12)
export const total = (b: Bag, s: Stat) => min(STAT[s].most, SLOTS.reduce((n, k) => n + (b.on[k] ? statOf(b.on[k]!, s) : 0), 0))
/** one number for how good it is, so that nobody has to do sums */
export const worth = (i: Item) => round(statOf(i, 'atk') * 5 + statOf(i, 'hp') * 0.55 + statOf(i, 'def') * 9 + (statOf(i, 'crit') + statOf(i, 'quick')) * 260 + statOf(i, 'drink') * 600 + statOf(i, 'haste') * 200 + statOf(i, 'speed') * 160 + statOf(i, 'coins') * 20 + (i.quirk ? 60 : 0))
export const priceOf = (i: Item) => round((4 + i.lv * 1.5) * (1 + i.rank) ** 1.35)
export const upCost = (i: Item) => round((20 + i.lv * 6) * (1 + i.up) ** 1.4 * (1 + i.rank * 0.3))
export const UP = 10
export const wear = (b: Bag, i: Item) => { const was = b.on[i.slot]; b.bag = b.bag.filter((q) => q !== i); if (was) b.bag.push(was); b.on[i.slot] = i }
export const sell = (b: Bag, i: Item) => { b.bag = b.bag.filter((q) => q !== i); b.coins += priceOf(i) }
export const better = (b: Bag, i: Item) => worth(i) > (b.on[i.slot] ? worth(b.on[i.slot]!) : 0)
export const improve = (b: Bag, i: Item) => { const c = upCost(i); if (i.up >= UP || b.coins < c) return false; b.coins -= c; i.up++; return true }
/** what somebody wearing all this takes along to the other games: a little, for the joke of it */
export const lend = (b: Bag) => ({ atk: min(24, total(b, 'atk') * 0.08), hp: min(220, total(b, 'hp') * 0.1), def: min(8, total(b, 'def') * 0.08) })
export type Drop = { x: number; z: number; item?: Item; coins?: number; cola?: true; t: number }
const FOES: { food: FoodId; hp: number; atk: number; gap: number; range: number; speed: number; def: number; from: number }[] = [
  { food: 'ball', hp: 70, atk: 9, gap: 1.1, range: 1.1, speed: 3, def: 0, from: 1 }, { food: 'tofu', hp: 130, atk: 11, gap: 1.3, range: 1.1, speed: 2.5, def: 8, from: 1 }, { food: 'enoki', hp: 55, atk: 11, gap: 1.5, range: 4.6, speed: 2.7, def: 0, from: 2 },
  { food: 'beef', hp: 150, atk: 17, gap: 1.2, range: 1.2, speed: 4.1, def: 4, from: 4 }, { food: 'egg', hp: 60, atk: 26, gap: 1.8, range: 1.1, speed: 3.8, def: 0, from: 5 }, { food: 'noodle', hp: 90, atk: 17, gap: 1.3, range: 5.4, speed: 2.7, def: 0, from: 7 }, { food: 'garlic', hp: 110, atk: 22, gap: 2, range: 4.6, speed: 2.4, def: 2, from: 9 },
]
const BOSS: FoodId[] = ['freezer', 'referee', 'waiter', 'parsley']
export const BOSSES: Partial<Record<FoodId, L>> = { freezer: l('没插电的冰柜', 'The unplugged freezer'), referee: l('最后一片肉的裁判', 'Judge of the last slice'), waiter: l('微笑服务员', 'The smiling waiter'), parsley: l('香菜大王', 'King Coriander') }
/** rooms and the ways between them, on a sheet of squares */
export function dig(seed: number, boss: boolean): { rows: string[]; rooms: { x: number; z: number; w: number; d: number }[] } {
  const r = dice(seed); const [W, H] = [44, 34]; const g = Array.from({ length: H }, () => Array<string>(W).fill('#'))
  // nine places a room could be; not all of them are one
  const cells = Array.from({ length: 9 }, (_, i) => i); const rooms: { x: number; z: number; w: number; d: number }[] = []; const at = new Map<number, number>()
  const skip = new Set<number>(); while (skip.size < (boss ? 3 : 1)) skip.add([1, 3, 5, 7][floor(r() * 4)])
  for (const i of cells) { if (skip.has(i)) continue; const big = boss && i === 8; const w = big ? 12 : 7 + floor(r() * 5); const d = big ? 10 : 5 + floor(r() * 4); const [cx, cz] = [7 + (i % 3) * 15, 6 + floor(i / 3) * 11]; const x = max(1, min(W - w - 1, cx - (w >> 1))); const z = max(1, min(H - d - 1, cz - (d >> 1))); at.set(i, rooms.length); rooms.push({ x, z, w, d }); for (let a = 0; a < d; a++) for (let b = 0; b < w; b++) g[z + a][x + b] = '.' }
  const hall = (a: number, b: number) => { const [p, q] = [rooms[a], rooms[b]]; let [x, z] = [p.x + (p.w >> 1), p.z + (p.d >> 1)]; const [tx, tz] = [q.x + (q.w >> 1), q.z + (q.d >> 1)]; const go = () => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (g[z + i]?.[x + j] === '#' && z + i < H - 1 && x + j < W - 1) g[z + i][x + j] = ',' }; const first = r() < 0.5; for (const k of first ? [0, 1] : [1, 0]) if (k) while (z !== tz) { z += Math.sign(tz - z); go() } else while (x !== tx) { x += Math.sign(tx - x); go() } }
  // everybody joined to somebody already joined
  const done = [0]; for (let i = 1; i < rooms.length; i++) { const c = (j: number) => ({ x: rooms[j].x + rooms[j].w / 2, z: rooms[j].z + rooms[j].d / 2 }); const near = [...done].sort((a, b) => nearTo(c(a), c(i)) - nearTo(c(b), c(i))); hall(near[0], i); if (near[1] !== undefined && r() < 0.4) hall(near[1], i); done.push(i) }
  // a crate here and there, never in a doorway
  for (const q of rooms) if (q.w > 7 && r() < 0.75) for (const [a, b] of [[2, 1], [q.w - 3, q.d - 2]]) if (r() < 0.8) g[q.z + b][q.x + a] = 'T'
  return { rows: g.map((q) => q.join('')), rooms }
}
export class Cellar {
  m!: Melee
  me!: Unit
  floor = 1
  rows: string[] = []
  drops: Drop[] = []
  stairs = { x: 0, z: 0, open: true }
  chests: { x: number; z: number; open: boolean }[] = []
  boss: Unit | null = null
  t = 0
  out = false
  kills = 0
  bag: Bag
  self: Troop
  auto: boolean
  shout: ((word: L, tone: 'good' | 'bad' | 'any') => void) | null = null
  /** something was picked up, or somebody grew */
  got: (i: Item | null, coins: number) => void = () => {}
  /** squares you have been near: the rest of the map keeps quiet */
  seen = new Set<number>()
  private r: () => number
  private blows = 0
  private saved = false
  private wit = 0
  private lastHp = 0
  constructor(seed: number, self: Troop, bag: Bag, at = 1, auto = false) { this.r = dice(seed); this.self = self; this.bag = bag; this.auto = auto; this.enter(at) }
  enter(n: number) {
    const b = this.bag; const r = this.r; this.floor = n; b.deep = max(b.deep, n); this.drops = []; this.chests = []; this.boss = null; this.saved = false; this.seen.clear()
    const big = n % 5 === 0; const { rows, rooms } = dig(floor(r() * 1e9), big); this.rows = rows.map((q) => q.replaceAll('T', '#').replaceAll(',', '.')); const shown = rows
    const m = this.m = new Melee(this.rows, r); this.rows = shown
    const mid = (q: (typeof rooms)[number]) => ({ x: q.x + (q.w >> 1), z: q.z + (q.d >> 1) })
    const s = mid(rooms[0]); this.me = champion(m, 0, this.self, s.x, s.z, { kind: 'me' }); this.dress(true)
    const e = mid(rooms.at(-1)!); this.stairs = { ...e, open: !big }
    const k = 1.185 ** (n - 1); const hit = 1.155 ** (n - 1)
    rooms.forEach((q, i) => {
      if (!i) return
      const last = i === rooms.length - 1; const c = mid(q)
      if (last && big) {
        const food = BOSS[(n / 5 - 1) % BOSS.length]; this.boss = m.add(1, 'boss', { food }, c.x, c.z, { hp: 1500 * k, atk: 34 * hit, gap: 1.4, range: 1.9, speed: 3, def: 10 + n, r: 0.9, sight: 8 }, { boss: true, size: 2, home: { ...c, far: 11 } }); return
      }
      const some = 3 + floor(r() * 3) + min(3, floor(n / 4)); const elite = r() < 0.32
      for (let j = 0; j < some; j++) {
        const f = pick(FOES.filter((o) => o.from <= n), r); let [x, z] = [c.x, c.z]
        for (let t = 0; t < 12; t++) { const [a, d] = [q.x + 1 + r() * (q.w - 2), q.z + 1 + r() * (q.d - 2)]; if (!m.blocked(a, d)) { x = a; z = d; break } }
        const boss = elite && !j; m.add(1, boss ? 'elite' : 'foe', { food: f.food }, x, z, { ...f, hp: f.hp * k * (boss ? 4 : 1), atk: f.atk * hit * (boss ? 1.5 : 1), sight: 6.5, r: boss ? 0.5 : 0.38 }, { home: { x, z, far: 12 }, size: boss ? 1.45 : 1, boss })
      }
      if (r() < 0.36) { const [x, z] = [q.x + q.w - 1.5, q.z + 0.5]; if (!m.blocked(x, z)) this.chests.push({ x, z, open: false }) }
    })
    m.onDie = (who) => this.fell(who)
  }
  /** what all of it on you comes to */
  dress(full = false) {
    const [u, b, s] = [this.me, this.bag, START[this.self.role]]; const share = u.hp / u.max
    u.lv = b.lv; u.max = round(s.hp * 0.55 + b.lv * 26 + total(b, 'hp')); u.atk = s.atk * 0.5 + b.lv * 3.2 + total(b, 'atk'); u.def = s.def + b.lv * 0.6 + total(b, 'def'); u.gap = s.gap / (1 + total(b, 'quick'))
    u.tag.crit = 0.05 + total(b, 'crit'); u.tag.drink = total(b, 'drink'); u.tag.haste = total(b, 'haste'); u.tag.power = 0.75 + b.lv * 0.045; u.hp = full ? u.max : max(1, round(u.max * share)); this.lastHp = u.hp
  }
  has(q: Quirk) { return SLOTS.some((s) => this.bag.on[s]?.quirk === q) }
  private rank(lift: number) { const v = this.r() - lift; return v < 0.012 ? 4 : v < 0.06 ? 3 : v < 0.2 ? 2 : v < 0.52 ? 1 : 0 }
  private loot(x: number, z: number, lift: number) { const near = (): [number, number] => { for (let i = 0; i < 8; i++) { const [a, b] = [x + this.r() * 2 - 1, z + this.r() * 2 - 1]; if (!this.m.blocked(a, b)) return [a, b] } return [x, z] }; const [a, b] = near(); this.drops.push({ x: a, z: b, t: 0, item: forge(this.floor, this.rank(lift), this.r, ++this.bag.n) }) }
  private fell(who: Unit) {
    if (who === this.me) { if (this.has('last') && !this.saved) { this.saved = true; who.dead = 0; who.hp = who.max * 0.5; this.m.burst(who, who.x, who.z, 4, who.atk * 2, { push: 2 }); this.shout?.(l('还没吃完，站起来了', 'Not done eating. Up again'), 'good'); return } this.out = true; const lost = floor(this.bag.coins * 0.1); this.bag.coins -= lost; return }
    if (who.side !== 1) return
    const k = who.kind === 'boss' ? 12 : who.kind === 'elite' ? 4 : 1; this.kills++; const b = this.bag
    b.xp += round((7 + this.floor * 3.2) * k); while (b.xp >= needFor(b.lv)) { b.xp -= needFor(b.lv); b.lv++; this.dress(); this.me.hp = this.me.max; this.me.lit = 1; this.shout?.(l(`升到 ${b.lv} 级`, `Level ${b.lv}`), 'good') }
    this.drops.push({ x: who.x, z: who.z, t: 0, coins: max(1, round((2 + this.floor * 0.9) * k * (0.7 + this.r() * 0.6) * (1 + total(b, 'coins')))) })
    if (who.kind === 'boss') { for (let i = 0; i < 4; i++) this.loot(who.x, who.z, i ? 0.1 : 0.05); this.stairs.open = true; this.shout?.(l('门开了，东西掉了一地', 'The door is open, and look at the floor'), 'good') } else if (this.r() < (k > 1 ? 1 : 0.17)) this.loot(who.x, who.z, k > 1 ? 0.06 : 0)
    if (this.r() < (k > 1 ? 0.5 : 0.05)) this.drops.push({ x: who.x + 0.4, z: who.z, t: 0, cola: true })
  }
  cast(k: Skill, x: number, z: number) { const ok = !this.out && skill(this.m, this.me, k, x, z); if (ok && k === 'r' && this.has('two')) this.me.tag.r *= 0.5; return ok }
  drink() { const b = this.bag; if (b.cola < 1 || this.me.hp >= this.me.max || this.out) return false; b.cola--; this.m.heal(this.me, this.me.max * 0.5); return true }
  down() { if (!this.stairs.open || nearTo(this.me, this.stairs) > 1.8 || this.out) return false; this.enter(this.floor + 1); return true }
  step(dt: number) {
    if (this.out) return void this.m.step(dt * 0.3)
    this.t += dt; const [m, u, b] = [this.m, this.me, this.bag]
    restSkills(u, dt); u.speed = (START[this.self.role].speed + 0.3) * (1 + total(b, 'speed')) + (u.tag.quick ? 1.4 : 0)
    if (this.auto) this.wander(dt)
    const from = m.news.length; m.step(dt)
    for (let i = from; i < m.news.length; i++) {
      const q = m.news[i]
      if (q.k !== 'hit') continue
      if (q.by === u && !q.crit && this.has('ice') && !q.to.fixed) q.to.slow = max(q.to.slow, 1.2)
      if (q.by === u && this.has('ring') && ++this.blows % 5 === 0 && i < from + 40) m.burst(u, q.to.x, q.to.z, 1.8, u.atk * 0.7)
      if (q.to === u && this.has('thorn') && !q.by.dead && i < from + 40) m.hurt(u, q.by, q.n * 0.5 + u.def)
    }
    if (u.hp < this.lastHp) u.tag.sore = 4
    this.lastHp = u.hp; u.tag.sore = max(0, (u.tag.sore ?? 0) - dt)
    if (!u.tag.sore && !u.dead) u.hp = min(u.max, u.hp + u.max * 0.035 * dt)
    for (let z = -5; z <= 5; z++) for (let x = -7; x <= 7; x++) { const [i, j] = [round(u.x) + x, round(u.z) + z]; if (i >= 0 && j >= 0 && i < m.w && j < m.h) this.seen.add(j * m.w + i) }
    for (const c of this.chests) if (!c.open && nearTo(c, u) < 1.5) { c.open = true; const n = 1 + floor(this.r() * 2); for (let i = 0; i < n; i++) this.loot(c.x, c.z, 0.05); this.drops.push({ x: c.x, z: c.z + 0.6, t: 0, coins: 8 + this.floor * 4 }) }
    this.drops = this.drops.filter((d) => {
      d.t += dt; const far = nearTo(d, u)
      if (d.t < 0.45 || far > (d.item ? 1.1 : 2.4)) return true
      if (d.coins) { b.coins += d.coins; this.got(null, d.coins); return false }
      if (d.cola) { if (b.cola >= 5) return true; b.cola++; this.got(null, 0); return false }
      if (b.bag.length >= ROOM) { if (far < 0.9 && !u.tag.full) { u.tag.full = 1; this.shout?.(l('背包满了，卖几件', 'The bag is full. Sell something'), 'bad') } return true }
      b.bag.push(d.item!); this.got(d.item!, 0); return false
    })
    if (b.bag.length < ROOM) u.tag.full = 0
    m.sweep((q) => q === u)
  }
  /** for the checks, and for those who would rather watch */
  private wander(dt: number) {
    const [u, b] = [this.me, this.bag]; this.wit -= dt
    if (this.wit > 0) return
    this.wit = 0.25; useSkills(this.m, u, 0.7); if (u.hp < u.max * 0.4) this.drink()
    for (const i of [...b.bag]) if (better(b, i)) { wear(b, i); this.dress() } else sell(b, i)
    for (const s of SLOTS) { const i = b.on[s]; if (i && b.coins > upCost(i) * 2 && improve(b, i)) this.dress() }
    if (u.foe) return
    const f = this.m.units.filter((q) => q.side === 1 && !q.dead); const go = [...this.drops.filter((d) => d.item), ...f].sort((a, c) => nearTo(a, u) - nearTo(c, u))[0]
    u.goal = go ? { x: go.x, z: go.z } : { x: this.stairs.x, z: this.stairs.z }
    if (!go) this.down()
  }
}
