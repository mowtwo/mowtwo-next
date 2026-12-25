import type { L } from '../i18n/types.ts'
import { Arena } from './arena.ts'
import { Combine } from './gallery.ts'
import { City } from './city.ts'
import { Trek } from './planet.ts'
import { type Life, NEW_LIFE, Rod } from './life.ts'

/** The secret base's rules, free of rendering: where you can walk, what you can use, how you get there. */
export type View = 'classic' | 'third' | 'first'
export const HEROES = ['tin', 'mole', 'elf', 'nova', 'goggles', 'catcher', 'duel', 'sage', 'biker', 'scout', 'ninja', 'pirate', 'fighter', 'jumper', 'sword', 'pioneer', 'carton', 'sheet', 'frog', 'cube'] as const
export type HeroId = (typeof HEROES)[number]
/** the four who wait by the door until you say otherwise */
export const CREW: HeroId[] = ['tin', 'mole', 'elf', 'nova']
/** what you can turn into yourself */
export const CHANGES = ['flame', 'light', 'beetle', 'giant', 'sun', 'horn', 'gold'] as const
export type FormId = (typeof CHANGES)[number]
/** how long that takes, in seconds */
export const MORPH = 3.4
export type PetId = 'leaf' | 'ember' | 'drop' | 'fox' | 'dino' | 'volt' | 'lumi' | 'tiger' | 'orbit'
export const PETS: PetId[] = ['leaf', 'ember', 'drop', 'fox', 'dino', 'volt', 'lumi', 'tiger', 'orbit']
export type AreaId = 'ship' | 'room' | 'isle' | 'quay' | 'cards' | 'pets' | 'arena' | 'planet' | 'city'
/** the big cards you can turn over */
export type CardId = 'crescent' | 'plumes' | 'wyrm' | 'mage'
export type Act = { map: true } | { hero: HeroId } | { say: L[]; then?: AreaId } | { draw: L[] } | { summon: CardId } | { grow: L[] } | { go: AreaId } | { pet: PetId } | { href: string } | { play: true } | { weather: true } | { bed: number } | { errands: L[] } | { fish: true } | { shake: L[] } | { shop: L[] } | { moon: string } | { cap: true } | { form: FormId } | { loot: true } | { moo: true } | { ore: number } | { kit: L[] } | { ride: true } | { launch: true } | { reel: true } | { build: L[] } | { raise: true } | { tour: L[]; sees: Close[] } | { combine: true } | { crew: true }
/** something to use; `h` is how high its marker floats */
export type Spot = { id: string; x: number; z: number; r: number; h: number; name: L; act: Act; at?: Box; see?: Close; /** no marker: you have to come across it */ quiet?: boolean }
/** the thing itself, as a box to click on and to look at: middle, half size, height */
export type Box = { x: number; z: number; w: number; d: number; h: number }
/** a close look: from where, at what; or, for something flat, how much of it has to fit */
export type Close = { look: V3; eye?: V3; fit?: { w: number; h: number; from: V3 }; /** you are what is being looked at */ you?: boolean }
type V3 = [number, number, number]
export type Block = { x: number; z: number; r: number } | { x: number; z: number; w: number; d: number }
export type AreaRules = {
  id: AreaId
  name: L
  /** half size of the walkable rectangle */
  half: [number, number]
  /** a round island: walkable radius */
  disc?: number
  /** where the area's (0, 0, 0) sits in the world */
  origin?: [number, number, number]
  /** round platforms you step up onto */
  steps?: { x: number; z: number; r: number; h: number }[]
  /** indoors: the third-person camera stays under this */
  roof?: number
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
  const far = Math.max(l + 0.35, 1.5 + b.h * 0.35)
  return { look: [tx, b.h * 0.52, tz], eye: [tx + (dx / l) * far, Math.max(1.25, b.h * 0.72), tz + (dz / l) * far] }
}

const RADIUS = 0.32
const CELL = 0.3
const SPEED = 3.7

