/**
 * Four ball games, one against one, against somebody who works things out with a ruler rather than
 * with a brain. You are always side 0 and always at +z, looking towards -z. No pictures in here.
 */
export const SPORTS = ['badminton', 'pong', 'hoops', 'kick'] as const
export type Sport = (typeof SPORTS)[number]
/** what the hands do: a direction, something held down, and a place pointed at in the game's own metres */
export type Pad = { x: number; z: number; hold: boolean; /** flat out, for as long as the breath lasts */ run?: boolean; px: number; py: number }
export type P3 = { x: number; y: number; z: number }
export type Man = { x: number; z: number; vx: number; vz: number; yaw: number; /** seconds since the last swing, kick or shot */ swing: number; /** how far a shot is wound up, 0 … 1 */ load: number; /** seconds left of going in feet first, and of getting up again */ slide: number; down: number }
export type Beat = 'hit' | 'smash' | 'bounce' | 'net' | 'point' | 'lost' | 'won' | 'over' | 'steal' | 'swish' | 'rim' | 'kick' | 'goal' | 'save' | 'whiff' | 'block' | 'slide'
const G = 9.8
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const man = (x: number, z: number, yaw: number): Man => ({ x, z, vx: 0, vz: 0, yaw, swing: 9, load: 0, slide: 0, down: 0 })

export abstract class Match {
  abstract readonly kind: Sport
  abstract readonly to: number
  score: [number, number] = [0, 0]
  phase: 'serve' | 'rally' | 'point' | 'over' = 'serve'
  /** who serves, or who has just been scored against */
  turn: 0 | 1 = 0
  wait = 0
  t = 0
  ball: P3 = { x: 0, y: 1, z: 0 }
  men: [Man, Man] = [man(0, 3, Math.PI), man(0, -3, 0)]
  /** the last thing worth telling: a short word for the middle of the screen */
  word: { zh: string; en: string; n: number } | null = null
  on: (b: Beat, power?: number) => void = () => {}
  private words = 0
  protected was = false
  dice: () => number
  /** what is left of your breath, 0 … 1 */
  puff = 1
  private spent = false
  constructor(dice: () => number = Math.random) { this.dice = dice }
  get winner(): 0 | 1 | null { return this.phase === 'over' ? (this.score[0] > this.score[1] ? 0 : 1) : null }
  protected tell(zh: string, en: string) { this.word = { zh, en, n: ++this.words } }
  /** two in front, or first to a few more than that */
  protected done() { const [a, b] = this.score; return Math.max(a, b) >= this.to && (Math.abs(a - b) > 1 || Math.max(a, b) >= this.to + 4) }
  protected give(who: 0 | 1, n = 1) {
    this.score[who] += n
    this.phase = 'point'
    this.wait = 1.5
    this.on(who ? 'lost' : 'point')
    if (this.done()) { this.phase = 'over'; this.on(who ? 'over' : 'won') }
  }
  step(dt: number, pad: Pad) {
    this.t += dt
    const press = pad.hold && !this.was
    const let_ = !pad.hold && this.was
    this.was = pad.hold
    for (const m of this.men) m.swing += dt
    this.wait = Math.max(0, this.wait - dt)
    if (this.phase !== 'over') this.play(dt, pad, press, let_)
  }
  protected abstract play(dt: number, pad: Pad, press: boolean, release: boolean): void
  /** how much faster you are for holding the key: out of breath, and it is nothing until some of it is back */
  protected sprint(pad: Pad, dt: number) {
    if (this.puff <= 0) this.spent = true; else if (this.puff > 0.35) this.spent = false
    const on = !!pad.run && !this.spent && Math.hypot(pad.x, pad.z) > 0.3
    this.puff = clamp(this.puff + (on ? -dt / 2.6 : dt / 3.4), 0, 1)
    return on ? 1.42 : 1
  }
  protected walk(m: Man, x: number, z: number, speed: number, dt: number, grip = 11) {
    const d = Math.hypot(x, z)
    const k = d > 1 ? 1 / d : 1
    m.vx = mix(m.vx, x * k * speed, 1 - Math.exp(-grip * dt)); m.vz = mix(m.vz, z * k * speed, 1 - Math.exp(-grip * dt))
    m.x += m.vx * dt; m.z += m.vz * dt
  }
  /** towards a place, slowing down as it gets there */
  protected chase(m: Man, x: number, z: number, speed: number, dt: number, grip = 9) {
    const [dx, dz] = [x - m.x, z - m.z]
    const d = Math.hypot(dx, dz)
    const k = d < 0.04 ? 0 : Math.min(1, d / 0.35) / d
    this.walk(m, dx * k, dz * k, speed, dt, grip)
  }
}

