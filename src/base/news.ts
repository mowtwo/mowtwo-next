import type { L } from '../i18n/types.ts'
import { type Farm, lostTo, ripeAt, spent, span, woesOf } from './farm.ts'
import { FISH_IDS } from './fishing.ts'
import { FIND_IDS } from './finds.ts'
import type { AreaId } from './game.ts'
import { type Life } from './life.ts'

/** What is going on in the fields while you are somewhere else, and the short way to everything that is played in ten minutes. */
export type Fields = { ripe: number; dry: number; weed: number; bug: number; dead: number; bare: number; /** ripe so long that the neighbours have begun */ lost: number; /** ms till the next one is ripe */ next: number | null }
export function fieldsOf(f: Farm, now: number): Fields {
  const out: Fields = { ripe: 0, dry: 0, weed: 0, bug: 0, dead: 0, bare: 0, lost: 0, next: null }
  f.plots.slice(0, f.open).forEach((p) => {
    if (!p) return void out.bare++
    if (spent(p)) return void out.dead++
    for (const { woe } of woesOf(p, now)) out[woe]++
    const left = ripeAt(p) - now
    if (left <= 0) { out.ripe++; if (lostTo(p, now, f.dog) > 0) out.lost++ } else out.next = Math.min(out.next ?? Infinity, left)
  })
  return out
}
/** what cannot wait: the number on the phone */
export const wants = (s: Fields) => s.ripe + s.dry + s.weed + s.bug
const l = (zh: string, en: string): L => ({ zh, en })
const list = (parts: (L | false)[]): L => { const p = parts.filter((x) => x !== false) as L[]; return l(p.map((x) => x.zh).join('，'), p.map((x) => x.en).join(', ')) }
const woeful = (s: Fields) => [s.dry > 0 && l(`${s.dry} 块缺水`, `${s.dry} thirsty`), s.weed > 0 && l(`${s.weed} 块长草`, `${s.weed} with weeds`), s.bug > 0 && l(`${s.bug} 块生虫`, `${s.bug} with bugs`)]
export function fieldLine(s: Fields): L {
  if (wants(s)) return list([s.ripe > 0 && l(`${s.ripe} 块熟了`, `${s.ripe} ripe`), ...woeful(s)])
  if (s.next !== null) return l(`${span(s.next).zh}后有菜熟`, `Next one ripe in ${span(s.next).en}`)
  return s.dead ? l(`${s.dead} 棵枯了，铲掉再种`, `${s.dead} finished: dig them up`) : l('地都空着，去种点什么', 'Bare earth. Sow something')
}
/** what is new since you last heard; null: nothing. The first time, everything that waits */
export function heard(was: Fields | null, s: Fields): L | null {
  const up = (k: 'ripe' | 'dry' | 'weed' | 'bug' | 'lost') => s[k] > (was?.[k] ?? 0)
  if (up('lost')) return l(`${s.lost} 块熟了没人收，邻居开始偷菜了`, `${s.lost} ripe and left standing: the neighbours are helping themselves`)
  if (up('ripe')) return list([l(`菜熟了：${s.ripe} 块可以收`, `Ripe: ${s.ripe} to bring in`), ...woeful(s)])
  if (up('dry') || up('weed') || up('bug')) return list(woeful(s))
  return null
}

