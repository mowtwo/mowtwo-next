import type { L } from '../../i18n/types.ts'
import { cast, dice, type Kin, pick, type Role, type Troop, type Who } from './troop.ts'

/** The game where you buy people and they do the rest. Six at the table, one of them you. */
const l = (zh: string, en: string): L => ({ zh, en })
export const SIZE = 8
export const BENCH = 8
export type Piece = { n: number; id: Who; star: 1 | 2 | 3; /** where on your half: x 0…7, z 4…7 (7 is nearest you); null: on the bench */ at: [number, number] | null }
export type Seat = { n: number; name: L; hp: number; gold: number; level: number; xp: number; shop: (Who | null)[]; keep: boolean; own: Piece[]; /** wins in a row, or losses below zero */ run: number; place: number; last: number }
export const NEED = [0, 0, 2, 4, 6, 12, 20, 30, 42, 0]
const ODDS = [[], [100, 0, 0, 0, 0], [80, 20, 0, 0, 0], [68, 26, 6, 0, 0], [52, 32, 15, 1, 0], [38, 33, 23, 6, 0], [26, 30, 29, 13, 2], [18, 25, 31, 20, 6], [13, 20, 28, 26, 13], [8, 15, 25, 30, 22]]
export const oddsAt = (level: number) => ODDS[Math.min(9, level)]
/** what being together is worth: how many it takes, and what it does then */
export const BONDS: Record<Kin | Role, { at: number[]; does: L[] }> = {
  can: { at: [2, 4], does: [l('开场全队护盾 120', 'Shields of 120 for all'), l('开场全队护盾 300', 'Shields of 300 for all')] },
  change: { at: [2, 4], does: [l('血量过半掉时变身，回血 30%', 'Below half they change, and heal 30%'), l('开场直接变身', 'Changed from the start')] },
  heat: { at: [2, 4], does: [l('血越少打得越快', 'The worse it gets the faster they hit'), l('效果翻倍', 'Twice that')] },
  card: { at: [2, 3], does: [l('全队开场带 30 蓝', 'All begin with 30 mana'), l('全队开场带 60 蓝', 'All begin with 60 mana')] },
  spook: { at: [2, 4], does: [l('怪谈 20% 闪避', 'They dodge 20%'), l('怪谈 40% 闪避', 'They dodge 40%')] },
  trek: { at: [2, 4], does: [l('每回合多 1 金', '1 more gold a round'), l('每回合多 3 金，跑图血量 +30%', '3 more gold, and 30% more health')] },
  cosmos: { at: [2, 3], does: [l('全队每秒回 1.5% 血', 'All mend 1.5% a second'), l('全队每秒回 3% 血', 'All mend 3% a second')] },
  pal: { at: [1, 3], does: [l('全队攻击 +10%', 'All hit 10% harder'), l('全队攻击 +30%', 'All hit 30% harder')] },
  guard: { at: [2, 4], does: [l('重装护甲 +35', 'Guards: 35 armour'), l('全队护甲 +50', 'All: 50 armour')] },
  mage: { at: [2, 4], does: [l('法师大招 +35%', 'Mages’ big moves 35% bigger'), l('全队大招 +60%', 'All big moves 60% bigger')] },
  shooter: { at: [2, 4], does: [l('射手 25% 暴击', 'Shooters: 25% criticals'), l('射手 55% 暴击', 'Shooters: 55% criticals')] },
  blade: { at: [2, 4], does: [l('剑客吸血 20%', 'Blades drain 20%'), l('剑客吸血 45%', 'Blades drain 45%')] },
}
export type Bonds = Partial<Record<Kin | Role, number>>
/** the same person twice only counts once */
export function bondsOf(ids: Who[], of: (id: Who) => Troop): { n: Bonds; tier: Bonds } {
  const n: Bonds = {}
  for (const id of new Set(ids)) { const t = of(id); for (const k of [...t.kin, t.role]) n[k] = (n[k] ?? 0) + 1 }
  const tier: Bonds = {}
  for (const k of Object.keys(n) as (Kin | Role)[]) tier[k] = BONDS[k].at.filter((a) => n[k]! >= a).length
  return { n, tier }
}