/* ------------------------------------------------------------------ badminton -- */
export const BAD = { w: 2.3, l: 4.7, net: 1.1 }
type Flight = { a: P3; x: number; z: number; h: number; T: number; t: number; by: 0 | 1; hard: boolean }
export class Badminton extends Match {
  readonly kind = 'badminton'
  readonly to = 7
  fly: Flight | null = null
  /** where the next one is meant to go */
  aim = { x: 0, z: -3 }
  private late = 0
  private miss = false
  private goal = { x: 0, z: -2.4 }
  private armed = 0
  private rest = 0
  at(f: Flight, t: number): P3 {
    const s = clamp(t / f.T, 0, 1)
    // quick off the strings, slow at the end: feathers
    const p = 1 - (1 - s) ** 1.6
    return { x: mix(f.a.x, f.x, p), z: mix(f.a.z, f.z, p), y: Math.max(0.03, f.a.y * (1 - s ** 1.3) + 4 * f.h * s * (1 - s)) }
  }
  private send(by: 0 | 1, a: P3, x: number, z: number, hard: boolean) {
    const short = Math.abs(z) < 1.7
    const f: Flight = { a: { ...a }, x, z, h: hard ? 0.02 : short ? 0.45 : 1.75, T: hard ? 0.5 + Math.hypot(x - a.x, z - a.z) * 0.02 : short ? 0.85 : 1.12 + Math.abs(z - a.z) * 0.035, t: 0, by, hard }
    // over the net, whatever it takes
    for (let k = 0; k < 40; k++) {
      let y = 9
      for (let i = 0; i < 40; i++) { const [p, q] = [this.at(f, (f.T * i) / 40), this.at(f, (f.T * (i + 1)) / 40)]; if (p.z * q.z <= 0) { y = Math.min(p.y, q.y); break } }
      if (y > BAD.net + 0.12) break
      f.h += 0.06; f.T += hard ? 0.012 : 0.006
    }
    this.fly = f
    this.men[by].swing = 0
    this.on(hard ? 'smash' : 'hit')
    if (!by) this.plan()
  }
  /** the other side decides where to stand, and whether this is one too many */
  private plan() {
    const f = this.fly!
    const m = this.men[1]
    let best = { x: f.x, z: f.z, y: 0.5, t: f.T }
    let top = -9
    for (let t = 0.12; t < f.T; t += 0.04) {
      const p = this.at(f, t)
      if (p.z > -0.35 || p.y < 0.25 || p.y > 2.3) continue
      const slack = t - Math.max(0, Math.hypot(p.x - m.x, p.z - m.z) - 0.85) / 3.5
      const v = Math.min(0, slack) * 6 + (p.y > 1 ? 0.6 : 0) - t * 0.15
      if (v > top) { top = v; best = { ...p, t } }
    }
    const out = Math.abs(f.x) > BAD.w + 0.12 || Math.abs(f.z) > BAD.l + 0.12
    this.goal = { x: best.x, z: clamp(best.z, -BAD.l - 0.3, -0.5) }
    this.late = best.t
    this.miss = (out && this.dice() < 0.8) || this.dice() < (f.hard ? 0.2 : 0.045) + clamp(-top, 0, 1) * 0.3
  }
  protected play(dt: number, pad: Pad, press: boolean) {
    const [me, foe] = this.men
    this.aim.x = clamp(pad.px, -BAD.w + 0.06, BAD.w - 0.06)
    this.aim.z = clamp(pad.py, -BAD.l + 0.06, -0.9)
    this.walk(me, pad.x, pad.z, 4.5, dt)
    me.x = clamp(me.x, -BAD.w - 0.7, BAD.w + 0.7); me.z = clamp(me.z, 0.45, BAD.l + 0.8)
    if (this.phase === 'point') { if (!this.wait) this.phase = 'serve'; this.chase(foe, 0, -2.6, 3, dt); this.wait ||= 0; if (this.phase === 'serve') this.wait = 0.9; return }
    if (this.phase === 'serve') {
      this.fly = null
      const m = this.men[this.turn]
      const s = this.turn ? 1 : -1
      if (this.turn) this.chase(foe, 0.5, -2.7, 3.4, dt); else this.chase(foe, 0, -2.6, 3.4, dt)
      this.ball = { x: m.x + s * -0.35, y: 1.05, z: m.z + s * 0.35 }
      if (this.turn ? !this.wait && Math.abs(foe.z + 2.7) < 0.3 : press) {
        this.phase = 'rally'
        this.armed = 0
        this.rest = 0.25
        this.send(this.turn, this.ball, this.turn ? (this.dice() - 0.5) * 3 : this.aim.x, this.turn ? 2.2 + this.dice() * 2 : this.aim.z, false)
      }
      return
    }
    const f = this.fly!
    f.t += dt
    this.ball = this.at(f, f.t)
    const b = this.ball
    // you: a press is good for a moment, holding is good for as long as you hold
    this.rest = Math.max(0, this.rest - dt)
    if (press && !this.rest) { this.armed = 0.3; me.swing = 0; this.rest = 0.2 }
    this.armed = Math.max(0, this.armed - dt)
    if ((this.armed > 0 || pad.hold) && f.by === 1 && b.z > 0.05 && b.y < 2.35 && Math.hypot(b.x - me.x, b.z - me.z) < 1.2) {
      // a high one, met on purpose rather than waited for, goes down hard
      const hard = b.y > 1.45 && this.armed > 0 && this.aim.z < -1.5
      const wild = Math.hypot(b.x - me.x, b.z - me.z) > 1 ? 0.35 : 0.08
      this.armed = 0
      this.rest = 0.25
      if (hard) this.tell('扣杀！', 'Smash!')
      this.send(0, b, this.aim.x + (this.dice() - 0.5) * wild, this.aim.z + (this.dice() - 0.5) * wild, hard)
      return
    }
    if (f.by === 0) {
      if (f.t > 0.16) this.chase(foe, this.goal.x + (this.goal.x > foe.x ? -0.3 : 0.3), this.goal.z - 0.25, 3.7, dt)
      if (f.t >= this.late && !this.miss && Math.hypot(b.x - foe.x, b.z - foe.z) < 1.25 && b.z < -0.1) {
        const away = me.x > 0 ? -1 : 1
        const x = clamp((this.dice() < 0.62 ? away : -away) * (0.7 + this.dice() * 1.5), -2.1, 2.1)
        const hard = b.y > 1.45 && this.dice() < 0.4
        this.send(1, b, x, this.dice() < 0.22 ? 1.2 : 2.4 + this.dice() * 2.1, hard)
        if (this.dice() < 0.05) this.fly!.x = away * (BAD.w + 0.4)
        return
      }
    } else this.chase(foe, 0, -2.6, 2.8, dt)
    if (f.t >= f.T) {
      const good = Math.abs(f.x) <= BAD.w + 0.03 && Math.abs(f.z) <= BAD.l + 0.03
      if (!good) this.tell('出界', 'Out')
      const won = good ? f.by : f.by ? 0 : 1
      this.turn = won
      this.give(won)
    }
  }
}

