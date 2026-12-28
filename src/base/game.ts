import { PERSON } from './person.ts'
import { AGAIN, busyWith, poseOf, SHELL, STILL, TRICK } from './trick.ts'
import type { SeedId } from './farm.ts'
import { aloft, type Flight, IN, SEAT, watch } from './flight.ts'
import { Ball } from './ball.ts'
import { Cash, type Storm } from './cash.ts'
import { type Climb, eyeOn, LONG, stepOf, whereOn } from './climb.ts'
import type { Move } from './kits.ts'
import { type Cast, goes, liftAt, partAt, styleOf, TIMES } from './sign.ts'
import { type ActId, ACTS, type Hop, hopOf } from './acts.ts'
import { type Choir, Planks, Rope, type RopeNews } from './beat.ts'
import { RIDE, type Vehicle } from './gear.ts'
import type { L } from '../i18n/types.ts'
import { Arena } from './arena.ts'
import { Combine } from './gallery.ts'
import { City } from './city.ts'
import { Deep, type DeepNews } from './deep.ts'
import { CAR, Race, type RaceNews } from './race.ts'
import { CAR_SPOT, kerb, stroll } from './road.ts'
import { Side, type SideNews, steer } from './sideways.ts'
import type { Clash } from './clash.ts'
import type { Pulled } from './dig.ts'
import { Trek } from './planet.ts'
import type { Shape } from './shapes.ts'
import type { ItemId } from './items.ts'
import { Wild } from './finds.ts'
import { type Life, NEW_LIFE, Rod } from './life.ts'

/** The secret base's rules, free of rendering: where you can walk, what you can use, how you get there. */
export type View = 'classic' | 'third' | 'first'
export const HEROES = ['tin', 'mole', 'elf', 'nova', 'goggles', 'catcher', 'duel', 'sage', 'biker', 'scout', 'jumper', 'sword', 'pioneer', 'carton', 'sheet', 'frog', 'cube', 'doc', 'boy'] as const
export type HeroId = (typeof HEROES)[number]
/** the four who wait by the door until you say otherwise */
export const CREW: HeroId[] = ['tin', 'mole', 'elf', 'nova']
/** what you can turn into yourself */
export const CHANGES = ['flame', 'light', 'beetle', 'giant', 'sun', 'horn', 'gold', 'armor', 'asura', 'fairy', 'mask', 'drake', 'tails', 'gears', 'moon'] as const
export type FormId = (typeof CHANGES)[number] | /** on loan: one of seven, for as long as it lasts; never kept, never on a list */ 'sin'
/** whole people to change into, each with shapes of their own; everybody knows these from the start */
export const FAMOUS = ['mask', 'drake', 'tails', 'gears', 'gold', 'moon'] as const satisfies readonly FormId[]
/** how long a car stands where you locked it */
export const LEFT = 9
/** how long that takes, in seconds */
export const MORPH = 3.4
export type AreaId = 'farm' | 'foot' | 'stadium' | 'ship' | 'room' | 'isle' | 'quay' | 'cards' | 'pets' | 'arena' | 'planet' | 'city' | 'gold' | 'peak' | 'dorm' | 'dorm4' | 'lesson' | 'canteen' | 'library' | 'studio' | 'gym' | 'club' | 'bench' | 'mall' | 'desk' | 'clinic' | 'b117' | 'castle' | 'hat' | 'tent' | 'cafe' | 'lab' | 'couch' | 'den' | 'dark' | 'street' | 'side' | 'road' | 'deep' | 'toys' | 'fairy'
/** the big cards you can turn over */
export type CardId = 'crescent' | 'plumes' | 'wyrm' | 'mage'
export type Act = { map: true } | { /** the counter of the bank */ bank: true } | { /** back into the car you got out of */ board: true } | { /** rehearse a festival: that one, or whichever you choose */ show: string | null } | { /** off the rack in the hall */ toy: import('./war/toys.ts').ToyId | 'box' } | { /** and somebody to use it on */ bell: true } | { /** through this gate, into a match */ war: import('./war/modes.ts').ModeId } | { match: import('./play/sports.ts').Sport; /** the middle of the court, if not one of the stadium’s */ at?: V3 } | { /** conduct whoever stands there */ sing: true } | { hero: HeroId } | { say: L[]; then?: AreaId } | { draw: L[]; /** one of the cards you can carry, while there are any left */ pack?: true } | { summon: CardId } | { /** what your partner may become, and what beats what */ altar: L[] } | { go: AreaId; /** and right up to this, there */ to?: string } | { fly: AreaId } | { /** a wild one: who, and about how old. `first`: it simply comes along if you have nobody yet */ wild: import('./mon.ts').LineId; lv: number; first?: true } | { /** one of three, for whoever has nobody yet */ starter: true } | { /** another trainer: see rivals.ts */ rival: string } | { href: string; /** what it is, before you go */ about?: L } | { play: true } | { weather: true } | { plot: number } | { /** the shed: everything about the farm */ barn: 'seeds' | 'bins' | 'mates' } | { errands: L[] } | { fish: true } | { pot: true } | { shake: L[] } | { shop: L[] } | { moon: string } | { cap: true } | { form: FormId } | { loot: true } | { moo: true } | { poke: string } | { ore: number } | { kit: L[] } | { ride: true } | { launch: true } | { reel: true } | { suit: true } | { bench: true } | { /** see finds.ts */ find: number } | { /** does something of its own: see odd.ts */ odd: import('./odd.ts').OddId; lines: L[] } | { duel: string } | { swap: true } | { build: L[] } | { raise: true } | { tour: L[]; sees: Close[] } | { combine: true } | { crew: true } | { gift: L[] } | { charm: L[] } | { clash: true } | { meteor: true } | { same: true } | { /** sit down to a game: see play/Table */ table: 'trio' | 'xiangqi' | 'go' | 'gomoku' | 'typing' | 'emblem' | 'auto' | 'rift' | 'kitchen' | 'cellar' }
/** something to use; `h` is how high its marker floats */
export type Spot = { id: string; x: number; z: number; r: number; h: number; name: L; act: Act; at?: Box; see?: Close; /** no marker: you have to come across it */ quiet?: boolean; /** worth finding: always on the small map, by this name */ mark?: L; /** how high up it is, where you can only go sideways */ y?: number }
/** the thing itself, as a box to click on and to look at: middle, half size, height */
export type Box = { x: number; z: number; w: number; d: number; h: number; /** where it starts, if not on the ground */ y?: number }
/** a close look: from where, at what; or, for something flat, how much of it has to fit */
export type Close = { look: V3; eye?: V3; fit?: { w: number; h: number; from: V3 }; /** how wide the lens is */ fov?: number; /** keep up, rather than drift in */ quick?: boolean; /** you are being drawn by somebody else */ hide?: boolean; /** you are what is being looked at */ you?: boolean; /** measured from where you stand, for somebody of size 1 */ self?: boolean }
type V3 = [number, number, number]
export type Block = { x: number; z: number; r: number } | { x: number; z: number; w: number; d: number }
export type AreaRules = {
  id: AreaId
  name: L
  /** half size of the walkable rectangle */
  half: [number, number]
  /** how big a person is here; left out, PERSON. The smaller, the bigger the place */
  size?: number
  /** and how big those who live here are drawn, where they are people like you */
  folk?: number
  /** how far it really goes north, if that is less: the picture from above stops there */
  north?: number
  /** and south, the same */
  south?: number
  /** land with a coast of its own shape */
  within?: (x: number, z: number, pad: number) => boolean
  /** a round island: walkable radius */
  disc?: number
  /** a round island you can swim round: how far out */
  sea?: number
  /** a second, smaller piece of land, with a bridge of planks to it along z */
  shoal?: { x: number; z: number; r: number }
  /** a second round piece of ground, and the bridge to it */
  islet?: { x: number; z: number; r: number; bridge: { x: number; z: number; w: number; d: number } }
  /** nobody flies over these */
  nofly?: { x: number; z: number; r: number }[]
  /** where the area's (0, 0, 0) sits in the world */
  origin?: [number, number, number]
  /** round platforms you step up onto */
  steps?: { x: number; z: number; r: number; h: number }[]
  /** indoors: the third-person camera stays under this */
  roof?: number
  /** things overhead the camera has to stay out of */
  over?: (x: number, y: number, z: number) => boolean
  /** seen from the side, with weight: see side.ts */
  side?: true
  /** you are in a car, and stay there: see race.ts */
  drive?: true
  /** under water: you float, and swim up; see deep.ts */
  deep?: true
  /** chalk squares on the ground: see acts.ts */
  hops?: Hop[]
  spawn: [number, number, number]
  blocks: Block[]
  spots: Spot[]
}

