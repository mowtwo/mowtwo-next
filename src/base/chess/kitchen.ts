import type { L } from '../../i18n/types.ts'
import type { FoodId } from './emblem.ts'
import { cast as skill, champion, Melee, nearTo, restSkills, type Skill, START, type Style, type Unit, useSkills } from './melee.ts'
import { dice, type Troop } from './troop.ts'

/** 《后厨战争》: two kitchens, a few pots of broth between them. Ladle it home, open stoves, send dinner over. */
const l = (zh: string, en: string): L => ({ zh, en })
const { max, min, floor, cos, sin } = Math
const HALF = [
  '######################', '#........,....########', '#........,......####..', '#........,............', '#.......,,............', '#.....,,,,,,..........', '#.....,....,,.....##..', '#.....,.....,,...####.', '#.....,......,,..####.',
  '#.##..,.......,,..##..', '#.##..,........,,.....', '#.....,.........,,....', '#.....,..........,,...', '###..,,...##......,,,,', '###.,,...####......,,,',
]
/** the left half, and the same turned right round for the other side */
export const FLOOR: string[] = (() => { const top = HALF.map((r, z) => r + [...HALF[z]].reverse().join('')); return [...top, ...top.slice(0, 13).reverse()] })()
const [W, H] = [FLOOR[0].length, FLOOR.length]
export type Make = 'porter' | 'tofu' | 'noodle' | 'beef' | 'garlic' | 'hero'
type Kind = Style & { food: FoodId; name: L; does: L; cost: number; time: number; room: number; at: 'core' | 'stove' }
export const MAKES: Record<Make, Kind> = {
  porter: { food: 'ball', name: l('丸子工', 'Porter ball'), does: l('端汤、盖灶台', 'Carries broth, builds'), cost: 50, time: 7, room: 1, at: 'core', hp: 90, atk: 5, gap: 1.2, range: 1, speed: 3.3, def: 0, r: 0.3 },
  tofu: { food: 'tofu', name: l('豆腐盾兵', 'Tofu shield'), does: l('克肥牛', 'Beats beef'), cost: 60, time: 8, room: 1, at: 'stove', hp: 260, atk: 19, gap: 1, range: 1.1, speed: 3, def: 12 },
  noodle: { food: 'noodle', name: l('宽粉弓手', 'Noodle bow'), does: l('打得远，克豆腐', 'Shoots far, beats tofu'), cost: 75, time: 9, room: 1, at: 'stove', hp: 140, atk: 21, gap: 1.1, range: 4.8, speed: 3.1, def: 0 },
  beef: { food: 'beef', name: l('肥牛骑兵', 'Beef rider'), does: l('跑得快，克弓手', 'Fast, beats bows'), cost: 95, time: 11, room: 2, at: 'stove', hp: 290, atk: 31, gap: 1, range: 1.2, speed: 4.9, def: 5, r: 0.44 },
  garlic: { food: 'garlic', name: l('蒜头炮', 'Garlic mortar'), does: l('拆房子，炸一片', 'For buildings and crowds'), cost: 150, time: 16, room: 3, at: 'stove', hp: 200, atk: 62, gap: 2.4, range: 7.4, speed: 2.2, def: 0 },
  hero: { food: 'ball', name: l('自己上', 'Go yourself'), does: l('你本人，带三个技能；倒了能再请', 'You, with three skills. Can be called again'), cost: 200, time: 14, room: 3, at: 'core', hp: 1, atk: 1, gap: 1, range: 1, speed: 1, def: 1 },
}
export type Plan = 'stove' | 'fridge' | 'tower'
export const PLANS: Record<Plan, { name: L; does: L; cost: number; time: number; s: Style }> = {
  stove: { name: l('灶台', 'Stove'), does: l('出兵；越多出得越快', 'Makes soldiers. More of them, faster'), cost: 130, time: 13, s: { hp: 900, atk: 0, gap: 1, range: 0, speed: 0, def: 20, r: 1.1 } },
  fridge: { name: l('冰箱', 'Fridge'), does: l('人口 +9', 'Room for 9 more'), cost: 90, time: 9, s: { hp: 520, atk: 0, gap: 1, range: 0, speed: 0, def: 15, r: 0.85 } },
  tower: { name: l('辣椒塔', 'Chilli tower'), does: l('自己打人', 'Shoots by itself'), cost: 120, time: 12, s: { hp: 780, atk: 34, gap: 1, range: 6, speed: 0, def: 20, r: 0.85 } },
}
const BEATS: Record<string, string> = { tofu: 'beef', beef: 'noodle', noodle: 'tofu' }
type Job = { do: 'soup' | 'home' | 'build' | 'told' | 'idle'; pond: Unit | null; load: number; wait: number; site: { plan: Plan; x: number; z: number } | null }
export type Owner = { side: 0 | 1; soup: number; made: Make[]; lost: number; downs: number }
export const MOST = 46
export class Kitchen {
  m: Melee
  t = 0
  over: 0 | 1 | null = null
  own: [Owner, Owner] = [{ side: 0, soup: 160, made: [], lost: 0, downs: 0 }, { side: 1, soup: 160, made: [], lost: 0, downs: 0 }]
  jobs = new Map<Unit, Job>()
  queue = new Map<Unit, { kind: Make; t: number }[]>()
  core: [Unit, Unit]
  hero: [Unit | null, Unit | null] = [null, null]
  rally: [{ x: number; z: number }, { x: number; z: number }]
  shout: ((word: L, tone: 'good' | 'bad' | 'any') => void) | null = null
  self: Troop
  rival: Troop
  hard: number
  auto: boolean
  private r: () => number
  private wits = [0, 0.4]
  private push = [0, 0]
  private rest = 0
  private warned = 0
  late = false
  constructor(seed: number, self: Troop, rival: Troop, hard = 1, auto = false) {
    this.r = dice(seed); this.self = self; this.rival = rival; this.hard = hard; this.auto = auto
    const m = this.m = new Melee(FLOOR, this.r)
    m.beats = (by, to) => (to.fixed ? (by.kind === 'garlic' ? 2.6 : by.kind === 'noodle' ? 0.6 : 1) : BEATS[by.kind] === to.kind ? 1.7 : 1)
    const mirror = (x: number, z: number, side: number): [number, number] => (side ? [W - 1 - x, H - 1 - z] : [x, z])
    const make = (side: 0 | 1) => { const [x, z] = mirror(4, 4, side); return m.add(side, 'core', { build: 'core' }, x, z, { hp: 2400, atk: 26, gap: 1.2, range: 5, speed: 0, def: 24, r: 1.45 }) }
    this.core = [make(0), make(1)]; this.rally = [{ x: 8, z: 7 }, { x: W - 9, z: H - 8 }]
    // two pots each at home, and more out where it is worth a fight
    for (const [x, z, n] of [[3, 9, 1500], [10, 2, 1500], [19, 4, 1800], [3, 18, 1800]]) for (const s of [0, 1]) { const [a, b] = mirror(x, z, s); m.add(2, 'pond', { build: 'pond' }, a, b, { hp: n, atk: 0, gap: 1, range: 0, speed: 0, def: 0, r: 0.8 }, { tag: { shy: 1 } }) }
    const mid = m.add(2, 'pond', { build: 'pond' }, W / 2 - 0.5, 14, { hp: 3200, atk: 0, gap: 1, range: 0, speed: 0, def: 0, r: 0.8 }, { tag: { shy: 1 } }); mid.size = 1.25
    for (const side of [0, 1] as const) for (let i = 0; i < 4; i++) this.born(side, 'porter', this.core[side])
    m.onDie = (who, by) => this.fell(who, by)
  }
  ponds() { return this.m.units.filter((u) => u.kind === 'pond' && !u.dead) }
  room(side: 0 | 1) { return min(MOST, 12 + this.m.units.filter((u) => u.side === side && u.kind === 'fridge' && !u.dead && !u.tag.todo).length * 9) }
  used(side: 0 | 1) { let n = 0; for (const u of this.m.units) if (u.side === side && !u.dead && !u.fixed) n += u.kind === 'hero' ? 3 : MAKES[u.kind as Make].room; for (const [b, q] of this.queue) if (b.side === side && !b.dead) for (const o of q) n += MAKES[o.kind].room; return n }
  army(side: 0 | 1) { return this.m.units.filter((u) => u.side === side && !u.dead && !u.fixed && u.kind !== 'porter') }
  /** what is being cooked right now, and how far along it is */
  cooking(side: 0 | 1) { return [...this.queue].flatMap(([b, q]) => (b.side === side && !b.dead ? q.map((o) => ({ ...o, k: o.t / MAKES[o.kind].time })) : [])) }
  private born(side: 0 | 1, kind: Make, from: Unit) {
    const a = this.r() * 6.28; let [x, z] = [from.x, from.z]
    for (let i = 0; i < 16; i++) { const b = a + i * 0.4; const [p, q] = [from.x + cos(b) * (from.r + 0.8), from.z + sin(b) * (from.r + 0.8)]; if (!this.m.blocked(p, q)) { x = p; z = q; break } }
    const u = kind === 'hero' ? champion(this.m, side, side ? this.rival : this.self, x, z) : this.m.add(side, kind, { food: MAKES[kind].food }, x, z, MAKES[kind], { tag: kind === 'garlic' ? { splash: 1.5 } : {} })
    if (kind === 'porter') { u.calm = true; this.jobs.set(u, { do: 'idle', pond: null, load: 0, wait: 0, site: null }) } else u.goal = { ...this.rally[side] }
    if (kind === 'hero') this.hero[side] = u
    return u
  }
  /** why not, or null when it is on the fire */
  train(side: 0 | 1, kind: Make): L | null {
    const k = MAKES[kind]; const o = this.own[side]
    if (kind === 'hero' && (this.hero[side] && !this.hero[side]!.dead || this.cooking(side).some((q) => q.kind === 'hero'))) return l('你已经在场上了', 'You are already out there')
    const at = this.m.units.filter((u) => u.side === side && u.kind === k.at && !u.dead && !u.tag.todo).sort((a, b) => (this.queue.get(a)?.length ?? 0) - (this.queue.get(b)?.length ?? 0))[0]
    if (!at) return l('先盖一个灶台', 'Build a stove first')
    if ((this.queue.get(at)?.length ?? 0) >= 5) return l('排满了，再盖一个灶台', 'The queue is full. Build another stove')
    if (o.soup < k.cost) return l('高汤不够', 'Not enough broth')
    if (this.used(side) + k.room > this.room(side)) return this.room(side) >= MOST ? l('人已经最多了', 'That is as many as there can be') : l('住不下了，盖个冰箱', 'No room. Build a fridge')
    o.soup -= k.cost; const q = this.queue.get(at) ?? []; q.push({ kind, t: 0 }); this.queue.set(at, q)
    return null
  }
  /** could it stand there */
  fits(plan: Plan, x: number, z: number, side: 0 | 1) {
    const r = PLANS[plan].s.r!; const k = floor(r + 0.4)
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) if (this.m.blocked(x + a, z + b)) return false
    if (this.m.units.some((u) => u.fixed && !u.dead && nearTo(u, { x, z }) < u.r + r + 1)) return false
    // not on the other side's doorstep
    return this.m.units.some((u) => u.side === side && u.fixed && !u.dead && nearTo(u, { x, z }) < 12)
  }
  build(side: 0 | 1, plan: Plan, x: number, z: number, who?: Unit): L | null {
    const p = PLANS[plan]; const o = this.own[side]; const [i, j] = [Math.round(x), Math.round(z)]
    if (o.soup < p.cost) return l('高汤不够', 'Not enough broth')
    if (!this.fits(plan, i, j, side)) return l('这里放不下（要靠近自己的房子）', 'It does not fit there (stay near your own)')
    const free = (who && this.jobs.has(who) && !who.dead ? [who] : [...this.jobs.keys()].filter((u) => u.side === side && !u.dead && this.jobs.get(u)!.do !== 'build')).sort((a, b) => nearTo(a, { x, z }) - nearTo(b, { x, z }))[0]
    if (!free) return l('没有丸子工了', 'No porters left')
    o.soup -= p.cost; const w = this.jobs.get(free)!; w.do = 'build'; w.site = { plan, x: i, z: j }; free.goal = { x: i, z: j }
    return null
  }
  /** go there; or, for porters, to that pot; or at that one's throat */
  order(us: Unit[], x: number, z: number, at: Unit | null = null) {
    const n = us.filter((u) => !u.dead && !u.fixed)
    n.forEach((u, i) => {
      const w = this.jobs.get(u)
      if (w) { if (w.site && w.do === 'build') this.own[u.side as 0 | 1].soup += PLANS[w.site.plan].cost; w.site = null; if (at?.kind === 'pond') { w.do = 'soup'; w.pond = at; u.goal = { x: at.x, z: at.z } } else { w.do = 'told'; u.goal = { x, z } } return }
      // side by side, not in a heap
      const k = Math.ceil(Math.sqrt(n.length)); const [a, b] = [(i % k) - (k - 1) / 2, floor(i / k) - (k - 1) / 2]
      let [p, q] = [x + a * 0.95, z + b * 0.95]; if (this.m.blocked(p, q)) { p = x; q = z }
      u.goal = { x: p, z: q }; u.foe = at && at.side !== u.side && at.side !== 2 ? at : null; u.calm = !u.foe && this.m.seek(u, 5) !== null && nearTo(u, { x, z }) > 5; u.tag.calm = u.calm ? 1.6 : 0; u.think = u.foe ? 3 : 0
    })
  }
  cast(k: Skill, x: number, z: number) { const u = this.hero[0]; return !!u && this.over === null && skill(this.m, u, k, x, z) }
  private fell(who: Unit, by: Unit | null) {
    if (who.side < 2) this.own[who.side as 0 | 1].lost++
    if (by && by.side < 2) this.own[by.side as 0 | 1].downs++
    this.jobs.delete(who); this.queue.delete(who)
    if (who.kind === 'core') this.over = who.side ? 0 : 1
    else if (who.kind === 'hero') this.shout?.(who.side ? l('对面主厨倒了', 'Their chef is down') : l('你倒了，花 200 高汤再请一次', 'You are down. Call yourself again for 200'), who.side ? 'good' : 'bad')
    else if (who.fixed && who.side < 2) this.shout?.(who.side ? l('拆掉一个！', 'One building down!') : l('家里的房子被拆了', 'They pulled one of yours down'), who.side ? 'good' : 'bad')
  }
  step(dt: number) {
    if (this.over !== null) return void this.m.step(dt * 0.35)
    this.t += dt; this.m.step(dt); this.rest += dt
    for (const [b, q] of this.queue) { if (!q.length || b.dead) continue; q[0].t += dt; if (q[0].t >= MAKES[q[0].kind].time) { const { kind } = q.shift()!; this.born(b.side as 0 | 1, kind, b) } }
    for (const u of this.m.units) {
      if (u.tag.todo && !u.dead) { const n = min(dt, u.tag.todo); u.tag.todo -= n; u.hp = min(u.max, u.hp + (u.max * 0.8 * n) / u.tag.T); if (u.tag.todo <= 0) { u.tag.todo = 0; if (u.kind === 'tower') u.atk = PLANS.tower.s.atk; if (!u.side) this.shout?.(l(`${PLANS[u.kind as Plan].name.zh}盖好了`, `${PLANS[u.kind as Plan].name.en} is up`), 'good') } }
      if (u.tag.calm) { u.tag.calm = max(0, u.tag.calm - dt); if (!u.tag.calm) u.calm = false }
    }
    for (const o of this.own) o.soup += dt * 0.9
    // closing time: the big pots go off the boil, and whoever looked after theirs worse goes first
    if (this.t > 780) { if (!this.late) { this.late = true; this.shout?.(l('要打烊了：两边的大锅都在变凉', 'Closing time: both big pots are going cold'), 'any') } if (floor(this.t) !== floor(this.t - dt)) for (const c of this.core) { c.hp -= 14; if (c.hp <= 0 && this.over === null) this.over = c.side ? 0 : 1 } }
    for (const u of this.hero) if (u && !u.dead) { restSkills(u, dt); u.speed = START[(u.side ? this.rival : this.self).role].speed + (u.tag.quick ? 1.4 : 0) }
    for (const [u, w] of this.jobs) this.work(u, w, dt)
    for (const side of [0, 1] as const) { if (!side && !this.auto) continue; this.wits[side] -= dt; if (this.wits[side] <= 0) { this.wits[side] = side ? 1 / this.hard : 1; this.think(side) } }
    this.warned -= dt
    if (this.core[0].hurt > 0.9 && this.warned <= 0) { this.warned = 12; this.shout?.(l('有人在打你的大锅！', 'They are at your big pot!'), 'bad') }
    this.m.sweep(() => false)
  }
  private work(u: Unit, w: Job, dt: number) {
    const side = u.side as 0 | 1
    if (u.dead) return
    if (w.do === 'told') { if (u.goal && nearTo(u, u.goal) < 0.6) { u.goal = null; w.wait += dt; if (w.wait > 4) { w.wait = 0; w.do = 'idle' } } return }
    if (w.do === 'build' && w.site) {
      const { plan, x, z } = w.site; const p = PLANS[plan]
      if (nearTo(u, { x, z }) > p.s.r! + 1.1) return
      w.do = w.load ? 'home' : 'idle'; w.site = null; u.goal = null
      if (!this.fits(plan, x, z, side)) { this.own[side].soup += p.cost; return }
      const b = this.m.add(side, plan, { build: plan }, x, z, { ...p.s, atk: 0 }, { tag: { todo: p.time, T: p.time } }); b.hp = b.max * 0.2
      this.m.near(x, z, p.s.r! + 0.2, (o) => { if (o.fixed) return; const d = nearTo(o, b) || 1; const far = p.s.r! + 1; o.x = x + ((o.x - x) / d) * far; o.z = z + ((o.z - z) / d) * far })
      return
    }
    if (w.do === 'home') { const c = this.core[side]; u.goal = { x: c.x, z: c.z }; if (nearTo(u, c) < c.r + 0.95) { this.own[side].soup += w.load; w.load = 0; w.do = w.pond && !w.pond.dead ? 'soup' : 'idle' } return }
    if (w.do === 'idle' || !w.pond || w.pond.dead) {
      // the nearest pot nobody is crowding
      const c = this.core[side]; const crowd = (p: Unit) => { let n = 0; for (const [o, q] of this.jobs) if (o !== u && o.side === side && q.pond === p) n++; return n }
      w.pond = this.ponds().map((p) => ({ p, s: nearTo(p, c) + max(0, crowd(p) - 4) * 5 })).sort((a, b) => a.s - b.s)[0]?.p ?? null
      if (!w.pond) { u.goal = null; return }
      w.do = 'soup'
    }
    u.goal = { x: w.pond.x, z: w.pond.z }
    if (nearTo(u, w.pond) < w.pond.r + 0.95) { w.wait += dt; u.goal = null; if (w.wait > 1.7) { w.wait = 0; const n = min(8, w.pond.hp); w.load = n; w.pond.hp -= n; if (w.pond.hp <= 0) { w.pond.dead = 0.001 } w.do = 'home' } } else w.wait = 0
  }
  /** how the other kitchen is run */
  private think(side: 0 | 1) {
    const o = this.own[side]; const all = this.m.units.filter((u) => u.side === side && !u.dead); const n = (k: string) => all.filter((u) => u.kind === k).length
    const porters = n('porter'); const army = this.army(side); const core = this.core[side]; const foe = this.core[side ? 0 : 1]
    const waiting = [...this.jobs].filter(([u, w]) => u.side === side && w.site).map(([, w]) => w.site!.plan)
    const place = (plan: Plan) => { for (let i = 0; i < 24; i++) { const a = this.r() * 6.28; const d = 4.5 + this.r() * 6; const [x, z] = [Math.round(core.x + cos(a) * d), Math.round(core.z + sin(a) * d)]; if (this.fits(plan, x, z, side)) return void this.build(side, plan, x, z) } }
    const stoves = n('stove') + waiting.filter((w) => w === 'stove').length
    if (porters + this.cooking(side).filter((q) => q.kind === 'porter').length < min(12, 7 + this.t / 40)) this.train(side, 'porter')
    if (this.room(side) < MOST && this.used(side) + 3 >= this.room(side) && !waiting.includes('fridge') && !all.some((u) => u.kind === 'fridge' && u.tag.todo)) { if (o.soup >= 90) place('fridge') } else if (stoves < 1 + floor(this.t / 80) && stoves < 4) { if (o.soup >= 130) place('stove') } else if (n('tower') < floor(this.t / 110) && n('tower') < 3 && o.soup >= 220) place('tower')
    else if (stoves) {
      const them = this.army(side ? 0 : 1); const count = (k: string) => them.filter((u) => u.kind === k).length
      const want: Make = this.t > 90 && !(this.hero[side] && !this.hero[side]!.dead) && o.soup > 240 ? 'hero' : this.t > 200 && n('garlic') < 3 && this.r() < 0.25 ? 'garlic' : ([['tofu', count('beef')], ['noodle', count('tofu')], ['beef', count('noodle')]] as [Make, number][]).map(([k, c]) => [k, c + this.r() * 3] as const).sort((a, b) => b[1] - a[1])[0][0]
      if (o.soup > (stoves < 3 ? 110 : 60)) { this.train(side, want); if (o.soup > 400) this.train(side, 'tofu') }
    }
    // the other lot are at the door
    const near = this.m.units.find((u) => u.side === (side ? 0 : 1) && !u.dead && !u.fixed && nearTo(u, core) < 13)
    const h = this.hero[side]; if (h && !h.dead) useSkills(this.m, h, 1)
    if (near) { for (const u of army) if (!u.foe) u.goal = { x: near.x, z: near.z }; return }
    const enough = min(26, 8 + this.push[side] * 4)
    if (this.t > 170 / this.hard && army.length >= enough || (this.t > 480 && army.length > 7)) { this.push[side]++; for (const u of army) u.tag.go = 1 }
    const goers = army.filter((u) => u.tag.go)
    if (goers.length && goers.length < 3) for (const u of goers) u.tag.go = 0
    const lead = goers.length ? goers.reduce((s, u) => s + nearTo(u, foe), 0) / goers.length : 0
    for (const u of army) if (!u.foe) u.goal = u.tag.go ? (nearTo(u, foe) < lead - 5 ? { x: u.x, z: u.z } : { x: foe.x, z: foe.z }) : { ...this.rally[side] }
  }
}
