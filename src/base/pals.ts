import type { L } from '../i18n/types.ts'
import type { Hue } from './kits.ts'
import { type El, LINES, type LineId, type Mon, type Race, stageOf } from './mon.ts'

/** What one of yours does when it is not in a battle of its own: how it is carried, and what it does beside you. Pure rules. */
export type Carrier = 'ball' | 'capsule' | 'card'
const IN: Record<Race, Carrier> = { beast: 'ball', wing: 'ball', bug: 'ball', mech: 'capsule', dragon: 'card' }
export const carrierOf = (line: LineId): Carrier => IN[LINES[line].race]

/* ---------------- beside you in a fight ---------------- */
/** how it joins in, how hard, and how long it then needs */
export type Help = { how: 'leap' | 'spit' | 'bolt'; hue: Hue; dmg: number; name: L; rest: number }
const HUE: Record<El, Hue> = { metal: 'white', wood: 'green', water: 'blue', fire: 'fire', earth: 'gold', dark: 'violet', light: 'gold', wind: 'green', thunder: 'gold', ice: 'blue' }
export function helpOf(m: Pick<Mon, 'line' | 'lv'>): Help {
  const { el, race, hit } = LINES[m.line]
  const st = stageOf(m.lv)
  return { how: el === 'thunder' || el === 'light' || el === 'dark' ? 'bolt' : race === 'dragon' || race === 'mech' ? 'spit' : 'leap', hue: HUE[el], dmg: 2 + st, name: hit.name, rest: 4.6 - st * 0.7 }
}