/** what a spot is about: its own place, or the nearest thing standing next to it */
export function boxOf(area: AreaRules, s: Spot): Box {
  if (s.at) return s.at
  const self: Box = { x: s.x, z: s.z, w: Math.min(0.75, s.r), d: Math.min(0.75, s.r), h: s.h - 0.2 }
  if ('pet' in s.act || 'go' in s.act) return self
  let [best, bd] = [self, 1.7]
  for (const b of area.blocks) {
    const [w, d] = 'r' in b ? [b.r, b.r] : [b.w / 2, b.d / 2]
    const gap = 'r' in b ? Math.hypot(s.x - b.x, s.z - b.z) - b.r : Math.hypot(Math.max(0, Math.abs(s.x - b.x) - w), Math.max(0, Math.abs(s.z - b.z) - d))
    if (gap < bd) [best, bd] = [{ x: b.x, z: b.z, w, d, h: s.h - 0.2 }, gap]
  }
  return best
}
/** where to stand and look when something is being told about it */
export function closeOf(area: AreaRules, s: Spot): Close | null {
  if (s.see) return s.see
  const b = boxOf(area, s)
  if (b.x === s.x && b.z === s.z) return null
  // a long thing is looked at where you stand, not at its far middle
  const [tx, tz] = [Math.max(b.x - b.w * 0.6, Math.min(b.x + b.w * 0.6, s.x)), Math.max(b.z - b.d * 0.6, Math.min(b.z + b.d * 0.6, s.z))]
  const [dx, dz] = [s.x - tx, s.z - tz]
  const l = Math.hypot(dx, dz) || 1
  const y = b.y ?? 0
  const tall = b.h - y
  const back = Math.max(l + 0.35, 1.5 + tall * 0.35)
  return { look: [tx, y + tall * 0.52, tz], eye: [tx + (dx / l) * back, y + Math.max(1.25, tall * 0.72), tz + (dz / l) * back] }
}

const RADIUS = 0.32
const CELL = 0.3
const SPEED = 3.7
/** how high you fly, and where the beach ends */
const ALOFT = 2.6
const BEACH = 1.3
export type Prop = { /** which thing did it, and how high */ id?: ItemId; y?: number; kind: 'slash' | 'wave' | 'throw' | 'slam' | 'drop' | 'portal' | 'door' | 'block' | 'ring' | 'bubbles' | 'bolt' | 'void' | 'home'; x: number; z: number; yaw: number; t: number }