export type Trip = { id: string; name: L; note: (life: Life, now: number) => L; d: string; color: string; /** a place, and what to stand in front of */ to?: [AreaId, string?]; /** needs no place */ open?: 'cards' | 'typing'; mark?: (life: Life, now: number) => number }
export const TRIPS: Trip[] = [
  { id: 'farm', name: l('种菜', 'The farm'), note: (v, now) => fieldLine(fieldsOf(v.farm, now)), mark: (v, now) => wants(fieldsOf(v.farm, now)), d: 'M12 21v-9M12 12C12 7 8 5 4 5c0 4 3 7 8 7ZM12 14c0-4 3-6 8-6 0 4-3 6-8 6Z', color: '#a8e05a', to: ['farm'] },
  { id: 'fish', name: l('钓鱼', 'Fishing'), note: (v) => { const n = FISH_IDS.filter((f) => v.fish[f]).length; return l(`码头抛竿 · 图鉴 ${n}/${FISH_IDS.length}`, `Off the pier · ${n} of ${FISH_IDS.length} kinds`) }, d: 'M3.500 12C7 7 13 7 17 12c-4 5-10 5-13.500 0ZM17 12l4-3.500v7ZM7.500 11.500v.1', color: '#6ad0ff', to: ['isle', 'pier'] },
  { id: 'finds', name: l('捉虫挖宝', 'Net and spade'), note: (v) => { const n = Object.keys(v.finds).length; return l(`走过去别跑 · 图鉴 ${n}/${FIND_IDS.length}`, `Walk, do not run · ${n} of ${FIND_IDS.length} kinds`) }, d: 'M12 8c-2-4-8-5-9-2s3 6 8 5c-3 2-4 6-1 7s4-3 2-7c2 4 1 8 4 7s1-5-2-7c5 1 9-2 8-5s-8-2-10 2Z', color: '#b8e86a', to: ['toys'] },
  { id: 'fight', name: l('格斗', 'The fight'), note: () => l('直接站上擂台', 'Straight into the ring'), d: 'M7 11V8a1.500 1.500 0 0 1 3 0V7a1.500 1.500 0 0 1 3 0v1a1.500 1.500 0 0 1 3 0v1.500a1.500 1.500 0 0 1 2.500 1V14c0 3-2 5-5.500 5S7 17 6 14.500L5 12a1.300 1.300 0 0 1 2-1Z', color: '#ff7a5a', to: ['side', 'bout'] },
  { id: 'front', name: l('枪战', 'The paint yard'), note: () => l('四种玩法，再加玩梗武器打小怪', 'Four ways to play, and silly weapons'), d: 'M3 9h15l3-1.500V12h-8l-1.500 3H9l-1 4H4.500l1.500-7H3Z', color: '#ffb04a', to: ['arena'] },
  { id: 'road', name: l('飙车', 'The open road'), note: () => l('对上眼就开赛', 'Mind who you look at'), d: 'M4 14l1.500-5h13L20 14v4h-3v-2H7v2H4ZM7 13.500h.1M17 13.500h.1', color: '#ff6a5a', to: ['road'] },
  { id: 'ball', name: l('球类和下棋', 'Ball games, boards'), note: () => l('全民体育场', 'At the stadium'), d: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM4 12h16M12 4c3.500 5 3.500 11 0 16M12 4c-3.500 5-3.500 11 0 16', color: '#6ab8ff', to: ['stadium'] },
  { id: 'tops', name: l('陀螺和爆丸', 'Tops and marbles'), note: () => l('放学后的小卖部', 'At the corner shop'), d: 'M12 3v4M5 9h14l-2 3H7ZM7 12l5 9 5-9', color: '#ffc05a', to: ['street'] },
  { id: 'pull', name: l('十连抽', 'Ten meteors'), note: () => l('去巨石阵', 'At the standing stones'), d: 'm15 4 1.500 3.500L20 9l-3.500 1.500L15 14l-1.500-3.500L10 9l3.500-1.500ZM9 14l-5 6M7 11l-3 3M12 17l-2 3', color: '#c79bff', to: ['cards', 'meteor'] },
  { id: 'cards', name: l('三国牌', 'Kingdoms'), note: () => l('三缺一，随时开', 'Three seats, anywhere'), d: 'M9 5h9v14H9ZM9 7 5 8.500 8.500 19M13.500 9l2 3-2 3-2-3Z', color: '#ff9a8a', open: 'cards' },
  { id: 'typing', name: l('打字', 'Typing'), note: () => l('需求正在掉下来', 'Requests are raining'), d: 'M3 7h18v11H3ZM6.500 10.500h.1M10 10.500h.1M13.500 10.500h.1M17 10.500h.1M8 14.500h8', color: '#8ad8c0', open: 'typing' },
]