/* ------------------------------------------------------------------ table tennis -- */
export const PONG = { w: 0.76, l: 1.37, h: 0.78, net: 0.15, at: 1.46 }
export class Pong extends Match {
  readonly kind = 'pong'
  readonly to = 7
  v: P3 = { x: 0, y: 0, z: 0 }
  bats: [P3, P3] = [{ x: 0, y: 1, z: PONG.at }, { x: 0, y: 1, z: -PONG.at }]
  private speed = { x: 0, y: 0 }
  private by: 0 | 1 = 0
  private drops = 0
  private goal = { x: 0, y: 1 }
  private serves = 0
  private first: 0 | 1 = 0
  private hits = 0
  /** a flight that comes down there after that long, and clears the net */
  private lob(x: number, z: number, T: number) {
    const b = this.ball
    for (let k = 0; k < 30; k++, T *= 1.05) {
      const vy = (PONG.h - b.y + 0.5 * G * T * T) / T
      const s = -b.z / (z - b.z)
      const y = b.y + vy * T * s - 0.5 * G * (T * s) ** 2
      if (y > PONG.h + PONG.net + 0.05 || s < 0 || s > 1) { this.v = { x: (x - b.x) / T, y: vy, z: (z - b.z) / T }; break }
    }
    this.drops = 0
    this.hits++
  }
  private serve(by: 0 | 1, x: number) {
    const s = by ? -1 : 1
    const b = this.ball
    // one bounce here, one over there: worked out backwards from where it should come down
    const [near, far, e, dy] = [0.65, 1.75, 0.88, b.y - PONG.h]
    const T = Math.sqrt((2 * e * dy) / (G * (far / near - e)))
    this.v = { x: ((x - b.x) / (near + far)) * (near / T), y: -dy / T + 0.5 * G * T, z: (-s * near) / T }
    this.by = by
    this.drops = -1
    this.hits = 1
    this.phase = 'rally'
    this.men[by].swing = 0
    this.on('hit')
    if (!by) this.guess()
  }
  /** where will it be when it gets there */
  private guess() {
    const [p, v] = [{ ...this.ball }, { ...this.v }]
    for (let i = 0; i < 400 && p.z > -PONG.at; i++) {
      const d = 0.006
      v.y -= G * d; p.x += v.x * d; p.y += v.y * d; p.z += v.z * d
      if (p.y < PONG.h && v.y < 0 && Math.abs(p.x) < PONG.w && Math.abs(p.z) < PONG.l) { p.y = PONG.h; v.y *= -0.88 }
    }
    const err = 0.05 + Math.abs(this.v.z) * 0.013 + this.hits * 0.005
    const g = () => (this.dice() + this.dice() + this.dice() - 1.5) * 1.35
    this.goal = { x: clamp(p.x + g() * err * 1.5, -1.3, 1.3), y: clamp(p.y + g() * err, 0.8, 1.6) }
  }
  protected play(dt: number, pad: Pad, press: boolean) {
    const [me, foe] = this.bats
    const [x, y] = [clamp(pad.px, -1.25, 1.25), clamp(pad.py, 0.8, 1.6)]
    const k = 1 - Math.exp(-38 * dt)
    const [nx, ny] = [mix(me.x, x, k), mix(me.y, y, k)]
    this.speed.x = mix(this.speed.x, (nx - me.x) / Math.max(dt, 1e-3), 0.35); this.speed.y = mix(this.speed.y, (ny - me.y) / Math.max(dt, 1e-3), 0.35)
    me.x = nx; me.y = ny
    const home = this.phase !== 'rally' || this.by === 1
    const reach = 1.75 * dt
    const [gx, gy] = home ? [foe.x * 0.2, 1] : [this.goal.x, this.goal.y]
    foe.x += clamp(gx - foe.x, -reach, reach); foe.y += clamp(gy - foe.y, -reach, reach)
    this.men[0].x = me.x * 0.6; this.men[1].x = foe.x * 0.75; this.men[1].z = -2.05
    if (this.phase === 'point') { this.fall(dt); if (!this.wait) { this.phase = 'serve'; this.wait = 0.8 } return }
    if (this.phase === 'serve') {
      const b = this.bats[this.turn]
      this.ball = { x: b.x, y: 1.02 + Math.abs(Math.sin(this.t * 4)) * 0.05, z: b.z - Math.sign(b.z) * 0.06 }
      if (this.turn ? !this.wait : press) { this.ball.y = 1.02; this.serve(this.turn, this.turn ? (this.dice() - 0.5) * 1.1 : clamp(-this.ball.x * 0.4 + this.speed.x * 0.2, -0.6, 0.6)) }
      return
    }
    // small steps: at this size it would go straight through things
    for (let left = Math.min(dt, 0.05) * 0.82; left > 0 && this.phase === 'rally'; left -= 0.004) this.tick(Math.min(left, 0.004))
  }
  private fall(dt: number) {
    const [b, v] = [this.ball, this.v]
    v.y -= G * dt; b.x += v.x * dt; b.y += v.y * dt; b.z += v.z * dt
    if (b.y < 0.03) { b.y = 0.03; v.y *= -0.5; v.x *= 0.8; v.z *= 0.8 }
  }
  private lose(who: 0 | 1) {
    this.serves++
    // two serves each, like at school
    this.turn = Math.floor(this.serves / 2) % 2 ? (this.first ? 0 : 1) : this.first
    this.give(who ? 0 : 1)
  }
  private tick(d: number) {
    const [b, v] = [this.ball, this.v]
    const z = b.z
    v.y -= G * d; b.x += v.x * d; b.y += v.y * d; b.z += v.z * d
    if (z * b.z <= 0 && z !== 0 && b.y < PONG.h + PONG.net && Math.abs(b.x) < PONG.w + 0.1) { v.z *= -0.15; v.x *= 0.3; b.z = z; this.on('net'); this.tell('下网', 'Net'); return this.lose(this.by) }
    if (b.y < PONG.h && v.y < 0 && b.y > PONG.h - 0.08 && Math.abs(b.x) < PONG.w + 0.02 && Math.abs(b.z) < PONG.l + 0.02) {
      b.y = PONG.h; v.y *= -0.88
      this.on('bounce')
      const side = b.z > 0 ? 0 : 1
      if (this.drops < 0) { this.drops = 0; return }
      if (side === this.by) return this.lose(this.by)
      if (++this.drops > 1) return this.lose(side)
    }
    if (this.by === 1 && this.drops === 1 && z < PONG.at && b.z >= PONG.at) {
      const m = this.bats[0]
      const [dx, dy] = [b.x - m.x, b.y - m.y]
      if (Math.hypot(dx, dy) < 0.27) {
        // a flick upwards is a hard one; across, or with the edge, sends it to that side
        const power = clamp((this.speed.y + Math.abs(this.speed.x) * 0.25) / 2.6, 0, 1)
        const x = clamp(dx * 1.5 + this.speed.x * 0.24, -0.86, 0.86)
        this.by = 0
        this.lob(x, -(0.72 + power * 0.42), mix(0.56, 0.31, power))
        this.men[0].swing = 0
        this.on(power > 0.7 ? 'smash' : 'hit', power)
        this.guess()
        return
      }
    }
    if (this.by === 0 && this.drops === 1 && z > -PONG.at && b.z <= -PONG.at) {
      const m = this.bats[1]
      if (Math.hypot(b.x - m.x, b.y - m.y) < 0.21) {
        this.by = 1
        const away = this.bats[0].x > 0 ? -1 : 1
        this.lob(clamp((this.dice() < 0.6 ? away : -away) * this.dice() * 0.72, -0.68, 0.68) * (this.dice() < 0.03 ? 1.4 : 1), 0.62 + this.dice() * 0.5, 0.62 - this.dice() * 0.17 - Math.min(0.1, this.hits * 0.008))
        this.men[1].swing = 0
        this.on('hit')
        return
      }
    }
    if (b.y < 0.35 || Math.abs(b.z) > 3.4) this.lose(this.drops === 1 ? (this.by ? 0 : 1) : this.by)
  }
}

