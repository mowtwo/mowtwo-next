import type { L } from '../i18n/types.ts'
import type { Block } from './game.ts'

/**
 * Roads where a look is an invitation. You drive about; whoever meets your eye from the other lane
 * wants two laps. In between, people you hardly know ring up and want things.
 */
type P = [x: number, z: number]
export const LAND: [number, number] = [86, 64]
export const WIDE = 5
const RING: P[] = [[-62, 0], [-60, -32], [-36, -47], [0, -38], [30, -49], [60, -34], [66, 0], [58, 32], [28, 48], [0, 38], [-30, 49], [-59, 32]]
const HOUR: P[] = [[0, -38], [18, -31], [27, -14], [14, 0], [27, 14], [18, 31], [0, 38], [-18, 31], [-27, 14], [-14, 0], [-27, -14], [-18, -31]]
/** a closed curve through the points, about a metre and a half a step */
function curve(pts: P[]): P[] {
  const out: P[] = []
  pts.forEach((p1, i) => {
    const [p0, p2, p3] = [pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length], pts[(i + 2) % pts.length]]
    const n = Math.max(4, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 1.5))
    for (let k = 0; k < n; k++) {
      const t = k / n
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
    }
  })
  return out
}
export const COURSES: P[][] = [curve(RING), curve(HOUR)]
export const LAPS = 2
/** how far off the middle of the nearest road */
export const offRoad = (x: number, z: number) => { let d = Infinity; for (const c of COURSES) for (let i = 0; i < c.length; i += 2) d = Math.min(d, Math.hypot(c[i][0] - x, c[i][1] - z)); return d }