/* ------------------------------------------------------------------- the fight, which nobody can stop */
const GROW = [0, 1, 1.8, 3.2]
const MAKE: Record<Role, { hp: number; atk: number; every: number; far: number; arm: number; mana: number }> = {
  blade: { hp: 1, atk: 1.12, every: 0.78, far: 1.5, arm: 20, mana: 70 }, guard: { hp: 1.4, atk: 0.78, every: 1, far: 1.5, arm: 40, mana: 80 }, shooter: { hp: 0.74, atk: 1.02, every: 0.8, far: 4.5, arm: 10, mana: 70 }, mage: { hp: 0.72, atk: 0.62, every: 1.05, far: 3.6, arm: 10, mana: 60 },
}
export type Mob = {
  n: number; side: 0 | 1; t: Troop; star: number; hp: number; max: number; atk: number; every: number; far: number; arm: number; mana: number; full: number; shield: number
  /** where they stand, or are on the way to */ x: number; z: number; fx: number; fz: number; go: number
  wait: number; stun: number; busy: number; foe: number; changed: boolean; dealt: number; drain: number; crit: number; dodge: number; heat: number; mend: number; power: number; turns: boolean
}
export type Beat = { t: number } & (
  | { k: 'hit'; by: number; to: number; n: number; big?: true; crit?: true; far?: true } | { k: 'cast'; by: number; to: number; cells: [number, number][] } | { k: 'down'; who: number } | { k: 'change'; who: number } | { k: 'miss'; to: number } | { k: 'over'; won: 0 | 1 | null })
