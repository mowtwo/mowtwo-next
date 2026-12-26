import type { L } from '../../i18n/types.ts'
import type { FoodId } from './emblem.ts'
import type { Role, Troop } from './troop.ts'

/**
 * A great many people hitting one another at once, on a board of squares. Three games are played on
 * it: towers in a valley, a kitchen at war, and a cellar full of treasure. Nothing here can be seen.
 */
const { hypot, max, min, sqrt, floor, abs, PI, sin, cos, atan2 } = Math
export type Side = 0 | 1 | 2
export type Build = 'core' | 'tower' | 'stove' | 'fridge' | 'pond' | 'chest'
export type Skin = { t: Troop } | { food: FoodId } | { build: Build }
export type Style = { atk: number; gap: number; range: number; speed: number; def: number; hp: number; sight?: number; r?: number }
export type Unit = {
  n: number; side: Side; kind: string; skin: Skin; x: number; z: number; r: number
  hp: number; max: number; atk: number; gap: number; range: number; speed: number; def: number; sight: number
  /** until the next blow; stood still for; slowed for */ cd: number; stun: number; slow: number; shield: number
  /** whom it is after; where it is going otherwise */ foe: Unit | null; goal: { x: number; z: number } | null; /** strolls there and minds nobody on the way */ calm: boolean; /** does as it is told, by hand */ by: { x: number; z: number } | null; /** never moves */ fixed: boolean; /** keeps to within so far of there */ home: { x: number; z: number; far: number } | null
  /** gone, and for how long */ dead: number; think: number; lv: number; size: number
  /** what an eye needs and the rules do not */ yaw: number; go: number; hurt: number; lit: number; pace: number; boss: boolean
  /** odds and ends the game itself keeps on them */ tag: Record<string, number>
}
export type Zone = { x: number; z: number; r: number; /** goes off after so long, or keeps on for so long */ t: number; T: number; dmg: number; by: Unit; every: number; next: number; stun: number; slow: number; c: string; on?: () => void }
export type Shot = { by: Unit; to: Unit; t: number; T: number; dmg: number; x: number; z: number; c: string; splash: number }
export type Beat =
  | { k: 'hit'; to: Unit; by: Unit; n: number; crit: boolean } | { k: 'die'; who: Unit; by: Unit | null } | { k: 'cast'; by: Unit; c: string; say: L | null } | { k: 'burst'; x: number; z: number; r: number; c: string }
  | { k: 'word'; x: number; z: number; say: string; tone: string } | { k: 'heal'; who: Unit; n: number } | { k: 'shoot'; by: Unit }
/** what beats what: three of them go round in a ring */
export type Beats = (by: Unit, to: Unit) => number
const TICK = 1 / 30
const TONE: Record<Role, string> = { blade: '#ffd23a', guard: '#8ad8ff', shooter: '#ffb070', mage: '#c08aff' }
export const toneOf = (u: Unit) => ('t' in u.skin ? TONE[u.skin.t.role] : u.side ? '#ff8a6a' : '#a8d8ff')

