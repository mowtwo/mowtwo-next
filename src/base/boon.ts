import type { L } from '../i18n/types.ts'
import { l } from './cast.ts'
import { fed } from './meet.ts'
import { type Lesson, monOf, nameOf, type Roster, teach, teamOf, TOP } from './mon.ts'
import { type FightId, GROUPS } from './stats.ts'
import { LEGS, type Wins } from './tale.ts'

/**
 * What everything else is good for. Whatever you play, the partners get something out of it: fights make
 * them stronger, matches steady the throwing hand, boards sharpen the plan. All of it helps on the way to
 * the summit, none of it is needed, and no amount of it takes you further than the next keeper.
 */
export type Kind = 'fight' | 'match' | 'mind'
/** saved up for a battle of partners, and gone once used */
export type Edge = { rage: number; luck: number }
export const NO_EDGE: Edge = { rage: 0, luck: 0 }
export const MOST_EDGE = 2
export const [RAGE, LUCK] = [15, 0.06]
export const cleanEdge = (x: unknown): Edge => { const o = (typeof x === 'object' && x ? x : {}) as Partial<Edge>; const n = (v: unknown) => (typeof v === 'number' && v > 0 ? Math.min(MOST_EDGE, Math.floor(v)) : 0); return { rage: n(o.rage), luck: n(o.luck) } }
export const kindOf = (id: FightId): Kind => (GROUPS[2].ids.includes(id) ? 'match' : GROUPS[3].ids.includes(id) ? 'mind' : 'fight')
/** past what the next keeper asks for, learning on the side slows right down */
export const ceiling = (wins: Wins) => (LEGS.find((q) => !wins[q.rival])?.lv ?? TOP) + 2
const SHARE: Record<Kind, number> = { fight: 0.3, match: 0.15, mind: 0.15 }
export type Boon = { r: Roster; news: Lesson[]; edge: Edge; /** what was saved up just now */ got: keyof Edge | null }
export function boon(id: FightId, won: boolean, r: Roster, wins: Wins, edge: Edge): Boon {
  // a battle of partners has its own reckoning
  if (id === 'mon' || id === 'catch' || !r.mons.length) return { r, news: [], edge, got: null }
  const kind = kindOf(id)
  const top = ceiling(wins)
  const news: Lesson[] = []
  let q = r
  for (const k of new Set([...(r.pet === null ? [] : [r.pet]), ...teamOf(r).map((e) => e.mon.k)])) {
    const m = monOf(q, k)
    if (!m) continue
    // whoever stood beside you saw it all; the others hear about it if it went well
    const part = k === r.pet ? (won ? 0.5 : 0.2) : won ? SHARE[kind] : 0
    if (!part) continue
    const x = teach(q, [k], part * fed(m) * (m.lv >= top ? 0.08 : 1))
    q = x.r
    news.push(...x.news)
  }
  const got = !won || kind === 'fight' ? null : kind === 'mind' ? 'rage' : 'luck'
  return got && edge[got] < MOST_EDGE ? { r: q, news, edge: { ...edge, [got]: edge[got] + 1 }, got } : { r: q, news, edge, got: null }
}
/** taken along into the next battle: a plan against a keeper, a steady hand in the wild */
export function spend(edge: Edge, wild: boolean): { edge: Edge; rage: number; luck: number } {
  return wild ? { edge: { ...edge, luck: 0 }, rage: 0, luck: edge.luck * LUCK } : { edge: { ...edge, rage: 0 }, rage: edge.rage * RAGE, luck: 0 }
}
export const SAVED: Record<keyof Edge, (n: number) => L> = {
  rage: (n) => l(`想好了战术：下次打守关人，开场多 ${n * RAGE} 点怒气`, `A plan: ${n * RAGE} more rage at the start against the next keeper`),
  luck: (n) => l(`手感来了：下次野外，抓伙伴的机会 +${Math.round(n * LUCK * 100)}%`, `A steady hand: catching works ${Math.round(n * LUCK * 100)}% more often next time in the wild`),
}
/** the one thing worth saying out of all that */
export function boonSay(before: Roster, b: Boon): { say: L; big: boolean } | null {
  const name = (r: Roster, k: number) => nameOf(monOf(r, k)!)
  const grew = b.news.find((n) => n.grew.length)
  if (grew) return { big: true, say: l(`${name(before, grew.k).zh}进化成了${name(b.r, grew.k).zh}！`, `${name(before, grew.k).en} grew into ${name(b.r, grew.k).en}!`) }
  if (b.got) return { big: false, say: SAVED[b.got](b.edge[b.got]) }
  const up = b.news.filter((n) => n.ups)
  if (!up.length) return null
  const [a] = up
  return { big: false, say: up.length > 1 ? l(`${up.length} 只伙伴在旁边也学到了，都升级了`, `${up.length} partners learnt from that and went up a level`) : l(`${name(b.r, a.k).zh}在旁边也学到了，升到 ${monOf(b.r, a.k)!.lv} 级`, `${name(b.r, a.k).en} learnt from that: level ${monOf(b.r, a.k)!.lv}`) }
}