export const CARS = ['granny', 'panda', 'van', 'stone', 'kart', 'when'] as const
export type CarId = (typeof CARS)[number]
/** top speed, pull, how sharply it turns; how high you sit in it */
export const CAR: Record<CarId, { name: L; top: number; acc: number; turn: number; seat: number }> = {
  granny: { name: { en: 'The pensioner’s box on wheels', zh: '老头乐' }, top: 17, acc: 9, turn: 2.2, seat: 1.1 },
  panda: { name: { en: 'The black and white tofu car', zh: '送豆腐的黑白车' }, top: 18, acc: 9.5, turn: 2.5, seat: 0.72 },
  van: { name: { en: 'The god of the mountain (a van)', zh: '秋名山神车（面包车）' }, top: 19, acc: 9, turn: 2.1, seat: 1.25 },
  stone: { name: { en: 'The stone car. Runs on feet', zh: '用脚开的石头车' }, top: 16.5, acc: 14, turn: 2.3, seat: 0.75 },
  kart: { name: { en: 'The kart with a cap on', zh: '戴帽子的卡丁车' }, top: 17.5, acc: 12, turn: 2.8, seat: 0.4 },
  when: { name: { en: 'The silver car from another year', zh: '从别的年份开来的银色车' }, top: 20.5, acc: 8, turn: 2, seat: 0.7 },
}
export type RacerId = 'panda' | 'van' | 'stone' | 'kart' | 'when'
export const RACERS: { id: RacerId; course: number; skill: number; name: L; meet: L; lost: L; won: L }[] = [
  { id: 'stone', course: 1, skill: 0.72, name: { en: 'The man from the stone age', zh: '石器时代来的大叔' }, meet: { en: 'YABBA— you looked at me!', zh: '呀吧——你看我了！' }, lost: { en: 'My feet! My poor feet!', zh: '我的脚！我可怜的脚！' }, won: { en: 'No petrol. No problem', zh: '不烧油，不堵车' } },
  { id: 'kart', course: 1, skill: 0.77, name: { en: 'The plumber on his day off', zh: '休假的水管工' }, meet: { en: 'Here we goooo!', zh: '出发喽——！' }, lost: { en: 'Who left a banana there?!', zh: '谁在那儿放的香蕉皮？！' }, won: { en: 'Blue shell next time, eh?', zh: '下次记得带蓝龟壳' } },
  { id: 'panda', course: 0, skill: 0.8, name: { en: 'The boy who delivers tofu', zh: '送豆腐的少年' }, meet: { en: '…There is a cup of water in here. Do not make me spill it', zh: '……我车里有杯水，别让它洒了' }, lost: { en: 'It spilled. Dad will know', zh: '水洒了。我爸会知道的' }, won: { en: 'Is it over? I was half asleep', zh: '结束了？我刚才在打瞌睡' } },
  { id: 'when', course: 0, skill: 0.83, name: { en: 'The professor who is late, or early', zh: '迟到了（或者早到了）的博士' }, meet: { en: 'When this thing hits eighty-eight, you will see something!', zh: '等它开到八十八，你会看到大场面！' }, lost: { en: 'I knew. I have already seen this race', zh: '我知道会输。这场我看过了' }, won: { en: 'I won this one yesterday', zh: '这场我昨天就赢了' } },
  { id: 'van', course: 0, skill: 0.86, name: { en: 'The van driver nobody has ever passed', zh: '没人超过他车的面包车师傅' }, meet: { en: 'I have nine passengers and a fridge in here. Shall we?', zh: '我车上九个人一台冰箱。来？' }, lost: { en: 'The fridge was the problem', zh: '都怪那台冰箱' }, won: { en: 'Mind the drain. That is the trick', zh: '过弯压排水沟，懂吧' } },
]
/** where people want you to go */
export const PLACES: Record<string, { x: number; z: number; name: L }> = {
  bowl: { x: 43, z: 0, name: { en: 'Bowling alley', zh: '保龄球馆' } }, tofu: { x: -44, z: -4, name: { en: 'Tofu shop', zh: '豆腐店' } }, fountain: { x: 0, z: -9, name: { en: 'Fountain', zh: '喷泉' } }, light: { x: 76, z: -14, name: { en: 'Lighthouse', zh: '灯塔' } }, cave: { x: -72, z: 40, name: { en: 'Stone house', zh: '石头屋' } }, wash: { x: 44, z: -24, name: { en: 'Car wash', zh: '洗车店' } }, shrine: { x: -46, z: -56, name: { en: 'Mountain shrine', zh: '山顶神社' } }, noodle: { x: 0, z: 23, name: { en: 'Noodle stall', zh: '面馆' } },
}
export type Call = { from: L; say: L; to: keyof typeof PLACES; secs: number; done: L }
export const CALLS: Call[] = [
  { from: { en: 'Your cousin', zh: '你表哥' }, say: { en: 'COUSIN! Let us go bowling!', zh: '老表！走，打保龄球去！' }, to: 'bowl', secs: 60, done: { en: 'He is not here. He is ringing you again.', zh: '他没来。他又在给你打电话了。' } },
  { from: { en: 'Unknown number', zh: '未知号码' }, say: { en: 'Go to the lighthouse. Flash your lights once. Ask nothing.', zh: '去灯塔，闪一下车灯，什么都别问。' }, to: 'light', secs: 70, done: { en: 'Somebody flashes back. You both drive off, none the wiser.', zh: '对面也闪了一下。你们各自开走，谁也不知道为什么。' } },
  { from: { en: 'A goose', zh: '一只鹅' }, say: { en: 'Honk.', zh: '嘎。' }, to: 'fountain', secs: 60, done: { en: 'The goose gets in, thinks it over, and gets out.', zh: '鹅上了车，想了想，又下去了。' } },
  { from: { en: 'Mum', zh: '你妈' }, say: { en: 'Since you are out, bring a block of tofu.', zh: '既然你在外面，顺便带块豆腐回来。' }, to: 'tofu', secs: 60, done: { en: 'They only have soft. She meant firm.', zh: '只剩嫩豆腐了，她要的是老豆腐。' } },
  { from: { en: 'The boss', zh: '老大' }, say: { en: 'There is a car at the wash. Do not look in the boot.', zh: '洗车店有辆车。别看后备箱。' }, to: 'wash', secs: 60, done: { en: 'You look in the boot. It is full of car shampoo.', zh: '你看了后备箱，里面全是洗车液。' } },
  { from: { en: 'Yourself', zh: '你自己' }, say: { en: 'Listen, I have no time. Go to the stone house. You left the stove on.', zh: '听着，我时间不多。快去石头屋，你炉子没关。' }, to: 'cave', secs: 75, done: { en: 'There is no stove. It has not been invented.', zh: '没有炉子。炉子还没被发明出来。' } },
  { from: { en: 'Noodle stall', zh: '面馆老板' }, say: { en: 'Your order has been ready since 2019.', zh: '您 2019 年点的面好了，再不来就坨了。' }, to: 'noodle', secs: 60, done: { en: 'It has gone soft. You eat it anyway.', zh: '已经坨了。你还是吃完了。' } },
  { from: { en: 'Navigation', zh: '导航' }, say: { en: 'Make a U-turn. Then climb the mountain.', zh: '前方请掉头，然后上山。' }, to: 'shrine', secs: 75, done: { en: 'You have arrived. Navigation has ended. It does not say where.', zh: '您已到达目的地附近，导航结束。至于是哪儿，它没说。' } },
]
const box = (x: number, z: number, w: number, d: number): Block => ({ x, z, w, d })
/** what stands about: houses first, then trees, all of it off the road */
export const HOUSES: { x: number; z: number; w: number; d: number; h: number; kind: 'tower' | 'shop' | 'bowl' | 'tofu' | 'wash' | 'cave' | 'garage' | 'noodle' }[] = [
  { x: 0, z: -22, w: 9, d: 7, h: 13, kind: 'tower' }, { x: -10, z: -21, w: 5, d: 6, h: 8, kind: 'tower' }, { x: 10, z: -21, w: 5, d: 6, h: 10, kind: 'tower' }, { x: 0, z: 17, w: 8, d: 4.4, h: 3.4, kind: 'noodle' }, { x: -10, z: 21, w: 5, d: 6, h: 7, kind: 'tower' }, { x: 10, z: 21, w: 5, d: 6, h: 9, kind: 'tower' },
  { x: 43, z: 6.5, w: 13, d: 7, h: 4.4, kind: 'bowl' }, { x: 44, z: -17.5, w: 9, d: 5, h: 3.6, kind: 'wash' }, { x: -44, z: 2, w: 8, d: 6, h: 3.8, kind: 'tofu' }, { x: -43, z: 17, w: 9, d: 6, h: 3.6, kind: 'garage' }, { x: -76, z: 46, w: 7, d: 6, h: 4, kind: 'cave' }, { x: 44, z: 24, w: 6, d: 6, h: 6, kind: 'shop' }, { x: -42, z: -22, w: 7, d: 5, h: 4.6, kind: 'shop' },
]
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 24634.63; return v - Math.floor(v) }
export const TREES: { x: number; z: number; s: number; kind: 'pink' | 'pine' | 'palm' | 'round' }[] = (() => {
  const out: ReturnType<typeof make>[] = []
  const make = (x: number, z: number, i: number) => ({ x, z, s: 0.85 + rnd(i * 3.3) * 0.5, kind: (x > 34 ? 'palm' : z < -20 ? 'pink' : x < -34 ? 'pine' : 'round') as 'pink' | 'pine' | 'palm' | 'round' })
  for (let i = 0; i < 420 && out.length < 92; i++) {
    const [x, z] = [(rnd(i) - 0.5) * 2 * (LAND[0] - 3), (rnd(i + 0.37) - 0.5) * 2 * (LAND[1] - 3)]
    if (offRoad(x, z) < WIDE + 3 || out.some((t) => Math.hypot(t.x - x, t.z - z) < 5) || HOUSES.some((h) => Math.abs(h.x - x) < h.w / 2 + 3 && Math.abs(h.z - z) < h.d / 2 + 5) || Object.values(PLACES).some((p) => Math.hypot(p.x - x, p.z - z) < 7) || Math.hypot(x, z) < 8 || Math.hypot(x + 52, z - 10) < 7) continue
    out.push(make(x, z, i))
  }
  return out
})()
export const RACE_BLOCKS: Block[] = [...HOUSES.map((h) => box(h.x, h.z, h.w, h.d)), ...TREES.map((t) => ({ x: t.x, z: t.z, r: 0.45 })), { x: 0, z: 0, r: 3 }, { x: 80, z: -14, r: 1.9 }, { x: -46, z: -61, w: 6, d: 2 }]

