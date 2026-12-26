import type { L } from '../../i18n/types'
import { BOXES, floorAt, HALF, openAt, PACKS, PADS, type P3, push, R, reach, route, sees, TALL } from './ground.ts'
import { type ArmId, ARMS, armOf, CUT, DROPS, HELM, levelOf, LOOT, lucky, VEST, type What } from './arms.ts'
import { type Gun, HEROES, type KitId, KITS } from './kits.ts'

/** Four against four with paint instead of anything worse. First side to put twenty-five down. Nothing here draws or makes a sound. */
export type Will = { x: number; z: number; jump: boolean; fire: boolean; aim: boolean; run: boolean; load: boolean; q: boolean; e: boolean; ult: boolean; grab: boolean; swap: boolean }
const STILL = (): Will => ({ x: 0, z: 0, jump: false, fire: false, aim: false, run: false, load: false, q: false, e: false, ult: false, grab: false, swap: false })
export type Man = {
  n: number; team: 0 | 1; name: L; bot: boolean; kit: KitId; x: number; y: number; z: number; vx: number; vy: number; vz: number; yaw: number; pitch: number
  hp: number; ammo: number; load: number; cool: number; q: number; qs: number; e: number; ult: number; dead: number; safe: number; aim: number; shot: number; stun: number; ground: boolean; pace: number
  /** rushing somewhere without being asked: which way, for how long, and who has been run into */
  dash: { x: number; y: number; z: number; t: number; hit: Set<number>; kind: 'blade' | 'hammer' | 'hook' | 'ball' } | null
  /** a shield held up, blows sent back, the special thing going on */
  shield: number; up: boolean; back: number; on: number; fuel: number; down: number; downs: number; was: number[][]; will: Will; by: number; hurt: number
  /** two guns, which one is out, what is left in both; what they wear and look through */
  bag: [ArmId, ArmId | null]; slot: 0 | 1; clips: [number, number]; helm: number; helmHp: number; vest: number; vestHp: number; glass: 0 | 1 | 4; big: boolean
  /** the one in the ball: rolling, coming down hard, how long until it may again, and a second skin */
  roll: boolean; drop: boolean; slam: number; bump: number; extra: number
  // for those who think for themselves
  foe: number; seen: number; path: [number, number][]; think: number; seek: P3 | null; off: [number, number]; lean: number; held: boolean[]
}
export type Bolt = P3 & { n: number; kind: 'nade' | 'rocket' | 'trio' | 'star' | 'sticky' | 'gas' | 'push' | 'rain' | 'mine'; vx: number; vy: number; vz: number; g: number; by: number; dmg: number; blast: number; life: number; stuck?: number; age: number }
export type Ring = P3 & { r: number; t: number; heal: boolean; by: number; team: 0 | 1 }
export type News =
  | { k: 'shot'; by: number; from: P3; to: P3; kit: KitId; /** one of several at once */ more?: true } | { k: 'crate' | 'landed'; at: P3 } | { k: 'took'; by: number; what: What } | { k: 'swap' | 'slam'; by: number } | { k: 'swing' | 'load' | 'jump' | 'blink' | 'rewind' | 'dash' | 'shield' | 'back' | 'throw' | 'jet' | 'hook' | 'heal'; by: number }
  | { k: 'boom'; at: P3; r: number; by: number; soft?: true } | { k: 'mark'; head: boolean; n: number; at: P3 } | { k: 'ouch'; from: P3; n: number } | { k: 'down'; by: number; who: number; head: boolean; how: KitId } | { k: 'born'; who: number } | { k: 'hero'; who: number; kit: KitId } | { k: 'ult'; by: number; kit: KitId } | { k: 'clink'; at: P3 } | { k: 'tick'; n: number } | { k: 'over' }
