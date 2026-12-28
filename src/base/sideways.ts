/**
 * The world that only goes sideways. Pipes and question marks, then a hole with a mine under it,
 * then a street where somebody in a white suit has been waiting for you.
 */
import type { Bout } from './dare.ts'
import { lasts, MOST, WORTH } from './cash.ts'
import type { L } from '../i18n/types.ts'
import type { Mon } from './mon.ts'
import { helpOf } from './pals.ts'
import { COMMON, type Hue, type KitId, KITS, type Move } from './kits.ts'
export type Slab = [x0: number, x1: number, y0: number, y1: number]
export const END = 48
export const CAVE = -6
/** a long way under the pipes: somebody's living room */
export const DEN = -24
/** solid from every side */
export const SLABS: Slab[] = [
  [-END, -30.5, -10, 0], [-28, -12, -10, 0], [-12, -9, -1.6, 0], [-6, 3.5, -1.6, 0], [-12, 12, -10, CAVE], [10.5, 19, -10, 0], [21.5, END, -10, 0],
  [-38, -36.4, 0, 1.5], [-26, -24.4, 0, 2.1], [-18, -17, 0, 1], [-17, -16, 0, 2],
  // the living room: walls, ceiling, two pipes, a sofa, a flower pot
  [-41, -16, DEN - 2, DEN], [-41, -16, DEN + 6.4, DEN + 8], [-41, -39, DEN, DEN + 6.4], [-17.6, -16, DEN, DEN + 6.4], [-38.3, -36.7, DEN, DEN + 1.4], [-20.8, -19.2, DEN, DEN + 1.4], [-24.7, -23.3, DEN, DEN + 1],
  [4.5, 6, CAVE, -4.8], [6, 7.5, CAVE, -3.6], [7.5, 9, CAVE, -2.4], [9, 10.5, CAVE, -1.2],
]
/** planks: up through them, down again with the down key */
export const PLANKS: [x0: number, x1: number, y: number][] = [[-9, -6, 0], [3.5, 10.5, 0], [-3.6, -0.8, 2.3], [-10.6, -8, -3.5], [13.4, 16.4, 2.2], [-29.4, -26.4, DEN + 2.6]]
/** question marks: x of the left edge; what is in it */
export const BOXES: { x: number; y: number; in: 'coin' | 'heart' }[] = [{ x: -43, y: 3, in: 'coin' }, { x: -42, y: 3, in: 'heart' }, { x: -41, y: 3, in: 'coin' }, { x: -33.5, y: 3, in: 'coin' }, { x: -22.5, y: 3, in: 'coin' }, { x: -21.5, y: 3, in: 'coin' }]
export const COINS: [number, number][] = [[-35, 1], [-34, 1], [-30, 2.7], [-29.25, 3.1], [-28.5, 2.7], [-25.2, 3.2], [-20, 1], [-2.9, 3.2], [-1.5, 3.2], [-9.8, -2.6], [-9, -2.6], [-3, -5], [-1.8, -5], [2, -5], [14, 3.1], [15.6, 3.1], [19.7, 2.6], [20.8, 2.6],
  // somebody has hung their initials on the wall
  ...['#...#.###', '##.##...#', '#.#.#.###', '#...#.#..', '#...#.###'].flatMap((row, j) => [...row].flatMap((c, i): [number, number][] => (c === '#' ? [[-35.4 + i * 0.62, DEN + 4.1 - j * 0.6]] : [])))]
