import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { type Field, type FoodId, type Line, type News, type Place, type Strike, type Tile, TILE, type Treat, type Unit } from '../chess/emblem'
import { FOOD3D, TILE3D } from '../chess/foods3d'
import { HUE } from '../chess/troop'
import type { FormId, HeroId } from '../game'
import type { GuestId } from '../guests'
import { maskFor, statue } from '../Hero'
import type { Sound } from '../life'
import { block, type G, prism, put } from '../shape'

/** The table, the pieces on it, and how they go about hitting one another. */
const { sin, cos, min, max, PI, abs } = Math
type Piece = { n: number; x: number; z: number; y: number; yaw: number; lean: number; size: number; hurt: number; gone: number; hp: number; big: boolean; lit: number; /** in the picture at all */ seen: boolean }
export type Float = { id: number; x: number; y: number; z: number; t: number; text: string; kind: 'hurt' | 'crit' | 'miss' | 'heal' | 'word' }
type Puff = { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; T: number; c: THREE.Color; s: number }
type Shot = { a: THREE.Vector3; b: THREE.Vector3; t: number; T: number; high: number; c: string }
/** which way they look with nothing to do: round to you, so that you can see who is who */
const REST = 0.35
const ease = (k: number) => k * k * (3 - 2 * k)

/** Everything that moves. The rules have already happened; this only shows them, one after another. */
export class Stage {
  field: Field
  pieces = new Map<number, Piece>()
  floats: Float[] = []
  puffs: Puff[] = []
  shot: Shot | null = null
  /** where the lens looks, how far off, and what it is asked to do */
  eye = { x: 0, z: 0, far: 13, wantX: 0, wantZ: 0, wantFar: 13, close: false, shake: 0 }
  quick = 1
  /** what is on the board that is not a piece */
  marks: { x: number; z: number; c: 'go' | 'hit' | 'fear' | 'blast' | 'me' }[] = []
  marksNo = 0
  /** the board as it has been shown so far: the rules may be a step ahead */
  tiles: Tile[][]
  used = new Set<string>()
  tilesNo = 0
  /** somebody has something to say, and nothing else happens until they have */
  talk: (lines: Line[]) => Promise<void> = async () => {}
  gives: (g: Treat) => string = () => ''
  cursor: { x: number; z: number } | null = null
  ding: (s: Sound) => void = () => {}
  private jobs: { t: number; T: number; f: (k: number, dt: number) => void; done: () => void }[] = []
  private ids = 0
  says = { shield: '', miss: '', help: '', again: '' }
  dead = false
  /** all of it, from high up */
  get whole() { return max(13, this.field.w * 0.92, this.field.h * 1.25) }
  constructor(field: Field) {
    this.field = field; this.tiles = field.tiles.map((r) => [...r]); this.used = new Set(field.used)
    for (const u of field.units) if (u.hp > 0) this.add(u)
    // from the whole of it down to where you are
    const us = field.alive(0); const e = this.eye
    e.x = (field.w - 1) / 2; e.z = field.h / 2; e.far = this.whole
    this.look(us.reduce((s, u) => s + u.x, 0) / max(1, us.length), us.reduce((s, u) => s + u.z, 0) / max(1, us.length) - 1)
  }
  private add(u: Unit) { this.pieces.set(u.n, { n: u.n, x: u.x, z: u.z, y: 0, yaw: REST, lean: 0, size: 1, hurt: 0, gone: 0, hp: u.hp, big: !!u.big, lit: 0, seen: true }) }
  mark(all: Stage['marks']) { this.marks = all; this.marksNo++ }
  look(x: number, z: number, far?: number) {
    // from far off there is no need to lean over the edge
    const { w, h } = this.field; const loose = this.eye.close || far ? 0 : max(0, min(0.5, (this.eye.wantFar * 0.3) / max(w, h)))
    this.eye.wantX = max((w - 1) * loose, min((w - 1) * (1 - loose), x)); this.eye.wantZ = max((h - 1) * loose + 0.4, min((h - 1) * (1 - loose) + 0.9, z)); if (far) this.eye.wantFar = far
  }
  /** f is told how far along it is; the promise keeps when it is over */
  run(sec: number, f: (k: number, dt: number) => void = () => {}) { return new Promise<void>((done) => { if (this.dead) return; this.jobs.push({ t: 0, T: max(0.001, sec), f, done }) }) }
  float(p: { x: number; z: number }, text: string, kind: Float['kind']) { this.floats.push({ id: ++this.ids, x: p.x, y: 1.25, z: p.z, t: 0, text, kind }) }
  spray(p: { x: number; z: number }, c: string, n = 12, y = 0.6, speed = 2.4) { const col = new THREE.Color(c); for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2; const v = speed * (0.4 + Math.random() * 0.7); this.puffs.push({ x: p.x, y, z: p.z, vx: cos(a) * v, vy: 1 + Math.random() * 2.6, vz: sin(a) * v, t: 0, T: 0.45 + Math.random() * 0.35, c: col, s: 0.05 + Math.random() * 0.07 }) } if (this.puffs.length > 160) this.puffs.splice(0, this.puffs.length - 160) }
  step(dt: number) {
    const d = dt * this.quick
    // a job may start another: only the ones that were here
    for (const j of [...this.jobs]) { j.t += d; j.f(min(1, j.t / j.T), d); if (j.t >= j.T) { this.jobs.splice(this.jobs.indexOf(j), 1); j.done() } }
    for (const p of this.pieces.values()) { p.hurt = max(0, p.hurt - d * 3.4); p.lit = max(0, p.lit - d * 1.6) }
    for (const f of this.floats) f.t += d
    this.floats = this.floats.filter((f) => f.t < 1.15)
    for (const q of this.puffs) { q.t += d; q.vy -= 7 * d; q.x += q.vx * d; q.y = max(0.03, q.y + q.vy * d); q.z += q.vz * d }
    this.puffs = this.puffs.filter((q) => q.t < q.T)
    this.eye.shake = max(0, this.eye.shake - dt * 2.6)
  }
  private face(a: Piece, b: { x: number; z: number }) { if (abs(b.x - a.x) + abs(b.z - a.z) > 0.01) a.yaw = Math.atan2(b.x - a.x, b.z - a.z) }
  private async strike(s: Strike) {
    const [a, b] = [this.pieces.get(s.by)!, this.pieces.get(s.to)!]
    const u = this.field.get(s.by)
    this.face(a, b)
    const [dx, dz] = [b.x - a.x, b.z - a.z]; const d = Math.hypot(dx, dz) || 1
    const [ax, az] = [a.x, a.z]
    const flies = u.role === 'shooter' || u.role === 'mage' || d > 1.5
    const color = u.troop ? HUE[u.troop.hue] : u.role === 'mage' ? '#c08aff' : '#ffe0a0'
    this.ding('swing')
    if (flies) {
      await this.run(0.16, (k) => { a.lean = -0.25 * k; a.y = 0.1 * sin(k * PI) })
      this.shot = { a: new THREE.Vector3(ax, 0.75, az), b: new THREE.Vector3(b.x, 0.6, b.z), t: 0, T: 0.16 + d * 0.05, high: u.role === 'mage' ? 0.9 : 0.3, c: color }
      if (u.role === 'mage') this.ding('beam')
      await this.run(this.shot.T, (k) => { if (this.shot) this.shot.t = k; a.lean = -0.25 + 0.4 * min(1, k * 3) })
      this.shot = null
    } else await this.run(0.17, (k) => { const q = ease(k) * max(0.2, d - 0.62); a.x = ax + (dx / d) * q; a.z = az + (dz / d) * q; a.y = sin(k * PI) * 0.22; a.lean = 0.3 * k })
    if (s.hit) {
      b.hp = s.left; b.hurt = 1
      if (s.shield) { this.float(b, this.says.shield, 'word'); this.ding('boing') } else {
        this.float(b, String(s.dmg), s.crit ? 'crit' : 'hurt'); this.spray(b, color, s.crit ? 26 : 12); this.ding(s.crit ? 'boom' : 'slap'); this.eye.shake = s.crit ? 1 : 0.4
      }
      const [bx, bz] = [b.x, b.z]; const push = s.crit ? 0.3 : 0.14
      void this.run(0.24, (k) => { const q = sin(k * PI) * push; b.x = bx + (dx / d) * q; b.z = bz + (dz / d) * q; b.lean = -0.3 * sin(k * PI) })
    } else { this.float(b, this.says.miss, 'miss'); this.ding('miss'); const bx = b.x; void this.run(0.26, (k) => { b.x = bx + sin(k * PI) * 0.4 }) }
    await this.run(flies ? 0.26 : 0.2, (k) => { if (!flies) { const q = (1 - ease(k)) * max(0.2, d - 0.62); a.x = ax + (dx / d) * q; a.z = az + (dz / d) * q } a.lean = 0.3 * (1 - k) })
    a.x = ax; a.z = az; a.lean = 0; a.y = 0
  }
  private pull(ps: Piece[], far: number) { const e = this.eye; const was = { x: e.wantX, z: e.wantZ, far: e.wantFar }; this.look(ps.reduce((s, p) => s + p.x, 0) / ps.length, ps.reduce((s, p) => s + p.z, 0) / ps.length, far); e.close = true; return () => { this.look(was.x, was.z, was.far); e.close = false } }
  /** say what happened, in order */
  async play(news: News[], word: (n: News) => void) {
    for (const w of news) {
      if (this.dead) return
      word(w)
      if (w.what === 'walk') {
        const p = this.pieces.get(w.n)!; const wide = this.eye.wantFar
        const theirs = this.field.get(w.n).side
        if (theirs) { const [x, z] = w.path[w.path.length - 1]; this.look(x, z, wide) }
        for (const [x, z] of w.path.slice(1)) { const [ox, oz] = [p.x, p.z]; this.face(p, { x, z }); await this.run(theirs ? 0.095 : 0.13, (k) => { p.x = ox + (x - ox) * k; p.z = oz + (z - oz) * k; p.y = sin(k * PI) * 0.13 }); p.y = 0 }
        this.ding('pick')
      } else if (w.what === 'fight') {
        const [a, b] = [this.pieces.get(w.a)!, this.pieces.get(w.b)!]
        this.face(a, b); this.face(b, a)
        const back = this.pull([a, b], 6.4)
        await this.run(0.32)
        for (const s of w.strikes) { if (s.help) this.float(this.pieces.get(s.by)!, this.says.help, 'word'); await this.strike(s); await this.run(0.1) }
        await this.run(0.22); back()
      } else if (w.what === 'ult') {
        const p = this.pieces.get(w.n)!; const u = this.field.get(w.n); const c = u.troop ? HUE[u.troop.hue] : '#ffd23a'
        this.face(p, { x: w.at[0], z: w.at[1] })
        const back = this.pull([p, { x: w.at[0], z: w.at[1] } as Piece], 8)
        this.ding('standby'); p.lit = 1.4
        await this.run(0.55, (k) => { p.y = ease(k) * 0.9; p.lean = -0.2 * k; if (Math.random() < 0.5) this.spray(p, c, 1, 0.2, 1) })
        this.shot = { a: new THREE.Vector3(p.x, 1.6, p.z), b: new THREE.Vector3(w.at[0], 0.3, w.at[1]), t: 0, T: 0.3, high: 0.6, c }
        await this.run(0.3, (k) => { if (this.shot) this.shot.t = k; p.lean = 0.4 })
        this.shot = null; this.ding('boom'); this.eye.shake = 1.5
        for (let i = 0; i < 9; i++) this.spray({ x: w.at[0] + (i % 3) - 1, z: w.at[1] + Math.floor(i / 3) - 1 }, c, 9, 0.2, 3)
        for (const s of w.strikes) { const b = this.pieces.get(s.to)!; b.hp = s.left; b.hurt = 1; this.float(b, String(s.dmg), 'crit') }
        await this.run(0.5, (k) => { p.y = 0.9 * (1 - ease(k)); p.lean = 0.4 * (1 - k) })
        p.y = p.lean = 0; back()
      } else if (w.what === 'big' || w.what === 'small') {
        const p = this.pieces.get(w.n)!; const u = this.field.get(w.n)
        if (w.what === 'big') {
          const back = this.pull([p], 5); this.ding('morph'); p.lit = 1.6
          await this.run(0.8, (k) => { p.yaw += 0.35; p.y = sin(k * PI) * 0.5; if (Math.random() < 0.6) this.spray(p, u.troop ? HUE[u.troop.hue] : '#fff', 2, 0.2, 1.4) })
          p.big = true; p.hp = u.hp; p.lit = 1.6; this.spray(p, '#ffffff', 24); this.ding('win'); p.yaw = PI
          await this.run(0.5); back()
        } else { p.big = false; this.spray(p, '#c8d4e8', 10); this.ding('back') }
        p.y = 0
      } else if (w.what === 'fall') {
        const p = this.pieces.get(w.n)!; this.ding(this.field.get(w.n).side ? 'pop' : 'doh'); this.spray(p, this.field.get(w.n).side ? '#ffd8a0' : '#a8c8ff', 22)
        await this.run(0.42, (k) => { p.gone = k; p.yaw += 0.3; p.y = sin(k * PI * 0.8) * 0.6 })
        p.gone = 1
      } else if (w.what === 'heal') { const p = this.pieces.get(w.n)!; p.hp = min(this.field.get(w.n).s.hp, p.hp + w.hp); this.float(p, `+${w.hp}`, 'heal'); this.ding('splash'); await this.run(0.24) }
      else if (w.what === 'level') { const p = this.pieces.get(w.n)!; p.lit = 1; p.hp = this.field.get(w.n).hp; this.ding('gold'); this.spray(p, '#ffe066', 16); await this.run(1.3) }
      else if (w.what === 'again') { this.float(this.pieces.get(w.n)!, this.says.again, 'word'); this.ding('coin'); await this.run(0.4) }
      else if (w.what === 'say') await this.talk(w.lines)
      else if (w.what === 'set') {
        const [x, z] = w.all[0]; this.look(w.all.reduce((s, q) => s + q[0], 0) / w.all.length || x, w.all.reduce((s, q) => s + q[1], 0) / w.all.length || z); await this.run(0.5)
        for (const [ax, az, t] of w.all) { this.tiles[az][ax] = t; this.spray({ x: ax, z: az }, '#ffe0a0', 9, 0.3, 2) }
        this.tilesNo++; this.ding('boom'); this.eye.shake = 0.8; await this.run(0.7)
      } else if (w.what === 'treat') { const p = this.pieces.get(w.n)!; const u = this.field.get(w.n); this.used = new Set(this.field.used); this.tilesNo++; p.lit = 1; if (w.gives.heal || w.gives.up?.hp) p.hp = u.hp; this.ding('gold'); this.spray(p, '#ffe066', 14); const say = this.gives(w.gives); if (say) this.float(p, say, 'word'); await this.run(0.8) }
      else if (w.what === 'come' || w.what === 'join') { const u = this.field.get(w.n); this.add(u); const p = this.pieces.get(w.n)!; this.look(p.x, p.z); this.ding('horn'); await this.run(0.45, (k) => { p.y = (1 - ease(k)) * 3 }); p.y = 0; this.spray(p, '#fff0d0', 12, 0.1) }
      else if (w.what === 'turn') { this.ding(w.side ? 'horn' : 'standby'); await this.run(0.95) }
    }
    // whatever was shown, this is how things are
    if (this.used.size !== this.field.used.size) { this.used = new Set(this.field.used); this.tilesNo++ }
    for (const u of this.field.units) { const p = this.pieces.get(u.n); if (p && u.hp > 0) { p.x = u.x; p.z = u.z; p.hp = u.hp; p.big = !!u.big; const was = p.yaw % (PI * 2); if (abs(was - REST) > 0.05) { p.yaw = was; void this.run(0.3, (k) => { p.yaw = was + (REST - was) * ease(k) }) } } }
  }
  /** a move taken back */
  snap(u: Unit) { const p = this.pieces.get(u.n); if (p) { p.x = u.x; p.z = u.z } }
}

