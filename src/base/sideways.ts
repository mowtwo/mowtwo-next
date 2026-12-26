/**
 * The world that only goes sideways. Pipes and question marks, then a hole with a mine under it,
 * then a street where somebody in a white suit has been waiting for you.
 */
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
export const DUMMY = -43.6
export const CAR = { x: 24.6, hits: 10 }
export const GATE = 42
export const FLAG = 45.2
const SAVES: [number, number][] = [[-45, 0], [-15, 0], [13, 0], [22.6, 0]]
const [WALK, RUN, JUMP, DROP, HALF, TALL] = [5.2, 7.4, 11, 27, 0.34, 1.65]
export const HEARTS = 5
export type Foe = { kind: 'cap' | 'slime'; x: number; y: number; from: number; to: number; dir: 1 | -1; /** seconds until it is back; 0 = here */ gone: number; /** knocked for six: how fast */ fly: number; vy: number; t: number }
const foe = (kind: Foe['kind'], x: number, y: number, from: number, to: number): Foe => ({ kind, x, y, from, to, dir: -1, gone: 0, fly: 0, vy: 0, t: 0 })
export type SideNews = 'jump' | 'coin' | 'heart' | 'bump' | 'stomp' | 'hurt' | 'lost' | 'punch' | 'crack' | 'wreck' | 'wind' | 'blow' | 'fire' | 'ko' | 'clear' | 'hit' | 'heavy' | 'guard' | 'charge' | 'blast' | 'leap' | 'spear' | 'next' | 'pipe' | 'full'
/** your side of a fight. `at`: when it lands. `up`: how high it sends them. `stop`: how long the world holds its breath. */
export const MOVES = {
  jab: { at: 0.07, end: 0.25, reach: 1.75, dmg: 1, up: 0, push: 1.6, stop: 0.05 },
  cross: { at: 0.08, end: 0.29, reach: 1.85, dmg: 1, up: 0, push: 2.6, stop: 0.06 },
  upper: { at: 0.11, end: 0.48, reach: 1.8, dmg: 2, up: 8, push: 3, stop: 0.13 },
  kick: { at: 0.05, end: 0.42, reach: 1.9, dmg: 2, up: 3.5, push: 5.5, stop: 0.1 },
  sweep: { at: 0.12, end: 0.46, reach: 2.05, dmg: 1, up: 4.5, push: 1.5, stop: 0.09 },
  spin: { at: 0.12, end: 0.5, reach: 2.1, dmg: 2, up: 5, push: 6.5, stop: 0.12 },
  blast: { at: 0.42, end: 0.85, reach: 0, dmg: 5, up: 7, push: 8, stop: 0.18 },
} as const
export type MoveId = keyof typeof MOVES
export type Kind = 'jab' | 'heavy' | 'wave' | 'leap' | 'spear'
/** how long he shows what is coming, and what he does in what order */
const WIND: Record<Kind, number> = { jab: 0.42, heavy: 0.6, wave: 0.75, leap: 0.4, spear: 0.7 }
const PLAN: Kind[][] = [['jab', 'heavy', 'wave', 'jab', 'leap'], ['jab', 'spear', 'leap', 'heavy', 'spear']]
export type Rival = { /** two of them, one after the other */ who: 0 | 1; x: number; y: number; vx: number; vy: number; hp: number; mode: 'wait' | 'enter' | 'walk' | 'wind' | 'blow' | 'rest' | 'hit' | 'guard' | 'air' | 'lie' | 'down'; t: number; kind: Kind; n: number; /** how far the rope is out */ rope: number; /** up again and angry: nothing stops the next one */ tough: boolean; /** hits while in the air */ up: number }
export const RIVAL_HP = [16, 20] as const
const stand = (who: 0 | 1): Rival => ({ who, x: 36, y: 0, vx: 0, vy: 0, hp: RIVAL_HP[who], mode: 'wait', t: 0, kind: 'jab', n: 0, rope: 0, tough: false, up: 0 })
export const FULL = 100
export class Side {
  y = 0
  vy = 0
  vx = 0
  dir: 1 | -1 = 1
  ground = true
  hearts = HEARTS
  coins = new Set<number>()
  /** when each question mark was emptied */
  bumped = new Map<number, number>()
  foes = [foe('cap', -32, 0, -35.8, -31), foe('cap', -20, 0, -23.6, -18.6), foe('slime', -3, 0, -5.4, 3), foe('slime', -5, CAVE, -8, 0), foe('slime', 1, CAVE, -4, 3.6), foe('cap', 17, 0, 12.6, 18.4)]
  rival: Rival = stand(0)
  /** what you are throwing, and whether it has landed */
  move: { id: MoveId; t: number; done: boolean } | null = null
  /** pressed a little early */
  private next = false
  private chain = 0
  combo = { n: 0, since: 9 }
  /** fills up as you give and take */
  power = 0
  shot: { x: number; y: number; dir: 1 | -1; t: number } | null = null
  guarding = false
  /** the world stands still for a moment when something lands */
  stop = 0
  /** and shakes */
  jolt = 0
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
  get won() { return this.rival.who === 1 && this.rival.mode === 'down' }
  get fighting() { return this.rival.mode !== 'wait' && !this.won }
  private solids(): Slab[] {
    return [...SLABS, ...BOXES.map((b): Slab => [b.x, b.x + 1, b.y, b.y + 1]), ...(this.won ? [] : [[GATE, GATE + 0.5, 0, 9] as Slab])]
  }
  private inside(x: number, y: number) { return this.solids().find(([a, b, c, d]) => x + HALF > a && x - HALF < b && y + TALL > c && y < d) }
  begin() { Object.assign(this, new Side()) }
  private spark(x: number, y: number, size: number, blue = false) {
    this.sparks = [...this.sparks.filter((q) => q.t < 0.35).slice(-4), { x, y, t: 0, size, blue }]
  }
  /** hit out: what comes of it depends on what you are doing */
  punch(out: SideNews[], x: number, how: { down?: boolean; run?: boolean; blast?: boolean } = {}) {
    if (this.warp || this.sore < 0.35) return
    if (this.move) { if (this.move.t > MOVES[this.move.id].at) this.next = true; return }
    const r = this.rival
    // somebody that close is who you mean
    if (this.fighting && r.mode !== 'down' && Math.abs(r.x - x) < 2.4 && r.x !== x) this.dir = r.x > x ? 1 : -1
    let id: MoveId
    if (how.blast) {
      if (this.power < FULL) return
      this.power = 0
      id = 'blast'
    } else if (!this.ground) id = 'kick'
    else if (how.down) id = 'sweep'
    else if (how.run && Math.abs(this.vx) > 4.5) id = 'spin'
    else {
      this.chain = this.hit < 0.42 ? (this.chain + 1) % 3 : 0
      id = (['jab', 'cross', 'upper'] as const)[this.chain]
    }
    this.move = { id, t: 0, done: false }
    this.next = false
    this.hit = 0
    if (id === 'spin') this.vx = this.dir * 9
    else if (id !== 'blast' && this.ground && this.fighting && Math.abs(r.x - x) > 1.2) this.vx += this.dir * 3
    out.push(id === 'blast' ? 'charge' : 'punch')
  }
  private land(out: SideNews[], x: number, id: MoveId) {
    const m = MOVES[id]
    if (id === 'blast') { this.shot = { x: x + this.dir * 0.9, y: this.y + 0.8, dir: this.dir, t: 0 }; this.jolt = 0.2; this.vx = -this.dir * 3; return void out.push('blast') }
    const reach = (at: number) => { const d = (at - x) * this.dir; return d > -0.4 && d < m.reach }
    let met = false
    for (const f of this.foes) if (!f.gone && reach(f.x) && Math.abs(f.y - this.y) < 1.4) { Object.assign(f, { gone: 14, t: 0, fly: this.dir * (4 + m.push) }); this.spark(f.x, f.y + 0.5, 1); met = true }
    if (Math.abs(DUMMY - x) < m.reach + 0.2 && this.y < 1.6 && this.y > -1) { this.dummy = 0; this.spark(DUMMY - this.dir * 0.2, 1.1, 0.8 + m.dmg * 0.2); met = true }
    if (this.car && Math.abs(CAR.x - x) < 2.4 && this.y > -1 && this.y < 2) { this.car = Math.max(0, this.car - m.dmg); this.spark(x + this.dir * 1.1, this.y + 0.9, 1.2); out.push(this.car ? 'crack' : 'wreck'); met = true }
    if (this.fighting && reach(this.rival.x) && Math.abs(this.rival.y - this.y) < 1.9 && this.strike(out, m, id === 'jab' || id === 'cross')) met = true
    if (!met) return
    out.push(m.dmg > 1 ? 'heavy' : 'hit')
    this.stop = m.stop
    this.jolt = m.dmg > 1 ? 0.26 : 0.1
    if (id === 'kick') this.vy = Math.max(this.vy, 3)
  }
  /** something of yours got to him */
  private strike(out: SideNews[], m: (typeof MOVES)[MoveId], light: boolean) {
    const r = this.rival
    if (r.mode === 'down' || r.mode === 'lie' || r.mode === 'enter' || (r.mode === 'air' && r.up >= 2)) return false
    const to = this.dir
    // twice in a round he sees it coming; low, high and heavy ones go through
    if (light && r.mode === 'walk' && r.n % 2 === 1 && r.t > 0.1) {
      Object.assign(r, { mode: 'guard', t: 0, vx: to * 2 })
      this.spark(r.x - this.dir * 0.4, 1.3, 0.8, true)
      out.push('guard')
      return false
    }
    r.hp -= m.dmg
    this.combo = { n: this.combo.since < 1.1 ? this.combo.n + 1 : 1, since: 0 }
    const was = this.power
    this.power = Math.min(FULL, this.power + 6 + m.dmg * 3)
    if (was < FULL && this.power === FULL) out.push('full')
    this.spark(r.x - this.dir * 0.3, r.y + 1.15, 0.9 + m.dmg * 0.35)
    r.rope = 0
    if (r.hp <= 0) {
      Object.assign(r, { mode: 'down', t: 0, vy: 7, vx: to * 5 })
      this.wave = null
      this.stop = 0.3
      out.push('ko')
    } else if (r.tough) return true
    else if (m.up || r.mode === 'air') Object.assign(r, { mode: 'air', t: 0, vy: Math.max(3.4, m.up), vx: to * m.push, up: r.mode === 'air' ? r.up + 1 : 0 })
    // a light one does not stop what he has begun
    else if (r.mode !== 'wind' && r.mode !== 'blow') Object.assign(r, { mode: 'hit', t: 0, vx: to * m.push })
    return true
  }
  /** into the pipe you stand on */
  dive(x: number): boolean {
    const i = PIPES.findIndex((p) => Math.abs(p.x - x) < 0.75 && Math.abs(this.y - p.top) < 0.06)
    if (i < 0 || this.warp) return false
    this.warp = { t: 0, from: i, to: PIPES[i].to }
    this.move = null
    return true
  }
  private hurt(out: SideNews[], from: number, x: number) {
    if (this.sore < 1.3) return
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
    this.combo.n = 0
    this.power = Math.min(FULL, this.power + 15)
    this.stop = 0.1
    this.jolt = 0.3
    this.spark(x, this.y + 1.1, 1.2)
    this.sore = 0
    this.vx = x < from ? -7 : 7
    this.vy = 6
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
    this.combo.since += dt
    if (this.stop > 0) { this.stop -= dt; return x }
    this.t += dt
    this.dummy += dt
    if (this.warp) return this.pass(dt, x, news)
    if (this.move) {
      const m = this.move
      m.t += dt
      if (!m.done && m.t >= MOVES[m.id].at) { m.done = true; this.land(news, x, m.id) }
      if (this.move && m.t >= MOVES[m.id].end) { this.move = null; this.hit = 0; if (this.next) this.punch(news, x, { down, run: false }) }
    }
    if (this.shot) this.fire(dt, news)
    this.sore += dt
    this.hit += dt
    this.drop = Math.max(0, this.drop - dt)
    if (go && this.sore > 0.3 && !this.move) this.dir = go > 0 ? 1 : -1
    if (down && this.ground && PIPES.some((p) => Math.abs(p.x - x) < 0.6) && this.dive(x)) { news.push('pipe'); return x }
    const plank = PLANKS.some(([a, b, y]) => x > a - HALF && x < b + HALF && Math.abs(this.y - y) < 0.02)
    this.guarding = down && this.ground && !this.move && !plank
    if (this.guarding && this.fighting && this.rival.x !== x) this.dir = this.rival.x > x ? 1 : -1
    const want = this.guarding || (this.move && this.ground) ? 0 : go * (run ? RUN : WALK)
    // knocked back, you steer a little later
    this.vx += (want - this.vx) * Math.min(1, dt * (this.sore < 0.35 ? 2 : this.move?.id === 'spin' ? 5 : this.ground ? 16 : 8))
    if (jump && !this.held && this.ground && !this.move) { this.vy = JUMP; this.ground = false; news.push('jump') }
    this.held = jump
    if (down && this.ground && plank && !this.inside(x, this.y - 0.1)) { this.drop = 0.25; this.ground = false; this.vy = -1 }
    this.vy = Math.max(-17, this.vy - (this.vy > 0 && jump ? 18 : DROP) * dt)
    const nx = Math.max(-END + 0.6, Math.min(END - 0.6, x + this.vx * dt))
    if (this.inside(nx, this.y)) this.vx = 0
    else x = nx
    const [was, ny] = [this.y, this.y + this.vy * dt]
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
    COINS.forEach(([a, b], i) => { if (!this.coins.has(i) && Math.abs(a - x) < 0.7 && b > this.y - 0.4 && b < this.y + TALL + 0.5) { this.coins.add(i); news.push('coin') } })
    SAVES.forEach(([a, y], i) => { if (i > this.save && x > a && this.ground && Math.abs(this.y - y) < 0.1) this.save = i })
    if (!this.calm) this.others(dt, x, news)
    const fell = this.y < -11 && this.y > -15
    if (fell || this.hearts <= 0) {
      if (fell) this.hearts--
      if (this.hearts <= 0) { this.hearts = HEARTS; if (this.fighting) this.rival = stand(this.rival.who) }
      ;[x, this.y] = SAVES[this.save]
      Object.assign(this, { vx: 0, vy: 0, sore: 0, wave: null, shot: null, move: null })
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
    const q = this.shot!
    q.t += dt
    q.x += q.dir * 13 * dt
    for (const f of this.foes) if (!f.gone && Math.abs(f.x - q.x) < 0.8 && Math.abs(f.y + 0.4 - q.y) < 1) { Object.assign(f, { gone: 14, t: 0, fly: q.dir * 12 }); this.spark(f.x, f.y + 0.5, 1.4); news.push('heavy') }
    if (this.wave && Math.abs(this.wave.x - q.x) < 0.9) { this.spark(q.x, q.y, 1.4, true); this.wave = null }
    if (this.fighting && Math.abs(this.rival.x - q.x) < 0.8 && Math.abs(this.rival.y + 0.9 - q.y) < 1.4 && this.strike(news, MOVES.blast, false)) { this.shot = null; this.stop = Math.max(this.stop, MOVES.blast.stop); this.jolt = 0.4; news.push('heavy') } else if (q.t > 1.4) this.shot = null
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
    const r = this.rival
    const d = x - r.x
    const to = d < 0 ? -1 : 1
    r.t += dt
    const set = (mode: Rival['mode']) => Object.assign(r, { mode, t: 0 })
    // you walked away: he goes back to waiting, and gets his breath back
    if (this.fighting && x < 26) { this.rival = stand(r.who); this.wave = null; return }
    // his weight
    if (r.y > 0 || r.vy > 0) { r.vy -= 22 * dt; r.y = Math.max(0, r.y + r.vy * dt); if (!r.y) r.vy = 0 }
    r.x += r.vx * dt
    if (!r.y) r.vx *= 1 - Math.min(1, dt * 9)
    const swing = (far: number) => { if (Math.abs(d) < far && Math.abs(this.y - r.y) < 1.3) this.hurt(news, r.x, x) }
    if (r.mode === 'wait') { if (x > 28 && x < GATE && this.y < 4 && this.y > -2) { set(r.who ? 'enter' : 'walk'); if (r.who) r.y = 9; news.push('next') } }
    else if (r.mode === 'enter') { if (!r.y && r.t > 0.2) { if (r.t < 5) { this.jolt = 0.25; this.spark(r.x, 0.2, 1.6); r.t = 5; news.push('heavy') } if (r.t > 5.5) set('walk') } }
    else if (r.mode === 'walk') {
      const plan = PLAN[r.who]
      r.kind = plan[r.n % plan.length]
      const far = Math.abs(d)
      const ready = r.kind === 'wave' ? far > 3 || r.t > 1.2 : r.kind === 'spear' ? (far > 2.4 && far < 6) || r.t > 1.4 : r.kind === 'leap' ? (far > 1.8 && far < 4.6) || r.t > 1.2 : far < 1.65
      if (ready) { if (r.t > (r.who ? 0.28 : 0.35)) { set('wind'); news.push('wind') } } else r.x += (r.kind === 'wave' || (r.kind === 'spear' && far < 2.4) ? -to : to) * (r.who ? 3.2 : 2.6) * dt
    } else if (r.mode === 'wind') { if (r.t > WIND[r.kind]) {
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
    else if (r.mode === 'down' && !r.who && r.t > 2) { this.rival = { ...stand(1), mode: 'enter', y: 9, x: Math.max(30, Math.min(40, x + (x > 35 ? -4 : 4))) }; news.push('next'); return }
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
