import type { KitId } from './kits.ts'
import { type News, War } from './war.ts'

/** One match, and what your own side of the glass remembers of it. */
export type Feed = { id: number; by: number; who: number; head: boolean; how: KitId; t: number }
export class Match {
  war = new War(0.42)
  /** you have clicked, and nothing is in the way */
  live = false
  /** how far the gun has jumped, and how hard you have been hit */
  kick = 0
  ouch = 0
  /** the last hit you scored, what hit you, and what there is to shout */
  mark = { t: -9, head: false, down: false }
  from: { yaw: number; t: number }[] = []
  feed: Feed[] = []
  shout: { text: 'hero' | 'ult'; kit: KitId; by: number; t: number } | null = null
  /** for whoever draws it */
  drawn: News[] = []
  hear: (n: News) => void = () => {}
  private n = 0
  /** by touch the sights lean a little towards people */
  touch = false
  step(dt: number) {
    this.kick *= Math.exp(-dt * 11)
    this.ouch *= Math.exp(-dt * 2.2)
    if (!this.live) return
    const w = this.war
    const bits = Math.max(1, Math.ceil(dt / 0.025))
    for (let i = 0; i < bits; i++) w.step(dt / bits)
    const me = w.me
    if (this.touch && !me.dead) {
      const o = w.nearest(me, 0.16, 26)
      if (o) { const [x, y, z] = [o.x - me.x, o.y + 0.85 - me.y - 1.26, o.z - me.z]; const k = Math.min(1, dt * (me.will.fire ? 4.5 : 1.6)); const a = Math.atan2(x, z) - me.yaw; me.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * k; me.pitch += (Math.atan2(y, Math.hypot(x, z)) - me.pitch) * k }
    }
    for (const n of w.news) {
      if ((n.k === 'shot' || n.k === 'throw' || n.k === 'swing') && n.by === 0) {
        this.kick = Math.min(1.4, this.kick + (me.kit === 'scope' || me.kit === 'comet' ? 1.2 : me.kit === 'flash' ? 0.2 : 0.42))
        if (n.k === 'shot') { me.pitch = Math.min(1.4, me.pitch + (me.kit === 'scope' ? 0.03 : 0.0055) * (1 - me.aim * 0.35)); me.yaw += (Math.random() - 0.5) * 0.007 }
      }
      if (n.k === 'mark') this.mark = { t: w.t, head: n.head, down: false }
      if (n.k === 'ouch') { this.ouch = Math.min(1, this.ouch + n.n / 70); this.from = [...this.from.filter((f) => w.t - f.t < 1), { yaw: Math.atan2(n.from.x - me.x, n.from.z - me.z), t: w.t }].slice(-4) }
      if (n.k === 'down') { this.feed = [...this.feed, { id: ++this.n, by: n.by, who: n.who, head: n.head, how: n.how, t: w.t }].slice(-5); if (n.by === 0 && n.who !== 0) this.mark = { t: w.t, head: n.head, down: true } }
      if (n.k === 'hero' && n.who === 0) this.shout = { text: 'hero', kit: n.kit, by: 0, t: w.t }
      if (n.k === 'ult') this.shout = { text: 'ult', kit: n.kit, by: n.by, t: w.t }
      this.hear(n)
      this.drawn.push(n)
    }
    w.news.length = 0
    if (this.drawn.length > 200) this.drawn.splice(0, 100)
  }
}
