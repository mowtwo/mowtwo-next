import type { Move } from '../kits.ts'
import { type Cast, partAt, TIMES } from '../sign.ts'
import type { Vehicle } from '../gear.ts'
import { SHELL, TRICK } from '../trick.ts'
import type { Range, Toy } from './toys.ts'

/** What you brought with you into the hall: your own blow, your own big one, and whatever your pockets do. The monsters mind all of it. */
export const HUE_HEX: Record<string, string> = { gold: '#ffc83a', blue: '#5ab4ff', fire: '#ff7a3a', violet: '#b87aff', green: '#6ae07a', white: '#eef4ff', red: '#ff5a5a' }
/** the forward move of a fight, as something to hold a button down for */
export function ownOf(m: Move): Toy {
  const base = { name: m.name ?? { zh: '出招', en: 'Strike' }, say: { zh: '', en: '' }, color: HUE_HEX[m.hue ?? 'gold'] }
  const n = Math.min(3, m.shot ? 1 + (m.more?.length ?? 0) : 1)
  // from a distance it flies; from close by it is a wide, short sweep
  return m.shot ? { ...base, every: 0.34, dmg: (9 + m.dmg * 2.4) / (n > 1 ? 1.7 : 1), v: 12, life: 0.95, size: 0.24, n, wide: n > 1 ? 0.26 : 0.02 } : { ...base, every: 0.36, dmg: 12 + m.dmg * 3, v: 9.5, life: 0.24, size: 0.42, grows: 0.5, through: true }
}
type Prop = { id?: string; kind: string; x: number; z: number; yaw: number; t: number }
export type Me = { x: number; z: number; yaw: number; cast: Cast | null; props: Prop[]; hook: { t: number } | null; car: string | null; pace: number; storm?: { x: number; z: number; t: number; on: boolean } | null; trick?: { car: Vehicle; t: number; yaw: number; far: number } | null }
export class Own {
  private seen = new WeakMap<object, Set<number>>()
  private done = new WeakMap<object, number>()
  private bump = 0
  private hits(o: object) { let s = this.seen.get(o); if (!s) this.seen.set(o, (s = new Set())); return s }
  /** true once, for each `n` in turn */
  private once(o: object, n = 1) { if ((this.done.get(o) ?? 0) >= n) return false; this.done.set(o, n); return true }
  step(range: Range, me: Me, dt: number, rnd: () => number = Math.random) {
    const c = me.cast
    if (c) {
      range.safe = Math.max(range.safe, 0.25)
      const { go, hit, end } = TIMES[c.style]
      const color = HUE_HEX[c.m.hue ?? 'gold']
      const [sx, sz] = [Math.sin(c.yaw), Math.cos(c.yaw)]
      const at = (k: number): [number, number] => [c.fx + sx * k, c.fz + sz * k]
      const [tx, tz] = at(c.far)
      if (c.style === 'beam') { if (c.t > hit && c.t < end - 0.35) range.line(...at(0), c.yaw, c.far, 0.75, 110 * dt) }
      else if (c.style === 'rain') { const n = Math.floor((c.t - hit) / 0.13) + 1; if (c.t > hit && c.t < end - 0.3 && this.once(c, n)) { const [a, r] = [rnd() * 6.28, Math.sqrt(rnd()) * 2.6]; range.blow(tx + Math.sin(a) * r, tz + Math.cos(a) * r, 1.7, 26, color) } }
      else if (c.style === 'giant') { if (c.t > hit && this.once(c)) range.blow(tx, tz, 3.8, 125, color) }
      else {
        // it goes there, or you do: everybody on the way, and then whoever is at the end
        const k = c.style === 'kick' || c.style === 'rush' ? partAt(c) : Math.max(0, Math.min(1, (c.t - go) / (hit - go)))
        if (c.t > go) range.touch(...at(k * c.far), c.style === 'ride' ? 1.5 : 1.1, c.style === 'rush' ? 55 : 45, this.hits(c), color)
        if (c.t > hit && this.once(c)) range.blow(tx, tz, 2.7, c.style === 'rush' ? 55 : 75, color)
      }
    }
    // money, still falling where you left it
    const s = me.storm
    if (s?.on && this.once(s, Math.floor(s.t / 0.16) + 1)) { const [a, r] = [rnd() * 6.28, Math.sqrt(rnd()) * 2.4]; range.blow(s.x + Math.sin(a) * r, s.z + Math.cos(a) * r, 1.6, 22, HUE_HEX.green) }
    for (const p of me.props) {
      const [sx, sz] = [Math.sin(p.yaw), Math.cos(p.yaw)]
      if (p.kind === 'slash' && p.t > 0.14 && p.t < 0.45) { const round = p.id === 'halberd'; range.touch(p.x + (round ? 0 : sx * 0.9), p.z + (round ? 0 : sz * 0.9), round ? 2.2 : 1.35, 34, this.hits(p), '#dff0ff') }
      else if (p.kind === 'wave' && p.t > 0.2 && p.t < 1.15) { const d = (p.t - 0.2) * 8; range.touch(p.x + sx * d, p.z + sz * d, 0.95, 32, this.hits(p), '#dff0ff') }
      else if (p.kind === 'throw' && p.t > 0.2 && p.t < 1.35) {
        const u = (p.t - 0.2) / 1.15
        const [k, w] = [Math.sin(u * Math.PI), Math.sin(u * Math.PI * 2) * 0.9]
        const [hx, hz] = u < 0.5 ? [p.x, p.z] : [me.x, me.z]
        range.touch(hx + sx * k * 5 + sz * w, hz + sz * k * 5 - sx * w, 0.7, 34, this.hits(p), '#dff0ff')
      } else if (p.kind === 'slam' && p.t > 0.62 && this.once(p)) range.blow(p.x + sx * 2.4, p.z + sz * 2.4, 2, 75, '#ffd23a')
      else if (p.kind === 'drop' && p.t > 0.42 && this.once(p)) range.blow(p.x, p.z, 1.7, 55, '#ffd23a')
    }
    // the car showing off
    const w = me.trick
    if (w) {
      const way = TRICK[w.car]?.way
      const [sx, sz] = [Math.sin(w.yaw), Math.cos(w.yaw)]
      if (way === 'spin' || way === 'drift' || way === 'launch' || way === 'wheelie') { range.safe = Math.max(range.safe, 0.3); range.touch(me.x, me.z, way === 'spin' || way === 'drift' ? 2.2 : 1.5, 55, this.hits(w), '#ffd23a') }
      else if (way === 'words' && w.t > 0.7 && this.once(w)) range.touch(me.x + Math.sin(me.yaw) * 2.6, me.z + Math.cos(me.yaw) * 2.6, 3, 40, this.hits(w), '#a8dcff')
      else if (way === 'siren' && this.once(w, Math.floor(w.t) + 1)) range.touch(me.x, me.z, 2.4, 24, new Set(), Math.floor(w.t) % 2 ? '#ff5a5a' : '#5a8aff')
      else if (way === 'shell' && w.t > SHELL.go + SHELL.fly && this.once(w)) range.blow(me.x + sx * w.far, me.z + sz * w.far, SHELL.wide, SHELL.hurt, '#ff9a3a')
    }
    // something heavy at speed: a ball, a car, or you on the end of a rope
    this.bump -= dt
    if (me.car === 'roll') range.safe = Math.max(range.safe, 0.2)
    if (me.hook) { range.safe = Math.max(range.safe, 0.4); range.touch(me.x, me.z, 1.1, 40, this.hits(me.hook), '#d8dce4') }
    else if (me.car && me.pace > 0.25 && this.bump <= 0 && range.touch(me.x, me.z, me.car === 'roll' ? 1.05 : 1.4, me.car === 'roll' ? 38 : 45, new Set(), '#ffb04a')) this.bump = 0.3
  }
}
