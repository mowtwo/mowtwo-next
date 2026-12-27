import type { L } from '../i18n/types.ts'
import type { Block } from './game.ts'
import { type Aid, NO_AID } from './ridealong.ts'
import { AVENUES, type Cab, cabs, COINS, offStreet, REACH, rolls, STREETS, strolls, TOWN_BLOCKS, type Walker, walkers } from './town.ts'
import { along, COURSE_OF, stepAt, type Track, TRACKS } from './tracks.ts'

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
/** how far off the middle of the nearest road */
export const offRoad = (x: number, z: number) => { let d = offStreet(x, z); if (z < 72) for (const c of COURSES) for (let i = 0; i < c.length; i += 2) d = Math.min(d, Math.hypot(c[i][0] - x, c[i][1] - z)); return d }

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
/** what giving up costs, by course; and how long you sit out if you have not got it */
export const FORFEIT = [16, 12, 20]
export const BAR = 3 * 60_000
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
export const RACE_BLOCKS: Block[] = [...HOUSES.map((h) => box(h.x, h.z, h.w, h.d)), ...TREES.map((t) => ({ x: t.x, z: t.z, r: 0.45 })), { x: 0, z: 0, r: 3 }, { x: 80, z: -14, r: 1.9 }, { x: -46, z: -61, w: 6, d: 2 }, ...TOWN_BLOCKS]