const solidLook = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.02, side: THREE.DoubleSide })
type Look = { /** two shades of floor, and the way across it */ a: string; b: string; way: string; wall: string; soup: string; hot: string; sky: string; table: string; tray: string; light: string; rim: string }
const PLACES: Record<Place, Look> = {
  stove: { a: '#e2bc84', b: '#edca96', way: '#c99a62', wall: '#a8785a', soup: '#d8381c', hot: '#ff8a4a', sky: '#3a2419', table: '#6e4128', tray: '#a4703f', light: '#fff2dc', rim: '#ff9a5a' },
  buffet: { a: '#e8d8c4', b: '#f4e8d8', way: '#b8453c', wall: '#8a5a4a', soup: '#d8381c', hot: '#ff8a4a', sky: '#301820', table: '#5a2a30', tray: '#8a4a3a', light: '#fff0e0', rim: '#ffb070' },
  freezer: { a: '#b8d4e8', b: '#c8e2f2', way: '#98bcd8', wall: '#dff4ff', soup: '#4aa0d8', hot: '#bfe8ff', sky: '#122840', table: '#1c3a56', tray: '#6a8aa8', light: '#e0f2ff', rim: '#6ac0ff' },
  border: { a: '#dcc48c', b: '#e8d49e', way: '#b88a58', wall: '#9a9aa8', soup: '#d8381c', hot: '#ff8a4a', sky: '#2c2a20', table: '#5a5030', tray: '#8a8a94', light: '#fff6da', rim: '#ffb060' },
  queue: { a: '#c8c0d0', b: '#d6cede', way: '#e0a85a', wall: '#b04a5a', soup: '#d8381c', hot: '#ff8a4a', sky: '#241c34', table: '#3c3054', tray: '#6a5a84', light: '#f4ecff', rim: '#ff8ab0' },
  dishes: { a: '#a8c8c0', b: '#b8d8d0', way: '#8ab0a8', wall: '#e4ece8', soup: '#5ab4c8', hot: '#e8fcff', sky: '#10242a', table: '#1e4048', tray: '#8a98a0', light: '#e4fff8', rim: '#5ad8e8' },
  throne: { a: '#b8cc94', b: '#c6d8a2', way: '#a8a078', wall: '#7a9468', soup: '#4a9a4a', hot: '#c8f08a', sky: '#142818', table: '#2a4a2a', tray: '#5a7a4a', light: '#f2ffe0', rim: '#a8e85a' },
}
/** the same few shapes over and over: each kind is drawn in one go, however large the board */
const KINDS = new Map<string, G | null>()
const kindOf = (t: Tile, n: number) => { const key = t + n; let g = KINDS.get(key); if (g === undefined) { const list = TILE3D[t](n * 5 + 4); g = list.length ? mergeGeometries(list) : null; KINDS.set(key, g) } return g }
const VARY: Partial<Record<Tile, number>> = { T: 3, H: 2, '#': 3 }
let slab: G | null = null
let gem: G | null = null
function Ground({ stage, look }: { stage: Stage; look: Look }) {
  const f = stage.field
  const root = useRef<THREE.Group>(null)
  const had = useRef(-1)
  const kit = useMemo(() => {
    const n = f.w * f.h; const o = new THREE.Object3D(); const c = new THREE.Color()
    const floor = new THREE.InstancedMesh((slab ??= put(block(0.985, 0.5, 0.985, 0.03), '#ffffff', [0, -0.25, 0])), solidLook, n)
    const soup = new THREE.InstancedMesh(square(), new THREE.MeshStandardMaterial({ color: look.soup, roughness: 0.18, metalness: 0.1, emissive: look.soup, emissiveIntensity: 0.28 }), n)
    const gems = new THREE.InstancedMesh((gem ??= put(new THREE.OctahedronGeometry(0.13).toNonIndexed(), '#ffd23a')), new THREE.MeshBasicMaterial({ color: '#ffd23a' }), 16)
    const bits = new Map<string, THREE.InstancedMesh>()
    for (const m of [floor, soup, gems]) m.frustumCulled = false
    return { n, o, c, floor, soup, gems, bits, open: [] as [number, number][] }
  }, [f, look])
  // a tray round it all, and dinner beside it, for the size of it
  const tray = useMemo(() => {
    const [w, h, cx, cz] = [f.w + 0.7, f.h + 0.7, (f.w - 1) / 2, (f.h - 1) / 2]; const [bx, bz] = [cx + w / 2 + 2.1, cz - 1]; const px = cx - w / 2 - 2.6
    return mergeGeometries([put(block(w, 0.3, h, 0.08), look.tray, [cx, -0.62, cz]), ...[-1, 1].flatMap((s) => [put(block(0.34, 0.62, h, 0.06), look.tray, [cx + (s * w) / 2, -0.36, cz]), put(block(w, 0.62, 0.34, 0.06), look.tray, [cx, -0.36, cz + (s * h) / 2])]),
      put(prism(1.2, 0.62, 0.8, 20), '#f4f6fa', [bx, -1.1, bz]), put(prism(1.05, 1.05, 0.04, 20), '#5a2a1a', [bx, -0.69, bz]), put(prism(1.6, 1.3, 0.16, 22), '#3a6ab0', [px, -1.42, cz + 1]),
      ...[0, 1, 2, 3, 4].map((i) => put(prism(0.36, 0.36, 0.09, 12), i % 2 ? '#f4a8a0' : '#e85a4a', [px + cos(i * 1.26) * 0.75, -1.27, cz + 1 + sin(i * 1.26) * 0.75])), ...[0, 0.26].map((x) => put(block(0.09, 0.09, 6, 0.03), '#d8a868', [bx + 1.7 + x, -1.42, bz + 1], 1, [0, 0.12, 0]))])
  }, [f, look])
  useEffect(() => () => { tray.dispose(); kit.floor.dispose(); kit.soup.dispose(); (kit.soup.material as THREE.Material).dispose(); kit.gems.dispose(); (kit.gems.material as THREE.Material).dispose(); kit.bits.forEach((m) => m.dispose()) }, [kit, tray])
  useFrame(({ clock }) => {
    const g = root.current
    if (!g) return
    if (had.current !== stage.tilesNo) {
      had.current = stage.tilesNo
      const { floor, soup, bits, o, c, n } = kit
      let [i, j] = [0, 0]; const at = new Map<string, number>()
      const seat = (m: THREE.InstancedMesh, k: number, x: number, y: number, z: number, s = 1) => { o.position.set(x, y, z); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(k, o.matrix) }
      stage.tiles.forEach((row, z) => row.forEach((t, x) => {
        if (t === '~' || t === 'B') seat(soup, j++, x, -0.17, z, 1.09)
        if (t !== '~' && t !== 'B') { seat(floor, i, x, 0, z); const odd = (x + z) % 2; c.set(t === ',' ? look.way : t === '#' ? look.wall : odd ? look.a : look.b); if (t === ',' && odd) c.multiplyScalar(0.95); if (t === 'T') c.multiply(new THREE.Color('#c8dc98')); floor.setColorAt(i++, c) }
        const v = (x * 7 + z * 13) % (VARY[t] ?? 1); const shape = kindOf(t, v)
        if (!shape || (t === '.' && (x * 5 + z * 11) % 9)) return
        const key = t + v; let m = bits.get(key)
        if (!m) { m = new THREE.InstancedMesh(shape, solidLook, n); m.frustumCulled = false; bits.set(key, m); g.add(m) }
        const k = at.get(key) ?? 0; at.set(key, k + 1); seat(m, k, x, 0, z)
        m.setColorAt(k, c.set(t === '#' ? look.wall : stage.used.has(`${x},${z}`) ? '#8a8a92' : '#ffffff'))
      }))
      floor.count = i; soup.count = j
      for (const [k, m] of bits) m.count = at.get(k) ?? 0
      for (const m of [floor, soup, ...bits.values()]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true }
      kit.open = (f.level.things ?? []).filter((q) => !stage.used.has(`${q.at[0]},${q.at[1]}`)).map((q) => q.at)
    }
    // something to be had there
    const { gems, o } = kit
    gems.count = min(16, kit.open.length)
    kit.open.slice(0, 16).forEach(([x, z], i) => { o.position.set(x, 1.12 + sin(clock.elapsedTime * 2.4 + i) * 0.07, z - 0.2); o.rotation.set(0, clock.elapsedTime * 1.5, 0); o.scale.setScalar(1); o.updateMatrix(); gems.setMatrixAt(i, o.matrix) })
    o.rotation.set(0, 0, 0); gems.instanceMatrix.needsUpdate = true
  })
  return <><group ref={root}><primitive object={kit.floor} /><primitive object={kit.soup} /><primitive object={kit.gems} /><mesh geometry={tray} material={solidLook} /></group><Bubbles stage={stage} color={look.hot} /></>
}
const FOODS = new Map<FoodId, G>()
const foodOf = (id: FoodId) => { let g = FOODS.get(id); if (!g) { g = mergeGeometries(FOOD3D[id]()); FOODS.set(id, g) } return g }
const discs: Record<string, THREE.BufferGeometry> = {}
const disc = () => (discs.d ??= new THREE.CylinderGeometry(0.4, 0.44, 0.07, 20))
const shade = () => (discs.s ??= new THREE.CircleGeometry(0.42, 18).rotateX(-PI / 2))
const square = () => (discs.q ??= new THREE.PlaneGeometry(0.92, 0.92).rotateX(-PI / 2))

