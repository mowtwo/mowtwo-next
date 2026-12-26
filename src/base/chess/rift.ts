import type { L } from '../../i18n/types.ts'
import { cast as skill, champion, level, Melee, nearTo, restSkills, type Skill, START, type Unit, useSkills } from './melee.ts'
import { dice, shuffled, type Troop } from './troop.ts'

/** 《峡谷摸鱼》: one valley, two pots, four towers, three on a side. Whoever's pot is knocked over washes up. */
const l = (zh: string, en: string): L => ({ zh, en })
const { max, min, hypot } = Math
const HALF = ['######################', '#....T......##........', '#..T.....,..#....,....', '#........,.......,....', '#....,...,..#....,..##', '#...,####,#####..,.###', '#...,....,.....,,,....', '#...,,,,,,,,,,,,,,,,,,', '#...,,,,,,,,,,,,,,,,,,', '#...,,,,,,,,,,,,,,,,,,']
/** the left half, turned round for the other side */
export const VALLEY: string[] = (() => { const top = HALF.map((r) => r); const all = [...top, ...[...HALF].slice(0, 9).reverse()]; const flip = (r: string) => [...r].reverse().join(''); return all.map((r) => r + flip(r)) })()
const MID = 9
const [W, H] = [VALLEY[0].length, VALLEY.length]
export type Good = { id: string; name: L; does: L; cost: number; d: string; on: (u: Unit) => void }
export const GOODS: Good[] = [
  { id: 'slippers', name: l('人字拖', 'Flip-flops'), does: l('跑得更快', 'Quicker on your feet'), cost: 280, d: 'M8 3c5 0 7 5 7 9s-1 9-5 9-5-5-5-9 0-9 3-9ZM6 10l4-4 4 4', on: (u) => { u.speed += 0.7 } },
  { id: 'keyboard', name: l('机械键盘', 'A loud keyboard'), does: l('攻击 +28', 'Attack +28'), cost: 420, d: 'M3 7h18v10H3ZM6 10h.1M9 10h.1M12 10h.1M15 10h.1M18 10h.1M8 14h8', on: (u) => { u.atk += 28 } },
  { id: 'flask', name: l('保温杯', 'Flask with goji'), does: l('血量 +260，慢慢回血', 'HP +260, and mends'), cost: 400, d: 'M8 8h8v12H8ZM9 4h6v4H9ZM11 12v4', on: (u) => { u.max += 260; u.hp += 260; u.tag.regen = (u.tag.regen ?? 0) + 7 } },
  { id: 'badge', name: l('工牌', 'Staff pass'), does: l('防御 +20', 'Defence +20'), cost: 420, d: 'M7 8h10v12H7ZM12 8V3M10 13a2 2 0 1 0 4 0a2 2 0 0 0-4 0ZM9 18h6', on: (u) => { u.def += 20 } },
  { id: 'coffee', name: l('冰美式', 'Iced americano'), does: l('技能快三成', 'Skills rest 30% less'), cost: 520, d: 'M7 8h10l-1 12H8ZM6 8h12M13 8l2-5', on: (u) => { u.tag.haste = 0.3 } },
  { id: 'slides', name: l('五十页周报', 'A fifty-page report'), does: l('三成暴击，打人回血', 'One hit in three is critical; blows mend you'), cost: 780, d: 'M6 3h9l4 4v14H6ZM9 11h7M9 14h7M9 17h4', on: (u) => { u.tag.crit = (u.tag.crit ?? 0) + 0.3; u.tag.drink = 0.14; u.atk += 14 } },
]
const CREEP = { ball: { hp: 230, atk: 17, gap: 1, range: 1.1, speed: 3.1, def: 2 }, enoki: { hp: 150, atk: 22, gap: 1.3, range: 4.4, speed: 3.1, def: 0 }, beef: { hp: 560, atk: 34, gap: 1.4, range: 1.2, speed: 3.1, def: 14, r: 0.46 } }
export type Seat = { u: Unit; t: Troop; side: 0 | 1; gold: number; xp: number; had: string[]; kills: number; downs: number; helps: number; back: number; me: boolean }
export const needXp = (lv: number) => 90 + lv * 55
export class Rift {
  m: Melee
  seats: Seat[] = []
  over: 0 | 1 | null = null
  t = 0
  private wave = 6
  private waves = 0
  private camps: { x: number; z: number; back: number; who: Unit | null; big: boolean }[] = []
  private r: () => number
  me: Seat
  /** the score, and things worth shouting about */
  score: [number, number] = [0, 0]
  shout: ((word: L, tone: 'good' | 'bad' | 'any') => void) | null = null
  /** somebody else plays your part: for the checks */
  auto: boolean
  constructor(seed: number, self: Troop, all: Troop[], more: { boost?: (u: Unit) => void; auto?: boolean } = {}) {
    this.r = dice(seed); this.auto = !!more.auto
    const m = this.m = new Melee(VALLEY, this.r)
    const rest = shuffled(all.filter((q) => q.id !== self.id), this.r)
    const team = (side: 0 | 1, list: Troop[]) => list.forEach((t, i) => { const [x, z] = this.base(side); const u = champion(m, side, t, x, z + (i - 1) * 1.3); this.seats.push({ u, t, side, gold: 200, xp: 0, had: [], kills: 0, downs: 0, helps: 0, back: 0, me: !side && !i }) })
    // one of each sort, so that nobody ends up with three wizards
    const front = rest.filter((q) => q.role === 'blade' || q.role === 'guard'); const rear = rest.filter((q) => q.role === 'shooter' || q.role === 'mage')
    const near = self.role === 'blade' || self.role === 'guard'
    team(0, [self, (near ? rear : front)[0], (near ? front : rear)[near ? 0 : 0]]); team(1, [front[1], rear[1], rest.find((q) => ![front[0], front[1], rear[0], rear[1]].includes(q))!])
    this.me = this.seats[0]; this.me.u.kind = 'me'; more.boost?.(this.me.u)
    for (const side of [0, 1] as const) {
      const X = (x: number) => (side ? W - 1 - x : x)
      m.add(side, 'core', { build: 'core' }, X(3), MID, { hp: 5200, atk: 0, gap: 1, range: 0, speed: 0, def: 34, r: 1.45 })
      for (const x of [9, 16]) m.add(side, 'tower', { build: 'tower' }, X(x), MID, { hp: x > 10 ? 3400 : 4200, atk: 125, gap: 1, range: 6.2, speed: 0, def: 34, r: 0.85 }, { tag: { ring: x } })
    }
    this.camps = [[6, 2], [15, 3], [W - 7, H - 3], [W - 16, H - 4]].map(([x, z]) => ({ x, z, back: 14, who: null, big: false }))
    this.camps.push({ x: W / 2 - 0.5, z: 2.4, back: 75, who: null, big: true })
    m.onDie = (who, by) => this.fell(who, by)
  }
  base(side: 0 | 1): [number, number] { return side ? [W - 2.4, MID] : [1.4, MID] }
  seatOf(u: Unit | null) { return u ? this.seats.find((s) => s.u === u) ?? null : null }
  private pay(s: Seat, gold: number, xp: number) { s.gold += gold; s.xp += xp; while (s.u.lv < 12 && s.xp >= needXp(s.u.lv)) { s.xp -= needXp(s.u.lv); level(s.u); s.u.lit = 1; this.m.news.push({ k: 'word', x: s.u.x, z: s.u.z, say: 'UP', tone: 'good' }) } }
  private fell(who: Unit, by: Unit | null) {
    const killer = this.seatOf(by); const s = this.seatOf(who); const worth = s ? [220 + who.lv * 12, 130 + who.lv * 20] : who.kind === 'tower' ? [180, 120] : who.kind === 'camp' ? [70, 90] : who.kind === 'whale' ? [240, 200] : who.kind === 'creep' ? [21, 30] : [0, 0]
    // whoever stands near learns something; whoever struck last is paid
    for (const q of this.seats) if (q.side !== who.side && !q.u.dead && (nearTo(q.u, who) < 9 || q === killer || who.kind === 'tower' || who.kind === 'whale')) { this.pay(q, q === killer ? worth[0] : who.kind === 'tower' || who.kind === 'whale' ? worth[0] : Math.round(worth[0] * 0.35), worth[1]); if (s && q !== killer) q.helps++ }
    if (s) {
      s.downs++; s.back = 5 + who.lv * 1.6 + this.t / 60; const won = (who.side ? 0 : 1) as 0 | 1; this.score[won]++
      if (killer) killer.kills++
      this.shout?.(s.me ? l('你倒了，喝口水等复活', 'You are down. Have a drink') : killer?.me ? l(`你打倒了${s.t.name.zh}！`, `You downed ${s.t.name.en}!`) : won ? l(`${s.t.name.zh}倒了`, `${s.t.name.en} is down`) : l(`打倒${s.t.name.zh}`, `${s.t.name.en} is down`), won ? 'bad' : 'good')
    } else if (who.kind === 'tower') this.shout?.(who.side ? l('推倒一座塔！', 'A tower falls!') : l('我方塔没了', 'We have lost a tower'), who.side ? 'good' : 'bad')
    else if (who.kind === 'whale' && killer) { for (const q of this.seats) if (q.side === killer.side) { q.u.tag.fishy = 60; q.u.atk += 24 } this.shout?.(killer.side ? l('对面吃了大鱼头，攻击变强一分钟', 'They have had the big fish: stronger for a minute') : l('吃到大鱼头！全队攻击变强一分钟', 'The big fish! Everybody hits harder for a minute'), killer.side ? 'bad' : 'good') } else if (who.kind === 'core') { this.over = who.side ? 0 : 1 }
  }
  buy(s: Seat, id: string) { const g = GOODS.find((q) => q.id === id); if (!g || s.had.includes(id) || s.gold < g.cost) return false; s.gold -= g.cost; s.had.push(id); g.on(s.u); return true }
  cast(k: Skill, x: number, z: number) { return this.over === null && skill(this.m, this.me.u, k, x, z) }
  step(dt: number) {
    if (this.over !== null) return void this.m.step(dt * 0.35)
    this.t += dt
    this.m.step(dt)
    this.wave -= dt
    if (this.wave <= 0) {
      this.wave = 21; this.waves++
      // the longer it goes on the more of them there are: overtime
      const tough = 1 + this.waves * 0.055
      for (const side of [0, 1] as const) (['ball', 'ball', 'ball', 'enoki', 'enoki', ...(this.waves % 3 ? [] : ['beef' as const]), ...(this.waves > 14 ? ['beef' as const] : [])] as const).forEach((food, i) => { const c = CREEP[food]; this.m.add(side, 'creep', { food }, side ? W - 7 - (i % 2) : 6 + (i % 2), MID - 1.2 + (i % 3) * 1.2, { ...c, hp: c.hp * tough, atk: c.atk * tough }, { goal: { x: side ? 3 : W - 4, z: MID } }) })
      if (this.waves === 15) this.shout?.(l('加班时间：小兵越来越硬', 'Overtime: they only get tougher'), 'any')
    }
    for (const c of this.camps) {
      if (c.who && !c.who.dead) continue
      if (c.who) { c.who = null; c.back = c.big ? 110 : 45 }
      c.back -= dt
      if (c.back > 0) continue
      c.who = this.m.add(2, c.big ? 'whale' : 'camp', { food: c.big ? 'freezer' : 'tofu' }, c.x, c.z, c.big ? { hp: 2300, atk: 78, gap: 1.3, range: 1.6, speed: 2.8, def: 16, r: 0.8 } : { hp: 460, atk: 30, gap: 1.2, range: 1.2, speed: 3, def: 6, r: 0.45 }, { home: { x: c.x, z: c.z, far: 4.5 }, boss: c.big, size: c.big ? 1.6 : 1.15 })
      if (c.big) this.shout?.(l('大鱼头出锅了！在上路中间', 'The big fish is served, at the top'), 'any')
    }
    for (const s of this.seats) this.mind(s, dt)
    this.m.sweep((u) => u.kind === 'hero' || u.kind === 'me')
  }
  private mind(s: Seat, dt: number) {
    const u = s.u; const [bx, bz] = this.base(s.side)
    s.gold += dt * 3.4; restSkills(u, dt)
    if (u.tag.fishy) { u.tag.fishy = max(0, u.tag.fishy - dt); if (!u.tag.fishy) u.atk -= 24 }
    if (u.dead) { s.back -= dt; if (s.back <= 0) { u.dead = 0; u.hp = u.max; u.x = bx; u.z = bz + (this.r() - 0.5); u.stun = 0; u.foe = null; u.goal = null } return }
    const home = hypot(u.x - bx, u.z - bz) < 2.6
    if (home) this.m.heal(u, u.max * dt * 0.22)
    if (u.tag.regen) u.hp = min(u.max, u.hp + u.tag.regen * dt)
    u.speed = START[s.t.role].speed + (s.had.includes('slippers') ? 0.7 : 0) + (u.tag.quick ? 1.4 : 0)
    if (s.me && !this.auto) return
    // everybody else gets on with it
    u.tag.wit = (u.tag.wit ?? 0) - dt
    if (u.tag.wit > 0) return
    u.tag.wit = 0.25 + this.r() * 0.1
    const want = [(['shooter', 'mage'].includes(s.t.role) ? ['keyboard', 'coffee', 'slides', 'slippers', 'flask', 'badge'] : ['flask', 'keyboard', 'badge', 'slippers', 'slides', 'coffee'])].flat().find((q) => !s.had.includes(q))
    if (want) this.buy(s, want)
    if (u.hp < u.max * 0.27) u.tag.flee = 1
    if (u.hp > u.max * 0.88) u.tag.flee = 0
    if (u.tag.flee) { u.foe = null; u.calm = true; u.goal = { x: bx, z: bz }; if (u.hp < u.max * 0.2) skill(this.m, u, 'e', bx, bz); return }
    u.calm = false
    const dir = s.side ? -1 : 1; const crowd = this.m.units.filter((q) => q.kind === 'creep' && !q.dead && q.side === s.side)
    const lead = crowd.reduce<Unit | null>((a, q) => (!a || (q.x - a.x) * dir > 0 ? q : a), null)
    const tower = this.m.units.find((q) => q.kind === 'tower' && q.side !== s.side && !q.dead && nearTo(q, u) < q.range + 1.4)
    const cover = tower ? crowd.filter((q) => nearTo(q, tower) < tower.range).length : 0
    // not under a tower without company
    if (tower && !cover) { u.foe = null; u.calm = nearTo(tower, u) < tower.range + 0.6; u.goal = { x: u.x - dir * 4, z: MID }; return }
    const foes = this.seats.filter((q) => q.side !== s.side && !q.u.dead && nearTo(q.u, u) < 7.5); const pals = this.seats.filter((q) => q.side === s.side && !q.u.dead && nearTo(q.u, u) < 7.5)
    const weigh = (list: Seat[]) => list.reduce((n, q) => n + (q.u.hp / q.u.max) * (1 + q.u.lv * 0.12), 0)
    if (foes.length && weigh(pals) > weigh(foes) * 0.85) u.foe = foes.sort((a, b) => a.u.hp - b.u.hp)[0].u
    else if (foes.length && weigh(pals) < weigh(foes) * 0.6) { u.foe = null; u.calm = true; u.goal = { x: u.x - dir * 5, z: MID }; useSkills(this.m, u, 2); return }
    useSkills(this.m, u, foes.length ? 1 : 1.8)
    u.goal = lead ? { x: lead.x - dir * (u.range > 3 ? 2.6 : 0.6), z: lead.z + ((this.seats.indexOf(s) % 3) - 1) * 1.1 } : { x: s.side ? W - 13 : 12, z: MID }
  }
}
