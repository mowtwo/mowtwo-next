import { type Ail, type Aim, edge, LINES, type LineId, linked, type Mon, type Move, type Stats, statsOf, stageOf, type Trait } from './mon.ts'

/**
 * Six against six on nine squares each, one after another, the quickest first. A plain blow fills
 * the rage of whoever deals and whoever takes it; a hundred of it is the big one. No timing at all.
 */
export type Side = 0 | 1
export type Fighter = {
  n: number; side: Side; /** which of yours it is */ k: number; at: number; line: LineId; lv: number; traits: Trait[]; s: Stats
  hp: number; shield: number; rage: number; /** shares added to its blow, its hide and its pace */ up: { atk: number; def: number; spd: number }
  ails: Partial<Record<Ail, number>>; /** has got up once already */ risen: boolean; gone: boolean
}
export type Note =
  | { kind: 'round'; n: number }
  | { kind: 'move'; who: number; big: boolean; at: number[] }
  | { kind: 'hurt'; who: number; n: number; crit: boolean; edge: number; by: number; soaked: boolean }
  | { kind: 'heal' | 'shield'; who: number; n: number }
  | { kind: 'ail'; who: number; ail: Ail }
  | { kind: 'up'; who: number; what: 'atk' | 'def' | 'spd' | 'rage' }
  | { kind: 'skip'; who: number }
  | { kind: 'down' | 'rise' | 'caught' | 'slipped'; who: number }
  | { kind: 'over'; won: boolean }
