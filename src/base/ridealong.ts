import type { L } from '../i18n/types.ts'
import { LINES, type Mon, type Race as Kind, stageOf } from './mon.ts'

/** What one of yours does in the passenger seat: something small all the time, something big now and then. By kind, so that it is easy to remember. */
const l = (zh: string, en: string): L => ({ zh, en })
export type Trick = 'dash' | 'lift' | 'web' | 'shell' | 'blaze'
export type Aid = { trick: Trick; name: L; does: L; always: L; rest: number; aid: { top: number; turn: number; grip: number; fill: number } }
const BY: Record<Kind, Omit<Aid, 'rest'>> = {
  beast: { trick: 'dash', name: l('推一把', 'A shove'), does: l('往前猛冲两秒', 'Two seconds of sudden speed'), always: l('抓地更稳', 'Holds the road better'), aid: { top: 1, turn: 1, grip: 1.3, fill: 1 } },
  wing: { trick: 'lift', name: l('借风', 'A tailwind'), does: l('蓝条直接补一大截', 'Fills most of the blue bar'), always: l('转弯更灵', 'Turns more sharply'), aid: { top: 1, turn: 1.1, grip: 1, fill: 1 } },
  bug: { trick: 'web', name: l('粘网', 'A sticky web'), does: l('把对手拖慢三秒', 'Holds the other one up for three seconds'), always: l('漂移攒蓝条更快', 'Slides fill the bar faster'), aid: { top: 1, turn: 1, grip: 1, fill: 1.35 } },
  mech: { trick: 'shell', name: l('护盾', 'A shell'), does: l('六秒内撞墙不掉速，还能顶开对手', 'Six seconds in which knocks cost you nothing'), always: l('抓地和转弯都好一点', 'Grips and turns a little better'), aid: { top: 1, turn: 1.04, grip: 1.15, fill: 1.1 } },
  dragon: { trick: 'blaze', name: l('喷火加速', 'Fire behind you'), does: l('冲一段，顺便燎一下对手', 'A burst of speed, and the other one gets singed'), always: l('极速高一点', 'A little more top speed'), aid: { top: 1.03, turn: 1, grip: 1, fill: 1 } },
}
export const aidOf = (m: Pick<Mon, 'line' | 'lv'>): Aid => ({ ...BY[LINES[m.line].race], rest: 16 - stageOf(m.lv) * 2 })
export const NO_AID = { top: 1, turn: 1, grip: 1, fill: 1 }
