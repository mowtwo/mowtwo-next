import { Cart, MORE, NEAR } from './cart.ts'
import type { WarPal } from './pal.ts'
import type { L } from '../../i18n/types'
import { type Ground, GROUNDS, type P3, R, TALL } from './ground.ts'
import { FACES, kindOf } from './kinds.ts'
import { type Mode, type ModeId, MODES } from './modes.ts'
import { type ArmId, ARMS, armOf, type Bag, CUT, HELM, levelOf, LONG, lucky, PLACE, PRICE, VEST, type What } from './arms.ts'
import { type Gun, HEROES, type KitId, KITS } from './kits.ts'

/** People with paint instead of anything worse, by whichever of the four sets of rules. Nothing here draws or makes a sound. */
export type Will = { x: number; z: number; jump: boolean; fire: boolean; aim: boolean; run: boolean; load: boolean; q: boolean; e: boolean; ult: boolean; grab: boolean; swap: boolean; /** down on one knee */ low: boolean; /** round the corner: -1 left, 1 right */ tilt: number; /** straight to this one of the four places */ slot: number }
const STILL = (): Will => ({ x: 0, z: 0, jump: false, fire: false, aim: false, run: false, load: false, q: false, e: false, ult: false, grab: false, swap: false, low: false, tilt: 0, slot: -1 })
export type Man = {
  /** not on the ground yet: aboard, falling, under something that slows it, in a pod or on a rope */ sky: 'ride' | 'fall' | 'chute' | 'pod' | 'rope' | null; /** has let go of the key since jumping */ let: boolean; /** where those who think for themselves want to come down */ aimAt: [number, number]
  n: number; /** everybody alone: as many teams as people */ team: number; name: L; bot: boolean; face: (typeof FACES)[number]; kit: KitId; x: number; y: number; z: number; vx: number; vy: number; vz: number; yaw: number; pitch: number
  hp: number; ammo: number; load: number; cool: number; q: number; qs: number; e: number; ult: number; dead: number; safe: number; aim: number; shot: number; stun: number; ground: boolean; pace: number
  /** rushing somewhere without being asked: which way, for how long, and who has been run into */
  dash: { x: number; y: number; z: number; t: number; hit: Set<number>; kind: 'blade' | 'hammer' | 'hook' | 'ball' } | null
  /** a shield held up, blows sent back, the special thing going on */
  shield: number; up: boolean; back: number; on: number; fuel: number; down: number; downs: number; was: number[][]; will: Will; by: number; hurt: number
  /** what is carried, which one is out, what is left in each; what they wear and look through */
  bag: Bag; slot: number; clips: number[]; helm: number; helmHp: number; vest: number; vestHp: number; glass: 0 | 1 | 4; big: boolean
  /** the one in the ball: rolling, coming down hard, how long until it may again, and a second skin */
  /** seconds of being slowed down */ chill?: number
  roll: boolean; drop: boolean; slam: number; bump: number; extra: number
  /** how far down on one knee, how far out to the side in metres, put down in a row, money, when they last went down */
  /** seconds of sleep left: out of it, and out of everybody's mind */
  nap: number
  low: number; side: number; streak: number; cash: number; fell: number
  // for those who think for themselves
  foe: number; seen: number; path: [number, number][]; think: number; seek: P3 | null; off: [number, number]; lean: number; held: boolean[]
}
export type Bolt = P3 & { n: number; kind: 'nade' | 'rocket' | 'trio' | 'star' | 'sticky' | 'gas' | 'push' | 'rain' | 'mine'; vx: number; vy: number; vz: number; g: number; by: number; dmg: number; blast: number; life: number; stuck?: number; age: number }
export type Ring = P3 & { r: number; t: number; heal: boolean; by: number; team: number }
export type News =
  | { k: 'pal'; from: P3; to: P3; hue: string }
  | { k: 'shot'; by: number; from: P3; to: P3; kit: KitId; /** one of several at once */ more?: true } | { k: 'crate' | 'landed'; at: P3 } | { k: 'off' | 'open' | 'land'; who: number } | { k: 'took'; by: number; what: What } | { k: 'swap' | 'slam'; by: number } | { k: 'swing' | 'load' | 'jump' | 'blink' | 'rewind' | 'dash' | 'shield' | 'back' | 'throw' | 'jet' | 'hook' | 'heal'; by: number }
  | { k: 'boom'; at: P3; r: number; by: number; soft?: true } | { k: 'mark'; head: boolean; n: number; at: P3 } | { k: 'ouch'; from: P3; n: number } | { k: 'down'; by: number; who: number; head: boolean; how: KitId } | { k: 'born'; who: number } | { k: 'hero'; who: number; kit: KitId } | { k: 'ult'; by: number; kit: KitId } | { k: 'clink'; at: P3 } | { k: 'tick'; n: number } | { k: 'point'; team: number } | { k: 'scout'; team: number } | { k: 'round'; team: number } | { k: 'closing' } | { k: 'over' }
/** the ring everybody has to stay inside: where it is, where it is going, seconds until it starts or stops */
export type Zone = { x: number; z: number; r: number; from: [number, number, number]; next: [number, number, number]; t: number; of: number; moving: boolean; n: number }
const ZONE = { r: [80, 34, 19, 10, 4.5, 0.6], rest: [55, 40, 32, 26, 20], move: [32, 26, 20, 16, 16], burn: [0.8, 1.4, 3, 6, 11, 18] }
export type Loot = P3 & { n: number; what: What; /** seconds, for what somebody dropped */ left: number; spot: number }
const EYE = 1.26
/** how high the ship flies, how fast it goes, and how fast a pod comes down */
const ALOFT = 46
const KNOTS = 9.5
const POD = 13
/** what they are holding, whoever they are */
export const gunOf = (m: Man): Gun => (m.kit === 'trooper' ? ARMS[m.bag[m.slot] ?? 'fist'] : KITS[m.kit].gun)
export const magOf = (m: Man) => { const g = gunOf(m); return m.kit === 'trooper' && m.big ? Math.round(g.mag * 1.5) : g.mag }
export const zoomOf = (m: Man) => { const g = gunOf(m); return m.kit === 'trooper' && !g.sharp && !g.melee ? (m.glass === 4 ? 21 : m.glass ? g.zoom * 0.9 : g.zoom) : g.zoom }
/** the picture goes round and black at the edges */
export const glassy = (m: Man) => m.aim > 0.86 && (!!gunOf(m).sharp || (m.kit === 'trooper' && m.glass === 4 && !gunOf(m).melee))
const l = (zh: string, en: string): L => ({ zh, en })
const NAMES: L[] = [l('你', 'You'), l('掩体后面吃瓜', 'Snacks behind cover'), l('我来当盾', 'I am the shield'), l('子弹认识我', 'Bullets know me'), l('蹲了三分钟', 'Crouched since noon'), l('拐角刷新', 'Round the corner'), l('先换弹再说', 'Reloading, wait'), l('别打我是新手', 'Please, I am new'), l('先捡个三级头', 'Helmet first'), l('平底锅收藏家', 'I collect pans'), l('被圈追着跑', 'Chased by the ring'), l('落地找厕所', 'Where is the bathroom')]
const rnd = Math.random
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
/** down on one knee it is lower, and looking round a corner it is out to the side */
export const eyeOf = (m: P3 & { low?: number; side?: number; yaw?: number }): P3 => { const [s, y] = [m.side ?? 0, m.yaw ?? 0]; return { x: m.x - Math.cos(y) * s, y: m.y + EYE - 0.46 * (m.low ?? 0), z: m.z + Math.sin(y) * s } }
/** the middle of somebody */
const waist = (m: Man): P3 => ({ x: m.x, y: m.y + 0.9 - 0.36 * m.low, z: m.z })
export const dirOf = (yaw: number, pitch: number): P3 => ({ x: Math.sin(yaw) * Math.cos(pitch), y: Math.sin(pitch), z: Math.cos(yaw) * Math.cos(pitch) })

/** how you arrive: with which powers, or which gun */
export type Start = { kit: KitId; arm: ArmId }