export const FULL = 100
export const LONGEST = 25
const lane = (at: number) => at % 3
const rank = (at: number) => Math.floor(at / 3)
export type Entry = { mon: Pick<Mon, 'k' | 'line' | 'lv' | 'traits'>; at: number }
export class MonWar {
  all: Fighter[] = []
  round = 0
  over: null | 'won' | 'lost' = null
  notes: Note[] = []
  /** who is still to act this round */
  private queue: Fighter[] = []
  now: Fighter | null = null
  caught: Fighter | null = null
  private roll: () => number
  /** a little more luck with the ball */
  luck = 0
  constructor(us: Entry[], them: Entry[], roll: () => number = Math.random, gift: { rage?: number; luck?: number } = {}) {
    this.roll = roll
    this.luck = gift.luck ?? 0
    ;([us, them] as const).forEach((list, side) => list.forEach(({ mon, at }) => {
      const s = statsOf(mon)
      this.all.push({ n: this.all.length, side: side as Side, k: mon.k, at, line: mon.line, lv: mon.lv, traits: mon.traits, s, hp: s.hp, shield: 0, rage: (linked(mon.traits, 'keen') ? 25 : 0) + (side === 0 ? gift.rage ?? 0 : 0), up: { atk: 0, def: 0, spd: 0 }, ails: {}, risen: false, gone: false })
    }))
    for (const u of this.all) this.passive(u, 'start', null)
    this.next()
  }
  take() { const n = this.notes; this.notes = []; return n }
  alive(side: Side) { return this.all.filter((u) => u.side === side && !u.gone) }
  pace(u: Fighter) { return u.s.spd * (1 + u.up.spd) * (u.ails.slow ? 0.65 : 1) }
  ready(u: Fighter) { return u.rage >= FULL }
  moveOf(u: Fighter, big: boolean): Move { const q = LINES[u.line]; return big ? q.ult : q.hit }
  /** who may be picked */
  aims(u: Fighter, aim: Aim): Fighter[] {
    if (aim === 'us') return [u]
    const foes = this.alive(u.side ? 0 : 1)
    if (aim === 'all' || aim === 'rank') return foes
    if (aim === 'far') { const last = Math.max(...foes.map((f) => rank(f.at))); return foes.filter((f) => rank(f.at) === last) }
    // somebody in front keeps whoever is behind them safe
    return foes.filter((f) => !foes.some((g) => lane(g.at) === lane(f.at) && rank(g.at) < rank(f.at)))
  }
  /** and who gets it then */
  hits(u: Fighter, aim: Aim, on: Fighter): Fighter[] {
    const foes = this.alive(u.side ? 0 : 1)
    if (aim === 'us') return this.alive(u.side)
    if (aim === 'all') return foes
    if (aim === 'lane') return foes.filter((f) => lane(f.at) === lane(on.at))
    if (aim === 'rank') return foes.filter((f) => rank(f.at) === rank(on.at))
    return [on]
  }
  private power(u: Fighter, f: Fighter, m: Move) {
    const [a, d] = [u.s.atk * (1 + u.up.atk) * (u.ails.weak ? 0.75 : 1), f.s.def * (1 + f.up.def)]
    return ((a * a) / (a + d)) * 2.1 * m.power * edge(LINES[u.line], LINES[f.line])
  }
  /** about what it would do, for whoever is choosing */
  guess(u: Fighter, f: Fighter, big: boolean) { return Math.round(this.power(u, f, this.moveOf(u, big))) }
  /** what it would choose by itself */
  think(u: Fighter): { big: boolean; on: Fighter } {
    let big = this.ready(u)
    const ult = this.moveOf(u, true)
    if (big && ult.aim === 'us' && !ult.shield && this.alive(u.side).every((q) => q.hp > q.s.hp * 0.8)) big = false
    const aim = this.moveOf(u, big).aim
    const worth = (f: Fighter) => this.hits(u, aim, f).reduce((n, q) => { const g = this.guess(u, q, big); return n + Math.min(g, q.hp + q.shield) + (g >= q.hp + q.shield ? q.s.hp * 0.35 : 0) }, 0)
    return { big, on: this.aims(u, aim).reduce((a, b) => (worth(b) > worth(a) ? b : a)) }
  }
  private rage(u: Fighter, n: number) { u.rage = Math.min(FULL, u.rage + n * (1 + 0.15 * u.traits.filter((t) => t === 'keen').length)) }
  private heal(u: Fighter, n: number) { const v = Math.min(Math.round(n), u.s.hp - u.hp); if (v > 0) { u.hp += v; this.notes.push({ kind: 'heal', who: u.n, n: v }) } }
  private cover(u: Fighter, n: number) { u.shield = Math.min(Math.round(u.s.hp * 0.6), u.shield + Math.round(n)); this.notes.push({ kind: 'shield', who: u.n, n: Math.round(n) }) }
  private ail(u: Fighter, a: Ail) { if (u.gone || (a === 'stun' && u.ails.stun)) return; u.ails[a] = a === 'stun' ? 1 : 2; this.notes.push({ kind: 'ail', who: u.n, ail: a }) }
  private passive(u: Fighter, when: 'start' | 'turn' | 'hit' | 'hurt' | 'kill', other: Fighter | null, dealt = 0) {
    const p = LINES[u.line].passive
    if (p.when !== when || u.gone || (p.p !== undefined && this.roll() > p.p)) return
    // the older, the better at it
    const n = p.n * [1, 1.15, 1.3][stageOf(u.lv)]
    if (p.does === 'shield') this.cover(u, u.s.hp * n)
    else if (p.does === 'heal') this.heal(u, u.s.hp * n)
    else if (p.does === 'rage') { this.rage(u, n); this.notes.push({ kind: 'up', who: u.n, what: 'rage' }) }
    else if (p.does === 'atk' || p.does === 'def' || p.does === 'spd') { const most = 1; if (u.up[p.does] < most) { u.up[p.does] = Math.min(most, u.up[p.does] + n); this.notes.push({ kind: 'up', who: u.n, what: p.does }) } }
    else if (p.does === 'thorn') { if (other && !other.gone && dealt > 0) this.wound(other, Math.max(1, Math.round(dealt * n)), false, 1, u) }
    else if (other) this.ail(other, p.does)
  }
  private wound(f: Fighter, n: number, crit: boolean, e: number, by: Fighter) {
    const soak = Math.min(f.shield, n)
    f.shield -= soak
    f.hp = Math.max(0, f.hp - (n - soak))
    this.notes.push({ kind: 'hurt', who: f.n, n, crit, edge: e, by: by.n, soaked: soak === n })
    if (f.hp > 0) return
    if (!f.risen && linked(f.traits, 'thick')) { f.risen = true; f.hp = 1; this.notes.push({ kind: 'rise', who: f.n }); return }
    f.gone = true
    this.notes.push({ kind: 'down', who: f.n })
  }
  /** the one whose turn it is does something */
  act(big: boolean, on: Fighter) {
    const u = this.now
    if (!u || this.over) return
    if (big && !this.ready(u)) big = false
    const m = this.moveOf(u, big)
    const aimed = this.aims(u, m.aim)
    const list = this.hits(u, m.aim, aimed.includes(on) ? on : aimed[0])
    this.notes.push({ kind: 'move', who: u.n, big, at: list.map((f) => f.n) })
    if (big) u.rage = 0
    if (m.aim === 'us') {
      const k = [1, 1.08, 1.16][stageOf(u.lv)]
      for (const f of list) { if (m.heal) this.heal(f, f.s.hp * m.heal * k); if (m.shield) this.cover(f, f.s.hp * m.shield * k) }
    } else {
      for (const f of list) {
        const crit = this.roll() < 0.08 + 0.1 * u.traits.filter((t) => t === 'lucky').length
        const n = Math.max(1, Math.round(this.power(u, f, m) * (crit ? (linked(u.traits, 'sharp') ? 2 : 1.5) : 1) * (0.92 + this.roll() * 0.16)))
        this.wound(f, n, crit, edge(LINES[u.line], LINES[f.line]), u)
        if (f.gone) { this.passive(u, 'kill', f); continue }
        this.rage(f, 16)
        if (m.ail && this.roll() < m.ail[1]) this.ail(f, m.ail[0])
        if (!big) this.passive(u, 'hit', f)
        this.passive(f, 'hurt', u, n)
      }
    }
    if (!big && !u.gone) this.rage(u, 34)
    this.next()
  }
  /** the chance of a wild one coming along: better the weaker it is, worse the older */
  odds(f: Fighter) { return Math.max(0.05, Math.min(0.95, (1.05 - f.hp / f.s.hp) * [1, 0.7, 0.45][stageOf(f.lv)] + (f.ails.stun || f.ails.slow ? 0.12 : 0) + this.luck)) }
  /** instead of a blow */
  toss(f: Fighter) {
    const u = this.now
    if (!u || this.over || f.gone) return
    if (this.roll() < this.odds(f)) { f.gone = true; this.caught = f; this.notes.push({ kind: 'caught', who: f.n }) } else this.notes.push({ kind: 'slipped', who: f.n })
    this.next()
  }
  private ended() {
    if (this.over) return true
    const [us, them] = [this.alive(0).length, this.alive(1).length]
    if (us && them && this.round <= LONGEST) return false
    const left = (s: Side) => this.alive(s).reduce((n, u) => n + u.hp / u.s.hp, 0)
    this.over = !them || (us > 0 && left(0) > left(1)) ? 'won' : 'lost'
    this.now = null
    this.notes.push({ kind: 'over', won: this.over === 'won' })
    return true
  }
  private next(): void {
    for (;;) {
      if (this.ended()) return
      this.queue = this.queue.filter((u) => !u.gone).sort((a, b) => this.pace(b) - this.pace(a) || a.n - b.n)
      if (!this.queue.length) {
        this.round++
        if (this.ended()) return
        this.notes.push({ kind: 'round', n: this.round })
        this.queue = this.all.filter((u) => !u.gone).sort((a, b) => this.pace(b) - this.pace(a) || a.n - b.n)
      }
      const u = this.queue.shift()!
      this.now = u
      // what it has been carrying
      if (u.ails.burn) { this.wound(u, Math.max(1, Math.round(u.s.hp * 0.05)), false, 1, u); if (u.gone) continue }
      const still = !!u.ails.stun
      for (const a of Object.keys(u.ails) as Ail[]) if (--u.ails[a]! <= 0) delete u.ails[a]
      const mend = u.traits.filter((t) => t === 'mend').length
      if (mend) this.heal(u, u.s.hp * 0.03 * mend)
      this.passive(u, 'turn', null)
      if (still) { this.notes.push({ kind: 'skip', who: u.n }); continue }
      return
    }
  }
  /** who is up after this one, for the row at the top */
  order(): Fighter[] { return [...(this.now ? [this.now] : []), ...this.queue.filter((u) => !u.gone).sort((a, b) => this.pace(b) - this.pace(a) || a.n - b.n)] }
}
/** the whole thing by itself */
export function settle(w: MonWar) { for (let i = 0; i < 900 && !w.over; i++) { const q = w.think(w.now!); w.act(q.big, q.on) } return w.over }