/* ------------------------------------------------------------------ basketball, half a court -- */
export const HOOP = { w: 4.6, back: -4.7, front: 4.4, x: 0, z: -3.85, y: 2.35, arc: 4.5 }
export class Hoops extends Match {
  readonly kind = 'hoops'
  readonly to = 11
  /** who has it; null: nobody */
  has: 0 | 1 | null = 0
  /** it has to go out past the line before it may go in */
  clear = false
  shot: { a: P3; b: P3; T: number; t: number; good: boolean; by: 0 | 1; pts: number } | null = null
  v: P3 = { x: 0, y: 0, z: 0 }
  private busy: [number, number] = [0, 0]
  private grab: [number, number] = [0, 0]
  private dodge = 0
  private side = 1
  private held = 0
  private wind = -1
  constructor(dice?: () => number) { super(dice); this.phase = 'rally'; this.check(0) }
  protected done() { return Math.max(...this.score) >= this.to }
  far(m: { x: number; z: number }) { return Math.hypot(m.x - HOOP.x, m.z - HOOP.z) }
  /** starts again from the top */
  private check(who: 0 | 1) {
    this.has = who; this.clear = false; this.shot = null; this.held = 0; this.wind = -1
    Object.assign(this.men[who], { x: 0, z: 3.4, vx: 0, vz: 0, load: 0 }); Object.assign(this.men[who ? 0 : 1], { x: 0, z: 0.9, vx: 0, vz: 0, load: 0 })
  }
  private take(who: 0 | 1) { if (this.has === who) return; this.has = who; this.shot = null; this.clear = true; this.held = 0; this.wind = -1; this.men[who].load = 0; this.busy = [0.35, 0.35] }
  private shoot(who: 0 | 1, chance: number) {
    const m = this.men[who]
    const d = this.far(m)
    const b = { x: HOOP.x, y: HOOP.y, z: HOOP.z }
    const good = this.dice() < chance
    const pts = d > HOOP.arc ? 3 : 2
    this.shot = { a: { x: m.x, y: 1.75, z: m.z }, b, T: 0.55 + d * 0.075, t: 0, good, by: who, pts }
    this.has = null
    m.swing = 0; m.load = 0
    this.on('kick')
  }
  /** how much the other one is in the way: 0 … 1 */
  private pressed(who: 0 | 1) { const [m, o] = [this.men[who], this.men[who ? 0 : 1]]; return clamp((1.7 - Math.hypot(m.x - o.x, m.z - o.z)) / 1, 0, 1) }
  private odds(who: 0 | 1) { const d = this.far(this.men[who]); return d < 1.5 ? 0.86 : d < HOOP.arc ? 0.66 - (d - 1.5) * 0.06 : clamp(0.46 - (d - HOOP.arc) * 0.1, 0.05, 1) }
  protected play(dt: number, pad: Pad, press: boolean, release: boolean) {
    const [me, foe] = this.men
    if (this.phase === 'point') { this.loose(dt); if (!this.wait) { this.phase = 'rally'; this.check(this.turn) } return }
    for (const i of [0, 1] as const) { this.busy[i] = Math.max(0, this.busy[i] - dt); this.grab[i] = Math.max(0, this.grab[i] - dt) }
    // --- you
    const mine = this.has === 0
    const fast = this.sprint(pad, dt)
    this.walk(me, pad.x, pad.z, (mine ? 3.7 : 4.1) * (me.load ? 0.35 : mine ? 1 + (fast - 1) * 0.6 : fast) * (this.busy[0] && !mine ? 0.6 : 1), dt)
    if (mine) {
      if (press) { if (this.clear) this.tell('先把球带出三分线', 'Take it out past the line first'); else me.load = 0.001 }
      if (me.load && pad.hold) me.load = Math.min(1, me.load + dt / 0.85)
      if (me.load && (release || me.load >= 1)) {
        const off = Math.abs(me.load - 0.72)
        const near = this.far(me) < 1.5
        const sweet = off < 0.07
        const q = near ? 0.12 : sweet ? 0.42 : 0.16 - off * 0.75
        if (sweet && !near) this.tell('手感正好！', 'Perfect release!')
        this.shoot(0, clamp(this.odds(0) + q - this.pressed(0) * (sweet ? 0.18 : 0.34), 0.03, 0.97))
      }
    } else if (press && !this.grab[0]) {
      this.grab[0] = 0.7
      me.swing = 0
      const d = Math.hypot(me.x - foe.x, me.z - foe.z)
      if (this.has === 1 && d < 1.15) { if (this.dice() < (this.wind >= 0 ? 0.5 : 0.34)) { this.tell(this.wind >= 0 ? '盖帽！' : '抢断！', this.wind >= 0 ? 'Blocked!' : 'Stolen!'); this.on(this.wind >= 0 ? 'block' : 'steal'); this.take(0) } else this.busy[0] = 0.4 }
      else if (this.shot?.by === 1 && this.shot.t < 0.2 && d < 1.3 && this.dice() < 0.55) { this.tell('盖帽！', 'Blocked!'); this.on('block'); this.v = { x: (this.dice() - 0.5) * 4, y: 2, z: 3 }; this.shot = null }
    }
    // --- the other one
    if (this.has === 1) {
      this.held += dt
      const d = this.far(foe)
      if (this.wind >= 0) {
        this.wind += dt
        foe.load = Math.min(1, this.wind / 0.42)
        this.walk(foe, 0, 0, 0, dt)
        if (this.wind > 0.42) { this.wind = -1; this.shoot(1, clamp(this.odds(1) + 0.12 - this.pressed(1) * 0.36, 0.04, 0.9)) }
      } else if (this.clear) this.chase(foe, foe.x * 0.7, HOOP.z + HOOP.arc + 0.6, 3.5, dt)
      else {
        const open = Math.hypot(me.x - foe.x, me.z - foe.z)
        const [gx, gz] = [(HOOP.x - foe.x) / Math.max(d, 0.1), (HOOP.z - foe.z) / Math.max(d, 0.1)]
        const ahead = (me.x - foe.x) * gx + (me.z - foe.z) * gz
        this.dodge -= dt
        if (this.dodge <= 0) { this.dodge = 0.35 + this.dice() * 0.5; this.side = Math.abs(foe.x) > 3 ? -Math.sign(foe.x) : this.dice() < 0.5 ? 1 : -1 }
        const blocked = open < 1.6 && ahead > 0
        const s = blocked ? 1 : 0.15
        this.walk(foe, gx * (blocked ? 0.45 : 1) - gz * this.side * s, gz * (blocked ? 0.45 : 1) + gx * this.side * s, 3.55, dt)
        if (d < 1.35 || (this.held > 0.7 && open > 1.5 && d < 5 && this.dice() < dt * 1.7) || this.held > 6) this.wind = 0
      }
    } else if (this.has === 0) {
      // between you and the ring, half a step behind what you do
      const d = Math.max(0.2, this.far(me))
      const gap = this.clear ? 1.6 : d < 2 ? 0.55 : 0.95
      this.chase(foe, me.x + ((HOOP.x - me.x) / d) * gap, me.z + ((HOOP.z - me.z) / d) * gap, 3.45, dt, 5)
      if (!this.grab[1] && Math.hypot(me.x - foe.x, me.z - foe.z) < 1.05) { this.grab[1] = 0.9; if (this.dice() < 0.16) { foe.swing = 0; this.on('steal'); this.tell('球被抢了', 'Stolen from you'); this.take(1) } }
    }
    // --- two bodies, one floor
    const [dx, dz] = [foe.x - me.x, foe.z - me.z]
    const d = Math.hypot(dx, dz) || 1
    if (d < 0.8) { const k = (0.8 - d) / 2 / d; me.x -= dx * k; me.z -= dz * k; foe.x += dx * k; foe.z += dz * k }
    for (const m of this.men) { m.x = clamp(m.x, -HOOP.w, HOOP.w); m.z = clamp(m.z, HOOP.back + 0.35, HOOP.front) }
    for (const [i, m] of this.men.entries()) {
      const to = this.has === i ? { x: m.x + m.vx + (HOOP.x - m.x) * 0.15, z: m.z + m.vz + (HOOP.z - m.z) * 0.15 } : this.has === null ? this.ball : this.men[i ? 0 : 1]
      m.yaw = Math.atan2(to.x - m.x, to.z - m.z)
    }
    if (this.has !== null) {
      const m = this.men[this.has]
      if (this.clear && this.far(m) > HOOP.arc) { this.clear = false; if (!this.has) this.tell('可以进攻了', 'Now go') }
      const up = m.load > 0
      const [s, c] = [Math.sin(m.yaw), Math.cos(m.yaw)]
      this.ball = up ? { x: m.x + s * 0.12, y: 1.35 + m.load * 0.4, z: m.z + c * 0.12 } : { x: m.x + s * 0.38 + c * 0.24, y: 0.14 + Math.abs(Math.sin(this.t * 7.5)) * 0.62, z: m.z + c * 0.38 - s * 0.24 }
      return
    }
    if (this.shot) {
      const s = this.shot
      s.t += dt
      const k = Math.min(1, s.t / s.T)
      const h = 1.1 + this.far(s.a) * 0.16
      this.ball = { x: mix(s.a.x, s.b.x, k), z: mix(s.a.z, s.b.z, k), y: mix(s.a.y, s.b.y, k) + 4 * h * k * (1 - k) }
      if (k < 1) return
      this.shot = null
      if (s.good) {
        this.on('swish')
        this.v = { x: 0, y: -2.5, z: 0.1 }
        this.tell(s.pts === 3 ? '三分！' : '进了！', s.pts === 3 ? 'Three!' : 'In!')
        this.turn = s.by ? 0 : 1
        this.give(s.by, s.pts)
      } else { this.on('rim'); const a = (this.dice() - 0.5) * 2.4; this.v = { x: Math.sin(a) * 2.6, y: 2.4, z: Math.cos(a) * 2.6 } }
      return
    }
    this.loose(dt)
    this.chase(foe, this.ball.x, this.ball.z, 3.5, dt)
    const near = ([0, 1] as const).filter((i) => this.ball.y < 1.5 && Math.hypot(this.men[i].x - this.ball.x, this.men[i].z - this.ball.z) < 0.62)
    if (near.length) this.take(near.length > 1 ? (this.dice() < 0.5 ? 0 : 1) : near[0])
  }
  private loose(dt: number) {
    const [b, v] = [this.ball, this.v]
    v.y -= G * dt; b.x += v.x * dt; b.y += v.y * dt; b.z += v.z * dt
    if (b.y < 0.13) { b.y = 0.13; if (v.y < -0.8) this.on('bounce'); v.y *= -0.62; v.x *= 0.82; v.z *= 0.82 }
    if (Math.abs(b.x) > HOOP.w) { b.x = clamp(b.x, -HOOP.w, HOOP.w); v.x *= -0.6 }
    if (b.z < HOOP.back || b.z > HOOP.front) { b.z = clamp(b.z, HOOP.back, HOOP.front); v.z *= -0.6 }
  }
}