export class Fight {
  t = 0
  mobs: Mob[] = []
  news: Beat[] = []
  over: 0 | 1 | null | undefined = undefined
  tiers: [Bonds, Bonds]
  private r: () => number
  constructor(a: Piece[], b: Piece[], of: (id: Who) => Troop, seed: number) {
    this.r = dice(seed)
    const sides = [a, b].map((s) => s.filter((p) => p.at))
    this.tiers = sides.map((s) => bondsOf(s.map((p) => p.id), of).tier) as [Bonds, Bonds]
    sides.forEach((s, side) => {
      const b = this.tiers[side]
      for (const p of s) {
        const t = of(p.id)
        const m = MAKE[t.role]
        const g = GROW[p.star]
        const max = Math.round((480 + t.cost * 95) * m.hp * g * (b.trek === 2 && t.kin.includes('trek') ? 1.3 : 1))
        // the others come from the far end, and see everything the other way round
        const [x, z] = side ? [SIZE - 1 - p.at![0], SIZE - 1 - p.at![1]] : p.at!
        this.mobs.push({
          n: this.mobs.length, side: side as 0 | 1, t, star: p.star, hp: max, max, atk: (38 + t.cost * 9) * m.atk * g * (1 + (b.pal ? [0, 0.1, 0.3][b.pal] : 0)), every: m.every, far: m.far, arm: m.arm + (b.guard === 2 ? 50 : b.guard && t.role === 'guard' ? 35 : 0),
          mana: Math.min(m.mana, b.card ? b.card * 30 : 0), full: m.mana, shield: b.can ? [0, 120, 300][b.can] : 0, x, z, fx: x, fz: z, go: 1, wait: this.r() * 0.3, stun: 0, busy: 0, foe: -1, changed: false, dealt: 0,
          drain: t.role === 'blade' ? [0, 0.2, 0.45][b.blade ?? 0] : 0, crit: t.role === 'shooter' ? [0, 0.25, 0.55][b.shooter ?? 0] : 0, dodge: t.kin.includes('spook') ? [0, 0.2, 0.4][b.spook ?? 0] : 0, heat: t.kin.includes('heat') ? [0, 0.6, 1.2][b.heat ?? 0] : 0, mend: [0, 0.015, 0.03][b.cosmos ?? 0],
          power: (170 + t.cost * 65) * (p.star === 3 ? 2.6 : p.star === 2 ? 1.6 : 1) * (b.mage === 2 ? 1.6 : b.mage && t.role === 'mage' ? 1.35 : 1), turns: !!t.form && !!b.change,
        })
      }
    })
    for (const m of this.mobs) if (m.turns && this.tiers[m.side].change === 2) this.change(m)
  }
  live(side?: 0 | 1) { return this.mobs.filter((m) => m.hp > 0 && (side === undefined || m.side === side)) }
  private change(m: Mob) { m.changed = true; m.turns = false; m.hp = Math.min(m.max, m.hp + m.max * 0.3); m.atk *= 1.35; m.power *= 1.35; m.every *= 0.85; this.news.push({ t: this.t, k: 'change', who: m.n }) }
  private harm(by: Mob, to: Mob, raw: number, how: { big?: true; crit?: true; far?: true } = {}) {
    if (to.hp <= 0) return
    if (!how.big && this.r() < to.dodge) { this.news.push({ t: this.t, k: 'miss', to: to.n }); return }
    // the longer it goes on the more everything hurts
    let n = raw * (100 / (100 + to.arm)) * (1 + Math.max(0, this.t - 20) * 0.08)
    const kept = Math.min(to.shield, n)
    to.shield -= kept
    n -= kept
    to.hp -= n
    by.dealt += n + kept
    to.mana = Math.min(to.full, to.mana + (Math.min(1, (n / to.max) * 1.4)) * 45)
    if (by.drain) by.hp = Math.min(by.max, by.hp + n * by.drain)
    this.news.push({ t: this.t, k: 'hit', by: by.n, to: to.n, n: Math.max(1, Math.round(n + kept)), ...how })
    if (to.hp <= 0) { to.hp = 0; this.news.push({ t: this.t, k: 'down', who: to.n }) } else if (to.turns && to.hp < to.max / 2) this.change(to)
  }
  private near(m: Mob, foes: Mob[]) { let [best, out] = [Infinity, null as Mob | null]; for (const f of foes) { const d = Math.hypot(f.x - m.x, f.z - m.z) + (f.n === m.foe ? -0.6 : 0); if (d < best) { best = d; out = f } } return out }
  private free(x: number, z: number) { return x >= 0 && z >= 0 && x < SIZE && z < SIZE && !this.mobs.some((q) => q.hp > 0 && q.x === x && q.z === z) }
  /** one step nearer, round whoever is in the way */
  private step1(m: Mob, f: Mob): [number, number] | null {
    const seen = new Map<number, number>([[m.z * SIZE + m.x, -1]])
    const line = [m.z * SIZE + m.x]
    let [near, goal] = [Math.hypot(f.x - m.x, f.z - m.z), -1]
    for (let i = 0; i < line.length; i++) {
      const [x, z] = [line[i] % SIZE, Math.floor(line[i] / SIZE)]
      const d = Math.hypot(f.x - x, f.z - z)
      if (i && d <= m.far) { goal = line[i]; break }
      if (i && d < near - 0.01) { near = d; goal = line[i] }
      for (const [dx, dz] of [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1]]) { const k = (z + dz) * SIZE + x + dx; if (this.free(x + dx, z + dz) && !seen.has(k)) { seen.set(k, line[i]); line.push(k) } }
    }
    if (goal < 0) return null
    while (seen.get(goal) !== line[0]) goal = seen.get(goal)!
    return [goal % SIZE, Math.floor(goal / SIZE)]
  }
  private cast(m: Mob, f: Mob, foes: Mob[]) {
    m.mana = 0
    m.busy = 0.75
    const cells: [number, number][] = []
    const big = { big: true as const }
    const hit = (o: Mob, k: number) => { cells.push([o.x, o.z]); this.harm(m, o, m.power * k, big) }
    const round = (x: number, z: number, r: number) => foes.filter((o) => o.hp > 0 && Math.hypot(o.x - x, o.z - z) <= r)
    const line = (far: number) => { const [dx, dz] = [f.x - m.x, f.z - m.z]; const n = Math.hypot(dx, dz) || 1; return foes.filter((o) => { const [x, z] = [o.x - m.x, o.z - m.z]; const a = (x * dx + z * dz) / n; return a > 0 && a <= far && Math.abs(x * dz - z * dx) / n < 0.8 }) }
    const at = this.news.length
    const s = m.t.style
    if (s === 'beam') line(8).forEach((o) => hit(o, 1))
    if (s === 'ball') { hit(f, 1.5); round(f.x, f.z, 1.5).filter((o) => o !== f).forEach((o) => hit(o, 0.6)) }
    if (s === 'rain') for (let i = 0; i < 6; i++) { const all = foes.filter((o) => o.hp > 0); if (all.length) hit(pick(all, this.r), 0.42) }
    if (s === 'giant') { const mid = foes.reduce((a, b) => (round(b.x, b.z, 1.5).length > round(a.x, a.z, 1.5).length ? b : a)); round(mid.x, mid.z, 1.5).forEach((o) => { o.stun = 1.3; hit(o, 0.75) }) }
    if (s === 'ride') { line(4.5).forEach((o) => { o.stun = 1; hit(o, 0.7) }); m.shield += m.power * 0.7 }
    if (s === 'rush') { hit(f, 1.8); m.hp = Math.min(m.max, m.hp + m.power * 0.5) }
    if (s === 'kick') { const last = foes.reduce((a, b) => (Math.hypot(b.x - m.x, b.z - m.z) > Math.hypot(a.x - m.x, a.z - m.z) ? b : a)); round(last.x, last.z, 1.5).forEach((o) => hit(o, 1)) }
    this.news.splice(at, 0, { t: this.t, k: 'cast', by: m.n, to: f.n, cells: cells.length ? cells : [[f.x, f.z]] })
  }
  step(dt: number) {
    if (this.over !== undefined) return
    this.t += dt
    for (const m of this.mobs) {
      if (m.hp <= 0) continue
      const foes = this.live(m.side ? 0 : 1)
      if (!foes.length) break
      m.go = Math.min(1, m.go + dt * 3)
      m.wait -= dt; m.busy -= dt
      if (m.mend) m.hp = Math.min(m.max, m.hp + m.max * m.mend * dt)
      if ((m.stun -= dt) > 0 || m.busy > 0 || m.go < 1) continue
      m.fx = m.x; m.fz = m.z
      const f = this.near(m, foes)!
      m.foe = f.n
      if (Math.hypot(f.x - m.x, f.z - m.z) <= m.far) {
        if (m.mana >= m.full) { this.cast(m, f, foes); continue }
        if (m.wait > 0) continue
        m.wait = m.every / (1 + m.heat * (1 - m.hp / m.max))
        m.mana = Math.min(m.full, m.mana + 12)
        const crit = this.r() < m.crit
        this.harm(m, f, m.atk * (0.9 + this.r() * 0.2) * (crit ? 1.9 : 1), { ...(crit && { crit: true as const }), ...(m.far > 2 && { far: true as const }) })
      } else { const to = this.step1(m, f); if (to) { m.fx = m.x; m.fz = m.z; [m.x, m.z] = to; m.go = 0 } }
    }
    const [a, b] = [this.live(0).length, this.live(1).length]
    if (!a || !b || this.t > 45) { this.over = a && b ? null : a ? 0 : b ? 1 : null; this.news.push({ t: this.t, k: 'over', won: this.over }) }
  }
  finish() { while (this.over === undefined) this.step(0.1); return this.over }
}

