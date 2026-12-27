import type { L } from '../../i18n/types.ts'

/**
 * The shooting hall, seen from above: things nobody should fire at anybody, what they fire, and the little
 * monsters that come when you ring the bell. All of it stays in the hall; nothing goes into a backpack.
 */
export type ToyId = 'tears' | 'keys' | 'boba' | 'cactus' | 'banana' | 'pan' | 'ducks' | 'fish' | 'router' | 'swatter' | 'rainbow' | 'hole' | 'sprinkler'
export type Toy = {
  name: L; say: L; color: string
  /** seconds between two, what one does, how fast it flies, how long it lasts */
  every: number; dmg: number; v: number; life: number
  size: number; n?: number; wide?: number
  /** looks for somebody; comes back; goes through; jumps to the next; takes everybody around with it; pulls them in; grows */
  homing?: true; back?: true; through?: true; hops?: number; blast?: number; pull?: number; grows?: number
  /** not something that flies: a line of light, a spark from one to the next, something you put down */
  how?: 'beam' | 'spark' | 'put'
}
const l = (zh: string, en: string): L => ({ zh, en })
export const TOYS: Record<ToyId, Toy> = {
  tears: { name: l('哭包的眼泪', 'Crybaby tears'), say: l('越委屈，射得越远。', 'The sadder, the further.'), color: '#8fd4ff', every: 0.3, dmg: 12, v: 9, life: 0.9, size: 0.2 },
  keys: { name: l('催更键盘', 'The nagging keyboard'), say: l('更新呢？更新呢？更新呢？', 'Update? Update? Update?'), color: '#c8ccd8', every: 0.075, dmg: 3.6, v: 14, life: 0.8, size: 0.13, wide: 0.2 },
  boba: { name: l('奶茶加特林', 'Boba gatling'), say: l('全糖，去冰，加珍珠，加到你怕。', 'Full sugar, no ice, extra everything.'), color: '#b8845a', every: 0.05, dmg: 2.7, v: 16, life: 0.75, size: 0.1, wide: 0.13 },
  cactus: { name: l('仙人掌喷子', 'Cactus shotgun'), say: l('靠近一点，抱一个。', 'Come closer. Hug?'), color: '#5ab04a', every: 0.62, dmg: 8, v: 15, life: 0.32, size: 0.11, n: 9, wide: 0.42 },
  banana: { name: l('香蕉回旋镖', 'Banana boomerang'), say: l('丢出去的香蕉，总会回来的。', 'What you throw away comes back.'), color: '#ffd83a', every: 0.5, dmg: 15, v: 12, life: 1.1, size: 0.3, back: true, through: true },
  pan: { name: l('甩锅', 'Pass the blame'), say: l('不是我的锅，下一位。', 'Not my fault. Next.'), color: '#5a6272', every: 0.7, dmg: 18, v: 12, life: 1.6, size: 0.32, hops: 5 },
  ducks: { name: l('追踪小黄鸭', 'Homing ducks'), say: l('嘎。嘎。嘎。它们认得你。', 'Quack. They know your face.'), color: '#ffc83a', every: 0.34, dmg: 9, v: 7.5, life: 2.4, size: 0.22, n: 2, wide: 0.5, homing: true },
  fish: { name: l('咸鱼火箭筒', 'Salted fish launcher'), say: l('咸鱼翻身，一次就够。', 'Even a dead fish gets one more flight.'), color: '#7a9ab8', every: 0.95, dmg: 34, v: 10, life: 1.5, size: 0.3, blast: 2.3 },
  router: { name: l('满格路由器', 'Full-bar router'), say: l('穿墙版，信号超强。', 'Goes through walls. Allegedly.'), color: '#5a8aff', every: 0.6, dmg: 13, v: 9, life: 0.95, size: 0.4, through: true, grows: 1.9 },
  swatter: { name: l('电蚊拍', 'Bug zapper'), say: l('啪。啪啪。还有一只。', 'Zap. Zap zap. One left.'), color: '#c79bff', every: 0.42, dmg: 15, v: 0, life: 0, size: 0.2, hops: 4, how: 'spark' },
  rainbow: { name: l('彩虹小马炮', 'Rainbow pony cannon'), say: l('友谊就是魔法，魔法就是激光。', 'Friendship is magic. Magic is a laser.'), color: '#ff7ad0', every: 0, dmg: 32, v: 0, life: 0, size: 0.24, through: true, how: 'beam' },
  hole: { name: l('黑洞锅盖', 'The lid of a black hole'), say: l('盖不住的，都进来吧。', 'It does not stay on. Come in, all of you.'), color: '#7a5ad8', every: 1.5, dmg: 30, v: 4, life: 1.7, size: 0.34, blast: 2.6, pull: 4.2, through: true },
  sprinkler: { name: l('自动浇花炮台', 'Self-watering turret'), say: l('放下就走，它自己会浇。', 'Put it down and leave. It waters by itself.'), color: '#4ad0b0', every: 1.2, dmg: 7, v: 12, life: 0.9, size: 0.14, how: 'put' },
}
export const TOY_IDS = Object.keys(TOYS) as ToyId[]