/** in a car you need more room */
const WIDER = 0.58
/** once you are up, you are up for this long */
export const WAKE = 12
export class Game {
  /** what you were asked to do with your body, and for how long now */
  act: { id: ActId; t: number } | null = null
  /** seconds without a step */
  still = 0
  /** what you brought along and are using: see gear.ts */
  car: Vehicle | null = null
  /** your own car, on the roads */
  own: Vehicle | null = null
  /** in the seaplane */
  flight: Flight | null = null
  /** on the 256 steps */
  climb: Climb | null = null
  onClimb: (step: number, before: number) => void = () => {}
  private flightY = 0
  onLand: () => void = () => {}
  /** seconds of flame left */
  jet = 0
  hook: { x: number; z: number; fx: number; fz: number; t: number } | null = null
  private lying: { x: number; z: number; yaw: number; t: number } | null = null
  /** not tired again until then, in seconds */
  awake = 0
  get bed() { return this.lying }
  /** however it ends, walking off, a blow, a skill or a door, it is a while before the next one */
  set bed(b: { x: number; z: number; yaw: number; t: number } | null) { if (!b && this.lying) this.awake = performance.now() / 1000 + WAKE; this.lying = b }
  /** the last square of chalk you stood on */
  private hopped = -1
  onHop: (n: number) => void = () => {}
  x = 0
  z = 0
  yaw = 0
  /** 0 … 1, for the walk cycle */
  pace = 0
  /** seconds left of being much faster */
  rush = 0
  /** and how much faster it makes you */
  boost = 1.9
  /** what you ate: seconds left of jumping, of luck, and of being another size */
  spring = 0
  luck = 0
  bulk = { to: 1, left: 0, now: 1 }
  /** what is being eaten: how big it started, and how long ago */
  bite: { id: SeedId; t: number } | null = null
  /** the long way of eating one particular fruit */
  feast: import('./feast.ts').Feast | null = null
  /** down it comes, all round you; false where there is no room for it */
  shower() {
    const cash = new Cash(this.x, this.z, (x, z) => this.free(x, z) && !(this.area.sea && this.offshore(x, z) > 0))
    if (cash.bills.length < 12) return false
    this.cash = cash
    return true
  }
  /** the red one after its update: tanks and nozzles, how long since they came, how far into the jump, and what is left of the shove after it */
  winged = false
  tuned: number | null = null
  flip: number | null = null
  surge = 0
  /** what the car is showing off: which, since when, and which way it faced */
  trick: { car: Vehicle; t: number; yaw: number; /** what it is shooting at */ far: number } | null = null
  private rested = 0
  /** true if it is off */
  show(at?: { x: number; z: number } | null) {
    const car = this.car
    if (!car || !this.ride || !TRICK[car] || this.trick || this.rested > 0 || this.flip !== null || this.surge) return false
    let far = SHELL.far
    // the gun finds whoever is nearest
    if (at && TRICK[car].way === 'shell') { this.yaw = Math.atan2(at.x - this.x, at.z - this.z); far = Math.max(1.6, Math.min(SHELL.most, Math.hypot(at.x - this.x, at.z - this.z))) }
    this.trick = { car, t: 0, yaw: this.yaw, far }
    this.path = []
    return true
  }
  private get pose() { return this.trick ? poseOf(this.trick.car, this.trick.t) : STILL }
  private showing(dt: number) {
    this.rested = Math.max(0, this.rested - dt)
    const q = this.trick
    if (!q) return
    const k = TRICK[q.car]!
    if (this.car !== q.car) { this.trick = null; return }
    const was = q.t
    q.t += dt
    const at = (s: number) => was < s && q.t >= s
    if (k.way === 'launch' && at(0.6)) { this.surge = 0.8; this.rush = Math.max(this.rush, 3.2); this.boost = Math.max(1.9, this.boost) }
    if (k.way === 'wheelie' && at(0.4)) { this.rush = Math.max(this.rush, 2.4); this.boost = Math.max(1.7, this.boost) }
    if ((k.way === 'siren' || k.way === 'last') && at(0.02)) { this.rush = Math.max(this.rush, 5); this.boost = Math.max(k.way === 'last' ? 2 : 1.7, this.boost) }
    if (k.way === 'spin' || k.way === 'drift') {
      this.yaw = q.yaw + poseOf(q.car, Math.min(q.t, k.len)).turn
      // the tail goes wide: a circle on the ground, as far as there is room
      if (k.way === 'drift') { const a = this.yaw - 0.7; const v = 4.6 * Math.sin(Math.min(1, q.t / k.len) * Math.PI); const [nx, nz] = [this.x + Math.sin(a) * v * dt, this.z + Math.cos(a) * v * dt]; if (this.free(nx, nz)) [this.x, this.z] = [nx, nz] }
      if (this.view !== 'classic' && q.t >= k.len) this.look.yaw = this.yaw
    }
    if (q.t >= k.len) { this.trick = null; this.rested = AGAIN }
  }
  /** once, backwards, at the top, and in no hurry */
  get flipTurn() { if (this.trick) return this.pose.pitch; const u = Math.min(1, Math.max(0, ((this.flip ?? 0) - 0.95) / 1.4)); return u && u < 1 ? -u * u * (3 - 2 * u) * Math.PI * 2 : 0 }
  /** it squats, goes up on its own air, hangs there, and is let down gently */
  get flipUp() {
    const t = this.flip
    if (t === null) return this.pose.up
    const ease = (u: number) => u * u * (3 - 2 * u)
    if (t < 0.5) return -0.07 * Math.sin((t / 0.5) * Math.PI * 0.5)
    if (t < 1.3) return 5.4 * (1 - (1 - (t - 0.5) / 0.8) ** 2.4)
    if (t < 2.3) return 5.4 + Math.sin((t - 1.3) * Math.PI) * 0.35
    if (t < 3.3) return 5.4 * (1 - ease(t - 2.3))
    return -0.09 * Math.sin(Math.min(1, (t - 3.3) / 0.25) * Math.PI)
  }
  /** how hard the four at the corners blow (front, back), and the four behind */
  get gas(): [number, number, number] {
    const t = this.flip
    const behind = this.surge > 0 ? 1 : this.winged && this.rush > 0 && this.pace > 0.1 ? 0.55 : 0
    if (t === null) return [0, 0, behind]
    if (t < 0.5) return [t * 0.3, t * 0.3, 0]
    if (t < 1.3) return [1, 1 - (t - 0.5) * 0.4, 0]
    // short puffs, front and back in turn, that is all it takes to turn over
    if (t < 2.3) { const on = Math.sin(t * 26) > 0; return [on ? 0.6 : 0.08, on ? 0.08 : 0.6, 0] }
    return t < 3.3 ? [0.45 + (t - 2.3) * 0.55, 0.45 + (t - 2.3) * 0.55, 0] : [0, 0, 0]
  }
  /** the blue one has two gears; and stays behind for a while when it has been locked */
  crawl = false
  parked: { car: Vehicle; x: number; z: number; yaw: number; t: number } | null = null
  /** the lamps in front, whatever you are in: off, dipped, full beam */
  lamps: 0 | 1 | 2 = 0
  /** out of the car, on whichever side has room */
  getOut() {
    if (!this.ride || !this.car) return false
    const { x, z, yaw, car } = this
    if (this.flip !== null) return false
    this.trick = null
    this.ride = 0
    this.car = null
    const side = [1, -1].flatMap((s) => [1.15, 1.5].map((d) => [x + Math.cos(yaw) * s * d, z - Math.sin(yaw) * s * d] as const)).find(([a, b]) => this.free(a, b)) ?? [x - Math.sin(yaw) * 1.9, z - Math.cos(yaw) * 1.9]
    if (this.free(side[0], side[1])) [this.x, this.z] = [side[0], side[1]]
    this.parked = { car, x, z, yaw, t: 0 }
    // walk off without looking back
    this.yaw = Math.atan2(this.x - x, this.z - z)
    this.path = []
    this.act = { id: 'lock', t: 0 }
    return true
  }
  /** off the ground by your own legs */
  hop = { y: 0, v: 0, twice: false, /** 0 to 1 */ spin: 1 }
  /** a second jump in the air */
  nimble = false
  /** money on the ground, if somebody has made it rain */
  cash: Cash | null = null
  /** what the big move of the rich one leaves behind: it goes on by itself while you walk about */
  storm: Storm | null = null
  /** the fruit that turns up for one person only */
  stray: { x: number; z: number; t: number } | null = null
  ball: Ball | null = null
  /** when there is another one, in seconds */
  rollFree = 0
  onBall: (n: 'land' | 'over' | 'burst') => void = () => {}
  /** out of it, for whatever reason */
  unroll(why?: 'over' | 'burst') { this.ride = 0; this.car = null; if (this.ball) { this.rollFree = performance.now() / 1000 + this.ball.price; this.ball = null } if (why) this.onBall(why) }
  /** anybody can; those who fight for a living can do it again in the air. 1: off the ground, 2: again */
  jumpUp(): 0 | 1 | 2 {
    // a ball bounces, once
    if (this.car === 'roll' && this.ride && !this.busy && !this.up && !this.area.side && !this.area.drive) { if (this.hop.y > 0) return 0; Object.assign(this.hop, { v: 6.4, y: 0.01, twice: true, spin: 1 }); return 1 }
    if (this.busy || this.ride || this.up || this.swim || this.hook || this.cast || this.bed || this.act || this.jet > 0 || this.alt > 0.05 || this.fly || this.shroom || this.trek.riding || this.area.side || this.area.drive || this.area.deep) return 0
    const h = this.hop
    if (h.y > 0) {
      if (h.twice || !this.nimble) return 0
      Object.assign(h, { v: this.spring > 0 ? 7 : 5.6, twice: true, spin: 0 })
      return 2
    }
    Object.assign(h, { v: this.spring > 0 ? 7.4 : 5.2, y: 0.01, twice: false, spin: 1 })
    return 1
  }
  /** once round, tucked in, on the second one */
  get hopTurn() { const u = this.hop.spin; return this.hop.y > 0 && u < 1 ? u * u * (3 - 2 * u) * Math.PI * 2 : 0 }
  /** somewhere out of the way that you can walk to */
  corner(roll: () => number = Math.random): [number, number] | null {
    const [hx, hz] = this.area.half
    const [sx, sz] = this.area.spawn
    let best: [number, number] | null = null
    let far = 0
    for (let i = 0; i < 260 && (i < 90 || !best); i++) {
      const [x, z] = [(roll() * 2 - 1) * (hx - 0.6), (roll() * 2 - 1) * (hz - 0.6)]
      if (!this.free(x, z, RADIUS + 0.12, false) || (this.area.sea && this.offshore(x, z) > 0)) continue
      const d = Math.min(9, Math.hypot(x - sx, z - sz)) + Math.min(3, ...this.area.spots.map((s) => Math.hypot(x - s.x, z - s.z))) * 2 + roll() * 4
      if (d > far && this.leads(x, z)) [best, far] = [[x, z], d]
    }
    return best
  }
  private leads(x: number, z: number) {
    const was = [this.path, this.goal] as const
    this.path = []
    this.goal = null
    this.walkTo(x, z)
    const end = this.path.at(-1)
    ;[this.path, this.goal] = was
    return !!end && Math.hypot(end[0] - x, end[1] - z) < 0.6
  }
  /** what is eaten wears off by itself, wherever you are */
  private digest(dt: number) {
    this.spring = Math.max(0, this.spring - dt)
    this.luck = Math.max(0, this.luck - dt)
    const b = this.bulk
    b.left = Math.max(0, b.left - dt)
    b.now += ((b.left ? b.to : 1) - b.now) * Math.min(1, dt * 6)
    if (!b.left && Math.abs(b.now - 1) < 0.004) b.now = 1
    if (this.bite) this.bite.t += dt
    if (this.parked && ((this.parked.t += dt) > LEFT || this.car === this.parked.car)) this.parked = null
    this.race.tune = this.own === 'navy' ? (this.crawl ? 0.3 : 1.12) : 1
    if (this.stray) this.stray.t += dt
    if (this.tuned !== null && (this.tuned += dt) > 1.4) this.tuned = null
if (this.flip !== null && (this.flip += dt) > 3.55) { this.flip = null; if (this.car) { this.surge = 0.95; this.rush = Math.max(this.rush, 3); this.boost = Math.max(2, this.boost) } }
    if (this.surge > 0) {
      this.surge = this.car ? Math.max(0, this.surge - dt) : 0
      const go = 17 * Math.min(1, this.surge * 2.2) * dt
      for (let i = 0; i < 3; i++) { const [nx, nz] = [this.x + (Math.sin(this.yaw) * go) / 3, this.z + (Math.cos(this.yaw) * go) / 3]; if (this.free(nx, nz)) [this.x, this.z] = [nx, nz]; else this.surge = 0 }
    }
    this.showing(dt)
    // the ball: only while you are in it, and not for ever
    if (this.car === 'roll' && this.ride) {
      this.ball ??= new Ball()
      const n = this.ball.step(dt, this.hop)
      if (n === 'land') this.onBall('land')
      if (n === 'over') this.unroll('over')
    } else if (this.ball) { this.rollFree = performance.now() / 1000 + this.ball.price; this.ball = null }
    if (this.car !== 'volt' && (this.winged || this.flip !== null)) { this.winged = false; if (!this.trick) this.surge = 0; this.flip = this.tuned = null }
    const h = this.hop
    h.spin = Math.min(1, h.spin + dt / 0.46)
    if (h.y > 0) {
      h.v -= 17 * dt
      h.y = Math.max(0, h.y + h.v * dt)
      if (this.up || (this.ride && this.car !== 'roll')) h.y = 0
    }
    this.side.fed = { quick: this.rush > 0 ? 1.3 : 1, high: this.spring > 0 ? 1.22 : 1 }
    if ((this.area.side || this.area.drive) && this.rush > 0) { this.rush = Math.max(0, this.rush - dt); if (!this.rush) this.boost = 1.9 }
    if (this.area.drive && this.rush > 0) this.race.nitro = Math.max(this.race.nitro, 0.6)
  }
  view: View = 'classic'
  /** where the camera looks in third and first person */
  look = { yaw: Math.PI, pitch: 0.18, zoom: 4.2 }
  /** from above: a little way round, up and down, and nearer; never all the way, or the front of a room is in the way */
  tip = { yaw: 0, up: 0.6, zoom: 1 }
  lean(dx: number, dy: number) {
    const [side, low] = this.area.roof ? [0.62, 0.46] : [1.05, 0.36]
    this.tip.yaw = Math.min(side, Math.max(-side, this.tip.yaw - dx))
    this.tip.up = Math.min(0.94, Math.max(low, this.tip.up + dy))
  }
  /** held keys or joystick, camera-relative: x right, y forward */
  stick = { x: 0, y: 0 }
  /** the stick is held by a thumb, not by keys */
  thumb = false
  /** the prompt on the page takes the place of the marker it belongs to */
  labelled = false
  path: [number, number][] = []
  goal: Spot | null = null
  near: Spot | null = null
  busy = false
  /** looking at something from close by; you are out of the picture meanwhile */
  /** something covers all of it: nobody needs to draw what is underneath */
  unseen = false
  /** in front of the camera: no marks over things */
  posing = false
  close: Close | null = null
  hidden = false
  /** under the mouse */
  hover: Spot | null = null
  /** the island as you left it, for whoever draws it */
  life: Life = NEW_LIFE
  rod = new Rod()
  /** the camp fire burns until then, in the island's own seconds */
  fire = -1
  /** the arena's cart, chest and cow */
  arena = new Arena()
  /** the little planet: air, posts, rover, rocket */
  trek = new Trek()
  onTrek: (news: 'post' | 'last' | 'low' | 'out' | 'ore' | 'down') => void = () => {}
  /** running and jumping, seen from the side */
  side = new Side()
  private leaping = false
  /** something is moving that you are steering, whether or not your hands are */
  get going() {
    const { drive, side, deep } = this.area
    if (this.pace > 0.05 || this.morph || this.choir || (this.area.id === 'street' && this.rope.inside) || this.away || this.glide || this.mate.since < 2 || this.act || this.hop.y > 0 || this.bulk.now !== 1 || this.feast || this.tuned !== null || this.flip !== null || this.stray || this.parked || this.jet > 0 || this.hook || this.aiming || this.cast || this.still % 7 < 2.4 || this.rod.phase === 'reel' || this.stick.x || this.stick.y || this.leaping) return true
    if (this.flight) return true
    return drive ? this.race.mode !== 'free' || Math.abs(this.race.speed) > 0.5 : side ? this.side.fighting : !!deep && (this.sea.swims || this.sea.out || this.sea.jumped < 14)
  }
  /** a tap can be over before the next frame: it still counts */
  private tapped = false
  /** the jump key is down */
  get leap() { return this.leaping }
  set leap(on: boolean) { this.leaping = on; if (on) this.tapped = true }
  onSide: (news: SideNews) => void = () => {}
  race = new Race()
  onRace: (news: RaceNews) => void = () => {}
  sea = new Deep()
  onDeep: (news: DeepNews) => void = () => {}
  /** the fight in the dish, while there is one */
  duel: Clash | null = null
  onDig: (what: Pulled) => void = () => {}
  /** five machines on the ship that make one robot */
  combine = new Combine()
  onLock: (news: 'lock' | 'done') => void = () => {}
  /** the city: five marks, and the tall visitor */
  city = new City()
  onCity: (news: number | 'pose' | 'tired' | 'won') => void = () => {}
  onCart: (news: 'off' | 'won') => void = () => {}
  /** what flies, glints and lies buried here: see finds.ts */
  wild = new Wild()
  /** spots that are not there just now */
  gone = new Set<string>()
  /** where the next step of the story is, if it is here */
  aim: { x: number; z: number } | null = null
  /** things put up since */
  extra: Block[] = []
  /** wearing the cap: for the time being you are a toadstool */
  shroom = false
  /** wearing a warrior's shape: a third faster on your feet */
  form: FormId | null = null
  /** what its present shape can do */
  shape: Shape | null = null
  /** since it last took another shape */
  shifted = 9
  /** the place is out of sight while you change */
  away = false
  /** in the middle of changing */
  morph: { /** only another shape of the same */ to?: number; quick?: number; form: FormId; t: number; /** done with the watch, which has a way of its own */ watch?: boolean } | null = null
  /** when the big tree was last shaken, on the sky's clock */
  shaken = -99
  /** who in Yellow Town was last poked, how many times that makes, and when */
  poked = { id: '', n: 0, t: -99 }
  /** the last stone that came down in the ring: what was in it, and when */
  fall: { t: number } | null = null
  /** words with the black slacker: seconds since they began */
  clash = { t: 999 }
  rope = new Rope()
  planks = new Planks()
  /** while you are conducting */
  choir: Choir | null = null
  onRope: (n: RopeNews) => void = () => {}
  onPlank: (n: { hz: number; low: number; done: boolean }) => void = () => {}
  met = new Set<string>()
  /** when a hand last went out to something */
  reached = -9999
  /** running, with a key held */
  run = false
  /** what first person should turn to, once there */
  face: [number, number] | null = null
  /** how high up you sit on your partner; 0 = on your own feet */
  ride = 0
  /** where the partner is, and how long since it was called out */
  mate = { x: 0, y: 0, z: 0, since: 9, area: null as unknown }
  /** in the air on purpose; `alt` follows */
  fly = false
  alt = 0
  /** where you will come down, when there is no room right below */
  glide: [number, number] | null = null
  /** what is too tall to fly over; worked out at the first take-off in a place */
  tall = new Set<Block>()
  /** the last invisible wall you ran into */
  wall = { x: 0, z: 0, yaw: 0, t: 9 }
  /** portals, doors and blocks you have put down here */
  props: Prop[] = []
  stride = 0
  onFoot: () => void = () => {}
  /** not moved yet since arriving */
  private fresh = true
  area: AreaRules
  onArrive: (s: Spot) => void = () => {}
  onNear: (s: Spot | null) => void = () => {}