export class Game {
  x = 0
  z = 0
  yaw = 0
  /** 0 … 1, for the walk cycle */
  pace = 0
  view: View = 'classic'
  /** where the camera looks in third and first person */
  look = { yaw: Math.PI, pitch: 0.18, zoom: 4.2 }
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
  close: Close | null = null
  hidden = false
  /** under the mouse */
  hover: Spot | null = null
  /** the island as you left it, for whoever draws it */
  life: Life = NEW_LIFE
  rod = new Rod()
  /** the arena's cart, chest and cow */
  arena = new Arena()
  /** the little planet: air, posts, rover, rocket */
  trek = new Trek()
  onTrek: (news: 'post' | 'last' | 'low' | 'out' | 'ore' | 'down') => void = () => {}
  /** five machines on the ship that make one robot */
  combine = new Combine()
  onLock: (news: 'lock' | 'done') => void = () => {}
  /** the city: five marks, and the tall visitor */
  city = new City()
  onCity: (news: number | 'pose' | 'tired' | 'won') => void = () => {}
  onCart: (news: 'off' | 'won') => void = () => {}
  /** spots that are not there just now */
  gone = new Set<string>()
  /** things put up since */
  extra: Block[] = []
  /** wearing the cap: for the time being you are a toadstool */
  shroom = false
  /** wearing a warrior's shape: a third faster on your feet */
  form: FormId | null = null
  /** the place is out of sight while you change */
  away = false
  /** in the middle of changing */
  morph: { form: FormId; t: number } | null = null
  /** when the big tree was last shaken, on the sky's clock */
  shaken = -99
  private stride = 0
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
    this.area = area
    const [x, z, yaw] = area.spawn
    // from above you arrive facing the viewer
    Object.assign(this, { x, z, yaw: this.view === 'classic' ? yaw + Math.PI : yaw, pace: 0, path: [], goal: null, fresh: true, close: null, hidden: false, hover: null, shroom: false, extra: [] })
    this.rod.phase = 'idle'
    this.look.yaw = yaw
    this.setNear(null)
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
    this.look.yaw = yaw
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

  free(x: number, z: number, pad = RADIUS) {
    const [hx, hz] = this.area.half
    if (Math.abs(x) > hx - pad || Math.abs(z) > hz - pad) return false
    if (this.area.disc && Math.hypot(x, z) > this.area.disc - pad) return false
    const clear = (b: Block) => ('r' in b ? Math.hypot(x - b.x, z - b.z) > b.r + pad : Math.abs(x - b.x) > b.w / 2 + pad || Math.abs(z - b.z) > b.d / 2 + pad)
    return this.area.blocks.every(clear) && this.extra.every(clear)
  }
  get height() {
    return Math.max(0, ...(this.area.steps ?? []).map((s) => (Math.hypot(this.x - s.x, this.z - s.z) < s.r ? s.h : 0))) + (this.trek.riding ? 0.3 : 0)
  }
  private clear(a: [number, number], b: [number, number]) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12)
    for (let i = 1; i <= n; i++) if (!this.free(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false
    return true
  }
  /** breadth-first over a grid, then straightened. Goes as near as it can if the spot itself is blocked. */
  walkTo(tx: number, tz: number, goal: Spot | null = null) {
    this.goal = goal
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
    if (g && Math.hypot(this.x - g.x, this.z - g.z) < g.r + 0.5) this.onArrive(g)
  }
  private setNear(s: Spot | null) {
    if (s === this.near) return
    this.near = s
    this.onNear(s)
  }

  step(dt: number) {
    let [vx, vz] = [0, 0]
    const { x: sx, y: sy } = this.stick
    if (!this.busy && (sx || sy)) {
      // walking with a thumb, the view comes round by itself: one hand is enough
      if (this.thumb && this.view !== 'classic') this.look.yaw -= sx * dt * (this.view === 'third' ? 1.3 : 1)
      this.path = []
      this.goal = null
      // forward is where the camera looks; in the classic view that is always "up"
      const a = this.view === 'classic' ? Math.PI : this.look.yaw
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
    this.pace += (v - this.pace) * Math.min(1, dt * 12)
    // the same beat the legs move to (see Hero)
    const was = Math.floor(this.stride / Math.PI)
    this.stride += dt * 10 * this.pace
    if (v > 0.2 && Math.floor(this.stride / Math.PI) !== was && !this.trek.riding) this.onFoot()
    if (v > 0.01) {
      this.fresh = false
      const speed = SPEED * (this.trek.riding ? 2 : this.form ? 1.35 : 1)
      const nx = this.x + vx * speed * dt
      const nz = this.z + vz * speed * dt
      // slide along whatever is in the way
      if (this.free(nx, nz)) [this.x, this.z] = [nx, nz]
      else if (this.free(nx, this.z)) this.x = nx
      else if (this.free(this.x, nz)) this.z = nz
      const want = Math.atan2(vx, vz)
      const turn = Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw))
      this.yaw += turn * Math.min(1, dt * 12)
    } else if (this.view === 'first') this.yaw = this.look.yaw
    let near: Spot | null = null
    let nd = Infinity
    for (const s of this.area.spots) {
      if (this.gone.has(s.id)) continue
      const d = Math.hypot(this.x - s.x, this.z - s.z) - s.r
      if (d < 0.25 && d < nd) [near, nd] = [s, d]
    }
    this.setNear(near)
  }
}
