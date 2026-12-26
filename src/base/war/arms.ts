import type { L } from '../../i18n/types'
import type { Gun } from './kits.ts'

/** What lies about in the paint yard. The first gun is what everybody arrives with. */
export const ARMS_IDS = ['rifle', 'smg', 'pump', 'lmg', 'dmr', 'bolt', 'pan'] as const
export type ArmId = (typeof ARMS_IDS)[number]
const l = (zh: string, en: string): L => ({ zh, en })
/** `rank`: how much somebody who thinks for themselves would like one; `far`: from where they like to use it */
export type Arm = Gun & { rank: number; far: number; color: string }
export const ARMS: Record<ArmId, Arm> = {
  rifle: { name: l('老步枪', 'The old rifle'), dmg: 21, every: 0.115, mag: 30, load: 1.7, wide: 0.034, tight: 0.005, auto: true, zoom: 46, fades: 24, rank: 2, far: 9, deep: 1.15, color: '#c8d08a' },
  smg: { name: l('冲锋枪', 'Submachine gun'), dmg: 13, every: 0.066, mag: 36, load: 1.35, wide: 0.04, tight: 0.014, auto: true, zoom: 52, fades: 13, rank: 2.1, far: 6, deep: 0.8, color: '#8fd0ff' },
  pump: { name: l('大喷子', 'Pump shotgun'), dmg: 11, every: 0.8, mag: 6, load: 2, wide: 0.075, tight: 0.052, auto: true, zoom: 56, fades: 7, pellets: 9, rank: 2.2, far: 3.6, deep: 2.1, color: '#ff9a5a' },
  lmg: { name: l('轻机枪', 'Light machine gun'), dmg: 18, every: 0.095, mag: 90, load: 3.2, wide: 0.05, tight: 0.011, auto: true, zoom: 50, fades: 26, slow: 0.9, rank: 3, far: 11, deep: 1.4, color: '#9dffb8' },
  dmr: { name: l('连狙', 'Marksman rifle'), dmg: 44, every: 0.3, mag: 12, load: 1.8, wide: 0.05, tight: 0.002, auto: true, zoom: 32, fades: 40, rank: 3.1, far: 14, deep: 1.6, color: '#ffd76a' },
  bolt: { name: l('空投大狙', 'The one from the crate'), dmg: 110, every: 1.3, mag: 5, load: 2.4, wide: 0.06, tight: 0.0005, zoom: 16, sharp: true, slow: 0.95, rank: 4, far: 17, deep: 2.3, color: '#ff6a8a' },
  pan: { name: l('平底锅', 'Frying pan'), dmg: 78, every: 0.6, mag: 0, load: 0, wide: 0, tight: 0, auto: true, melee: true, zoom: 66, slow: 1.12, rank: 0, far: 1.6, deep: 1, color: '#c8ccd4' },
}
/** everything that can be picked up: a gun, or something to wear, or something to look through */
export type What = `arm:${ArmId}` | `helm:${1 | 2 | 3}` | `vest:${1 | 2 | 3}` | 'dot' | 'four' | 'mag'
export const VEST = [0, 80, 130, 190]
export const HELM = [0, 60, 95, 140]
export const CUT = [0, 0.28, 0.38, 0.5]
export const TINT = ['#8a929e', '#8a929e', '#4a8ae0', '#ffb02a']
export const armOf = (w: What): ArmId | null => (w.startsWith('arm:') ? (w.slice(4) as ArmId) : null)
export const levelOf = (w: What) => Number(w.slice(5)) || 0
export const nameOf = (w: What): L => {
  const a = armOf(w)
  if (a) return ARMS[a].name
  if (w === 'dot') return l('红点瞄准镜', 'Red dot')
  if (w === 'four') return l('四倍镜', 'Four-times scope')
  if (w === 'mag') return l('扩容弹匣', 'Longer magazine')
  const n = levelOf(w)
  return w.startsWith('helm') ? l(`${'一二三'[n - 1]}级头`, `Level ${n} helmet`) : l(`${'一二三'[n - 1]}级甲`, `Level ${n} vest`)
}
/** out of a hat: mostly guns and the plainer things */
const BAG: [What, number][] = [['arm:smg', 5], ['arm:pump', 5], ['arm:lmg', 3], ['arm:dmr', 3], ['arm:pan', 2], ['arm:rifle', 1], ['helm:1', 4], ['helm:2', 3], ['vest:1', 4], ['vest:2', 3], ['dot', 3], ['four', 2], ['mag', 3]]
const ALL = BAG.reduce((s, [, n]) => s + n, 0)
export const lucky = (r: number): What => { let k = r * ALL; for (const [w, n] of BAG) if ((k -= n) < 0) return w; return 'mag' }
const west: [number, number][] = [[-14, -8], [-10.4, -4.4], [-6.6, -10.4], [-11.8, 11], [-9.4, 5.6], [-3.6, 10.6], [-2, -7.6], [-15.4, 1.4]]
export const LOOT: [number, number][] = [...west, ...west.map(([x, z]): [number, number] => [-x, -z])]
/** where a crate may come down */
export const DROPS: [number, number][] = [[0, -6.8], [0, 6.8], [-14.6, -2], [14.6, 2]]