/* ------------------------------------------------------------ the hall itself */
/** middle of the hall, half of it, and the way through to the storm */
export const HALL = { z: 26, w: 16, d: 10.5, door: 1.9 }
export const BELL: [number, number] = [0, 25.4]
/** along both walls; the last place is a box, and nobody knows */
export const STANDS: { id: ToyId | 'box'; x: number; z: number }[] = ([...TOY_IDS, 'box'] as const).map((id, i) => ({ id, x: i % 2 ? 14.4 : -14.4, z: 19.2 + Math.floor(i / 2) * 2.5 }))
export const COVER: [number, number][] = [[-6.4, 22.6], [6.4, 22.6], [-6.4, 30], [6.4, 30]]
const TARGETS: [number, number][] = [[-9.4, 20.8], [-3.2, 20.2], [3.2, 20.2], [9.4, 20.8]]

/* ------------------------------------------------------------ who comes */
export type MobId = 'post' | 'blob' | 'spit' | 'dash' | 'fat' | 'boss'
const MOB: Record<MobId, { hp: number; v: number; r: number }> = { post: { hp: 60, v: 0, r: 0.42 }, blob: { hp: 26, v: 1.7, r: 0.36 }, spit: { hp: 34, v: 1.1, r: 0.38 }, dash: { hp: 40, v: 1.3, r: 0.42 }, fat: { hp: 95, v: 0.9, r: 0.7 }, boss: { hp: 640, v: 0.9, r: 1.15 } }
export type Mob = { n: number; kind: MobId; x: number; z: number; yaw: number; hp: number; max: number; r: number; /** seconds since it was hit */ ouch: number; /** until it does its thing */ wait: number; dash: number; vx: number; vz: number; /** just arriving */ born: number }
export type Shot = { toy: ToyId | 'foe' | 'own'; /** its own rules, if it is not off the rack */ of?: Toy; x: number; z: number; vx: number; vz: number; t: number; life: number; size: number; hit: number[]; hops: number; spin: number }
export type Puff = { x: number; z: number; t: number; r: number; color: string; star?: true }
export type Spark = { a: [number, number]; b: [number, number]; t: number }
export type Put = { x: number; z: number; t: number; cool: number; yaw: number }
export type Say = 'shot' | 'hit' | 'boom' | 'down' | 'ouch' | 'heart' | 'wave' | 'clear' | 'over' | 'put'
type World = { x: number; z: number; free: (x: number, z: number, pad: number) => boolean }
export const HEARTS = 6
const TAU = Math.PI * 2
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