/* ------------------------------------------------------------------- the table */
const NAMES: L[] = [l('你', 'You'), l('只买五费的', 'Only buys fives'), l('利息就是信仰', 'Lives off interest'), l('永远差一张', 'Always one short'), l('梭哈老哥', 'All in, every time'), l('站位随缘', 'Stands anywhere')]
/** how they play: how much they like to keep, and how eagerly they look for more */
const HABIT = [{ save: 0, roll: 0 }, { save: 20, roll: 0.3 }, { save: 50, roll: 0.1 }, { save: 20, roll: 0.5 }, { save: 0, roll: 1 }, { save: 10, roll: 0.4 }]
export class Lobby {
  round = 1
  seats: Seat[]
  phase: 'shop' | 'fight' | 'over' = 'shop'
  fight: Fight | null = null
  /** who you are up against, and what came of it */
  foe = 1
  result: { won: boolean | null; hurt: number } | null = null
  readonly troops: Troop[]
  private map: Map<Who, Troop>
  private n = 0
  private r: () => number
  constructor(seed: number, troops: Troop[] = cast()) {
    this.r = dice(seed)
    this.troops = troops
    this.map = new Map(troops.map((t) => [t.id, t]))
    this.seats = NAMES.map((name, n) => ({ n, name, hp: 60, gold: 6, level: 2, xp: 0, shop: [], keep: false, own: [], run: 0, place: 0, last: -1 }))
    for (const s of this.seats) { this.give(s, pick(troops.filter((t) => t.cost === 1), this.r).id); this.deal(s) }
    this.seats.slice(1).forEach((s) => this.wits(s))
    this.pair()
  }
  get me() { return this.seats[0] }
  of = (id: Who): Troop => this.map.get(id)!
  onBoard(s: Seat) { return s.own.filter((p) => p.at) }
  onBench(s: Seat) { return s.own.filter((p) => !p.at) }
  price(p: Piece) { const c = this.of(p.id).cost; return p.star === 1 ? c : p.star === 2 ? c * 3 - (c > 1 ? 1 : 0) : c * 9 - (c > 1 ? 1 : 0) }
  private deal(s: Seat) {
    const odds = oddsAt(s.level)
    s.shop = Array.from({ length: 5 }, () => { let k = this.r() * 100; let cost = 1; for (let i = 0; i < 5; i++) { k -= odds[i]; if (k < 0) { cost = i + 1; break } } return pick(this.troops.filter((t) => t.cost === cost), this.r).id })
  }
  private give(s: Seat, id: Who) { s.own.push({ n: ++this.n, id, star: 1, at: null }); this.merge(s); if (s === this.me && s.own.length === 1 && !s.own[0].at) this.place(s, s.own[0].n, [3, ['shooter', 'mage'].includes(this.of(id).role) ? 7 : 5]) }
  /** three of the same become one that is better; it stays where one of them stood */
  private merge(s: Seat): Piece | null {
    for (const p of s.own) {
      if (p.star === 3) continue
      const same = s.own.filter((q) => q.id === p.id && q.star === p.star)
      if (same.length < 3) continue
      const keep = same.find((q) => q.at) ?? same[0]
      s.own = s.own.filter((q) => q === keep || !same.slice(0, 3).includes(q))
      if (!same.slice(0, 3).includes(keep)) s.own.splice(s.own.indexOf(same[2]), 1)
      keep.star = (keep.star + 1) as 2 | 3
      return this.merge(s) ?? keep
    }
    return null
  }
  /** says no by saying nothing happened */
  buy(s: Seat, i: number): 'no' | 'ok' | 'star' {
    const id = s.shop[i]
    if (!id || this.of(id).cost > s.gold) return 'no'
    const twin = s.own.filter((p) => p.id === id && p.star === 1).length >= 2
    if (this.onBench(s).length >= BENCH && !twin) return 'no'
    s.gold -= this.of(id).cost
    s.shop[i] = null
    s.own.push({ n: ++this.n, id, star: 1, at: null })
    return this.merge(s) ? 'star' : 'ok'
  }
  sell(s: Seat, n: number) { const p = s.own.find((q) => q.n === n); if (!p || (this.phase === 'fight' && p.at)) return false; s.gold += this.price(p); s.own = s.own.filter((q) => q !== p); return true }
  roll(s: Seat) { if (s.gold < 2) return false; s.gold -= 2; this.deal(s); return true }
  learn(s: Seat, free = 0) {
    if (s.level >= 9) return false
    if (!free) { if (s.gold < 4) return false; s.gold -= 4 }
    s.xp += free || 4
    while (s.level < 9 && s.xp >= NEED[s.level]) { s.xp -= NEED[s.level]; s.level++ }
    if (s.level >= 9) s.xp = 0
    return true
  }
  /** onto the board, off it, or changing places with whoever is there */
  place(s: Seat, n: number, at: [number, number] | null): boolean {
    const p = s.own.find((q) => q.n === n)
    if (!p || (this.phase === 'fight' && s.n === 0)) return false
    if (!at) { if (!p.at) return true; if (this.onBench(s).length >= BENCH) return false; p.at = null; return true }
    if (at[1] < SIZE / 2 || at[1] >= SIZE || at[0] < 0 || at[0] >= SIZE) return false
    const there = s.own.find((q) => q.at && q.at[0] === at[0] && q.at[1] === at[1])
    if (there === p) return true
    if (there) { there.at = p.at; p.at = at; return true }
    if (!p.at && this.onBoard(s).length >= s.level) return false
    p.at = at
    return true
  }
  /** fill up with the best of the bench, in sensible places: also what your own button does */
  arrange(s: Seat, all = true) {
    const worth = (p: Piece) => this.of(p.id).cost * [0, 1, 2.6, 6][p.star]
    if (all) for (const p of s.own) p.at = null
    // those who go together count for a little more; the same face twice for a lot less
    while (this.onBoard(s).length < s.level) {
      const on = this.onBoard(s)
      const { n } = bondsOf(on.map((p) => p.id), this.of)
      const score = (p: Piece) => { const t = this.of(p.id); return worth(p) + (on.some((q) => q.id === p.id) ? -2 : [...t.kin, t.role].reduce((a, k) => a + (BONDS[k].at.includes((n[k] ?? 0) + 1) ? 2.2 : n[k] ? 0.6 : 0), 0)) }
      const next = this.onBench(s).sort((a, b) => score(b) - score(a))[0]
      if (!next) break
      const row = { guard: 4, blade: 5, mage: 6, shooter: 7 }[this.of(next.id).role]
      const spots = Array.from({ length: SIZE * 4 }, (_, i): [number, number] => [i % SIZE, 4 + Math.floor(i / SIZE)]).filter(([x, z]) => !s.own.some((q) => q.at && q.at[0] === x && q.at[1] === z))
      next.at = spots.sort((a, b) => Math.abs(a[1] - row) * 3 + Math.abs(a[0] - 3.5) - Math.abs(b[1] - row) * 3 - Math.abs(b[0] - 3.5))[0]
    }
  }
  /** what the others do between rounds */
  private wits(s: Seat) {
    const h = HABIT[s.n]
    const save = s.hp < 22 ? 0 : Math.min(h.save, this.round * 5)
    const shop = () => {
      for (let i = 0; i < 5; i++) {
        const id = s.shop[i]
        if (!id) continue
        const t = this.of(id)
        const same = s.own.filter((p) => p.id === id).length
        const weak = Math.min(9, ...this.onBoard(s).map((p) => this.of(p.id).cost * p.star))
        if (same || s.own.length < s.level + 1 || t.cost > weak + 1) { if (this.onBench(s).length >= BENCH - 1 && same < 2) { const junk = this.onBench(s).filter((p) => s.own.filter((q) => q.id === p.id).length < 2).sort((a, b) => this.price(a) - this.price(b))[0]; if (junk) this.sell(s, junk.n) } if (s.gold - t.cost >= (same ? Math.min(save, 10) : save) || s.own.length < s.level) this.buy(s, i) }
      }
    }
    shop()
    while (s.gold - 4 >= save && s.level < Math.min(9, 2 + Math.floor(this.round / 2.2)) && this.learn(s));
    for (let k = 0; k < 8 && s.gold - 2 >= Math.max(save, 4) && this.r() < h.roll + (s.hp < 25 ? 0.6 : 0); k++) { this.roll(s); shop() }
    this.arrange(s)
  }
  private alive() { return this.seats.filter((s) => s.hp > 0) }
  private pair() { const rest = this.alive().filter((s) => s.n && (this.alive().length < 3 || s.n !== this.me.last)); if (rest.length) this.foe = pick(rest, this.r).n }
  /** doors shut: from here on it is out of your hands */
  begin(): Fight | null {
    if (this.phase !== 'shop') return null
    this.phase = 'fight'
    this.result = null
    return (this.fight = new Fight(this.onBoard(this.me), this.onBoard(this.seats[this.foe]), this.of, Math.floor(this.r() * 1e9)))
  }
  private pay(s: Seat, won: boolean | null, left: Mob[]) {
    s.run = won ? Math.max(1, s.run + 1) : won === false ? Math.min(-1, s.run - 1) : 0
    if (won) return 0
    const hurt = 2 + Math.floor(this.round / 3) + left.reduce((n, m) => n + m.star, 0)
    s.hp = Math.max(0, s.hp - hurt)
    return hurt
  }
  /** the round is over, for everybody */
  end() {
    const f = this.fight
    if (this.phase !== 'fight' || !f || f.over === undefined) return
    const foe = this.seats[this.foe]
    const won = f.over === null ? null : f.over === 0
    const before = this.alive()
    this.result = { won, hurt: this.pay(this.me, won, f.live(1)) }
    this.pay(foe, won === null ? null : !won, f.live(0))
    this.me.last = foe.n
    // the rest among themselves; an odd one plays somebody's shadow
    const rest = before.filter((s) => s.n && s !== foe).sort(() => this.r() - 0.5)
    for (let i = 0; i < rest.length; i += 2) {
      const [a, b] = [rest[i], rest[i + 1] ?? foe]
      const g = new Fight(this.onBoard(a), this.onBoard(b), this.of, Math.floor(this.r() * 1e9))
      const w = g.finish()
      this.pay(a, w === null ? null : w === 0, g.live(1))
      if (rest[i + 1]) this.pay(b, w === null ? null : w === 1, g.live(0))
    }
    const gone = before.filter((s) => s.hp <= 0).sort((a, b) => (a.n ? 0 : 1) - (b.n ? 0 : 1))
    gone.forEach((s, i) => { s.place = this.alive().length + gone.length - i })
    this.fight = null
    if (this.me.hp <= 0 || this.alive().length <= 1) { if (this.me.hp > 0) this.me.place = 1; this.phase = 'over'; return }
    this.round++
    for (const s of this.alive()) {
      const trek = bondsOf(this.onBoard(s).map((p) => p.id), this.of).tier.trek ?? 0
      s.gold += this.income(s) + [0, 1, 3][trek]
      this.learn(s, 2)
      if (s.keep) s.keep = false; else this.deal(s)
      if (s.n) this.wits(s)
    }
    this.phase = 'shop'
    this.pair()
  }
  income(s: Seat) { return 5 + Math.min(5, Math.floor(s.gold / 10)) + (s.run > 0 ? 1 : 0) + Math.min(3, Math.floor(Math.abs(s.run) / 2)) }
}