export type Loot = P3 & { n: number; what: What; /** seconds, for what somebody dropped */ left: number; spot: number }
const EYE = 1.26
/** what they are holding, whoever they are */
export const gunOf = (m: Man): Gun => (m.kit === 'trooper' ? ARMS[m.bag[m.slot] ?? 'rifle'] : KITS[m.kit].gun)
export const magOf = (m: Man) => { const g = gunOf(m); return m.kit === 'trooper' && m.big ? Math.round(g.mag * 1.5) : g.mag }
export const zoomOf = (m: Man) => { const g = gunOf(m); return m.kit === 'trooper' && !g.sharp && !g.melee ? (m.glass === 4 ? 21 : m.glass ? g.zoom * 0.9 : g.zoom) : g.zoom }
/** the picture goes round and black at the edges */
export const glassy = (m: Man) => m.aim > 0.86 && (!!gunOf(m).sharp || (m.kit === 'trooper' && m.glass === 4 && !gunOf(m).melee))
const l = (zh: string, en: string): L => ({ zh, en })
const NAMES: L[] = [l('你', 'You'), l('掩体后面吃瓜', 'Snacks behind cover'), l('我来当盾', 'I am the shield'), l('子弹认识我', 'Bullets know me'), l('蹲了三分钟', 'Crouched since noon'), l('拐角刷新', 'Round the corner'), l('先换弹再说', 'Reloading, wait'), l('别打我是新手', 'Please, I am new')]
const rnd = Math.random
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
export const eyeOf = (m: P3): P3 => ({ x: m.x, y: m.y + EYE, z: m.z })
export const dirOf = (yaw: number, pitch: number): P3 => ({ x: Math.sin(yaw) * Math.cos(pitch), y: Math.sin(pitch), z: Math.cos(yaw) * Math.cos(pitch) })