export class Range {
  /** with nothing off the rack in your hands, this is what the trigger does */
  own: Toy | null = null
  /** they have found something on the floor, and it is money */
  dazed = 0
  /** you are asleep, and they have forgotten you were ever here */
  blind = false
  /** a partner of yours, who joins in by itself */
  pal: { dmg: number; rest: number; color: string } | null = null
  palCool = 2
  toy: ToyId | null = null
  hold = false
  /** one press is at least one shot */
  until = 0
  yaw = Math.PI
  cool = 0
  t = 0
  mobs: Mob[] = []
  shots: Shot[] = []
  puffs: Puff[] = []
  sparks: Spark[] = []
  puts: Put[] = []
  drops: { x: number; z: number; t: number }[] = []
  /** how far the line of light goes at the moment; 0: off */
  beam = 0
  wave = 0
  best = 0
  score = 0
  hearts = HEARTS
  safe = 0
  /** until the next lot */
  rest = 0
  says: Say[] = []
  private n = 0
  private back: { at: number; i: number }[] = []
  private readonly rnd: () => number
  constructor(rnd: () => number = Math.random) { this.rnd = rnd; TARGETS.forEach((_, i) => this.post(i)) }
  get on() { return this.wave > 0 }
  private post(i: number) { const [x, z] = TARGETS[i]; this.add('post', x, z).yaw = i }
  private add(kind: MobId, x: number, z: number): Mob {
    const m = MOB[kind]
    const hp = kind === 'post' ? m.hp : Math.round(m.hp * (1 + Math.max(0, this.wave - 1) * 0.09))
    const q: Mob = { n: ++this.n, kind, x, z, yaw: 0, hp, max: hp, r: m.r, ouch: 9, wait: 1 + this.rnd() * 1.6, dash: 0, vx: 0, vz: 0, born: 0 }
    this.mobs.push(q)
    return q
  }
  take(id: ToyId | 'box'): ToyId { const list = TOY_IDS.filter((t) => t !== this.toy); this.toy = id === 'box' ? list[Math.floor(this.rnd() * list.length)] : id; this.cool = 0.2; this.hold = false; return this.toy }
  /** everything in a circle, less towards the edge */
  blow(x: number, z: number, r: number, dmg: number, color: string) { this.boom(x, z, r, dmg, color) }
  /** whoever is in reach, each of them once for as long as `seen` is kept */
  touch(x: number, z: number, r: number, dmg: number, seen: Set<number>, color = '#fff') {
    let n = 0
    for (const m of [...this.mobs]) {
      if (m.hp <= 0 || m.born < 0.5 || seen.has(m.n) || Math.hypot(m.x - x, m.z - z) > r + m.r) continue
      seen.add(m.n); n++
      this.puffs.push({ x: m.x, z: m.z, t: 0.15, r: 0.5, color }); this.says.push('hit')
      this.hurt(m, dmg, { x, z })
    }
    return n
  }
  /** everybody along a line */
  line(x: number, z: number, yaw: number, far: number, r: number, dmg: number) {
    for (const m of [...this.mobs]) { const [dx, dz] = [m.x - x, m.z - z]; const k = dx * Math.sin(yaw) + dz * Math.cos(yaw); if (m.born >= 0.5 && k > 0 && k < far + m.r && Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw)) < r + m.r) this.hurt(m, dmg) }
  }
  /** a bullet out of a gun of your own: the first one in the way */
  bullet(x: number, z: number, yaw: number, far: number, dmg: number) {
    let [best, d] = [null as Mob | null, far]
    for (const m of this.mobs) { const [dx, dz] = [m.x - x, m.z - z]; const k = dx * Math.sin(yaw) + dz * Math.cos(yaw); if (m.hp > 0 && m.born >= 0.5 && k > 0 && k < d && Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw)) < m.r + 0.12) [best, d] = [m, k] }
    if (best) { this.puffs.push({ x: best.x, z: best.z, t: 0.25, r: 0.35, color: '#ffe066' }); this.hurt(best, dmg, { x, z }) }
  }
  drop() { this.toy = null; this.hold = false; this.beam = 0; this.puts = []; this.shots = this.shots.filter((s) => s.toy === 'foe') }
  /** ring it once and they come; ring it again and they go home */
  ring() { if (this.on) { this.stop(); return false } this.mobs = []; this.back = []; Object.assign(this, { wave: 0, score: 0, hearts: HEARTS, safe: 1.5 }); this.next(); return true }
  stop() {
    this.best = Math.max(this.best, this.wave - 1)
    this.wave = 0; this.rest = 0; this.mobs = []; this.drops = []; this.back = []
    this.shots = this.shots.filter((s) => s.toy !== 'foe')
    TARGETS.forEach((_, i) => this.post(i))
  }
  private next() {
    this.wave++
    this.says.push('wave')
    const w = this.wave
    const list: MobId[] = w % 5 === 0 ? ['boss', ...Array.from({ length: Math.min(6, w / 5 + 1) }, () => 'blob' as const)] : [...Array.from({ length: Math.min(9, 3 + w) }, () => 'blob' as const), ...Array.from({ length: Math.min(5, Math.floor(w / 2)) }, () => 'spit' as const), ...Array.from({ length: Math.min(4, Math.floor((w - 1) / 2)) }, () => 'dash' as const), ...Array.from({ length: Math.min(3, Math.floor(w / 3)) }, () => 'fat' as const)]
    // out of the four corners and the walls, never on top of you
    for (const k of list) this.come.push(k)
  }
  private come: MobId[] = []
  private near(x: number, z: number, far: number, not: number[] = []) {
    let [best, d] = [null as Mob | null, far]
    for (const m of this.mobs) { if (not.includes(m.n) || m.born < 0.5) continue; const q = Math.hypot(m.x - x, m.z - z); if (q < d) [best, d] = [m, q] }
    return best
  }
  /** by touch there is nothing to point with: it points itself */
  nearest(x: number, z: number) { return this.near(x, z, 13) }
  aimFor(x: number, z: number, yaw: number) { const m = this.near(x, z, 13); return m ? Math.atan2(m.x - x, m.z - z) : yaw }
  hurt(m: Mob, n: number, from?: { x: number; z: number }) {
    if (m.hp <= 0) return
    m.hp -= n; m.ouch = 0
    if (from && m.kind !== 'post' && m.kind !== 'boss') { const d = Math.hypot(m.x - from.x, m.z - from.z) || 1; const k = Math.min(3, n * 0.16) / (m.kind === 'fat' ? 3 : 1); m.vx += ((m.x - from.x) / d) * k; m.vz += ((m.z - from.z) / d) * k }
    if (m.hp > 0) return
    this.says.push('down')
    this.puffs.push({ x: m.x, z: m.z, t: 0, r: m.r * 2, color: '#ffd23a', star: true })
    if (m.kind === 'post') { this.back.push({ at: this.t + 2.5, i: m.yaw }); return }
    this.score += { post: 0, blob: 1, spit: 2, dash: 2, fat: 4, boss: 30 }[m.kind]
    if (m.kind === 'fat') for (const s of [-1, 1]) { const q = this.add('blob', m.x + s * 0.4, m.z); q.vx = s * 3; q.born = 0.6 }
    if (this.rnd() < (m.kind === 'boss' ? 1 : 0.06)) this.drops.push({ x: m.x, z: m.z, t: 0 })
  }
  private boom(x: number, z: number, r: number, dmg: number, color: string) {
    this.says.push('boom'); this.puffs.push({ x, z, t: 0, r, color })
    for (const m of [...this.mobs]) { const d = Math.hypot(m.x - x, m.z - z); if (d < r + m.r) this.hurt(m, dmg * (1 - 0.5 * Math.min(1, d / r)), { x, z }) }
  }
  private fire(id: ToyId | 'own', x: number, z: number, yaw: number) {
    const q = id === 'own' ? this.own! : TOYS[id]
    this.says.push('shot')
    if (q.how === 'spark') {
      const seen: number[] = []
      let at: [number, number] = [x, z]
      const first = this.mobs.filter((m) => m.born >= 0.5 && Math.hypot(m.x - x, m.z - z) < 6.5 && Math.abs(turn(Math.atan2(m.x - x, m.z - z) - yaw)) < 0.8).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]
      let m: Mob | null = first ?? null
      if (!m) this.sparks.push({ a: at, b: [x + Math.sin(yaw) * 3, z + Math.cos(yaw) * 3], t: 0 })
      for (let i = 0; m && i < q.hops!; i++) { this.sparks.push({ a: at, b: [m.x, m.z], t: 0 }); at = [m.x, m.z]; seen.push(m.n); this.hurt(m, q.dmg * (1 - i * 0.12)); m = this.near(...at, 4, seen) }
      return
    }
    const n = q.n ?? 1
    for (let i = 0; i < n; i++) {
      const a = yaw + (n > 1 ? (i / (n - 1) - 0.5) * 2 * (q.wide ?? 0) + (this.rnd() - 0.5) * 0.08 : (this.rnd() - 0.5) * 2 * (q.wide ?? 0.02))
      const v = q.v * (n > 2 ? 0.85 + this.rnd() * 0.3 : 1)
      this.shots.push({ toy: id, of: id === 'own' ? q : undefined, x: x + Math.sin(yaw) * 0.45, z: z + Math.cos(yaw) * 0.45, vx: Math.sin(a) * v, vz: Math.cos(a) * v, t: 0, life: q.life, size: q.size, hit: [], hops: q.hops ?? 0, spin: this.rnd() * 6 })
    }
  }
  private foe(x: number, z: number, a: number, v = 4.4) { this.shots.push({ toy: 'foe', x, z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, t: 0, life: 4, size: 0.19, hit: [], hops: 0, spin: 0 }) }
  /** you, for one step: where you are and what is in the way */
  step(dt: number, me: World) {
    this.t += dt
    this.cool -= dt; this.safe -= dt; this.dazed -= dt
    this.beam = 0
    const inside = Math.abs(me.x) < HALL.w && me.z > HALL.z - HALL.d - 1.6
    // walked out on them
    if (this.on && !inside) { this.stop(); this.says.push('over') }
    if (!this.toy && this.own && (this.hold || this.t < this.until) && this.cool <= 0) { this.cool = this.own.every; this.fire('own', me.x, me.z, this.yaw) }
    if (this.toy && (this.hold || this.t < this.until)) {
      const q = TOYS[this.toy]
      if (q.how === 'beam') {
        let far = 0
        while (far < 15 && me.free(me.x + Math.sin(this.yaw) * (far + 0.3), me.z + Math.cos(this.yaw) * (far + 0.3), 0.02)) far += 0.3
        this.beam = far
        for (const m of [...this.mobs]) { const [dx, dz] = [m.x - me.x, m.z - me.z]; const along = dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw); if (m.born >= 0.5 && along > 0 && along < far + m.r && Math.abs(dx * Math.cos(this.yaw) - dz * Math.sin(this.yaw)) < m.r + q.size) this.hurt(m, q.dmg * dt) }
        if (this.cool <= 0) { this.cool = 0.16; this.says.push('shot') }
      } else if (this.cool <= 0) {
        this.cool = q.every
        if (q.how === 'put') { this.puts = [...this.puts, { x: me.x + Math.sin(this.yaw) * 0.8, z: me.z + Math.cos(this.yaw) * 0.8, t: 0, cool: 0.4, yaw: this.yaw }].slice(-2); this.says.push('put') } else this.fire(this.toy, me.x, me.z, this.yaw)
      }
    }
    for (const p of this.puts) {
      p.t += dt; p.cool -= dt
      const m = this.near(p.x, p.z, 8)
      if (m) { p.yaw += turn(Math.atan2(m.x - p.x, m.z - p.z) - p.yaw) * Math.min(1, dt * 9); if (p.cool <= 0) { p.cool = 0.22; this.fire('sprinkler', p.x, p.z, p.yaw) } } else p.yaw += dt * 0.8
    }
    this.puts = this.puts.filter((p) => p.t < 18)
    this.back = this.back.filter((b) => { if (b.at > this.t) return true; if (!this.on) this.post(b.i); return false })
    if (this.on) this.crowd(dt, me)
    if (this.pal && this.on && (this.palCool -= dt) <= 0) { const m = this.near(me.x, me.z, 7); this.palCool = m ? this.pal.rest : 0.3; if (m) { this.puffs.push({ x: m.x, z: m.z, t: 0, r: 0.9, color: this.pal.color, star: true }); this.hurt(m, this.pal.dmg, me) } }
    for (const m of this.mobs) { m.ouch += dt; m.born += dt }
    this.mobs = this.mobs.filter((m) => m.hp > 0)
    this.air(dt, me)
    for (const p of this.puffs) p.t += dt
    this.puffs = this.puffs.filter((p) => p.t < 0.45)
    for (const p of this.sparks) p.t += dt
    this.sparks = this.sparks.filter((p) => p.t < 0.14)
  }
  /** something round you that takes it first: true if it did */
  shell: (() => boolean) | null = null
  private ouch() {
    if (this.safe > 0 || !this.on) return
    if (this.shell?.()) { this.safe = 0.7; return }
    this.hearts--; this.safe = 1.1; this.says.push('ouch')
    if (this.hearts <= 0) { this.stop(); this.hearts = 0; this.says.push('over') }
  }
  private crowd(dt: number, me: World) {
    // a few at a time
    if (this.come.length && this.mobs.length < 14 && Math.floor(this.t * 4) !== Math.floor((this.t - dt) * 4)) {
      const k = this.come.shift()!
      for (let i = 0; i < 20; i++) { const [x, z] = k === 'boss' ? [0, 20.6] : [(this.rnd() * 2 - 1) * (HALL.w - 2.6), HALL.z + (this.rnd() * 2 - 1) * (HALL.d - 2)]; if (Math.hypot(x - me.x, z - me.z) > (k === 'boss' ? 1 : 5) && me.free(x, z, MOB[k].r)) { this.add(k, x, z); break } if (i === 19) this.come.unshift(k) }
    }
    if (!this.come.length && !this.mobs.length) { if (!this.rest) { this.rest = 2.4; this.says.push('clear') } else if ((this.rest = Math.max(0, this.rest - dt)) === 0) this.next() }
    for (const m of this.mobs) {
      if (m.born < 0.5 || (this.dazed > 0 && m.kind !== 'boss')) continue
      const at = this.blind ? { x: Math.sin(this.t * 0.4 + m.n * 1.7) * 7, z: HALL.z + Math.cos(this.t * 0.33 + m.n * 2.3) * 5 } : me
      const [dx, dz] = [at.x - m.x, at.z - m.z]
      const d = Math.hypot(dx, dz) || 1
      const { v } = MOB[m.kind]
      let [gx, gz] = [dx / d, dz / d]
      if (this.blind) m.wait = Math.max(m.wait, 0.8)
      m.wait -= dt
      let pace = v
      if (m.kind === 'spit') { if (d < 5) [gx, gz] = [-gx * 0.6 + gz * 0.6, -gz * 0.6 - gx * 0.6]; if (m.wait <= 0) { m.wait = 2.1; this.foe(m.x, m.z, Math.atan2(dx, dz)) } }
      if (m.kind === 'dash') { if (m.dash > 0) { m.dash -= dt; pace = 8.5; [gx, gz] = [Math.sin(m.yaw), Math.cos(m.yaw)] } else if (m.wait < 0.45) { pace = 0; if (m.wait <= 0) { m.wait = 2.6; m.dash = 0.55; m.yaw = Math.atan2(dx, dz) } } }
      if (m.kind === 'boss' && m.wait <= 0) { const more = m.hp < m.max / 2; m.wait = more ? 1.3 : 1.9; const n = more ? 14 : 10; for (let i = 0; i < n; i++) this.foe(m.x, m.z, (i / n) * TAU + this.t, 3.3); if (more) this.foe(m.x, m.z, Math.atan2(dx, dz), 6) }
      if (m.dash <= 0) m.yaw += turn(Math.atan2(dx, dz) - m.yaw) * Math.min(1, dt * 6)
      // not all in one heap
      for (const o of this.mobs) { if (o === m) continue; const [ox, oz] = [m.x - o.x, m.z - o.z]; const q = Math.hypot(ox, oz); const gap = m.r + o.r; if (q < gap && q > 0.001) { gx += (ox / q) * 0.9; gz += (oz / q) * 0.9 } }
      m.vx *= Math.exp(-dt * 7); m.vz *= Math.exp(-dt * 7)
      const [nx, nz] = [m.x + (gx * pace + m.vx) * dt, m.z + (gz * pace + m.vz) * dt]
      const pad = m.r * 0.8
      const stays = (z: number) => z > HALL.z - HALL.d + 0.6
      if (me.free(nx, m.z, pad)) m.x = nx; else if (me.free(m.x, m.z + Math.sign(gz || 1) * dt * pace, pad)) m.z += Math.sign(gz || 1) * dt * pace
      if (me.free(m.x, nz, pad) && stays(nz)) m.z = nz; else if (me.free(m.x + Math.sign(gx || 1) * dt * pace, m.z, pad)) m.x += Math.sign(gx || 1) * dt * pace
      if (d < m.r + 0.36 && !this.blind) this.ouch()
    }
    this.drops = this.drops.filter((h) => { h.t += dt; if (Math.hypot(h.x - me.x, h.z - me.z) < 0.8 && this.hearts < HEARTS) { this.hearts = Math.min(HEARTS, this.hearts + 1); this.says.push('heart'); return false } return h.t < 14 })
  }
  private air(dt: number, me: World) {
    const now = this.shots
    this.shots = []
    const kept = now.filter((s) => {
      s.t += dt; s.spin += dt * 9
      if (s.toy === 'foe') {
        s.x += s.vx * dt; s.z += s.vz * dt
        if (Math.hypot(s.x - me.x, s.z - me.z) < 0.42 && !this.blind) { this.ouch(); return false }
        return s.t < s.life && me.free(s.x, s.z, 0.05)
      }
      const q = s.of ?? TOYS[s.toy as ToyId]
      if (q.homing) { const m = this.near(s.x, s.z, 7); if (m) { const v = Math.hypot(s.vx, s.vz); const a = Math.atan2(s.vx, s.vz); const b = a + turn(Math.atan2(m.x - s.x, m.z - s.z) - a) * Math.min(1, dt * 6); s.vx = Math.sin(b) * v; s.vz = Math.cos(b) * v } }
      if (q.back) { if (s.t > s.life * 0.42) { const [dx, dz] = [me.x - s.x, me.z - s.z]; const d = Math.hypot(dx, dz) || 1; if (d < 0.6) return false; s.vx += ((dx / d) * q.v - s.vx) * Math.min(1, dt * 7); s.vz += ((dz / d) * q.v - s.vz) * Math.min(1, dt * 7); if (s.life < 3) { s.life += 2; s.hit = [] } } }
      if (q.grows) s.size = q.size + (s.t / s.life) * q.grows
      if (q.pull) { const slow = Math.exp(-dt * 1.4); s.vx *= slow; s.vz *= slow; for (const m of this.mobs) { const [dx, dz] = [s.x - m.x, s.z - m.z]; const d = Math.hypot(dx, dz); if (m.kind !== 'post' && m.kind !== 'boss' && d < q.pull && d > 0.2) { m.vx += (dx / d) * dt * 26; m.vz += (dz / d) * dt * 26 } } }
      s.x += s.vx * dt; s.z += s.vz * dt
      const end = () => { if (q.blast) this.boom(s.x, s.z, q.blast, q.dmg, q.color); return false }
      if (!me.free(s.x, s.z, 0.04) && !q.back && !q.grows) { if (q.pull) { s.vx = s.vz = 0 } else { if (!q.blast) this.puffs.push({ x: s.x, z: s.z, t: 0.2, r: 0.3, color: q.color }); return end() } }
      if (s.t > s.life) return end()
      if (q.pull) return true
      for (const m of this.mobs) {
        if (m.hp <= 0 || m.born < 0.5 || s.hit.includes(m.n) || Math.hypot(m.x - s.x, m.z - s.z) > m.r + s.size) continue
        if (q.blast) return end()
        s.hit.push(m.n)
        this.hurt(m, q.dmg, { x: s.x - s.vx * 0.05, z: s.z - s.vz * 0.05 }); this.says.push('hit')
        if (q.hops) { const o = this.near(s.x, s.z, 7, s.hit); if (!o || !--s.hops) return false; const a = Math.atan2(o.x - s.x, o.z - s.z); s.vx = Math.sin(a) * q.v; s.vz = Math.cos(a) * q.v; s.life = s.t + 1; break }
        if (!q.through) { this.puffs.push({ x: s.x, z: s.z, t: 0.2, r: 0.3, color: q.color }); return false }
      }
      return true
    })
    this.shots = [...kept, ...this.shots].slice(-260)
  }
}