/* ------------------------------------------------------------------ football, with boards round it -- */
export const PITCH = { w: 4.2, l: 6.6, goal: 1.35, high: 1.15, keep: 0.42 }
/** the ball, and how much of the goal is left for the middle of it once the posts are taken off */
const BALL = 0.16
const GAP = { x: PITCH.goal - BALL, y: PITCH.high + 0.03 - BALL }
export class Kick extends Match {
  readonly kind = 'kick'
  readonly to = 3
  has: 0 | 1 | null = null
  v: P3 = { x: 0, y: 0, z: 0 }
  /** two cardboard keepers on rails: yours, theirs */
  keepers: [number, number] = [0, 0]
  private free = 0
  private lock: [number, number] = [0, 0]
  private side = 1
  private turnIn = 0
  private nerve = 1
  /** the other one waits a moment after the whistle */
  private pause = 0
  constructor(dice?: () => number) { super(dice); this.phase = 'rally'; this.off() }
  protected done() { return Math.max(...this.score) >= this.to }
  /** seconds before either may go in again */
  private rest: [number, number] = [0, 0]
  private missed: [boolean, boolean] = [false, false]
  private tackle(i: 0 | 1, yaw: number) {
    const m = this.men[i]
    if (this.rest[i] > 0) return
    this.rest[i] = i ? 4.5 : 1.5; this.missed[i] = true
    m.slide = 0.5; m.yaw = yaw; m.load = 0
    m.vx = Math.sin(yaw) * 9.2; m.vz = Math.cos(yaw) * 9.2
    this.on('slide')
  }
  /** along the grass, then up again: true while there is nothing else to be done */
  private skid(i: 0 | 1, dt: number) {
    const m = this.men[i]
    this.rest[i] = Math.max(0, this.rest[i] - dt)
    if (m.slide > 0) {
      m.slide = Math.max(0, m.slide - dt)
      const k = Math.exp(-2.1 * dt)
      m.vx *= k; m.vz *= k; m.x += m.vx * dt; m.z += m.vz * dt
      if (!m.slide && this.missed[i]) m.down = 0.5
      return true
    }
    if (m.down > 0) { m.down = Math.max(0, m.down - dt); this.walk(m, 0, 0, 0, dt); return true }
    return false
  }
  private off() {
    for (const m of this.men) m.slide = m.down = 0
    this.has = null; this.within = false
    this.ball = { x: 0, y: 0.16, z: this.turn ? -0.5 : 0.5 }
    this.v = { x: 0, y: 0, z: 0 }
    this.pause = 0.7
    Object.assign(this.men[0], { x: 0, z: this.turn ? 3 : 1.3, vx: 0, vz: 0, load: 0, yaw: Math.PI }); Object.assign(this.men[1], { x: 0, z: this.turn ? -1.7 : -3, vx: 0, vz: 0, load: 0, yaw: 0 })
  }
  private shoot(who: 0 | 1, tx: number, tz: number, power: number) {
    const b = this.ball
    const d = Math.hypot(tx - b.x, tz - b.z) || 1
    const v = 7 + power * 8
    this.v = { x: ((tx - b.x) / d) * v, y: 0.6 + power * 2.1, z: ((tz - b.z) / d) * v }
    this.has = null
    this.free = 0.3
    this.lock[who] = 0.4
    this.men[who].swing = 0
    this.men[who].load = 0
    this.on('kick', power)
  }
  protected play(dt: number, pad: Pad, press: boolean, release: boolean) {
    const [me, foe] = this.men
    const b = this.ball
    if (this.phase === 'point') { this.roll(dt); if (!this.wait) { this.phase = 'rally'; this.off() } return }
    this.free = Math.max(0, this.free - dt)
    this.lock = [Math.max(0, this.lock[0] - dt), Math.max(0, this.lock[1] - dt)]
    const fast = this.sprint(pad, dt)
    if (!this.skid(0, dt)) {
      this.walk(me, pad.x, pad.z, (this.has === 0 ? 3.9 : 4.4) * (me.load ? 0.7 : fast), dt)
      if (Math.hypot(pad.x, pad.z) > 0.2) me.yaw = Math.atan2(pad.x, pad.z)
      // no ball to kick: go in and get it. Straight at it, if that is roughly the way you were going
      if (press && this.has !== 0 && !this.free) { const to = Math.atan2(b.x - me.x, b.z - me.z); const off = Math.atan2(Math.sin(to - me.yaw), Math.cos(to - me.yaw)); this.tackle(0, Math.abs(off) < 1.2 || Math.hypot(b.x - me.x, b.z - me.z) < 2.6 ? to : me.yaw) }
    }
    // --- you: hold for power; near enough to the goal, it goes to the corner you lean to
    if (press && this.has === 0) me.load = 0.001
    if (me.load && this.has !== 0) me.load = 0
    if (me.load && pad.hold) me.load = Math.min(1, me.load + dt / 0.6)
    if (me.load && release) {
      const [s, c] = [Math.sin(me.yaw), Math.cos(me.yaw)]
      const to = PITCH.l + b.z
      const x = c < -0.1 ? b.x + (s / -c) * to : 99
      const lean = Math.abs(pad.x) > 0.25 ? Math.sign(pad.x) * 0.95 : (this.dice() - 0.5) * 1.6
      if (Math.abs(x) < PITCH.goal + 2.6) this.shoot(0, Math.abs(pad.x) > 0.25 || Math.abs(x) > PITCH.goal ? lean : clamp(x + lean * 0.5, -1.05, 1.05), -PITCH.l, me.load); else this.shoot(0, b.x + s * 5, b.z + c * 5, me.load)
    }
    // --- the other one
    this.turnIn -= dt
    this.pause = Math.max(0, this.pause - dt)
    if (this.skid(1, dt)) this.nerve = Math.max(this.nerve, 0.6)
    else if (this.pause) this.walk(foe, 0, 0, 0, dt)
    // now and then, from behind, when nothing else would catch you
    else if (this.has === 0 && this.rest[1] <= 0 && Math.hypot(b.x - foe.x, b.z - foe.z) < 1.7 && this.dice() < dt * 0.55) this.tackle(1, Math.atan2(b.x - foe.x, b.z - foe.z))
    else if (this.has === 1) {
      if (this.turnIn <= 0) { this.turnIn = 0.4 + this.dice() * 0.6; this.side = Math.abs(foe.x) > 2.8 ? -Math.sign(foe.x) : this.dice() < 0.5 ? 1 : -1 }
      const close = Math.hypot(me.x - foe.x, me.z - foe.z) < 1.7 && me.z > foe.z - 0.2
      const x = close ? this.side : clamp((0 - foe.x) * 0.25, -0.5, 0.5)
      this.walk(foe, x, close ? 0.55 : 1, 3.35, dt)
      foe.yaw = Math.atan2(foe.vx, foe.vz + 0.01)
      const d = PITCH.l - foe.z
      if (d < this.nerve * 4.4 && (d < 2.4 || this.dice() < dt * 2.2)) { this.nerve = 0.6 + this.dice() * 0.45; this.shoot(1, (this.keepers[0] > 0 ? -1 : 1) * (0.5 + this.dice() * 0.95), PITCH.l, 0.25 + this.dice() * 0.5) }
    } else {
      // run at the ball; if you have it, get between it and the goal first
      const guard = this.has === 0 && b.z < foe.z + 0.2
      const lead = this.has === null ? 0.25 : 0
      this.chase(foe, guard ? b.x * 0.6 : b.x + this.v.x * lead, guard ? Math.max(-PITCH.l + 0.9, b.z - 1.4) : b.z + this.v.z * lead, this.has === 0 ? 3.3 : 3.6, dt, 6)
      foe.yaw = Math.atan2(b.x - foe.x, b.z - foe.z)
    }
    const [dx, dz] = [foe.x - me.x, foe.z - me.z]
    const d = Math.hypot(dx, dz) || 1
    if (d < 0.62) { const k = (0.62 - d) / 2 / d; me.x -= dx * k; me.z -= dz * k; foe.x += dx * k; foe.z += dz * k }
    for (const m of this.men) { m.x = clamp(m.x, -PITCH.w + 0.25, PITCH.w - 0.25); m.z = clamp(m.z, -PITCH.l + 0.35, PITCH.l - 0.35) }
    // --- keepers know nothing but sideways
    for (const i of [0, 1] as const) { const near = i ? b.z < 1 : b.z > -1; this.keepers[i] += clamp((near ? clamp(b.x, -0.95, 0.95) : 0) - this.keepers[i], -(i ? 1.2 : 1.7) * dt, (i ? 1.2 : 1.7) * dt) }
    // --- whose ball
    for (const i of [0, 1] as const) {
      const m = this.men[i]
      if (m.slide <= 0 || this.has === i || b.y > 0.5) continue
      // the foot is out in front
      const [fx, fz] = [m.x + Math.sin(m.yaw) * 0.45, m.z + Math.cos(m.yaw) * 0.45]
      if (Math.hypot(fx - b.x, fz - b.z) > 0.55) continue
      const other = i ? 0 : 1
      // clean: it runs on ahead, the slider is first up, and whoever had it has to turn round
      if (this.has !== null) { this.lock[other] = 0.95; this.men[other].vx *= 0.2; this.men[other].vz *= 0.2; this.on('steal', 1); this.tell(i ? '被铲掉了' : '铲到了！', i ? 'Tackled' : 'Clean tackle!') }
      this.men[other].load = 0
      this.has = i; this.lock[i] = 0; m.slide = Math.min(m.slide, 0.14); this.missed[i] = false
    }
    if (!this.free && b.y < 0.7) {
      const at = ([0, 1] as const).map((i) => (this.lock[i] || this.men[i].down ? 9 : Math.hypot(this.men[i].x - b.x, this.men[i].z - b.z)))
      const who = at[0] < at[1] ? 0 : 1
      if (this.has === null) { if (at[who] < 0.55) { this.has = who; this.lock[who ? 0 : 1] = 0.25 } } else {
        const other = this.has ? 0 : 1
        if (at[other] < 0.5 && this.dice() < dt * (other ? 2.2 : 7)) { this.lock[this.has] = 0.75; this.has = other; this.men[other].swing = 0; this.on('steal'); this.tell(other ? '球被断了' : '断球！', other ? 'Lost it' : 'Won it!') }
      }
    }
    if (this.has !== null) {
      this.within = false
      const m = this.men[this.has]
      const [s, c] = [Math.sin(m.yaw), Math.cos(m.yaw)]
      const k = 1 - Math.exp(-14 * dt)
      const run = Math.hypot(m.vx, m.vz)
      const far = 0.4 + Math.abs(Math.sin(this.t * 6)) * 0.05 * run
      const [x, z] = [mix(b.x, m.x + s * far, k), mix(b.z, m.z + c * far, k)]
      this.v = { x: (x - b.x) / Math.max(dt, 1e-3), y: 0, z: (z - b.z) / Math.max(dt, 1e-3) }
      this.ball = { x: clamp(x, -PITCH.w + 0.16, PITCH.w - 0.16), y: 0.16, z: clamp(z, -PITCH.l + 0.16, PITCH.l - 0.16) }
      return
    }
    this.roll(dt)
  }
  private roll(dt: number) {
    const [b, v] = [this.ball, this.v]
    v.y -= G * dt
    const drag = b.y < 0.2 ? 1.05 : 0.15
    v.x *= Math.exp(-drag * dt); v.z *= Math.exp(-drag * dt)
    const [x, z] = [b.x, b.z]
    b.x += v.x * dt; b.y += v.y * dt; b.z += v.z * dt
    if (b.y < 0.16) { b.y = 0.16; v.y = v.y < -1 ? v.y * -0.5 : 0 }
    if (this.within) { this.net(); return }
    if (this.phase === 'point') return
    if (Math.abs(b.x) > PITCH.w - 0.16) { b.x = Math.sign(b.x) * (PITCH.w - 0.16); v.x *= -0.7; this.on('bounce') }
    for (const i of [0, 1] as const) {
      const s = i ? -1 : 1
      const line = (PITCH.l - 0.3) * s
      if ((z - line) * (b.z - line) <= 0 && v.z * s > 0 && Math.abs(b.x - this.keepers[i]) < PITCH.keep + 0.12 && b.y < 1.15) { b.z = line - s * 0.05; v.z *= -0.55; v.x += (this.dice() - 0.5) * 4; this.on('save'); this.tell('纸板门将扑出！', 'Saved by cardboard!'); return }
    }
    if (Math.abs(b.z) > PITCH.l - BALL) {
      const s = Math.sign(b.z)
      // where it was when it got there, not where it is a frame later
      const k = clamp((s * (PITCH.l - BALL) - z) / (b.z - z || 1), 0, 1)
      const at = mix(x, b.x, k)
      const [wide, high] = [Math.abs(at) - GAP.x, b.y - GAP.y]
      if (wide <= 0 && high <= 0) { this.within = true; this.net(); return }
      // the frame itself, or the boards either side of it
      const frame = wide < BALL * 2 + 0.1 && high < BALL * 2 + 0.1
      b.x = at; b.z = s * (PITCH.l - BALL); v.z *= -0.7
      if (frame) { if (wide > 0) v.x += Math.sign(at) * 1.2; else v.y = Math.abs(v.y) + 0.8; this.on('rim'); this.tell(wide > 0 ? '中柱！' : '中横梁！', wide > 0 ? 'Off the post!' : 'Off the bar!') } else this.on('bounce')
    }
  }
  /** between the posts: it stays between them, and it only counts once all of it is over the line */
  private within = false
  private net() {
    const [b, v] = [this.ball, this.v]
    const s = Math.sign(b.z)
    if (Math.abs(b.x) > GAP.x) { b.x = Math.sign(b.x) * GAP.x; v.x *= -0.2 }
    if (b.y > GAP.y) { b.y = GAP.y; v.y = Math.min(0, v.y) }
    if (Math.abs(b.z) > PITCH.l + 0.5) { b.z = s * (PITCH.l + 0.5); v.z = 0; v.x = 0 }
    if (Math.abs(b.z) < PITCH.l - BALL) { this.within = false; return }
    if (this.phase === 'point' || Math.abs(b.z) < PITCH.l + BALL) return
    const who = s > 0 ? 1 : 0
    this.turn = who ? 0 : 1
    this.on('goal'); this.tell(who ? '对方进球' : '球进了！', who ? 'They score' : 'Goal!')
    this.give(who)
    v.z *= 0.35; v.x *= 0.35
  }
}
export const newMatch = (s: Sport, dice?: () => number): Match => (s === 'badminton' ? new Badminton(dice) : s === 'pong' ? new Pong(dice) : s === 'hoops' ? new Hoops(dice) : new Kick(dice))