export class Melee {
  readonly w: number
  readonly h: number
  rows: string[]
  private solid: Uint8Array
  units: Unit[] = []
  shots: Shot[] = []
  zones: Zone[] = []
  news: Beat[] = []
  t = 0
  r: () => number
  beats: Beats = () => 1
  /** somebody is gone: the game decides what that was worth */
  onDie: (who: Unit, by: Unit | null) => void = () => {}
  private ids = 0
  private rest = 0
  private fields = new Map<number, Int16Array>()
  private cells: Unit[][]
  constructor(rows: string[], r: () => number) {
    this.rows = rows; this.h = rows.length; this.w = rows[0].length; this.r = r
    this.solid = new Uint8Array(this.w * this.h)
    rows.forEach((row, z) => [...row].forEach((c, x) => { if (c === '#' || c === '~') this.solid[z * this.w + x] = 1 }))
    this.cells = Array.from({ length: Math.ceil(this.w / 3) * Math.ceil(this.h / 3) }, () => [])
  }
  blocked(x: number, z: number) { const [i, j] = [floor(x + 0.5), floor(z + 0.5)]; return i < 0 || j < 0 || i >= this.w || j >= this.h || this.solid[j * this.w + i] > 0 }
  add(side: Side, kind: string, skin: Skin, x: number, z: number, s: Style, more: Partial<Unit> = {}): Unit {
    const u: Unit = { n: ++this.ids, side, kind, skin, x, z, r: s.r ?? 0.38, hp: s.hp, max: s.hp, atk: s.atk, gap: s.gap, range: s.range, speed: s.speed, def: s.def, sight: s.sight ?? max(7, s.range + 2), cd: this.r() * 0.4, stun: 0, slow: 0, shield: 0, foe: null, goal: null, calm: false, by: null, fixed: s.speed === 0, home: null, dead: 0, think: this.r() * 0.3, lv: 1, size: 1, yaw: side ? -PI / 2 : PI / 2, go: 1, hurt: 0, lit: 0, pace: 0, boss: false, tag: {}, ...more }
    this.units.push(u)
    if (u.fixed) this.stamp(u, 1)
    return u
  }
  /** something large stands here, or no longer does */
  private stamp(u: Unit, on: 0 | 1) {
    const k = floor(u.r - 0.1)
    for (let z = floor(u.z + 0.5) - k; z <= floor(u.z + 0.5) + k; z++) for (let x = floor(u.x + 0.5) - k; x <= floor(u.x + 0.5) + k; x++) if (x >= 0 && z >= 0 && x < this.w && z < this.h && this.rows[z][x] !== '#' && this.rows[z][x] !== '~') this.solid[z * this.w + x] = on
    this.fields.clear()
  }
  /** how far it is from everywhere to there; worked out once for each place */
  flow(x: number, z: number): Int16Array {
    const [w, h] = [this.w, this.h]; const at = max(0, min(h - 1, floor(z + 0.5))) * w + max(0, min(w - 1, floor(x + 0.5)))
    const had = this.fields.get(at)
    if (had) return had
    const f = new Int16Array(w * h).fill(-1); const q = new Int32Array(w * h); let [i, n] = [0, 1]
    q[0] = at; f[at] = 0
    // out of whatever it stands in first
    while (i < n) { const c = q[i++]; const cx = c % w; for (const d of [cx ? -1 : 0, cx < w - 1 ? 1 : 0, c >= w ? -w : 0, c < w * (h - 1) ? w : 0]) { if (!d) continue; const e = c + d; if (f[e] >= 0 || (this.solid[e] && f[c] > 2)) continue; f[e] = f[c] + 1; if (this.solid[e] && (this.rows[floor(e / w)][e % w] === '#' || this.rows[floor(e / w)][e % w] === '~')) { f[e] = -2; continue } q[n++] = e } }
    if (this.fields.size > 90) this.fields.clear()
    this.fields.set(at, f)
    return f
  }
  /** nothing in between */
  clear(ax: number, az: number, bx: number, bz: number) { const d = hypot(bx - ax, bz - az); const n = Math.ceil(d / 0.5); for (let i = 1; i < n; i++) if (this.blocked(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n)) return false; return true }
  /** which way to there from here */
  way(u: Unit, x: number, z: number): [number, number] {
    const [dx, dz] = [x - u.x, z - u.z]; const d = hypot(dx, dz)
    if (d < 0.05) return [0, 0]
    // as wide as they are: both shoulders have to fit
    const [ox, oz] = [(-dz / d) * 0.36, (dx / d) * 0.36]
    if (d < 9 && this.clear(u.x + ox, u.z + oz, x + ox, z + oz) && this.clear(u.x - ox, u.z - oz, x - ox, z - oz)) return [dx / d, dz / d]
    const f = this.flow(x, z); const w = this.w; const [i, j] = [floor(u.x + 0.5), floor(u.z + 0.5)]
    let best = f[j * w + i]; if (best < 0) best = 30000
    let [bx, bz] = [0, 0]
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      if (!a && !b) continue
      const [cx, cz] = [i + a, j + b]
      if (cx < 0 || cz < 0 || cx >= w || cz >= this.h) continue
      const v = f[cz * w + cx]
      if (v < 0 || (a && b && (this.solid[j * w + cx] || this.solid[cz * w + i]))) continue
      const cost = v + (a && b ? 0.4 : 0)
      if (cost < best) { best = cost; bx = cx - u.x; bz = cz - u.z }
    }
    const k = hypot(bx, bz) || 1
    return bx || bz ? [bx / k, bz / k] : [dx / d, dz / d]
  }
  near(x: number, z: number, r: number, f: (u: Unit, d: number) => void) {
    const W = Math.ceil(this.w / 3); const H = Math.ceil(this.h / 3)
    for (let j = max(0, floor((z - r - 1.4) / 3)); j <= min(H - 1, floor((z + r + 1.4) / 3)); j++) for (let i = max(0, floor((x - r - 1.4) / 3)); i <= min(W - 1, floor((x + r + 1.4) / 3)); i++) for (const u of this.cells[j * W + i]) { if (u.dead) continue; const d = hypot(u.x - x, u.z - z); if (d - u.r <= r) f(u, d) }
  }
  seek(u: Unit, r = u.sight): Unit | null {
    let [best, v]: [Unit | null, number] = [null, 1e9]
    this.near(u.x, u.z, r, (o, d) => {
      if (o.side === u.side || o.tag.shy || (o.side === 2 && !o.tag.cross && u.kind !== 'me')) return
      const s = d - o.r + (o.fixed ? 2.2 : 0) + (o === u.foe ? -0.8 : 0) + (u.kind === 'tower' && 't' in o.skin ? 3 : 0)
      if (s < v) { v = s; best = o }
    })
    return best
  }
  hurt(by: Unit, to: Unit, dmg: number, crit = false) {
    if (to.dead || to.hp <= 0) return
    let n = max(1, Math.round(dmg * (40 / (40 + max(-15, to.def))) * this.beats(by, to)))
    if (to.shield > 0) { const s = min(to.shield, n); to.shield -= s; n -= s }
    to.hp -= n; to.hurt = 1
    if (to.side === 2) to.tag.cross = 5
    this.news.push({ k: 'hit', to, by, n, crit })
    if (!to.foe && !to.by && !to.calm && !to.fixed) to.foe = by
    if (to.hp <= 0) { to.hp = 0; to.dead = 0.001; to.foe = null; if (to.fixed) this.stamp(to, 0); this.news.push({ k: 'die', who: to, by }); this.onDie(to, by) }
  }
  heal(u: Unit, n: number) { if (u.dead || u.hp >= u.max) return; const k = min(n, u.max - u.hp); u.hp += k; if (k >= 12) this.news.push({ k: 'heal', who: u, n: Math.round(k) }) }
  /** everything of the other side's within reach of there */
  burst(by: Unit, x: number, z: number, r: number, dmg: number, more: { stun?: number; slow?: number; push?: number; c?: string } = {}) {
    let n = 0
    this.near(x, z, r, (o, d) => { if (o.side === by.side) return; n++; this.hurt(by, o, dmg, true); if (o.fixed) return; const k = o.boss ? 0.35 : 1; if (more.stun) o.stun = max(o.stun, more.stun * k); if (more.slow) o.slow = max(o.slow, more.slow); if (more.push) this.shove(o, ((o.x - x) / (d || 1)) * more.push * k, ((o.z - z) / (d || 1)) * more.push * k) })
    this.news.push({ k: 'burst', x, z, r, c: more.c ?? toneOf(by) })
    return n
  }
  zone(by: Unit, x: number, z: number, r: number, dmg: number, more: Partial<Zone> = {}) { this.zones.push({ x, z, r, t: 0, T: 0.6, dmg, by, every: 0, next: 0, stun: 0, slow: 0, c: toneOf(by), ...more }) }
  shove(u: Unit, dx: number, dz: number) { const n = Math.ceil(hypot(dx, dz) / 0.3); for (let i = 0; i < n; i++) this.step1(u, dx / n, dz / n) }
  /** along the walls, not through them */
  private step1(u: Unit, dx: number, dz: number) {
    const r = min(u.r, 0.34)
    const nx = u.x + dx; if (dx && !this.blocked(nx + Math.sign(dx) * r, u.z - r * 0.7) && !this.blocked(nx + Math.sign(dx) * r, u.z + r * 0.7)) u.x = nx
    const nz = u.z + dz; if (dz && !this.blocked(u.x - r * 0.7, nz + Math.sign(dz) * r) && !this.blocked(u.x + r * 0.7, nz + Math.sign(dz) * r)) u.z = nz
  }
  private free(u: Unit) { const [i, j] = [floor(u.x + 0.5), floor(u.z + 0.5)]; let [best, x, z] = [1e9, u.x, u.z]; for (let r = 1; r < 7 && best > 1e8; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (this.blocked(i + a, j + b)) continue; const d = hypot(i + a - u.x, j + b - u.z); if (d < best) { best = d; x = i + a; z = j + b } } u.x = x; u.z = z }
  step(dt: number) { this.rest += min(dt, 0.25); while (this.rest >= TICK) { this.rest -= TICK; this.tick(TICK) } }
  private tick(dt: number) {
    this.t += dt
    const W = Math.ceil(this.w / 3)
    for (const c of this.cells) c.length = 0
    for (const u of this.units) if (!u.dead) this.cells[max(0, min(this.cells.length - 1, floor(max(0, u.z) / 3) * W + floor(max(0, u.x) / 3)))].push(u)
    for (const u of this.units) {
      // something was put up where they stood: out by the shortest way
      if (!u.dead && !u.fixed && this.blocked(u.x, u.z)) this.free(u)
      u.hurt = max(0, u.hurt - dt * 4); u.lit = max(0, u.lit - dt * 1.5); u.go = min(1, u.go + dt * 4.5)
      if (u.dead) { u.dead += dt; continue }
      u.cd -= dt; u.slow = max(0, u.slow - dt); u.tag.cross = max(0, (u.tag.cross ?? 0) - dt)
      if (u.stun > 0) { u.stun -= dt; u.pace = 0; continue }
      this.act(u, dt)
    }
    for (const s of this.shots) { s.t += dt; if (s.t >= s.T) { if (s.splash) this.near(s.to.x, s.to.z, s.splash, (o) => { if (o.side !== s.by.side) this.hurt(s.by, o, o === s.to ? s.dmg : s.dmg * 0.5) }); else this.hurt(s.by, s.to, s.dmg) } }
    this.shots = this.shots.filter((s) => s.t < s.T)
    for (const q of this.zones) {
      q.t += dt
      if (q.every) { q.next -= dt; if (q.next <= 0) { q.next = q.every; this.near(q.x, q.z, q.r, (o) => { if (o.side !== q.by.side) { this.hurt(q.by, o, q.dmg); if (q.slow && !o.fixed) o.slow = max(o.slow, q.slow) } }) } } else if (q.t >= q.T) { this.burst(q.by, q.x, q.z, q.r, q.dmg, q); q.on?.() }
    }
    this.zones = this.zones.filter((q) => q.t < q.T)
    // people do not stand in one another
    for (const u of this.units) {
      if (u.dead || u.fixed) continue
      this.near(u.x, u.z, u.r, (o, d) => { if (o === u || (o.n < u.n && !o.fixed)) return; const gap = u.r + o.r - d; if (gap <= 0) return; const k = d > 0.01 ? 1 / d : 1; const [dx, dz] = d > 0.01 ? [(u.x - o.x) * k, (u.z - o.z) * k] : [cos(u.n), sin(u.n)]; const heavy = o.fixed ? 1 : u.boss ? 0.1 : 0.5; this.step1(u, dx * gap * heavy, dz * gap * heavy); if (!o.fixed) this.step1(o, -dx * gap * (1 - heavy), -dz * gap * (1 - heavy)) })
    }
  }
  private act(u: Unit, dt: number) {
    const speed = u.speed * (u.slow > 0 ? 0.5 : 1)
    u.think -= dt
    if (u.foe && (u.foe.dead || u.foe.side === u.side || (!u.by && u.home && hypot(u.foe.x - u.home.x, u.foe.z - u.home.z) > u.home.far + u.range))) u.foe = null
    if (u.think <= 0) { u.think = 0.28; if (u.atk > 0 && !u.calm) { const near = this.seek(u, u.by || u.fixed ? u.range : u.sight); if (near || u.by) u.foe = near } }
    let [vx, vz] = [0, 0]
    const f = u.calm ? null : u.foe
    const reach = f ? hypot(f.x - u.x, f.z - u.z) - f.r - u.r * 0.4 <= u.range : false
    if (u.by) { [vx, vz] = [u.by.x, u.by.z] } else if (f && !reach && !u.fixed) [vx, vz] = this.way(u, f.x, f.z)
    else if (!f && u.goal && hypot(u.goal.x - u.x, u.goal.z - u.z) > 0.35) [vx, vz] = this.way(u, u.goal.x, u.goal.z)
    else if (!f && !u.goal && u.home && hypot(u.home.x - u.x, u.home.z - u.z) > 1) { [vx, vz] = this.way(u, u.home.x, u.home.z); this.heal(u, u.max * dt * 0.1) }
    const k = hypot(vx, vz); u.pace += ((k > 0.1 ? 1 : 0) - u.pace) * min(1, dt * 12)
    if (k > 0.05 && !u.fixed) { const n = max(1, k); this.step1(u, (vx / n) * speed * dt, (vz / n) * speed * dt); u.yaw = atan2(vx, vz) }
    if (f && reach && u.cd <= 0 && u.atk > 0) {
      u.cd = u.gap; u.go = 0; u.yaw = atan2(f.x - u.x, f.z - u.z)
      const crit = this.r() < (u.tag.crit ?? 0); const dmg = u.atk * (0.92 + this.r() * 0.16) * (crit ? 1.9 : 1)
      if (u.range > 2.2) { const d = hypot(f.x - u.x, f.z - u.z); this.shots.push({ by: u, to: f, t: 0, T: 0.08 + d * 0.045, dmg, x: u.x, z: u.z, c: toneOf(u), splash: u.tag.splash ?? 0 }); this.news.push({ k: 'shoot', by: u }) } else { this.hurt(u, f, dmg, crit); if (u.tag.drink) this.heal(u, dmg * u.tag.drink) }
    }
  }
  /** those who have been gone long enough to be forgotten */
  sweep(keep: (u: Unit) => boolean) { this.units = this.units.filter((u) => u.dead < 1.2 || keep(u)) }
}