  constructor(area: AreaRules) {
    this.area = area
    this.enter(area)
  }
  enter(area: AreaRules) {
    const from = this.area?.id
    this.area = area
    let [x, z, yaw] = area.spawn
    // a big place: come out of the door you went in by
    const door = area.id === 'peak' || area.id === 'foot' || (area.id === 'isle' && from === 'farm') ? area.spots.find((s) => from !== area.id && 'go' in s.act && s.act.go === from && s.id !== 'home') : null
    if (door) { const a = door.at; [x, z, yaw] = [door.x, door.z, a ? Math.atan2(door.x - a.x, door.z - a.z) : Math.PI] }
    this.side.begin()
    this.wild.open()
    if (area.deep) this.sea = new Deep()
    if (this.race.racing) { this.race.quit(); this.onRace('quit') }
    if (area.drive) this.race = Object.assign(new Race(), { car: this.race.car, beaten: this.race.beaten, got: this.race.got, barred: this.race.barred })
    // from above you arrive facing the viewer
    Object.assign(this, { flight: null, climb: null, x, z, yaw: this.view === 'classic' ? yaw + Math.PI : yaw, pace: 0, path: [], goal: null, fresh: true, close: null, hidden: false, hover: null, shroom: false, ride: 0, extra: [], fly: false, alt: 0, act: null, still: 0, car: null, jet: 0, hook: null, aiming: null, cast: null, bed: null, glide: null, props: [], stray: null, cash: null, bite: null, feast: null, winged: false, tuned: null, flip: null, trick: null, surge: 0, parked: null, hop: { y: 0, v: 0, twice: false, spin: 1 } })
    this.rod.phase = 'idle'
    this.look.yaw = yaw
    this.tip = { yaw: 0, up: area.disc ? 0.5 : 0.6, zoom: 1 }
    this.setNear(null)
  }
  /** a bit of open ground you can get to, away from everything you can use; null if this throw found none */
  clearing(roll: () => number = Math.random): [number, number] | null {
    const [hx, hz] = this.area.half
    for (let i = 0; i < 14; i++) {
      const [x, z] = [(roll() * 2 - 1) * (hx - 0.8), (roll() * 2 - 1) * (hz - 0.8)]
      if (!this.free(x, z, 0.5, false) || (this.area.sea && this.offshore(x, z) > -0.6) || this.area.spots.some((s) => Math.hypot(x - s.x, z - s.z) < s.r + 0.9)) continue
      return this.leads(x, z) ? [x, z] : null
    }
    return null
  }
  /** stand by something, facing it */
  standBy(id: string) {
    const s = this.area.spots.find((q) => q.id === id)
    if (!s) return
    let [x, z] = [s.x, s.z]
    for (let i = 0; i < 48 && !this.free(x, z); i++) [x, z] = [s.x + Math.cos(i * 0.785) * 0.15 * (1 + (i >> 3)), s.z + Math.sin(i * 0.785) * 0.15 * (1 + (i >> 3))]
    if (!this.free(x, z)) return
    const b = boxOf(this.area, s)
    const yaw = Math.atan2(b.x - x, b.z - z) || Math.PI
    Object.assign(this, { x, z, yaw, fresh: false })
    this.side.y = s.y ?? 0
    if (this.area.deep && s.y) this.sea.land(x, z)
    if (this.area.drive) Object.assign(this.race, { x, z, yaw, vx: 0, vz: 0 })
    this.look.yaw = yaw
  }
  /** out of the car, onto the kerb; false if there is no room, or you are still rolling */
  alight(): boolean {
    const r = this.race
    if (!this.area.drive || r.mode !== 'free' || Math.abs(r.speed) > 4) return false
    const at = kerb(r.x, r.z, r.yaw)
    if (!at) return false
    Object.assign(r, { vx: 0, vz: 0, afoot: true, call: null })
    Object.assign(CAR_SPOT, { x: r.x, z: r.z, at: { ...CAR_SPOT.at, x: r.x, z: r.z } })
    this.area = stroll
    const yaw = Math.atan2(at[0] - r.x, at[1] - r.z)
    Object.assign(this, { x: at[0], z: at[1], yaw, path: [], goal: null, pace: 0, fresh: false, extra: [{ x: r.x, z: r.z, r: 1.05 }] })
    // seen from the end of the car you are not standing at, or the picture is taken from inside it
    this.look.yaw = this.yaw = r.yaw + (Math.cos(yaw - r.yaw) > 0.1 ? Math.PI : 0)
    this.setNear(null)
    return true
  }
  /** and in again */
  board(car: AreaRules) {
    const r = this.race
    r.afoot = false
    Object.assign(this, { car: null, ride: 0, hook: null, act: null, fly: false, alt: 0, path: [], goal: null, extra: [], x: r.x, z: r.z, yaw: r.yaw })
    this.area = car
    this.setNear(null)
  }
  setView(v: View) {
    if (v !== 'classic' && this.view === 'classic') {
      if (!this.fresh) this.look.yaw = this.yaw
      this.yaw = this.look.yaw
    }
    this.look.pitch = v === 'first' ? 0 : 0.18
    this.view = v
    this.path = []
  }