/** in at one, out at another */
export const PIPES: { x: number; top: number; to: number }[] = [{ x: -37.2, top: 1.5, to: 2 }, { x: -25.2, top: 2.1, to: 3 }, { x: -37.5, top: DEN + 1.4, to: 0 }, { x: -20, top: DEN + 1.4, to: 1 }]
/** what lives in the flower pot: how far out it is, 0 to 1 */
export const SNAPPER = { x: -24, top: DEN + 1 }
export const snap = (t: number) => Math.max(0, Math.min(1, Math.sin(t * 1.5) * 2.4 + 0.3))
/** something to practise on */
export const DUMMY = -42.1
export const CAR = { x: 24.6, hits: 10 }
export const GATE = 42
export const FLAG = 45.2
const SAVES: [number, number][] = [[-45, 0], [-15, 0], [13, 0], [22.6, 0]]
const [WALK, RUN, JUMP, DROP, HALF, TALL] = [5.2, 7.4, 11, 27, 0.34, 1.65]
export const HEARTS = 5
/** how far a claw goes, and how high up you hold it */
export const REACH = 10
const HAND = 1
export type Foe = { kind: 'cap' | 'slime'; x: number; y: number; from: number; to: number; dir: 1 | -1; /** seconds until it is back; 0 = here */ gone: number; /** knocked for six: how fast */ fly: number; vy: number; t: number }
const foe = (kind: Foe['kind'], x: number, y: number, from: number, to: number): Foe => ({ kind, x, y, from, to, dir: -1, gone: 0, fly: 0, vy: 0, t: 0 })
export type SideNews = 'beaten' | 'jump' | 'coin' | 'heart' | 'bump' | 'stomp' | 'hurt' | 'lost' | 'punch' | 'crack' | 'wreck' | 'wind' | 'blow' | 'fire' | 'ko' | 'clear' | 'hit' | 'heavy' | 'guard' | 'charge' | 'blast' | 'leap' | 'spear' | 'next' | 'pipe' | 'full' | 'skill' | 'pal' | 'bite' | 'reel' | 'grounded'
export type Kind = 'jab' | 'heavy' | 'wave' | 'leap' | 'spear'
/** how long he shows what is coming, and what he does in what order */
const WIND: Record<Kind, number> = { jab: 0.42, heavy: 0.6, wave: 0.75, leap: 0.4, spear: 0.7 }
const PLAN: Kind[][] = [['jab', 'heavy', 'wave', 'jab', 'leap'], ['jab', 'spear', 'leap', 'heavy', 'spear'], ['heavy', 'wave', 'jab', 'leap', 'wave', 'heavy']]
const SALVO: Move = { ...KITS.g5.b, id: 'g5-salvo', rank: 1, dmg: 1.5, stop: 0.03, up: 2, push: 1.5, shot: 'drop', hue: 'fire', prop: 'shell', size: 0.9, more: [0.1] }
export type Rival = { /** three of them, one after the other */ who: 0 | 1 | 2; x: number; y: number; vx: number; vy: number; hp: number; mode: 'wait' | 'enter' | 'walk' | 'wind' | 'blow' | 'rest' | 'hit' | 'guard' | 'air' | 'lie' | 'down'; t: number; kind: Kind; n: number; /** how far the rope is out */ rope: number; /** up again and angry: nothing stops the next one */ tough: boolean; /** hits while in the air */ up: number }
export const RIVAL_HP = [34, 46, 54] as const
export const LAST = 2
const stand = (who: 0 | 1 | 2): Rival => ({ who, x: 36, y: 0, vx: 0, vy: 0, hp: RIVAL_HP[who], mode: 'wait', t: 0, kind: 'jab', n: 0, rope: 0, tough: false, up: 0 })
export const FULL = 100
export type Button = 'J' | 'K' | 'L'
/** which way the stick was, seen from where you look */
export type Lean = 'f' | 'b' | 'd' | ''
/** a button counts for this long after you pressed it: nobody hits the exact moment */
const EARLY = 0.32
/** a direction counts for this long after you let go of it */
const FLICK = 0.16
/** so many times in the air, and he is out of reach until he lands */
const JUGGLE = 6
export type Shot = { x: number; y: number; /** up or down, metres a second */ vy?: number; /** may land this often again, and not before then */ left?: number; next?: number; dir: 1 | -1; t: number; kind: NonNullable<Move['shot']>; hue: Hue; size: number; move: Move; pal?: true }
export type Ember = { x: number; y: number; vx: number; vy: number; t: number; life: number; size: number; hue: Hue }
export type Arc = { x: number; y: number; dir: 1 | -1; roll: number; t: number; size: number; hue: Hue }
/** where the wall of light stands while somebody is fighting */
export const RIM = 27.2
export class Side {
  y = 0
  vy = 0
  /** what you ate shows here too */
  fed = { quick: 1, high: 1 }
  vx = 0
  dir: 1 | -1 = 1
  ground = true
  hearts = HEARTS
  coins = new Set<number>()
  /** when each question mark was emptied */
  bumped = new Map<number, number>()
  foes = [foe('cap', -32, 0, -35.8, -31), foe('cap', -20, 0, -23.6, -18.6), foe('slime', -3, 0, -5.4, 3), foe('slime', -5, CAVE, -8, 0), foe('slime', 1, CAVE, -4, 3.6), foe('cap', 17, 0, 12.6, 18.4)]
  rival: Rival = stand(0)
  /** a single round against one of them, for something that matters: see dare.ts */
  dare: Bout | null = null
  /** whose moves you have */
  kit: KitId = 'plain'
  /** what you are throwing, how many times it has landed, and when it first did */
  move: { m: Move; t: number; n: number; from: number; met: boolean } | null = null
  /** pressed, and not yet used */
  buf: { b: Button; lean: Lean; t: number }[] = []
  private flick: { lean: Lean; t: number } = { lean: '', t: 9 }
  /** the light ones so far */
  seq = ''
  private idle = 9
  /** the last one with a name */
  said: { id: string; name: L; hue: Hue; t: number } | null = null
  /** the picture stops, and goes dark, for the big one */
  cut: { name: L; hue: Hue; t: number } | null = null
  combo = { n: 0, since: 9 }
  /** the named ones already in this string: each may be used once */
  strung: string[] = []
  /** fills up as you give and take */
  power = 0
  shots: Shot[] = []
  guarding = false
  /** the world stands still for a moment when something lands */
  stop = 0
  /** and shakes */
  jolt = 0
  /** the picture lurches the way the blow went, and closes in */
  shove = 0
  zoom = 0
  embers: Ember[] = []
  arcs: Arc[] = []
  /** somebody at your side */
  pal: Mon | null = null
  ally: { mode: 'rest' | 'go' | 'back'; t: number; cool: number; x: number; y: number; done: boolean } = { mode: 'rest', t: 0, cool: 2.5, x: 0, y: 0, done: false }
  /** jumped again in the air */
  private twice = false
  sparks: { x: number; y: number; t: number; size: number; blue: boolean }[] = []
  dummy = 9
  /** on your way through a pipe */
  warp: { t: number; from: number; to: number } | null = null
  /** what he throws */
  wave: { x: number; dir: 1 | -1; t: number } | null = null
  car = CAR.hits
  t = 0
  /** since you were last hurt, and since you last hit out */
  sore = 9
  hit = 9
  cleared = false
  /** nobody moves: for checking the ground */
  calm = false
  private save = 0
  private held = false
  private drop = 0
  /** asleep in the middle of it: nothing lands, and he cannot remember who he was fighting */
  nap = false
  /** the claw: on its way out, coming back empty, hauling you in, holding you there, or bringing somebody to you */
  claw: { mode: 'out' | 'back' | 'pull' | 'hang' | 'reel'; x: number; y: number; dx: number; dy: number; t: number; /** thrown as part of a fight */ by?: Move } | null = null
  /** up, up, and so on: hearts and energy never run out */
  cheat = false
  /** he has seen it before: seconds until he falls for it again */
  private wary = 0
  /** in the air by other means: wings, for as long as you like, or a flame, for as long as it burns */
  fly = false
  jet = 0
  private air = 0
  get up() { return this.fly || this.jet > 0 }
  /** something a claw holds on to */
  private grips(x: number, y: number, was: number) {
    return this.solids().some(([a, b, c, d]) => x > a && x < b && y > c && y < d) || PLANKS.some(([a, b, h]) => x > a && x < b && (was - h) * (y - h) <= 0 && was !== y)
  }
  /** how far off the first thing is, that way; 0 for nothing */
  probe(x: number, dx: number, dy: number, far = REACH) {
    const y = this.y + HAND
    for (let d = 0.5; d <= far; d += 0.1) if (this.grips(x + dx * d, y + dy * d, y + dy * (d - 0.1))) return d
    return 0
  }
  /** without a mouse: the first hold there is, ahead and up */
  guess(x: number): [number, number] {
    for (const a of [0.8, 1, 0.6, 1.2, 0.4, 1.57, 0.2]) { const q: [number, number] = [Math.cos(a) * this.dir, Math.sin(a)]; const d = this.probe(x, ...q); if (d > 1.6) return q }
    return [0.7 * this.dir, 0.7]
  }
  toss(x: number, dx: number, dy: number, by?: Move): boolean {
    const n = Math.hypot(dx, dy)
    if (this.warp || this.cut || !n || this.claw?.mode === 'reel') return false
    this.claw = { mode: 'out', x: x + (dx / n) * 0.3, y: this.y + HAND, dx: dx / n, dy: dy / n, t: 0, by }
    this.move = null
    this.buf = []
    if (Math.abs(dx / n) > 0.15) this.dir = dx > 0 ? 1 : -1
    return true
  }
  private fresh(who: 0 | 1 | 2): Rival { return this.dare ? { ...stand(this.dare.who), hp: this.dare.hp } : stand(who) }
  /** straight to the ring, from wherever you are, and from the first round */
  bout(): number {
    this.rival = this.fresh(0)
    Object.assign(this, { y: 0, vx: 0, vy: 0, dir: 1, ground: true, hearts: HEARTS, power: 0, shots: [], wave: null, move: null, buf: [], seq: '', said: null, cut: null, warp: null, claw: null, fly: false, jet: 0, sore: 9, save: 3, cleared: false, car: CAR.hits })
    return 29.2
  }
  /** enough for today: he goes back to waiting, and you are outside the light */
  leave(): number {
    this.rival = stand(this.rival.who)
    Object.assign(this, { y: 0, vx: 0, vy: 0, dir: -1, ground: true, shots: [], wave: null, move: null, buf: [], seq: '', claw: null, sore: 9 })
    return RIM - 2.4
  }
  /** since something last ran into the wall of light, and where */
  rim = 9
  /** the claw's own business. True: it has you, and your legs do not matter */
  private haul(dt: number, x: number, news: SideNews[]): number | null {
    const c = this.claw
    this.wary = Math.max(0, this.wary - dt)
    if (!c) return null
    c.t += dt
    const r = this.rival
    if (c.mode === 'out') {
      const step = 36 * dt
      const was = c.y
      c.x += c.dx * step; c.y += c.dy * step
      COINS.forEach(([a, b], i) => { if (!this.coins.has(i) && Math.hypot(a - c.x, b - c.y) < 0.6) { this.coins.add(i); news.push('coin') } })
      const f = this.foes.find((q) => !q.gone && Math.abs(q.x - c.x) < 0.7 && Math.abs(q.y + 0.4 - c.y) < 0.8)
      if (f) { Object.assign(f, { gone: 14, t: 0, fly: this.dir * 12 }); this.spark(f.x, f.y + 0.5, 1.2); news.push('heavy'); c.mode = 'back' }
      else if (this.fighting && !['down', 'lie', 'enter'].includes(r.mode) && Math.abs(r.x - c.x) < 0.7 && Math.abs(r.y + 0.9 - c.y) < 1.2) {
        this.spark(c.x, c.y, 1.2)
        if (c.by && this.strike(news, c.by, this.dir, true)) { this.feel(news, c.by, this.dir, true); if (['down', 'lie'].includes(r.mode)) c.mode = 'back'; else { c.mode = 'reel'; c.t = 0; news.push('reel') } } else if (this.wary) { Object.assign(r, { mode: 'guard', t: 0 }); news.push('guard'); c.mode = 'back' } else { this.wary = 3.5; c.mode = 'reel'; c.t = 0; r.hp = Math.max(1, r.hp - 2); news.push('reel') }
      } else if (this.grips(c.x, c.y, was)) { c.mode = 'pull'; c.t = 0; this.puff(6, c.x, c.y, 'white', 3, 0.12); news.push('bite') }
      else if (Math.hypot(c.x - x, c.y - this.y - HAND) > REACH) c.mode = 'back'
      return null
    }
    if (c.mode === 'back') {
      const [ex, ey] = [x - c.x, this.y + HAND - c.y]
      const d = Math.hypot(ex, ey)
      const k = (44 * dt) / Math.max(d, 0.001)
      if (k >= 1 || c.t > 1.5) this.claw = null; else { c.x += ex * k; c.y += ey * k }
      return null
    }
    if (c.mode === 'reel') {
      // he comes to you, whether he likes it or not
      const to = x + this.dir * 1.25
      Object.assign(r, { mode: 'hit', t: 0, vx: 0 })
      r.x += Math.sign(to - r.x) * Math.min(Math.abs(to - r.x), 24 * dt)
      c.x = r.x; c.y = r.y + 0.95
      if (Math.abs(to - r.x) < 0.05 || c.t > 0.8) this.claw = null
      return null
    }
    // straight there, as far as there is room
    Object.assign(this, { vx: 0, vy: 0, ground: false, guarding: false })
    if (c.mode === 'hang') return x
    const [ex, ey] = [c.x - x, c.y - HAND - this.y]
    const d = Math.hypot(ex, ey)
    const step = Math.min(d, 19 * dt)
    const [nx, ny] = [Math.max(-END + 0.6, Math.min(END - 0.6, x + (ex / Math.max(d, 0.001)) * step)), this.y + (ey / Math.max(d, 0.001)) * step]
    const from: [number, number] = [x, this.y]
    if (!this.inside(nx, this.y)) x = nx
    const s = this.inside(x, ny)
    if (!s) {
      const plank = ny < this.y && PLANKS.find(([a, b, y]) => x > a - HALF && x < b + HALF && this.y >= y - 0.001 && ny <= y)
      if (plank) { this.y = plank[2]; this.ground = true } else this.y = ny
    } else if (ny < this.y) { this.y = s[3]; this.ground = true } else this.y = Math.min(ny, s[2] - TALL)
    const got = Math.hypot(x - from[0], this.y - from[1])
    if (d < 0.05 || got < step * 0.12 || c.t > 1.4) { if (this.ground || this.inside(x, this.y - 0.08)) this.claw = null; else c.mode = 'hang' }
    this.twice = false
    return x
  }
  get won() { return (!!this.dare || this.rival.who === LAST) && this.rival.mode === 'down' }
  get fighting() { return this.rival.mode !== 'wait' && !this.won }
  private solids(): Slab[] {
    return [...SLABS, ...BOXES.map((b): Slab => [b.x, b.x + 1, b.y, b.y + 1]), ...(this.won ? [] : [[GATE, GATE + 0.5, 0, 9] as Slab])]
  }
  /** ground to stand on, and nothing in the way */
  stands(x: number) { return !this.inside(x, 0.05) && !!this.inside(x, -0.2) }
  private inside(x: number, y: number) { return this.solids().find(([a, b, c, d]) => x + HALF > a && x - HALF < b && y + TALL > c && y < d) }
  begin() { const { kit, pal, dare } = this; Object.assign(this, new Side(), { kit, pal, dare }) }
  private spark(x: number, y: number, size: number, blue = false) {
    this.sparks = [...this.sparks.filter((q) => q.t < 0.35).slice(-4), { x, y, t: 0, size, blue }]
  }
  puff(n: number, x: number, y: number, hue: Hue, fast = 4, size = 0.16, up = 2) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; const v = fast * (0.4 + Math.random() * 0.7); this.embers.push({ x: x + Math.cos(a) * 0.1, y: y + Math.sin(a) * 0.1, vx: Math.cos(a) * v, vy: Math.sin(a) * v + up, t: 0, life: 0.25 + Math.random() * 0.35, size: size * (0.6 + Math.random() * 0.8), hue }) }
    if (this.embers.length > 90) this.embers.splice(0, this.embers.length - 90)
  }
  /** a button goes down. It is remembered for a moment, with the direction you held. */
  press(b: Button, x: number, sx: number, sy: number) {
    if (this.warp) return
    const held: Lean = sy < -0.5 && -sy > Math.abs(sx) * 0.8 ? 'd' : Math.abs(sx) > 0.4 ? (Math.sign(sx) === this.toward(x) ? 'f' : 'b') : ''
    this.buf = [...this.buf.slice(-2), { b, lean: held || (this.flick.t < FLICK ? this.flick.lean : ''), t: 0 }]
  }
  /** forward is at him, when there is a him */
  private toward(x: number) { return this.fighting && this.rival.mode !== 'down' && Math.abs(this.rival.x - x) > 0.05 ? Math.sign(this.rival.x - x) : this.dir }
  private pick(b: Button, lean: Lean, run: boolean): Move | null {
    const k = KITS[this.kit]
    if (b === 'L') return this.power < FULL ? null : k.ult.prop === 'bill' && this.purse >= WORTH ? this.rich(k.ult) : k.ult
    // from one that took you up with him, straight into the next
    if (!this.ground && !(b === 'K' && lean === 'f' && this.move?.met)) return b === 'J' ? COMMON.kick : k.a
    if (b === 'K') return lean === 'f' ? k.f : lean === 'd' ? k.d : lean === 'b' ? k.b : this.seq === 'JJ' ? k.end : this.seq === 'J' ? COMMON.knee : COMMON.smash
    if (lean === 'd') return COMMON.sweep
    if (run && Math.abs(this.vx) > 4.5) return COMMON.spin
    return this.seq === 'J' ? COMMON.cross : this.seq === 'JJ' ? COMMON.upper : COMMON.jab
  }
  /** dollars you came in with, and who to tell when some of them have been thrown */
  purse = 0
  onSpend: (dollars: number) => void = () => {}
  /** the same rain, for longer: a tenth of a second for every note, and a little more hurt in all */
  private rich(m: Move): Move {
    const pay = Math.floor(Math.min(this.purse, MOST) / WORTH) * WORTH
    const was = 1 + (m.more?.length ?? 0)
    const n = was + Math.floor(lasts(pay) / 0.09)
    return { ...m, more: Array.from({ length: n - 1 }, (_, i) => +((i + 1) * 0.09).toFixed(2)), dmg: (m.dmg * was * (1 + (1.2 * pay) / MOST)) / n, end: m.end + lasts(pay), pays: pay }
  }
  /** the oldest button still waiting, if now is a time for it */
  private use(out: SideNews[], x: number, run: boolean) {
    while (this.buf.length && this.buf[0].t > EARLY) this.buf.shift()
    const q = this.buf[0]
    if (!q || this.sore < 0.35) return
    const next = this.pick(q.b, q.lean, run)
    if (!next) return void this.buf.shift()
    const now = this.move
    if (now) {
      // what landed can be cut short: by something heavier, or by the next light one
      const over = now.met && now.n > (now.m.more?.length ?? 0)
      if (!(over && (next.rank > now.m.rank || (next.rank === 0 && now.m.rank === 0 && now.t > now.from + 0.07) || (next.rank >= 2 && now.m.rank >= 2 && next.rank < 4 && now.m.rank < 4 && !this.strung.includes(next.id))))) return
    }
    this.buf.shift()
    if (next.pays) { this.purse -= next.pays; this.onSpend(next.pays) }
    if (this.combo.since > 1.1) this.strung = []
    if (next.rank >= 2) this.strung.push(next.id)
    const r = this.rival
    if (this.fighting && r.mode !== 'down' && r.x !== x && (Math.abs(r.x - x) < 2.4 || q.lean === 'f')) this.dir = r.x > x ? 1 : -1
    this.seq = q.b === 'J' && next.rank < 2 && next !== COMMON.sweep && next !== COMMON.kick && next !== COMMON.spin && next !== COMMON.upper ? this.seq + 'J' : ''
    this.move = { m: next, t: 0, n: 0, from: next.seek ? 99 : next.at, met: false }
    this.guarding = false
    this.hit = 0
    if (next.rise) { this.vy = next.rise; this.ground = false }
    if (next.fall) this.vy = -next.fall
    if (next.heal) this.hearts = Math.min(HEARTS, this.hearts + next.heal)
    if (next.name) this.said = { id: next.id, name: next.name, hue: next.hue ?? 'white', t: 0 }
    if (q.b === 'L') {
      this.power = 0
      this.stop = 0.55
      this.cut = { name: next.name!, hue: next.hue ?? 'gold', t: 0 }
      this.puff(16, x, this.y + 0.9, next.hue ?? 'gold', 7, 0.2)
    } else if (!next.dash && this.ground && this.fighting && Math.abs(r.x - x) > 1.2 && Math.abs(r.x - x) < 3) this.vx += this.dir * 3.5
    out.push(q.b === 'L' ? 'charge' : next.name ? 'skill' : 'punch')
  }
  /** one tick of what you are throwing; where it leaves you */
  private play(dt: number, x: number, news: SideNews[]) {
    const q = this.move!
    const { m } = q
    q.t += dt
    const last = m.more?.length ?? 0
    const [from, to] = [m.at, m.at + (m.seek ?? 0)]
    // the way there
    if (m.dash && m.pose !== 'fly' && q.t >= from && (m.seek ? q.from === 99 && q.t <= to : q.t < from + 0.12)) this.vx = this.dir * m.dash
    if (m.pose === 'fly' && q.t >= from && q.from === 99) {
      // it finds him
      const r = this.rival
      const him = this.fighting && Math.abs(r.x - x) < 11
      if (him && q.t - dt < from) this.dir = r.x > x ? 1 : -1
      const left = Math.max(0.05, from + 0.26 - q.t)
      this.vx = him ? (r.x - this.dir * 0.9 - x) / left : this.dir * (m.dash ?? 12)
      this.vy = him ? Math.max(-22, (r.y + 0.3 - this.y) / left) : -12
    }
    if (m.fx === 'flame' || m.fx === 'orb') { const s = m.size ?? 0.8; if (Math.random() < dt * 60) this.puff(1, x + this.dir * (0.4 + Math.random() * 0.5), this.y + 0.5 + Math.random() * 0.9, m.hue ?? 'fire', 2, 0.16 * Math.max(0.7, s)) }
    if (m.behind && q.n === 0 && q.t >= from - 0.05 && q.t - dt < from - 0.05 && this.fighting && Math.abs(this.rival.x - x) < 6) {
      const at = Math.max(28.4, Math.min(GATE - 0.9, this.rival.x + this.dir * 1.15))
      this.puff(10, x, this.y + 0.9, m.hue ?? 'gold', 3)
      if (!this.inside(at, this.y)) { x = at; this.dir = this.rival.x > x ? 1 : -1; this.y = Math.max(this.y, Math.min(2, this.rival.y)) }
      this.puff(10, x, this.y + 0.9, m.hue ?? 'gold', 3)
    }
    if (m.seek && q.from === 99 && q.t >= from && q.t <= to && this.near(x, m)) { q.from = q.t; this.vx *= 0.2 }
    if (q.n <= last && q.t >= q.from + (q.n ? m.more![q.n - 1] : 0)) {
      if (m.fx === 'claw') { this.toss(x, this.dir, 0, m); news.push('fire') } else if (m.shot) {
        this.send(m, x, q.n)
        this.jolt = Math.max(this.jolt, m.rank > 3 ? 0.25 : 0.08)
        if (m.rank > 3) this.vx = -this.dir * 3
        q.met = true
        news.push(m.rank > 3 ? 'blast' : 'fire')
      } else {
        if (m.fx === 'beam' && !q.n) { news.push('blast'); this.vx = -this.dir * 2 }
        if (this.land(news, x, m, q.n === last)) q.met = true
      }
      q.n++
    }
    const done = m.seek && q.from === 99 ? to + 0.25 : (q.from === 99 ? to : q.from) + (last ? m.more![last - 1] : 0) + Math.max(0.14, m.end - m.at - (m.seek ? 0 : last ? m.more![last - 1] : 0))
    if (q.t >= done) { this.move = null; this.idle = 0 }
    return x
  }
  /** off it goes */
  private send(m: Move, x: number, n: number) {
    const r = this.rival
    const him = this.fighting && r.mode !== 'down' && Math.abs(r.x - x) < 11
    const far = Math.abs(r.x - x)
    const q: Shot = { x: x + this.dir * 0.9, y: this.y + 0.85, dir: this.dir, t: 0, kind: m.shot!, hue: m.hue ?? 'blue', size: m.size ?? 1, move: m }
    if (m.shot === 'crawl') q.y = (this.y < -1 ? this.y : 0) + 0.4
    else if (m.shot === 'drop') { q.x = (him ? r.x : x + this.dir * 3.2) + (m.more ? Math.sin(n * 2.4) * 1.1 : 0); q.y = this.y + 7; q.vy = -17 }
    else if (m.shot === 'ride') { q.x = x - this.dir * 5; q.y = this.y; q.left = 3 }
    else if (m.shot === 'back') q.left = 1
    else if (m.shot === 'mine') { q.x = x + this.dir * 0.8; q.y = 0.3; if (this.y < -1) q.y += CAVE }
    // aimed: down at him from up here, up at him while he is in the air
    else if (him && (!this.ground || (r.mode === 'air' && far < 5))) q.vy = Math.max(-14, Math.min(9, (r.y + 0.9 - q.y) / Math.max(0.1, far / 13)))
    this.shots.push(q)
  }
  /** shells from people who are not in the fight themselves. They come down round him wherever he goes */
  shell(x: number, n: number) { this.send(SALVO, x, n) }
  /** is there anybody it would land on */
  private near(x: number, m: Move) {
    const reach = (at: number) => { const d = (at - x) * this.dir; return d > -0.5 && d < m.reach }
    const r = this.rival
    return (this.fighting && r.mode !== 'down' && r.mode !== 'lie' && r.mode !== 'enter' && reach(r.x) && Math.abs(r.y - this.y) < 2.2) || this.foes.some((f) => !f.gone && reach(f.x) && Math.abs(f.y - this.y) < 1.4) || (Math.abs(DUMMY - x) < m.reach && this.y < 1.6 && this.y > -1)
  }
  private land(out: SideNews[], x: number, m: Move, last: boolean) {
    const heavy = m.rank > 0 && last
    const reach = (at: number) => { const d = (at - x) * this.dir; return d > -0.4 && d < m.reach }
    let met = false
    if (m.rank > 0 || m.pose === 'sweep') this.arcs = [...this.arcs.filter((q) => q.t < 0.22).slice(-3), { x: x + this.dir * 0.7, y: this.y + (m.pose === 'sweep' ? 0.3 : 0.95), dir: this.dir, roll: m.pose === 'axe' ? -1.2 : m.up > 6 ? 1.1 : m.pose === 'claw' ? [0.7, -0.8, 0.2][this.move?.n ? this.move.n % 3 : 0] : 0, t: 0, size: 0.9 + m.dmg * 0.09, hue: m.hue ?? 'white' }]
    for (const f of this.foes) if (!f.gone && reach(f.x) && Math.abs(f.y - this.y) < 1.4) { Object.assign(f, { gone: 14, t: 0, fly: this.dir * (4 + m.push) }); this.spark(f.x, f.y + 0.5, 1); met = true }
    if (Math.abs(DUMMY - x) < m.reach + 0.2 && this.y < 1.6 && this.y > -1) { this.dummy = 0; this.spark(DUMMY - this.dir * 0.2, 1.1, 0.8 + Math.min(4, m.dmg) * 0.2); met = true }
    if (this.car && Math.abs(CAR.x - x) < 2.4 && this.y > -1 && this.y < 2) { this.car = Math.max(0, this.car - Math.min(3, m.dmg)); this.spark(x + this.dir * 1.1, this.y + 0.9, 1.2); out.push(this.car ? 'crack' : 'wreck'); met = true }
    if (this.fighting && reach(this.rival.x) && Math.abs(this.rival.y - this.y) < 2.2 && this.strike(out, m, this.dir, last)) met = true
    if (!met) return false
    this.feel(out, m, this.dir, heavy)
    if (m.pose === 'kick') this.vy = Math.max(this.vy, 3)
    return true
  }
  /** what makes it feel like something: the pause, the lurch, the bits flying off */
  private feel(out: SideNews[], m: Move, to: number, heavy: boolean) {
    out.push(heavy ? 'heavy' : 'hit')
    this.stop = Math.max(this.stop, heavy ? m.stop : Math.min(m.stop, 0.06))
    this.jolt = Math.max(this.jolt, heavy ? 0.14 + Math.min(0.3, m.dmg * 0.03) : 0.07)
    this.shove = to * (heavy ? 0.16 + Math.min(0.4, m.dmg * 0.035) : 0.05)
    this.zoom = Math.max(this.zoom, heavy ? Math.min(1, 0.3 + m.dmg * 0.06) : 0.1)
  }
  /** something of yours got to him */
  private strike(out: SideNews[], m: Move, to: number, last: boolean, pal = false) {
    const r = this.rival
    if (r.mode === 'down' || r.mode === 'lie' || r.mode === 'enter' || (r.mode === 'air' && r.up >= JUGGLE)) return false
    const light = m.rank === 0 && !m.up && !pal
    // twice in a round he sees it coming; low, high and heavy ones go through
    if (light && r.mode === 'walk' && r.n % 2 === 1 && r.t > 0.1) {
      Object.assign(r, { mode: 'guard', t: 0, vx: to * 2 })
      this.spark(r.x - to * 0.4, 1.3, 0.8, true)
      out.push('guard')
      return false
    }
    r.hp -= m.dmg
    this.combo = { n: this.combo.since < 1.1 ? this.combo.n + 1 : 1, since: 0 }
    const was = this.power
    this.power = Math.min(FULL, this.power + (m.rank > 3 ? 0 : 3 + m.dmg * 2.2))
    if (was < FULL && this.power === FULL) out.push('full')
    this.spark(r.x - to * 0.3, r.y + 1.15, 0.85 + Math.min(4, m.dmg) * 0.28)
    this.puff(last ? 5 + Math.min(9, m.dmg) : 3, r.x - to * 0.2, r.y + 1.1, m.hue ?? 'gold', 3 + Math.min(5, m.dmg), 0.13)
    r.rope = 0
    if (r.hp <= 0) {
      Object.assign(r, { mode: 'down', t: 0, vy: 8, vx: to * 6 })
      this.wave = null
      this.stop = 0.45
      this.zoom = 1
      out.push('ko')
    } else if (r.tough && !last) return true
    // the ones in between hold him where he is
    else if (!last && (m.more?.length ?? 0) > 0) Object.assign(r, { mode: r.y > 0.05 || r.mode === 'air' ? 'air' : 'hit', t: 0, vx: to * 0.8, vy: r.y > 0.05 ? 2.4 : 0 })
    else if (r.tough && m.rank < 2) return true
    else if (m.up || r.mode === 'air') Object.assign(r, { mode: 'air', t: 0, vy: Math.max(3.6, m.up * (1 - 0.09 * (r.mode === 'air' ? r.up : 0))), vx: to * m.push, up: r.mode === 'air' ? r.up + 1 : 0 })
    // a light one does not stop what he has begun
    else if (m.rank > 0 || (r.mode !== 'wind' && r.mode !== 'blow')) Object.assign(r, { mode: 'hit', t: 0, vx: to * m.push })
    return true
  }
  /** into the pipe you stand on */
  dive(x: number): boolean {
    const i = PIPES.findIndex((p) => Math.abs(p.x - x) < 0.75 && Math.abs(this.y - p.top) < 0.06)
    if (i < 0 || this.warp) return false
    this.warp = { t: 0, from: i, to: PIPES[i].to }
    this.claw = null
    this.move = null
    this.buf = []
    return true
  }
  private hurt(out: SideNews[], from: number, x: number) {
    if (this.sore < 1.3 || this.nap) return
    if (this.guarding && (from - x) * this.dir >= 0) {
      this.vx = x < from ? -4 : 4
      this.stop = 0.06
      this.sore = 0.9
      this.power = Math.min(FULL, this.power + 8)
      this.spark(x + this.dir * 0.5, this.y + 1, 0.9, true)
      return void out.push('guard')
    }
    this.hearts--
    this.move = null
    this.buf = []
    this.seq = ''
    this.combo.n = 0
    this.power = Math.min(FULL, this.power + 15)
    this.stop = 0.1
    this.jolt = 0.3
    this.spark(x, this.y + 1.1, 1.2)
    this.sore = 0
    this.vx = x < from ? -7 : 7
    this.vy = 6
    this.claw = null
    this.ground = false
    out.push('hurt')
  }
  /** `jump` is held or not; one step at most a twentieth of a second. Returns where you are now. */
  step(dt: number, x: number, go: number, jump: boolean, down: boolean, run: boolean): { x: number; news: SideNews[] } {
    const news: SideNews[] = []
    for (let left = dt; left > 0.0001; left -= 1 / 90) x = this.tick(Math.min(left, 1 / 90), x, go, jump, down, run, news)
    return { x, news }
  }
  private tick(dt: number, x: number, go: number, jump: boolean, down: boolean, run: boolean, news: SideNews[]) {
    for (const q of this.sparks) q.t += dt
    this.jolt = Math.max(0, this.jolt - dt)
    this.shove *= Math.exp(-dt * 11)
    this.zoom *= Math.exp(-dt * 6)
    this.combo.since += dt
    const slow = this.stop > 0 ? dt * 0.25 : dt
    for (const e of this.embers) { e.t += slow; e.x += e.vx * slow; e.y += e.vy * slow; e.vx *= 1 - 3 * slow; e.vy -= 5 * slow }
    if (this.embers.length && this.embers[0].t > this.embers[0].life) this.embers = this.embers.filter((e) => e.t < e.life)
    for (const a of this.arcs) a.t += slow
    if (this.said) this.said.t += dt
    if (this.cut && (this.cut.t += dt) > 0.75) this.cut = null
    if (this.stop > 0) { this.stop -= dt; return x }
    this.t += dt
    this.dummy += dt
    if (this.cheat) { this.hearts = HEARTS; this.power = FULL }
    if (this.warp) return this.pass(dt, x, news)
    for (const q of this.buf) q.t += dt
    this.flick.t += dt
    if (down) this.flick = { lean: 'd', t: 0 }
    else if (go) this.flick = { lean: go === this.toward(x) ? 'f' : 'b', t: 0 }
    this.idle += dt
    if (!this.move && this.idle > 0.4) this.seq = ''
    this.use(news, x, run)
    if (this.move) x = this.play(dt, x, news)
    this.fire(dt, news)
    this.sore += dt
    this.hit += dt
    this.drop = Math.max(0, this.drop - dt)
    if (go && this.sore > 0.3 && !this.move) this.dir = go > 0 ? 1 : -1
    if (down && this.ground && PIPES.some((p) => Math.abs(p.x - x) < 0.6) && this.dive(x)) { news.push('pipe'); return x }
    const plank = PLANKS.some(([a, b, y]) => x > a - HALF && x < b + HALF && Math.abs(this.y - y) < 0.02)
    this.guarding = down && this.ground && !this.move && !plank
    if (this.guarding && this.fighting && this.rival.x !== x) this.dir = this.rival.x > x ? 1 : -1
    const want = this.guarding || (this.move && this.ground) ? 0 : go * (run ? RUN : WALK) * this.fed.quick
    // knocked back, you steer a little later
    this.vx += (want - this.vx) * Math.min(1, dt * (this.sore < 0.35 ? 2 : this.move?.m.dash ? 5 : this.ground ? 16 : 8))
    if (this.ground) { this.twice = false; this.air = 0 }
    // let go with a jump, or just let go
    if (this.claw && (this.claw.mode === 'hang' || this.claw.mode === 'pull') && ((jump && !this.held) || (down && this.claw.mode === 'hang'))) {
      this.claw = null
      this.twice = false
      if (jump) { this.vy = JUMP * this.fed.high; this.held = true; news.push('jump') }
    }
    this.jet = Math.max(0, this.jet - dt)
    // the referee has his own idea about that
    if (this.up && this.fighting && (this.air += dt) > 3.5) { this.fly = false; this.jet = 0; news.push('grounded') }
    // off the ground, and once more in the air; a blow that landed can be left by jumping after it
    if (jump && !this.held && this.ground && (!this.move || (this.move.met && this.move.m.rank < 4))) { this.vy = JUMP * this.fed.high; this.ground = false; this.move = null; news.push('jump') }
    else if (jump && !this.held && !this.ground && !this.twice && !this.move && !this.up) { this.twice = true; this.vy = JUMP * 0.86; this.puff(6, x, this.y, 'white', 2.5, 0.14, 0); news.push('jump') }
    this.held = jump
    if (down && this.ground && plank && !this.inside(x, this.y - 0.1)) { this.drop = 0.25; this.ground = false; this.vy = -1 }
    const hauled = this.haul(dt, x, news)
    if (hauled !== null) x = hauled
    else {
    if (this.up) this.vy += ((this.jet > 0 && !down ? 7.5 : jump ? 6.5 : down ? -6.5 : 0) - this.vy) * Math.min(1, dt * 7)
    else this.vy = Math.max(-17, this.vy - (this.vy > 0 && jump ? 18 : DROP) * dt)
    const nx = Math.max(-END + 0.6, Math.min(END - 0.6, x + this.vx * dt))
    if (this.inside(nx, this.y)) this.vx = 0
    else x = nx
    const top = this.fighting ? 3 : 7.5
    const [was, ny] = [this.y, this.up && this.y > -1 ? Math.min(Math.max(top, this.y - 8 * dt), this.y + this.vy * dt) : this.y + this.vy * dt]
    this.ground = false
    const s = this.inside(x, ny)
    if (s) {
      if (this.vy <= 0) { this.y = s[3]; this.ground = true } else {
        this.y = Math.min(ny, s[2] - TALL)
        const i = BOXES.findIndex((b) => x + HALF > b.x && x - HALF < b.x + 1 && Math.abs(s[2] - b.y) < 0.01 && Math.abs(x - b.x - 0.5) < 0.62)
        if (i >= 0) {
          if (this.bumped.has(i)) news.push('bump')
          else { this.bumped.set(i, this.t); if (BOXES[i].in === 'heart') { this.hearts = Math.min(HEARTS, this.hearts + 1); news.push('heart') } else { this.coins.add(100 + i); news.push('coin') } }
        }
      }
      this.vy = 0
    } else {
      this.y = ny
      if (this.vy <= 0 && !this.drop) for (const [a, b, y] of PLANKS) if (x > a - HALF && x < b + HALF && was >= y - 0.001 && ny <= y) { this.y = y; this.vy = 0; this.ground = true }
    }
    }
    // nobody is thrown out of a fight: a wall of light on this side, the gate on the other
    this.rim += dt
    if (this.fighting && this.rival.mode !== 'down' && x < RIM + HALF) {
      if (this.rim > 0.4 && Math.abs(this.vx) > 3) { this.puff(10, RIM, this.y + 0.9, 'blue', 4, 0.16); this.rim = 0 }
      x = RIM + HALF
      this.vx = Math.max(0, -this.vx * 0.35)
    }
    COINS.forEach(([a, b], i) => { if (!this.coins.has(i) && Math.abs(a - x) < 0.7 && b > this.y - 0.4 && b < this.y + TALL + 0.5) { this.coins.add(i); news.push('coin') } })
    SAVES.forEach(([a, y], i) => { if (i > this.save && x > a && this.ground && Math.abs(this.y - y) < 0.1) this.save = i })
    if (!this.calm) this.others(dt, x, news)
    const fell = this.y < -11 && this.y > -15
    if (fell || this.hearts <= 0) {
      const ring = this.fighting
      if (fell && !this.cheat) this.hearts--
      if (this.hearts <= 0) { this.hearts = HEARTS; if (this.fighting) { news.push('beaten'); this.rival = this.fresh(this.rival.who) } }
      ;[x, this.y] = ring ? [RIM + 2, 0] : SAVES[this.save]
      Object.assign(this, { vx: 0, vy: 0, sore: 0, wave: null, shots: [], move: null, buf: [], seq: '', claw: null })
      news.push('lost')
    }
    if (!this.cleared && x > FLAG) { this.cleared = true; news.push('clear') }
    return x
  }
  private pass(dt: number, x: number, news: SideNews[]) {
    const w = this.warp!
    const [a, b] = [PIPES[w.from], PIPES[w.to]]
    const was = w.t
    w.t += dt
    Object.assign(this, { vx: 0, vy: 0, ground: false, guarding: false })
    if (w.t < 0.55) { this.y = a.top - w.t * 3.4; return x + (a.x - x) * Math.min(1, dt * 14) }
    if (was < 0.55) news.push('pipe')
    this.y = Math.min(b.top, b.top - 1.87 + (w.t - 0.55) * 3.4)
    if (this.y >= b.top) { this.warp = null; this.ground = true }
    return b.x
  }
  private fire(dt: number, news: SideNews[]) {
    const r = this.rival
    for (const q of this.shots) {
      q.t += dt
      const speed = { ball: q.pal ? 11 : 13, crawl: 10, drop: 0, ride: 17, back: 15 * Math.cos(Math.min(1, q.t / 0.9) * Math.PI), mine: 0 }[q.kind]
      q.x += q.dir * speed * dt
      q.y += (q.vy ?? 0) * dt
      const low = q.y < -3 ? CAVE : 0
      if (Math.random() < dt * (q.kind === 'mine' ? 8 : 45)) this.puff(1, q.x - q.dir * 0.3, q.y + (q.kind === 'crawl' || q.kind === 'ride' ? Math.random() * 0.8 : 0), q.hue, 1.6, 0.17 * Math.min(1.4, q.size), q.kind === 'crawl' ? 3 : 0.5)
      // how wide it is, how tall, and whether it goes on after that
      const wide = q.kind === 'ride' ? 1.5 : 0.8 + Math.max(0, q.size - 1) * 0.35
      const tall = q.kind === 'crawl' || q.kind === 'ride' ? 3.6 : 1.6 + Math.max(0, q.size - 1) * 0.3
      const on = q.t >= (q.next ?? 0) && (q.kind !== 'mine' || q.t > 0.2)
      const spent = () => { if (q.left) { q.left--; q.next = q.t + (q.kind === 'back' ? 0.42 : 0.1) } else q.t = 9 }
      for (const f of this.foes) if (!f.gone && Math.abs(f.x - q.x) < wide && Math.abs(f.y + 0.4 - q.y) < 1.2) { Object.assign(f, { gone: 14, t: 0, fly: q.dir * 12 }); this.spark(f.x, f.y + 0.5, 1.4); news.push('heavy') }
      if (this.wave && !q.pal && q.kind !== 'mine' && Math.abs(this.wave.x - q.x) < 0.9) { this.spark(q.x, q.y, 1.4, true); this.wave = null; if (q.move.rank < 4) q.t = 9 }
      if (on && this.fighting && q.t < 5 && Math.abs(r.x - q.x) < wide && Math.abs(r.y + 0.9 - q.y) < tall) {
        const last = !q.left || q.kind === 'back'
        if (this.strike(news, q.move, q.kind === 'back' && q.t > 0.45 ? -q.dir : q.dir, last, q.pal)) { this.feel(news, q.move, q.dir, last); spent() }
      }
      if (q.kind === 'drop' && q.t < 5 && q.y < low + 0.4) { q.t = 9; this.spark(q.x, low + 0.3, 0.8 + q.size * 0.4); this.puff(5 + Math.round(q.size * 3), q.x, low + 0.3, q.hue, 4, 0.16); this.jolt = Math.max(this.jolt, q.size > 1.5 ? 0.3 : 0.08) }
    }
    if (this.shots.length) this.shots = this.shots.filter((q) => q.t < (q.kind === 'mine' ? 5 : q.kind === 'back' ? 0.95 : 1.5))
  }
  /** the one at your side takes a turn, every few seconds */
  private help(dt: number, x: number, news: SideNews[]) {
    const [a, r] = [this.ally, this.rival]
    if (!this.pal) return
    const p = helpOf(this.pal)
    a.t += dt
    if (a.mode === 'rest') {
      if (this.fighting) a.cool -= dt
      if (a.cool > 0 || !this.fighting || r.mode === 'enter' || r.mode === 'lie' || r.mode === 'down' || Math.abs(r.x - x) > 7) return
      Object.assign(a, { mode: 'go', t: 0, done: false, x: x - this.dir * 0.9, y: this.y })
      return void news.push('pal')
    }
    const to = r.x > a.x ? 1 : -1
    const long = p.how === 'leap' ? 0.3 : 0.38
    if (a.mode === 'go') {
      if (p.how === 'leap') { a.x += (r.x - to * 0.7 - a.x) * Math.min(1, dt * 11); a.y += (r.y + 0.5 + Math.sin(Math.min(1, a.t / long) * Math.PI) * 0.7 - a.y) * Math.min(1, dt * 14) } else a.y += (this.y + 0.55 - a.y) * Math.min(1, dt * 10)
      if (a.t < long || a.done) { if (a.done && a.t > long + 0.2) Object.assign(a, { mode: 'back', t: 0 }); return }
      a.done = true
      const move: Move = { id: 'pal', pose: 'jab', rank: 1, at: 0, end: 0, reach: 0, dmg: p.dmg, up: 4, push: 3, stop: 0.09, hue: p.hue }
      this.said = { id: 'pal', name: p.name, hue: p.hue, t: 0 }
      if (p.how === 'spit') { this.shots.push({ x: a.x + to * 0.4, y: a.y + 0.4, dir: to, t: 0, kind: 'ball', hue: p.hue, size: 0.75, move, pal: true }); return void news.push('fire') }
      if (r.mode === 'down') return
      if (p.how === 'bolt') { for (let i = 0; i < 12; i++) this.puff(1, r.x + Math.sin(i * 2.3) * 0.22, r.y + i * 0.42, p.hue, 0.8, 0.3, 0); this.arcs = [...this.arcs.slice(-3), { x: r.x, y: r.y + 1, dir: this.dir, roll: 1.57, t: 0, size: 1.6, hue: p.hue }] }
      if (this.strike(news, move, to, true, true)) this.feel(news, move, to, true)
    } else {
      a.x += (x - this.dir * 0.9 - a.x) * Math.min(1, dt * 7)
      a.y += (this.y - a.y) * Math.min(1, dt * 7)
      if (a.t > 0.45) Object.assign(a, { mode: 'rest', t: 0, cool: p.rest })
    }
  }
  private others(dt: number, x: number, news: SideNews[]) {
    for (const f of this.foes) {
      f.t += dt
      if (f.gone) { if (f.fly && f.t < 1) { f.x += f.fly * dt; f.y += (7 - f.t * 24) * dt } else if (f.fly) { f.fly = 0; f.x = (f.from + f.to) / 2; f.y = f.from > -8.5 && f.to < 4 && f.from < 1 && f.y < -3 ? CAVE : f.y < -2.5 ? CAVE : 0 } f.gone = Math.max(0, f.gone - dt); if (!f.gone) { if (Math.abs(f.x - x) < 5) f.gone = 1; else f.t = 0 } continue }
      const base = f.from < -8.5 || f.to > 4 || f.y > -2 && f.vy === 0 ? (f.y < -3 ? CAVE : 0) : f.y < -3 ? CAVE : 0
      if (f.kind === 'slime') {
        if (f.y <= base && f.t > 1.3) { f.vy = 6.2; f.t = 0; if (Math.abs(x - f.x) < 6 && Math.abs(this.y - f.y) < 3) f.dir = x < f.x ? -1 : 1 }
        f.vy -= 20 * dt
        f.y = Math.max(base, f.y + f.vy * dt)
        if (f.y > base) f.x += f.dir * 2.6 * dt; else f.vy = 0
      } else f.x += f.dir * 1.3 * dt
      if (f.x < f.from) { f.x = f.from; f.dir = 1 }
      if (f.x > f.to) { f.x = f.to; f.dir = -1 }
      if (Math.abs(f.x - x) < 0.75 && this.y < f.y + 0.8 && this.y + TALL > f.y) {
        if (this.vy < -0.5 && this.y > f.y + 0.2) { f.gone = 14; f.t = 0; this.vy = 8; this.ground = false; news.push('stomp') } else this.hurt(news, f.x, x)
      }
    }
    // it only bites when it is out
    if (Math.abs(x - SNAPPER.x) < 0.75 && this.y < SNAPPER.top + snap(this.t) * 1.3 - 0.15 && this.y > DEN - 1 && snap(this.t) > 0.25) this.hurt(news, SNAPPER.x, x)
    this.help(dt, x, news)
    const r = this.rival
    const d = x - r.x
    const to = d < 0 ? -1 : 1
    r.t += dt
    const set = (mode: Rival['mode']) => Object.assign(r, { mode, t: 0 })
    // his weight
    if (r.y > 0 || r.vy > 0) { r.vy -= 22 * dt; r.y = Math.max(0, r.y + r.vy * dt); if (!r.y) r.vy = 0 }
    r.x += r.vx * dt
    if (!r.y) r.vx *= 1 - Math.min(1, dt * 9)
    const swing = (far: number) => { if (Math.abs(d) < far && Math.abs(this.y - r.y) < 1.3) this.hurt(news, r.x, x) }
    if (r.mode === 'wait') { if (x > 28 && x < GATE && this.y < 4 && this.y > -2) { set(r.who ? 'enter' : 'walk'); if (r.who) r.y = 9; news.push('next') } }
    else if (r.mode === 'enter') { if (!r.y && r.t > 0.2) { if (r.t < 5) { this.jolt = 0.25; this.spark(r.x, 0.2, 1.6); r.t = 5; news.push('heavy') } if (r.t > 5.5) set('walk') } }
    else if (this.nap && r.mode !== 'down' && r.mode !== 'lie' && r.mode !== 'air') { r.rope = 0; r.tough = false; if (r.mode !== 'walk') set('walk'); r.vx = Math.sin(r.t * 0.9) * 1.6; r.x = Math.max(29, Math.min(GATE - 1, r.x)) }
    else if (r.mode === 'walk') {
      const plan = PLAN[r.who]
      r.kind = plan[r.n % plan.length]
      const far = Math.abs(d)
      const ready = r.kind === 'wave' ? far > 3 || r.t > 1.2 : r.kind === 'spear' ? (far > 2.4 && far < 6) || r.t > 1.4 : r.kind === 'leap' ? (far > 1.8 && far < 4.6) || r.t > 1.2 : far < 1.65
      if (ready) { if (r.t > (r.who ? 0.28 : 0.35)) { set('wind'); news.push('wind') } } else r.x += (r.kind === 'wave' || (r.kind === 'spear' && far < 2.4) ? -to : to) * (r.who ? 3.2 : 2.6) * dt
    } else if (r.mode === 'wind') { if (r.t > WIND[r.kind] * (this.dare?.slow ?? 1)) {
      set('blow'); r.n++
      if (r.kind === 'wave') { this.wave = { x: r.x + to * 0.8, dir: to, t: 0 }; news.push('fire') }
      else if (r.kind === 'leap') { r.vy = 8.5; r.y = 0.01; r.vx = Math.max(-6, Math.min(6, d / 0.77)); news.push('leap') }
      else if (r.kind === 'spear') news.push('spear')
      else { news.push('blow'); r.vx = to * (r.kind === 'heavy' ? 4 : 2); swing(r.kind === 'heavy' ? 2.1 : 1.8) }
    } } else if (r.mode === 'blow') {
      if (r.kind === 'leap') { if (!r.y) { this.jolt = 0.2; this.spark(r.x, 0.2, 1.3); swing(1.25); set('rest') } }
      else if (r.kind === 'spear') {
        r.rope = Math.min(6.4, r.t * 26)
        if (r.t < 0.28 && r.rope > Math.abs(d) - 0.3 && this.y < 1.2 && this.sore > 1.3) {
          // get over here
          if (this.guarding) { this.hurt(news, r.x, x); r.rope = 0; set('rest') } else { this.vx = -to * Math.abs(d) * 4.2; this.sore = 0.95; this.move = null; this.spark(x, this.y + 1, 1); this.stop = 0.12; news.push('hit'); Object.assign(r, { mode: 'wind', kind: 'heavy', t: -0.05, rope: 0 }) }
        } else if (r.t > 0.4) { r.rope = 0; set('rest') }
      } else if (r.t > 0.25) set('rest')
      if ((r.mode as string) === 'rest') r.tough = false
    } else if (r.mode === 'rest') { if (r.t > (r.kind === 'jab' ? 0.45 : r.who ? 0.75 : 0.95)) set('walk') }
    else if (r.mode === 'hit') { if (r.t > 0.32) set('walk') } else if (r.mode === 'guard') { if (r.t > 0.3) { set('walk'); r.n++ } }
    else if (r.mode === 'air') { if (!r.y && r.t > 0.1) { set('lie'); this.jolt = Math.max(this.jolt, 0.14); this.spark(r.x, 0.1, 0.9) } } else if (r.mode === 'lie') { if (r.t > 0.6) { Object.assign(r, { tough: true, kind: Math.abs(d) < 2.2 ? 'heavy' : 'leap' }); set('wind'); news.push('wind') } }
    else if (r.mode === 'down' && !this.dare && r.who < LAST && r.t > 2) { this.rival = { ...stand((r.who + 1) as 1 | 2), mode: 'enter', y: 9, x: Math.max(30, Math.min(40, x + (x > 35 ? -4 : 4))) }; news.push('next'); return }
    r.x = Math.max(28, Math.min(GATE - 1, r.x))
    if (this.wave) {
      const w = this.wave
      w.t += dt
      w.x += w.dir * 7 * dt
      if (Math.abs(w.x - x) < 0.6 && this.y < 1.25 && this.y > -1) { this.hurt(news, w.x, x); this.wave = null } else if (w.t > 2.2) this.wave = null
    }
  }
}
/** walking to a place by itself: which way, and whether to jump. Good enough for every spot there is. */
export function steer(s: Side, x: number, tx: number, ty: number): { go: number; jump: boolean; down: boolean } {
  const [under, below] = [s.y < -15, ty < -15]
  // through a pipe first
  if (under !== below) {
    const p = PIPES[below ? 0 : 3]
    if (Math.abs(p.x - x) < 0.45 && Math.abs(s.y - p.top) < 0.05) return { go: 0, jump: false, down: s.ground }
    if (below) { tx = p.x; ty = 0 } else tx = p.x
  }
  const [low, deep] = [s.y < -0.1 && x > -12 && x < 10.6, ty < -2 && ty > -15]
  const to = deep && !low ? -7.5 : !deep && low ? 11 : tx
  const go = Math.abs(to - x) < 0.12 ? 0 : Math.sign(to - x)
  const down = deep && !low && Math.abs(x + 7.5) < 0.5
  const ahead = x + go * 0.75
  const wall = SLABS.some(([a, b, c, d]) => ahead + HALF > a && ahead - HALF < b && s.y + 0.1 < d && s.y + TALL > c)
  const floor = (at: number) => SLABS.some(([a, b, , d]) => at > a && at < b && d <= s.y + 0.1 && d > s.y - 3) || PLANKS.some(([a, b, y]) => at > a && at < b && y <= s.y + 0.1 && y > s.y - 3)
  return { go: down ? 0 : go, jump: go !== 0 && !down && (s.ground ? wall || !floor(ahead) : s.vy > 0), down }
}
