/**
 * The world that only goes sideways. Pipes and question marks, then a hole with a mine under it,
 * then a street where somebody in a white suit has been waiting for you.
 */
export type Slab = [x0: number, x1: number, y0: number, y1: number]
export const END = 48
export const CAVE = -6
/** solid from every side */
export const SLABS: Slab[] = [
  [-END, -30.5, -10, 0], [-28, -12, -10, 0], [-12, -9, -1.6, 0], [-6, 3.5, -1.6, 0], [-12, 12, -10, CAVE], [10.5, 19, -10, 0], [21.5, END, -10, 0],
  [-38, -36.4, 0, 1.5], [-26, -24.4, 0, 2.1], [-18, -17, 0, 1], [-17, -16, 0, 2],
  [4.5, 6, CAVE, -4.8], [6, 7.5, CAVE, -3.6], [7.5, 9, CAVE, -2.4], [9, 10.5, CAVE, -1.2],
]
/** planks: up through them, down again with the down key */
export const PLANKS: [x0: number, x1: number, y: number][] = [[-9, -6, 0], [3.5, 10.5, 0], [-3.6, -0.8, 2.3], [-10.6, -8, -3.5], [13.4, 16.4, 2.2]]
/** question marks: x of the left edge; what is in it */
export const BOXES: { x: number; y: number; in: 'coin' | 'heart' }[] = [{ x: -43, y: 3, in: 'coin' }, { x: -42, y: 3, in: 'heart' }, { x: -41, y: 3, in: 'coin' }, { x: -33.5, y: 3, in: 'coin' }, { x: -22.5, y: 3, in: 'coin' }, { x: -21.5, y: 3, in: 'coin' }]
export const COINS: [number, number][] = [[-35, 1], [-34, 1], [-30, 2.7], [-29.25, 3.1], [-28.5, 2.7], [-25.2, 3.2], [-20, 1], [-2.9, 3.2], [-1.5, 3.2], [-9.8, -2.6], [-9, -2.6], [-3, -5], [-1.8, -5], [2, -5], [14, 3.1], [15.6, 3.1], [19.7, 2.6], [20.8, 2.6]]
export const CAR = { x: 24.6, hits: 10 }
export const GATE = 42
export const FLAG = 45.2
const SAVES: [number, number][] = [[-45, 0], [-15, 0], [13, 0], [22.6, 0]]
const [WALK, RUN, JUMP, DROP, HALF, TALL] = [5.2, 7.4, 11, 27, 0.34, 1.65]
export const HEARTS = 5
export type Foe = { kind: 'cap' | 'slime'; x: number; y: number; from: number; to: number; dir: 1 | -1; /** seconds until it is back; 0 = here */ gone: number; vy: number; t: number }
const foe = (kind: Foe['kind'], x: number, y: number, from: number, to: number): Foe => ({ kind, x, y, from, to, dir: -1, gone: 0, vy: 0, t: 0 })
export type SideNews = 'jump' | 'coin' | 'heart' | 'bump' | 'stomp' | 'hurt' | 'lost' | 'punch' | 'crack' | 'wreck' | 'wind' | 'blow' | 'fire' | 'ko' | 'clear'
export type Rival = { x: number; hp: number; mode: 'wait' | 'walk' | 'wind' | 'blow' | 'rest' | 'hit' | 'down'; t: number; /** the next one is thrown, not swung */ far: boolean; n: number }
export const RIVAL_HP = 14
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
  rival: Rival = { x: 36, hp: RIVAL_HP, mode: 'wait', t: 0, far: false, n: 0 }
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
  get fighting() { return this.rival.mode !== 'wait' && this.rival.mode !== 'down' }
  private solids(): Slab[] {
    return [...SLABS, ...BOXES.map((b): Slab => [b.x, b.x + 1, b.y, b.y + 1]), ...(this.rival.mode === 'down' ? [] : [[GATE, GATE + 0.5, 0, 9] as Slab])]
  }
  private inside(x: number, y: number) { return this.solids().find(([a, b, c, d]) => x + HALF > a && x - HALF < b && y + TALL > c && y < d) }
  begin() { Object.assign(this, new Side()) }
  punch(out: SideNews[], x: number) {
    if (this.hit < 0.3) return
    this.hit = 0
    out.push('punch')
    const reach = (at: number, far = 1.75) => { const d = (at - x) * this.dir; return d > -0.4 && d < far }
    const r = this.rival
    for (const f of this.foes) if (!f.gone && reach(f.x) && Math.abs(f.y - this.y) < 1.3) { f.gone = 14; f.t = 0; out.push('stomp') }
    if (this.car && Math.abs(CAR.x - x) < 2.4 && this.y < 1.5) { this.car--; out.push(this.car ? 'crack' : 'wreck') }
    if (this.fighting && reach(r.x) && this.y < 1.8) {
      r.hp--
      out.push('crack')
      if (r.hp <= 0) { Object.assign(r, { mode: 'down', t: 0 }); this.wave = null; out.push('ko') } else if (r.mode === 'rest' && r.t > 0.2) Object.assign(r, { mode: 'hit', t: 0 })
    }
  }
  private hurt(out: SideNews[], from: number, x: number) {
    if (this.sore < 1.3) return
    this.hearts--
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
    this.t += dt
    this.sore += dt
    this.hit += dt
    this.drop = Math.max(0, this.drop - dt)
    if (go && this.sore > 0.3) this.dir = go > 0 ? 1 : -1
    const want = go * (run ? RUN : WALK)
    // knocked back, you steer a little later
    this.vx += (want - this.vx) * Math.min(1, dt * (this.sore < 0.35 ? 2 : this.ground ? 16 : 8))
    if (jump && !this.held && this.ground) { this.vy = JUMP; this.ground = false; news.push('jump') }
    this.held = jump
    if (down && this.ground && PLANKS.some(([a, b, y]) => x > a - HALF && x < b + HALF && Math.abs(this.y - y) < 0.02) && !this.inside(x, this.y - 0.1)) { this.drop = 0.25; this.ground = false; this.vy = -1 }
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
    if (this.y < -11 || this.hearts <= 0) {
      if (this.y < -11) this.hearts--
      if (this.hearts <= 0) { this.hearts = HEARTS; if (this.fighting) Object.assign(this.rival, { x: 36, hp: RIVAL_HP, mode: 'wait', t: 0 }) }
      ;[x, this.y] = SAVES[this.save]
      Object.assign(this, { vx: 0, vy: 0, sore: 0, wave: null })
      news.push('lost')
    }
    if (!this.cleared && x > FLAG) { this.cleared = true; news.push('clear') }
    return x
  }
  private others(dt: number, x: number, news: SideNews[]) {
    for (const f of this.foes) {
      f.t += dt
      if (f.gone) { f.gone = Math.max(0, f.gone - dt); if (!f.gone) { if (Math.abs(f.x - x) < 5) f.gone = 1; else f.t = 0 } continue }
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
    const r = this.rival
    const d = x - r.x
    r.t += dt
    const set = (mode: Rival['mode']) => Object.assign(r, { mode, t: 0 })
    // you walked away: he goes back to waiting, and gets his breath back
    if (this.fighting && x < 26) { Object.assign(r, { x: 36, hp: RIVAL_HP, n: 0 }); this.wave = null; set('wait') }
    if (r.mode === 'wait') { if (x > 28 && x < GATE && this.y < 4) set('walk') } else if (r.mode === 'walk') {
      r.far = r.n % 3 === 2
      if (r.far ? Math.abs(d) > 3 || r.t > 1.2 : Math.abs(d) < 1.7) { if (r.t > 0.35) { set('wind'); news.push('wind') } } else r.x += Math.sign(d) * 2.5 * dt
      if (r.far && Math.abs(d) < 3.4) r.x -= Math.sign(d) * 2 * dt
    } else if (r.mode === 'wind') { if (r.t > (r.far ? 0.75 : 0.55)) {
      set('blow'); r.n++
      if (r.far) { this.wave = { x: r.x + Math.sign(d) * 0.8, dir: d < 0 ? -1 : 1, t: 0 }; news.push('fire') } else { news.push('blow'); if (Math.abs(d) < 2 && this.y < 1.3) this.hurt(news, r.x, x) }
    } } else if (r.mode === 'blow') { if (r.t > 0.25) set('rest') } else if (r.mode === 'rest') { if (r.t > 0.95) set('walk') } else if (r.mode === 'hit') { r.x += (r.t < 0.15 ? -Math.sign(d) * 3 : 0) * dt; if (r.t > 0.3) set('walk') }
    r.x = Math.max(28, Math.min(GATE - 1, r.x))
    if (this.wave) {
      const w = this.wave
      w.t += dt
      w.x += w.dir * 7 * dt
      if (Math.abs(w.x - x) < 0.6 && this.y < 1.25) { this.hurt(news, w.x, x); this.wave = null } else if (w.t > 2.2) this.wave = null
    }
  }
}
/** walking to a place by itself: which way, and whether to jump. Good enough for every spot there is. */
export function steer(s: Side, x: number, tx: number, ty: number): { go: number; jump: boolean; down: boolean } {
  const [low, deep] = [s.y < -0.1 && x > -12 && x < 10.6, ty < -2]
  const to = deep && !low ? -7.5 : !deep && low ? 11 : tx
  const go = Math.abs(to - x) < 0.12 ? 0 : Math.sign(to - x)
  const down = deep && !low && Math.abs(x + 7.5) < 0.5
  const ahead = x + go * 0.75
  const wall = SLABS.some(([a, b, c, d]) => ahead + HALF > a && ahead - HALF < b && s.y + 0.1 < d && s.y + TALL > c)
  const floor = (at: number) => SLABS.some(([a, b, , d]) => at > a && at < b && d <= s.y + 0.1 && d > s.y - 3) || PLANKS.some(([a, b, y]) => at > a && at < b && y <= s.y + 0.1 && y > s.y - 3)
  return { go: down ? 0 : go, jump: go !== 0 && !down && (s.ground ? wall || !floor(ahead) : s.vy > 0), down }
}