/* ------------------------------------------------------------------ three things somebody can do -- */
export type Skill = 'q' | 'e' | 'r'
export const REST: Record<Skill, number> = { q: 6, e: 11, r: 42 }
const NAMES: Record<Role, Record<'q' | 'e', { zh: string; en: string; does: { zh: string; en: string } }>> = {
  blade: { q: { zh: '抢最后一块', en: 'The last piece', does: { zh: '冲过去砍一圈', en: 'Dash in and cut all round' } }, e: { zh: '再来一碗', en: 'Another bowl', does: { zh: '回血并加速', en: 'Mend, and move faster' } } },
  guard: { q: { zh: '拍桌子', en: 'Thump the table', does: { zh: '震晕身边的人', en: 'Stun everybody near' } }, e: { zh: '我请客', en: 'My treat', does: { zh: '给自己和旁边的人套盾', en: 'A shield for you and yours' } } },
  shooter: { q: { zh: '一串到底', en: 'All on one skewer', does: { zh: '一条线全穿', en: 'Through everybody in a line' } }, e: { zh: '先溜了', en: 'Must dash', does: { zh: '往前翻滚，原地留下慢步圈', en: 'Roll away and leave a slow patch' } } },
  mage: { q: { zh: '热油一勺', en: 'A ladle of hot oil', does: { zh: '指哪泼哪', en: 'Splash wherever you point' } }, e: { zh: '开冷气', en: 'Air conditioning', does: { zh: '一圈人慢下来', en: 'Everybody round you slows down' } } },
}
export const skillName = (t: Troop, k: Skill) => (k === 'r' ? { zh: t.ult.name?.zh ?? '大招', en: t.ult.name?.en ?? 'The big one', does: { zh: '自己的绝招，范围很大', en: 'Your own big move' } } : NAMES[t.role][k])
/** how somebody of that sort starts out */
export const START: Record<Role, Style> = {
  blade: { hp: 640, atk: 56, gap: 0.82, range: 1.15, speed: 4.7, def: 12 }, guard: { hp: 820, atk: 48, gap: 1, range: 1.15, speed: 4.3, def: 22 },
  shooter: { hp: 500, atk: 50, gap: 0.8, range: 5.4, speed: 4.4, def: 6 }, mage: { hp: 480, atk: 44, gap: 0.95, range: 4.8, speed: 4.3, def: 5 },
}
export const champion = (m: Melee, side: Side, t: Troop, x: number, z: number, more: Partial<Unit> = {}) => m.add(side, 'hero', { t }, x, z, START[t.role], { tag: { q: 0, e: 0, r: REST.r * 0.5, power: 1 }, size: 1, ...more })
export function level(u: Unit, by = 1) { u.lv += by; u.max += 62 * by; u.hp += 62 * by; u.atk += 5.4 * by; u.def += 1.6 * by; u.tag.power = (u.tag.power ?? 1) + 0.13 * by }
/** off it goes, at (x, z) if it is the pointing sort. False while it is not ready */
export function cast(m: Melee, u: Unit, k: Skill, x: number, z: number): boolean {
  if (!('t' in u.skin) || u.dead || u.stun > 0 || (u.tag[k] ?? 0) > 0) return false
  const t = u.skin.t; const p = (u.tag.power ?? 1) * (1 + (u.atk - START[t.role].atk) / 260)
  const d = hypot(x - u.x, z - u.z) || 1; const [dx, dz] = [(x - u.x) / d, (z - u.z) / d]
  u.tag[k] = REST[k] * (1 - (u.tag.haste ?? 0)); u.lit = 1; u.yaw = atan2(dx, dz)
  const c = toneOf(u)
  m.news.push({ k: 'cast', by: u, c, say: k === 'r' ? skillName(t, k) : null })
  if (k === 'q') {
    if (t.role === 'blade') { m.shove(u, dx * min(4.4, d), dz * min(4.4, d)); m.burst(u, u.x, u.z, 2.1, 95 * p) } else if (t.role === 'guard') m.burst(u, u.x, u.z, 2.7, 80 * p, { stun: 1.1 })
    else if (t.role === 'shooter') { const hit = new Set<Unit>(); for (let i = 1; i <= 9; i++) m.near(u.x + dx * i, u.z + dz * i, 0.55, (o) => { if (o.side !== u.side) hit.add(o) }); for (const o of hit) m.hurt(u, o, 105 * p, true); for (let i = 1; i <= 9; i += 1) m.news.push({ k: 'burst', x: u.x + dx * i, z: u.z + dz * i, r: 0.5, c }) } else m.zone(u, u.x + dx * min(7, d), u.z + dz * min(7, d), 2.2, 125 * p, { T: 0.35, c: '#ff9a3a' })
  } else if (k === 'e') {
    if (t.role === 'blade') { m.heal(u, 90 * p + (u.max - u.hp) * 0.16); u.tag.quick = 3 } else if (t.role === 'guard') m.near(u.x, u.z, 3.6, (o) => { if (o.side === u.side && !o.fixed) o.shield = max(o.shield, 130 * p) })
    else if (t.role === 'shooter') { m.zone(u, u.x, u.z, 2.2, 14 * p, { T: 2.4, every: 0.4, slow: 1, c: '#8ad8ff' }); m.shove(u, dx * 4, dz * 4) } else m.burst(u, u.x, u.z, 3.4, 60 * p, { slow: 2.4, push: 1.2, c: '#8ae8ff' })
  } else {
    // whichever way their own big move goes
    const s = t.style; const far = min(8, d); const [ax, az] = [u.x + dx * far, u.z + dz * far]
    if (s === 'rush' || s === 'kick' || s === 'ride') { m.shove(u, dx * min(6, d), dz * min(6, d)); m.burst(u, u.x, u.z, 3.4, 260 * p, { stun: 0.9, push: 1 }) } else if (s === 'giant') { u.shield = max(u.shield, 220 * p); u.tag.huge = 8; m.burst(u, u.x, u.z, 3.8, 220 * p, { stun: 1.2 }) }
    else if (s === 'beam') { const hit = new Set<Unit>(); for (let i = 1; i <= 13; i++) { m.near(u.x + dx * i, u.z + dz * i, 1.1, (o) => { if (o.side !== u.side) hit.add(o) }); m.news.push({ k: 'burst', x: u.x + dx * i, z: u.z + dz * i, r: 1, c }) } for (const o of hit) m.hurt(u, o, 270 * p, true) } else if (s === 'rain') for (let i = 0; i < 9; i++) m.zone(u, ax + cos(i * 2.4) * sqrt(i) * 1.1, az + sin(i * 2.4) * sqrt(i) * 1.1, 1.7, 85 * p, { T: 0.35 + i * 0.13 })
    else m.zone(u, ax, az, 3.3, 300 * p, { T: 0.55, stun: 0.6 })
  }
  return true
}
export function restSkills(u: Unit, dt: number) {
  for (const k of ['q', 'e', 'r'] as const) u.tag[k] = max(0, (u.tag[k] ?? 0) - dt)
  u.tag.quick = max(0, (u.tag.quick ?? 0) - dt); u.tag.huge = max(0, (u.tag.huge ?? 0) - dt)
  u.size += ((u.tag.huge ? 1.5 : 1) - u.size) * min(1, dt * 6)
}
/** the first of them worth using it on, used */
export function useSkills(m: Melee, u: Unit, keen = 1) {
  if (u.dead || u.stun > 0 || !('t' in u.skin)) return
  const role = u.skin.t.role; const f = u.foe
  if (role === 'blade' ? u.hp < u.max * 0.55 && !!f : role === 'guard' ? !!f : role === 'mage' ? !!f && hypot(f.x - u.x, f.z - u.z) < 3 : u.hp < u.max * 0.4 && !!f) cast(m, u, 'e', role === 'shooter' && f ? 2 * u.x - f.x : f!.x, role === 'shooter' && f ? 2 * u.z - f.z : f!.z)
  if (!f || f.fixed) return
  const d = hypot(f.x - u.x, f.z - u.z)
  let n = 0; m.near(f.x, f.z, 2.6, (o) => { if (o.side !== u.side && !o.fixed) n += 't' in o.skin ? 3 : 1 })
  if (n >= 3 * keen && d < 7) cast(m, u, 'r', f.x, f.z)
  if (d < (role === 'guard' ? 2.4 : role === 'blade' ? 5 : 7.5)) cast(m, u, 'q', f.x, f.z)
}
export const nearTo = (a: { x: number; z: number }, b: { x: number; z: number }) => hypot(a.x - b.x, a.z - b.z)
export const steer = (x: number, z: number) => { const k = hypot(x, z); return k > 1 ? { x: x / k, z: z / k } : abs(x) + abs(z) < 0.05 ? { x: 0, z: 0 } : { x, z } }