export class War {
  t = 0
  readonly mode: Mode
  readonly at: Ground
  /** seconds to go, and seconds until it starts */
  left: number
  wait: number
  readonly to: number
  score: [number, number] = [0, 0]
  phase: 'count' | 'play' | 'pause' | 'over' = 'count'
  men: Man[]
  /** what has to be brought to the other end, where there is one */
  cart: Cart | null = null
  /** both sides got it there: who was quicker, and the time the first had in hand */
  faster: 0 | 1 | null = null
  private spare = 0
  /** until when each side sees everybody */
  scout: [number, number] = [0, 0]
  zone: Zone | null = null
  /** what everybody arrives on: where it is, which way it goes, how much of the way it has done */
  ship: (P3 & { yaw: number; u: number; from: [number, number]; to: [number, number] }) | null = null
  round = 1
  /** where you came, when everybody was alone */
  place = 0
  bolts: Bolt[] = []
  rings: Ring[] = []
  /** shelling: where, for how much longer, and when the next one leaves */
  fires: (P3 & { by: number; left: number; next: number; r: number; dmg: number })[] = []
  pads: (P3 & { kit: KitId; wait: number })[]
  packs: (P3 & { wait: number })[]
  news: News[] = []
  loot: Loot[] = []
  /** when each place has something again */
  private spots: number[] = []
  /** on its way down, under a parachute, or standing there open */
  crate: (P3 & { t: number }) | null = null
  private next_ = Infinity
  /** goes up whenever what lies about has changed */
  lootNo = 0
  /** what you could take with a key */
  near: Loot | null = null
  /** and whom you could turn into */
  pad: { kit: KitId } | null = null
  /** eight keys in the right order: nothing hurts you and the big one is always ready */
  cheat = false
  start: Start = { kit: 'vet', arm: 'rifle' }
  /** who you want to be the next time you come back */
  then: Start | null = null
  private n = 0
  private bag: KitId[] = []
  /** how good the others are: 0 … 1 */
  readonly sharp: number
  /** one of your own partners, running along */
  pal: WarPal | null = null
  constructor(id: ModeId | Mode = 'hero', alone = false, start?: Partial<Start>, sharp?: number) {
    const mode = typeof id === 'string' ? MODES[id] : id
    this.mode = mode
    if (mode.cart) this.cart = new Cart(GROUNDS[mode.ground])
    this.at = this.cart?.at ?? GROUNDS[mode.ground]
    this.sharp = sharp ?? mode.sharp
    this.left = mode.left
    this.wait = mode.wait
    this.to = mode.to
    for (const [k, v] of Object.entries(start ?? {})) if (v) Object.assign(this.start, { [k]: v })
    this.pads = mode.powers ? this.at.pads.map(([x, z]) => ({ x, y: 0, z, kit: this.next(), wait: 0 })) : []
    this.packs = this.at.packs.map(([x, z]) => ({ x, y: 0, z, wait: 0 }))
    const faces = [...FACES].sort(() => rnd() - 0.5)
    this.men = Array.from({ length: mode.men }, (_, n) => ({ n, team: mode.alone ? n : n < mode.men / 2 ? 0 : 1, name: NAMES[n], face: faces[n], bag: [null, null, null, 'fist'], sky: null, let: true, aimAt: [0, 0], slot: 3, clips: [0, 0, 0, 0], helm: 0, helmHp: 0, vest: 0, vestHp: 0, glass: 0, big: false, roll: false, drop: false, slam: 0, bump: 0, extra: 0, nap: 0, low: 0, side: 0, streak: 0, cash: 800, fell: 0, bot: alone || n > 0, kit: 'trooper', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, hp: 100, ammo: 30, load: 0, cool: 0, q: 0, qs: 1, e: 0, ult: 0, dead: 0, safe: 0, aim: 0, shot: 9, stun: 0, ground: true, pace: 0, dash: null, shield: 450, up: false, back: 0, on: 0, fuel: 1, down: 0, downs: 0, was: [], will: STILL(), by: -1, hurt: 9, foe: -1, seen: 0, path: [], think: rnd() * 0.3, seek: null, off: [0, 0], lean: 1, held: [] }))
    if (mode.enter === 'ship') {
      const a = rnd() * 6.283
      const [hx, hz] = this.at.half
      const far = Math.min(hx / Math.max(0.01, Math.abs(Math.cos(a))), hz / Math.max(0.01, Math.abs(Math.sin(a)))) + 14
      const off = (rnd() - 0.5) * 30
      const from: [number, number] = [Math.cos(a) * far - Math.sin(a) * off, Math.sin(a) * far + Math.cos(a) * off]
      const to: [number, number] = [-Math.cos(a) * far - Math.sin(a) * off, -Math.sin(a) * far + Math.cos(a) * off]
      this.ship = { x: from[0], y: ALOFT, z: from[1], from, to, u: 0, yaw: Math.atan2(to[0] - from[0], to[1] - from[1]) }
    }
    this.men.forEach((m) => this.born(m, true))
    if (mode.loot) {
      this.spots = this.at.loot.map(() => 0)
      this.at.loot.forEach((_, i) => this.lay(i))
      this.next_ = 70
      const r = ZONE.r[0]
      this.zone = { x: 0, z: 0, r, from: [0, 0, r], next: [0, 0, r], t: ZONE.rest[0], of: ZONE.rest[0], moving: false, n: 0 }
      this.aimRing()
    }
    if (mode.pay) this.men.forEach((m) => m.bot && this.shop(m))
  }
  get me() { return this.men[0] }
  /** how many are still up, on each side or altogether */
  up(team?: number) { return this.men.filter((m) => !m.dead && (team === undefined || m.team === team)).length }
  private next(): KitId { if (!this.bag.length) this.bag = [...HEROES].sort(() => rnd() - 0.5); return this.bag.pop()! }
  private born(m: Man, first = false) {
    let [x, z, yaw] = [0, 0, 0]
    if (this.mode.alone) { const p = this.at.starts[m.n % this.at.starts.length]; [x, z] = p; yaw = Math.atan2(-x, -z) } else {
      const s = m.team ? 1 : -1
      const half = this.mode.men / 2
      x = s * (this.at.half[0] - 1.4); z = first ? ((m.n % half) - (half - 1) / 2) * 2.4 : rnd() * 14 - 7; yaw = s > 0 ? -Math.PI / 2 : Math.PI / 2
      if (this.cart) { [x] = this.cart.home(m.team); yaw = m.team === this.cart.side ? Math.PI / 2 : -Math.PI / 2 }
    }
    const kept = this.mode.pay && !first && !m.dead
    Object.assign(m, { x, y: 0, z, vx: 0, vy: 0, vz: 0, yaw, pitch: 0, sky: null, let: true, aimAt: [0, 0], dead: 0, safe: first ? 0 : 1.6, stun: 0, dash: null, was: [], foe: -1, path: [], seek: null, by: -1, hurt: 9, low: 0, side: 0, streak: 0 })
    this.at.push(m)
    if (m.n === 0 && !m.bot && this.then) { Object.assign(this.start, this.then); this.then = null }
    if (kept) Object.assign(m, { hp: 100, load: 0, cool: 0.35, q: 0, qs: 1, e: 0, aim: 0, helmHp: HELM[m.helm], vestHp: VEST[m.vest], clips: m.bag.map((a) => (a ? ARMS[a].mag : 0)), ammo: magOf(m) })
    else this.wear(m, !this.mode.powers ? 'trooper' : m.n === 0 && !m.bot ? this.start.kit : kindOf(m.face))
    const { enter } = this.mode
    if (enter === 'ship') { m.aimAt = [x, z]; m.sky = 'ride'; m.let = true; m.yaw = this.ship!.yaw; m.pitch = -0.35; this.seat(m) } else if (enter !== 'door') { m.sky = enter; m.y = enter === 'pod' ? (first ? POD * (this.mode.wait - 0.5) : 11) : first ? 9 : 5 }
    if (!first) this.news.push({ k: 'born', who: m.n })
  }
  private seat(m: Man) {
    const s = this.ship!
    const [a, b] = [(m.n % 2 ? 1 : -1) * 1.15, 2 - Math.floor(m.n / 2) * 0.95]
    Object.assign(m, { x: s.x + Math.cos(s.yaw) * a + Math.sin(s.yaw) * b, y: s.y + 0.55, z: s.z - Math.sin(s.yaw) * a + Math.cos(s.yaw) * b, ground: true, pace: 0 })
  }
  /** before anybody has both feet on the ground */
  private glide(m: Man, dt: number) {
    const w = m.will
    m.safe = 0.8; m.pace = 0; m.shot += dt
    const floor = () => this.at.floorAt(m.x, m.z, m.y + 0.2)
    const down = () => { m.y = floor(); m.sky = null; m.vx = m.vz = 0; m.vy = 0; m.ground = true; this.news.push({ k: 'land', who: m.n }) }
    if (m.sky === 'pod' || m.sky === 'rope') { m.ground = false; m.y -= dt * (m.sky === 'pod' ? POD : 2.7); if (m.y <= floor()) down(); return }
    const s = this.ship
    if (m.sky === 'ride' && s) {
      this.seat(m)
      const [hx, hz] = this.at.half
      const over = Math.abs(m.x) < hx - 3 && Math.abs(m.z) < hz - 3
      const [fx, fz] = [Math.sin(s.yaw), Math.cos(s.yaw)]
      const ahead = (m.aimAt[0] - m.x) * fx + (m.aimAt[1] - m.z) * fz
      if (!w.jump) m.let = true
      if (!over || !(s.u > 0.9 || (m.bot ? ahead < 9 : w.jump && m.let))) return
      Object.assign(m, { sky: 'fall', vx: fx * 7, vz: fz * 7, vy: -3, let: false, ground: false })
      this.news.push({ k: 'off', who: m.n })
      return
    }
    if (m.bot) { const [dx, dz] = [m.aimAt[0] - m.x, m.aimAt[1] - m.z]; const d = Math.hypot(dx, dz); m.yaw = d > 1 ? Math.atan2(dx, dz) : m.yaw; Object.assign(w, STILL(), { z: Math.min(1, d / 3) }) } else if (!w.jump) m.let = true
    const [sn, c] = [Math.sin(m.yaw), Math.cos(m.yaw)]
    const chute = m.sky === 'chute'
    const v = chute ? 6.5 : 11
    const near = 1 - Math.exp(-dt * (chute ? 2.4 : 1.8))
    m.vx += ((sn * w.z - c * w.x) * v - m.vx) * near
    m.vz += ((c * w.z + sn * w.x) * v - m.vz) * near
    // looking straight down is the quickest way there
    m.vy += ((chute ? -4.4 : -15 + Math.min(0, m.pitch) * 9) - m.vy) * (1 - Math.exp(-dt * (chute ? 5 : 1.6)))
    m.x = Math.max(-this.at.half[0] + 1, Math.min(this.at.half[0] - 1, m.x + m.vx * dt)); m.z = Math.max(-this.at.half[1] + 1, Math.min(this.at.half[1] - 1, m.z + m.vz * dt)); m.y += m.vy * dt
    if (!chute && (m.y < 15 || (!m.bot && w.jump && m.let))) { m.sky = 'chute'; this.news.push({ k: 'open', who: m.n }) }
    if (m.y < 7) this.at.push(m)
    if (m.y <= floor()) down()
  }
  /** what a plain soldier arrives with */
  private carry(m: Man): Bag {
    if (this.mode.alone) return [null, null, null, 'fist']
    if (this.mode.pay) return [null, null, 'pistol', 'knife']
    return [m.n === 0 && !m.bot ? this.start.arm : LONG[Math.floor(rnd() * LONG.length)], null, 'pistol', 'knife']
  }
  private wear(m: Man, kit: KitId) {
    const k = KITS[kit]
    const bag = this.carry(m)
    const slot = bag.findIndex((a) => a)
    Object.assign(m, { bag, slot, clips: bag.map((a) => (a ? ARMS[a].mag : 0)), helm: 0, helmHp: 0, vest: 0, vestHp: 0, glass: 0, big: false, roll: false, drop: false, slam: 0, bump: 0, extra: 0 })
    Object.assign(m, { kit, hp: k.hp, ammo: kit === 'trooper' ? ARMS[bag[slot]!].mag : k.gun.mag, load: 0, cool: 0.35, q: 0, qs: k.q.stock ?? 1, e: 0, ult: kit === 'trooper' ? 0 : 0.2, shield: 450, up: false, back: 0, on: 0, fuel: 1, aim: 0, dash: null })
  }
  /** somebody else, from the phone: at once while you are down or it has not begun, otherwise the next time you come back */
  recast(to: Partial<Start>): boolean {
    const now = this.phase === 'count' || !!this.me.dead
    if (now) { Object.assign(this.start, to); this.then = null; if (!this.me.dead && !this.mode.pay && !this.mode.alone) this.wear(this.me, this.mode.powers ? this.start.kit : 'trooper') } else this.then = { ...this.start, ...to }
    return now
  }
  /* --------------------------------------------------------- where it has to be paid for */
  buy(what: What, m = this.me): boolean {
    const price = PRICE.find(([w]) => w === what)?.[1]
    if (!this.mode.pay || this.phase !== 'count' || m.dead || !price || m.cash < price) return false
    const [a, n] = [armOf(what), levelOf(what)]
    if (a ? m.bag.includes(a) : what === 'dot' ? !!m.glass : what.startsWith('helm') ? m.helm >= n : m.vest >= n) return false
    m.cash -= price
    if (a) { m.clips[m.slot] = m.ammo; m.bag[0] = a; m.clips[0] = ARMS[a].mag; m.slot = 0; m.ammo = m.clips[0]; m.load = 0 } else if (what === 'dot') m.glass = 1; else if (what.startsWith('helm')) { m.helm = n; m.helmHp = HELM[n] } else { m.vest = n; m.vestHp = VEST[n] }
    this.news.push({ k: 'took', by: m.n, what })
    return true
  }
  private shop(m: Man) {
    if (!m.bag[0]) { const can = PRICE.filter(([w, p]) => armOf(w) && p <= m.cash && armOf(w) !== 'bolt'); if (can.length) this.buy(can[Math.floor(rnd() * can.length)][0], m) }
    this.buy('vest:2', m); if (rnd() < 0.6) this.buy('helm:2', m)
  }
  /** one side is gone, or nobody came out in time */
  private settle() {
    const [a, b] = [this.up(0), this.up(1)]
    if (a && b && this.left > 0) return
    const hp = (t: number) => this.men.reduce((s, m) => s + (m.team === t && !m.dead ? m.hp : 0), 0)
    const won = a !== b ? (a > b ? 0 : 1) : hp(0) >= hp(1) ? 0 : 1
    this.score[won]++
    for (const m of this.men) m.cash = Math.min(16000, m.cash + (m.team === won ? 3000 : 2000))
    this.news.push({ k: 'round', team: won })
    if (this.score[won] >= this.to) return this.end()
    this.phase = 'pause'; this.wait = 3.4
  }
  private again() {
    this.round++
    this.cart?.swap()
    Object.assign(this, { phase: 'count', wait: this.mode.wait, left: this.mode.left, bolts: [], rings: [], loot: [], lootNo: this.lootNo + 1 })
    for (const m of this.men) this.born(m)
    if (this.mode.pay) for (const m of this.men) if (m.bot) this.shop(m)
  }
  private inside(x: number, z: number) { const q = this.zone; return !q || Math.hypot(x - q.next[0], z - q.next[1]) < q.next[2] + (q.n ? 0 : 99) }
  /* --------------------------------------------------------- the ring */
  private aimRing() {
    const z = this.zone!
    const r = ZONE.r[Math.min(z.n + 1, ZONE.r.length - 1)]
    const [a, d] = [rnd() * 6.283, Math.sqrt(rnd()) * Math.max(0, z.r - r)]
    const edge = (v: number, h: number) => Math.max(-(h - r * 0.5), Math.min(h - r * 0.5, v))
    const [hx, hz] = this.at.half
    z.from = [z.x, z.z, z.r]
    z.next = [r > hx ? 0 : edge(z.x + Math.cos(a) * d, hx - 4), r > hz ? 0 : edge(z.z + Math.sin(a) * d, hz - 4), r]
  }
  private ring(dt: number) {
    const z = this.zone
    // not before everybody is down
    if (!z || this.men.some((m) => m.sky)) return
    if (z.t !== Infinity && (z.t -= dt) <= 0) {
      if (!z.moving) { z.moving = true; z.t = z.of = ZONE.move[z.n]; this.news.push({ k: 'closing' }) } else {
        z.moving = false; z.n++; [z.x, z.z, z.r] = z.next
        if (z.n < ZONE.rest.length) { z.t = z.of = ZONE.rest[z.n]; this.aimRing() } else { z.t = Infinity; z.of = 1 }
      }
    }
    if (z.moving) { const k = 1 - z.t / z.of; [z.x, z.z, z.r] = [0, 1, 2].map((i) => z.from[i] + (z.next[i] - z.from[i]) * k) as [number, number, number] }
    // paint in the air outside: nothing you wear helps
    for (const m of this.men) if (!m.dead && Math.hypot(m.x - z.x, m.z - z.z) > z.r) { if (m.n === 0 && !m.bot && this.cheat) continue; m.hp -= ZONE.burn[z.n] * dt; if (m.hp <= 0) this.fall(m, m) }
  }
  /** no more time for whoever is pushing: none at all, or no more than the others needed */
  private get late() { return this.left <= (this.round > 1 ? this.spare : 0) }
  /** what the clock shows */
  get clock() { return Math.max(0, this.left - (this.cart && this.round > 1 ? this.spare : 0)) }
  /** the cart, and whoever is next to it */
  private roll(dt: number) {
    const c = this.cart!
    const near: [number, number] = [0, 0]
    for (const m of this.men) if (!m.dead && !m.sky && Math.hypot(m.x - c.x, m.z - c.z) < NEAR && m.y < 3) near[m.team]++
    const [x, z] = [c.x, c.z]
    const on = this.men.filter((m) => !m.dead && m.y > c.box.h - 0.2 && Math.abs(m.x - x) < c.box.w / 2 + 0.12 && Math.abs(m.z - z) < c.box.d / 2 + 0.12)
    const n = c.step(dt, near, this.late)
    // whoever stands on it goes along
    for (const m of on) { m.x += c.x - x; m.z += c.z - z }
    const [me, you] = [c.side, (1 - c.side) as 0 | 1]
    this.score[me] = Math.max(this.score[me], Math.min(this.to, c.done))
    if (n === 'stop') { this.left += MORE; this.news.push({ k: 'point', team: me }) }
    // the second half is over as soon as they have it further than you had
    if (this.round > 1 && this.score[you] < this.to && this.score[me] > this.score[you] + 0.01) return this.end()
    if (n !== 'home' && n !== 'late') return
    if (this.round > 1) { if (n === 'home') this.faster = me; return this.end() }
    this.spare = n === 'home' ? Math.max(0, this.left) : 0
    this.news.push({ k: 'round', team: me })
    this.phase = 'pause'; this.wait = 4
  }
  /* --------------------------------------------------------- what lies about */
  private lay(i: number) { this.loot.push({ n: ++this.n, x: this.at.loot[i][0], y: 0, z: this.at.loot[i][1], what: lucky(rnd()), left: Infinity, spot: i }); this.lootNo++ }
  private leave(x: number, y: number, z: number, what: What, left = 22) { const p = { x, y, z }; this.at.push(p); this.loot.push({ n: ++this.n, ...p, y: this.at.floorAt(p.x, p.z, y + 0.1), what, left, spot: -1 }); this.lootNo++ }
  /** where this would go without anything having to make room: a place that is empty, or only has your own two hands in it */
  private places(a: ArmId) { return this.mode.alone ? PLACE[a] : PLACE[a].slice(0, 1) }
  private room(m: Man, a: ArmId) { return this.places(a).find((i) => !m.bag[i] || m.bag[i] === 'fist') ?? -1 }
  /** is it better than what they have; 0: no. What would push something out is never taken without asking */
  private wants(m: Man, w: What): number {
    const a = armOf(w)
    if (a) return m.bag.includes(a) ? 0 : this.room(m, a) >= 0 ? 1 + ARMS[a].rank : m.bot ? Math.max(0, ARMS[a].rank - Math.min(...this.places(a).map((i) => (m.bag[i] ? ARMS[m.bag[i]!].rank : 9)))) : 0
    const n = levelOf(w)
    if (w.startsWith('helm')) return n > m.helm || (n === m.helm && m.helmHp < HELM[n] * 0.5) ? 1 : 0
    if (w.startsWith('vest')) return n > m.vest || (n === m.vest && m.vestHp < VEST[n] * 0.5) ? 1 : 0
    return w === 'mag' ? (m.big ? 0 : 1) : w === 'four' ? (m.glass === 4 ? 0 : 1) : m.glass ? 0 : 1
  }
  private take(m: Man, it: Loot) {
    const a = armOf(it.what)
    const n = levelOf(it.what)
    this.loot = this.loot.filter((q) => q !== it)
    this.lootNo++
    if (it.spot >= 0) this.spots[it.spot] = 90
    if (a) {
      const free = this.room(m, a)
      // no room: instead of what is in the hand, if that is the same sort of thing
      const to = free >= 0 ? free : m.bot ? [...this.places(a)].sort((p, q) => ARMS[m.bag[p] ?? 'fist'].rank - ARMS[m.bag[q] ?? 'fist'].rank)[0] : PLACE[a].includes(m.slot) ? m.slot : PLACE[a][0]
      if (free < 0) this.leave(m.x, m.y, m.z, `arm:${m.bag[to]!}`, 90)
      m.clips[m.slot] = m.ammo
      m.bag[to] = a
      m.clips[to] = Math.round(ARMS[a].mag * (m.big ? 1.5 : 1))
      // it goes into the hand only if there was nothing better there: nobody loses their gun in the middle of a fight
      if (to === m.slot || ARMS[a].rank > ARMS[m.bag[m.slot] ?? 'fist'].rank + (m.slot < 2 ? 9 : 0)) this.draw(m, to)
    } else if (it.what.startsWith('helm')) { m.helm = n; m.helmHp = HELM[n] } else if (it.what.startsWith('vest')) { m.vest = n; m.vestHp = VEST[n] } else if (it.what === 'mag') m.big = true; else m.glass = it.what === 'four' ? 4 : 1
    this.news.push({ k: 'took', by: m.n, what: it.what })
  }
  /** this one into the hand */
  private draw(m: Man, to: number) { m.slot = to; m.ammo = m.clips[to]; Object.assign(m, { load: 0, cool: 0.35, aim: 0 }) }
  /** for those who know the eight keys */
  become(what: KitId | ArmId) {
    const m = this.me
    if (m.dead) return
    if (what in KITS && what !== 'trooper') { const gear = { helm: m.helm, helmHp: m.helmHp, vest: m.vest, vestHp: m.vestHp }; this.wear(m, what as KitId); Object.assign(m, gear); this.news.push({ k: 'hero', who: 0, kit: what as KitId }); return }
    if (!(what in ARMS)) return
    if (m.kit !== 'trooper') this.wear(m, 'trooper')
    const a = what as ArmId
    m.slot = PLACE[a][0]
    m.bag[m.slot] = a
    m.ammo = m.clips[m.slot] = magOf(m)
    m.load = 0; m.cool = 0.35
    this.news.push({ k: 'took', by: 0, what: `arm:${a}` })
  }
  private things(dt: number) {
    this.spots.forEach((t, i) => { if (t > 0 && (this.spots[i] = Math.max(0, t - dt)) === 0) this.lay(i) })
    const old = this.loot.length
    for (const q of this.loot) q.left -= dt
    this.loot = this.loot.filter((q) => q.left > 0)
    if (this.loot.length !== old) this.lootNo++
    for (const m of this.men) if (!m.dead && !m.sky && m.kit === 'trooper') { const it = this.loot.find((q) => Math.hypot(q.x - m.x, q.z - m.z) < 0.95 && Math.abs(q.y - m.y) < 0.9 && this.wants(m, q.what) > 0); if (it) this.take(m, it) }
    const me = this.me
    this.near = me.dead || me.kit !== 'trooper' || me.bot ? null : this.loot.filter((q) => Math.hypot(q.x - me.x, q.z - me.z) < 1.6 && Math.abs(q.y - me.y) < 0.9 && !!armOf(q.what) && !me.bag.includes(armOf(q.what)!) && this.room(me, armOf(q.what)!) < 0).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0] ?? null
    // something for everybody to run at
    if (!this.crate && (this.next_ -= dt) <= 0) { const [x, z] = (this.zone ? this.at.drops.filter(([a, b]) => Math.hypot(a - this.zone!.next[0], b - this.zone!.next[1]) < this.zone!.next[2]) : this.at.drops)[Math.floor(rnd() * this.at.drops.length)] ?? this.at.drops[0]; this.crate = { x, y: 15, z, t: 0 }; this.next_ = this.mode.loot ? 75 : Infinity; this.news.push({ k: 'crate', at: { x, y: 0, z } }) }
    const c = this.crate
    if (c) {
      if (c.y > 0) {
        c.y = Math.max(0, c.y - dt * 2.4)
        if (!c.y) { this.news.push({ k: 'landed', at: { x: c.x, y: 0, z: c.z } }); (['arm:bolt', 'vest:3', 'helm:3'] as const).forEach((w, i) => this.leave(c.x + Math.cos(i * 2.1) * 1.1, 0, c.z + Math.sin(i * 2.1) * 1.1, w, 80)) }
      } else if ((c.t += dt) > 20) this.crate = null
    }
  }
  /* --------------------------------------------------------- being hit */
  private harm(by: Man, to: Man, n: number, head = false, from: P3 = by) {
    if (to.dead || to.safe > 0 || this.phase !== 'play' || (by.team === to.team && by !== to)) return
    if (to.n === 0 && this.cheat && !to.bot) return
    if (by === to) n *= 0.35; else n *= this.mode.hurt * (by.team === to.team ? 1 : 1 + (by.team ? -1 : 1) * (this.mode.lean ?? 0))
    const gift = this.pal?.is
    if (gift && by !== to) { if (to.n === 0) n *= 1 - (gift.hurt ?? 0); if (by.n === 0) { n *= 1 + (gift.dmg ?? 0); if (gift.steal) this.mend(n * gift.steal); if (gift.chill) { to.vx *= 1 - gift.chill; to.vz *= 1 - gift.chill; to.chill = 1.1 } } }
    // armour made for grandfathers
    if (to.kit === 'hammer') n *= 0.8
    // those who think for themselves are kinder to you than to each other, and slow at both
    if (by.bot) n *= (to.n === 0 && !to.bot ? 0.55 : 0.6 * this.mode.among) * (by.kit === 'trooper' ? 0.75 : 1)
    // something on your head, something round your chest: until it breaks
    if (head && to.helm) { const c = n * CUT[to.helm]; n -= c; if ((to.helmHp -= c) <= 0) to.helm = to.helmHp = 0 } else if (!head && to.vest) { const c = n * CUT[to.vest]; n -= c; if ((to.vestHp -= c) <= 0) to.vest = to.vestHp = 0 }
    if (to.extra > 0) { const c = Math.min(to.extra, n); to.extra -= c; n -= c }
    to.hp -= n
    to.hurt = 0
    if (by !== to) {
      to.by = by.n
      if (by.kit !== 'trooper' && !by.on) by.ult = Math.min(1, by.ult + n / 620)
      if (to.bot && (to.foe < 0 || rnd() < 0.3)) { to.foe = by.n; to.seen = this.t; to.seek = { x: by.x, y: by.y, z: by.z } }
    }
    if (by.n === 0 && by !== to) this.news.push({ k: 'mark', head, n, at: { x: to.x, y: to.y + (head ? 1.4 : 1), z: to.z } })
    if (to.n === 0) this.news.push({ k: 'ouch', from: { x: from.x, y: from.y, z: from.z }, n })
    if (to.hp <= 0) this.fall(to, by, head)
  }
  private fall(to: Man, from: Man, head = false) {
    to.hp = 0
    to.dead = this.mode.again ?? Infinity
    to.fell = this.t
    to.downs++
    to.streak = 0
    if (this.mode.loot) { to.bag.forEach((a, i) => a && a !== 'fist' && this.leave(to.x + Math.cos(i * 1.7) * 0.7, to.y, to.z + Math.sin(i * 1.7) * 0.7, `arm:${a}`, 120)); if (to.vest) this.leave(to.x - 0.8, to.y, to.z, `vest:${to.vest as 1}`, 120); if (to.helm) this.leave(to.x, to.y, to.z - 0.8, `helm:${to.helm as 1}`, 120) } else if (this.mode.pay && to.bag[0]) this.leave(to.x, to.y, to.z, `arm:${to.bag[0]}`, 120)
    const who = from === to && to.by >= 0 ? this.men[to.by] : from
    if (who !== to) {
      who.down++; who.streak++; who.cash = Math.min(16000, who.cash + 300)
      if (this.mode.id === 'team' || this.mode.id === 'royale') this.score[who.team === 0 ? 0 : 1]++
      if (who.kit === 'blade') who.q = 0, who.qs = 1
      if (this.mode.id === 'team' && who.team < 2) { if (who.streak % 5 === 3) { this.scout[who.team as 0 | 1] = this.t + 9; this.news.push({ k: 'scout', team: who.team }) } else if (who.streak % 5 === 0) this.next_ = 0 }
    }
    this.news.push({ k: 'down', by: who.n, who: to.n, head, how: who.kit })
    if (this.mode.id === 'team' && who !== to && this.score[who.team as 0 | 1] >= this.to) this.end()
    if (this.mode.alone) { const left = this.up(); if (to.n === 0) this.place = left + 1; if (left <= 1) { if (!this.me.dead) this.place = 1; this.end() } }
  }
  /** what a partner does: a little health for you, a bite for them */
  mend(n: number) { this.heal(this.me, n) }
  bite(m: Man, n: number, from: P3) { this.harm(this.me, m, n, false, from) }
  private heal(m: Man, n: number) { if (!m.dead) m.hp = Math.min(KITS[m.kit].hp, m.hp + n) }
  private end() { this.phase = 'over'; this.news.push({ k: 'over' }) }
  private boom(at: P3, r: number, dmg: number, by: Man, soft = false) {
    this.news.push({ k: 'boom', at: { x: at.x, y: at.y, z: at.z }, r, by: by.n, ...(soft && { soft: true as const }) })
    for (const m of this.men) {
      if (m.dead || (m.team === by.team && m !== by)) continue
      const c = { x: m.x, y: m.y + 0.8, z: m.z }
      const d = Math.max(0, Math.hypot(c.x - at.x, c.y - at.y, c.z - at.z) - 0.35)
      if (d > r || !this.at.sees({ x: at.x, y: at.y + 0.12, z: at.z }, c)) continue
      const k = 1 - d / r
      const far = Math.max(0.3, Math.hypot(c.x - at.x, c.z - at.z))
      const shove = (soft ? 12 : 5) * (0.4 + k)
      if (m.kit !== 'hammer' || soft) { m.vx += ((c.x - at.x) / far) * shove; m.vz += ((c.z - at.z) / far) * shove; m.vy += (soft ? 6 : 3.2) * (0.4 + k); m.ground = false }
      this.harm(by, m, dmg * (0.35 + 0.65 * k), false, at)
    }
  }
  /** what a straight shot meets first: somebody, a shield held up, or the scenery */
  private trace(by: Man, o: P3, d: P3, far = 60): { t: number; man: Man | null; head: boolean; shield: Man | null } {
    let [t, man, head, shield] = [this.at.reach(o.x, o.y, o.z, d.x, d.y, d.z, far), null as Man | null, false, null as Man | null]
    for (const m of this.men) {
      if (m.dead || m.team === by.team) continue
      if (m.up && m.shield > 0) {
        const f = dirOf(m.yaw, 0)
        const into = d.x * f.x + d.z * f.z
        if (into < -0.05) {
          const q = ((m.x + f.x * 0.95 - o.x) * f.x + (m.z + f.z * 0.95 - o.z) * f.z) / into
          const [px, py, pz] = [o.x + d.x * q, o.y + d.y * q, o.z + d.z * q]
          if (q > 0 && q < t && Math.abs((px - m.x) * f.z - (pz - m.z) * f.x) < 1.25 && py > m.y && py < m.y + 2) { t = q; man = null; shield = m }
        }
      }
      // a head, and a barrel under it
      const e = eyeOf(m)
      const [hx, hy, hz] = [e.x - o.x, e.y - 0.06 - o.y, e.z - o.z]
      const along = hx * d.x + hy * d.y + hz * d.z
      if (along > 0 && along < t) { const miss = hx * hx + hy * hy + hz * hz - along * along; if (miss < 0.0784) { t = along - Math.sqrt(0.0784 - miss); man = m; head = true; shield = null; continue } }
      const a = d.x * d.x + d.z * d.z
      if (a < 1e-6) continue
      const [bx, bz] = [m.x - o.x, m.z - o.z]
      const b = bx * d.x + bz * d.z
      const c = bx * bx + bz * bz - (m.kit === 'ball' ? 0.36 : 0.115)
      const disc = b * b - a * c
      if (disc < 0) continue
      const q = (b - Math.sqrt(disc)) / a
      const y = o.y + d.y * q
      if (q > 0 && q < t && y > m.y && y < m.y + 1.05 - 0.42 * m.low) { t = q; man = m; head = false; shield = null }
    }
    return { t, man, head, shield }
  }
  /** loose one straight shot */
  private ray(m: Man, d: P3, dmg: number, fades = 0, more = false) {
    const o = eyeOf(m)
    const h = this.trace(m, o, d)
    const to = { x: o.x + d.x * h.t, y: o.y + d.y * h.t, z: o.z + d.z * h.t }
    const n = dmg * (fades && h.t > fades ? Math.max(0.35, 1 - (h.t - fades) / 18) : 1)
    this.news.push({ k: 'shot', by: m.n, from: o, to, kit: m.kit, ...(more && { more: true as const }) })
    if (h.shield) { this.crack(h.shield, n); return }
    if (!h.man) return
    if (h.man.back > 0 && Math.abs(turn(Math.atan2(-d.x, -d.z) - h.man.yaw)) < 1.2) {
      // straight back where it came from, if they look that way
      this.news.push({ k: 'clink', at: to })
      const q = dirOf(h.man.yaw, h.man.pitch)
      const b = this.trace(h.man, eyeOf(h.man), q)
      this.news.push({ k: 'shot', by: h.man.n, from: eyeOf(h.man), to: { x: h.man.x + q.x * b.t, y: eyeOf(h.man).y + q.y * b.t, z: h.man.z + q.z * b.t }, kit: h.man.kit })
      if (b.man) this.harm(h.man, b.man, n, b.head)
      return
    }
    // the oldest trick there is: it stops what comes from behind, while it hangs there
    if (h.man.kit === 'trooper' && h.man.slot !== 3 && h.man.bag[3] === 'pan' && Math.abs(turn(Math.atan2(d.x, d.z) - h.man.yaw)) < 1) { this.news.push({ k: 'clink', at: to }); return }
    this.harm(m, h.man, n * (h.head ? (gunOf(m).sharp ? 2.2 : 1.7) : 1), h.head)
  }
  private crack(m: Man, n: number) { m.shield -= n; this.news.push({ k: 'clink', at: { x: m.x + Math.sin(m.yaw) * 0.95, y: m.y + 1, z: m.z + Math.cos(m.yaw) * 0.95 } }); if (m.shield <= 0) { m.up = false; m.shield = -160 } }
  private toss(m: Man, kind: Bolt['kind'], speed: number, o: Partial<Bolt> = {}, wide = 0) {
    const d = dirOf(m.yaw + (rnd() - 0.5) * wide * 2, m.pitch + (rnd() - 0.5) * wide * 2)
    const e = eyeOf(m)
    // never born on the far side of a wall
    const k = Math.min(0.45, Math.max(0, this.at.reach(e.x, e.y, e.z, d.x, d.y, d.z, 0.6) - 0.12))
    this.bolts.push({ n: ++this.n, kind, x: e.x + d.x * k, y: e.y - 0.08 + d.y * k, z: e.z + d.z * k, vx: d.x * speed, vy: d.y * speed, vz: d.z * speed, g: 0, by: m.n, dmg: 0, blast: 0, life: 3, age: 0, ...o })
  }
  /* --------------------------------------------------------- one person, one moment */
  private live(m: Man, dt: number) {
    const k = KITS[m.kit]
    const g = gunOf(m)
    const w = m.will
    m.slam = Math.max(0, m.slam - dt)
    m.bump = Math.max(0, m.bump - dt)
    if (m.extra) m.extra = Math.max(0, m.extra - dt * (m.e < 4 ? 60 : 4))
    m.shot += dt
    m.hurt += dt
    m.safe = Math.max(0, m.safe - dt)
    m.cool = Math.max(0, m.cool - dt * (m.n === 0 ? 1 + (this.pal?.is.every ?? 0) : 1))
    if (m.chill) m.chill = Math.max(0, m.chill - dt)
    m.e = Math.max(0, m.e - dt)
    m.back = Math.max(0, m.back - dt)
    m.stun = Math.max(0, m.stun - dt)
    const stock = k.q.stock ?? 1
    if (m.qs < stock) { m.q -= dt * (m.n === 0 ? 1 + (this.pal?.is.cool ?? 0) : 1); if (m.q <= 0) { m.qs++; m.q = m.qs < stock ? k.q.cool : 0 } }
    if (m.kit !== 'trooper' && !m.on && this.phase === 'play') m.ult = Math.min(1, m.ult + dt / 75)
    if (m.on > 0 && (m.on -= dt) <= 0) m.on = 0
    if (this.mode.mends && m.hurt > 5) this.heal(m, dt * 14)
    if (!m.up) m.shield = Math.min(450, m.shield + dt * 60)
    m.was.push([m.x, m.y, m.z, m.hp, this.t])
    while (m.was.length && m.was[0][4] < this.t - 2.6) m.was.shift()
    // fast asleep: until it is over, or until you reach for something
    if (m.nap > 0) { m.nap = w.fire || (w.jump && !m.held[0]) || m.dead ? 0 : Math.max(0, m.nap - dt); m.safe = Math.max(m.safe, 0.4); this.heal(m, dt * 22) }
    const go = this.phase === 'play' && !m.stun && !m.nap
    const fresh = (i: number, v: boolean) => { const on = v && !m.held[i]; m.held[i] = v; return on && go }
    const [jump, q, e, ult] = [fresh(0, w.jump), fresh(1, w.q), fresh(2, w.e), fresh(3, w.ult)]
    const [grab, swap, pull] = [fresh(4, w.grab), fresh(5, w.swap), fresh(6, w.aim)]
    if (grab && this.near && m.n === 0) this.take(m, this.near)
    if (grab && this.pad && m.n === 0) { const p = this.pads.find((q) => q === this.pad)!; this.wear(m, p.kit); p.wait = 14; this.pad = null; this.news.push({ k: 'hero', who: 0, kit: m.kit }); return }
    if (m.kit === 'trooper' && (swap || (w.slot >= 0 && w.slot !== m.slot))) {
      const to = w.slot >= 0 ? w.slot : [1, 2, 3].map((i) => (m.slot + i) % 4).find((i) => m.bag[i]) ?? m.slot
      w.slot = -1
      if (m.bag[to] && to !== m.slot) { m.clips[m.slot] = m.ammo; this.draw(m, to); this.news.push({ k: 'swap', by: m.n }); return }
    }
    // down on one knee, and round the corner as far as there is room
    m.low += ((w.low && !m.roll ? 1 : 0) - m.low) * Math.min(1, dt * 11)
    { const [c, s] = [Math.cos(m.yaw), Math.sin(m.yaw)]; const k = Math.sign(w.tilt); const free = k && go ? Math.min(this.at.reach(m.x, m.y + EYE - 0.46 * m.low, m.z, -c * k, 0, s * k, 0.75), (this.at.half[0] + Math.sign(c * k) * m.x) / Math.max(0.01, Math.abs(c)), (this.at.half[1] - Math.sign(s * k) * m.z) / Math.max(0.01, Math.abs(s))) - 0.2 : 0; m.side += (k * Math.max(0, Math.min(0.52, free)) - m.side) * Math.min(1, dt * 12) }
    m.aim += ((w.aim && go && !m.load && !g.melee && m.kit !== 'ball' ? 1 : 0) - m.aim) * Math.min(1, dt * 14)
    // --- walking
    const run = w.run && !w.low && !w.tilt && !w.fire && !w.aim && w.z > 0.3 && !m.up
    const speed = 4.7 * this.mode.pace * (m.n === 0 ? 1 + (this.pal?.is.pace ?? 0) : m.chill ? 0.62 : 1) * (1 - m.low * 0.5) * k.quick * (g.slow ?? 1) * (m.roll ? 1.7 : 1) * (run ? 1.32 : 1) * (1 - m.aim * 0.42) * (m.up ? 0.62 : 1) * (m.kit === 'blade' && m.on ? 1.25 : 1) * (m.kit === 'comet' && m.on ? 0.12 : 1)
    const far = Math.max(1, Math.hypot(w.x, w.z))
    const [s, c] = [Math.sin(m.yaw), Math.cos(m.yaw)]
    const [ax, az] = go ? [((s * w.z - c * w.x) / far) * speed, ((c * w.z + s * w.x) / far) * speed] : [0, 0]
    const grip = 1 - Math.exp(-dt * (m.roll ? (m.ground ? 4.5 : 1.2) : m.ground ? 13 : 3))
    m.vx += (ax - m.vx) * grip
    m.vz += (az - m.vz) * grip
    if (jump && m.ground) { m.vy = 6.4; m.ground = false; this.news.push({ k: 'jump', by: m.n }) }
    else if (jump && m.kit === 'ball' && !m.slam) { m.dash = null; m.drop = true; m.roll = true; m.slam = 6; m.vy = -20 }
    // a claw on a rope: it goes where you look, and the ball comes along
    if (pull && m.kit === 'ball' && !m.dash && !m.drop) {
      const [o, f] = [eyeOf(m), dirOf(m.yaw, m.pitch)]
      const d = Math.min(14, this.at.reach(o.x, o.y, o.z, f.x, f.y, f.z, 14))
      m.dash = { x: f.x * 19, y: f.y * 19 + 2.5, z: f.z * 19, t: Math.max(0.15, (d - 0.7) / 19), hit: new Set(), kind: 'ball' }
      m.roll = true; m.ground = false
      this.news.push({ k: 'hook', by: m.n })
    }
    if (m.roll && !m.dash && !m.bump && Math.hypot(m.vx, m.vz) > 5.6) for (const o of this.men) if (!m.bump && o.team !== m.team && !o.dead && Math.hypot(o.x - m.x, o.z - m.z) < 1.15 && Math.abs(o.y - m.y) < 1.2) { m.bump = 0.7; o.vx += m.vx * 0.9; o.vz += m.vz * 0.9; o.vy = 3.5; o.ground = false; this.harm(m, o, 40) }
    m.vy -= 16 * dt
    if (m.kit === 'comet' && go) { const up = w.jump && !m.ground && m.fuel > 0; m.fuel = Math.max(0, Math.min(1, m.fuel + dt * (up ? -0.42 : m.ground ? 0.8 : 0.16))); if (up) m.vy = Math.min(4, m.vy + 27 * dt); if (m.on) m.vy = Math.max(m.vy, -0.4) }
    if (m.dash) {
      const d = m.dash
      Object.assign(m, { vx: d.x, vy: d.y, vz: d.z })
      d.t -= dt
      if (d.kind !== 'hook') for (const o of this.men) if (o.team !== m.team && !o.dead && !d.hit.has(o.n) && Math.hypot(o.x - m.x, o.z - m.z) < (d.kind === 'hammer' ? 1.15 : 1.05) && Math.abs(o.y - m.y) < 1.4) {
        d.hit.add(o.n)
        this.harm(m, o, d.kind === 'hammer' ? 110 : 55)
        if (d.kind === 'ball') { o.vx += d.x * 0.6; o.vz += d.z * 0.6; o.vy = 5; o.ground = false }
        if (d.kind === 'hammer') { o.vx += d.x; o.vz += d.z; o.vy = 4; o.ground = false; o.stun = 0.6; d.t = Math.min(d.t, 0.25) }
      }
      if (d.t <= 0 || !go) { m.dash = null; const k = d.kind === 'ball' ? 0.75 : 0.35; m.vx *= k; m.vz *= k; if (d.kind === 'hook') m.vy = 3; if (d.kind === 'ball') m.vy = Math.max(m.vy * 0.5, 4) }
    }
    // in small steps, so that nobody runs through a wall
    const [ox, oz] = [m.x, m.z]
    const bits = Math.max(1, Math.ceil(Math.hypot(m.vx, m.vz) * dt / 0.25))
    for (let i = 0; i < bits; i++) {
      m.x += (m.vx * dt) / bits
      m.z += (m.vz * dt) / bits
      if (this.at.push(m, m.ground ? undefined : 0.12) && m.dash?.kind === 'hammer') m.dash.t = 0
    }
    m.y += m.vy * dt
    const floor = this.at.floorAt(m.x, m.z, m.y - Math.min(0, m.vy * dt))
    if (m.y <= floor || (m.ground && m.vy <= 0 && m.y - floor < 0.6)) { m.y = floor; m.vy = 0; m.ground = true } else m.ground = false
    if (m.drop && m.ground) {
      m.drop = false
      this.news.push({ k: 'slam', by: m.n }, { k: 'boom', at: { x: m.x, y: m.y + 0.1, z: m.z }, r: 4.5, by: m.n, soft: true })
      for (const o of this.men) if (!o.dead && o.team !== m.team && Math.hypot(o.x - m.x, o.z - m.z) < 4.5 && Math.abs(o.y - m.y) < 1.8) { o.vy = 8.5; o.ground = false; o.up = false; this.harm(m, o, 60) }
    }
    m.y = Math.min(m.y, 9)
    m.pace = Math.min(1.4, Math.hypot(m.x - ox, m.z - oz) / Math.max(dt, 1e-4) / 4.7)
    if (!go) { m.up = false; return }
    // --- the special things
    if (q && m.qs > 0) this.skillQ(m)
    if (e && !m.e) this.skillE(m)
    if (ult && m.ult >= 1 && k.ult) { m.ult = 0; this.news.push({ k: 'ult', by: m.n, kit: m.kit }); this.special(m) }
    if (m.kit === 'comet' && m.on) { if (m.cool <= 0) { m.cool = 0.1; this.toss(m, 'rain', 22, { dmg: 30, blast: 1.9 }, 0.13) } return }
    // --- the gun
    if (m.roll) return
    const mag = magOf(m)
    if (m.load > 0) { if ((m.load -= dt * (m.n === 0 ? 1 + (this.pal?.is.load ?? 0) : 1)) <= 0) { m.load = 0; m.ammo = mag } return }
    if (mag && ((w.load && m.ammo < mag) || m.ammo <= 0) && !(m.kit === 'blade' && m.on)) { m.load = g.load; this.news.push({ k: 'load', by: m.n }); return }
    if (!w.fire || m.cool > 0 || m.up || m.dash || run) return
    this.fire(m)
  }
  private fire(m: Man) {
    const g = gunOf(m)
    m.cool = g.every
    m.shot = 0
    if (g.melee || (m.kit === 'blade' && m.on)) {
      const [far, dmg] = m.kit === 'blade' ? [3.4, 105] : [2.7, g.dmg]
      if (m.kit === 'blade') m.cool = 0.55
      this.news.push({ k: 'swing', by: m.n })
      const f = dirOf(m.yaw, 0)
      for (const o of this.men) {
        if (o.dead || o.team === m.team) continue
        const [dx, dz] = [o.x - m.x, o.z - m.z]
        const d = Math.hypot(dx, dz)
        if (d < far && Math.abs(o.y - m.y) < 1.7 && (d < 0.6 || (dx * f.x + dz * f.z) / d > 0.45) && this.at.sees(eyeOf(m), { x: o.x, y: o.y + 0.9, z: o.z })) { if (m.kit === 'hammer') { o.vx += (dx / Math.max(0.3, d)) * 5; o.vz += (dz / Math.max(0.3, d)) * 5 } this.harm(m, o, dmg) }
      }
      return
    }
    m.ammo -= g.count ?? 1
    const wide = (g.wide + (g.tight - g.wide) * m.aim) * (1 + Math.min(1, m.pace) * 0.5 + (m.ground ? 0 : 0.8)) * (1 - m.low * 0.35)
    if (g.fly) {
      for (let i = 0; i < (g.count ?? 1); i++) this.toss(m, m.kit === 'blade' ? 'star' : 'rocket', g.fly - i * 3, { dmg: g.dmg, blast: g.blast ?? 0, life: 2.4 }, wide)
      this.news.push({ k: 'throw', by: m.n })
      return
    }
    let d = dirOf(m.yaw + (rnd() - 0.5) * 2 * wide, m.pitch + (rnd() - 0.5) * 2 * wide)
    if (m.kit === 'vet' && m.on) { const o = this.nearest(m, 0.75); if (o) { const [x, y, z] = [o.x - m.x, o.y + 0.85 - 0.36 * o.low - eyeOf(m).y, o.z - m.z]; const n = Math.hypot(x, y, z); d = { x: x / n, y: y / n, z: z / n } } }
    this.ray(m, d, g.sharp && m.aim < 0.8 ? g.dmg * 0.4 : g.dmg, g.fades)
    for (let i = 1; i < (g.pellets ?? 1); i++) this.ray(m, dirOf(m.yaw + (rnd() - 0.5) * 2 * wide, m.pitch + (rnd() - 0.5) * 2 * wide), g.dmg, g.fades, true)
  }
  /** whoever is closest to where they are looking, and can be seen */
  nearest(m: Man, cone: number, far = 40): Man | null {
    const f = dirOf(m.yaw, m.pitch)
    let [best, out] = [Math.cos(cone), null as Man | null]
    for (const o of this.men) {
      if (o.dead || o.team === m.team) continue
      const [x, y, z] = [o.x - m.x, o.y + 0.85 - 0.36 * o.low - eyeOf(m).y, o.z - m.z]
      const n = Math.hypot(x, y, z)
      const k = (x * f.x + y * f.y + z * f.z) / Math.max(0.1, n)
      if (n < far && k > best && this.at.sees(eyeOf(m), waist(o))) { best = k; out = o }
    }
    return out
  }
  private skillQ(m: Man) {
    const k = KITS[m.kit]
    m.qs--
    if (m.q <= 0) m.q = k.q.cool
    const f = dirOf(m.yaw, m.pitch)
    if (m.kit === 'trooper') { this.toss(m, 'nade', 13, { vy: f.y * 13 + 3, g: 15, dmg: 105, blast: 3.3, life: 1.5 }); this.news.push({ k: 'throw', by: m.n }) }
    if (m.kit === 'vet') { this.toss(m, 'trio', 27, { dmg: 85, blast: 2.4 }); this.news.push({ k: 'throw', by: m.n }) }
    if (m.kit === 'flash') {
      const w = m.will
      const [s, c] = [Math.sin(m.yaw), Math.cos(m.yaw)]
      let [x, z] = [s * w.z - c * w.x, c * w.z + s * w.x]
      const n = Math.hypot(x, z)
      if (n < 0.2) [x, z] = [s, c]; else [x, z] = [x / n, z / n]
      for (let i = 0; i < 20; i++) { m.x += x * 0.24; m.z += z * 0.24; if (this.at.push(m, m.ground ? undefined : 0.12)) break; m.y = Math.max(m.y, this.at.floorAt(m.x, m.z, m.y)) }
      this.news.push({ k: 'blink', by: m.n })
    }
    if (m.kit === 'hammer') { m.up = false; m.dash = { x: Math.sin(m.yaw) * 13, y: -1, z: Math.cos(m.yaw) * 13, t: 0.95, hit: new Set(), kind: 'hammer' }; this.news.push({ k: 'dash', by: m.n }) }
    if (m.kit === 'blade') { m.dash = { x: f.x * 30, y: f.y * 22, z: f.z * 30, t: 0.24, hit: new Set(), kind: 'blade' }; this.news.push({ k: 'dash', by: m.n }) }
    if (m.kit === 'nap') this.shellAt(m, 2.7, 32)
    if (m.kit === 'ball') { m.roll = !m.roll; m.load = 0; this.news.push({ k: 'dash', by: m.n }) }
    if (m.kit === 'comet') { m.vy = 10.5; m.ground = false; m.fuel = Math.min(1, m.fuel + 0.4); this.news.push({ k: 'jet', by: m.n }) }
    if (m.kit === 'scope') {
      const e = eyeOf(m)
      const d = Math.min(15, this.at.reach(e.x, e.y, e.z, f.x, f.y, f.z, 15))
      m.dash = { x: f.x * 21, y: f.y * 21 + 3.5, z: f.z * 21, t: Math.max(0.1, (d - 0.5) / 21), hit: new Set(), kind: 'hook' }
      m.ground = false
      this.news.push({ k: 'hook', by: m.n })
    }
  }
  private skillE(m: Man) {
    m.e = KITS[m.kit].e.cool
    if (m.kit === 'trooper') { this.heal(m, 60); this.news.push({ k: 'heal', by: m.n }) }
    if (m.kit === 'vet') { this.rings.push({ x: m.x, y: m.y, z: m.z, r: 3, t: 5, heal: true, by: m.n, team: m.team }); this.news.push({ k: 'heal', by: m.n }) }
    if (m.kit === 'flash') { const p = m.was[0]; if (p) { [m.x, m.y, m.z] = p; m.hp = Math.max(m.hp, p[3]) } m.vx = m.vy = m.vz = 0; m.ammo = KITS.flash.gun.mag; m.load = 0; m.safe = 0.3; this.news.push({ k: 'rewind', by: m.n }) }
    if (m.kit === 'nap') { m.nap = 5; m.vx = m.vz = 0; m.up = false; this.news.push({ k: 'heal', by: m.n }) }
    if (m.kit === 'ball') { const n = this.men.filter((o) => o.team !== m.team && !o.dead && Math.hypot(o.x - m.x, o.z - m.z) < 8).length; m.extra = 100 + n * 75; this.news.push({ k: 'shield', by: m.n }) }
    if (m.kit === 'hammer' && (m.up || m.shield > 0)) { m.up = !m.up; this.news.push({ k: 'shield', by: m.n }) }
    if (m.kit === 'blade') { m.back = 2; this.news.push({ k: 'back', by: m.n }) }
    if (m.kit === 'comet') { this.toss(m, 'push', 26, { dmg: 12, blast: 4 }); this.news.push({ k: 'throw', by: m.n }) }
    if (m.kit === 'scope') { const f = dirOf(m.yaw, m.pitch); this.toss(m, 'gas', 12, { vy: f.y * 12 + 2.5, g: 15, dmg: 10, blast: 2.6, life: 2.2 }); this.news.push({ k: 'throw', by: m.n }) }
  }
  /** where they are looking, or as far as anybody can throw a map reference */
  private shellAt(m: Man, r: number, dmg: number) {
    const [e, f] = [eyeOf(m), dirOf(m.yaw, m.pitch)]
    const d = Math.max(3, this.at.reach(e.x, e.y, e.z, f.x, f.y, f.z, 26) - 0.4)
    const [x, z] = [e.x + f.x * d, e.z + f.z * d]
    this.fires.push({ x, y: this.at.floorAt(x, z, e.y + f.y * d), z, by: m.n, left: 7.9, next: 0, r, dmg })
    this.news.push({ k: 'throw', by: m.n })
  }
  private special(m: Man) {
    const f = dirOf(m.yaw, m.pitch)
    if (m.kit === 'ball') for (let i = 0; i < 14; i++) { const a = i * 2.4; const v = 1.5 + (i % 5) * 1.1; this.bolts.push({ n: ++this.n, kind: 'mine', x: m.x, y: m.y + 1.2, z: m.z, vx: Math.cos(a) * v, vy: 4, vz: Math.sin(a) * v, g: 14, by: m.n, dmg: 115, blast: 2.1, life: 15, age: 0 }) }
    if (m.kit === 'flash') this.toss(m, 'sticky', 11, { vy: f.y * 11 + 2, g: 13, dmg: 230, blast: 3.6, life: 1.7 })
    if (m.kit === 'nap') this.shellAt(m, 5.5, 60)
    if (m.kit === 'vet') { m.on = 6; m.load = 0; m.ammo = KITS.vet.gun.mag }
    if (m.kit === 'blade') { m.on = 6.5; m.load = 0; m.qs = 1; m.q = 0 }
    if (m.kit === 'comet') { m.on = 2.6; m.vy = Math.max(2, m.vy) }
    if (m.kit === 'scope') m.on = 11
    if (m.kit === 'hammer') {
      m.up = false
      this.news.push({ k: 'boom', at: { x: m.x + Math.sin(m.yaw) * 2, y: m.y + 0.1, z: m.z + Math.cos(m.yaw) * 2 }, r: 5, by: m.n })
      for (const o of this.men) {
        if (o.dead || o.team === m.team) continue
        const [dx, dz] = [o.x - m.x, o.z - m.z]
        const d = Math.hypot(dx, dz)
        if (d > 10 || Math.abs(o.y - m.y) > 1.6 || Math.abs(turn(Math.atan2(dx, dz) - m.yaw)) > 0.75 || !this.at.sees({ x: m.x, y: m.y + 0.6, z: m.z }, { x: o.x, y: o.y + 0.6, z: o.z })) continue
        o.stun = 2.3; o.vy = 4; o.ground = false; o.up = false
        this.harm(m, o, 50)
      }
    }
  }
  /* --------------------------------------------------------- things in the air */
  private fly(b: Bolt, dt: number): boolean {
    b.age += dt
    b.life -= dt
    const by = this.men[b.by]
    if (b.stuck !== undefined) { const m = this.men[b.stuck]; if (m.dead) b.stuck = undefined; else Object.assign(b, { x: m.x, y: m.y + 0.8, z: m.z }) }
    else {
      b.vy -= b.g * dt
      const v = Math.hypot(b.vx, b.vy, b.vz)
      const far = v * dt
      if (v > 0.05) {
        const d = { x: b.vx / v, y: b.vy / v, z: b.vz / v }
        const h = b.kind === 'nade' || b.kind === 'gas' || b.kind === 'mine' ? { t: this.at.reach(b.x, b.y, b.z, d.x, d.y, d.z, far), man: null, head: false, shield: null } : this.trace(by, b, d, far)
        const hit = h.t < far - 1e-6
        const k = Math.max(0, h.t - (hit ? 0.04 : 0))
        b.x += d.x * k; b.y += d.y * k; b.z += d.z * k
        if (hit) {
          if (h.man && h.man.back > 0 && Math.abs(turn(Math.atan2(-d.x, -d.z) - h.man.yaw)) < 1.2) {
            const q = dirOf(h.man.yaw, h.man.pitch)
            Object.assign(b, { vx: q.x * v, vy: q.y * v, vz: q.z * v, by: h.man.n, life: Math.max(b.life, 1.5) })
            this.news.push({ k: 'clink', at: { x: b.x, y: b.y, z: b.z } })
            return true
          }
          if (h.shield) { if (b.kind !== 'sticky') { this.crack(h.shield, b.dmg); if (b.blast) this.news.push({ k: 'boom', at: { x: b.x, y: b.y, z: b.z }, r: b.blast * 0.6, by: b.by }); return false } b.vx = b.vz = 0 }
          else if (b.kind === 'star') { if (h.man) this.harm(by, h.man, b.dmg * (h.head ? 1.6 : 1), h.head); return false }
          else if (b.kind === 'sticky' && h.man) { b.stuck = h.man.n; b.life = Math.min(b.life, 1) }
          else if (b.kind === 'nade' || b.kind === 'gas' || b.kind === 'sticky' || b.kind === 'mine') {
            // off whatever it met: the floor, or a side
            if (this.at.reach(b.x, b.y, b.z, 0, -1, 0, 0.2) < 0.1) { b.vy = Math.abs(b.vy) * 0.32; b.vx *= 0.34; b.vz *= 0.34; if (b.vy < 0.7) { b.vy = 0; b.g = 0 } if (b.kind === 'gas') b.life = 0; if (b.kind === 'sticky' || b.kind === 'mine') b.vx = b.vz = b.vy = b.g = 0 }
            else if (this.at.reach(b.x, b.y, b.z, Math.sign(b.vx), 0, 0, 0.2) < 0.15) b.vx *= -0.35; else b.vz *= -0.35
          } else b.life = 0
        }
        if (Math.abs(b.x) > this.at.half[0] + 3 || Math.abs(b.z) > this.at.half[1] + 3) return false
      }
    }
    // it waits until somebody comes for a closer look
    if (b.kind === 'mine') { if (b.life <= 0) return false; if (b.age > 0.9 && this.men.some((o) => !o.dead && o.team !== by.team && Math.hypot(o.x - b.x, o.z - b.z) < 1.35 && Math.abs(o.y - b.y) < 1.4)) b.life = 0 }
    if (b.life > 0) return true
    if (b.kind === 'gas') { this.news.push({ k: 'boom', at: { x: b.x, y: b.y, z: b.z }, r: b.blast, by: b.by, soft: true }); this.rings.push({ x: b.x, y: Math.max(0, b.y - 0.1), z: b.z, r: b.blast, t: 5, heal: false, by: b.by, team: by.team }) }
    else if (b.blast) this.boom(b, b.blast, b.dmg, by, b.kind === 'push')
    return false
  }
  /* --------------------------------------------------------- those who think for themselves */
  private wits(m: Man, dt: number) {
    const w = m.will
    Object.assign(w, STILL())
    const g = gunOf(m)
    if ((m.think -= dt) <= 0) {
      m.think = 0.22 + rnd() * 0.16
      m.lean = rnd() < 0.25 ? -m.lean : m.lean
      let [best, foe] = [99, -1]
      for (const o of this.men) {
        if (o.dead || o.team === m.team || o.safe > 0.3) continue
        const d = Math.hypot(o.x - m.x, o.z - m.z)
        if (d > this.mode.see) continue
        const ahead = Math.abs(turn(Math.atan2(o.x - m.x, o.z - m.z) - m.yaw)) < 1.25 || d < 4.5 || m.foe === o.n
        // a little less keen on somebody the others are already busy with
        const crowd = this.men.filter((q) => q !== m && q.team === m.team && q.foe === o.n).length
        if (ahead && d + crowd * 5 < best && d < this.mode.see && this.at.sees(eyeOf(m), { x: o.x, y: o.y + 1 - 0.42 * o.low, z: o.z })) { best = d + crowd * 5; foe = o.n }
      }
      if (foe >= 0 && foe !== m.foe) { m.shot = Math.min(m.shot, 0); m.off = [(rnd() - 0.5) * 0.34, (rnd() - 0.5) * 0.16]; m.seen = this.t + 0.2 + (1 - this.sharp) * 0.5 }
      if (foe >= 0) { m.foe = foe; const o = this.men[foe]; m.seek = { x: o.x, y: o.y, z: o.z } } else m.foe = -1
      // where to
      const low = m.hp < KITS[m.kit].hp * 0.4
      const near = <T extends P3 & { wait: number }>(list: T[], far: number) => list.filter((p) => !p.wait && Math.hypot(p.x - m.x, p.z - m.z) < far).sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0]
      const pack = low ? near(this.packs, 14) : undefined
            const bare = this.mode.alone && !m.bag[0]
      const z = this.zone
      // out of the way of the ring, and in good time
      const out = z && (Math.hypot(m.x - z.next[0], m.z - z.next[1]) > z.next[2] * 0.85 + 1 && (z.moving || z.t < 10 + m.n * 1.3))
      const home = out ? { x: z.next[0] + (m.off[0] * 3) * z.next[2] * 0.5, z: z.next[1] + (m.off[1] * 3) * z.next[2] * 0.5 } : undefined
      const thing = !home && !pack && m.kit === 'trooper' && (m.foe < 0 || (bare && Math.hypot(this.men[m.foe].x - m.x, this.men[m.foe].z - m.z) > 5)) ? this.loot.filter((q) => Math.hypot(q.x - m.x, q.z - m.z) < (this.mode.alone ? 30 : 9) && this.wants(m, q.what) > 0 && this.inside(q.x, q.z)).sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0] : undefined
      const c = this.cart
      const job = c?.job(this.men.filter((q) => q.bot && !q.dead && q.team === m.team && q.n < m.n).length, m.team, m.kit, this.men.some((q) => q !== m && !q.dead && q.team === m.team && Math.hypot(q.x - c.x, q.z - c.z) < NEAR))
      const away = job ? Math.hypot(job.x - m.x, job.z - m.z) : 0
      // whatever else is going on: first where you are needed
      const to = home ?? pack ?? thing ?? (job && away > job.far ? job : undefined)
      if (job) m.seek = null
      if (job && !to && (m.foe < 0 || job.high)) m.path = away > 1.2 && m.foe < 0 ? this.at.route(m, job.x, job.z) : []
      else
      if (to) m.path = this.at.route(m, to.x, to.z)
      else if (m.foe >= 0) {
        const o = this.men[m.foe]
        const d = Math.hypot(o.x - m.x, o.z - m.z)
        const want = g.melee || (m.kit === 'blade' && m.on) ? 1.6 : m.kit === 'flash' ? 6 : m.kit === 'scope' ? 16 : m.kit === 'trooper' ? ARMS[m.bag[m.slot] ?? 'rifle'].far : 9
        m.path = d > want * 1.25 ? this.at.route(m, o.x, o.z) : []
      } else if (m.seek) { m.path = this.at.route(m, m.seek.x, m.seek.z); if (Math.hypot(m.seek.x - m.x, m.seek.z - m.z) < 1.6 || !m.path.length) m.seek = null }
      if (!c && !m.seek && m.foe < 0 && !to) for (let i = 0; i < 12; i++) {
        const [hx, hz] = this.at.half
        // the other end; or anywhere the ring still leaves
        const [x, z] = this.zone ? [this.zone.next[0] + (rnd() * 2 - 1) * Math.min(hx - 3, this.zone.next[2] * 0.8), this.zone.next[1] + (rnd() * 2 - 1) * Math.min(hz - 3, this.zone.next[2] * 0.8)] : [(m.team ? -1 : 1) * (rnd() * (hx - 1) - 4), rnd() * (hz * 2 - 4) - hz + 2]
        if (this.at.openAt(x, z)) { m.seek = { x, y: 0, z }; break }
      }
    }
    const o = m.foe >= 0 ? this.men[m.foe] : null
    if (o?.dead) m.foe = -1
    while (m.path.length && Math.hypot(m.path[0][0] - m.x, m.path[0][1] - m.z) < (m.path.length > 1 ? 0.75 : 0.3)) m.path.shift()
    const step = m.path[0]
    let [gx, gz] = step ? [step[0] - m.x, step[1] - m.z] : [0, 0]
    const n = Math.hypot(gx, gz)
    if (n > 0.01) { gx /= n; gz /= n }
    let [yaw, pitch] = [m.yaw, 0]
    if (o && !o.dead) {
      const [dx, dy, dz] = [o.x - m.x, waist(o).y - eyeOf(m).y, o.z - m.z]
      const d = Math.hypot(dx, dz)
      const lead = g.fly && !(m.kit === 'blade' && m.on) ? d / g.fly : 0
      yaw = Math.atan2(dx + o.vx * lead, dz + o.vz * lead) + m.off[0]
      pitch = Math.atan2(dy - (g.blast ? 0.6 : 0), d) + m.off[1]
      // the longer they look, the better it gets, and then it wanders off again
      const calm = Math.exp(-dt * (1.1 + this.sharp * 1.9))
      const wild = (0.62 - this.sharp * 0.3) * Math.sqrt(dt)
      m.off = [m.off[0] * calm + (rnd() - 0.5) * wild * 0.55, m.off[1] * calm + (rnd() - 0.5) * wild * 0.32]
      const sideways = m.path.length ? 0.35 : 0.9
      const [sx, sz] = [Math.cos(yaw) * m.lean, -Math.sin(yaw) * m.lean]
      gx += sx * sideways; gz += sz * sideways
      const ready = this.t > m.seen && Math.abs(turn(yaw - m.yaw)) < 0.25
      const melee = g.melee || (m.kit === 'blade' && m.on > 0)
      w.fire = ready && (melee ? d < 3 : true) && (g.auto ? Math.sin(this.t * 2.1 + m.n * 2) > -0.72 : m.aim > 0.9 && m.cool <= 0 && Math.hypot(...m.off) < 0.035)
      w.aim = !melee && (!!g.sharp || (d > 9 && !g.fly))
      // without powers people take their time: a knee on the ground, and a look round the side
      if (!this.mode.powers && !melee) { w.low = d > 7 && Math.sin(this.t * 0.6 + m.n * 2.4) > 0.1; if (w.low) { gx *= 0.4; gz *= 0.4 } }
      const odds = (perSecond: number) => rnd() < perSecond * dt
      if (ready) {
        if (m.kit === 'trooper') { w.q = d > 5 && d < 14 && odds(0.25); w.e = m.hp < 55 && odds(1.5) }
        if (m.kit === 'flash') { w.q = odds(m.hurt < 1 ? 1.6 : 0.35); w.e = m.hp < 45 && odds(3); w.ult = d < 5 && odds(1) }
        if (m.kit === 'vet') { w.q = d < 16 && odds(0.6); w.e = m.hp < 110 && odds(1.5); w.ult = odds(0.8) }
        if (m.kit === 'hammer') { w.q = d > 3.5 && d < 11 && odds(0.7); w.e = m.up ? d < 3 || odds(0.4) : d > 6 && m.shield > 200 && odds(1.2); w.ult = d < 7 && odds(1.5) }
        if (m.kit === 'blade') { w.q = d < 7 && odds(m.on ? 2.5 : 0.8); w.e = m.hurt < 0.5 && odds(1.6); w.ult = d < 9 && odds(0.8) }
        if (m.kit === 'comet') { w.q = odds(0.35); w.jump = m.fuel > 0.25 && Math.sin(this.t * 1.7 + m.n) > 0; w.e = d < 5 && odds(0.8); w.ult = d < 15 && odds(0.7) }
        if (m.kit === 'scope') { w.q = d < 5 && odds(0.8); w.e = d < 11 && odds(0.4); w.ult = odds(0.5) }
        if (m.kit !== 'comet') w.jump = odds(0.22)
      }
    } else {
      m.foe = -1
      if (n > 0.01) yaw = Math.atan2(gx, gz)
      // standing guard: down the road, not at the wall
      else if (this.cart) yaw = m.team === this.cart.side ? Math.PI / 2 : -Math.PI / 2
      w.load = !!g.mag && m.ammo < magOf(m) * 0.5
      w.run = true
      if (m.up) w.e = true
    }
    const most = dt * (o ? 5.5 + this.sharp * 3 : 6)
    m.yaw += Math.max(-most, Math.min(most, turn(yaw - m.yaw)))
    m.pitch += Math.max(-most, Math.min(most, pitch - m.pitch))
    // which way that is, for somebody facing this way
    const [s, c] = [Math.sin(m.yaw), Math.cos(m.yaw)]
    w.z = gx * s + gz * c
    w.x = gz * s - gx * c
    // up against something: hop
    if (n > 0.5 && m.pace < 0.12 && m.ground && rnd() < dt * 3) w.jump = true
  }
  step(dt: number) {
    if (this.phase === 'over') return
    this.t += dt
    if (this.phase === 'count' || this.phase === 'pause') {
      const n = Math.ceil(this.wait)
      this.wait -= dt
      if (this.wait <= 0) { this.wait = 0; if (this.phase === 'pause') this.again(); else { this.phase = 'play'; this.news.push({ k: 'tick', n: 0 }) } } else if (this.phase === 'count' && Math.ceil(this.wait) !== n && n <= 4) this.news.push({ k: 'tick', n: Math.ceil(this.wait) })
    } else if (this.cart) this.left = Math.max(0, this.left - dt)
    else if ((this.left -= dt) <= 0) { this.left = 0; if (this.mode.pay) this.settle(); else { if (this.mode.alone) this.place = this.place || this.up(); this.end() } return }
    const s = this.ship
    if (s && this.phase === 'play') { s.u += (dt * KNOTS) / Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]); [s.x, s.z] = [0, 1].map((i) => s.from[i] + (s.to[i] - s.from[i]) * s.u); if (s.u >= 1.25) this.ship = null }
    for (const m of this.men) {
      if (m.dead) { if ((m.dead -= dt) <= 0) this.born(m); continue }
      if (m.sky) { this.glide(m, dt); continue }
      if (m.bot && this.phase === 'play') this.wits(m, dt)
      this.live(m, dt)
    }
    this.pal?.step(this, dt)
    if (this.cheat && !this.me.on) this.me.ult = 1
    // alone, and down: a moment to see who it was, and that was it
    if (this.mode.alone && !this.me.bot && this.me.dead && this.t - this.me.fell > 3.5) return this.end()
    if (this.cheat && this.mode.pay) this.me.cash = 16000
    if (this.phase === 'play') { this.things(dt); this.ring(dt); if (this.cart) this.roll(dt); if (this.mode.pay) this.settle() }
    // nobody stands inside anybody
    for (const a of this.men) for (const b of this.men) {
      if (a.n >= b.n || a.dead || b.dead || a.sky || b.sky || Math.abs(a.y - b.y) > TALL) continue
      const [dx, dz] = [b.x - a.x, b.z - a.z]
      const d = Math.hypot(dx, dz)
      if (d < R * 2 && d > 0.001) { const k = (R * 2 - d) / d / 2; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; this.at.push(a); this.at.push(b) }
    }
    const air = this.bolts
    this.bolts = []
    for (const f of this.fires) {
      f.left -= dt; f.next -= dt
      if (f.next > 0 || f.left > 7) continue
      f.next = 0.17
      const [a, r] = [rnd() * 6.283, Math.sqrt(rnd()) * f.r]
      this.bolts.push({ n: ++this.n, kind: 'rain', x: f.x + Math.cos(a) * r, y: f.y + 9, z: f.z + Math.sin(a) * r, vx: 0, vy: -19, vz: 0, g: 0, by: f.by, dmg: f.dmg, blast: 1.9, life: 2, age: 0 })
    }
    this.fires = this.fires.filter((f) => f.left > 0)
    const kept = air.filter((b) => this.fly(b, dt))
    this.bolts.unshift(...kept)
    for (const r of this.rings) {
      r.t -= dt
      for (const m of this.men) if (!m.dead && Math.hypot(m.x - r.x, m.z - r.z) < r.r && Math.abs(m.y - r.y) < 2) { if (r.heal && m.team === r.team) this.heal(m, 34 * dt); if (!r.heal && m.team !== r.team) this.harm(this.men[r.by], m, 26 * dt, false, r) }
    }
    this.rings = this.rings.filter((r) => r.t > 0)
    // a capsule changes you only if you say so: whoever you brought stays yours
    this.pad = null
    for (const p of this.pads) {
      if (p.wait) { if ((p.wait = Math.max(0, p.wait - dt)) === 0) p.kit = this.next(); continue }
      const m = this.me
      if (!m.bot && !m.dead && p.kit !== m.kit && Math.hypot(m.x - p.x, m.z - p.z) < 1.1 && Math.abs(m.y - p.y) < 0.9) this.pad = p
    }
    for (const p of this.packs) {
      if (p.wait) { p.wait = Math.max(0, p.wait - dt); continue }
      const m = this.men.find((q) => !q.dead && Math.hypot(q.x - p.x, q.z - p.z) < 0.8 && Math.abs(q.y - p.y) < 0.8 && q.hp < KITS[q.kit].hp - 5)
      if (m) { this.heal(m, 90); p.wait = 14; this.news.push({ k: 'heal', by: m.n }) }
    }
  }
}