export type Racer = { id: RacerId; x: number; z: number; yaw: number; v: number; /** place along its course */ at: number; dir: 1 | -1; cool: number }
export type RaceNews = 'meet' | 'tick' | 'go' | 'bump' | 'lap' | 'won' | 'lost' | 'ring' | 'arrived' | 'late' | 'boost'
const LANE = 2.1
const TAU = Math.PI * 2
const turnTo = (from: number, to: number) => { const d = (to - from) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d }
export class Race {
  x = -62
  z = 12
  yaw = Math.PI
  vx = 0
  vz = 0
  car: CarId = 'granny'
  /** 0 … 1; sliding fills it */
  nitro = 0.4
  /** which gear your own car is in: a share of what it could do */
  tune = 1
  slide = false
  fast = false
  racers: Racer[] = RACERS.map((r, i) => ({ id: r.id, x: 0, z: 0, yaw: 0, v: 7, at: COURSES[r.course].length * (0.24 + i * 0.17), dir: -1, cool: 0 }))
  mode: 'free' | 'meet' | 'count' | 'race' | 'end' = 'free'
  t = 0
  rival: Racer | null = null
  /** how far round each of you is, in steps of the course */
  mine = 0
  theirs = 0
  time = 0
  won = false
  /** races won so far, so that a look is only a look */
  beaten = new Set<string>()
  call: Call | null = null
  /** answered, and on your way */
  job: { call: Call; left: number } | null = null
  quiet = 22
  private heard: number[] = []
  private roll: () => number
  constructor(roll: () => number = Math.random) { this.roll = roll; for (const r of this.racers) this.put(r) }
  get speed() { return this.vx * Math.sin(this.yaw) + this.vz * Math.cos(this.yaw) }
  get course() { return COURSES[this.rival ? RACERS.find((r) => r.id === this.rival!.id)!.course : 0] }
  private put(r: Racer) {
    const c = COURSES[RACERS.find((q) => q.id === r.id)!.course]
    const n = c.length
    const i = ((Math.floor(r.at) % n) + n) % n
    const [a, b, k] = [c[i], c[(i + 1) % n], r.at - Math.floor(r.at)]
    const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]) + (r.dir < 0 ? Math.PI : 0)
    r.yaw += turnTo(r.yaw, yaw) * 0.25
    // on the right-hand side of the road, whichever way it is going
    r.x = a[0] + (b[0] - a[0]) * k - Math.cos(yaw) * LANE
    r.z = a[1] + (b[1] - a[1]) * k + Math.sin(yaw) * LANE
  }
  challenge(r: Racer) { Object.assign(this, { mode: 'meet', t: 0, rival: r, call: null }) }
  /** on the line, side by side */
  private line() {
    const c = this.course
    const r = this.rival!
    const yaw = Math.atan2(c[1][0] - c[0][0], c[1][1] - c[0][1])
    Object.assign(this, { x: c[0][0] + Math.cos(yaw) * LANE, z: c[0][1] - Math.sin(yaw) * LANE, yaw, vx: 0, vz: 0, mine: 0, theirs: 0, time: 0, nitro: Math.max(0.4, this.nitro) })
    Object.assign(r, { at: 0, dir: 1, v: 0, yaw })
    this.put(r)
  }
  /** back to cruising; whoever you raced goes on their way */
  leave() {
    if (this.rival) Object.assign(this.rival, { dir: -1, v: 7, cool: this.won ? 0 : 25, at: this.rival.at + 12 })
    Object.assign(this, { mode: 'free', rival: null, t: 0 })
    this.quiet = Math.max(this.quiet, 12)
  }
  answer(yes: boolean) {
    if (!this.call) return
    this.job = yes ? { call: this.call, left: this.call.secs } : null
    this.call = null
    this.quiet = yes ? 30 : 45
  }
  /** back on the road, pointing the right way */
  rescue() {
    let [best, c, k] = [Infinity, COURSES[0], 0]
    for (const q of this.mode === 'race' ? [this.course] : COURSES) q.forEach((p, i) => { const d = Math.hypot(p[0] - this.x, p[1] - this.z); if (d < best) [best, c, k] = [d, q, i] })
    if (this.mode === 'race') k = ((Math.floor(this.mine) % c.length) + c.length) % c.length
    const q = c[(k + 1) % c.length]
    Object.assign(this, { x: c[k][0], z: c[k][1], yaw: Math.atan2(q[0] - c[k][0], q[1] - c[k][1]), vx: 0, vz: 0 })
  }
  step(dt: number, gas: number, steer: number, slide: boolean, fast: boolean): RaceNews[] {
    const news: RaceNews[] = []
    this.t += dt
    if (this.mode === 'meet' && this.t > 2) { this.mode = 'count'; this.t = 0; this.line(); news.push('tick') }
    if (this.mode === 'count') {
      if (Math.floor(this.t) !== Math.floor(this.t - dt) && this.t < 3 && this.t > 0.5) news.push('tick')
      if (this.t >= 3) { this.mode = 'race'; this.t = 0; news.push('go') }
    }
    const still = this.mode === 'meet' || this.mode === 'count' || this.mode === 'end'
    this.drive(dt, still ? 0 : gas, still ? 0 : steer, slide && !still, fast && !still, still, news)
    for (const r of this.racers) this.cruise(r, dt, news)
    if (this.mode === 'race') this.judge(dt, news)
    if (this.mode === 'free') this.phone(dt, news)
    return news
  }
  private drive(dt: number, gas: number, steer: number, slide: boolean, fast: boolean, still: boolean, news: RaceNews[]) {
    const c = CAR[this.car]
    const [fx, fz] = [Math.sin(this.yaw), Math.cos(this.yaw)]
    let f = this.vx * fx + this.vz * fz
    let s = -this.vx * fz + this.vz * fx
    const road = offRoad(this.x, this.z) < WIDE + 0.4
    const go = fast && this.nitro > 0.01 && gas > 0
    if (go && !this.fast) news.push('boost')
    this.fast = go
    this.nitro = Math.max(0, Math.min(1, this.nitro - (go ? dt * 0.38 : 0) + (slide && Math.abs(s) > 1.5 && road ? dt * 0.34 : 0) + (this.mode === 'race' ? dt * 0.012 : 0)))
    const top = c.top * this.tune * (road ? 1 : 0.52) * (go ? 1.32 : 1)
    if (gas > 0) f += c.acc * (go ? 1.7 : 1) * gas * Math.max(-1.2, 1 - f / top) * dt
    else if (gas < 0) f = f > 0.5 ? f - 24 * dt : Math.max(-6, f - 8 * dt)
    if (!gas || still) f *= Math.exp(-dt * (still ? 4 : 0.9))
    this.slide = slide && f > 5
    const bite = Math.min(1, Math.abs(f) / 6) * (1 - 0.32 * Math.min(1, Math.abs(f) / c.top)) * Math.sign(f || 1)
    this.yaw -= steer * c.turn * bite * (this.slide ? 1.4 : 1) * dt
    s *= Math.exp(-dt * (this.slide ? 1.9 : 8))
    // the speed stays where it was pointing for a moment; that is what a slide is
    ;[this.vx, this.vz] = [fx * f - fz * s, fz * f + fx * s]
    let [x, z] = [this.x + this.vx * dt, this.z + this.vz * dt]
    const push = (nx: number, nz: number, by: number) => { x += nx * by; z += nz * by; const v = this.vx * nx + this.vz * nz; if (v < 0) { if (v < -5) news.push('bump'); this.vx -= nx * v * 1.3; this.vz -= nz * v * 1.3 } }
    const R = 1.15
    for (const b of RACE_BLOCKS) {
      if (Math.abs(b.x - x) > 12 || Math.abs(b.z - z) > 12) continue
      const [qx, qz] = 'r' in b ? [b.x, b.z] : [Math.max(b.x - b.w / 2, Math.min(b.x + b.w / 2, x)), Math.max(b.z - b.d / 2, Math.min(b.z + b.d / 2, z))]
      const [d, r] = [Math.hypot(x - qx, z - qz), R + ('r' in b ? b.r : 0)]
      if (d < r && d > 0.001) push((x - qx) / d, (z - qz) / d, r - d)
    }
    for (const r of this.racers) { const d = Math.hypot(x - r.x, z - r.z); if (d < 2.3 && d > 0.001) { push((x - r.x) / d, (z - r.z) / d, 2.3 - d); r.v *= 0.94 } }
    if (Math.abs(x) > LAND[0] - 1.5) push(-Math.sign(x), 0, Math.abs(x) - LAND[0] + 1.5)
    if (Math.abs(z) > LAND[1] - 1.5) push(0, -Math.sign(z), Math.abs(z) - LAND[1] + 1.5)
    this.x = x
    this.z = z
  }
  private cruise(r: Racer, dt: number, news: RaceNews[]) {
    const who = RACERS.find((q) => q.id === r.id)!
    const c = COURSES[who.course]
    r.cool = Math.max(0, r.cool - dt)
    const mine = r === this.rival
    if (mine && this.mode === 'race') {
      // slower for a bend, a little faster when you are ahead, a little slower when you are not
      const [a, b] = [c[(Math.floor(r.at) + 4) % c.length], c[(Math.floor(r.at) + 9) % c.length]]
      const bend = Math.abs(turnTo(r.yaw, Math.atan2(b[0] - a[0], b[1] - a[1])))
      const want = 17.6 * who.skill * (1 - Math.min(0.3, bend * 0.32)) * (1 + Math.max(-0.12, Math.min(0.06, (this.mine - this.theirs) * 0.003)))
      r.v += (want - r.v) * Math.min(1, dt * 0.9)
    } else if (mine) r.v *= Math.exp(-dt * 4)
    else {
      // they wait rather than drive through you
      const [dx, dz] = [this.x - r.x, this.z - r.z]
      const ahead = Math.hypot(dx, dz) < 6 && dx * Math.sin(r.yaw) + dz * Math.cos(r.yaw) > 0
      r.v += ((ahead ? 0 : 7.5) - r.v) * Math.min(1, dt * 2)
    }
    r.at += (r.dir * r.v * dt) / 1.5
    this.put(r)
    if (mine && this.mode === 'race') this.theirs = r.at
    if (this.mode === 'free' && !this.beaten.has(r.id) && !r.cool && !this.job && Math.abs(this.speed) > 2) {
      const [dx, dz] = [r.x - this.x, r.z - this.z]
      const d = Math.hypot(dx, dz)
      if (d < 13 && d > 3 && (dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw)) / d > 0.86 && -(dx * Math.sin(r.yaw) + dz * Math.cos(r.yaw)) / d > 0.86) { this.challenge(r); news.push('meet') }
    }
  }
  private judge(dt: number, news: RaceNews[]) {
    this.time += dt
    const c = this.course
    const n = c.length
    const was = Math.floor(this.mine / n)
    // the nearest step just ahead of or behind the last one: no short cuts
    let [best, at] = [WIDE + 7, this.mine]
    for (let k = -4; k < 14; k++) { const i = Math.floor(this.mine) + k; const p = c[((i % n) + n) % n]; const d = Math.hypot(p[0] - this.x, p[1] - this.z); if (d < best) [best, at] = [d, i] }
    this.mine = at
    if (Math.floor(this.mine / n) > was && this.mine < n * LAPS) news.push('lap')
    const [me, them] = [this.mine >= n * LAPS, this.theirs >= n * LAPS]
    if (me || them) {
      this.won = me
      this.mode = 'end'
      this.t = 0
      if (me) this.beaten.add(this.rival!.id)
      news.push(me ? 'won' : 'lost')
    }
  }
  private phone(dt: number, news: RaceNews[]) {
    if (this.job) {
      const p = PLACES[this.job.call.to]
      this.job.left -= dt
      if (Math.hypot(this.x - p.x, this.z - p.z) < 7) { news.push('arrived'); this.quiet = 35 } else if (this.job.left <= 0) { news.push('late'); this.job = null; this.quiet = 40 }
      return
    }
    if (Math.abs(this.speed) > 4 || this.call) this.quiet -= dt
    if (this.quiet > 0) return
    // nobody picked up
    if (this.call) { this.call = null; this.quiet = 40; return }
    if (this.heard.length >= CALLS.length) this.heard = this.heard.slice(-1)
    const left = CALLS.map((_, i) => i).filter((i) => !this.heard.includes(i))
    const i = left[Math.floor(this.roll() * left.length) % left.length]
    this.heard.push(i)
    this.call = CALLS[i]
    this.quiet = 12
    news.push('ring')
  }
}