export type Racer = { id: RacerId; x: number; z: number; yaw: number; v: number; /** place along its course */ at: number; dir: 1 | -1; cool: number; y: number; tilt: number }
export type RaceNews = 'meet' | 'tick' | 'go' | 'bump' | 'lap' | 'won' | 'lost' | 'ring' | 'arrived' | 'late' | 'boost' | 'hop' | 'pal' | 'coin' | 'quit'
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
  racers: Racer[] = RACERS.map((r, i) => ({ id: r.id, x: 0, z: 0, yaw: 0, v: 7, at: COURSES[r.course].length * (0.24 + i * 0.17), dir: -1, cool: 0, y: 0, tilt: 0 }))
  mode: 'free' | 'meet' | 'count' | 'race' | 'end' = 'free'
  t = 0
  rival: Racer | null = null
  /** how far round each of you is, in steps of the course */
  mine = 0
  theirs = 0
  time = 0
  won = false
  /** nothing here but this road, for as long as the two of you are at it */
  track: Track | null = null
  /** how high the road is, and how it slopes, where you are */
  y = 0
  tilt = 0
  private back: [number, number, number] = [0, 0, 0]
  /** got out: the car stays where it is, and the town goes on without it */
  afoot = false
  cabs: Cab[] = cabs()
  folk: Walker[] = walkers()
  /** what the one in the passenger seat does by itself, and what it has just done */
  aid = NO_AID
  pal: Aid | null = null
  /** seconds until it can do that again */
  rest = 0
  /** what has been picked up off the street since the page was opened */
  got = new Set<number>()
  /** no racing until then, by the clock on the wall */
  barred = 0
  /** seconds left of a push from it, how strong; and of the other one being held up */
  push = 0
  held = 0
  /** it takes the next knocks for you */
  guard = 0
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
  get next() { return TRACKS[COURSE_OF[this.rival?.id ?? 'panda']] }
  private put(r: Racer) {
    if (this.track && r === this.rival) {
      const p = along(this.track, r.at)
      r.yaw += turnTo(r.yaw, p.yaw) * 0.25
      Object.assign(r, { x: p.x - Math.cos(p.yaw) * LANE, z: p.z + Math.sin(p.yaw) * LANE, y: p.y, tilt: p.tilt })
      return
    }
    Object.assign(r, { y: 0, tilt: 0 })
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
  private before = 0
  challenge(r: Racer) { this.before = r.at; this.won = false; Object.assign(this, { mode: 'meet', t: 0, rival: r, call: null }) }
  /** the town is cleared away; on the line, side by side */
  private line() {
    this.back = [this.x, this.z, this.yaw]
    const t = (this.track = this.next)
    const p = along(t, 0)
    Object.assign(this, { x: p.x + Math.cos(p.yaw) * LANE, z: p.z - Math.sin(p.yaw) * LANE, y: p.y, yaw: p.yaw, vx: 0, vz: 0, mine: 0, theirs: 0, lap: 0, time: 0, push: 0, held: 0, guard: 0, nitro: Math.max(0.4, this.nitro) })
    Object.assign(this.rival!, { at: 0, dir: 1, v: 0, yaw: p.yaw })
    this.put(this.rival!)
  }
  /** back to cruising where you were stopped; whoever you raced goes on their way */
  leave() {
    const r = this.rival
    if (this.track) { const [x, z, yaw] = this.back; Object.assign(this, { track: null, x, z, yaw, vx: 0, vz: 0, y: 0, tilt: 0 }) }
    if (r) { const c = COURSES[RACERS.find((q) => q.id === r.id)!.course]; Object.assign(r, { dir: -1, v: 7, cool: this.won ? 0 : 25, at: this.before + c.length * 0.12 }); this.put(r) }
    Object.assign(this, { mode: 'free', rival: null, t: 0, push: 0, held: 0, guard: 0 })
    this.quiet = Math.max(this.quiet, 12)
  }
  /** in the middle of it, one way or another */
  get racing() { return this.mode === 'count' || this.mode === 'race' }
  /** given up: it counts as lost, and the other one is owed something */
  quit(): boolean {
    if (!this.racing) return false
    Object.assign(this, { won: false, mode: 'end', t: 0 })
    return true
  }
  /** whoever is in the passenger seat */
  board(pal: Aid | null) { this.pal = pal; this.aid = pal?.aid ?? NO_AID }
  /** and what they can do; false if not yet */
  trick(): boolean {
    if (!this.pal || this.rest > 0 || !(this.mode === 'race' || this.mode === 'free')) return false
    const k = this.pal.trick
    if (k === 'dash') this.push = 2.2
    if (k === 'lift') this.nitro = Math.min(1, this.nitro + 0.7)
    // nobody to hold up when you are only driving about
    if (k === 'web') { if (this.track) this.held = 3; else this.push = 1.2 }
    if (k === 'shell') { this.guard = 6; this.push = 0.8 }
    if (k === 'blaze') { this.push = 1.5; if (this.track) this.held = 1.3 }
    this.rest = this.pal.rest
    return true
  }
  private pick(x: number, z: number, news: RaceNews[]) { COINS.forEach((c, i) => { if (!this.got.has(i) && Math.hypot(c[0] - x, c[1] - z) < 2) { this.got.add(i); news.push('coin') } }) }
  /** the same two, the same road, from the start */
  again() { const r = this.rival; if (!r) return; this.leave(); this.challenge(r) }
  answer(yes: boolean) {
    if (!this.call) return
    this.job = yes ? { call: this.call, left: this.call.secs } : null
    this.call = null
    this.quiet = yes ? 30 : 45
  }
  /** back on the road, pointing the right way */
  rescue() {
    if (this.track) { const p = along(this.track, this.mine); return void Object.assign(this, { x: p.x, z: p.z, yaw: p.yaw, vx: 0, vz: 0 }) }
    // in town the nearest street, along it; else the nearest bit of the two loops
    if (this.z > 78) { const [x, z] = streetAt(this.x, this.z); return void Object.assign(this, { x, z, yaw: Math.abs(x - this.x) > Math.abs(z - this.z) ? 0 : Math.PI / 2, vx: 0, vz: 0 }) }
    let [best, c, k] = [Infinity, COURSES[0], 0]
    for (const q of COURSES) q.forEach((p, i) => { const d = Math.hypot(p[0] - this.x, p[1] - this.z); if (d < best) [best, c, k] = [d, q, i] })
    const q = c[(k + 1) % c.length]
    Object.assign(this, { x: c[k][0], z: c[k][1], yaw: Math.atan2(q[0] - c[k][0], q[1] - c[k][1]), vx: 0, vz: 0 })
  }
  /** the town without you at the wheel */
  idle(dt: number, x: number, z: number): RaceNews[] {
    const news: RaceNews[] = []
    this.rest = Math.max(0, this.rest - dt)
    this.pick(x, z, news)
    Object.assign(this, { vx: 0, vz: 0, call: null, slide: false, fast: false })
    rolls(this.cabs, dt, { x, z })
    strolls(this.folk, dt, { x: 0, z: 0, v: 0 })
    for (const r of this.racers) this.cruise(r, dt, [], x, z)
    return news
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
    ;[this.push, this.held, this.guard] = [this.push, this.held, this.guard].map((v) => Math.max(0, v - dt)) as [number, number, number]
    if (this.mode === 'race' || this.mode === 'free') this.rest = Math.max(0, this.rest - dt)
    if (this.track) this.cruise(this.rival!, dt, news)
    else {
      this.pick(this.x, this.z, news)
      for (const r of this.racers) this.cruise(r, dt, news)
      rolls(this.cabs, dt, this)
      if (strolls(this.folk, dt, { x: this.x, z: this.z, v: Math.abs(this.speed) })) news.push('hop')
    }
    if (this.mode === 'race') this.judge(dt, news)
    if (this.mode === 'free') this.phone(dt, news)
    return news
  }
  private drive(dt: number, gas: number, steer: number, slide: boolean, fast: boolean, still: boolean, news: RaceNews[]) {
    const c = CAR[this.car]
    const [fx, fz] = [Math.sin(this.yaw), Math.cos(this.yaw)]
    let f = this.vx * fx + this.vz * fz
    let s = -this.vx * fz + this.vz * fx
    const road = !!this.track || offRoad(this.x, this.z) < WIDE + 0.4
    const go = fast && this.nitro > 0.01 && gas > 0
    if (go && !this.fast) news.push('boost')
    this.fast = go
    this.nitro = Math.max(0, Math.min(1, this.nitro - (go ? dt * 0.38 : 0) + (slide && Math.abs(s) > 1.5 && road ? dt * 0.34 * this.aid.fill : 0) + (this.mode === 'race' ? dt * 0.012 : 0)))
    const top = c.top * this.tune * this.aid.top * (road ? 1 : 0.52) * (go ? 1.32 : 1) * (this.push > 0 ? 1.28 : 1)
    if (gas > 0) f += c.acc * (go || this.push > 0 ? 1.7 : 1) * gas * Math.max(-1.2, 1 - f / top) * dt
    else if (gas < 0) f = f > 0.5 ? f - 24 * dt : Math.max(-6, f - 8 * dt)
    if (!gas || still) f *= Math.exp(-dt * (still ? 4 : 0.9))
    this.slide = slide && f > 5
    const bite = Math.min(1, Math.abs(f) / 6) * (1 - 0.32 * Math.min(1, Math.abs(f) / c.top)) * Math.sign(f || 1)
    this.yaw -= steer * c.turn * this.aid.turn * bite * (this.slide ? 1.4 : 1) * dt
    s *= Math.exp(-dt * (this.slide ? 1.9 : 8 * this.aid.grip))
    // the speed stays where it was pointing for a moment; that is what a slide is
    ;[this.vx, this.vz] = [fx * f - fz * s, fz * f + fx * s]
    let [x, z] = [this.x + this.vx * dt, this.z + this.vz * dt]
    const push = (nx: number, nz: number, by: number) => { x += nx * by; z += nz * by; const v = this.vx * nx + this.vz * nz; if (v < 0) { const k = this.guard > 0 ? 1 : 1.3; if (v < -5) news.push('bump'); this.vx -= nx * v * k; this.vz -= nz * v * k } }
    const R = 1.15
    if (this.track) {
      // a rail either side: along the road is the only way there is
      const t = this.track
      this.mine = this.place(x, z)
      const p = along(t, this.mine)
      const [nx, nz] = [Math.cos(p.yaw), -Math.sin(p.yaw)]
      const o = (x - p.x) * nx + (z - p.z) * nz
      const room = t.wide - R
      if (Math.abs(o) > room) push(-Math.sign(o) * nx, -Math.sign(o) * nz, Math.abs(o) - room)
      const f = this.rival!
      const d = Math.hypot(x - f.x, z - f.z)
      if (d < 2.3 && d > 0.001 && Math.abs(f.y - p.y) < 3) { push((x - f.x) / d, (z - f.z) / d, 2.3 - d); if (!this.guard) f.v *= 0.96; else f.v *= 0.9 }
      Object.assign(this, { x, z, y: p.y, tilt: p.tilt })
      return
    }
    for (const b of RACE_BLOCKS) {
      const reach = 'r' in b ? b.r + 2 : Math.max(b.w, b.d) / 2 + 2
      if (Math.abs(b.x - x) > reach || Math.abs(b.z - z) > reach) continue
      const [qx, qz] = 'r' in b ? [b.x, b.z] : [Math.max(b.x - b.w / 2, Math.min(b.x + b.w / 2, x)), Math.max(b.z - b.d / 2, Math.min(b.z + b.d / 2, z))]
      const [d, r] = [Math.hypot(x - qx, z - qz), R + ('r' in b ? b.r : 0)]
      if (d < r && d > 0.001) push((x - qx) / d, (z - qz) / d, r - d)
    }
    for (const r of this.racers) { const d = Math.hypot(x - r.x, z - r.z); if (d < 2.3 && d > 0.001) { push((x - r.x) / d, (z - r.z) / d, 2.3 - d); r.v *= 0.94 } }
    for (const r of this.cabs) { const d = Math.hypot(x - r.x, z - r.z); if (d < 2.4 && d > 0.001) { push((x - r.x) / d, (z - r.z) / d, 2.4 - d); r.v = 0; if (!r.cross) { r.cross = 2.5; news.push('bump') } } }
    // the edge of the land: wide in town, narrower up by the loops
    const [o, w] = [REACH.old, REACH.town]
    const edge = (z > w.z0 ? w.x : o.x) - 1.5
    if (Math.abs(x) > edge) { if (z > w.z0 && z - w.z0 < 3 && Math.abs(x) < w.x - 1.5) push(0, 1, 0.1); else push(-Math.sign(x), 0, Math.abs(x) - edge) }
    if (z < o.z0 + 1.5) push(0, 1, o.z0 + 1.5 - z)
    if (z > w.z1 - 1.5) push(0, -1, z - w.z1 + 1.5)
    if (Math.abs(x) > o.x - 1.5 && z > w.z0 && z < w.z0 + 1.5) push(0, 1, w.z0 + 1.5 - z)
    this.x = x
    this.z = z
  }
  private cruise(r: Racer, dt: number, news: RaceNews[], px = this.x, pz = this.z) {
    const who = RACERS.find((q) => q.id === r.id)!
    r.cool = Math.max(0, r.cool - dt)
    const mine = r === this.rival
    if (mine && this.mode === 'race') {
      // slower for a bend, a little faster when you are ahead, a little slower when you are not
      const t = this.track!
      const bend = Math.abs(turnTo(along(t, r.at + 1).yaw, along(t, r.at + 7).yaw))
      const want = 18.8 * who.skill * (1 - Math.min(0.3, bend * 0.32)) * (1 + Math.max(-0.12, Math.min(0.06, (this.mine - this.theirs) * 0.003))) * (this.held > 0 ? 0.55 : 1)
      r.v += (want - r.v) * Math.min(1, dt * 0.9)
    } else if (mine) r.v *= Math.exp(-dt * 4)
    else {
      // they wait rather than drive through you
      const [dx, dz] = [px - r.x, pz - r.z]
      const ahead = Math.hypot(dx, dz) < 6 && dx * Math.sin(r.yaw) + dz * Math.cos(r.yaw) > 0
      r.v += ((ahead ? 0 : 7.5) - r.v) * Math.min(1, dt * 2)
    }
    r.at += (r.dir * r.v * dt) / 1.5
    this.put(r)
    if (mine && this.mode === 'race') this.theirs = r.at
    if (this.mode === 'free' && !this.afoot && Date.now() > this.barred && !this.beaten.has(r.id) && !r.cool && !this.job && Math.abs(this.speed) > 2) {
      const [dx, dz] = [r.x - this.x, r.z - this.z]
      const d = Math.hypot(dx, dz)
      if (d < 13 && d > 3 && (dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw)) / d > 0.86 && -(dx * Math.sin(r.yaw) + dz * Math.cos(r.yaw)) / d > 0.86) { this.challenge(r); news.push('meet') }
    }
  }
  /** the step of the road you are at: the nearest just ahead of or behind the last one, so no short cuts */
  private place(x: number, z: number) {
    const t = this.track!
    const n = t.at.length
    let [best, at] = [Infinity, this.mine]
    for (let k = -4; k < 14; k++) { const i = Math.floor(this.mine) + k; if (!t.loop && (i < 0 || i >= n)) continue; const p = t.at[stepAt(t, i)]; const d = Math.hypot(p[0] - x, p[1] - z); if (d < best) [best, at] = [d, i] }
    return at
  }
  private judge(dt: number, news: RaceNews[]) {
    this.time += dt
    const t = this.track!
    const lap = Math.floor(this.mine / t.at.length)
    if (t.loop && lap > this.lap && this.mine < t.total) news.push('lap')
    this.lap = Math.max(this.lap, lap)
    const [me, them] = [this.mine >= t.total, this.theirs >= t.total]
    if (me || them) {
      this.won = me
      this.mode = 'end'
      this.t = 0
      if (me) this.beaten.add(this.rival!.id)
      news.push(me ? 'won' : 'lost')
    }
  }
  private lap = 0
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
/** the nearest point in the middle of a street */
function streetAt(x: number, z: number): P {
  const [ax, sz] = [AVENUES.reduce((a, b) => (Math.abs(a - x) < Math.abs(b - x) ? a : b)), STREETS.reduce((a, b) => (Math.abs(a - z) < Math.abs(b - z) ? a : b))]
  const cz = Math.max(STREETS[0], Math.min(STREETS.at(-1)!, z))
  const cx = Math.max(AVENUES[0], Math.min(AVENUES.at(-1)!, x))
  return Math.abs(ax - x) < Math.abs(sz - z) && offStreet(ax, cz) < 1 ? [ax, cz] : [cx, sz]
}