  get up() {
    return this.fly || this.jet > 0 || !!this.glide || this.alt > 0.5
  }
  /** how far out from dry land, in metres; below zero on it */
  offshore(x = this.x, z = this.z) {
    const { disc, shoal } = this.area
    const d = Math.hypot(x, z) - disc!
    if (!shoal) return d
    const bridge = x > disc! && x < shoal.x ? BEACH + (Math.abs(z - shoal.z) - 0.65) * 4 : 99
    return Math.min(d, Math.hypot(x - shoal.x, z - shoal.z) - shoal.r, bridge)
  }
  get swim() {
    return !!this.area.sea && !this.up && this.offshore() > BEACH + 0.6
  }
  takeOff() {
    this.fly = true
    this.path = []
  }
  /** down again: here if there is room, or at the nearest place where there is */
  /** somebody else from here on: nothing the last one was in, on or up to comes along */
  anew() {
    const flew = this.up || this.alt > 0.05
    Object.assign(this, { car: null, ride: 0, parked: null, crawl: false, winged: false, tuned: null, flip: null, surge: 0, rush: 0, boost: 1, fly: false, alt: 0, jet: 0, glide: null, hook: null, aiming: null, gun: null, cast: null, bed: null, act: null, bite: null, feast: null, stray: null, cash: null, shroom: false, hidden: false, path: [], goal: null, pace: 0, run: false, hop: { y: 0, v: 0, twice: false, spin: 1 }, bulk: { to: 1, left: 0, now: 1 } })
    this.rod.phase = 'idle'
    this.side.claw = null
    if (this.area.deep || this.area.drive || this.area.side) return
    // put down on the nearest ground there is, if it was over a roof or stuck where a car had been
    if (!flew && this.free(this.x, this.z, RADIUS * this.size, false)) return
    for (let i = 0; i < 1200; i++) {
      const [a, r] = [i * 2.4, Math.sqrt(i) * 0.32]
      const [x, z] = [this.x + Math.cos(a) * r, this.z + Math.sin(a) * r]
      if (!this.free(x, z, RADIUS * this.size, false)) continue
      this.x = x; this.z = z
      return
    }
    ;[this.x, this.z] = this.area.spawn
  }
  touchDown() {
    this.fly = false
    this.path = []
    if (this.area.side) return
    for (let i = 0; i < 400; i++) {
      const [a, r] = [i * 2.4, Math.sqrt(i) * 0.32]
      const [x, z] = [this.x + Math.cos(a) * r, this.z + Math.sin(a) * r]
      if (!this.free(x, z, RADIUS * this.size, false)) continue
      this.glide = i ? [x, z] : null
      return
    }
  }
  /** how big you are drawn, and with you whatever is yours, and how far back the picture stands */
  get size() { return this.war || this.area.side || this.area.drive ? 1 : (this.area.size ?? PERSON) }
  /** what others see of you, whichever way you are looking at it yourself: where the eyes are turned, off the way the body faces. With the place, the step and what is in hand it is all anybody else would need to draw you */
  get gaze(): [number, number] | undefined {
    if (this.view === 'classic' || this.close || this.area.side || this.area.drive || this.ride) return undefined
    const off = Math.atan2(Math.sin(this.look.yaw - this.yaw), Math.cos(this.look.yaw - this.yaw))
    return Math.abs(off) > 1.9 ? [0, 0] : [this.look.pitch - (this.view === 'third' ? 0.18 : 0), off]
  }
  /** on your own feet, looking out of your own eyes: there is a body below you */
  get inside() { return this.view === 'first' && !this.close && !this.morph && !this.feast && !this.away && !this.ride && !this.area.drive && !this.flight && !this.bed && !this.up && !this.swim && !(this.area.deep && this.sea.swims) && Math.abs(this.bulk.now - 1) < 0.05 }
  /** you cross it a little quicker than your legs alone would */
  get brisk() { return (1 + this.size) / 2 }
  free(x: number, z: number, pad = (this.car ? WIDER : RADIUS) * this.size, up = this.up) {
    // it does not float
    if (this.car && this.area.sea && this.offshore(x, z) > BEACH * 0.6) return false
    const [hx, hz] = this.area.half
    if (Math.abs(x) > hx - pad || Math.abs(z) > hz - pad) return false
    const far = this.area.sea ? this.offshore(x, z) + this.area.disc! : Math.hypot(x, z)
    if (this.area.disc && far > (this.area.sea ?? this.area.disc) - pad) {
      const i = this.area.islet
      if (!i || (Math.hypot(x - i.x, z - i.z) > i.r - pad && (Math.abs(x - i.bridge.x) > i.bridge.w / 2 - pad || Math.abs(z - i.bridge.z) > i.bridge.d / 2))) return false
    }
    if (this.area.within && !this.area.within(x, z, pad)) return false
    if (this.area.deep) return this.sea.clear(x, z, pad)
    if (up) return !this.area.nofly?.some((n) => Math.hypot(x - n.x, z - n.z) < n.r) && [...this.tall].every((b) => ('r' in b ? Math.hypot(x - b.x, z - b.z) > b.r + pad : Math.abs(x - b.x) > b.w / 2 + pad || Math.abs(z - b.z) > b.d / 2 + pad))
    if (this.props.some((p) => p.kind === 'block' && Math.abs(x - p.x) < 0.45 + pad && Math.abs(z - p.z) < 0.45 + pad)) return false
    const clear = (b: Block) => ('r' in b ? Math.hypot(x - b.x, z - b.z) > b.r + pad : Math.abs(x - b.x) > b.w / 2 + pad || Math.abs(z - b.z) > b.d / 2 + pad)
    return this.area.blocks.every(clear) && this.extra.every(clear)
  }
  get height() {
    if (this.flight) return this.flightY
    if (this.climb) return whereOn(this.climb).y
    if (this.area.side) return this.side.y
    if (this.area.drive) return this.own ? RIDE[this.own].seat / RIDE[this.own].size + this.race.y : CAR[this.race.car].seat - 0.55 + this.race.y
    if (this.area.sea && this.alt < 0.5) {
      // the beach runs down into the water
      const k = Math.max(0, Math.min(1, (this.offshore() - BEACH) / 1.1))
      if (k > 0) return this.ride + this.alt - k * this.size * (0.96 + Math.sin(performance.now() / 520) * 0.04)
    }
    return this.ride + this.alt + this.hop.y * this.size + this.lift + this.flipUp + (this.area.islet && !this.up ? this.trek.dig.at(this.x, this.z) : 0) + Math.max(0, ...(this.area.steps ?? []).map((s) => (Math.hypot(this.x - s.x, this.z - s.z) < s.r ? s.h : 0))) + (this.trek.riding ? 0.3 : 0)
  }
  private clear(a: [number, number], b: [number, number]) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12)
    for (let i = 1; i <= n; i++) if (!this.free(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false
    return true
  }
  /** breadth-first over a grid, then straightened. Goes as near as it can if the spot itself is blocked. */
  walkTo(tx: number, tz: number, goal: Spot | null = null) {
    this.goal = goal
    if (this.area.drive) return
    if (this.area.side) return void (this.path = [[Math.max(1 - this.area.half[0], Math.min(this.area.half[0] - 1, tx)), 0]])
    const [hx, hz] = this.area.half
    const w = Math.ceil((hx * 2) / CELL)
    const h = Math.ceil((hz * 2) / CELL)
    const at = (i: number): [number, number] => [((i % w) + 0.5) * CELL - hx, (Math.floor(i / w) + 0.5) * CELL - hz]
    const cell = (x: number, z: number) => Math.max(0, Math.min(h - 1, Math.floor((z + hz) / CELL))) * w + Math.max(0, Math.min(w - 1, Math.floor((x + hx) / CELL)))
    const from = new Int32Array(w * h).fill(-1)
    const start = cell(this.x, this.z)
    from[start] = start
    const queue = [start]
    let best = start
    let bestD = Infinity
    for (let q = 0; q < queue.length; q++) {
      const i = queue[q]
      const [x, z] = at(i)
      const d = Math.hypot(x - tx, z - tz)
      if (d < bestD) [best, bestD] = [i, d]
      if (d < CELL * 0.75) break
      const cx = i % w
      for (const [dx, j] of [[-1, i - 1], [1, i + 1], [0, i - w], [0, i + w]]) {
        if (cx + dx < 0 || cx + dx >= w || j < 0 || j >= w * h || from[j] !== -1) continue
        const p = at(j)
        if (!this.free(p[0], p[1])) continue
        from[j] = i
        queue.push(j)
      }
    }
    const cells: [number, number][] = []
    for (let i = best; i !== start; i = from[i]) cells.push(at(i))
    cells.reverse()
    if (this.free(tx, tz) && bestD < CELL) cells.push([tx, tz])
    const path: [number, number][] = []
    let here: [number, number] = [this.x, this.z]
    for (let i = 0; i < cells.length; ) {
      let j = cells.length - 1
      while (j > i && !this.clear(here, cells[j])) j--
      here = cells[j]
      path.push(here)
      i = j + 1
    }
    this.path = path
    if (!path.length) this.arrive()
  }
  private arrive() {
    const g = this.goal
    this.goal = null
    if (g && this.view === 'first') { const b = boxOf(this.area, g); if (Math.hypot(b.x - this.x, b.z - this.z) > 0.4) this.face = [b.x, b.z] }
    if (g && Math.hypot(this.x - g.x, this.z - g.z) < g.r + 0.5) this.onArrive(g)
  }
  private setNear(s: Spot | null) {
    if (s === this.near) return
    this.near = s
    this.onNear(s)
  }

  /** at the wheel */
  private drives(dt: number) {
    this.alt = this.ride = this.pace = 0
    this.path = []
    const r = this.race
    if (!this.busy) {
      const { x: sx, y: sy } = this.stick
      // a thumb on the stick is a foot on the pedal, unless it is pulled right back
      const gas = this.thumb && (sx || sy) ? (sy < -0.45 ? -1 : 1) : sy
      const news = r.step(dt, Math.sign(gas), Math.max(-1, Math.min(1, sx)), this.leaping, this.run)
      news.forEach(this.onRace)
      if (sx || sy) this.fresh = false
    }
    Object.assign(this, { x: r.x, z: r.z, yaw: r.yaw })
    this.setNear(r.mode !== 'free' ? null : (this.area.spots.find((s) => Math.hypot(this.x - s.x, this.z - s.z) < s.r + 1 && Math.abs(r.speed) < 12) ?? null))
  }
  /** sideways, with weight: your own keys, or a walk to where you clicked */
  private sideways(dt: number) {
    const s = this.side
    this.alt = this.ride = 0
    // everything waits while somebody changes, whoever you are fighting too
    if (this.busy || this.morph) this.pace *= 1 - Math.min(1, dt * 12)
    else {
      let [go, jump, down] = [Math.abs(this.stick.x) > 0.25 ? Math.sign(this.stick.x) : 0, this.leaping || this.tapped || this.stick.y > 0.6, this.stick.y < -0.6]
      if (go || jump || down) { this.path = []; this.goal = null; this.fresh = false } else if (this.path.length) {
        const tx = this.path[0][0]
        const ty = this.goal ? (this.goal.y ?? 0) : s.y < -15 ? -24 : s.y < -2 ? -6 : 0
        if (Math.abs(this.x - tx) < 0.2 && s.ground && Math.abs(s.y - ty) < 1.4) { this.path = []; this.arrive() } else ({ go, jump, down } = steer(s, this.x, tx, ty))
      }
      this.tapped = false
      if (this.path.length && s.claw?.mode === 'hang') s.claw = null
      Object.assign(s, { fly: this.fly, jet: this.jet, nap: !!this.bed })
      const { x, news } = s.step(dt, this.x, go, jump, down, this.run)
      this.x = x
      this.z = 0
      Object.assign(this, { fly: s.fly, jet: s.jet })
      if (s.won) this.gone.delete('bout2'); else this.gone.add('bout2')
      news.forEach(this.onSide)
      this.pace += (Math.min(1, Math.abs(s.vx) / 4) * (s.ground ? 1 : 0.25) - this.pace) * Math.min(1, dt * 12)
      const was = Math.floor(this.stride / Math.PI)
      this.stride += dt * 11 * this.pace
      if (s.ground && this.pace > 0.2 && Math.floor(this.stride / Math.PI) !== was) this.onFoot()
      this.yaw += (s.dir * (s.fighting || s.move ? 1.57 : 1.35) - this.yaw) * Math.min(1, dt * 14)
    }
    let [near, nd]: [Spot | null, number] = [null, Infinity]
    for (const q of this.area.spots) { const d = Math.abs(this.x - q.x) - q.r; if (d < 0.25 && d < nd && Math.abs(s.y - (q.y ?? 0)) < 1.4 && !this.gone.has(q.id)) [near, nd] = [q, d] }
    this.setNear(s.fighting ? null : near)
  }
  /** up on a flame, for as long as it burns; you come down by yourself */
  burn(secs: number) {
    this.jet = secs
    this.path = []
  }
  /** as far as the claw gets in the way you face: over low things, not through walls */
  /** the big move, under way */
  cast: Cast | null = null
  /** and how high it has you off the ground */
  get lift() { return this.cast ? liftAt(this.cast) : 0 }
  onCast: (n: 'go' | 'hit') => void = () => {}
  /** lets it loose, the way you are aiming */
  unleash(m: Move): boolean {
    const style = styleOf(m)
    const { yaw, far } = this.sight(10, style === 'beam' ? 'full' : goes(style) ? 'no' : 'yes')
    if (!far) return false
    this.path = []; this.goal = null; this.act = null
    this.yaw = yaw
    this.cast = { m, style, t: 0, yaw, far, fx: this.x, fz: this.z }
    return true
  }
  private casts(dt: number) {
    const c = this.cast
    if (!c) return
    if (this.morph || this.ride || this.busy) { this.cast = null; return }
    const { go, hit, end } = TIMES[c.style]
    const was = c.t
    c.t += dt
    this.path = []
    this.yaw = c.yaw
    if (goes(c.style)) { const k = partAt(c) * c.far; this.x = c.fx + Math.sin(c.yaw) * k; this.z = c.fz + Math.cos(c.yaw) * k }
    if (was < go && c.t >= go) this.onCast('go')
    if (was < hit && c.t >= hit) this.onCast('hit')
    if (c.t >= end) this.cast = null
  }
  /** in the world that only goes sideways: up and down as well */
  over: () => readonly [number, number] | null = () => null
  slant(): { dx: number; dy: number; far: number } {
    const s = this.side
    const pull = this.aiming?.pull
    let [dx, dy] = Array.isArray(pull) ? pull : [0, 0]
    const to = pull === 'face' || Array.isArray(pull) ? null : this.over()
    if (to) [dx, dy] = [to[0] - this.x, to[1] - s.y - 1]
    const n = Math.hypot(dx, dy)
    if (n < 0.05) [dx, dy] = s.guess(this.x); else { dx /= n; dy /= n }
    return { dx, dy, far: s.probe(this.x, dx, dy) }
  }
  /** a match is on: the base waits until it is over */
  war = false
  /** off to the ring, whatever has happened there before */
  bout() {
    this.x = this.side.bout()
    Object.assign(this, { path: [], goal: null, fly: false, jet: 0, aiming: null })
  }
  /** had enough: out of the ring */
  concede() {
    this.x = this.side.leave()
    Object.assign(this, { path: [], goal: null })
  }
  reachFor(): boolean {
    if (this.area.side) { const { dx, dy } = this.slant(); this.path = []; this.goal = null; return this.side.toss(this.x, dx, dy) }
    const { yaw, far } = this.sight()
    if (!far) return false
    this.path = []
    this.yaw = yaw
    this.hook = { x: this.x + Math.sin(yaw) * far, z: this.z + Math.cos(yaw) * far, fx: this.x, fz: this.z, t: 0 }
    return true
  }
  /** a gun in both hands: the trigger held down, or let go of a moment from now */
  gun: { hold: boolean; until: number } | null = null
  /** somebody near who would mind being shot */
  onBullet: ((yaw: number, far: number, dmg: number) => void) | null = null
  /** the left button, while it is a trigger */
  trigger: ((on: boolean) => void) | null = null
  /** taking aim: for how long, what with, and which way a thumb has pulled it. 'face': wherever you are looking */
  aiming: { t: number; key: string; pull: [number, number] | 'face' | null; /** what is in the way does not matter to it; 'full': nor how far off you point */ through?: 'no' | 'yes' | 'full'; /** how far it can go */ most?: number } | null = null
  /** where on the ground the mouse is; null without one */
  cursor: () => readonly [number, number] | null = () => null
  /** which way, and how far it gets: 0 for nowhere */
  sight(most = this.aiming?.most ?? 10, through = this.aiming?.through ?? 'no'): { yaw: number; far: number } {
    let yaw = this.view === 'first' ? this.look.yaw : this.yaw
    let far = most
    const pull = this.aiming?.pull
    if (Array.isArray(pull)) {
      // the same way round as the stick
      const [sx, sy] = pull
      const a = this.view === 'classic' ? Math.PI + this.tip.yaw : this.look.yaw
      yaw = Math.atan2(Math.sin(a) * sy - Math.cos(a) * sx, Math.cos(a) * sy + Math.sin(a) * sx)
      far = most * Math.min(1, Math.hypot(sx, sy))
    } else if (this.view === 'classic' && pull !== 'face') {
      const to = this.cursor()
      if (to) { yaw = Math.atan2(to[0] - this.x, to[1] - this.z); far = Math.min(most, Math.hypot(to[0] - this.x, to[1] - this.z)) }
    }
    if (through !== 'no') return { yaw, far: through === 'full' ? most : Math.max(2, far) }
    const [dx, dz] = [Math.sin(yaw), Math.cos(yaw)]
    let [best, gap] = [0, 0]
    for (let d = 0.2; d <= far; d += 0.2) {
      if (this.free(this.x + dx * d, this.z + dz * d)) [best, gap] = [d, 0]
      else if ((gap += 0.2) > (this.area.roof ? 0.1 : 2.6)) break
    }
    return { yaw, far: best < 1.2 ? 0 : best }
  }
  /** nailed to the spot until it is done */
  get stuck() { return this.act?.id === 'chop' }
  /** what the body is up to, and what ends it */
  private limbs(dt: number) {
    // both hands are on the axe
    if (this.stuck) this.path = []
    const moved = !this.busy && !this.stuck && (!!this.stick.x || !!this.stick.y || !!this.path.length)
    this.still = moved || this.act || this.busy ? 0 : this.still + dt
    if (this.act) {
      this.act.t += dt
      if (moved || this.ride || this.morph || this.act.t > (ACTS[this.act.id].long ?? Infinity)) this.act = null
    }
    if (this.bed) { this.bed.t += dt; if (moved && this.bed.t > 0.5) this.bed = null }
    if (!this.ride) this.car = null
  }
  /** in the seaplane: it knows the way, you look out */
  private flies(f: Flight, dt: number) {
    if (!f.held) f.t += dt
    if (f.way === 'in' && f.t >= IN) {
      this.flight = null
      const [x, z] = f.dock.step
      const yaw = Math.atan2(x - f.dock.x, z - f.dock.z)
      Object.assign(this, { x, z, yaw, pace: 0, close: null })
      this.look.yaw = yaw
      return this.onLand()
    }
    const a = aloft(f)
    const back = SEAT.z * Math.cos(a.pitch) - SEAT.y * Math.sin(a.pitch)
    this.x = a.x + Math.sin(a.yaw) * back
    this.z = a.z + Math.cos(a.yaw) * back
    this.flightY = a.y + SEAT.y * Math.cos(a.pitch) + SEAT.z * Math.sin(a.pitch)
    Object.assign(this, { yaw: a.yaw, pace: 0, path: [], still: 0 })
    this.close = { ...watch(f, a), you: true }
  }
  private climbs(c: Climb, dt: number) {
    const was = stepOf(c)
    if (!c.held) c.t = Math.min(LONG[c.way], c.t + dt * c.quick)
    const p = whereOn(c)
    Object.assign(this, { x: p.x, z: p.z, yaw: p.yaw, pace: c.held ? 0 : p.pace, still: 0 })
    const foot = Math.floor(this.stride / Math.PI)
    this.stride += this.pace * dt * 7
    if (Math.floor(this.stride / Math.PI) !== foot) this.onFoot()
    this.close = eyeOn(c)
    this.onClimb(stepOf(c), was)
  }
  step(dt: number) {
    if (this.flight) return this.flies(this.flight, dt)
    if (this.climb) return this.climbs(this.climb, dt)
    let [vx, vz] = [0, 0]
    this.limbs(dt)
    this.casts(dt)
    this.digest(dt)
    const { x: sx, y: sy } = this.hook || this.cast || this.stuck ? { x: 0, y: 0 } : this.stick
    this.wall.t += dt
    this.mate.since += dt
    this.shifted += dt
    if (this.area.side) return this.sideways(dt)
    if (this.area.drive) return this.drives(dt)
    if (this.race.afoot) this.race.idle(dt, this.x, this.z).forEach((n) => this.onRace(n))
    if (this.ride && (this.shroom || this.trek.riding || this.morph)) this.ride = 0
    for (const p of this.props) p.t += dt
    this.props = this.props.filter((p) => p.kind === 'block' || p.t < (p.kind === 'door' ? 9 : p.kind === 'bubbles' ? 5 : 3))
    if (this.area.deep) {
      const news = this.sea.step(dt, this.x, this.z, (this.leaping || this.tapped) && !this.busy)
      this.tapped = false
      this.alt = this.sea.y
      news.forEach(this.onDeep)
    } else this.alt += ((this.jet > 0 ? 4.4 : this.fly || this.glide ? ALOFT + Math.sin(performance.now() / 700) * 0.09 : 0) - this.alt) * Math.min(1, dt * 3.2)
    if (!this.fly && !this.glide && !this.jet && !this.area.deep && this.alt < 0.02) this.alt = 0
    if (this.jet > 0) {
      this.jet = Math.max(0, this.jet - dt)
      if (!this.jet) this.touchDown()
    }
    if (this.hook) {
      const h = this.hook
      h.t += dt
      this.path = []
      if (h.t > 0.16) {
        const d = Math.hypot(h.x - this.x, h.z - this.z)
        const k = Math.min(1, (dt * 17) / Math.max(d, 0.001))
        this.x += (h.x - this.x) * k
        this.z += (h.z - this.z) * k
        if (d < 0.1) this.hook = null
      }
    }
    if (this.glide) {
      const [gx, gz] = this.glide
      const d = Math.hypot(gx - this.x, gz - this.z)
      const k = Math.min(1, (dt * 5) / Math.max(d, 0.001))
      this.x += (gx - this.x) * k
      this.z += (gz - this.z) * k
      if (d < 0.05) this.glide = null
    }
    // coming down, you cannot steer
    const falling = !this.fly && !this.jet && !this.area.deep && this.alt > 0.08
    if (falling) this.path = []
    if (!this.busy && !falling && (sx || sy)) {
      // walking with a thumb, the view comes round by itself: one hand is enough
      if (this.thumb && this.view !== 'classic') this.look.yaw -= sx * dt * (this.view === 'third' ? 1.3 : 1)
      this.path = []
      this.goal = null
      // forward is where the camera looks; in the classic view that is always "up"
      const a = this.view === 'classic' ? Math.PI + (this.area.side ? 0 : this.tip.yaw) : this.look.yaw
      const k = Math.min(1, Math.hypot(sx, sy)) / Math.hypot(sx, sy)
      vx = (Math.sin(a) * sy - Math.cos(a) * sx) * k
      vz = (Math.cos(a) * sy + Math.sin(a) * sx) * k
    } else if (!this.busy && this.path.length) {
      const [px, pz] = this.path[0]
      const d = Math.hypot(px - this.x, pz - this.z)
      if (d < SPEED * dt * 2.3) {
        this.x = px
        this.z = pz
        this.path.shift()
        if (!this.path.length) this.arrive()
      } else [vx, vz] = [(px - this.x) / d, (pz - this.z) / d]
    }
    const v = Math.hypot(vx, vz)
    // eyes front: walking somewhere by itself, first person looks where it goes, and then at what it came for
    if (this.view === 'first' && !this.busy) {
      if (sx || sy) this.face = null
      const [ax, az] = this.path.length ? [vx, vz] : this.face ? [this.face[0] - this.x, this.face[1] - this.z] : [0, 0]
      if (ax || az) {
        const d = Math.atan2(ax, az) - this.look.yaw
        const turn = Math.atan2(Math.sin(d), Math.cos(d))
        this.look.yaw += turn * Math.min(1, dt * 5)
        this.look.pitch += (0.06 - this.look.pitch) * Math.min(1, dt * 3)
        if (!this.path.length && Math.abs(turn) < 0.03) this.face = null
      }
    }
    if (this.rush > 0) { this.rush = Math.max(0, this.rush - dt); if (!this.rush) this.boost = 1.9 }
    this.pace += (v - this.pace) * Math.min(1, dt * 12)
    // the same beat the legs move to (see Hero)
    const was = Math.floor(this.stride / Math.PI)
    this.stride += (dt * 10 * this.pace * this.brisk) / this.size
    const hop = this.ride || this.up ? null : hopOf(this.area.hops, this.x, this.z)
    if (hop && hop.n !== this.hopped && v > 0.2) this.onHop(hop.n)
    if (this.area.id === 'street') { const n = this.rope.step(dt, this.up || this.ride ? 99 : this.x, this.z); if (n) this.onRope(n) }
    if (this.area.id === 'quay') { const n = this.planks.step(dt, this.up ? 99 : this.x, this.z); if (n) this.onPlank(n) }
    this.hopped = hop?.n ?? -1
    if (v > 0.2 && Math.floor(this.stride / Math.PI) !== was && !this.trek.riding && (this.area.deep ? !this.sea.swims : !this.up) && !this.car && !hop) this.onFoot()
    if (v > 0.01 && this.flip === null && !this.surge && !(this.trick && busyWith(this.trick.car, this.trick.t))) {
      this.fresh = false
      const speed = SPEED * this.brisk * (this.run && !this.trek.riding ? 1.55 : 1) * (hop ? 0.52 : 1) * (this.trek.riding ? 2 : this.car ? RIDE[this.car].quick * (this.car === 'navy' ? (this.crawl ? 0.42 : 1.35) : 1) : this.ride ? 1.8 : this.form ? (this.shape?.quick ?? 1.35) : 1) * (this.up ? 1.5 : this.swim && !(this.form && this.shape?.swims) ? 0.62 : 1) * (this.rush > 0 ? this.boost : 1) * (this.bulk.left && this.bulk.to < 1 ? 1.3 : 1) * (this.hop.y > 0 ? 1.4 : 1)
      let [nx, nz] = [this.x, this.z]
      // small steps: fast enough, you would be past a wall before anybody looked
      const steps = Math.max(1, Math.ceil((speed * dt) / 0.24))
      for (let i = 0; i < steps; i++) {
        nx = this.x + (vx * speed * dt) / steps
        nz = this.z + (vz * speed * dt) / steps
        // slide along whatever is in the way
        if (this.free(nx, nz)) [this.x, this.z] = [nx, nz]
        else if (this.free(nx, this.z)) this.x = nx
        else if (this.free(this.x, nz)) this.z = nz
        else break
      }
      if (this.fly && !this.free(nx, nz)) this.wall = { x: nx + vx * 0.5, z: nz + vz * 0.5, yaw: Math.atan2(vx, vz), t: 0 }
      const want = Math.atan2(vx, vz)
      const turn = Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw))
      this.yaw += turn * Math.min(1, dt * 12)
    } else if (this.view === 'first') this.yaw = this.look.yaw
    let near: Spot | null = null
    let nd = Infinity
    for (const s of this.area.spots) {
      if (this.gone.has(s.id) || (this.area.deep ? !!s.y !== this.sea.out || (!s.y && this.sea.y > 2.5) : this.up)) continue
      const d = Math.hypot(this.x - s.x, this.z - s.z) - s.r
      if (d < 0.25 && d < nd) [near, nd] = [s, d]
    }
    if (!near && !this.up && !this.ride && !this.area.deep) for (const s of this.wild.spots) { const d = Math.hypot(this.x - s.x, this.z - s.z) - s.r; if (d < 0.35 && d < nd) [near, nd] = [s, d] }
    this.setNear(near)
  }
}
