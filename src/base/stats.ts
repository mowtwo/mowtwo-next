import type { L } from '../i18n/types.ts'

/** Every way of winning and losing, counted in one place. Whatever has a winner says so here. */
const l = (zh: string, en: string): L => ({ zh, en })
export const FIGHTS = {
  mon: l('宠物对战', 'Partners'), catch: l('抓到宠物', 'Caught'), side: l('格斗世界', 'Sideways'), range: l('玩梗靶场', 'Silly weapons'),
  'war-hero': l('英雄突击', 'Heroes'), 'war-team': l('小镇团战', 'Town battle'), 'war-rounds': l('一局一命', 'One life a round'), 'war-royale': l('荒野吃鸡', 'Last one standing'),
  race: l('公路对决', 'Road duels'), clash: l('陀螺对撞', 'Tops and marbles'),
  auto: l('自走棋', 'Auto chess'), emblem: l('火锅纹章', 'Hotpot Emblem'), rift: l('推塔', 'Lanes and towers'), kitchen: l('厨房大战', 'Kitchen'), cellar: l('地下城', 'The cellar'),
  trio: l('斗地主', 'Landlord'), xiangqi: l('象棋', 'Xiangqi'), go: l('围棋', 'Go'), gomoku: l('五子棋', 'Five in a row'), typing: l('打字', 'Typing'),
  pong: l('乒乓球', 'Table tennis'), badminton: l('羽毛球', 'Badminton'), hoops: l('篮球', 'Basketball'), kick: l('足球', 'Football'),
} satisfies Record<string, L>
export type FightId = keyof typeof FIGHTS
export const FIGHT_IDS = Object.keys(FIGHTS) as FightId[]
export const GROUPS: { name: L; ids: FightId[] }[] = [
  { name: l('宠物', 'Partners'), ids: ['mon', 'catch', 'clash'] },
  { name: l('动手', 'Fights'), ids: ['side', 'range', 'war-hero', 'war-team', 'war-rounds', 'war-royale', 'cellar', 'rift', 'kitchen'] },
  { name: l('比赛', 'Matches'), ids: ['race', 'pong', 'badminton', 'hoops', 'kick', 'typing'] },
  { name: l('动脑', 'Boards'), ids: ['auto', 'emblem', 'trio', 'xiangqi', 'go', 'gomoku'] },
]
/** how many, how many won, won in a row now and at best, the last ten as + and -, and the best figure that game keeps */
export type Tally = { n: number; won: number; run: number; top: number; last: string; most?: number }
export type Tallies = Partial<Record<FightId, Tally>>
export const NONE: Tally = { n: 0, won: 0, run: 0, top: 0, last: '' }
export function count(all: Tallies, id: FightId, won: boolean, most?: number): Tallies {
  const q = all[id] ?? NONE
  const run = won ? q.run + 1 : 0
  const best = Math.max(q.most ?? 0, most ?? 0)
  return { ...all, [id]: { n: Math.min(99_999, q.n + 1), won: Math.min(99_999, q.won + (won ? 1 : 0)), run, top: Math.max(q.top, run), last: (q.last + (won ? '+' : '-')).slice(-10), ...(best && { most: best }) } }
}
/** what the best figure means, where there is one */
export const MOST: Partial<Record<FightId, L>> = { 'war-hero': l('单局最多放倒', 'Most in one game'), 'war-team': l('单局最多放倒', 'Most in one game'), 'war-rounds': l('单局最多放倒', 'Most in one game'), 'war-royale': l('单局最多放倒', 'Most in one game'), mon: l('最高等级对手', 'Strongest beaten'), range: l('最高波数', 'Furthest wave') }
const whole = (v: unknown, top = 99_999) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(top, Math.floor(v))) : 0)
export function cleanTallies(x: unknown): Tallies {
  const o = (typeof x === 'object' && x ? x : {}) as Record<string, Partial<Tally> | undefined>
  return Object.fromEntries(FIGHT_IDS.flatMap((id) => { const q = o[id]; const n = whole(q?.n); if (!q || !n) return []; const won = Math.min(n, whole(q.won)); const run = Math.min(won, whole(q.run)); const most = whole(q.most); return [[id, { n, won, run, top: Math.max(run, Math.min(won, whole(q.top))), last: typeof q.last === 'string' ? q.last.replace(/[^+-]/g, '').slice(-10) : '', ...(most && { most }) }]] }))
}
export const sumOf = (all: Tallies, ids: FightId[]) => ids.reduce((s, id) => ({ n: s.n + (all[id]?.n ?? 0), won: s.won + (all[id]?.won ?? 0) }), { n: 0, won: 0 })
/** said by whichever game has just been decided; heard by whoever keeps the book */
export const book: { on: (id: FightId, won: boolean, most?: number) => void } = { on: () => {} }
export const tally = (id: FightId, won: boolean, most?: number) => book.on(id, won, most)
