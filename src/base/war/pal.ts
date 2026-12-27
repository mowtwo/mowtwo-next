import type { L } from '../../i18n/types.ts'
import { ELS, type El, LINES, type Mon, stageOf } from '../mon.ts'
import { helpOf } from '../pals.ts'
import type { P3 } from './ground.ts'
import type { Man, War } from './war.ts'

/** One of yours in the middle of a gunfight: runs along, lends you what its element is good for, and goes for whoever is nearest. */
type Gift = { hurt?: number; mend?: number; load?: number; dmg?: number; pace?: number; steal?: number; every?: number; cool?: number; chill?: number }
const l = (zh: string, en: string): L => ({ zh, en })
/** at full size; the youngest give a little over half of it */
const GIFT: Record<El, { say: L; is: Gift }> = {
  metal: { say: l('少受伤', 'Tougher'), is: { hurt: 0.16 } },
  earth: { say: l('少受伤', 'Tougher'), is: { hurt: 0.16 } },
  wood: { say: l('慢慢回血', 'Mends you'), is: { mend: 4 } },
  water: { say: l('换弹更快', 'Quicker reload'), is: { load: 0.34 } },
  fire: { say: l('伤害更高', 'Hits harder'), is: { dmg: 0.14 } },
  thunder: { say: l('射得更快', 'Fires faster'), is: { every: 0.14 } },
  wind: { say: l('跑得更快', 'Runs faster'), is: { pace: 0.12 } },
  dark: { say: l('打中回血', 'Heals by hitting'), is: { steal: 0.14 } },
  light: { say: l('技能更快', 'Skills sooner'), is: { cool: 0.3 } },
  ice: { say: l('打中减速', 'Slows them'), is: { chill: 0.45 } },
}
export const giftOf = (m: Pick<Mon, 'line' | 'lv'>) => { const g = GIFT[LINES[m.line].el]; const k = [0.55, 0.78, 1][stageOf(m.lv)]; return { say: g.say, is: Object.fromEntries(Object.entries(g.is).map(([n, v]) => [n, v * k])) as Gift } }
const FAR = 15
export class WarPal {
  readonly mon: Mon
  readonly is: Gift
  readonly say: L
  readonly hue: string
  readonly rest: number
  x = 0; y = 0; z = 0; yaw = 0
  /** seconds until it may again, and since it last did */
  cool = 3
  since = 9
  pace = 0
  constructor(mon: Mon) { this.mon = mon; const g = giftOf(mon); this.is = g.is; this.say = g.say; this.hue = ELS[LINES[mon.line].el].color; this.rest = helpOf(mon).rest * 1.5 }
  get here() { return this.y > -50 }
  step(war: War, dt: number) {
    const me = war.me
    this.since += dt
    if (me.dead || me.sky) { this.y = -99; return }
    if (this.is.mend && me.hurt > 3) war.mend(this.is.mend * dt)
    const [sn, c] = [Math.sin(me.yaw), Math.cos(me.yaw)]
    // a little behind, out of the line of fire
    const [tx, tz] = [me.x - sn * 0.5 + c * 1.35, me.z - c * 0.5 - sn * 1.35]
    let [dx, dz] = [tx - this.x, tz - this.z]
    const d = Math.hypot(dx, dz)
    if (!this.here || d > 11) { Object.assign(this, { x: me.x, z: me.z, y: me.y }); dx = dz = 0 } else {
      const k = 1 - Math.exp(-dt * 5)
      this.x += dx * k; this.z += dz * k
      const p = { x: this.x, y: Math.max(me.y, 0), z: this.z }
      war.at.push(p as Man); this.x = p.x; this.z = p.z
      this.y += (war.at.floorAt(this.x, this.z, me.y + 0.3) - this.y) * Math.min(1, dt * 12)
      this.pace = Math.min(1.4, (d * k) / Math.max(dt, 1e-4) / 4.7)
      if (d > 0.25 && this.since > 0.5) this.yaw = Math.atan2(dx, dz)
    }
    if (war.phase !== 'play' || (this.cool -= dt) > 0) return
    const from: P3 = { x: this.x, y: this.y + 0.75, z: this.z }
    let [best, at] = [null as Man | null, FAR]
    for (const m of war.men) {
      if (m.dead || m.sky || m.safe > 0 || m.team === me.team) continue
      const r = Math.hypot(m.x - this.x, m.z - this.z)
      if (r < at && war.at.sees(from, { x: m.x, y: m.y + 0.8, z: m.z })) [best, at] = [m, r]
    }
    if (!best) { this.cool = 0.3; return }
    this.cool = this.rest; this.since = 0
    this.yaw = Math.atan2(best.x - this.x, best.z - this.z)
    war.news.push({ k: 'pal', from, to: { x: best.x, y: best.y + 0.8, z: best.z }, hue: this.hue })
    war.bite(best, 15 + 9 * stageOf(this.mon.lv), from)
  }
}