function One({ stage, u }: { stage: Stage; u: Unit }) {
  const root = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const [small, big] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const base = useRef<THREE.Mesh>(null)
  const dark = useRef<THREE.Mesh>(null)
  const looks = useMemo(() => {
    const mine = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.08, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0 })
    const of = (id: HeroId | GuestId | FormId, mode = 0) => { const s = statue(id, mode); return { ...s, lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(...s.color).multiplyScalar(0.6), side: THREE.DoubleSide }), mask: maskFor(id) } }
    return { mine, small: u.food ? null : of(u.id as HeroId), big: u.form ? of(u.form as FormId, u.mode) : null }
  }, [u])
  useEffect(() => () => { looks.mine.dispose(); looks.small?.lamp.dispose(); looks.big?.lamp.dispose() }, [looks])
  const size = u.boss ? 0.98 : u.food ? 0.78 : 0.7
  const tint = useMemo(() => new THREE.Color(), [])
  useFrame(({ clock }) => {
    const p = stage.pieces.get(u.n)
    const g = root.current
    if (!p || !g || !body.current) return
    g.visible = p.gone < 1 && p.seen
    if (!g.visible) return
    const t = clock.elapsedTime + u.n * 1.7
    g.position.set(p.x, 0, p.z)
    const breathe = u.done && u.side === stage.field.side ? 0 : sin(t * 3) * 0.018
    body.current.position.y = 0.07 + p.y
    body.current.rotation.set(p.lean, p.yaw, 0, 'YXZ')
    const k = size * (p.big ? 1.12 : 1) * (1 - p.gone * 0.85)
    body.current.scale.set(k * (1 - breathe * 0.5), k * (1 + breathe), k * (1 - breathe * 0.5))
    if (small.current) small.current.visible = !p.big || !looks.big
    if (big.current) big.current.visible = p.big
    // red for a blow, white for a change, grey once it has had its go
    const m = looks.mine
    m.emissive.set(p.hurt > 0 ? '#ff4030' : '#ffffff'); m.emissiveIntensity = p.hurt * 0.7 + min(1, p.lit) * 0.6
    const spent = u.done && u.side === 0 && stage.field.side === 0 && !stage.field.over
    m.color.lerp(tint.set(spent ? '#6a7284' : '#ffffff'), 0.2)
    if (base.current) (base.current.material as THREE.MeshStandardMaterial).color.set(u.side ? (u.boss ? '#ffb020' : '#d8402e') : '#2f8ae0')
    if (dark.current) dark.current.scale.setScalar(max(0.3, 1.1 - p.y * 0.4))
  })
  return (
    <group ref={root}>
      <mesh ref={base} geometry={disc()} position={[0, 0.035, 0]} scale={u.boss ? 1.12 : 1}><meshStandardMaterial roughness={0.4} metalness={0.2} /></mesh>
      <mesh ref={dark} geometry={shade()} position={[0, 0.075, 0]}><meshBasicMaterial color="#000" transparent opacity={0.28} depthWrite={false} /></mesh>
      <group ref={body}>
        {u.food ? <mesh geometry={foodOf(u.food)} material={looks.mine} /> : ([[looks.small, small], [looks.big, big]] as const).map(([s, ref], i) => s && (
          <group key={i} ref={ref}><mesh geometry={s.solid} material={looks.mine} /><mesh geometry={s.glow} material={s.lamp} />{s.mask && <primitive object={s.mask} />}</group>
        ))}
      </group>
    </group>
  )
}
const PAINT = { go: '#1470ff', hit: '#ff2a1a', fear: '#c83a8a', blast: '#ffc020', me: '#ffffff' } as const
/** coloured squares: where you can go, who you can reach, what can reach you */
function Marks({ stage }: { stage: Stage }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const had = useRef(-1)
  const d = useMemo(() => ({ o: new THREE.Object3D(), c: new THREE.Color() }), [])
  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    ;(m.material as THREE.MeshBasicMaterial).opacity = 0.62 + sin(clock.elapsedTime * 3.2) * 0.08
    if (had.current === stage.marksNo) return
    had.current = stage.marksNo
    m.count = min(720, stage.marks.length)
    stage.marks.slice(0, 720).forEach((q, i) => { const t = stage.field.tile(q.x, q.z); d.o.position.set(q.x, t === 'F' ? 0.15 : t === 'P' ? 0.22 : q.c === 'fear' ? 0.022 : 0.03, q.z); d.o.scale.setScalar(q.c === 'me' ? 1.06 : 1); d.o.updateMatrix(); m.setMatrixAt(i, d.o.matrix); m.setColorAt(i, d.c.set(PAINT[q.c])) })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[square(), undefined, 720]} frustumCulled={false} renderOrder={2}><meshBasicMaterial transparent opacity={0.45} depthWrite={false} /></instancedMesh>
}
function Cursor({ stage }: { stage: Stage }) {
  const ref = useRef<THREE.Group>(null)
  const bar = useMemo(() => mergeGeometries([0, 1, 2, 3].flatMap((i) => { const a = (i * PI) / 2; return [put(block(0.3, 0.05, 0.06, 0.01), '#fff', [0.34, 0, 0.47]), put(block(0.06, 0.05, 0.3, 0.01), '#fff', [0.47, 0, 0.34])].map((g) => g.rotateY(a)) })), [])
  useFrame(({ clock }, dt) => {
    const g = ref.current
    if (!g) return
    g.visible = !!stage.cursor
    if (!stage.cursor) return
    const k = 1 - Math.exp(-dt * 24)
    g.position.x += (stage.cursor.x - g.position.x) * k; g.position.z += (stage.cursor.z - g.position.z) * k
    g.position.y = 0.09; g.scale.setScalar(1 + sin(clock.elapsedTime * 5) * 0.03)
  })
  return <group ref={ref}><mesh geometry={bar} renderOrder={4}><meshBasicMaterial color="#fff6d0" depthTest={false} transparent /></mesh></group>
}
function Flying({ stage }: { stage: Stage }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const orb = useRef<THREE.Mesh>(null)
  const d = useMemo(() => ({ o: new THREE.Object3D(), v: new THREE.Vector3() }), [])
  useFrame(() => {
    const m = ref.current
    if (m) {
      m.count = min(160, stage.puffs.length)
      stage.puffs.slice(0, 160).forEach((q, i) => { d.o.position.set(q.x, q.y, q.z); d.o.scale.setScalar(q.s * (1 - q.t / q.T)); d.o.updateMatrix(); m.setMatrixAt(i, d.o.matrix); m.setColorAt(i, q.c) })
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
    const [s, o] = [stage.shot, orb.current]
    if (o) { o.visible = !!s; if (s) { d.v.lerpVectors(s.a, s.b, s.t); o.position.set(d.v.x, d.v.y + sin(s.t * PI) * s.high, d.v.z); (o.material as THREE.MeshBasicMaterial).color.set(s.c); if (Math.random() < 0.6) stage.spray({ x: o.position.x, z: o.position.z }, s.c, 1, o.position.y, 0.5) } }
  })
  return <><instancedMesh ref={ref} args={[undefined, undefined, 160]} frustumCulled={false}><icosahedronGeometry args={[1, 0]} /><meshBasicMaterial /></instancedMesh><mesh ref={orb}><icosahedronGeometry args={[0.16, 1]} /><meshBasicMaterial /></mesh></>
}
/** what comes up in the soup, and is gone; only near where you are looking */
function Bubbles({ stage, color }: { stage: Stage; color: string }) {
  const f = stage.field
  const spots = useMemo(() => f.tiles.flatMap((row, z) => row.flatMap((t, x) => (t === '~' ? [[x, z] as const] : []))), [f])
  const ref = useRef<THREE.InstancedMesh>(null)
  const d = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    for (let i = 0; i < m.count; i++) { const t = clock.elapsedTime * 0.7 + i * 0.37; const n = Math.floor(t); const k = t - n; const [x, z] = spots[(i * 7 + n * 3) % spots.length]; d.position.set(x + sin(n * 12.9 + i) * 0.4, -0.16, z + cos(n * 7.3 + i) * 0.4); d.scale.setScalar(stage.tiles[z][x] === '~' ? max(0.001, sin(k * PI) * 0.11) : 0.001); d.updateMatrix(); m.setMatrixAt(i, d.matrix) }
    m.instanceMatrix.needsUpdate = true
  })
  if (!spots.length) return null
  return <instancedMesh ref={ref} args={[undefined, undefined, min(48, spots.length * 3)]} frustumCulled={false}><sphereGeometry args={[1, 7, 5]} /><meshStandardMaterial color={color} roughness={0.2} /></instancedMesh>
}
/** bars over heads and figures in the air are plain text, moved to where the heads are */
export type Tags = { bars: Map<number, HTMLElement>; air: HTMLElement | null }
function Lens({ stage, tags }: { stage: Stage; tags: Tags }) {
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  const shown = useRef(new Map<number, HTMLElement>())
  useLayoutEffect(() => { const m = shown.current; return () => { m.forEach((e) => e.remove()); m.clear() } }, [stage])
  useFrame((_, raw) => {
    const dt = min(raw, 0.05)
    stage.step(dt)
    const e = stage.eye
    const k = 1 - Math.exp(-dt * (e.close ? 7 : 4.5))
    e.x += (e.wantX - e.x) * k; e.z += (e.wantZ - e.z) * k; e.far += (e.wantFar - e.far) * k
    const slim = size.width / size.height < 0.8
    const far = e.far * (slim ? (e.close ? 1.25 : 1.12) : 1)
    const shake = e.shake * 0.05
    const up = e.close ? 0.62 : 0.86
    camera.position.set(e.x + sin(e.shake * 40) * shake, far * up, e.z + far * (e.close ? 0.78 : 0.58) + cos(e.shake * 33) * shake)
    camera.lookAt(e.x, 0.2, e.z)
    camera.updateMatrixWorld()
    for (const [n, el] of tags.bars) {
      const p = stage.pieces.get(n)
      if (!p) continue
      const u = stage.field.get(n)
      v.set(p.x, (u.boss ? 1.6 : 1.12) + p.y, p.z).project(camera)
      p.seen = p.gone < 1 && abs(v.x) < 1.2 && abs(v.y) < 1.35
      const show = p.seen && !p.gone
      if ((el.style.display !== 'none') !== show) el.style.display = show ? '' : 'none'
      if (!show) continue
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, -100%)`
      el.style.setProperty('--k', String(p.hp / u.s.hp))
    }
    const all = shown.current
    for (const f of stage.floats) {
      let el = all.get(f.id)
      if (!el && tags.air) { el = document.createElement('b'); el.className = `fx ${f.kind}`; el.textContent = f.text; tags.air.append(el); all.set(f.id, el) }
      if (!el) continue
      v.set(f.x, f.y + min(0.6, f.t * 1.5), f.z).project(camera)
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, -50%) scale(${1 + max(0, 0.2 - f.t) * 3})`
      el.style.opacity = String(min(1, (1.15 - f.t) * 3))
    }
    for (const [id, el] of all) if (!stage.floats.some((f) => f.id === id)) { el.remove(); all.delete(id) }
  })
  return null
}
export function Board({ stage, tags, onTile, onHover }: { stage: Stage; tags: Tags; onTile: (x: number, z: number) => void; onHover: (x: number, z: number) => void }) {
  const f = stage.field
  const { gl, camera } = useThree()
  const look = PLACES[f.level.place ?? 'stove']
  // fingers: a tap is a square, a drag moves the table, two fingers or a wheel come closer
  const act = useRef({ onTile, onHover })
  useEffect(() => { act.current = { onTile, onHover } })
  useEffect(() => {
    const el = gl.domElement
    const ray = new THREE.Raycaster(); const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.05); const at = new THREE.Vector3()
    const tileAt = (e: PointerEvent | MouseEvent) => { const r = el.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera); return ray.ray.intersectPlane(plane, at) ? ([Math.round(at.x), Math.round(at.z)] as const) : null }
    const down = new Map<number, { x: number; y: number }>()
    let [moved, gap] = [0, 0]
    const zoom = (k: number) => { stage.eye.wantFar = max(6.5, min(stage.whole, stage.eye.wantFar * k)) }
    const press = (e: PointerEvent) => { el.setPointerCapture(e.pointerId); if (!down.size) moved = 0; down.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (down.size === 2) { const [a, b] = [...down.values()]; gap = Math.hypot(a.x - b.x, a.y - b.y); moved = 99 } }
    const move = (e: PointerEvent) => {
      const p = down.get(e.pointerId)
      if (!p) { const q = tileAt(e); if (q && e.pointerType === 'mouse') act.current.onHover(...q); return }
      const [dx, dy] = [e.clientX - p.x, e.clientY - p.y]
      p.x = e.clientX; p.y = e.clientY; moved += abs(dx) + abs(dy)
      if (down.size === 2) { const [a, b] = [...down.values()]; const g = Math.hypot(a.x - b.x, a.y - b.y); if (gap > 0) zoom(gap / max(1, g)); gap = g; return }
      if (moved < 8) return
      const k = (stage.eye.far * 0.62) / el.clientHeight
      stage.eye.wantX = max(-1, min(f.w, stage.eye.wantX - dx * k)); stage.eye.wantZ = max(0, min(f.h + 2, stage.eye.wantZ - dy * k * 1.3)); stage.eye.x = stage.eye.wantX; stage.eye.z = stage.eye.wantZ
    }
    const lift = (e: PointerEvent) => { const had = down.delete(e.pointerId); if (had && moved < 8 && e.type === 'pointerup') { const q = tileAt(e); if (q) act.current.onTile(...q) } }
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoom(Math.exp(max(-60, min(60, e.deltaY)) * 0.004)) }
    el.addEventListener('pointerdown', press); el.addEventListener('pointermove', move); el.addEventListener('pointerup', lift); el.addEventListener('pointercancel', lift); el.addEventListener('wheel', wheel, { passive: false })
    return () => { el.removeEventListener('pointerdown', press); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', lift); el.removeEventListener('pointercancel', lift); el.removeEventListener('wheel', wheel) }
  }, [gl, camera, stage, f])
  return (
    <>
      <color attach="background" args={[look.sky]} />
      <fog attach="fog" args={[look.sky, 34, 74]} />
      <hemisphereLight args={[look.light, '#6a4430', 1.7]} />
      <directionalLight position={[f.w * 0.2, 12, f.h + 3]} intensity={2.3} color="#fff0d8" />
      <directionalLight position={[-6, 7, -6]} intensity={0.9} color={look.rim} />
      <mesh rotation={[-PI / 2, 0, 0]} position={[f.w / 2, -1.5, f.h / 2]}><planeGeometry args={[160, 160]} /><meshStandardMaterial color={look.table} roughness={0.75} /></mesh>
      <Ground stage={stage} look={look} />
      <Marks stage={stage} /><Cursor stage={stage} /><Flying stage={stage} />
      <Pieces stage={stage} />
      <Lens stage={stage} tags={tags} />
    </>
  )
}
function Pieces({ stage }: { stage: Stage }) { return <>{stage.field.units.map((u) => <One key={u.n} stage={stage} u={u} />)}</> }
export const canStop = (f: Field, x: number, z: number) => { const t = f.tile(x, z); return !!t && TILE[t].cost < 9 }