export class War {
  t = 0
  /** seconds to go */
  left = 270
  readonly to = 25
  score: [number, number] = [0, 0]
  phase: 'count' | 'play' | 'over' = 'count'
  men: Man[]
  bolts: Bolt[] = []
  rings: Ring[] = []
  pads = PADS.map(([x, y, z], i) => ({ x, y, z, kit: HEROES[i % HEROES.length] as KitId, wait: 0 }))
  packs = PACKS.map(([x, y, z]) => ({ x, y, z, wait: 0 }))
  news: News[] = []
  loot: Loot[] = []
  /** when each place has something again */
  private spots = LOOT.map(() => 0)
  /** on its way down, under a parachute, or standing there open */
  crate: (P3 & { t: number }) | null = null
  private next_ = 32
  /** goes up whenever what lies about has changed */
  lootNo = 0
  /** what you could take with a key */
  near: Loot | null = null
  /** eight keys in the right order: nothing hurts you and the big one is always ready */
  cheat = false
  start: { kit: KitId; arm: ArmId } = { kit: 'trooper', arm: 'rifle' }
  private n = 0
  private bag: KitId[] = []
  /** how good the others are: 0 … 1 */
  readonly sharp: number
  constructor(sharp = 0.5, alone = false, start?: { kit?: KitId; arm?: ArmId }) {
    this.sharp = sharp
    Object.assign(this.start, start)
    this.men = NAMES.map((name, n) => ({ n, team: n < 4 ? 0 : 1, name, bag: ['rifle', null], slot: 0, clips: [30, 0], helm: 0, helmHp: 0, vest: 0, vestHp: 0, glass: 0, big: false, roll: false, drop: false, slam: 0, bump: 0, extra: 0, bot: alone || n > 0, kit: 'trooper', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, hp: 100, ammo: 30, load: 0, cool: 0, q: 0, qs: 1, e: 0, ult: 0, dead: 0, safe: 0, aim: 0, shot: 9, stun: 0, ground: true, pace: 0, dash: null, shield: 450, up: false, back: 0, on: 0, fuel: 1, down: 0, downs: 0, was: [], will: STILL(), by: -1, hurt: 9, foe: -1, seen: 0, path: [], think: rnd() * 0.3, seek: null, off: [0, 0], lean: 1, held: [] }))
    this.pads.forEach((p) => { p.kit = this.next() })
    this.men.forEach((m) => this.born(m, true))
    LOOT.forEach((_, i) => this.lay(i))
  }
  get me() { return this.men[0] }
  private next(): KitId { if (!this.bag.length) this.bag = [...HEROES].sort(() => rnd() - 0.5); return this.bag.pop()! }
  private born(m: Man, first = false) {
    const s = m.team ? 1 : -1
    const lane = first ? (m.n % 4) * 2.6 - 3.9 : rnd() * 16 - 8
    Object.assign(m, { x: s * 16.6, y: 0, z: lane, vx: 0, vy: 0, vz: 0, yaw: s > 0 ? -Math.PI / 2 : Math.PI / 2, pitch: 0, dead: 0, safe: first ? 0 : 1.6, stun: 0, dash: null, was: [], foe: -1, path: [], seek: null, by: -1, hurt: 9 })
    push(m)
    this.wear(m, m.n === 0 && !m.bot ? this.start.kit : 'trooper')
    if (!first) this.news.push({ k: 'born', who: m.n })
  }
  private wear(m: Man, kit: KitId) {
    const k = KITS[kit]
    const arm: ArmId = m.n === 0 && !m.bot ? this.start.arm : 'rifle'
    Object.assign(m, { bag: [arm, null], slot: 0, clips: [ARMS[arm].mag, 0], helm: 0, helmHp: 0, vest: 0, vestHp: 0, glass: 0, big: false, roll: false, drop: false, slam: 0, bump: 0, extra: 0 })
    Object.assign(m, { kit, hp: k.hp, ammo: kit === 'trooper' ? ARMS[arm].mag : k.gun.mag, load: 0, cool: 0.35, q: 0, qs: k.q.stock ?? 1, e: 0, ult: kit === 'trooper' ? 0 : 0.35, shield: 450, up: false, back: 0, on: 0, fuel: 1, aim: 0, dash: null })
  }
  /* --------------------------------------------------------- what lies about */
  private lay(i: number) { this.loot.push({ n: ++this.n, x: LOOT[i][0], y: 0, z: LOOT[i][1], what: lucky(rnd()), left: Infinity, spot: i }); this.lootNo++ }
  private leave(x: number, y: number, z: number, what: What, left = 22) { const p = { x, y, z }; push(p); this.loot.push({ n: ++this.n, ...p, y: floorAt(p.x, p.z, y + 0.1), what, left, spot: -1 }); this.lootNo++ }
  /** is it better than what they have; 0: no */
  private wants(m: Man, w: What): number {
    const a = armOf(w)
    if (a) return m.bag.includes(a) ? 0 : m.bot ? Math.max(0, ARMS[a].rank - ARMS[m.bag[0]].rank) : m.bag[1] ? 0 : 1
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
    if (it.spot >= 0) this.spots[it.spot] = 18
    if (a) {
      // into the empty hand if there is one, or instead of what is in this one
      const to: 0 | 1 = m.bot ? 0 : m.bag[1] ? m.slot : 1
      const was = m.bag[to]
      if (was && !m.bot) this.leave(m.x, m.y, m.z, `arm:${was}`)
      m.clips[m.slot] = m.ammo
      m.bag[to] = a
      m.clips[to] = Math.round(ARMS[a].mag * (m.big ? 1.5 : 1))
      m.slot = to; m.ammo = m.clips[to]; m.load = 0; m.cool = 0.35; m.aim = 0
    } else if (it.what.startsWith('helm')) { m.helm = n; m.helmHp = HELM[n] } else if (it.what.startsWith('vest')) { m.vest = n; m.vestHp = VEST[n] } else if (it.what === 'mag') m.big = true; else m.glass = it.what === 'four' ? 4 : 1
    this.news.push({ k: 'took', by: m.n, what: it.what })
  }
  /** for those who know the eight keys */
  become(what: KitId | ArmId) {
    const m = this.me
    if (m.dead) return
    if (what in KITS && what !== 'trooper') { const gear = { helm: m.helm, helmHp: m.helmHp, vest: m.vest, vestHp: m.vestHp }; this.wear(m, what as KitId); Object.assign(m, gear); this.news.push({ k: 'hero', who: 0, kit: what as KitId }); return }
    if (!(what in ARMS)) return
    if (m.kit !== 'trooper') this.wear(m, 'trooper')
    const a = what as ArmId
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
    for (const m of this.men) if (!m.dead && m.kit === 'trooper') { const it = this.loot.find((q) => Math.hypot(q.x - m.x, q.z - m.z) < 0.95 && Math.abs(q.y - m.y) < 0.9 && this.wants(m, q.what) > 0); if (it) this.take(m, it) }
    const me = this.me
    this.near = me.dead || me.kit !== 'trooper' || me.bot ? null : this.loot.filter((q) => Math.hypot(q.x - me.x, q.z - me.z) < 1.5 && Math.abs(q.y - me.y) < 0.9 && !!armOf(q.what) && !me.bag.includes(armOf(q.what)!)).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0] ?? null
    // something for everybody to run at
    if (!this.crate && (this.next_ -= dt) <= 0) { const [x, z] = DROPS[Math.floor(rnd() * DROPS.length)]; this.crate = { x, y: 15, z, t: 0 }; this.next_ = 48; this.news.push({ k: 'crate', at: { x, y: 0, z } }) }
    const c = this.crate
    if (c) {
      if (c.y > 0) {
        c.y = Math.max(0, c.y - dt * 2.4)
        if (!c.y) { this.news.push({ k: 'landed', at: { x: c.x, y: 0, z: c.z } }); (['arm:bolt', 'vest:3', 'helm:3'] as const).forEach((w, i) => this.leave(c.x + Math.cos(i * 2.1) * 1.1, 0, c.z + Math.sin(i * 2.1) * 1.1, w, 40)) }
      } else if ((c.t += dt) > 20) this.crate = null
    }
  }
  /* --------------------------------------------------------- being hit */
  private harm(by: Man, to: Man, n: number, head = false, from: P3 = by) {
    if (to.dead || to.safe > 0 || this.phase !== 'play' || (by.team === to.team && by !== to)) return
    if (to.n === 0 && this.cheat && !to.bot) return
    if (by === to) n *= 0.35
    // armour made for grandfathers
    if (to.kit === 'hammer') n *= 0.8
    // those who think for themselves are kinder to you than to each other, and slow at both
    if (by.bot) n *= (to.n === 0 && !to.bot ? 0.55 : 0.6) * (by.kit === 'trooper' ? 0.75 : 1)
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
    if (to.hp > 0) return
    to.hp = 0
    to.dead = 3.6
    to.downs++
    if (to.kit === 'trooper' && to.bag[to.slot] && to.bag[to.slot] !== 'rifle') this.leave(to.x, to.y, to.z, `arm:${to.bag[to.slot]!}`)
    const who = by === to && to.by >= 0 ? this.men[to.by] : by
    if (who !== to) { who.down++; this.score[who.team]++; if (who.kit === 'blade') who.q = 0, who.qs = 1 }
    this.news.push({ k: 'down', by: who.n, who: to.n, head, how: who.kit })
    if (this.score[who.team] >= this.to) this.end()
  }
  private heal(m: Man, n: number) { if (!m.dead) m.hp = Math.min(KITS[m.kit].hp, m.hp + n) }
  private end() { this.phase = 'over'; this.news.push({ k: 'over' }) }
  private boom(at: P3, r: number, dmg: number, by: Man, soft = false) {
    this.news.push({ k: 'boom', at: { x: at.x, y: at.y, z: at.z }, r, by: by.n, ...(soft && { soft: true as const }) })
    for (const m of this.men) {
      if (m.dead || (m.team === by.team && m !== by)) continue
      const c = { x: m.x, y: m.y + 0.8, z: m.z }
      const d = Math.max(0, Math.hypot(c.x - at.x, c.y - at.y, c.z - at.z) - 0.35)
      if (d > r || !sees({ x: at.x, y: at.y + 0.12, z: at.z }, c)) continue
      const k = 1 - d / r
      const far = Math.max(0.3, Math.hypot(c.x - at.x, c.z - at.z))
      const shove = (soft ? 12 : 5) * (0.4 + k)
      if (m.kit !== 'hammer' || soft) { m.vx += ((c.x - at.x) / far) * shove; m.vz += ((c.z - at.z) / far) * shove; m.vy += (soft ? 6 : 3.2) * (0.4 + k); m.ground = false }
      this.harm(by, m, dmg * (0.35 + 0.65 * k), false, at)
    }
  }
  /** what a straight shot meets first: somebody, a shield held up, or the scenery */
  private trace(by: Man, o: P3, d: P3, far = 60): { t: number; man: Man | null; head: boolean; shield: Man | null } {
    let [t, man, head, shield] = [reach(o.x, o.y, o.z, d.x, d.y, d.z, far), null as Man | null, false, null as Man | null]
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
      const [hx, hy, hz] = [m.x - o.x, m.y + 1.2 - o.y, m.z - o.z]
      const along = hx * d.x + hy * d.y + hz * d.z
      if (along > 0 && along < t) { const miss = hx * hx + hy * hy + hz * hz - along * along; if (miss < 0.0784) { t = along - Math.sqrt(0.0784 - miss); man = m; head = true; shield = null; continue } }
      const a = d.x * d.x + d.z * d.z
      if (a < 1e-6) continue
      const b = hx * d.x + hz * d.z
      const c = hx * hx + hz * hz - (m.kit === 'ball' ? 0.36 : 0.115)
      const disc = b * b - a * c
      if (disc < 0) continue
      const q = (b - Math.sqrt(disc)) / a
      const y = o.y + d.y * q
      if (q > 0 && q < t && y > m.y && y < m.y + 1.05) { t = q; man = m; head = false; shield = null }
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
      this.news.push({ k: 'shot', by: h.man.n, from: eyeOf(h.man), to: { x: h.man.x + q.x * b.t, y: h.man.y + EYE + q.y * b.t, z: h.man.z + q.z * b.t }, kit: h.man.kit })
      if (b.man) this.harm(h.man, b.man, n, b.head)
      return
    }
    // the oldest trick there is: it stops what comes from behind, while it hangs there
    if (h.man.kit === 'trooper' && h.man.bag[h.man.slot ? 0 : 1] === 'pan' && Math.abs(turn(Math.atan2(d.x, d.z) - h.man.yaw)) < 1) { this.news.push({ k: 'clink', at: to }); return }
    this.harm(m, h.man, n * (h.head ? (gunOf(m).sharp ? 2.2 : 1.7) : 1), h.head)
  }
  private crack(m: Man, n: number) { m.shield -= n; this.news.push({ k: 'clink', at: { x: m.x + Math.sin(m.yaw) * 0.95, y: m.y + 1, z: m.z + Math.cos(m.yaw) * 0.95 } }); if (m.shield <= 0) { m.up = false; m.shield = -160 } }
  private toss(m: Man, kind: Bolt['kind'], speed: number, o: Partial<Bolt> = {}, wide = 0) {
    const d = dirOf(m.yaw + (rnd() - 0.5) * wide * 2, m.pitch + (rnd() - 0.5) * wide * 2)
    const e = eyeOf(m)
    // never born on the far side of a wall
    const k = Math.min(0.45, Math.max(0, reach(e.x, e.y, e.z, d.x, d.y, d.z, 0.6) - 0.12))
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
    m.cool = Math.max(0, m.cool - dt)
    m.e = Math.max(0, m.e - dt)
    m.back = Math.max(0, m.back - dt)
    m.stun = Math.max(0, m.stun - dt)
    const stock = k.q.stock ?? 1
    if (m.qs < stock) { m.q -= dt; if (m.q <= 0) { m.qs++; m.q = m.qs < stock ? k.q.cool : 0 } }
    if (m.kit !== 'trooper' && !m.on && this.phase === 'play') m.ult = Math.min(1, m.ult + dt / 75)
    if (m.on > 0 && (m.on -= dt) <= 0) m.on = 0
    if (m.hurt > 5) this.heal(m, dt * 14)
    if (!m.up) m.shield = Math.min(450, m.shield + dt * 60)
    m.was.push([m.x, m.y, m.z, m.hp, this.t])
    while (m.was.length && m.was[0][4] < this.t - 2.6) m.was.shift()
    const go = this.phase === 'play' && !m.stun
    const fresh = (i: number, v: boolean) => { const on = v && !m.held[i]; m.held[i] = v; return on && go }
    const [jump, q, e, ult] = [fresh(0, w.jump), fresh(1, w.q), fresh(2, w.e), fresh(3, w.ult)]
    const [grab, swap, pull] = [fresh(4, w.grab), fresh(5, w.swap), fresh(6, w.aim)]
    if (grab && this.near && m.n === 0) this.take(m, this.near)
    if (swap && m.kit === 'trooper' && m.bag[1]) { m.clips[m.slot] = m.ammo; m.slot = m.slot ? 0 : 1; m.ammo = m.clips[m.slot]; Object.assign(m, { load: 0, cool: 0.3, aim: 0 }); this.news.push({ k: 'swap', by: m.n }); return }
    m.aim += ((w.aim && go && !m.load && !g.melee && m.kit !== 'ball' ? 1 : 0) - m.aim) * Math.min(1, dt * 14)
    // --- walking
    const run = w.run && !w.fire && !w.aim && w.z > 0.3 && !m.up
    const speed = 4.7 * k.quick * (g.slow ?? 1) * (m.roll ? 1.7 : 1) * (run ? 1.32 : 1) * (1 - m.aim * 0.42) * (m.up ? 0.62 : 1) * (m.kit === 'blade' && m.on ? 1.25 : 1) * (m.kit === 'comet' && m.on ? 0.12 : 1)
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
      const d = Math.min(14, reach(o.x, o.y, o.z, f.x, f.y, f.z, 14))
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
      if (push(m, m.ground ? undefined : 0.12) && m.dash?.kind === 'hammer') m.dash.t = 0
    }
    m.y += m.vy * dt
    const floor = floorAt(m.x, m.z, m.y - Math.min(0, m.vy * dt))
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
    if (m.load > 0) { if ((m.load -= dt) <= 0) { m.load = 0; m.ammo = mag } return }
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
        if (d < far && Math.abs(o.y - m.y) < 1.7 && (d < 0.6 || (dx * f.x + dz * f.z) / d > 0.45) && sees(eyeOf(m), { x: o.x, y: o.y + 0.9, z: o.z })) { if (m.kit === 'hammer') { o.vx += (dx / Math.max(0.3, d)) * 5; o.vz += (dz / Math.max(0.3, d)) * 5 } this.harm(m, o, dmg) }
      }
      return
    }
    m.ammo -= g.count ?? 1
    const wide = (g.wide + (g.tight - g.wide) * m.aim) * (1 + Math.min(1, m.pace) * 0.5 + (m.ground ? 0 : 0.8))
    if (g.fly) {
      for (let i = 0; i < (g.count ?? 1); i++) this.toss(m, m.kit === 'blade' ? 'star' : 'rocket', g.fly - i * 3, { dmg: g.dmg, blast: g.blast ?? 0, life: 2.4 }, wide)
      this.news.push({ k: 'throw', by: m.n })
      return
    }
    let d = dirOf(m.yaw + (rnd() - 0.5) * 2 * wide, m.pitch + (rnd() - 0.5) * 2 * wide)
    if (m.kit === 'vet' && m.on) { const o = this.nearest(m, 0.75); if (o) { const [x, y, z] = [o.x - m.x, o.y + 0.85 - m.y - EYE, o.z - m.z]; const n = Math.hypot(x, y, z); d = { x: x / n, y: y / n, z: z / n } } }
    this.ray(m, d, g.sharp && m.aim < 0.8 ? g.dmg * 0.4 : g.dmg, g.fades)
    for (let i = 1; i < (g.pellets ?? 1); i++) this.ray(m, dirOf(m.yaw + (rnd() - 0.5) * 2 * wide, m.pitch + (rnd() - 0.5) * 2 * wide), g.dmg, g.fades, true)
  }
  /** whoever is closest to where they are looking, and can be seen */
  nearest(m: Man, cone: number, far = 40): Man | null {
    const f = dirOf(m.yaw, m.pitch)
    let [best, out] = [Math.cos(cone), null as Man | null]
    for (const o of this.men) {
      if (o.dead || o.team === m.team) continue
      const [x, y, z] = [o.x - m.x, o.y + 0.85 - m.y - EYE, o.z - m.z]
      const n = Math.hypot(x, y, z)
      const k = (x * f.x + y * f.y + z * f.z) / Math.max(0.1, n)
      if (n < far && k > best && sees(eyeOf(m), { x: o.x, y: o.y + 0.85, z: o.z })) { best = k; out = o }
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
      for (let i = 0; i < 20; i++) { m.x += x * 0.24; m.z += z * 0.24; if (push(m, m.ground ? undefined : 0.12)) break; m.y = Math.max(m.y, floorAt(m.x, m.z, m.y)) }
      this.news.push({ k: 'blink', by: m.n })
    }
    if (m.kit === 'hammer') { m.up = false; m.dash = { x: Math.sin(m.yaw) * 13, y: -1, z: Math.cos(m.yaw) * 13, t: 0.95, hit: new Set(), kind: 'hammer' }; this.news.push({ k: 'dash', by: m.n }) }
    if (m.kit === 'blade') { m.dash = { x: f.x * 30, y: f.y * 22, z: f.z * 30, t: 0.24, hit: new Set(), kind: 'blade' }; this.news.push({ k: 'dash', by: m.n }) }
    if (m.kit === 'ball') { m.roll = !m.roll; m.load = 0; this.news.push({ k: 'dash', by: m.n }) }
    if (m.kit === 'comet') { m.vy = 10.5; m.ground = false; m.fuel = Math.min(1, m.fuel + 0.4); this.news.push({ k: 'jet', by: m.n }) }
    if (m.kit === 'scope') {
      const e = eyeOf(m)
      const d = Math.min(15, reach(e.x, e.y, e.z, f.x, f.y, f.z, 15))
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
    if (m.kit === 'ball') { const n = this.men.filter((o) => o.team !== m.team && !o.dead && Math.hypot(o.x - m.x, o.z - m.z) < 8).length; m.extra = 100 + n * 75; this.news.push({ k: 'shield', by: m.n }) }
    if (m.kit === 'hammer' && (m.up || m.shield > 0)) { m.up = !m.up; this.news.push({ k: 'shield', by: m.n }) }
    if (m.kit === 'blade') { m.back = 2; this.news.push({ k: 'back', by: m.n }) }
    if (m.kit === 'comet') { this.toss(m, 'push', 26, { dmg: 12, blast: 4 }); this.news.push({ k: 'throw', by: m.n }) }
    if (m.kit === 'scope') { const f = dirOf(m.yaw, m.pitch); this.toss(m, 'gas', 12, { vy: f.y * 12 + 2.5, g: 15, dmg: 10, blast: 2.6, life: 2.2 }); this.news.push({ k: 'throw', by: m.n }) }
  }
  private special(m: Man) {
    const f = dirOf(m.yaw, m.pitch)
    if (m.kit === 'ball') for (let i = 0; i < 14; i++) { const a = i * 2.4; const v = 1.5 + (i % 5) * 1.1; this.bolts.push({ n: ++this.n, kind: 'mine', x: m.x, y: m.y + 1.2, z: m.z, vx: Math.cos(a) * v, vy: 4, vz: Math.sin(a) * v, g: 14, by: m.n, dmg: 115, blast: 2.1, life: 15, age: 0 }) }
    if (m.kit === 'flash') this.toss(m, 'sticky', 11, { vy: f.y * 11 + 2, g: 13, dmg: 230, blast: 3.6, life: 1.7 })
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
        if (d > 10 || Math.abs(o.y - m.y) > 1.6 || Math.abs(turn(Math.atan2(dx, dz) - m.yaw)) > 0.75 || !sees({ x: m.x, y: m.y + 0.6, z: m.z }, { x: o.x, y: o.y + 0.6, z: o.z })) continue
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
        const h = b.kind === 'nade' || b.kind === 'gas' || b.kind === 'mine' ? { t: reach(b.x, b.y, b.z, d.x, d.y, d.z, far), man: null, head: false, shield: null } : this.trace(by, b, d, far)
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
            if (reach(b.x, b.y, b.z, 0, -1, 0, 0.2) < 0.1) { b.vy = Math.abs(b.vy) * 0.32; b.vx *= 0.34; b.vz *= 0.34; if (b.vy < 0.7) { b.vy = 0; b.g = 0 } if (b.kind === 'gas') b.life = 0; if (b.kind === 'sticky' || b.kind === 'mine') b.vx = b.vz = b.vy = b.g = 0 }
            else if (reach(b.x, b.y, b.z, Math.sign(b.vx), 0, 0, 0.2) < 0.15) b.vx *= -0.35; else b.vz *= -0.35
          } else b.life = 0
        }
        if (Math.abs(b.x) > HALF[0] + 3 || Math.abs(b.z) > HALF[1] + 3) return false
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
        const ahead = Math.abs(turn(Math.atan2(o.x - m.x, o.z - m.z) - m.yaw)) < 1.25 || d < 4.5 || m.foe === o.n
        // a little less keen on somebody the others are already busy with
        const crowd = this.men.filter((q) => q !== m && q.team === m.team && q.foe === o.n).length
        if (ahead && d + crowd * 5 < best && sees(eyeOf(m), { x: o.x, y: o.y + 1, z: o.z })) { best = d + crowd * 5; foe = o.n }
      }
      if (foe >= 0 && foe !== m.foe) { m.shot = Math.min(m.shot, 0); m.off = [(rnd() - 0.5) * 0.34, (rnd() - 0.5) * 0.16]; m.seen = this.t + 0.2 + (1 - this.sharp) * 0.5 }
      if (foe >= 0) { m.foe = foe; const o = this.men[foe]; m.seek = { x: o.x, y: o.y, z: o.z } } else m.foe = -1
      // where to
      const low = m.hp < KITS[m.kit].hp * 0.4
      const near = <T extends P3 & { wait: number }>(list: T[], far: number) => list.filter((p) => !p.wait && Math.hypot(p.x - m.x, p.z - m.z) < far).sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0]
      const heroes = this.men.filter((q) => q.team === m.team && q.kit !== 'trooper' && !q.dead).length
      const pack = low ? near(this.packs, 14) : undefined
      const pad = m.kit === 'trooper' && heroes < 2 && (m.foe < 0 || rnd() < 0.3) ? near(this.pads, 16) : undefined
      const thing = !pack && !pad && m.kit === 'trooper' && m.foe < 0 ? this.loot.filter((q) => Math.hypot(q.x - m.x, q.z - m.z) < 9 && this.wants(m, q.what) > 0).sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0] : undefined
      const to = pack ?? pad ?? thing
      if (to) m.path = route(m, to.x, to.z)
      else if (m.foe >= 0) {
        const o = this.men[m.foe]
        const d = Math.hypot(o.x - m.x, o.z - m.z)
        const want = g.melee || (m.kit === 'blade' && m.on) ? 1.6 : m.kit === 'flash' ? 6 : m.kit === 'scope' ? 16 : m.kit === 'trooper' ? ARMS[m.bag[m.slot] ?? 'rifle'].far : 9
        m.path = d > want * 1.25 ? route(m, o.x, o.z) : []
      } else if (m.seek) { m.path = route(m, m.seek.x, m.seek.z); if (Math.hypot(m.seek.x - m.x, m.seek.z - m.z) < 1.6 || !m.path.length) m.seek = null }
      if (!m.seek && m.foe < 0 && !to) for (let i = 0; i < 12; i++) { const x = (m.team ? -1 : 1) * (rnd() * 17 - 4); const z = rnd() * 24 - 12; if (openAt(x, z)) { m.seek = { x, y: 0, z }; break } }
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
      const [dx, dy, dz] = [o.x - m.x, o.y + 0.9 - m.y - EYE, o.z - m.z]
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
    if (this.phase === 'count') { const n = Math.ceil(3 - this.t + dt); if (this.t >= 3) { this.phase = 'play'; this.news.push({ k: 'tick', n: 0 }) } else if (Math.ceil(3 - this.t) !== n || this.t === dt) this.news.push({ k: 'tick', n: Math.ceil(3 - this.t) }) }
    else if ((this.left -= dt) <= 0) { this.left = 0; this.end(); return }
    for (const m of this.men) {
      if (m.dead) { if ((m.dead -= dt) <= 0) this.born(m); continue }
      if (m.bot && this.phase === 'play') this.wits(m, dt)
      this.live(m, dt)
    }
    if (this.cheat && !this.me.on) this.me.ult = 1
    if (this.phase === 'play') this.things(dt)
    // nobody stands inside anybody
    for (const a of this.men) for (const b of this.men) {
      if (a.n >= b.n || a.dead || b.dead || Math.abs(a.y - b.y) > TALL) continue
      const [dx, dz] = [b.x - a.x, b.z - a.z]
      const d = Math.hypot(dx, dz)
      if (d < R * 2 && d > 0.001) { const k = (R * 2 - d) / d / 2; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; push(a); push(b) }
    }
    const air = this.bolts
    this.bolts = []
    const kept = air.filter((b) => this.fly(b, dt))
    this.bolts.unshift(...kept)
    for (const r of this.rings) {
      r.t -= dt
      for (const m of this.men) if (!m.dead && Math.hypot(m.x - r.x, m.z - r.z) < r.r && Math.abs(m.y - r.y) < 2) { if (r.heal && m.team === r.team) this.heal(m, 34 * dt); if (!r.heal && m.team !== r.team) this.harm(this.men[r.by], m, 26 * dt, false, r) }
    }
    this.rings = this.rings.filter((r) => r.t > 0)
    for (const p of this.pads) {
      if (p.wait) { if ((p.wait = Math.max(0, p.wait - dt)) === 0) p.kit = this.next(); continue }
      const m = this.men.find((q) => !q.dead && Math.hypot(q.x - p.x, q.z - p.z) < 0.85 && Math.abs(q.y - p.y) < 0.8 && q.kit === 'trooper')
      if (m && this.phase === 'play') { this.wear(m, p.kit); p.wait = 12; this.news.push({ k: 'hero', who: m.n, kit: p.kit }) }
    }
    for (const p of this.packs) {
      if (p.wait) { p.wait = Math.max(0, p.wait - dt); continue }
      const m = this.men.find((q) => !q.dead && Math.hypot(q.x - p.x, q.z - p.z) < 0.8 && Math.abs(q.y - p.y) < 0.8 && q.hp < KITS[q.kit].hp - 5)
      if (m) { this.heal(m, 90); p.wait = 14; this.news.push({ k: 'heal', by: m.n }) }
    }
  }
}
export { BOXES }
