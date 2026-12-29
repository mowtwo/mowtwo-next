import type { L } from '../i18n/types.ts'
import { l } from './cast.ts'
import { RIVALS } from './meet.ts'
import { ageFor, LEGS, second, type Wins } from './tale.ts'
import { type Mode, MODES } from './war/modes.ts'

/**
 * Three ways to win a spark: your partners, your own two hands, or a gun. A keeper takes any of them, and a
 * spark is a spark. Each gets harder with the road. Whoever turns up in the ring or behind a gun is somebody
 * the keeper knows: the faces are the ones that were there already.
 */
export type Way = 'mon' | 'side' | 'war'
/** one round in the ring: which of the three, how much he takes, and how long he shows what is coming */
export type Bout = { who: 0 | 1 | 2; hp: number; slow: number }
const BOUTS: Bout[] = [{ who: 0, hp: 28, slow: 1.3 }, { who: 0, hp: 40, slow: 1.1 }, { who: 1, hp: 48, slow: 1.05 }, { who: 1, hp: 52, slow: 1 }, { who: 1, hp: 56, slow: 1 }, { who: 2, hp: 68, slow: 0.95 }]
/** three against three and not for long: how many it takes, how well everybody shoots, and which side the ground slopes to */
const YARDS: { to: number; sharp: number; lean: number }[] = [{ to: 6, sharp: 0.24, lean: 0.28 }, { to: 7, sharp: 0.26, lean: 0.2 }, { to: 8, sharp: 0.28, lean: 0.14 }, { to: 8, sharp: 0.3, lean: 0.08 }, { to: 9, sharp: 0.32, lean: 0.03 }, { to: 10, sharp: 0.34, lean: -0.03 }]
/** and once they mean it */
const BOUTS2: Bout[] = [{ who: 0, hp: 60, slow: 1 }, { who: 1, hp: 63, slow: 0.98 }, { who: 0, hp: 66, slow: 0.95 }, { who: 1, hp: 70, slow: 0.93 }, { who: 2, hp: 74, slow: 0.9 }, { who: 2, hp: 80, slow: 0.86 }]
const YARDS2: typeof YARDS = [{ to: 10, sharp: 0.34, lean: 0.04 }, { to: 10, sharp: 0.35, lean: 0.02 }, { to: 11, sharp: 0.36, lean: 0 }, { to: 11, sharp: 0.37, lean: -0.02 }, { to: 12, sharp: 0.38, lean: -0.04 }, { to: 12, sharp: 0.4, lean: -0.07 }]
export const legNo = (rival: string) => LEGS.findIndex((q) => q.rival === rival)
/** after losing he goes a little easier on you, three times at most: nobody is to be stuck here */
export const MERCY = 3
const eased = (lost: number) => Math.max(0, Math.min(MERCY, lost))
export const boutOf = (rival: string, lost = 0, again = false): Bout => { const [q, k] = [(again ? BOUTS2 : BOUTS)[legNo(rival)], eased(lost)]; return { who: q.who, hp: Math.round(q.hp * (1 - 0.14 * k)), slow: q.slow * (1 + 0.12 * k) } }
export function yardOf(rival: string, lost = 0, again = false): Mode {
  const y = (again ? YARDS2 : YARDS)[legNo(rival)]
  const k = eased(lost)
  const { name } = RIVALS[rival]
  return { ...MODES.team, dare: true, men: 6, left: 240, again: 3, to: y.to, sharp: y.sharp, lean: y.lean + 0.14 * k, name: l(`守关战：${name.zh}`, `For the spark: ${name.en}`), about: MODES.team.about, rule: l(`三对三，先放倒 ${y.to} 个的一边赢。赢了就拿${again ? '金' : ''}火种。`, `Three a side, first to ${y.to}. Win and the ${again ? 'golden ' : ''}spark is yours.`) }
}
export const WAYS: { id: Way; name: L; d: string; what: (rival: string, wins: Wins) => L }[] = [
  { id: 'mon', name: l('伙伴对战', 'Partners'), d: 'M12 13.500c-3 0-5 2-5 4 0 1.500 1.200 2.200 2.500 2.200 1 0 1.500-.5 2.500-.5s1.500.5 2.500.5c1.300 0 2.500-.7 2.500-2.200 0-2-2-4-5-4ZM6 11.500a1.500 2 0 1 0 0-.1M10 7.500a1.500 2 0 1 0 0-.1M14.500 7.500a1.500 2 0 1 0 0-.1M18.500 11.500a1.500 2 0 1 0 0-.1', what: (r, w) => { const [n, lv] = [second(w) ? 6 : LEGS[legNo(r)].team, ageFor(r, w)]; return l(`带队伍上场，建议 ${n} 只、${lv} 级`, `Bring your team: ${n} of them, around level ${lv}`) } },
  { id: 'side', name: l('横版格斗', 'Fists'), d: 'M6 11V8a2 2 0 0 1 4 0M10 10V6.500a2 2 0 0 1 4 0V10M14 10V8a2 2 0 0 1 4 0v5c0 4-2 7-6 7s-6-2.500-6-6v-3a2 2 0 0 1 4 0v2', what: () => l('他请了个会打的，一回合定胜负', 'He knows somebody who can fight. One round') },
  { id: 'war', name: l('射击', 'Guns'), d: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16M12 2v5M12 17v5M2 12h5M17 12h5M12 11.500v1', what: (r, w) => { const { to } = (second(w) ? YARDS2 : YARDS)[legNo(r)]; return l(`三对三，先放倒 ${to} 个`, `Three a side, first to ${to}`) } },
]
